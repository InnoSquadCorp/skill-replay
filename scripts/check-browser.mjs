import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serveApps } from '../src/capture.mjs';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';

const browser = await chromium.launch();
const server = await serveApps([{ id: 'play', root: 'docs' }]);
const base = server.origin + '/play/index.html';
const errors = [];
const repo = 'https://github.com/InnoSquadCorp/skill-replay';
const draw = '#2801345679a';
const replay = 'https://innosquadcorp.github.io/skill-replay/' + draw;
// Decoding two captures and encoding a new PNG can exceed the UI timeout on a busy runner.
const waitForCard = page => page.locator('.poster img').waitFor({ state: 'visible', timeout: 15000 });

async function downloadCard(page, filename) {
  const save = page.locator('.share-panel [download]');
  await save.waitFor({ state: 'visible' });
  const [download] = await Promise.all([page.waitForEvent('download'), save.click()]);
  assert.equal(download.suggestedFilename(), filename);
  const bytes = await readFile(await download.path());
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1600, 900]);
  assert.equal(await page.locator('.poster img').getAttribute('src'), await save.getAttribute('href'));
  return bytes;
}

async function pickWinner(page, id) {
  for (let i = 0; i < 10; i++) {
    const right = await page.locator('.match .shot').nth(1).getAttribute('data-id');
    await page.keyboard.press(right === id ? 'b' : 'a');
  }
  await waitForCard(page);
  assert.equal(await page.locator('.result-row .shot').getAttribute('data-id'), id);
}

async function checkSharing() {
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    // Capture the exact payload without writing to a real clipboard or opening the OS share sheet.
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(text) {
          window.copied = text;
        },
      },
    });
    navigator.canShare = ({ files }) => files[0]?.type === 'image/png';
    navigator.share = async ({ files, text }) => {
      window.shared = { name: files[0].name, size: files[0].size, text };
      throw new DOMException('Cancelled', 'AbortError');
    };
  });
  await page.goto(base + draw);
  assert.equal(await page.locator('.share-panel').count(), 0);
  await pickWinner(page, 'industrial-brutalist-ui');
  const file = 'skill-replay-industrial-brutalist-ui-en.png';
  const card = await downloadCard(page, file);
  await page.locator('[data-action=copy]').click();
  const text = await page.evaluate(() => window.copied);
  assert.match(text, /Industrial Brutalist UI/);
  assert.deepEqual(text.split('\n').slice(1), [replay]);
  await page.locator('[data-action=share]').click();
  assert.deepEqual(await page.evaluate(() => window.shared), { name: file, size: card.length, text });
  assert.equal(await page.locator('dialog[open]').count(), 0);
  assert.equal(await page.getByRole('link', { name: 'Star on GitHub' }).getAttribute('href'), repo);
  assert.equal(await page.getByRole('link', { name: 'Compare your own pages' }).getAttribute('href'),
    repo + '#replay-your-own-work');
  await page.evaluate(() => {
    navigator.canShare = () => false;
    navigator.clipboard.writeText = async () => {
      throw new Error('Denied');
    };
  });
  await page.locator('#lang').click();
  await waitForCard(page);
  assert.ok(await page.locator('[data-action=share]').isHidden());
  const ko = await downloadCard(page, file.replace('-en.', '-ko.'));
  assert.ok(!ko.equals(card));
  await page.locator('[data-action=copy]').click();
  const fallback = await page.locator('dialog textarea').inputValue();
  assert.ok(fallback.includes('Industrial Brutalist UI') && fallback.endsWith(replay));
  await page.keyboard.press('Escape');
  await page.locator('[data-action=undo]').click();
  assert.equal(await page.locator('.poster').count(), 0);
  await page.goto(base + '?again' + new URL(replay).hash);
  assert.equal(await page.locator('html').getAttribute('lang'), 'ko');
  await page.locator('#lang').click();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.deepEqual(await page.locator('.match .shot').evaluateAll(els => els.map(el => el.dataset.id)),
    ['design-taste-frontend', 'industrial-brutalist-ui']);
  await pickWinner(page, 'baseline');
  assert.match(await page.locator('.poster img').getAttribute('alt'), /No skill/);
  // A blocked canvas must not prevent copying a result or following either project link.
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.toBlob = (callback) => callback(null);
  });
  await page.locator('#lang').click();
  await page.locator('.poster [role=status]').filter({ hasText: '이미지를 만들지 못했어요' }).waitFor();
  assert.ok(await page.locator('[download]').isHidden());
  assert.equal(await page.locator('.project-links a').count(), 2);
  await page.locator('[data-action=copy]').click();
  assert.ok((await page.evaluate(() => window.copied)).endsWith(replay));
  await page.close();
  console.log('PNG, share payload, cancellation, clipboard fallback, draw replay and GitHub links passed.');
}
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
      // Generated PNGs use blob: URLs with the same origin as the page.
      if (new URL(r.url()).origin !== server.origin) errors.push('Unexpected request ' + r.url());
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
    await page.goto(base + draw);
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
    const title = await page.locator('.head h2').innerText();
    await waitForCard(page);
    assert.ok((await page.locator('.poster img').getAttribute('alt')).includes(title));
    assert.equal(await page.getByRole('link', { name: 'GitHub에서 스타 주기' }).getAttribute('href'), repo);
    assert.equal(await page.getByRole('link', { name: '내 화면 직접 비교하기' }).getAttribute('href'),
      repo + '/blob/main/README.ko.md#내-작업-비교하기');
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
  await checkSharing();
  const cards = await browser.newPage({ viewport: { width: 360, height: 740 }, locale: 'ko-KR' });
  cards.on('pageerror', e => errors.push(e.message));
  await cards.goto(base + draw);
  const designs = await cards.evaluate(() => globalThis.replayData.designs.map(item => item.id));
  assert.equal(designs.length, 11);
  for (const id of designs) {
    await pickWinner(cards, id);
    const preview = cards.locator('.poster img');
    await preview.evaluate(img => img.decode());
    assert.deepEqual(await preview.evaluate(img => [img.naturalWidth, img.naturalHeight]), [1600, 900], id);
    assert.equal(await cards.locator('a[download]').getAttribute('download'), 'skill-replay-' + id + '-ko.png');
    await cards.locator('[data-action=restart]').click();
  }
  await cards.close();
  console.log('All eleven PNG result cards passed at 360 × 740.');
  const page = await browser.newPage({ locale: 'en-US' });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('Unexpected offline request ' + r.url());
  });
  await page.goto(pathToFileURL(resolve('docs/index.html')).href);
  assert.equal(await page.locator('.pick').count(), 2);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await page.keyboard.press('b');
  assert.equal(await page.locator('.counter b').innerText(), '02');
  await page.goto(pathToFileURL(resolve('docs/index.html')).href + '?new' + draw);
  await pickWinner(page, 'baseline');
  await downloadCard(page, 'skill-replay-baseline-en.png');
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
    await pickWinner(page, 'design-taste-frontend');
    await downloadCard(page, 'skill-replay-design-taste-frontend-en.png');
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  assert.deepEqual(errors, []);
  console.log('Offline open and pick passed. No warnings, errors or external requests in the HTTP tests.');
} finally {
  await browser.close();
  await server.close();
}
