// Capture the first screen as generated. Page JavaScript and off-site requests are disabled.
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serveApps } from '../../src/capture.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const skills = JSON.parse(await readFile(join(root, 'skills.lock.json')));
export const conditions = [{ id: 'baseline', label: 'No skill' }, ...skills];
const sizes = { desktop: [1280, 800], mobile: [390, 844], landscape: [667, 375] };
const hash = (value) => createHash('sha256').update(value).digest('hex');
const inputs = [
  'task.txt',
  'copy.md',
  'instructions.txt',
  'skills.lock.json',
  'outputs/assets/demo.mp4',
  'outputs/assets/demo-poster.png',
  'outputs/assets/benchmark.json',
];

export async function follow(page, selector, hash) {
  try {
    const link = page.locator(selector);
    await link.click({ timeout: 2200 });
    await page.waitForFunction((h) => location.hash === h, hash, { timeout: 1500 });
    await page.locator(hash).waitFor({ state: 'visible', timeout: 1200 });
    // Smooth scrolling updates the fragment before the destination enters the
    // viewport. Check the settled position, including when scrolling is blocked.
    return await page.evaluate(async (h) => {
      const until = performance.now() + 2500;
      let last, frames = 0;
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame);
        const box = document.querySelector(h)?.getBoundingClientRect();
        if (!box || location.hash !== h) return false;
        frames = box.top === last && box.bottom > 0 && box.top < innerHeight ? frames + 1 : 0;
        if (frames >= 4) return true;
        last = box.top;
      }
      return false;
    }, hash);
  } catch {
    return false;
  }
}

async function measure(browser, origin, id, mode, target) {
  const [width, height] = sizes[mode];
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    locale: 'en-US',
    serviceWorkers: 'block',
  });
  const blocked = new Set();
  const errors = [];
  const path = '/pages/' + id + '.html';
  const allowed = new Set([
    path,
    ...inputs.filter((f) => f.startsWith('outputs/')).map((f) => f.replace('outputs/', '/pages/')),
  ]);
  try {
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || !allowed.has(url.pathname)) {
        blocked.add(url.origin === origin ? url.pathname : 'external');
        return route.abort();
      }
      if (url.pathname === path) {
        const response = await route.fetch();
        return route.fulfill({
          response,
          headers: {
            ...response.headers(),
            'Content-Security-Policy':
              "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; media-src 'self'; base-uri 'none'; form-action 'none'",
          },
        });
      }
      return route.continue();
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.name));
    await page.goto(origin + path, { waitUntil: 'load', timeout: 12000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const filename = id + '-' + mode + '.png';
    await page.screenshot({ path: join(target, 'shots', filename), animations: 'disabled' });
    const observed = await page.evaluate(() => {
      const measureBox = (sel) => {
        const item = document.querySelector(sel);
        if (!item) return null;
        const { left, right, top, bottom, width, height } = item.getBoundingClientRect();
        const center = document.elementFromPoint(left + width / 2, top + height / 2);
        return {
          text: item.innerText.trim().replace(/\s+/g, ' '),
          top: Math.round(top),
          bottom: Math.round(bottom),
          inside: !!(
            width &&
            height &&
            left >= -1 &&
            top >= -1 &&
            right <= innerWidth + 1 &&
            bottom <= innerHeight + 1 &&
            item.checkVisibility({ opacityProperty: true, visibilityProperty: true })
          ),
          clickable: !!(center && item.contains(center)),
        };
      };
      const evidence = document.querySelector('#evidence')?.innerText ?? '';
      return {
        headline: measureBox('h1'),
        watch: measureBox('[data-testid="watch"]'),
        scrollWidth: document.documentElement.scrollWidth,
        figures:
          ['920.2', '26.8'].every((v) => evidence.includes(v)) && /100(?:[, .\s]?000|\s*k)/i.test(evidence),
      };
    });
    const watchLink = await follow(page, '[data-testid="watch"]', '#demo');
    const playback = await page.evaluate(async () => {
      const v = document.querySelector('#demo video');
      if (!v?.controls) return false;
      v.muted = true;
      try {
        return await Promise.race([
          (async () => {
            await v.play();
            await new Promise((done) => v.requestVideoFrameCallback(done));
            await new Promise((done) => v.requestVideoFrameCallback(done));
            return v.currentTime > 0 && v.videoWidth > 0 && Math.abs(v.duration - 12) < 0.1;
          })(),
          new Promise((done) => setTimeout(() => done(false), 3500)),
        ]);
      } catch {
        return false;
      } finally {
        v.pause();
      }
    });
    const evidenceLink = await follow(page, '[data-testid="evidence-link"]', '#evidence');
    const checks = {
      headline: !!observed.headline?.inside,
      action: !!(observed.watch?.inside && observed.watch.clickable),
      width: observed.scrollWidth <= width + 1,
      demo: watchLink,
      playback,
      evidence: evidenceLink && observed.figures,
    };
    return {
      checks,
      observed,
      blocked: [...blocked],
      errors,
      screenshotSha256: hash(await readFile(join(target, 'shots', filename))),
    };
  } finally {
    await context.close();
  }
}

export async function measureSet({target, pages, arms, runs}) {
  await mkdir(target, { recursive: true });
  await mkdir(join(target, 'shots')); // Refuse a reused capture directory.
  const browser = await chromium.launch();
  const server = await serveApps([{ id: 'pages', root: pages }]);
  const report = {
    measuredAt: new Date().toISOString(),
    browser: browser.version(),
    platform: process.platform,
    viewports: sizes,
    inputs: {},
    variants: [],
  };
  try {
    for (const f of inputs) report.inputs[f] = hash(await readFile(join(root, f)));
    for (const arm of arms) {
      const run = runs.find((r) => r.id === arm.id);
      if (!run || run.htmlSha256 !== hash(await readFile(join(pages, arm.id + '.html')))) {
        throw new Error('Missing or changed original for ' + arm.id);
      }
      const screens = {};
      for (const mode of Object.keys(sizes))
        screens[mode] = await measure(browser, server.origin, arm.id, mode, target);
      report.variants.push({ ...arm, ...run, screens });
      console.log(
        arm.id,
        ...Object.entries(screens).map(
          ([mode, s]) =>
            mode +
            '=' +
            (Object.keys(s.checks)
              .filter((c) => !s.checks[c])
              .join(',') || 'ok') +
            (s.blocked.length || s.errors.length ? ' [review requests]' : ''),
        ),
      );
    }
    await writeFile(join(target, 'evidence.json'), JSON.stringify(report, null, 2) + '\n');
  } finally {
    await browser.close();
    await server.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await measureSet({
    target: resolve(process.argv[2] || 'out/design-10'),
    pages: join(root, 'outputs'),
    arms: conditions,
    runs: JSON.parse(await readFile(join(root, 'runs.json'))),
  });
}
