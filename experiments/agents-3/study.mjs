// Reuse the original pages and runner. The temporary server has no logs or CLI inputs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conditions, measureSet } from '../design-10/measure.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const prior = join(root,'../design-10');
const site = join(root,'../../docs/agents');
const hash = data => createHash('sha256').update(data).digest('hex');
const json = async path => JSON.parse(await readFile(path,'utf8'));
const codex = await json(join(prior,'runs.json'));
const reference = await json(join(root,'../../docs/evidence.json'));
const providers = ['codex','claude','antigravity'];
const matrix = conditions.flatMap((c, condition) => providers.map(provider => ({
  ...c, id: provider + '-' + c.id, skill: c.id, provider, condition
})));
const original = skill => codex.find(run => run.id === skill);
const pagePath = arm => arm.provider === 'codex'
  ? join(prior,'outputs',arm.skill+'.html')
  : join(root,'outputs',arm.id+'.html');

function validateHTML(html,run) {
  assert.equal(hash(html), run.htmlSha256, run.id);
  const doc = html.toString();
  assert.match(doc, /^\s*<!doctype html>/i);
  assert.doesNotMatch(doc, /<(?:script|base|object|iframe|embed|form|link)\b|\son[a-z]+\s*=|javascript:|@import\b|http-equiv\s*=\s*["']?refresh|\/Users\/|\/private\/var\//i);
  for (const [,url] of doc.matchAll(/\b(?:src|href|poster)\s*=\s*["']([^"']+)["']/gi)) {
    assert.match(url, /^(?:#[a-z0-9_-]*|(?:\.\/)?assets\/(?:demo\.mp4|demo-poster\.png|benchmark\.json))$/i);
  }
}

async function collect(dir) {
  const rows = [];
  const files = [];
  for (const arm of matrix) {
    const baseline = original(arm.skill);
    const src = join(dir,arm.provider,arm.skill);
    const prev = arm.provider === 'codex';
    const run = prev ? baseline : await json(join(src,'run.json'));
    assert.equal(run.id,arm.skill);
    if (!prev) assert.equal(run.provider,arm.provider);
    assert.equal(run.inputSha256,baseline.inputSha256);
    const html = await readFile(prev ? pagePath(arm) : join(src,'index.html'));
    validateHTML(html,run);
    if (!prev) files.push([pagePath(arm),html]);
    // Never include raw prompts, CLI logs, account details or session identifiers.
    const {model,cli,effort,generatedAt,inputSha256,htmlSha256,fenced=false} = run;
    rows.push({id:arm.id, provider:arm.provider, skill:arm.skill, model, cli, effort,
      generatedAt,inputSha256,htmlSha256,fenced});
  }
  await mkdir(join(root,'outputs'),{recursive:true});
  for (const [name,html] of files) await writeFile(name,html,{flag:'wx'});
  await writeFile(join(root,'runs.json'),JSON.stringify(rows,null,2)+'\n',{flag:'wx'});
  console.log('Collected '+rows.length+' results. No new model calls.');
}

async function measure(target) {
  const pages = await mkdtemp(join(tmpdir(),'skill-replay-agents-'));
  try {
    const runs = await json(join(root,'runs.json'));
    await cp(join(prior,'outputs/assets'), join(pages,'assets'),{recursive:true});
    for (const arm of matrix) {
      const run = runs.find(r=>r.id===arm.id);
      validateHTML(await readFile(pagePath(arm)),run);
      await copyFile(pagePath(arm),join(pages,arm.id+'.html'));
    }
    await measureSet({pages, target, arms:matrix, runs});
  } finally {
    await rm(pages,{recursive:true, force:true});
  }
}

async function verify(dir, publish) {
  const runs = await json(join(root,'runs.json'));
  const report = await json(join(dir,'evidence.json'));
  assert.equal(report.variants.length,33);
  assert.equal(runs.length,33);
  assert.deepEqual(report.viewports, reference.viewports);
  assert.deepEqual(report.inputs, reference.inputs);
  for (const [path,digest] of Object.entries(report.inputs))
    assert.equal(hash(await readFile(join(prior,path))),digest,path);
  const copies = [];
  const samples = [];
  const totals = new Map();
  for (const [index, arm] of matrix.entries()) {
    const item=report.variants[index];
    const run=runs[index];
    const orig=original(arm.skill);
    assert.equal(item.id,arm.id);
    assert.equal(run.id,arm.id);
    assert.equal(run.inputSha256,orig.inputSha256);
    assert.deepEqual(item,{...arm,...run,screens:item.screens});
    assert.equal(run.provider,arm.provider);
    assert.equal(run.skill,arm.skill);
    if (arm.provider==='codex') assert.equal(run.htmlSha256,orig.htmlSha256);
    validateHTML(await readFile(pagePath(arm)),run);
    const sample={id:arm.id, skill:arm.skill, label:arm.label+(arm.classic?' · Classic':''),
      provider:arm.provider, model:run.model, screens:{}};
    for (const [mode, size] of Object.entries(report.viewports)) {
      const {checks,observed,blocked,errors,screenshotSha256}=item.screens[mode];
      assert.deepEqual(Object.keys(checks),['headline','action','width','demo','playback','evidence']);
      assert.ok(Object.values(checks).every(v=>typeof v==='boolean'));
      assert.deepEqual(blocked,[],item.id);
      assert.deepEqual(errors,[],item.id);
      const name = item.id+'-'+mode+'.png';
      const bytes = await readFile(join(dir,'shots',name));
      assert.equal(hash(bytes), screenshotSha256, name);
      assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],size);
      copies.push(name);
      sample.screens[mode]={checks,top:observed.watch?.top??null,bottom:observed.watch?.bottom??null};
      const key = arm.provider+' '+mode;
      const count=totals.get(key)||[0,0,0,0];
      [checks.action,checks.demo,checks.playback,Object.values(checks).every(Boolean)].forEach((ok,i)=>count[i]+=Number(ok));
      totals.set(key,count);
    }
    samples.push(sample);
  }
  const bundle = '// Generated by experiments/agents-3/study.mjs from public evidence.\nglobalThis.agentStudy = '+
    JSON.stringify({viewports:report.viewports,samples}).replaceAll('<','\\u003c')+';\n';
  if (publish) {
    await mkdir(join(site,'shots'),{recursive:false});
    for(const file of copies) await copyFile(join(dir,'shots',file),join(site,'shots',file));
    await copyFile(join(dir,'evidence.json'),join(site,'evidence.json'));
    await writeFile(join(site,'study.js'),bundle);
  } else assert.equal(await readFile(join(site,'study.js'),'utf8'),bundle,'Stale study.js');
  console.log('Agent, screen, action fits + hit, demo link, playback, all six (out of 11)');
  for(const [key,count] of totals) console.log(key,...count);
  console.log('Verified '+matrix.length+' HTML files and '+copies.length+' screenshots.');
}

const [command, dir] = process.argv.slice(2);
if (command==='collect' && dir) await collect(resolve(dir));
else if(command==='measure' && dir) await measure(resolve(dir));
else if(command==='publish' && dir) await verify(resolve(dir),true);
else if(command==='check') await verify(site,false);
else throw new Error('Use collect <generated>, measure <new-directory>, publish <recording> or check.');
