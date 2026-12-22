import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { run, replayDuration } from './capture.mjs';

const templateDirectory = new URL('../templates/', import.meta.url);
export const gsapFile = new URL('../node_modules/hyperframes/dist/vendor/npm/gsap@3.15.0/dist/gsap.min.js', import.meta.url);
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const html = value => String(value).replace(/[&<>"']/g, match => escapes[match]);

export async function template(name, values) {
  const source = await readFile(new URL(name, templateDirectory), 'utf8');
  return source.replace(/\{\{([a-zA-Z]+)\}\}/g, (_, name) => values[name]);
}

function rowTable(rows) {
  if (rows.length === 0) return '';
  const [header, ...body] = rows;
  return '<table><thead><tr>' + header.map(cell => '<th scope="col">' + html(cell) + '</th>').join('')
    + '</tr></thead><tbody>' + body.map(row => '<tr>' + row.map(cell => '<td>' + html(cell) + '</td>').join('')
    + '</tr>').join('') + '</tbody></table>';
}

function checkList(checks) {
  return '<ul class="checks">' + checks.map(check => (
    '<li class="' + (check.pass ? 'pass' : 'fail') + '"><span>'
    + (check.pass ? 'Pass' : 'Miss') + '</span><div><strong>' + html(check.name)
    + '</strong><small>' + html(check.detail) + '</small></div></li>'
  )).join('') + '</ul>';
}

function designGallery(variants) {
  if (!variants.every(variant => variant.screenshots)) return '';
  const columns = variants.map(({ label, screenshots, page }) => (
    '<figure><figcaption><strong>' + html(label) + '</strong>'
    + '<a href="' + html(page) + '" target="_blank" rel="noopener">Open page</a></figcaption>'
    + '<a class="preview-link" href="' + html(screenshots.desktop) + '" target="_blank" rel="noopener">'
    + '<img data-design-preview src="' + html(screenshots.desktop) + '" data-desktop="'
    + html(screenshots.desktop) + '" data-mobile="' + html(screenshots.mobile)
    + '" alt="' + html(label) + ' launch page"></a></figure>'
  )).join('');
  return '<section class="design-gallery" aria-labelledby="design-gallery-title">'
    + '<div class="gallery-head"><h2 id="design-gallery-title">Compare the designs</h2>'
    + '<div role="group" aria-label="Viewport"><button type="button" data-view="desktop" aria-pressed="true">Desktop</button>'
    + '<button type="button" data-view="mobile" aria-pressed="false">Mobile</button></div></div>'
    + '<div class="gallery-grid">' + columns + '</div></section>';
}

function panel(variant) {
  const { id, label, video, before, result } = variant;
  const checks = result.checks
    ? checkList(result.filmChecks) + '<details class="all-checks"><summary>All checks</summary>' + checkList(result.checks) + '</details>'
    : rowTable(result.rows);
  const links = result.artifact
    ? '<a class="small-link" download href="' + html(result.artifact) + '">Download captured CSV</a>'
    : '';
  const downloads = (result.downloadedNames?.length ?? 0) > 0
    ? '<p class="filenames">Captured: ' + result.downloadedNames.map(html).join(', ') + '</p>'
    : '';
  return '<section class="panel" aria-labelledby="' + id + '-label">'
    + '<header><h2 id="' + id + '-label">' + html(label) + '</h2>'
    + '<span class="badge ' + result.outcome + '">' + (result.outcome === 'pass' ? 'Passed' : 'Failed') + '</span></header>'
    + '<video muted playsinline preload="metadata" aria-label="' + html(label) + ' recording"'
    + ' src="' + html(video) + '" poster="' + html(before) + '"></video>'
    + '<div class="observed"><strong>' + html(result.headline ?? result.summary) + '</strong>'
    + checks + downloads + links + '</div></section>';
}

function filmPanel(variant, track, actionLabel) {
  const { id, label, before, video } = variant;
  return '<section class="lane"><div class="label">' + html(label) + '</div>'
    + '<div class="screen"><img src="' + before + '" alt="">'
    + '<video id="' + id + '-video" class="clip" data-start="1.25" data-duration="' + replayDuration
    + '" data-track-index="' + track + '" src="' + video + '" muted playsinline></video></div>'
    + '<p class="lane-action">' + html(actionLabel) + '</p></section>';
}

function filmEvidence(variant, name) {
  const { result, label } = variant;
  if (result.checks) {
    return '<div class="lane evidence ' + result.outcome + '"><div class="label">' + html(label) + '</div>'
      + '<div class="verdict"><strong>' + html(result.headline ?? result.passed + '/' + result.total + ' checks') + '</strong>'
      + '<span>' + html(result.summary) + '</span></div>'
      + checkList(result.filmChecks) + '</div>';
  }
  const state = result.outcome === 'pass' ? 'CSV verified' : 'Check failed';
  const observed = result.rows.length > 0
    ? rowTable(result.rows.slice(0, 4).map(row => row.slice(0, 5)))
    : '<p class="empty-file">No rows to preview</p>';
  const file = result.artifact ? name : 'Expected ' + name;
  return '<section class="lane evidence ' + result.outcome + '"><div class="label">' + html(label) + '</div>'
    + '<div class="verdict"><strong>' + state + '</strong><span>' + html(result.summary) + '</span></div>'
    + '<div class="file"><div class="filename">' + html(file) + '</div>' + observed + '</div></section>';
}

export async function renderFilm({ project, hyperframes, video, quality }) {
  const env = { ...process.env, DO_NOT_TRACK: '1' };
  console.log(await run(hyperframes, ['lint', project], { cwd: project, env }));
  await run(hyperframes, [
    'render', project, '--output', video,
    '--fps', '30', '--quality', quality, '--workers', '2',
  ], { cwd: project, env, timeout: 240_000, maxBuffer: 4_000_000 });
}

export async function prepareDesignFilm({ manifest, output, project, notes = {} }) {
  const { variants, experiment } = manifest;
  const armCount = variants.length;
  const shots = variants.flatMap(({ screenshots }) => [screenshots?.desktop, screenshots?.mobile]);
  if (![2, 3].includes(armCount) || !shots.every(path => /^media\/[\w-]+\.png$/.test(path))) {
    throw new Error('A design film needs two or three variants with captured desktop and mobile PNGs.');
  }

  const model = html(experiment.model);
  const coverDuration = 2.3;
  const desktopDuration = 3.4;
  const duration = coverDuration + armCount * desktopDuration + 4;
  const phones = variants.map(({ label, screenshots }, index) => (
    '<figure style="--arm:' + index + '"><figcaption>' + html(label) + '</figcaption>'
    + '<img src="' + html(screenshots.mobile) + '" alt=""></figure>'
  )).join('');
  const desktopScenes = variants.map(({ id, label, screenshots, result }, index) => {
    const note = Object.hasOwn(notes, id) ? notes[id] : result.observed?.desktop?.headline?.replaceAll('\n', ' ');
    return '<section class="scene desktop" data-arm="' + index + '">'
      + '<header class="masthead"><strong>Skill Replay</strong><span>Desktop</span></header>'
      + '<div class="desktop-copy"><h2>' + html(label) + '</h2>'
      + (note ? '<p>' + html(note) + '</p>' : '') + '</div>'
      + '<figure class="desktop-frame"><img src="' + html(screenshots.desktop) + '" alt=""></figure>'
      + '</section>';
  }).join('');
  const source = await template('design-film.html', {
    armCount, model, countWord: armCount === 3 ? 'Three' : 'Two', phones, desktopScenes,
    coverDuration, desktopDuration, duration,
  });
  await mkdir(join(project, 'media'), { recursive: true });
  await Promise.all([
    cp(gsapFile, join(project, 'gsap.min.js')),
    writeFile(join(project, 'index.html'), source),
    ...shots.map(path => cp(join(output, path), join(project, path))),
  ]);
}

export async function renderDesignFilm({ manifest, output, scratch, hyperframes, notes, video = join(output, 'skill-replay.mp4') }) {
  const project = join(scratch, 'design-film');
  await prepareDesignFilm({ manifest, output, project, notes });
  await renderFilm({ project, hyperframes, video, quality: 'looks' });
}

export async function createReport({ manifest, output, scratch, hyperframes }) {
  const experiment = manifest.experiment;
  const layoutClass = manifest.variants.length === 3 ? 'three-variants' : '';
  const badge = experiment ? experiment.model + ' · ' + (layoutClass ? 'Actual 3-way' : 'Actual A/B')
    : manifest.kind === 'fixture' ? 'Fixture demonstration' : 'Supplied evaluation pair';
  const action = manifest.browserAction.label ?? 'Browser action · Click the export button';
  const details = experiment
    ? '<p>' + experiment.links.map(link => '<a href="' + html(link.file) + '">' + html(link.label) + '</a>').join(' · ') + '</p>'
    : '<p>Expected file <code>' + html(manifest.expected.filename) + '</code></p>' + rowTable(manifest.expected.rows);
  const formattedJson = JSON.stringify(manifest, null, 2) + '\n';

  const renderedPage = await template('report.html', {
    title: html(manifest.title),
    badge: html(badge),
    prompt: html(manifest.prompt),
    detailsTitle: experiment ? 'Prompt and evaluation protocol' : 'Prompt and expected download',
    details,
    gallery: designGallery(manifest.variants),
    layoutClass,
    panels: manifest.variants.map(panel).join(''),
  });
  await writeFile(join(output, 'evidence.json'), formattedJson);
  await writeFile(join(output, 'index.html'), renderedPage);

  if (manifest.kind === 'design-experiment') {
    await renderDesignFilm({ manifest, output, scratch, hyperframes });
    return;
  }

  const film = await template('film.html', {
    title: html(manifest.title),
    badge: html(badge),
    layoutClass,
    lanes: manifest.variants.map((variant, index) => filmPanel(variant, index + 1, action)).join(''),
    proofTrack: manifest.variants.length + 1,
    scope: experiment ? 'Identical prompt · Identical inputs' : 'Same browser action on both sides',
    proofLabel: experiment ? 'Evidence: rendered browser output and independent checks' : 'Evidence: the downloaded file',
    proofs: manifest.variants.map(variant => filmEvidence(variant, manifest.expected?.filename)).join(''),
  });
  const project = join(scratch, 'film');
  await mkdir(project);
  await cp(join(output, 'media'), join(project, 'media'), { recursive: true });
  await writeFile(join(project, 'index.html'), film);
  await renderFilm({ project, hyperframes, video: join(output, 'skill-replay.mp4'), quality: 'standard' });
}
