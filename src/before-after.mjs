#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { lstat, mkdir, mkdtemp, readFile, rename, rm, rmdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { run, serveApps, withLocalBrowser } from './capture.mjs';
import { createBeforeAfterReport } from './before-after-report.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const browser = join(project, 'node_modules/.bin/agent-browser');
const hyperframes = join(project, 'node_modules/.bin/hyperframes');
const viewports = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
};
const usage = 'npm run before-after -- --before <HTML or directory> --after <HTML or directory> --out <new directory> [--scenario <json>]';

function scenario(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Expected a scenario JSON object.');
  }
  const fields = {
    title: 'Before and after',
    beforeLabel: '',
    afterLabel: '',
    context: '',
    headline: 'h1',
    action: '',
    section: '',
    sectionLabel: 'Selected section',
    expectHash: '',
  };
  for (const key of Object.keys(fields)) {
    if (!Object.hasOwn(input, key)) continue;
    if (typeof input[key] !== 'string' || input[key].length > 500) {
      throw new Error('Scenario field ' + key + ' must be a string of up to 500 characters.');
    }
    fields[key] = input[key].trim();
  }
  if (fields.expectHash && (!/^#[\w-]+$/.test(fields.expectHash) || !fields.action || fields.action.startsWith('-'))) {
    throw new Error('expectHash needs a local fragment and an action CSS selector.');
  }
  return fields;
}

async function appFor(id, file, label) {
  const input = resolve(file);
  const root = (await stat(input)).isDirectory() ? input : dirname(input);
  const path = root === input ? join(input, 'index.html') : input;
  if (extname(path).toLowerCase() !== '.html' || !(await stat(path)).isFile()) {
    throw new Error(id + ' needs a static .html file or a directory with index.html.');
  }
  return { id, root, entry: basename(path), label, entrySha256: createHash('sha256').update(await readFile(path)).digest('hex') };
}

function inspectPage(selectors) {
  const round = number => Math.round(number * 100) / 100;
  const text = node => (node.innerText ?? node.textContent ?? '').trim().replace(/\s+/g, ' ');
  function observe(node) {
    if (!node) return null;
    const bounds = node.getBoundingClientRect();
    const css = getComputedStyle(node);
    return {
      text: text(node),
      box: { x: round(bounds.x), y: round(bounds.y), width: round(bounds.width), height: round(bounds.height) },
      inViewport: bounds.width > 0 && bounds.height > 0 && bounds.x >= -0.5 && bounds.y >= -0.5
        && bounds.right <= innerWidth + 0.5 && bounds.bottom <= innerHeight + 0.5
        && css.visibility === 'visible' && css.opacity !== '0',
      fontPx: parseFloat(css.fontSize),
      fill: css.backgroundColor,
    };
  }
  const one = selector => selector ? document.querySelector(selector) : null;
  const region = one(selectors.section);
  const regionBox = observe(region);
  const sectionHeading = region?.querySelector('h2, h3, [role="heading"]');
  return {
    width: innerWidth,
    height: innerHeight,
    horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    headline: observe(one(selectors.headline)),
    action: observe(one(selectors.action)),
    section: regionBox ? { box: regionBox.box, heading: sectionHeading ? text(sectionHeading) : null } : null,
  };
}

async function evaluate(ab, expression) {
  const result = JSON.parse(await ab('--json', 'eval', expression));
  if (!result.success) throw new Error(result.error);
  return result.data.result;
}

async function capture({ app, fields, origin, output, scratch }) {
  return withLocalBrowser({ browser, directory: join(scratch, app.id) }, async ab => {
    const captures = {};
    const url = origin + '/' + app.id + '/' + encodeURIComponent(app.entry);
    const selectors = { headline: fields.headline, action: fields.action, section: fields.section };
    for (const [id, { width, height }] of Object.entries(viewports)) {
      await ab('set', 'viewport', String(width), String(height));
      await ab('open', url);
      await evaluate(ab, '(async () => { await document.fonts.ready; window.scrollTo(0, 0); await new Promise(requestAnimationFrame); return true; })()');
      const observed = await evaluate(ab, '(' + inspectPage.toString() + ')(' + JSON.stringify(selectors) + ')');
      if (observed.width !== width || observed.height !== height) {
        throw new Error('The browser did not capture the requested ' + id + ' viewport for ' + app.id + '.');
      }
      const screenshot = 'media/' + app.id + '-' + id + '.png';
      await ab('screenshot', join(output, screenshot));
      captures[id] = { screenshot, ...observed };
    }

    let interaction = null;
    if (fields.expectHash) {
      await ab('set', 'viewport', String(viewports.desktop.width), String(viewports.desktop.height));
      await ab('open', url);
      const found = await evaluate(ab, 'Boolean(document.querySelector(' + JSON.stringify(fields.action) + '))');
      if (!found) {
        interaction = { pass: false, detail: 'Action not found' };
      } else {
        try {
          await ab('click', fields.action);
          const hash = await evaluate(ab, 'new Promise(resolve => setTimeout(() => resolve(location.hash), 300))');
          const hasTarget = await evaluate(ab, 'Boolean(document.getElementById(' + JSON.stringify(fields.expectHash.slice(1)) + '))');
          const pass = hash === fields.expectHash && hasTarget;
          interaction = { pass, detail: pass ? 'Reached ' + hash : 'Expected ' + fields.expectHash + ', observed ' + (hash || 'no fragment') };
        } catch {
          interaction = { pass: false, detail: 'Could not complete the click' };
        }
      }
    }
    return { label: app.label, entry: app.entry, entrySha256: app.entrySha256, captures, interaction };
  });
}

