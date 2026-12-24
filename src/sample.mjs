import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';

const source = new URL('../docs/pr/', import.meta.url);
const read = (file, encoding) => readFile(new URL(file, source), encoding);

export async function offlineReport() {
  const [page, style, script, language] = await Promise.all(
    ['index.html', 'demo.css', 'demo.js', '../language.js'].map(file => read(file, 'utf8')),
  );
  let html = page
    .replace('<link rel="stylesheet" href="demo.css">', () => '<style>' + style + '</style>')
    .replace('<script src="../language.js"></script>', () => '<script>' + language + '</script>')
    .replace('<script src="demo.js"></script>', () => '<script>' + script + '</script>');
  const assets = [
    ['media/before-desktop.png', 'image/png'], ['media/after-desktop.png', 'image/png'],
    ['media/before-mobile.png', 'image/png'], ['media/after-mobile.png', 'image/png'],
    ['before-after.mp4', 'video/mp4'], ['before-after.webm', 'video/webm'],
    ['evidence.json', 'application/json'],
  ];
  for (const [name, mime] of assets) {
    const data = 'data:' + mime + ';base64,' + (await read(name)).toString('base64');
    html = html.replaceAll('"' + name + '"', '"' + data + '"');
  }
  return html;
}

export async function sample(args) {
  const { values } = parseArgs({ args, options: {
    out: {type:'string'}, 'no-open': {type:'boolean'}, help: {type:'boolean', short:'h'},
  } });
  if (values.help) {
    console.log('skill-replay sample [--out report.html] [--no-open]');
    return;
  }
  const html = await offlineReport();
  let file;
  for (let suffix = 0; ; suffix++) {
    file = resolve(values.out ?? ('skill-replay-pr-1' + (suffix ? '-' + suffix : '') + '.html'));
    if (!/\.html?$/i.test(file)) throw new Error('Choose a new .html file with --out.');
    try {
      await writeFile(file, html, {flag: 'wx'});
      break;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (values.out || suffix >= 99) throw new Error('File exists. Use sample --out with a new .html filename.');
    }
  }
  console.log('Skill Replay · PR #1 · Desktop and mobile captures changed · 12-second video');
  console.log(pathToFileURL(file).href);
  console.log('Compare your own builds with skill-replay before-after --help');
  if (!process.stdout.isTTY || values.out || values['no-open'] || process.env.CI) return;
  const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer.exe' : 'xdg-open';
  const child = spawn(opener, [file], { stdio: 'ignore', detached: true });
  child.on('error', () => console.error('Open the HTML file above in a browser.'));
  child.unref();
}
