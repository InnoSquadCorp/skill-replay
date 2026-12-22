import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { serveApps } from '../src/capture.mjs';

const canonical = 'https://innosquadcorp.github.io/skill-replay/';
const report = JSON.parse(await readFile('docs/evidence.json', 'utf8'));
const sitemap = await readFile('docs/sitemap.xml', 'utf8');
const links = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(new Set(links).size, 26);
assert.ok(links.includes(canonical + 'agents/'));
assert.ok(links.includes(canonical + 'submit/'));
assert.ok(links.includes(canonical + 'pr/'));
assert.ok(links.includes(canonical));
const live = process.argv.includes('--live');
const snap = process.argv.includes('--screens');
const server = live ? null : await serveApps([{ id: 'skill-replay', root: 'docs' }]);
const base = live ? canonical : server.origin + '/skill-replay/';
const browser = await chromium.launch();
const errors = [];
try {
  const context = await browser.newContext({ javaScriptEnabled: false, locale: 'en-US' });
  if (server) {
    // The CLI file server does not resolve directory indexes like Pages does.
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/')) url.pathname += 'index.html';
      return route.continue({ url: url.href });
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(6500);
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  page.on('requestfailed', r => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(r.url()); });
  if (snap) await mkdir('out/phase2/screens', {recursive:true});
  const titles = new Set();
  for (const lang of ['en', 'ko']) {
    const path = lang === 'en' ? 'compare/' : 'ko/compare/';
    for (let i = 0; i < report.variants.length; i++) {
      const d = report.variants[i];
      const target = path + (i ? d.id + '/' : '');
      const response = await page.goto(base + target, { timeout: 25000 });
      assert.ok(response.ok(), target);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), canonical + target);
      assert.equal(await page.locator('link[hreflang]').count(), 3);
      const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      assert.equal(schema.url, canonical + target);
      assert.ok(links.includes(schema.url));
      assert.ok(!titles.has(await page.title()));
      titles.add(await page.title());
      const internal = await page.locator('a').evaluateAll(els => els.map(el => el.href));
      for (const href of internal.filter(h => h.startsWith(base))) {
        const path = href.slice(base.length).split(/[?#]/)[0];
        assert.ok(links.includes(canonical + path) || /^shots\/.*\.png$|^evidence\.json$/.test(path), href);
      }
      assert.equal(await page.locator('a[href*="submit/"]').evaluate(a => a.href), base + 'submit/?lang=' + lang);
      assert.equal(await page.locator('a[href*="/agents/?lang="]').evaluate(a => a.href),
        base + 'agents/?lang=' + lang + (i ? '&skill=' + d.id : ''));
      if (!i) {
        assert.equal(await page.locator('.sample').count(), 10);
      } else {
        assert.equal(await page.locator('tbody tr').count(), 3);
        const play = await page.locator('.numbers .pill').evaluate(a => a.hash.slice(1));
        assert.ok(play.startsWith(i.toString(16) + '0'));
        assert.equal(play.split('').sort().join(''), '0123456789a');
        for (const [mode,screen] of Object.entries(d.screens)) {
          const radio = page.locator('label[for="' + mode + '"]');
          await radio.click();
          assert.equal(await page.locator('.pair:visible').count(), 1);
          const images = page.locator('.pair.' + mode + ' img');
          assert.equal(await images.count(), 2);
          assert.deepEqual(await images.evaluateAll(async els => Promise.all(els.map(async img => {
            await img.decode(); return [img.naturalWidth, img.naturalHeight];
          }))), [report.viewports[mode], report.viewports[mode]]);
          const { top, bottom } = screen.observed.watch;
          assert.ok((await page.locator('table').innerText()).includes(top + '–' + bottom));
        }
        await page.locator('label[for=desktop]').click();
      }
      for (const width of [1366, 768, 390, 320]) {
        await page.setViewportSize({width, height: 850});
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), target + ':' + width);
        if (snap && [0, 2, 8].includes(i) && [1366,390].includes(width)) {
          await page.screenshot({ path: 'out/phase2/screens/' + lang + '-' + i + '-' + width + '.png', fullPage: !!i });
        }
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log('Verified 22 static pages, 60 screenshot pairs, 4 widths, both languages and sitemap links.');
} finally {
  await browser.close();
  await server?.close();
}
