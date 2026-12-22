import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const repoName = /^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/;
const count = value => {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Missing or invalid metric');
  return value;
};
const fields = [
  ['stars', 'Stars'], ['forks', 'Forks'], ['conversation', 'Issue and PR comments'],
  ['review', 'PR review comments'], ['commit', 'Commit comments'],
];

function gh(path, ...options) {
  return execFileSync('gh', ['api', '--hostname', 'github.com', path, ...options], {
    encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

// Only numbers, timestamps and referring hosts are persisted. Count every page.
function comments(path) {
  const pages = gh(path + '?per_page=100', '--paginate', '--jq', 'map(select(.user.type == "User")) | length');
  if (!/^\d+(\n\d+)*$/.test(pages)) throw new Error('Incomplete comment count');
  return pages.split('\n').reduce((sum, page) => sum + count(Number(page)), 0);
}

function traffic(value, key) {
  return {
    total: count(value.count), unique: count(value.uniques),
    days: value[key].map(day => ({ date: day.timestamp.slice(0, 10), total: count(day.count), unique: count(day.uniques) })),
  };
}

function domain(label) {
  try {
    const ref = new URL(label.includes('://') ? label : 'https://' + label).hostname;
    if (/^[a-z0-9.-]+$/i.test(ref)) return ref;
  } catch { /* GitHub sometimes returns a service label instead of a host. */ }
  return 'other';
}

export function snapshot(repo, publicOnly, read = path => JSON.parse(gh(path)), commentCount = comments) {
  if (!repoName.test(repo)) throw new Error('Expected owner/repository');
  const root = 'repos/' + repo;
  const source = read(root);
  const point = {
    at: new Date().toISOString(), stars: count(source.stargazers_count), forks: count(source.forks_count),
    conversation: count(commentCount(root + '/issues/comments')),
    review: count(commentCount(root + '/pulls/comments')),
    commit: count(commentCount(root + '/comments')),
  };
  if (!publicOnly) {
    point.views = traffic(read(root + '/traffic/views'), 'views');
    point.clones = traffic(read(root + '/traffic/clones'), 'clones');
    point.referrers = read(root + '/traffic/popular/referrers').map(row => ({
      host: domain(row.referrer), total: count(row.count), unique: count(row.uniques),
    }));
  }
  return point;
}

export function appendSnapshot(history, repo, point) {
  const mode = point.views ? 'local' : 'public';
  if (history && (history.repo !== repo || history.mode !== mode || !Array.isArray(history.samples))) {
    throw new Error('Incompatible monitor history. Choose a separate output directory.');
  }
  return { repo, mode, samples: [...(history?.samples || []), point].slice(-90) };
}

export function report({ repo, samples }) {
  const current = samples.at(-1);
  const previous = samples.at(-2);
  const delta = key => {
    if (!previous) return '—';
    const diff = current[key] - count(previous[key]);
    return (diff > 0 ? '+' : '') + diff;
  };
  const rows = [
    '# ' + repo + ' · GitHub activity', '', 'Observed ' + current.at + (previous ? ' · previous ' + previous.at : ' · first sample'), '',
    '| Metric | Count | Net change |', '| --- | ---: | ---: |',
    ...fields.map(([key, label]) => '| ' + label + ' | ' + current[key] + ' | ' + delta(key) + ' |'),
    '', 'Comment counts include GitHub user accounts and exclude bots. Deletions can reduce totals.',
  ];
  if (current.views) {
    rows.push('', '## Repository traffic · rolling 14 days', '',
      '| Metric | Total | Unique |', '| --- | ---: | ---: |',
      '| Views | ' + current.views.total + ' | ' + current.views.unique + ' |',
      '| Clones | ' + current.clones.total + ' | ' + current.clones.unique + ' |',
      '', 'GitHub reports UTC days. The current day can be incomplete. These figures exclude visits to the Pages site.',
      '', '| UTC day | Views | Visitors | Clones | Unique cloners |', '| --- | ---: | ---: | ---: | ---: |');
    const dates = [...new Set([...current.views.days, ...current.clones.days].map(day => day.date))].sort();
    for (const date of dates) {
      const views = current.views.days.find(day => day.date === date);
      const clones = current.clones.days.find(day => day.date === date);
      rows.push('| ' + [date, views?.total ?? '—', views?.unique ?? '—', clones?.total ?? '—', clones?.unique ?? '—'].join(' | ') + ' |');
    }
    rows.push('', '## Top referring hosts', '');
    if (!current.referrers.length) rows.push('No referrers reported yet.');
    for (const ref of current.referrers) rows.push('- ' + ref.host + ' · ' + ref.total + ' views · ' + ref.unique + ' visitors');
  }
  return rows.join('\n') + '\n';
}

async function main() {
  const { values } = parseArgs({ options: {
    repo: {type:'string', default:'InnoSquadCorp/skill-replay'}, 'public-only': {type:'boolean'}, out: {type:'string'},
  } });
  const isPublic = values['public-only'] || false;
  if (process.env.GITHUB_ACTIONS && !isPublic) throw new Error('Private traffic must stay off Actions.');
  const dir = resolve(values.out || (isPublic ? 'out/public-activity' : 'out/monitor'));
  const file = join(dir, 'history.json');
  let prior;
  try {
    prior = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const history = appendSnapshot(prior, values.repo, snapshot(values.repo, isPublic));
  const markdown = report(history);
  await mkdir(dir, { recursive:true, mode:0o700 });
  for (const [name, text] of [['history.json', JSON.stringify(history, null, 2) + '\n'], ['latest.md', markdown]]) {
    const temp = join(dir, name + '.' + process.pid + '.tmp');
    await writeFile(temp, text, { flag:'wx', mode:0o600 });
    await rename(temp, join(dir, name));
  }
  console.log(markdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(err => {
    console.error(err.code || err.status ? 'Could not read metrics or save the report. Check gh access and the output directory.' : err.message);
    process.exitCode = 1;
  });
}
