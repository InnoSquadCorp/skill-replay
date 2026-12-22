import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, realpath, stat, writeFile, copyFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { basename, extname, join, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';
import { parse } from 'csv-parse/sync';

const runProcess = promisify(execFile);
export const replayDuration = 5;
export const downloadWaitMs = 2350;

export async function run(file, args, options = {}) {
  try {
    const result = await runProcess(file, args, { timeout: 90_000, ...options });
    return result.stdout.trim();
  } catch (error) {
    const details = error.stderr?.trim() || error.stdout?.trim() || error.message;
    throw new Error(basename(file) + ' ' + args[0] + ' failed. ' + details.slice(-2200));
  }
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

export async function serveApps(apps) {
  const roots = Object.fromEntries(await Promise.all(apps.map(async app => (
    [app.id, await realpath(app.root)]
  ))));
  const server = createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
      const [, id, ...parts] = decodeURIComponent(pathname).split('/');
      const root = Object.hasOwn(roots, id) && roots[id];
      if (!root) throw new Error('Unknown app');

      const file = await realpath(resolve(root, ...parts));
      if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) {
        throw new Error('Outside app root');
      }
      const body = await readFile(file);
      const headers = {
        'Content-Type': mime[extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      };
      const range = headers['Content-Type'] === 'video/mp4'
        && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
      if (range) {
        const first = Number(range[1]);
        const last = Math.min(body.length - 1, range[2] ? Number(range[2]) : body.length - 1);
        if (first > last) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + body.length }).end();
          return;
        }
        const section = body.subarray(first, last + 1);
        res.writeHead(206, {
          ...headers, 'Content-Length': section.length, 'Accept-Ranges': 'bytes',
          'Content-Range': 'bytes ' + first + '-' + last + '/' + body.length,
        });
        res.end(req.method === 'HEAD' ? undefined : section);
        return;
      }
      if (headers['Content-Type'] === 'video/mp4') headers['Accept-Ranges'] = 'bytes';
      res.writeHead(200, { ...headers, 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    origin: 'http://127.0.0.1:' + server.address().port,
    close: () => new Promise(resolve => server.close(resolve)),
  };
}

export async function inspectCsv(file, expectedRows) {
  let info;
  try {
    info = await stat(file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { outcome: 'fail', summary: 'No expected CSV was downloaded', rows: [], fileExists: false };
  }
  if (!info.isFile() || info.size > 1_000_000) {
    return { outcome: 'fail', summary: 'CSV could not be inspected', rows: [], fileExists: false };
  }

  let rows;
  try {
    rows = parse(await readFile(file), { bom: true, skip_empty_lines: true });
  } catch (error) {
    if (!error.code?.startsWith('CSV_')) throw error;
    return { outcome: 'fail', summary: 'Downloaded file is not valid CSV', rows: [], fileExists: true };
  }
  const matches = JSON.stringify(rows) === JSON.stringify(expectedRows);
  return {
    outcome: matches ? 'pass' : 'fail',
    summary: matches
      ? 'Downloaded CSV matched ' + (rows.length - 1) + ' expected rows'
      : 'Downloaded CSV differs from expected rows',
    rows,
    fileExists: true,
  };
}

export async function withLocalBrowser({ browser, directory, downloads }, operation) {
  const session = 'skill-replay-' + randomUUID().slice(0, 12);
  const browserConfig = join(directory, 'browser.json');
  await mkdir(directory, { recursive: true });
  await writeFile(browserConfig, '{}\n');

  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => (
    !key.startsWith('AGENT_BROWSER_') || key === 'AGENT_BROWSER_EXECUTABLE_PATH'
  )));
  const browserArgs = ['--config', browserConfig, '--session', session, '--allowed-domains', '127.0.0.1'];
  if (downloads) {
    await mkdir(downloads, { recursive: true });
    browserArgs.push('--download-path', downloads);
  }
  const ab = (...args) => run(browser, [...browserArgs, ...args], { env, timeout: 30_000 });
  try {
    return await operation(ab);
  } finally {
    await ab('close').catch(() => {});
  }
}

export async function encodeReplay(input, output, actionOffset) {
  await run('ffmpeg', [
    '-nostdin', '-hide_banner', '-loglevel', 'error',
    '-i', input, '-ss', String(Math.max(0, actionOffset - 1)),
    '-an', '-vf', 'fps=30,tpad=stop_mode=clone:stop_duration=5',
    '-t', String(replayDuration), '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', output,
  ]);
}

export async function captureVariant({ app, origin, scenario, scratch, output, browser }) {
  const directory = join(scratch, app.id);
  const downloads = join(directory, 'downloads');
  const video = 'media/' + app.id + '.mp4';
  const before = 'media/' + app.id + '-before.png';
  const after = 'media/' + app.id + '-after.png';
  const raw = join(directory, 'capture.mp4');
  const entry = scenario.entry.split('/').map(encodeURIComponent).join('/');
  const clickOffset = await withLocalBrowser({ browser, directory, downloads }, async ab => {
    await ab('open', origin + '/' + app.id + '/' + entry);
    await ab('set', 'viewport', '800', '500');
    await ab('wait', scenario.selector);
    await ab('screenshot', join(output, before));
    await ab('record', 'start', raw, '--cursor');
    const started = performance.now();
    await sleep(1450);
    if ((await readdir(downloads)).length > 0) {
      throw new Error('A download started before the test click in ' + app.label.toLowerCase() + '.');
    }
    const offset = (performance.now() - started) / 1000;
    await ab('click', scenario.selector);
    await sleep(downloadWaitMs);
    await ab('record', 'stop');
    await ab('screenshot', join(output, after));
    return offset;
  });

  await encodeReplay(raw, join(output, video), clickOffset);
  const result = await inspectCsv(join(downloads, scenario.filename), scenario.rows);
  const downloadedNames = (await readdir(downloads)).filter(name => !name.endsWith('.crdownload')).sort();
  const artifact = result.fileExists ? 'media/' + app.id + '.csv' : null;
  if (artifact) await copyFile(join(downloads, scenario.filename), join(output, artifact));
  return {
    id: app.id, label: app.label, video, before, after,
    result: { ...result, artifact, downloadedNames },
  };
}
