import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { summary } from '../experiments/design-10/summary.mjs';
import '../docs/rounds.js';
import { spawnSync } from 'node:child_process';

const { choose, shuffled } = globalThis.SkillReplayRounds;
const base = 'experiments/design-10/';
const readJSON = async (path) => JSON.parse(await readFile(path, 'utf8'));
const sha = async (file) =>
  createHash('sha256')
    .update(await readFile(file))
    .digest('hex');
const report = await readJSON('docs/evidence.json');
const ids = report.variants.map((v) => v.id);

test('every draw has eleven distinct entries and takes ten picks, with no eliminated page returning', () => {
  for (let path = 0; path < 1024; path++) {
    let queue = shuffled(ids);
    assert.deepEqual([...queue].sort(), [...ids].sort());
    const seen = new Set();
    for (let n = 0; n < 10; n++) {
      const side = (path >> n) & 1;
      seen.add(queue[0]).add(queue[1]);
      const next = choose(queue, side);
      assert.equal(next.at(-1), queue[side]);
      assert.ok(!next.includes(queue[1 - side]));
      assert.equal(queue.length, 11 - n);
      queue = next;
    }
    assert.equal(seen.size, 11);
    assert.equal(queue.length, 1);
    assert.throws(() => choose(queue, 0));
  }
  assert.throws(() => choose(ids, -1));
});

test('snapshots match all original prompts, skills, generated pages and browser captures', async () => {
  const lock = await readJSON(base + 'skills.lock.json');
  const runs = await readJSON(base + 'runs.json');
  assert.equal(lock.length, 10);
  assert.equal(new Set(ids).size, 11);
  assert.equal(runs.length, 11);
  assert.deepEqual(ids, ['baseline', ...lock.map((s) => s.id)]);
  assert.equal(new Set(runs.map((v) => [v.cli, v.model, v.effort].join('/'))).size, 1);
  assert.equal(new Set(runs.map((v) => v.inputSha256)).size, 11);
  assert.equal(new Set(runs.map((v) => v.htmlSha256)).size, 11);
  for (const [file, hash] of Object.entries(report.inputs)) assert.equal(await sha(base + file), hash, file);
  const images = [];
  for (const v of report.variants) {
    const { screens, ...meta } = v;
    const skill = lock.find((s) => s.id === v.id);
    assert.deepEqual(meta, {
      ...(skill || { id: 'baseline', label: 'No skill' }),
      ...runs.find((r) => r.id === v.id),
    });
    assert.match(v.inputSha256, /^[0-9a-f]{64}$/);
    if (skill) {
      assert.match(skill.revision, /^[0-9a-f]{40}$/);
      assert.match(skill.sha256, /^[0-9a-f]{64}$/);
    }
    const file = base + 'outputs/' + v.id + '.html';
    assert.equal(await sha(file), v.htmlSha256);
    assert.doesNotMatch(
      await readFile(file, 'utf8'),
      /<(?:script|iframe|base\s|form|object|embed)|\son[a-z]+\s*=|https?:\/\/(?!www.w3.org\/2000\/svg)/i,
    );
    assert.deepEqual(Object.keys(screens), ['desktop', 'mobile', 'landscape']);
    for (const [mode, capture] of Object.entries(screens)) {
      assert.deepEqual(capture.blocked, []);
      assert.deepEqual(capture.errors, []);
      const name = v.id + '-' + mode + '.png';
      const bytes = await readFile('docs/shots/' + name);
      assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], report.viewports[mode]);
      assert.equal(await sha('docs/shots/' + name), capture.screenshotSha256);
      images.push(name);
    }
  }
  assert.deepEqual((await readdir('docs/shots')).filter((n) => n.endsWith('.png')).sort(), images.sort());
  assert.equal(await readFile('docs/results.js', 'utf8'), await summary('docs'));
});

test('published claim holds for this snapshot including ties, partial buttons and working links', () => {
  const sizes = report.viewports;
  const visibility = { full: 0, partial: 0, below: 0 };
  for (const { screens } of report.variants) {
    for (const mode of Object.keys(sizes)) {
      const { checks, observed } = screens[mode];
      assert.equal(Object.values(checks).length, 6);
      assert.equal(checks.action, observed.watch.inside && observed.watch.clickable);
      assert.equal(checks.action, mode !== 'landscape');
      assert.equal(Object.values(checks).filter(Boolean).length, mode === 'landscape' ? 5 : 6);
      assert.equal(checks.demo && checks.playback && checks.evidence, true);
    }
    const { top, bottom } = screens.landscape.observed.watch;
    visibility[bottom <= sizes.landscape[1] ? 'full' : top < sizes.landscape[1] ? 'partial' : 'below']++;
  }
  assert.deepEqual(visibility, { full: 0, partial: 2, below: 9 });
});

test('both CLI modes are discoverable, invalid arguments fail before launching a browser', () => {
  for (const args of [[], ['before-after']]) {
    const run = (...extra) =>
      spawnSync(process.execPath, ['src/bin.mjs', ...args, ...extra], { encoding: 'utf8' });
    const help = run('--help');
    assert.equal(help.status, 0, help.stderr);
    assert.match(help.stdout, /skill-replay before-after/);
    assert.equal(run(...(args.length ? [] : ['--eval', 'missing-scenario'])).status, 1);
  }
});
