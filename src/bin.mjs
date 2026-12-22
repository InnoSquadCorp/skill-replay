#!/usr/bin/env node
import { run } from './capture.mjs';
import { browser } from './tools.mjs';

const command = process.argv[2];
if (command === 'before-after') {
  process.argv.splice(2, 1);
  await import('./before-after.mjs');
} else if (command === 'install-browser' && process.argv.length === 3) {
  console.log(await run(browser, ['install'], { timeout: 240_000 }));
} else {
  await import('./cli.mjs');
}
