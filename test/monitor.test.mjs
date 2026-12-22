import { test } from 'node:test';
import assert from 'node:assert/strict';
import { snapshot, appendSnapshot, report } from '../scripts/monitor.mjs';

const repo = 'demo/replay';
const metrics = { stargazers_count: 3, forks_count: 1 };
const comments = path => path.includes('/issues/') ? 2 : 0;

test('public monitor reads public endpoints only and tracks negative as well as positive deltas', () => {
  const now = snapshot(repo, true, path => {
    assert.equal(path, 'repos/' + repo);
    return metrics;
  }, comments);
  const first = appendSnapshot(null, repo, now);
  assert.ok(!JSON.stringify(first).includes('views'));
  assert.ok(report(first).includes('first sample'));
  const second = appendSnapshot(first, repo, { ...now, stars: 5, conversation: 1 });
  assert.ok(report(second).includes('| Stars | 5 | +2 |'));
  assert.ok(report(second).includes('| Issue and PR comments | 1 | -1 |'));
  assert.equal(first.samples.length, 1);
  assert.throws(() => appendSnapshot(first, 'org/other', now));
  assert.equal(appendSnapshot({ ...first, samples: Array(90).fill(now) }, repo, now).samples.length, 90);
});

test('private metrics keep rolling uniques, daily gaps and host names, never referral paths', () => {
  const numbers = { count: 7, uniques: 4 };
  const daily = { ...numbers, timestamp: '2026-12-22T00:00:00Z' };
  const input = {
    '': metrics, '/traffic/views': { ...numbers, views: [daily] },
    '/traffic/clones': { count: 0, uniques: 0, clones: [] },
    '/traffic/popular/referrers': [{ referrer: 'https://example.org/hidden?query=secret', ...numbers }],
  };
  const now = snapshot(repo, false, path => input[path.slice(('repos/' + repo).length)], comments);
  const local = appendSnapshot(null, repo, now);
  assert.equal(now.referrers[0].host, 'example.org');
  assert.ok(!JSON.stringify(local).includes('secret'));
  assert.ok(report(local).includes('2026-12-22 | 7 | 4 | — | —'));
  assert.throws(() => appendSnapshot(local, repo, { ...now, views: undefined }));
});

test('missing metrics or permissions are never recorded as zero', () => {
  assert.throws(() => snapshot(repo, true, () => ({}), comments));
  assert.throws(() => snapshot(repo, false, () => metrics, comments));
  assert.throws(() => snapshot('../demo/replay', true, () => metrics, comments));
  assert.throws(() => snapshot(repo, true, () => metrics, () => { throw new Error('No permission'); }));
});
