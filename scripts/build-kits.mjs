// Build each public kit from the same source as Pages. No private launch records are needed.
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = new URL('../docs/kits/', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const dest = resolve(process.argv[2] || 'out/kits');
await mkdir(dest, { recursive: true });
const script = source => '<script>' + source.replace(/<\/script/gi, '<\\/script') + '</script>';
const csv = rows => rows.map(row => row.map(v => '"' + v.replaceAll('"', '""') + '"').join(',')).join('\n') + '\n';

for (const [name, page, htmlFile, zipFile] of [
  ['press', 'index.html', 'Skill-Replay-Press-Kit.html', 'Skill-Replay-Launch.zip'],
  ['communities', 'communities.html', 'Skill-Replay-Communities.html', 'Skill-Replay-Community-Kit.zip'],
]) {
  await import(new URL(name + '.js', root));
  const { cards, guides } = globalThis.skillReplayKit;
  const stage = await mkdtemp(join(tmpdir(), 'skill-replay-kit-'));
  const kit = join(stage, 'Skill-Replay');
  const save = (file, data) => writeFile(join(kit, file), data, { flag: 'wx' });
  try {
    await mkdir(join(kit, 'media'), { recursive: true });
    await mkdir(join(kit, 'posts'));
    const media = {};
    const manifest = [['Channel', 'Language', 'Draft', 'Attachment', 'Link']];
    for (const lang of ['en', 'ko']) {
      const guide = guides[lang];
      const headings = ['# ' + guide.title, '## ' + guide.heading, ...guide.steps];
      const table = [guide.columns, guide.columns.map(() => '---'), ...guide.rows.map(([site, a, b, code]) =>
        [site, a, b, '[A / B](https://innosquadcorp.github.io/skill-replay/?lang=' + lang + '#' + code + ')'])];
      const sources = guide.links.map(([title, url]) => '[' + title + '](' + url + ')');
      await save('00-plan.' + lang + '.md', [
        ...headings, table.map(row => '| ' + row.join(' | ') + ' |').join('\n'), ...guide.rules, sources.join(' · '),
      ].join('\n\n') + '\n');
      const posts = [];
      for (const card of cards) {
        const item = card[lang];
        const files = card.media.map(file => file.replace('{lang}', lang));
        const post = 'posts/' + card.id + '-' + card.slug + '.' + lang + '.md';
        const body = [
          '# ' + item.title, item.note, ...files.map(file => '[' + file + '](../media/' + file + ')'),
          ...item.parts.flatMap(([label, body]) => ['## ' + label, body]),
        ].join('\n\n') + '\n';
        await save(post, body);
        posts.push(body.replaceAll('](../media/', '](media/'));
        manifest.push([item.title, lang, post, files.join(' '), card.link]);
        for (const file of files) {
          if (Object.hasOwn(media, file)) continue;
          if (!/^[\w-]+\.(png|mp4)$/.test(file)) throw Error('Invalid media filename');
          const bytes = await readFile(new URL('media/' + file, root));
          await save('media/' + file, bytes);
          media[file] = 'data:' + (file.endsWith('.png') ? 'image/png' : 'video/mp4') + ';base64,' + bytes.toString('base64');
        }
      }
      await save('01-copy.' + lang + '.md', posts.join('\n---\n\n'));
    }
    await save('manifest.csv', csv(manifest));
    await save('tracking.csv', csv([['Date', 'Channel', 'Post URL', 'Impressions', 'Link clicks', 'Feedback', 'Next step']]));
    let html = await read(page);
    const styles = await read('kit.css');
    html = html.replace('<link rel="stylesheet" href="kit.css">', () => '<style>' + styles + '</style>');
    for (const file of ['../language.js', name + '.js', 'kit.js']) {
      const source = await read(file);
      const tag = '<script defer src="' + file + '"></script>';
      if (!html.includes(tag)) throw Error('Missing kit script ' + file);
      html = html.replace(tag, '');
      html = html.replace('</body>', () => script(source) + '\n</body>');
    }
    await save('index.html', html);
    const offline = html.replace('</head>', () => script('globalThis.skillReplayMedia=' + JSON.stringify(media)) + '\n</head>');
    await writeFile(join(dest, htmlFile), offline, { flag: 'wx' });
    const zip = execFileSync('zip', ['-q', '-Xr', '-', 'Skill-Replay'], { cwd: stage, maxBuffer: 24 * 1024 * 1024 });
    await writeFile(join(dest, zipFile), zip, { flag: 'wx' });
    console.log(htmlFile, zipFile, cards.length, 'channels,', Object.keys(media).length, 'media files');
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}
