import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { serveApps } from '../src/capture.mjs';
import { offlineReport } from '../src/sample.mjs';

const live = process.argv.includes('--live');
const output = process.argv.includes('--screens');
const tmp = await mkdtemp(join(tmpdir(), 'skill-replay-video-'));
const sample = join(tmp, 'demo.html');
const browser = await chromium.launch();
const server = live ? null : await serveApps([{id:'play',root:'docs'}]);
const web = live ? 'https://innosquadcorp.github.io/skill-replay/pr/' : server.origin + '/play/pr/index.html';
const errors = [];
try {
  await writeFile(sample, await offlineReport());
  if (output) await mkdir('out/phase3/screens', {recursive:true});
  for (const [w,h,lang,file] of [[1366,845,'en-US'],[390,844,'ko-KR'],[320,640,'en-US'],[820,960,'ko-KR'],[1280,800,'ko-KR',true]]) {
    const page = await browser.newPage({locale:lang, offline:!!file, viewport:{width:w,height:h}});
    page.setDefaultTimeout(10000);
    page.on('pageerror', e=>errors.push(e.message));
    page.on('response', r=>{if (r.status()>=400) errors.push(r.url().slice(0,150));});
    page.on('request', r=>{
      const url=new URL(r.url());
      if (['http:','https:'].includes(url.protocol) && (file || url.origin !== new URL(web).origin)) errors.push(url.host);
    });
    await page.goto(file ? pathToFileURL(sample).href : web, {timeout:25000});
    assert.equal(await page.locator('html').getAttribute('lang'),lang.slice(0,2));
    assert.equal(await page.locator('[data-view][aria-pressed=true]').getAttribute('data-view'),w<=660?'mobile':'desktop');
    async function fit() {
      await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), 'Overflow at '+w);
    }
    await fit();
    if (output) await page.screenshot({path:'out/phase3/screens/'+(live?'live-':'')+w+'.png',fullPage:true});
    for (const mode of ['desktop','mobile']) {
      await page.locator('[data-view='+mode+']').click();
      assert.equal(await page.locator('.frame:visible').getAttribute('data-screen'),mode);
      await fit();
      for(const value of [100,0,50]){
        await page.locator('[data-position="'+value+'"]').click();
        assert.equal(await page.locator('#split').inputValue(),String(value));
        assert.equal(await page.locator('#stage').evaluate(el=>el.style.getPropertyValue('--split')),value+'%');
      }
      await page.locator('#split').press('ArrowRight');
      assert.equal(await page.locator('#split').inputValue(),'51');
      const box = await page.locator('#split').boundingBox();
      await page.mouse.move(box.x+box.width*.51,box.y+box.height*.5);
      await page.mouse.down();
      await page.mouse.move(box.x+box.width*.75,box.y+box.height*.5,{steps:5});
      await page.mouse.up();
      assert.ok(Math.abs(Number(await page.locator('#split').inputValue())-75)<=2);
    }
    await page.locator('#lang').click();
    assert.notEqual(await page.locator('html').getAttribute('lang'),lang.slice(0,2));
    await fit();
    await page.locator('#watch').click();
    await page.waitForFunction(()=>document.querySelector('video').currentTime>0);
    assert.deepEqual(await page.locator('video').evaluate(v=>[v.videoWidth,v.videoHeight,Math.round(v.duration)]),[1920,1080,12]);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.querySelector('video').paused);
    assert.ok(await page.locator('dialog').isHidden());
    const [download] = await Promise.all([page.waitForEvent('download'),page.locator('a[download$=".json"]').click()]);
    assert.ok((await readFile(await download.path())).equals(await readFile('docs/pr/evidence.json')));
    await page.close();
    console.log(w, lang, file?'offline':live?'Pages':'local', 'slider, MP4 and evidence passed');
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  await server?.close();
  await rm(tmp,{recursive:true,force:true});
}
