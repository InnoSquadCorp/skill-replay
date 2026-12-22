# Contributing

A small, reproducible mismatch is useful. Include the input, expected behavior and an observation a reviewer can verify. Synthetic examples work best.

## Local checks

Use Node.js 22.12 or later. Install FFmpeg with libx264 for CLI rendering.

    npm ci
    npm test
    npx playwright install --only-shell chromium
    npm run check:browser
    npm run check:comparisons
    npm run standalone

The static page can also be opened directly from docs/index.html. Run **npm start** for a temporary loopback address. The CLI uses a separate browser installation. Run **npm run setup:browser** before testing a recording.

When changing the recorder, run both examples in the README with fresh output directories. Play the resulting MP4s, verify the action and inspect evidence.json. Capture failures are distinct from an observed failure in the supplied page.

## New comparisons

The static English and Korean study pages under `docs/compare/` and `docs/ko/compare/`, plus `docs/sitemap.xml`, come from `scripts/comparisons.mjs` and the recorded evidence. Edit the generator and run `npm run comparisons`. Use `npm run check:comparisons` to catch drift and test both languages without client-side JavaScript.

Keep each experiment in its own folder. Record the actual model, effort, CLI, date, prompt, source commits and file digests. Keep a no-skill control, the original outputs and every failure. Separate subjective feedback from assertions that a browser or file parser can repeat. Publish neither proprietary inputs nor private logs.

For the December snapshot, see [the protocol](experiments/design-10/README.md). Rebuild the small offline data file with **node experiments/design-10/summary.mjs** after verifying the source evidence. To test a fresh capture use a different output path. The reference data stays tied to the original browser and platform.

A change to the static game should support keyboard input, mobile screens, both interface languages and file URLs. Run the browser checks with no analytics or network-backed vote counter.
