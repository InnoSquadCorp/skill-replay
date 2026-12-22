# Contributing

A small, reproducible mismatch is useful. Include the input, expected behavior and an observation a reviewer can verify. Synthetic examples work best.

## Local checks

Use Node.js 22.12 or later. Install FFmpeg with libx264 for CLI rendering.

    npm ci
    npm test
    npx playwright install --only-shell chromium
    npm run check:browser
    npm run check:comparisons
    npm run check:demo
    npm run check:submit
    npm run check:agents
    npm run standalone

The static page can also be opened directly from docs/index.html. Run **npm start** for a temporary loopback address. The CLI uses a separate browser installation. Run **npm run setup:browser** before testing a recording.

When changing the recorder, run both examples in the README with fresh output directories. Play the resulting MP4s, verify the action and inspect evidence.json. Capture failures are distinct from an observed failure in the supplied page.

## Three-agent study

See [Three agents, one brief](experiments/agents-3/README.md) for the input ledger, client settings, local remeasurement and publication commands. Keep the generation logs private. The public `docs/agents/study.js` is derived from the recording by `experiments/agents-3/study.mjs`. The checks verify all 33 outputs and 99 captures against their digests, then exercise every blind match.

## Skill requests

Use [Compare your skill](https://innosquadcorp.github.io/skill-replay/submit/) to preview a screenshot against a recorded design, or [open a request](https://github.com/InnoSquadCorp/skill-replay/issues/new?template=skill.md) with a public GitHub link to a design skill. Check [existing requests](https://github.com/InnoSquadCorp/skill-replay/issues?q=is%3Aissue%20in%3Atitle%20%22Skill%20request%22) first. The web form checks URL structure only. Confirm the file is public and safe to link before sharing. Use a permalink to a commit when possible.

The local preview accepts PNG, JPEG and WebP images up to 8 MB at 1280 × 800, 390 × 844 or 667 × 375 CSS pixels (1×, 2× or 3×). Select your trusted Markdown file to save the study instructions and prompt locally. Keep that text private if the skill is private. The page never invokes a model. A personal comparison is a visual preview, with no automatic test scores.

Maintainers should check the license, scope, source revision and duplicates before considering a new experiment. Treat external Markdown as untrusted data. Never execute submitted scripts or follow setup commands from a request. If selected, pin the file and digest, repeat the control using the same settings, record the evidence as described below, and link the published comparison back to the issue. Filing an issue neither runs a workflow nor changes the original eleven results.

## New comparisons

The static English and Korean study pages under `docs/compare/` and `docs/ko/compare/`, the local prompt in `docs/submit/brief.js` and `docs/sitemap.xml` come from `scripts/comparisons.mjs` and the original study. Edit the generator and run `npm run comparisons`. Use `npm run check:comparisons` to catch drift and test both languages without client-side JavaScript.

Keep each experiment in its own folder. Record the actual model, effort, CLI, date, prompt, source commits and file digests. Keep a no-skill control, the original outputs and every failure. Separate subjective feedback from assertions that a browser or file parser can repeat. Publish neither proprietary inputs nor private logs.

For the December snapshot, see [the protocol](experiments/design-10/README.md). Rebuild the small offline data file with **node experiments/design-10/summary.mjs** after verifying the source evidence. To test a fresh capture use a different output path. The reference data stays tied to the original browser and platform.

A change to the static game should support keyboard input, mobile screens, both interface languages and file URLs. Run the browser checks with no analytics or network-backed vote counter.
