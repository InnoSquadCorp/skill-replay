import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serveApps} from '../src/capture.mjs';

const live = process.argv.includes('--live');
const screens = process.argv.includes('--screens');
const server = live ? null : await serveApps([{id:'web',root:'docs'}]);
const base = live ? 'https://innosquadcorp.github.io/skill-replay/' : server.origin + '/web/';
const origin = new URL(base).origin;
const browser = await chromium.launch();
const fixture = file => 'docs/shots/' + file + '.png';
const repo = 'https://github.com/InnoSquadCorp/skill-replay';
const source = repo + '/blob/main/skills/skill-replay/SKILL.md';
const blocked = [];
const errors = [];

try {
  if (screens) await mkdir('out/phase4', {recursive:true});
  const page = await browser.newPage();
  page.setDefaultTimeout(9500);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0,140)); });
  await page.route('**/*', route => {
    const r = route.request();
    const u = new URL(r.url());
    if (u.protocol === 'blob:' || u.protocol === 'data:') return route.continue();
    if (u.origin !== origin || r.method() !== 'GET' || /local-secret|SKILL\.md/i.test(u.href)) {
      blocked.push(u.origin);
      return route.abort();
    }
    if (server && u.pathname.endsWith('/')) u.pathname += 'index.html';
    return route.continue({url:u.href});
  });
  const q = s => page.locator(s);
  const fit = async () => {
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  for (const [width,lang] of [[1366,'en'],[820,'ko'],[390,'ko'],[320,'en']]) {
    await page.setViewportSize({width,height:850});
    await page.goto(base + '?lang=' + lang,{timeout:30000});
    assert.equal(await q('#submit-skill').getAttribute('href'),'submit/?lang=' + lang);
    await q('#submit-skill').click();
    await q('#ref option').first().waitFor({state:'attached'});
    assert.equal(await q('html').getAttribute('lang'),lang);
    assert.equal(await q('#ref option').count(),11);
    assert.equal(await q('#ref').inputValue(),'baseline');
    await fit();
    if (screens) await page.screenshot({path:'out/phase4/'+(live?'live-':'local-')+width+'.png',fullPage:true});
    for (const mode of ['desktop','mobile','landscape']) {
      await q('[data-mode='+mode+']').click();
      await fit();
      assert.ok((await q('#left').getAttribute('src')).endsWith('baseline-'+mode+'.png'));
      await q('#split').press('ArrowRight');
      assert.equal(await q('#split').inputValue(),'51');
      for(const n of [100,0,50]){
        await q('[data-at="'+n+'"]').click();
        assert.equal(await q('#stage').evaluate(e=>e.style.getPropertyValue('--split')),n+'%');
      }
    }
    await q('#lang').click();
    assert.notEqual(await q('html').getAttribute('lang'),lang);
    await fit();
  }

  await q('#ref').selectOption('hallmark');
  assert.ok(await q('#save-pair').isHidden());
  for (const mode of ['mobile','landscape','desktop']) {
    await q('#shot').setInputFiles(fixture('impeccable-'+mode));
    await q('[data-mode="'+mode+'"][aria-pressed=true]').waitFor();
    await q('#right[src^="blob:"]').waitFor();
    await fit();
    assert.ok((await q('#left').getAttribute('src')).endsWith('hallmark-'+mode+'.png'));
    const [pair] = await Promise.all([page.waitForEvent('download'), q('#save-pair').click()]);
    assert.equal(pair.suggestedFilename(), 'skill-replay-hallmark-vs-local-'+mode+'.png');
    const png = await readFile(await pair.path());
    const [w,h] = await q('#left').evaluate(e=>[e.naturalWidth,e.naturalHeight]);
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w*2+60,h+120]);
    assert.ok(!png.includes('impeccable-'));
    if (screens) await pair.saveAs('out/phase4/'+(live?'live-':'local-')+mode+'-pair.png');
  }
  await q('[data-mode=mobile]').click();
  const before = await q('#right').getAttribute('src');
  for (const input of ['experiments/design-10/outputs/assets/demo-poster.png',
    {name:'trick.png',mimeType:'image/png',buffer:Buffer.from('<svg></svg>')}]) {
    await q('#shot').setInputFiles(input);
    await q('#local-error').waitFor();
    assert.equal(await q('#right').getAttribute('src'),before);
  }
  await q('#reset').click();
  assert.ok(await q('#save-pair').isHidden());
  assert.ok((await q('#right').getAttribute('src')).endsWith('frontend-design-mobile.png'));
  for (const [type, scale] of [['image/jpeg', 2], ['image/webp', 3]]) {
    await q('#drop').evaluate(async (drop, {type, scale}) => {
      const canvas = document.createElement('canvas');
      canvas.width = 390 * scale;
      canvas.height = 844 * scale;
      const blob = await new Promise(done => canvas.toBlob(done, type));
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File([blob], 'test.' + type.split('/')[1], {type}));
      drop.dispatchEvent(new DragEvent('drop', {dataTransfer}));
    }, {type,scale});
    await q('#right[src^="blob:"]').waitFor();
    await fit();
    assert.equal(await q('#right').evaluate(img=>img.naturalWidth),390 * scale);
    await q('#reset').click();
  }
  await q('[data-mode=desktop]').click();
  assert.ok((await q('#right').getAttribute('src')).startsWith('blob:'));

  await q('summary').click();
  const secret = 'local-secret <b>plain text</b>';
  const md = text => ({name:'SKILL.md', mimeType:'text/markdown', buffer:Buffer.from(text)});
  await q('#md').setInputFiles(md('  '));
  await q('#md-error').waitFor();
  const [download] = await Promise.all([page.waitForEvent('download'),q('#md').setInputFiles(md(secret))]);
  assert.equal(download.suggestedFilename(),'skill-replay-prompt.txt');
  const get = f=>readFile('experiments/design-10/'+f,'utf8');
  const expected = await get('instructions.txt') + '\nOPTIONAL SKILL.md\n' + secret + '\n\nMATERIAL\n' +
    await get('copy.md') + '\n\nDESIGN BRIEF\n' + await get('task.txt');
  assert.equal(await readFile(await download.path(),'utf8'),expected);
  assert.ok(!(await page.locator('body').innerText()).includes(secret));
  for(const bad of ['javascript:alert(1)',source.replace('github.com','github.com.example'),source+'?token=secret',
                   ...['%2e%2e', '%2F', '%0a', '%', 'a%3Fb', 'a%40b', 'a%23b', '%252f'].map(segment=>source.replace('main',segment)),
                   source+'#L1',source.replace('blob','tree'),source.replace('/main/', '/main/../'),source.replace('SKILL.md','README.md')]) {
    await q('#url').fill(bad);
    assert.equal(await q('#issue').getAttribute('href'),null);
    assert.equal(await q('#url').getAttribute('aria-invalid'),'true');
  }
  const international = source.replace('skill-replay/SKILL.md','디자인 비교/SKILL.md');
  for (const candidate of [international,encodeURI(international)]) {
    await q('#url').fill(candidate);
    const target = new URL(await q('#issue').getAttribute('href'));
    assert.ok(target.searchParams.get('body').includes(encodeURI(international)));
  }
  await q('#url').fill(source);
  const link = new URL(await q('#issue').getAttribute('href'));
  assert.equal(link.origin+link.pathname,repo + '/issues/new');
  assert.equal(link.searchParams.get('title'),'[Skill request] InnoSquadCorp/skill-replay');
  const body = link.searchParams.get('body');
  assert.ok(body.includes(source) && body.includes('Hallmark (hallmark)'));
  for(const name of [secret,'local-secret','blob:', 'impeccable-desktop.png']) assert.ok(!body.includes(name));
  await q('#ref').selectOption('baseline');
  assert.ok(new URL(await q('#issue').getAttribute('href')).searchParams.get('body').includes('No skill (baseline)'));
  await q('#url').fill('');
  assert.equal(await q('#issue').getAttribute('href'),null);
  await fit();
  assert.deepEqual(blocked,[]);
  assert.deepEqual(errors,[]);
  console.log('Submission preview passed on '+(live?'Pages':'localhost')+' with 4 widths, 3 PNG exports, both languages, private prompt, uploads and public draft validation.');
} finally {
  await browser.close();
  await server?.close();
}
