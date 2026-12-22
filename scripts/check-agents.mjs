import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { serveApps } from '../src/capture.mjs';
import { follow } from '../experiments/design-10/measure.mjs';

const live=process.argv.includes('--live');
const screens=process.argv.includes('--screens');
const save='out/engines/screens';
const host='https://innosquadcorp.github.io/skill-replay/';
const server=live?null:await serveApps([{id:'main',root:'docs'}]);
const base=live?host:server.origin+'/main/';
const path=base+'agents/';
const browser=await chromium.launch();
const report=JSON.parse(await readFile('docs/agents/evidence.json','utf8'));
const ids=[...new Set(report.variants.map(item=>item.skill))];
const errors=[];
if(screens) await mkdir(save,{recursive:true});
try {
  if (!live) {
    const scrolling = await browser.newPage({viewport:{width:390,height:844}});
    const fixture = css => '<style>html{scroll-behavior:smooth}#demo{height:40px;'+css+'}</style>'+
      '<a href="#demo">Watch</a><div style="height:1400px"></div><div id="demo">Film</div>';
    await scrolling.setContent(fixture(''));
    assert.equal(await follow(scrolling,'a','#demo'),true,'wait for smooth scrolling');
    await scrolling.goto('about:blank');
    await scrolling.setContent(fixture('position:fixed;top:1500px'));
    assert.equal(await follow(scrolling,'a','#demo'),false,'a hash change cannot prove the target is on screen');
    await scrolling.close();
  }
  const page=await browser.newPage({locale:'en-US',viewport:{width:1440,height:945}});
  page.setDefaultTimeout(9500);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value: {
      writeText: async value => { window.copiedURL = value; }
    }});
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.url());});
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.origin!==new URL(base).origin || route.request().method()!=='GET') {
      errors.push(u.origin);
      return route.abort();
    }
    if (server && u.pathname.endsWith('/')) u.pathname+='index.html';
    return route.continue({url:u.href});
  });
  const q=sel=>page.locator(sel);
  const go=async url=>{await page.goto(url,{timeout:30000});await q('.shot').first().waitFor();};
  const match=()=>q('.shot img').evaluateAll(els=>els.map(e=>e.getAttribute('src')));
  const fit=async()=>{
    await page.evaluate(()=>Promise.all([...document.querySelectorAll('.shot img')].map(e=>e.decode())));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),await page.title());
  };
  const blind=async()=>{
    assert.equal(await q('.pick').count(),3);
    assert.equal(await q('#cards figcaption').count(),0);
    assert.doesNotMatch(await q('#play').innerText(),/Claude|Gemini|Codex|Antigravity|Anthropic|Hallmark|Apple Design|Taste Skill|Impeccable|Classic|Plain prompt/);
    assert.equal(new Set(await match()).size,3);
    await fit();
  };
  for(const width of [1440,1024,768,390,320]){
    await page.setViewportSize({width,height:width>1000?900:820});
    await page.goto(base+'?lang='+(width===390?'ko':'en'),{timeout:30000});
    await q('#agent-nav:visible,#agent-test:visible').click();
    await q('.pick').first().waitFor();
    assert.equal(await q('html').getAttribute('lang'),width===390?'ko':'en');
    await blind();
    await go(path+'?match=1012&lang='+(width===390?'ko':'en'));
    if (screens) await page.screenshot({path:save+'/'+(live?'prod':'play')+'-'+width+'.png'});
    await q('.shot').first().click();
    assert.ok(await q('dialog').isVisible());
    await page.keyboard.press('a');
    await page.keyboard.press('Escape');
    await blind();
    await q('#lang').click();
    await blind();
    await q('[data-size=landscape]').click();
    await page.keyboard.press('b');
    assert.equal(await q('.info b').count(),1);
    assert.equal(await q('.info').count(),3);
    assert.equal(await q('#finding strong').innerText(),'Anthropic Frontend Design');
    assert.match(await q('#choice').innerText(),/Claude Code/);
    assert.match(await q('#finding').innerText(),/0\/3.*3\/3/);
    await fit();
    if(screens) await page.screenshot({path:save+'/'+(live?'live':'local')+'-revealed-'+width+'.png',fullPage:true});
  }

  await page.setViewportSize({width:1280,height:860});
  await go(path+'?match=3210&lang=en');
  const first=await match();
  await q('#share').click();
  const copied = await page.evaluate(()=>window.copiedURL);
  assert.ok(copied.startsWith(host+'agents/?match=3210&view=desktop'));
  await go(copied.replace(host,base));
  assert.deepEqual(await match(),first);
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')};});
  await q('#share').click();
  assert.equal(await q('#manual').inputValue(),copied);
  await go(path+'?match=0000&view=constructor&skill=unknown&reveal=1');
  await blind();

  const seen=new Set();
  for(let round=0;round<11;round++){
    await blind();
    const before=(await match()).map(file=>file.replace(/^shots\/|-(desktop|mobile|landscape)\.png$/g,''));
    const trio=before.map(id=>report.variants.find(item=>item.id===id));
    assert.equal(new Set(trio.map(s=>s.skill)).size,1);
    assert.equal(new Set(trio.map(s=>s.provider)).size,3);
    seen.add(trio[0].skill);
    if(round===0) await q('#reveal').click();
    else await q('.pick').nth(round%3).click();
    assert.equal(await q('.pick').count(),0);
    for(const mode of Object.keys(report.viewports)){
      await q('[data-size='+mode+']').click();
      await fit();
      assert.deepEqual(await match(),trio.map(s=>'shots/'+s.id+'-'+mode+'.png'));
      for(const [i,s] of trio.entries()){
        const n=Object.values(s.screens[mode].checks).filter(Boolean).length;
        assert.equal(await q('.detail strong').nth(i).innerText(),n+'/6');
        assert.equal(await q('figure').nth(i).locator('details p').count(),6);
      }
    }
    if(round===10) assert.ok(await q('#finish').isVisible());
    await q('#next').click();
  }
  assert.equal(seen.size,11);
  await blind();
  assert.equal(await q('#scores tr').count(),12);
  for(const id of ids){
    const href=await q('#samples a[href^="?skill='+id+'&"]').getAttribute('href');
    await go(path+href);
    assert.equal(await q('.info').count(),3);
    assert.ok((await match()).every(file=>file.includes('-'+id+'-desktop.png')));
    assert.equal(await q('.info b').count(),0);
  }
  assert.deepEqual(errors,[]);
  console.log('11 blind groups, 99 images and check counts, 5 widths, 2 languages, zoom, keyboard, share, restart and direct study links passed.');
} finally {
  await browser.close();
  await server?.close();
}
