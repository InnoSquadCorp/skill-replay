import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serveApps } from '../src/capture.mjs';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';

const browser = await chromium.launch();
const server = await serveApps([{ id: 'play', root: 'docs' }]);
const base = server.origin + '/play/index.html';
const errors = [];
const cases = [
  [1440, 1024],
  [1280, 800],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [667, 375],
  [390, 844],
  [360, 740],
  [320, 640],
];
try {
  for (const [width, height] of cases) {
    const page = await browser.newPage({
      viewport: { width, height },
      locale: 'en-US',
      reducedMotion: 'reduce',
    });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) errors.push(m.text());
    });
    page.on('request', (r) => {
      if (!r.url().startsWith(server.origin)) errors.push('Unexpected request ' + r.url());
    });
    page.on('response', (r) => {
      if (!r.ok()) errors.push(r.url() + ' ' + r.status());
    });
    page.setDefaultTimeout(3000);
    const click = (action) =>
      page
        .locator('[data-action="' + action + '"]')
        .first()
        .click();
    const fit = async (label) => {
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        true,
        width + ' overflow at ' + label,
      );
      await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
    };
    const pair = () =>
      page.locator('.match img').evaluateAll((items) => items.map((i) => i.getAttribute('src')));
    await page.goto(base + '#2801345679a');
    assert.equal(new URL(page.url()).pathname, '/play/index.html');
    assert.match(await page.title(), /Skill Replay/);
    assert.equal(await page.locator('h1').innerText(), 'Which one would you ship?');
    assert.equal(await page.locator('vite-error-overlay,nextjs-portal').count(), 0);
    assert.equal(await page.locator('.pick').count(), 2);
    assert.doesNotMatch(await page.locator('body').innerText(), /Taste Skill|Industrial Brutalist/);
    await fit('initial');
    const first = await pair();
    assert.match(first[0], /design-taste-frontend/);
    assert.match(first[1], /industrial-brutalist-ui/);
    if (width >= 1024 || width === 390) {
      assert.ok(
        await page.locator('.bar').evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight + 1),
        width + ' controls below fold',
      );
    }
    await click('zoom');
    await page.keyboard.press('a');
    assert.equal(await page.locator('dialog[open] img').count(), 1);
    await page.keyboard.press('Escape');
    assert.deepEqual(await pair(), first);
    await page.keyboard.press('a');
    assert.notDeepEqual(await pair(), first);
    await click('undo');
    assert.deepEqual(await pair(), first);
    await click('mix');
    assert.notDeepEqual(await pair(), first);
    await page.locator('[data-mode=mobile][data-action=screen]').click();
    await fit('mobile');
    await page.locator('[data-mode=desktop][data-action=screen]').click();
    await fit('desktop');
    await click('reveal');
    assert.equal(await page.locator('.thumb').count(), 2);
    await click('back');
    await page.locator('#lang').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'ko');
    await fit('Korean');
    await page.locator('#how').click();
    await page.locator('summary').click();
    assert.match(await page.locator('pre').innerText(), /Skill Replay/);
    await page.locator('#close').click();
    for (let i = 0; i < 10; i++) {
      assert.equal(await page.locator('.counter b').innerText(), String(i + 1).padStart(2, '0'));
      if (i % 2) await page.keyboard.press('b');
      else await click('pick');
    }
    const title = await page.locator('h1').innerText();
    assert.equal(await page.locator('.checks li').count(), 6);
    assert.equal(await page.locator('.miss').count(), 1);
    await fit('winner');
    await click('undo');
    await click('pick');
    await click('all');
    assert.equal(await page.locator('.thumb').count(), 11);
    await fit('gallery');
    await page.locator('.thumb[data-id=industrial-brutalist-ui]').click();
    await fit('long label');
    for (const mode of ['desktop', 'mobile', 'landscape']) {
      await page.locator('[data-action=screen][data-mode=' + mode + ']').click();
      assert.equal(await page.locator('.miss').count(), mode === 'landscape' ? 1 : 0);
      await fit(mode);
    }
    await click('back');
    await click('back');
    assert.equal(await page.locator('[data-action=copy]').count(), 1);
    await click('restart');
    assert.equal(await page.locator('.counter b').innerText(), '01');
    await page.close();
    console.log(width + ' × ' + height + ' passed, first winner ' + title);
  }
  const page = await browser.newPage();
  await page.goto(pathToFileURL(resolve('docs/index.html')).href);
  assert.equal(await page.locator('.pick').count(), 2);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await page.keyboard.press('b');
  assert.equal(await page.locator('.counter b').innerText(), '02');
  const temp = await mkdtemp(join(tmpdir(), 'replay-offline-'));
  try {
    const file = join(temp, 'replay.html');
    execFileSync(process.execPath, ['scripts/standalone.mjs', file]);
    await page.goto(pathToFileURL(file).href);
    await page.locator('#all').click();
    assert.equal(await page.locator('.thumb').count(), 11);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    assert.equal(
      await page
        .locator('.result-note a')
        .evaluate(async (el) => (await (await fetch(el.href)).json()).variants.length),
      11,
    );
    await page.locator('.brand').click();
    await page.locator('.pick').first().waitFor();
    assert.equal(page.url(), pathToFileURL(file).href);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  assert.deepEqual(errors, []);
  console.log('Offline open and pick passed. No warnings, errors or external requests in the HTTP tests.');
} finally {
  await browser.close();
  await server.close();
}
