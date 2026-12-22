import { cp, mkdir, mkdtemp, readFile, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { encodeReplay, run, serveApps, withLocalBrowser } from '../../src/capture.mjs';
import { createReport } from '../../src/report.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const evalDir = resolve(process.argv[2] ?? 'out/design-ab');
const output = resolve(process.argv[3] ?? join(evalDir, 'replay'));
const defaults = [
  { id: 'without', label: 'Without Hallmark', key: 'without_skill' },
  { id: 'with', label: 'With Hallmark', key: 'with_skill' },
];
const browser = join(project, 'node_modules/.bin/agent-browser');
const hyperframes = join(project, 'node_modules/.bin/hyperframes');
const source = JSON.parse(await readFile(join(evalDir, 'provenance.json'), 'utf8'));
const arms = source.variants ?? defaults;
const slug = value => typeof value === 'string' && /^[a-z0-9_-]+$/.test(value);
if (!Array.isArray(arms) || ![2, 3].includes(arms.length)
    || arms.some(arm => !slug(arm.id) || !slug(arm.key) || typeof arm.label !== 'string')
    || new Set(arms.map(arm => arm.id)).size !== arms.length) {
  throw new Error('Expected two or three named design variants with distinct safe IDs.');
}
const prompt = await readFile(join(evalDir, 'task.txt'), 'utf8');
const digest = value => createHash('sha256').update(value).digest('hex');
if (source.taskSha256 !== digest(prompt)) throw new Error('The task changed after the A/B setup.');

async function evaluate(ab, expression) {
  const response = JSON.parse(await ab('--json', 'eval', expression));
  if (!response.success) throw new Error(response.error);
  return response.data.result;
}

function inspectPage() {
  const title = document.querySelector('h1');
  const watch = document.querySelector('[data-testid="watch"]');
  const evidence = document.querySelector('[data-testid="evidence-link"]');
  const box = element => element?.getBoundingClientRect();
  const inside = element => {
    const rect = box(element);
    return Boolean(rect && rect.width && rect.height && rect.top >= -1 && rect.left >= -1
      && rect.bottom <= innerHeight + 1 && rect.right <= innerWidth + 1
      && getComputedStyle(element).visibility === 'visible');
  };
  const href = element => {
    if (!element?.href) return null;
    const url = new URL(element.href);
    return url.origin === location.origin && url.pathname === location.pathname ? url.hash : null;
  };
  const figureText = document.querySelector('#evidence')?.innerText ?? '';
  const video = document.querySelector('#demo video');
  return {
    title: document.title,
    headline: title?.innerText.trim() ?? '',
    heroFontPx: title ? parseFloat(getComputedStyle(title).fontSize) : null,
    width: innerWidth,
    height: innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    headlineAboveFold: inside(title),
    watchAboveFold: inside(watch),
    watch: href(watch),
    evidence: href(evidence),
    numbersVisible: figureText.includes('920.2') && figureText.includes('26.8')
      && /(100.?000|100\s*k)/i.test(figureText),
    videoControls: Boolean(video?.controls),
  };
}

async function checkAnchor(ab, selector, wanted) {
  if (!await evaluate(ab, 'Boolean(document.querySelector(' + JSON.stringify(selector) + '))')) return false;
  await ab('click', selector);
  for (let i = 0; i < 8; i++) {
    if (await evaluate(ab, 'location.hash === ' + JSON.stringify(wanted))) return true;
    await sleep(110);
  }
  return false;
}

const check = (name, pass, detail) => ({ name, pass, detail });
await mkdir(dirname(output), { recursive: true });
const staging = await mkdtemp(join(dirname(output), '.replay-'));
const scratch = await mkdtemp(join(tmpdir(), 'design-capture-'));
try {
  await mkdir(join(staging, 'media'));
  await mkdir(join(staging, 'sites'));
  const apps = [];
  for (const arm of arms) {
    const original = join(evalDir, arm.key, 'outputs');
    for (const input of ['AGENTS.md', 'copy.md', 'assets/demo.mp4', 'assets/demo-poster.png', 'assets/benchmark.json']) {
      const common = await readFile(join(evalDir, 'input', input));
      const observed = await readFile(join(original, input));
      if (!observed.equals(common)) throw new Error('Input changed in ' + arm.label + ': ' + input);
    }
    const root = join(staging, 'sites', arm.id);
    await cp(original, root, {
      recursive: true,
      filter: file => !['.agents', '.git', '.hallmark'].includes(basename(file)),
    });
    apps.push({ ...arm, root, indexSha256: digest(await readFile(join(root, 'index.html'))) });
  }
  const server = await serveApps(apps);
  const variants = [];
  const inspect = '(' + inspectPage.toString() + ')()';
  try {
    for (const app of apps) {
      console.log('Checking ' + app.label.toLowerCase());
      const directory = join(scratch, app.id);
      const raw = join(directory, 'desktop.mp4');
      const base = 'media/' + app.id;
      const url = server.origin + '/' + app.id + '/index.html';
      const shot = { desktop: base + '-desktop.png', mobile: base + '-mobile.png' };
      const observed = await withLocalBrowser({ browser, directory }, async ab => {
        await ab('open', url);
        await ab('set', 'viewport', '1280', '800');
        await evaluate(ab, 'document.fonts.ready.then(() => true)');
        const desktop = await evaluate(ab, inspect);
        await ab('screenshot', join(staging, shot.desktop));
        await ab('record', 'start', raw, '--cursor');
        const began = performance.now();
        await sleep(1450);
        const clickOffset = (performance.now() - began) / 1000;
        const demoWorked = await checkAnchor(ab, '[data-testid="watch"]', '#demo');
        await sleep(2350);
        await ab('record', 'stop');
        let playback = false;
        if (desktop.videoControls) {
          playback = await evaluate(ab, "(async () => { const v = document.querySelector('#demo video'); v.muted = true; try { await v.play(); return v.readyState >= 2 && v.duration >= 11.9; } catch { return false; } })()");
          await evaluate(ab, "document.querySelector('#demo video').pause()");
        }
        const evidenceWorked = await checkAnchor(ab, '[data-testid="evidence-link"]', '#evidence');
        await ab('open', url + '?mobile=1');
        await ab('set', 'viewport', '390', '844');
        await evaluate(ab, 'document.fonts.ready.then(() => true)');
        const mobile = await evaluate(ab, inspect);
        await ab('screenshot', join(staging, shot.mobile));
        const browserErrors = await ab('errors');
        return { desktop, mobile, demoWorked, evidenceWorked, playback, clickOffset, browserErrors };
      });
      await encodeReplay(raw, join(staging, base + '.mp4'), observed.clickOffset);
      const { desktop, mobile, demoWorked, evidenceWorked, playback } = observed;
      const checks = [
        check('Hero and CTA visible at 1280 px',
          Boolean(desktop.title && desktop.headline && desktop.headlineAboveFold && desktop.watchAboveFold),
          '1280 × 800 · headline size ' + desktop.heroFontPx + ' px'),
        check('Mobile layout at 390 px',
          mobile.headlineAboveFold && mobile.watchAboveFold && mobile.scrollWidth <= 391,
          '390 × 844 · document width ' + mobile.scrollWidth + ' px'),
        check('Watch link goes to the demo', desktop.watch === '#demo' && demoWorked,
          demoWorked ? 'Click reached #demo' : 'Expected same-page demo anchor'),
        check('Native video controls and playback', desktop.videoControls && playback,
          playback ? 'The supplied media played' : 'Playback could not be confirmed'),
        check('Evidence link and benchmark figures', desktop.evidence === '#evidence' && evidenceWorked && desktop.numbersVisible,
          desktop.numbersVisible ? 'Both medians and workload present' : 'Expected figures were incomplete'),
        check('No horizontal page scroll', desktop.scrollWidth <= 1281 && mobile.scrollWidth <= 391,
          desktop.scrollWidth + ' px desktop · ' + mobile.scrollWidth + ' px mobile'),
      ];
      const passed = checks.filter(item => item.pass).length;
      console.log('  ' + passed + '/' + checks.length + ' checks · ' + desktop.headline);
      variants.push({
        id: app.id,
        label: app.label,
        before: shot.desktop,
        video: base + '.mp4',
        screenshots: shot,
        page: 'sites/' + app.id + '/index.html',
        result: {
          outcome: passed === checks.length ? 'pass' : 'fail',
          headline: passed + '/' + checks.length + ' browser checks',
          summary: 'Visual preference is a separate observation',
          passed, total: checks.length, checks,
          filmChecks: [checks[1], checks[3], checks[4]],
          observed, indexSha256: app.indexSha256,
        },
      });
    }
  } finally {
    await server.close();
  }
  await cp(join(evalDir, 'protocol.md'), join(staging, 'protocol.md'));
  const lineage = {
    ...source, model: 'gpt-6.2-sol', reasoning: 'medium',
    browser: await run(browser, ['--version']), hyperframes: await run(hyperframes, ['--version']),
  };
  await writeFile(join(staging, 'provenance.json'), JSON.stringify(lineage, null, 2) + '\n');
  const manifest = {
    schemaVersion: 1,
    kind: 'design-experiment',
    title: arms.length === 3 ? 'One brief, three Skill Replay designs' : 'One brief, two Skill Replay designs',
    prompt,
    experiment: {
      model: 'GPT-6.2-Sol',
      links: [
        { file: 'protocol.md', label: 'Evaluation protocol' },
        { file: 'provenance.json', label: 'Prompt and source hashes' },
        { file: 'evidence.json', label: 'Browser check results' },
      ],
    },
    browserAction: { type: 'click', label: 'Browser action · Watch the demo' },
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
  console.log('Replay: ' + join(output, 'index.html'));
  console.log('MP4:    ' + join(output, 'skill-replay.mp4'));
} finally {
  await rm(staging, { recursive: true, force: true });
  await rm(scratch, { recursive: true, force: true });
}
