#!/usr/bin/env node
import { readFile } from 'node:fs/promises';

const command = process.argv[2];
if (!command || command === 'sample' || command === '--no-open') {
  try {
    const { sample } = await import('./sample.mjs');
    await sample(process.argv.slice(command === 'sample' ? 3 : 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
} else if (command === '--version' || command === '-v') {
  console.log(JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')).version);
} else if (command === 'before-after') {
  process.argv.splice(2, 1);
  await import('./before-after.mjs');
} else if (command === 'install-browser' && process.argv.length === 3) {
  const { run } = await import('./capture.mjs');
  const { browser } = await import('./tools.mjs');
  console.log(await run(browser, ['install'], { timeout: 240_000 }));
} else {
  await import('./cli.mjs');
}
