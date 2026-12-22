import { cp, mkdir, mkdtemp, readFile, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { encodeReplay, run, serveApps, withLocalBrowser } from '../../src/capture.mjs';
import { createReport } from '../../src/report.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const benchmarkSource = fileURLToPath(new URL('benchmark/', import.meta.url));
const evalDir = resolve(process.argv[2] ?? 'out/schema-ab');
const output = resolve(process.argv[3] ?? join(evalDir, 'replay'));
const arms = [
  { id: 'without', label: 'Without target skill', key: 'without_skill' },
  { id: 'with', label: 'With target skill', key: 'with_skill' },
];
const browser = join(project, 'node_modules/.bin/agent-browser');
const hyperframes = join(project, 'node_modules/.bin/hyperframes');
const readJSON = async file => JSON.parse(await readFile(file, 'utf8'));
const digest = value => createHash('sha256').update(value).digest('hex');
const grades = await Promise.all(arms.map(arm => readJSON(join(evalDir, arm.key + '.grade.json'))));

async function evaluate(ab, expression) {
  const envelope = JSON.parse(await ab('--json', 'eval', expression));
  if (!envelope.success) throw new Error(envelope.error);
  return envelope.data.result;
}

async function waitFor(ab, expression) {
  for (let i = 0; i < 48; i++) {
    const result = await evaluate(ab, expression);
    if (result) return result;
    await sleep(80);
  }
  throw new Error('Browser did not report benchmark state.');
}

async function openBenchmark(ab, origin, app, trial) {
  await ab('open', origin + '/' + app.id + '/benchmark.html?trial=' + trial);
  await ab('set', 'viewport', '800', '500');
  await waitFor(ab, 'window.benchmarkReady ?? false');
}

async function observe(ab) {
  const result = await waitFor(ab, 'window.auditResult ?? null');
  if (result.error || result.size !== 100_000 || result.valid !== 85_714
      || result.invalid !== 14_286 || result.mismatches !== 0) {
    throw new Error('The benchmark requires matching decisions. ' + JSON.stringify(result));
  }
  return result;
}

function median(samples) {
  return samples.map(sample => sample.ms).sort((a, b) => a - b)[Math.floor(samples.length / 2)];
}

await mkdir(dirname(output), { recursive: true });
const staging = await mkdtemp(join(dirname(output), '.replay-'));
const scratch = await mkdtemp(join(tmpdir(), 'schema-capture-'));
try {
  await mkdir(join(staging, 'media'));
  const apps = [];
  for (const arm of arms) {
    const root = join(scratch, 'apps', arm.id);
    await cp(join(evalDir, arm.key, 'outputs'), root, { recursive: true });
    for (const name of ['benchmark.html', 'benchmark.mjs']) {
      await cp(join(benchmarkSource, name), join(root, name));
    }
    apps.push({ ...arm, root });
  }
  const server = await serveApps(apps);
  const measurements = Object.fromEntries(apps.map(app => [app.id, []]));
  const variants = [];
  let userAgent;
  try {
    await withLocalBrowser({ browser, directory: join(scratch, 'benchmark') }, async ab => {
      for (let round = 0; round < 5; round++) {
        const order = round % 2 === 0 ? apps : [...apps].reverse();
        for (const app of order) {
          await openBenchmark(ab, server.origin, app, round);
          userAgent ??= await evaluate(ab, 'navigator.userAgent');
          await ab('click', '[data-testid="audit"]');
          const measurement = await observe(ab);
          measurements[app.id].push(measurement);
          console.log('Round ' + (round + 1) + ' · ' + app.label + ' · ' + measurement.ms.toFixed(1) + ' ms');
        }
      }
    });

    for (const [index, app] of apps.entries()) {
      const directory = join(scratch, 'capture', app.id);
      const raw = join(directory, 'view.mp4');
      const prefix = 'media/' + app.id;
      const capture = await withLocalBrowser({ browser, directory }, async ab => {
        await openBenchmark(ab, server.origin, app, 'recording');
        await ab('screenshot', join(staging, prefix + '-before.png'));
        await ab('record', 'start', raw, '--cursor');
        const start = performance.now();
        await sleep(1450);
        const clickOffset = (performance.now() - start) / 1000;
        await ab('click', '[data-testid="audit"]');
        const result = await observe(ab);
        await sleep(1800);
        await ab('record', 'stop');
        await ab('screenshot', join(staging, prefix + '-after.png'));
        return { result, clickOffset };
      });
      await encodeReplay(raw, join(staging, prefix + '.mp4'), capture.clickOffset);
      const grade = grades[index];
      const duration = median(measurements[app.id]);
      const filmChecks = [
        { name: '100,000 decisions matched', pass: true, detail: '85,714 valid · 14,286 invalid' },
        { name: 'Original correctness checks', pass: grade.passed === grade.total, detail: grade.passed + '/' + grade.total + ' passed' },
        { name: 'Timing measurement', pass: true, detail: 'Median of 5 fresh-page samples' },
      ];
      variants.push({
        id: app.id, label: app.label, video: prefix + '.mp4', before: prefix + '-before.png', after: prefix + '-after.png',
        result: {
          outcome: grade.passed === grade.total ? 'pass' : 'fail',
          headline: 'Median ' + duration.toFixed(1) + ' ms',
          summary: 'Includes registry initialization and batch validation',
          passed: grade.passed, total: grade.total, checks: grade.checks, filmChecks,
          capturedRun: capture.result,
        },
      });
    }
  } finally {
    await server.close();
  }

  const prompt = await readFile(join(evalDir, 'task.txt'), 'utf8');
  const benchmark = {
    userAgent,
    hardware: { platform: process.platform, architecture: process.arch },
    workload: '100,000 synthetic nested plan calls per fresh page',
    measurements,
    medianMs: Object.fromEntries(apps.map(app => [app.id, median(measurements[app.id])])),
    ratio: median(measurements.without) / median(measurements.with),
    inputPromptSha256: digest(prompt),
    outputSha256: Object.fromEntries(await Promise.all(apps.map(async app => [
      app.id, digest(await readFile(join(app.root, 'validator.mjs'))),
    ]))),
    tools: { browser: await run(browser, ['--version']), hyperframes: await run(hyperframes, ['--version']) },
  };
  await cp(join(evalDir, 'protocol.md'), join(staging, 'protocol.md'));
  await cp(join(benchmarkSource, 'protocol.md'), join(staging, 'benchmark-protocol.md'));
  await writeFile(join(staging, 'benchmark.json'), JSON.stringify(benchmark, null, 2) + '\n');
  await writeFile(join(staging, 'trial-results.json'), JSON.stringify(grades, null, 2) + '\n');
  const manifest = {
    schemaVersion: 1,
    kind: 'schema-experiment',
    title: 'Audit 100,000 tool calls',
    prompt,
    experiment: {
      model: 'GPT-6.2-Sol',
      links: [
        { file: 'protocol.md', label: 'Model evaluation protocol' },
        { file: 'benchmark-protocol.md', label: 'Browser benchmark protocol' },
        { file: 'benchmark.json', label: 'Measured timings' },
        { file: 'trial-results.json', label: 'Correctness checks' },
      ],
    },
    browserAction: { type: 'click', label: 'Browser action · Validate the same batch' },
    variants,
  };
  await createReport({ manifest, output: staging, scratch, hyperframes });
  await mkdir(output);
  try {
    await rename(staging, output);
  } catch (error) {
    await rmdir(output).catch(() => {});
    throw error;
  }
  console.log('Measured ratio: ' + benchmark.ratio.toFixed(1) + '×');
  console.log('Replay: ' + join(output, 'index.html'));
  console.log('MP4:    ' + join(output, 'skill-replay.mp4'));
} finally {
  await rm(staging, { recursive: true, force: true });
  await rm(scratch, { recursive: true, force: true });
}
