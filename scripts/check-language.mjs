import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { serveApps } from '../src/capture.mjs';
import { offlineReport } from '../src/sample.mjs';

const tmp = await mkdtemp(join(tmpdir(), 'skill-replay-language-'));
const downloads = process.argv[2] ? resolve(process.argv[2]) : tmp;
const entries = [
  ['Skill-Replay-Press-Kit.html', 'Skill-Replay-Launch.zip', 'index.html', 10],
  ['Skill-Replay-Communities.html', 'Skill-Replay-Community-Kit.zip', 'communities.html', 7],
];
const web = await serveApps([{ id: 'site', root: 'docs' }]);
const site = web.origin + '/site/';
const errors = [];
const file = path => pathToFileURL(join(downloads, path)).href;
const lang = page => page.locator('html').getAttribute('lang');
const toggle = page => page.locator('#lang').click();

async function open(browser, url, options = {}) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(10000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (['error', 'warning'].includes(msg.type())) errors.push(msg.text().slice(0, 140));
  });
  page.on('request', request => {
    const u = new URL(request.url());
    if (/^https?:$/.test(u.protocol) && (url.startsWith('file:') || u.origin !== web.origin)) errors.push(u.origin);
  });
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url().slice(0, 100)); });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async s => { window.lastCopy = s; } } });
  });
  await page.goto(url);
  assert.equal(page.url(), url);
  assert.match(await page.title(), /Skill Replay/);
  await page.locator('h1').first().waitFor();
  return page;
}

async function checkKit(page, count, mobile) {
  assert.equal(await lang(page), 'en');
  const cards = await page.evaluate(() => globalThis.skillReplayKit.cards);
  assert.equal(cards.length, count);
  const pick = async id => {
    if (mobile) await page.locator('nav select').selectOption(id);
    else await page.locator('nav button[data-id="' + id + '"]').click();
    await page.waitForFunction(key => document.querySelector('nav [aria-current=true]').dataset.id === key, id);
  };
  const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  let copies = 0;
  for (const code of ['en', 'ko']) {
    if (code === 'ko') {
      const previous = new URL(page.url()).hash;
      await toggle(page);
      assert.equal(new URL(page.url()).hash, previous);
      assert.equal(await lang(page), code);
    }
    for (const c of cards) {
      await pick(c.id);
      const data = c[code];
      assert.equal(await page.locator('main h1').innerText(), data.title);
      assert.deepEqual(await page.locator('.entry pre').allTextContents(), data.parts.map(([, body]) => body));
      if (code === 'en') assert.doesNotMatch(await page.locator('main').innerText(), /[가-힣]/);
      else assert.match(await page.locator('main h2').innerText(), /[가-힣]/);
      await page.evaluate(() => Promise.all(Array.from(document.images, img => img.decode())));
      const media = c.media.map(name => name.replace('{lang}', code));
      assert.deepEqual(await page.locator('a.save').evaluateAll(els => els.map(a => a.download)), media);
      if (c.id === '01') {
        const [download] = await Promise.all([page.waitForEvent('download'), page.locator('a.save').first().click()]);
        const bytes = await readFile(await download.path());
        assert.ok(bytes.equals(await readFile('docs/kits/media/' + media[0])));
      }
      await fit();
      for (const [idx, [, body]] of data.parts.entries()) {
        await page.locator('.copy').nth(idx).click();
        assert.equal(await page.evaluate(() => window.lastCopy), body);
        copies++;
      }
    }
    await pick('plan');
    assert.equal(await page.locator('table tbody tr').count(), 3);
    if (code === 'en') assert.doesNotMatch(await page.locator('article').innerText(), /[가-힣]/);
    else assert.match(await page.locator('article').innerText(), /[가-힣]/);
    await fit();
  }
  await page.close();
  console.log('Verified', count, 'channels,', copies, 'copy actions, downloads and both guides at', mobile ? 360 : 1366);
}

let browser;
try {
  if (downloads === tmp) {
    execFileSync(process.execPath, ['scripts/build-kits.mjs', tmp]);
    execFileSync(process.execPath, ['scripts/standalone.mjs', join(tmp, 'skill-replay.html')]);
    await writeFile(join(tmp, 'skill-replay-pr-1.html'), await offlineReport());
  }
  const files = [[file('skill-replay.html'), 'ko'], [file('skill-replay-pr-1.html'), 'ko']];
  for (const [html, zip, , count] of entries) {
    const unpacked = join(tmp, String(count));
    execFileSync('unzip', ['-q', join(downloads, zip), '-d', unpacked]);
    files.push([file(html), 'en'], [pathToFileURL(join(unpacked, 'Skill-Replay', 'index.html')).href, 'en']);
  }
  // Reopen from disk using a fresh browser process, never the user's browser profile.
  const profile = join(tmp, 'profile');
  for (const first of [true, false]) {
    browser = await chromium.launchPersistentContext(profile, { locale: 'ko-KR', offline: true });
    for (const [url, initial] of files) {
      const page = await open(browser, url);
      const alternate = initial === 'en' ? 'ko' : 'en';
      assert.equal(await lang(page), first ? initial : alternate, url);
      if (first) {
        await toggle(page);
        await page.reload();
        assert.equal(await lang(page), alternate);
      } else {
        await page.goto(url + '?lang=' + initial);
        assert.equal(await lang(page), initial);
        await page.goto(url);
        assert.equal(await lang(page), alternate);
      }
      await page.close();
    }
    await browser.close();
  }
  console.log('Saved preferences survived browser restart for both replays, standalone kits and ZIPs.');
  browser = await chromium.launch();
  for (const [html, , route, count] of entries) {
    for (const mobile of [false, true]) {
      const url = mobile ? file(html) : site + 'kits/' + route;
      const page = await open(browser, url, { locale: 'ko-KR', offline: mobile,
        viewport: mobile ? {width:360, height:740} : {width:1366, height:850} });
      await checkKit(page, count, mobile);
    }
  }
  const page = await open(browser, site + 'index.html?lang=ko#1023456789a', { locale:'en-US' });
  await toggle(page);
  await page.reload();
  assert.equal(await lang(page), 'en');
  assert.ok(page.url().endsWith('?lang=en#1023456789a'));
  await toggle(page);
  await page.goto(site + 'pr/index.html');
  assert.equal(await lang(page), 'ko');
  await page.goto(site + 'kits/index.html');
  assert.equal(await lang(page), 'en', 'Kits start in English independently of the demo');
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  for (const [url] of files) {
    await page.goto(url);
    assert.equal(await lang(page), 'en');
    await toggle(page);
    assert.equal(await lang(page), 'ko');
  }
  assert.deepEqual(errors, []);
  console.log('Link override, draw, separate kit preference and blocked storage passed.');
} finally {
  await browser?.close();
  await web.close();
  await rm(tmp, { recursive:true, force:true });
}
