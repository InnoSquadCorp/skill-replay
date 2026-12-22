// Render static builds as data. Never install or execute a build's Node scripts.
import { createHash } from 'node:crypto';
import { appendFile, mkdir, mkdtemp, readFile, realpath, stat } from 'node:fs/promises';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { checksFor, inspectPage, viewports } from '../src/before-after-metrics.mjs';
import { createBeforeAfterReport } from '../src/before-after-report.mjs';
import { hyperframes } from '../src/tools.mjs';

const origin = 'https://snapshot.invalid';
const policy = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
  "connect-src 'self'; form-action 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'; base-uri 'self'";

export async function localFile(root, path) {
  const target = resolve(root, path);
  const parts = relative(root, target).split(sep);
  if (parts[0] === '..' || parts.some(p => p.startsWith('.')) || await realpath(target) !== target) {
    throw new Error('Only regular files inside a static build are supported.');
  }
  const file = await stat(target);
  if (!file.isFile() || file.size > 32 * 1024 * 1024) throw new Error('Invalid file or file over 32 MiB.');
  return target;
}

export async function captureBuild(browser, { workspace, input, side, output, hash, selectors }) {
  const root = await localRoot(workspace, input);
  const directory = (await stat(root)).isDirectory();
  const entry = directory ? 'index.html' : basename(root);
  const folder = directory ? root : dirname(root);
  if (folder === workspace) throw new Error('Use a dedicated build folder for each page.');
  if (extname(entry).toLowerCase() !== '.html') throw new Error('Expected an HTML file or a build directory.');
  const html = await readFile(await localFile(folder, entry));
  const captures = {};
  const url = origin + '/' + encodeURIComponent(entry) + hash;

  for (const [mode, viewport] of Object.entries(viewports)) {
    const context = await browser.newContext({
      viewport, reducedMotion: 'reduce', locale: 'en-US', timezoneId: 'UTC',
      serviceWorkers: 'block', acceptDownloads: false, colorScheme: 'light',
    });
    try {
      let blocked = 0;
      await context.routeWebSocket('**/*', socket => socket.close());
      await context.route('**/*', async route => {
        const request = route.request();
        const target = new URL(request.url());
        if (target.origin !== origin || request.method() !== 'GET') {
          blocked++;
          return route.abort();
        }
        try {
          const path = await localFile(folder, decodeURIComponent(target.pathname.slice(1)) || 'index.html');
          await route.fulfill({ path, headers: { 'Content-Security-Policy': policy } });
        } catch {
          await route.fulfill({ status: 404, body: 'Asset unavailable' });
        }
      });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      const response = await page.goto(url);
      if (!response?.ok()) throw new Error('Could not open the ' + side + ' page.');
      await page.waitForFunction(() => document.fonts.status === 'loaded' &&
        [...document.images].every(img => img.loading === 'lazy' || img.complete));
      await page.evaluate(() => new Promise(requestAnimationFrame));
      const metrics = await page.evaluate(inspectPage, selectors);
      const screenshot = 'media/' + side + '-' + mode + '.png';
      const pixels = await page.screenshot({ path: join(output, screenshot), animations: 'disabled', timeout: 15000 });
      captures[mode] = { screenshot, ...metrics, blocked, sha256: createHash('sha256').update(pixels).digest('hex') };
    } finally {
      await context.close();
    }
  }
  return { entry, entrySha256: createHash('sha256').update(html).digest('hex'), captures };
}

async function localRoot(workspace, input) {
  if (!input) throw new Error('Both before and after are required.');
  const root = resolve(workspace, input);
  if (!root.startsWith(workspace + sep) || await realpath(root) !== root) {
    throw new Error('Use build directories inside the workspace without symbolic links.');
  }
  return root;
}

function summary(evidence) {
  const rows = Object.keys(viewports).map(mode => {
    const a = evidence.before.captures[mode];
    const b = evidence.after.captures[mode];
    const visible = field => field ? (field.inViewport ? 'visible' : 'outside viewport') : 'missing';
    return '| ' + mode + ' | ' + (a.sha256 === b.sha256 ? 'unchanged' : 'changed') +
      ' | ' + a.horizontalOverflowPx + ' → ' + b.horizontalOverflowPx + ' px | ' +
      visible(a.action) + ' → ' + visible(b.action) + ' |';
  });
  return ['## Skill Replay', '', '| Screen | PNG | Horizontal overflow | Primary action |',
    '| --- | --- | --- | --- |', ...rows, '',
    'Download the artifact and open **index.html** for the slider, **before-after.mp4** for the video, or **evidence.json** for the checks.',
    'Changes are observations. A successful run means the capture completed.', ''].join('\n');
}

async function main() {
  const env = process.env;
  const workspace = await realpath(env.GITHUB_WORKSPACE);
  const hash = env.SR_HASH || '';
  if (hash && !/^#[a-zA-Z0-9_-]{1,128}$/.test(hash)) throw new Error('Use a simple URL fragment including #.');
  const selectors = { headline: 'h1', action: env.SR_ACTION || 'button, [role="button"], a[href]', section: '' };
  const scratch = await mkdtemp(join(env.RUNNER_TEMP, 'skill-replay-'));
  const output = join(scratch, 'report');
  await mkdir(join(output, 'media'), { recursive: true });
  const browser = await chromium.launch({ env: { PATH: env.PATH, HOME: scratch, TMPDIR: scratch } });
  const evidence = { schemaVersion: 1, title: 'Pull request preview', context: 'Base and proposed builds at the same viewport.',
    browser: 'Chromium ' + browser.version(), viewports, selectors, hash };
  try {
    for (const side of ['before', 'after']) {
      const input = side === 'before' ? env.SR_BEFORE : env.SR_AFTER;
      evidence[side] = await captureBuild(browser, { workspace, input, side, output, hash, selectors });
    }
  } finally {
    await browser.close();
  }
  evidence.checks = checksFor(evidence.before, evidence.after, selectors);
  for (const mode of Object.keys(viewports)) {
    const before = evidence.before.captures[mode].sha256;
    const after = evidence.after.captures[mode].sha256;
    evidence.checks.push({ id: mode + '-pixels', label: mode + ' screenshot digest (prefix)',
      before: before.slice(0, 12), after: after.slice(0, 12), status: before === after ? 'same' : 'changed' });
  }
  await createBeforeAfterReport({ evidence, output, scratch, hyperframes });
  await appendFile(env.GITHUB_OUTPUT, 'directory=' + output + '\n');
  await appendFile(env.GITHUB_STEP_SUMMARY, summary(evidence));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
