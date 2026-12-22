#!/usr/bin/env node
import { cp, mkdir, mkdtemp, readFile, rename, rm, rmdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { captureVariant, downloadWaitMs, run, serveApps } from './capture.mjs';
import { browser, hyperframes } from './tools.mjs';
import { createReport } from './report.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const example = join(root, 'examples/csv');

const usage = [
  'Usage:',
  '  skill-replay [--no-open]     Create a local copy of the interactive PR #1 replay',
  '  skill-replay sample [--out report.html] [--no-open]',
  '  skill-replay --version',
  '  skill-replay install-browser',
  '  skill-replay before-after --before <HTML or directory> --after <HTML or directory> --out <new directory> [--scenario <json>]',
  '  skill-replay --demo [--out <new directory>]',
  '  skill-replay --eval <eval directory> --scenario <scenario.json> [--out <new directory>]',
].join('\n');

function parseScenario(spec) {
  if (!spec || typeof spec !== 'object') throw new Error('Expected a scenario object');
  const { title, prompt, selector, filename, rows } = spec;
  const entry = spec.entry ?? 'index.html';
  if (typeof title !== 'string' || title.trim().length === 0 || title.length > 110
      || typeof prompt !== 'string' || prompt.trim().length === 0
      || typeof selector !== 'string' || !selector.trim() || selector.startsWith('-')
      || typeof filename !== 'string' || !/^[\w-][\w.-]*\.csv$/i.test(filename)
      || typeof entry !== 'string' || !/^[\w-]+[\w./-]*\.html$/.test(entry)
      || entry.split('/').some(part => !part || part === '.' || part === '..')
      || !Array.isArray(rows) || rows.length < 2 || !Array.isArray(rows[0]) || rows[0].length === 0
      || !rows.every(row => Array.isArray(row) && row.length === rows[0].length
        && row.every(cell => typeof cell === 'string'))) {
    throw new Error('Scenario needs a title, prompt, CSS selector, relative HTML entry, CSV basename, and equally sized string rows including a header.');
  }
  return { title, prompt, selector, entry, filename, rows };
}

async function fixture(scratch) {
  const evalDir = join(scratch, 'fixture');
  const without = join(evalDir, 'without_skill/outputs');
  const withSkill = join(evalDir, 'with_skill/outputs');
  for (const path of [without, withSkill]) await cp(join(example, 'app'), path, { recursive: true });
  await cp(join(example, 'export-working.mjs'), join(withSkill, 'export.mjs'));
  return evalDir;
}

async function compare(options) {
  const output = resolve(options.out ?? (options.demo ? 'out/demo' : 'out/replay'));
  const sourceFile = options.demo ? join(example, 'scenario.json') : resolve(options.scenario);
  const scenario = parseScenario(JSON.parse(await readFile(sourceFile, 'utf8')));
  try {
    await stat(output);
    throw new Error('Output already exists. Choose a new --out path.');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  await mkdir(dirname(output), { recursive: true });
  const scratch = await mkdtemp(join(tmpdir(), 'skill-replay-'));
  let staging;
  try {
    staging = await mkdtemp(join(dirname(output), '.skill-replay-'));
    const evalDir = options.demo ? await fixture(scratch) : resolve(options.eval);
    const apps = [
      { id: 'without', label: options.demo ? 'Starter fixture' : 'Without target skill', root: join(evalDir, 'without_skill', 'outputs') },
      { id: 'with', label: options.demo ? 'Working fixture' : 'With target skill', root: join(evalDir, 'with_skill', 'outputs') },
    ];
    for (const app of apps) {
      if (!(await stat(join(app.root, scenario.entry))).isFile()) {
        throw new Error(app.label + ' is missing the HTML entry.');
      }
    }

    const [browserVersion, renderVersion] = await Promise.all([
      run(browser, ['--version']),
      run(hyperframes, ['--version']),
    ]);
    await mkdir(join(staging, 'media'));
    const server = await serveApps(apps);
    let variants;
    try {
      variants = [];
      for (const app of apps) {
        console.log('Recording ' + app.label.toLowerCase() + '…');
        const variant = await captureVariant({
          app, origin: server.origin, scenario, scratch, output: staging, browser,
        });
        console.log('  ' + variant.result.summary);
        variants.push(variant);
      }
    } finally {
      await server.close();
    }
    const manifest = {
      schemaVersion: 1,
      kind: options.demo ? 'fixture' : 'supplied',
      title: scenario.title,
      prompt: scenario.prompt,
      browserAction: { type: 'click', selector: scenario.selector, downloadWaitMs },
      expected: { filename: scenario.filename, rows: scenario.rows },
      tools: { browser: browserVersion, hyperframes: renderVersion },
      variants,
    };
    console.log('Rendering the 12-second comparison…');
    await createReport({ manifest, output: staging, scratch, hyperframes });

    await mkdir(output);
    try {
      await rename(staging, output);
    } catch (error) {
      await rmdir(output).catch(() => {});
      throw error;
    }
    console.log('Replay: ' + join(output, 'index.html'));
    console.log('MP4:    ' + join(output, 'skill-replay.mp4'));
  } finally {
    await rm(scratch, { recursive: true, force: true });
    if (staging) await rm(staging, { recursive: true, force: true });
  }
}

try {
  const { values } = parseArgs({
    options: {
      demo: { type: 'boolean' },
      eval: { type: 'string' },
      scenario: { type: 'string' },
      out: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) console.log(usage);
  else {
    if (values.demo ? values.eval || values.scenario : !values.eval || !values.scenario) {
      throw new Error(usage);
    }
    await compare(values);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