const px = value => value == null ? null : value + ' px';

function checksFor(before, after, fields) {
  const checks = [];
  function add(id, label, read) {
    const first = read(before) ?? null;
    const second = read(after) ?? null;
    const status = first == null || second == null ? 'unavailable' : first === second ? 'same' : 'changed';
    checks.push({ id, label, before: first, after: second, status });
  }
  if (fields.headline) {
    add('headline', 'Desktop headline', run => run.captures.desktop.headline?.text);
    add('headline-size', 'Mobile headline size', run => px(run.captures.mobile.headline?.fontPx));
  }
  if (fields.action) {
    add('action-text', 'Primary action label', run => run.captures.desktop.action?.text);
    add('action-fill', 'Primary action fill', run => run.captures.desktop.action?.fill);
    add('action-fold', 'Mobile primary action in first viewport', run => {
      const action = run.captures.mobile.action;
      return action && (action.inViewport ? 'In view' : 'Outside viewport');
    });
  }
  if (fields.section) {
    add('section-heading', fields.sectionLabel + ' heading', run => {
      const section = run.captures.desktop.section;
      return section ? section.heading || 'No heading' : 'Section missing';
    });
    add('section-top', fields.sectionLabel + ' top on desktop', run => px(run.captures.desktop.section?.box.y));
  }
  add('overflow', 'Mobile horizontal overflow', run => px(run.captures.mobile.horizontalOverflowPx));
  if (fields.expectHash) {
    add('interaction', 'Click primary action on desktop', run => {
      const { pass, detail } = run.interaction;
      return pass ? detail : 'Failed · ' + detail;
    });
  }
  return checks;
}

async function compare(values) {
  const output = resolve(values.out);
  const fields = scenario(values.scenario ? JSON.parse(await readFile(values.scenario, 'utf8')) : {});
  try {
    await lstat(output);
    throw new Error('Output already exists. Choose a new --out path.');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const apps = await Promise.all([
    appFor('before', values.before, fields.beforeLabel),
    appFor('after', values.after, fields.afterLabel),
  ]);
  await mkdir(dirname(output), { recursive: true });
  const staging = await mkdtemp(join(dirname(output), '.before-after-'));
  let scratch;
  try {
    scratch = await mkdtemp(join(tmpdir(), 'before-after-'));
    await mkdir(join(staging, 'media'));
    const server = await serveApps(apps);
    const captured = [];
    try {
      for (const app of apps) {
        console.log('Capturing ' + app.id + '…');
        captured.push(await capture({ app, fields, origin: server.origin, output: staging, scratch }));
      }
    } finally {
      await server.close();
    }
    const [before, after] = captured;
    const evidence = {
      schemaVersion: 1,
      title: fields.title,
      context: fields.context,
      selectors: { headline: fields.headline, action: fields.action, section: fields.section, expectHash: fields.expectHash },
      viewports,
      browser: await run(browser, ['--version']),
      before,
      after,
      checks: checksFor(before, after, fields),
    };
    console.log('Rendering the before-and-after video…');
    await createBeforeAfterReport({ evidence, output: staging, scratch, hyperframes });
    await mkdir(output);
    try {
      await rename(staging, output);
    } catch (error) {
      await rmdir(output).catch(() => {});
      throw error;
    }
    console.log('Comparison: ' + join(output, 'index.html'));
    console.log('MP4:        ' + join(output, 'before-after.mp4'));
  } finally {
    const cleanup = [rm(staging, { recursive: true, force: true })];
    if (scratch) cleanup.push(rm(scratch, { recursive: true, force: true }));
    await Promise.all(cleanup);
  }
}

try {
  const { values } = parseArgs({
    options: {
      before: { type: 'string' },
      after: { type: 'string' },
      out: { type: 'string' },
      scenario: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) console.log(usage);
  else {
    if (!values.before || !values.after || !values.out) throw new Error(usage);
    await compare(values);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
