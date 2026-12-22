# Three agents, one brief

[Play the blind matches](https://innosquadcorp.github.io/skill-replay/agents/) · [Inspect the results](https://innosquadcorp.github.io/skill-replay/agents/#results) · [Evidence JSON](../../docs/agents/evidence.json) · [Generation ledger](runs.json)

Each match holds one design instruction constant. The three choices are outputs from three different coding tools. There are ten [pinned skills](../design-10/skills.lock.json) and one control with an empty skill field. Pick A, B or C, or reveal a match without picking. The order of the conditions and the placement of the three tools are shuffled. Copying a match link preserves just that match and viewport. Choices are kept in the current tab and never counted on a server.

## A passing click can hide a clipped button

At 667 × 375 all 33 watch links reached the demo. Only two buttons were fully in view with a clickable center. Eight more had some pixels in the viewport and 23 started below it. The two that passed were the Claude Code and Gemini [Hallmark samples](https://innosquadcorp.github.io/skill-replay/agents/?skill=hallmark&view=landscape&reveal=1). Their bottom edges were at 353 and 288 CSS pixels. The Codex sample ended at 425. These are observations from individual runs.

| Client | Button check at 1280 × 800 | At 390 × 844 | At 667 × 375 | All six checks by viewport, in that order |
| --- | ---: | ---: | ---: | --- |
| Codex | 11/11 | 11/11 | 0/11 | 11, 11, 0 |
| Claude Code | 11/11 | 11/11 | 1/11 | 10, 9, 1 |
| Antigravity CLI | 11/11 | 11/11 | 1/11 | 11, 11, 1 |

The other failed checks were horizontal overflow in the Claude Code Emil Design Engineering output, a hidden designated evidence link at narrow sizes in the High-End Visual Design output, and a clipped landscape heading in Industrial Brutalist UI. An alternative link can still be available when the designated selector fails.

## What we ran

| Client | Model | How the common instructions were supplied |
| --- | --- | --- |
| Codex CLI 0.179.0 | GPT-6.2-Sol, medium | Original [design study outputs](../design-10/outputs) generated with the model instructions file |
| Claude Code 2.1.353 | Claude Sonnet 5.5, medium | System prompt file, no tools or skills, one turn |
| Antigravity CLI 1.6.2 | Gemini 4 Neon, medium | The same instruction text before the task, no tool steps in accepted runs |

Google [ended individual account access to Gemini CLI](https://github.com/google-gemini/gemini-cli/discussions/28017). The original CLI declined our request before it produced a page. The Google column uses Gemini through [Antigravity CLI](https://antigravity.google/docs/cli/reference/).

For each condition the common task is byte-identical to the [prior Codex run](../design-10/runs.json). It includes the optional SKILL.md, [product facts](../design-10/copy.md) and [brief](../design-10/task.txt). The system or prefixed [rules](../design-10/instructions.txt) are tracked separately. Only the entrypoint text is supplied. Automatic activation, linked references, tools, and helper scripts are outside this experiment. The clients have different built-in instructions and reasoning settings. A “medium” setting has no shared unit across tools.

We kept the first complete HTML response per condition. The collector checks upstream and prompt hashes, strips any Markdown fence and normalizes outer whitespace on new outputs. It makes no visual edits. The original Codex files are unchanged. The other 22 files are in [outputs](outputs). The measurement script stages them together with the same local [media](../design-10/outputs/assets). New files here reference that shared assets directory. Use the staged experiment or copy those assets beside an output to view it locally.

## How to interpret the checks

The [same Playwright runner](../design-10/measure.mjs) recaptured all 33 pages in Chromium across 1280 × 800, 390 × 844 and 667 × 375 CSS pixels. A fresh context starts each trial. The first screen is recorded before any click. Scripts and external requests are blocked. The checks cover the heading box, watch button box and center hit, horizontal overflow, navigation to the demo, video playback and navigation to the evidence with the expected figures. The one-pixel geometry tolerance allows rounding. See the [protocol](../design-10/README.md) for the exact checks.

Each cell in the public summary counts pages out of eleven at that viewport. The button check can fail while a link still works because the browser can scroll first. A lower button position can be intentional. The benchmark numbers printed inside each page describe a separate validator task.

This is one sample per combination from one brief. Model, client, and prompt placement can all affect an output. Related skills share authors. No result establishes an overall winner, user preference, or endorsement.

## Measuring scroll completion

An initial capture checked geometry as soon as the URL fragment changed. On pages with smooth scrolling, the destination could still be off screen. In one 390 × 844 example, the top of the demo was at y = 915 when the fragment changed and moved to y = 0. We changed the common runner to require an intersecting destination at a stable position across animation frames, then repeated the whole matrix. This corrected 11 demo and 15 evidence results. All first-screen measurements stayed the same. Two independent passes of the corrected runner agreed on all 594 checks and all recorded geometry. One Codex control PNG differed between passes, so the screenshot hashes identify the published captures only.

## Reproduce with the recorded pages

From the repository root, use Node.js 22.12+ and a fresh output directory.

```sh
npm ci
npx playwright install --only-shell chromium
npm run check:agents
node experiments/agents-3/study.mjs measure out/agents-local
```

The first test verifies the stored evidence, then plays the study. The last command runs the browser checks again with no model calls. Fonts, Chromium versions, video decoding and platform rendering can change the captures. The site keeps the original measurements.

## Optional new generations

Generating new HTML consumes the operator's own CLI quotas. Always start in a fresh directory under the ignored `out/` tree. These commands fetch the pinned skill texts, check their digests, and run the two additional clients. Install and sign in to the corresponding clients first. Keep raw events, prompts and diagnostics private.

```sh
python3 experiments/agents-3/generate.py out/fresh-agents inputs
python3 experiments/agents-3/generate.py out/fresh-agents claude --only baseline
python3 experiments/agents-3/generate.py out/fresh-agents antigravity --only baseline
```

Remove `--only baseline` for the rest of the matrix. Use a separate study for new results. The maintainer commands `collect` and `publish` in `study.mjs` require fresh output paths and never replace the published captures. Keep failures and their context with the experiment. Do not promote a personal preview from the [submission page](https://innosquadcorp.github.io/skill-replay/submit/) to a recorded result.
