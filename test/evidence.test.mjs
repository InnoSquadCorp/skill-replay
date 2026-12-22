import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { inspectCsv, serveApps } from '../src/capture.mjs';

const expected = [['id', 'customer'], ['A1', 'North, Inc.'], ['A2', 'Lumière "Studio"']];

test('grades the downloaded bytes and accepts real CSV escaping and a BOM', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'skill-replay-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const downloads = join(dir, 'orders.csv');

  assert.equal((await inspectCsv(downloads, expected)).summary, 'No expected CSV was downloaded');
  await writeFile(downloads, '\ufeffid,customer\r\nA1,"North, Inc."\r\nA2,"Lumière ""Studio"""\r\n');
  const pass = await inspectCsv(downloads, expected);
  assert.equal(pass.outcome, 'pass');
  assert.deepEqual(pass.rows, expected);

  await writeFile(downloads, 'id,customer\r\nA1,"North, Inc."\r\nA2,Changed\r\n');
  assert.equal((await inspectCsv(downloads, expected)).outcome, 'fail');
  await writeFile(downloads, 'id,customer\r\nA1,"unfinished');
  assert.equal((await inspectCsv(downloads, expected)).summary, 'Downloaded file is not valid CSV');
});

test('serves each app with correct MIME types and refuses a symlink outside its root', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'skill-replay-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const root = join(dir, 'app');
  const secret = join(dir, 'outside.txt');
  await mkdir(root);
  await writeFile(secret, 'outside');
  await symlink(secret, join(root, 'outside.txt'));
  await writeFile(join(root, 'index.html'), '<h1>App</h1>');
  await writeFile(join(root, 'script.mjs'), 'export {};');
  await writeFile(join(root, 'demo.mp4'), Buffer.from([1, 2, 3, 4, 5]));
  const server = await serveApps([{ id: 'without', root }]);
  t.after(server.close);
  const index = await fetch(server.origin + '/without/index.html');
  assert.equal(index.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(await index.text(), '<h1>App</h1>');
  const module = await fetch(server.origin + '/without/script.mjs');
  assert.equal(module.headers.get('content-type'), 'text/javascript; charset=utf-8');
  assert.equal((await fetch(server.origin + '/without/outside.txt')).status, 404);
  const clip = await fetch(server.origin + '/without/demo.mp4', { headers: { Range: 'bytes=1-3' } });
  assert.equal(clip.status, 206);
  assert.equal(clip.headers.get('content-type'), 'video/mp4');
  assert.equal(clip.headers.get('content-range'), 'bytes 1-3/5');
  assert.deepEqual(new Uint8Array(await clip.arrayBuffer()), Uint8Array.of(2, 3, 4));
});
