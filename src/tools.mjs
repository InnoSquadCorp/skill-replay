import { fileURLToPath } from 'node:url';

// Resolve from the package metadata so a hoisted installation works too.
const browserPackage = import.meta.resolve('agent-browser/package.json');
const rendererPackage = import.meta.resolve('hyperframes/package.json');
export const browser = fileURLToPath(new URL('./bin/agent-browser.js', browserPackage));
export const hyperframes = fileURLToPath(new URL('./bin/hyperframes.mjs', rendererPackage));
export const gsapFile = new URL('./dist/vendor/npm/gsap@3.15.0/dist/gsap.min.js', rendererPackage);
