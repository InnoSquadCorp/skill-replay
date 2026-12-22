import { cp, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gsapFile, html, renderFilm, template } from './report.mjs';

function variantLabel(position, label) {
  return position + (label ? ' · ' + html(label) : '');
}

function checkValue(check, side, compact = false) {
  const value = check[side];
  if (value == null) return '<span class="unknown">—</span>';
  const escaped = html(value);
  if (check.id !== 'action-fill') return escaped;
  return '<span class="sample" style="--swatch:' + escaped + '" aria-hidden="true"></span>'
    + (compact ? '' : escaped);
}

function checkTable(checks) {
  const statuses = { same: 'Same', changed: 'Changed', unavailable: 'Unavailable' };
  return checks.map(check => (
    '<tr><th scope="row">' + html(check.label) + '</th><td>' + checkValue(check, 'before')
    + '</td><td>' + checkValue(check, 'after') + '</td><td class="status ' + check.status + '">'
    + statuses[check.status] + '</td></tr>'
  )).join('');
}

function filmChecks(checks, ids) {
  const selected = ids.map(id => checks.find(check => check.id === id)).filter(
    check => check && check.status === 'changed'
  );
  if (selected.length === 0) return '<p class="no-delta">The checks in this viewport show matching values or missing measurements.</p>';
  return selected.map(check => (
    '<section class="delta"><h3>' + html(check.label) + '</h3>'
    + '<div class="delta-values"><span>' + checkValue(check, 'before', true)
    + '</span><span class="arrow" aria-hidden="true">→</span><strong>' + checkValue(check, 'after', true)
    + '</strong></div></section>'
  )).join('');
}

function filmOutline(capture) {
  if (!capture.action?.inViewport) return '';
  const { box } = capture.action;
  return '<span id="action-outline" style="left:' + box.x + 'px;top:' + box.y
    + 'px;width:' + box.width + 'px;height:' + box.height + 'px" aria-hidden="true"></span>';
}

export async function createBeforeAfterReport({ evidence, output, scratch, hyperframes }) {
  const { title, context, before, after, checks } = evidence;
  const mobile = [before.captures.mobile, after.captures.mobile];
  const mobileInvariants = [
    mobile.every(capture => capture.horizontalOverflowPx === 0) && 'Both pages fit the viewport width.',
    mobile.every(capture => capture.action?.inViewport) && 'Both primary actions fit in the first screen.',
  ].filter(Boolean);
  const shared = {
    title: html(title),
    beforeLabel: variantLabel('Before', before.label),
    afterLabel: variantLabel('After', after.label),
    beforeDesktop: html(before.captures.desktop.screenshot),
    afterDesktop: html(after.captures.desktop.screenshot),
    beforeMobile: html(before.captures.mobile.screenshot),
    afterMobile: html(after.captures.mobile.screenshot),
  };
  const [report, film] = await Promise.all([
    template('before-after.html', {
      ...shared, context: context ? '<p class="context">' + html(context) + '</p>' : '',
      checks: checkTable(checks),
    }),
    template('before-after-film.html', {
      ...shared,
      desktopChanges: filmChecks(checks, ['headline', 'action-fill', 'section-heading']),
      mobileChanges: filmChecks(checks, ['headline-size', 'action-fold', 'overflow']),
      mobileInvariants: mobileInvariants.map(text => '<p class="invariants">' + text + '</p>').join(''),
      actionOutline: checks.some(check => check.id.startsWith('action-') && check.status === 'changed')
        ? filmOutline(after.captures.desktop) : '',
    }),
  ]);
  const project = join(scratch, 'film');
  await mkdir(project);
  await Promise.all([
    cp(join(output, 'media'), join(project, 'media'), { recursive: true }),
    cp(gsapFile, join(project, 'gsap.min.js')),
    writeFile(join(project, 'index.html'), film),
    writeFile(join(output, 'index.html'), report),
    writeFile(join(output, 'evidence.json'), JSON.stringify(evidence, null, 2) + '\n'),
  ]);
  await renderFilm({ project, hyperframes, video: join(output, 'before-after.mp4'), quality: 'looks' });
}
