// Create one offline file for release attachments. No backend or network calls.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const dir = new URL('../docs/', import.meta.url);
const read = (name) => readFile(new URL(name, dir), 'utf8');
const uri = async (name, mime) =>
  'data:' + mime + ';base64,' + (await readFile(new URL(name, dir))).toString('base64');
const evidence = await read('evidence.json');
const shots = {};
for (const v of JSON.parse(evidence).variants) {
  for (const key of Object.keys(v.screens)) {
    const file = 'shots/' + v.id + '-' + key + '.png';
    shots[file] = await uri(file, 'image/png');
  }
}
let html = (await read('index.html'))
  .replaceAll('mark.svg', await uri('mark.svg', 'image/svg+xml'))
  .replace(/.*property="og:image".*\n/, '')
  .replace('<link rel="stylesheet" href="style.css">', '<style>' + (await read('style.css')) + '</style>')
  .replace(/ *<script defer src="[\w.]+"><\/script>\n/g, '');
const sources = await Promise.all(['results.js', 'rounds.js', 'card.js', 'language.js', 'app.js'].map(read));
const bootstrap =
  'globalThis.shots = ' +
  JSON.stringify(shots) +
  ';\n' +
  'globalThis.resultsUrl = URL.createObjectURL(new Blob([' +
  JSON.stringify(evidence) +
  '], {type:"application/json"}));';
const scripts = [bootstrap, ...sources]
  .map((src) => '<script>' + src.replace(/<\/script/gi, '<\\/script') + '</script>')
  .join('\n');
html = html.replace('</body>', () => scripts + '\n</body>');
const dest = resolve(process.argv[2] || 'out/skill-replay.html');
await mkdir(dirname(dest), { recursive: true });
await writeFile(dest, html, { flag: 'wx' });
console.log(dest);
