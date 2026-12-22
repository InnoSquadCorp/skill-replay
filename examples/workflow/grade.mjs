import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serveApps, withLocalBrowser } from '../../src/capture.mjs';

export const repo = fileURLToPath(new URL('../../', import.meta.url));
const browser = join(repo, 'node_modules/.bin/agent-browser');
export const arms = [
  { id: 'without', label: 'Without target skill', dir: 'without_skill' },
  { id: 'with', label: 'With target skill', dir: 'with_skill' },
];
export const widths = [1180, 390, 320];

export async function inBrowser(evalCase, operation) {
  const apps = arms.map(arm => ({ ...arm, root: join(evalCase, arm.dir, 'outputs') }));
  const scratch = await mkdtemp(join(tmpdir(), 'workflow-replay-'));
  try {
    const server = await serveApps(apps);
    try {
      const results = [];
      for (const app of apps) {
        const directory = join(scratch, app.id);
        const result = await withLocalBrowser({ browser, directory }, async ab => {
          await ab('open', server.origin + '/' + app.id + '/index.html');
          return operation({ app, ab, directory });
        });
        results.push(result);
      }
      return results;
    } finally {
      await server.close();
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

export async function evaluate(ab, fn, args) {
  const expression = '(' + fn.toString() + ')(' + JSON.stringify(args) + ')';
  const answer = JSON.parse(await ab('--json', 'eval', expression));
  if (!answer.success) throw new Error(answer.error);
  return answer.data.result;
}

function layout(flow) {
  const normalize = value => value?.trim().replace(/\s+/g, ' ');
  function examples(type, source, field) {
    return source.map(record => ({
      id: record.id,
      type,
      selector: '[data-' + type + '="' + CSS.escape(record.id) + '"]',
      text: record[field],
    }));
  }
  function fragments(label) {
    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
    const items = [];
    while (walker.nextNode()) {
      const text = walker.currentNode;
      if (!text.data.trim()) continue;
      const parent = text.parentElement;
      let size = parseFloat(getComputedStyle(parent).fontSize);
      if (parent instanceof SVGGraphicsElement) {
        const transform = parent.getScreenCTM();
        if (transform) size *= Math.min(Math.hypot(transform.a, transform.b), Math.hypot(transform.c, transform.d));
      } else {
        for (let element = parent; element; element = element.parentElement) {
          const css = getComputedStyle(element);
          const zoom = parseFloat(css.zoom);
          if (Number.isFinite(zoom)) size *= zoom;
          if (css.transform === 'none') continue;
          const matrix = new DOMMatrixReadOnly(css.transform);
          size *= Math.min(Math.hypot(matrix.a, matrix.b), Math.hypot(matrix.c, matrix.d));
        }
      }
      const range = document.createRange();
      range.selectNodeContents(text);
      for (const box of range.getClientRects()) {
        if (box.width > 1 && box.height > 1) items.push({ box, parent, size });
      }
    }
    return items;
  }
  function visible(node) {
    if (!node || !node.getClientRects().length || getComputedStyle(node).visibility !== 'visible') return false;
    for (let elem = node; elem; elem = elem.parentElement) {
      if (parseFloat(getComputedStyle(elem).opacity) === 0) return false;
    }
    return true;
  }
  function clipped(box, parent) {
    if (box.left < -1 || box.right > innerWidth + 1) return true;
    for (let elem = parent; elem && elem !== document.body && elem !== document.documentElement; elem = elem.parentElement) {
      const css = getComputedStyle(elem);
      const bounds = elem.getBoundingClientRect();
      if (!['visible', 'clip'].includes(css.overflowX) && elem.scrollWidth > elem.clientWidth + 1) {
        if (css.overflowX === 'auto' || css.overflowX === 'scroll') return true;
      }
      if (css.overflowX !== 'visible' && (box.left < bounds.left - 1 || box.right > bounds.right + 1)) return true;
      if (css.overflowY !== 'visible' && (box.top < bounds.top - 1 || box.bottom > bounds.bottom + 1)) return true;
    }
    return false;
  }

  const coverageIssues = [];
  const readabilityIssues = [];
  const measured = [];
  let minimum = Infinity;
  for (const record of [...examples('node', flow.nodes, 'name'), ...examples('edge', flow.edges, 'label')]) {
    const entries = [...document.querySelectorAll(record.selector)];
    const labels = entries.flatMap(item => [...item.querySelectorAll('[data-' + record.type + '-label]')]);
    const label = labels[0];
    if (entries.length !== 1 || labels.length !== 1 || !visible(label) || normalize(label.textContent) !== normalize(record.text)) {
      coverageIssues.push({ ...record, issue: 'missing, hidden, duplicate, or incorrect label' });
      continue;
    }
    const parts = fragments(label);
    if (!parts.length) {
      coverageIssues.push({ ...record, issue: 'label yielded no visible text bounds' });
      continue;
    }
    for (const part of parts) minimum = Math.min(minimum, part.size);
    const font = Math.min(...parts.map(part => part.size));
    if (font < 13.95) readabilityIssues.push({ ...record, issue: 'text below 14 px', measuredPx: Number(font.toFixed(2)) });
    if (parts.some(part => clipped(part.box, part.parent))) readabilityIssues.push({ ...record, issue: 'label clipped or beyond viewport' });
    measured.push({ record, parts });
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) {
    readabilityIssues.push({ issue: 'horizontal page overflow', viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth });
  }
  for (let i = 0; i < measured.length; i++) {
    for (let k = i + 1; k < measured.length; k++) {
      const a = measured[i];
      const b = measured[k];
      const crosses = a.parts.some(({ box: first }) => b.parts.some(({ box: second }) => (
        Math.min(first.right, second.right) - Math.max(first.left, second.left) > 2
        && Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 2
      )));
      if (crosses) readabilityIssues.push({ ...a.record, overlaps: b.record.id, issue: 'distinct labels overlap' });
    }
  }
  return {
    width: innerWidth,
    names: measured.length,
    minimumPx: Number.isFinite(minimum) ? Number(minimum.toFixed(2)) : null,
    coverageIssues,
    readabilityIssues,
  };
}

function routeState() {
  const list = document.querySelector('[data-active-route]');
  const evidence = [...document.querySelectorAll('[data-evidence]')].filter(item => item.getClientRects().length);
  return {
    approved: document.querySelector('[data-route="approved"]')?.getAttribute('aria-pressed'),
    declined: document.querySelector('[data-route="declined"]')?.getAttribute('aria-pressed'),
    active: [...document.querySelectorAll('[data-node][data-active="true"]')].map(item => item.dataset.node).sort(),
    isListVisible: Boolean(list?.getClientRects().length),
    sequence: list ? [...list.children].filter(li => li.matches('li')).map(li => li.textContent.trim().replace(/\s+/g, ' ')) : [],
    evidence: evidence.map(item => item.textContent.trim().replace(/\s+/g, ' ')),
  };
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function routeMatches(state, flow, route) {
  const other = route === 'approved' ? 'declined' : 'approved';
  const expected = flow.routes[route];
  return state[route] === 'true' && state[other] === 'false' && state.isListVisible
    && same(state.active, [...expected].sort())
    && same(state.sequence, expected.map(id => flow.nodes.find(node => node.id === id).name));
}

async function check(name, operation) {
  try {
    return { name, ...await operation() };
  } catch (error) {
    return { name, pass: false, detail: String(error.message).split('\n')[0].slice(0, 200) };
  }
}

export async function gradeBrowser({ ab, flow }) {
  const measured = [];
  for (const width of widths) {
    await ab('set', 'viewport', String(width), '800');
    measured.push(await evaluate(ab, layout, flow));
  }
  await ab('set', 'viewport', String(widths[0]), '800');
  const [desktop] = measured;
  const total = flow.nodes.length + flow.edges.length;
  const results = [{
    name: 'Complete source labels',
    pass: desktop.coverageIssues.length === 0,
    detail: desktop.names + '/' + total + ' visible labels',
  }, ...measured.map(sample => ({
    name: 'Readability at ' + sample.width + ' px',
    pass: sample.coverageIssues.length === 0 && sample.readabilityIssues.length === 0,
    detail: (sample.minimumPx === null ? 'No measured labels' : 'Smallest label ' + sample.minimumPx + ' px')
      + ' · ' + (sample.coverageIssues.length + sample.readabilityIssues.length) + ' issues',
  }))];

  results.push(await check('Approve traces the correct path', async () => {
    const before = await evaluate(ab, routeState);
    await ab('click', '[data-route="approved"]');
    const after = await evaluate(ab, routeState);
    return { pass: routeMatches(before, flow, 'approved') && routeMatches(after, flow, 'approved'), detail: after.active.join(' → ') };
  }));
  results.push(await check('Decline traces the correct path', async () => {
    await ab('click', '[data-route="declined"]');
    const after = await evaluate(ab, routeState);
    return { pass: routeMatches(after, flow, 'declined'), detail: after.active.join(' → ') };
  }));

  const decision = flow.nodes.find(node => flow.edges.filter(edge => edge.from === node.id).length > 1);
  const end = flow.nodes.find(node => node.id === flow.routes.declined.at(-1));
  results.push(await check('Click opens the source evidence', async () => {
    await ab('click', '[data-node="' + decision.id + '"]');
    const { evidence } = await evaluate(ab, routeState);
    return { pass: same(evidence, [decision.evidence]), detail: evidence[0] ?? 'No evidence displayed' };
  }));
  results.push(await check('Enter opens the source evidence', async () => {
    await ab('focus', '[data-node="' + end.id + '"]');
    const focused = await evaluate(ab, node => document.activeElement?.closest('[data-node]')?.dataset.node === node, end.id);
    await ab('press', 'Enter');
    const { evidence } = await evaluate(ab, routeState);
    return { pass: focused && same(evidence, [end.evidence]), detail: evidence[0] ?? 'No evidence displayed' };
  }));
  return { checks: results, layout: measured, passed: results.filter(item => item.pass).length, total: results.length };
}

async function gradeCase(evalDir, input) {
  const source = await readFile(input, 'utf8');
  const flow = JSON.parse(source);
  for (const arm of arms) {
    if (await readFile(join(evalDir, arm.dir, 'outputs/flow.json'), 'utf8') !== source) {
      throw new Error('Agent modified the source in ' + arm.dir);
    }
  }
  const variants = await inBrowser(evalDir, async ({ app, ab }) => {
    const grade = await gradeBrowser({ ab, flow });
    console.log(app.label + ': ' + grade.passed + '/' + grade.total);
    for (const result of grade.checks.filter(test => !test.pass)) console.log('  ' + result.name + ' — ' + result.detail);
    return { id: app.id, label: app.label, ...grade };
  });
  await writeFile(join(evalDir, 'grades.json'), JSON.stringify({ title: flow.title, variants }, null, 2) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.length !== 4) throw new Error('Usage: node examples/workflow/grade.mjs <eval dir> <original flow.json>');
  await gradeCase(resolve(process.argv[2]), resolve(process.argv[3]));
}
