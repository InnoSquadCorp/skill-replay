import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdir, writeFile, symlink, mkdtemp, realpath, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { localFile } from '../scripts/pr-replay.mjs';
import { checksFor } from '../src/before-after-metrics.mjs';

test('PR capture only serves ordinary files in the selected build', async t => {
  const base = await realpath(await mkdtemp(join(tmpdir(), 'replay-pr-test-')));
  t.after(() => rm(base, { recursive: true, force: true }));
  const root = join(base, 'site');
  await mkdir(root);
  await writeFile(join(root, 'index.html'), 'sample');
  await writeFile(join(base, 'outside'), 'sample');
  await writeFile(join(root, '.hidden'), 'sample');
  await symlink(join(base, 'outside'), join(root, 'linked'));
  assert.equal(await localFile(root, 'index.html'), join(root, 'index.html'));
  for (const name of ['../outside', 'linked', '.hidden', '../site-copy/index.html', 'missing']) {
    await assert.rejects(localFile(root, name));
  }
});

test('CLI and PR action distinguish moved controls from missing data', () => {
  const side = inViewport => ({ captures: {
    desktop: {}, mobile: { horizontalOverflowPx: 0, action: { inViewport } },
  } });
  const checks = checksFor(side(true), side(false), { action: 'button' });
  assert.equal(checks.find(c => c.id === 'action-fold').status, 'changed');
  assert.equal(checks.find(c => c.id === 'overflow').status, 'same');
  assert.equal(checks.find(c => c.id === 'action-text').status, 'unavailable');
});
