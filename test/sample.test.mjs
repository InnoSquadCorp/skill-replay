import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { offlineReport } from '../src/sample.mjs';

test('the public replay uses the four screenshots from pull request 1', async () => {
  const evidence = JSON.parse(await readFile('docs/pr/evidence.json', 'utf8'));
  for (const side of ['before', 'after']) {
    for (const mode of ['desktop', 'mobile']) {
      const shot = evidence[side].captures[mode];
      assert.equal(shot.screenshot, 'media/' + side + '-' + mode + '.png');
      const bytes = await readFile('docs/pr/' + shot.screenshot);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), shot.sha256);
      assert.equal(shot.horizontalOverflowPx, 0);
      assert.ok(shot.action.inViewport);
    }
  }
  for (const mode of ['desktop','mobile']) {
    assert.notEqual(evidence.before.captures[mode].sha256, evidence.after.captures[mode].sha256);
  }
});

test('no-argument CLI creates a self-contained replay and preserves existing files', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'skill-replay-sample-'));
  t.after(() => rm(cwd, {recursive:true, force:true}));
  const run = (...args) => spawnSync(process.execPath, [resolve('src/bin.mjs'), ...args], {cwd, encoding:'utf8'});
  const expected = await offlineReport();
  assert.equal(expected.match(/src="data:image\/png/g)?.length, 4);
  assert.ok(expected.includes('src="data:video/mp4'));
  assert.ok(expected.includes('src="data:video/webm'));
  assert.ok(expected.includes('href="data:application/json'));
  assert.ok(!expected.includes('src="demo.js"'));
  const file = join(cwd, 'skill-replay-pr-1.html');
  const first = run();
  assert.equal(first.status, 0, first.stderr);
  assert.ok((await readFile(file, 'utf8')) === expected);
  await writeFile(file, 'do not replace');
  assert.equal(run('--no-open').status, 0);
  assert.ok((await readFile(join(cwd, 'skill-replay-pr-1-1.html'), 'utf8')) === expected);
  assert.equal(run('sample', '--out', file).status, 1);
  assert.equal(await readFile(file, 'utf8'), 'do not replace');
  assert.equal(run('sample', '--out', 'not-html.js').status, 1);
  assert.equal(run('--version').stdout.trim(), JSON.parse(await readFile('package.json', 'utf8')).version);
});
