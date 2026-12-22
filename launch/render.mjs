import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium } from 'playwright';

const output = resolve(process.argv[2] || 'out/launch-kit');
await mkdir(output, { recursive: true });
const source = new URL('./scene.html', import.meta.url);
let pageSource = await readFile(source, 'utf8');
for (const [file] of pageSource.matchAll(/\.\.\/docs\/shots\/[\w-]+\.png/g)) {
  const bytes = await readFile(new URL(file, source));
  pageSource = pageSource.replace(file, 'data:image/png;base64,' + bytes.toString('base64'));
}
const preview = join(output, 'preview.html');
await writeFile(preview, pageSource, { flag: 'wx' });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(preview).href);
  await page.evaluate(() => window.ready);
  const encoder = spawn(
    'ffmpeg',
    [
      '-n',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      '30',
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'scale=out_color_matrix=bt709,format=yuv420p',
      '-c:v',
      'libx264',
      '-crf',
      '17',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      '+faststart',
      join(output, 'film.mp4'),
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const encoded = once(encoder, 'close');
  try {
    for (let frame = 0; frame < 360; frame++) {
      const bytes = await page.evaluate((index) => {
        window.draw(index / 30);
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.96).split(',')[1];
      }, frame);
      if (frame === 26)
        await writeFile(join(output, 'poster.jpg'), Buffer.from(bytes, 'base64'), { flag: 'wx' });
      if (!encoder.stdin.write(Buffer.from(bytes, 'base64'))) await once(encoder.stdin, 'drain');
    }
  } finally {
    encoder.stdin.end();
  }
  if ((await encoded)[0] !== 0) throw new Error('Encoding failed');
} finally {
  await browser.close();
}
