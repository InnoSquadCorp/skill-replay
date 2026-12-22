# One brief, eleven pages

**Would you choose a design skill over a plain prompt?** Try the [blind test](https://innosquadcorp.github.io/skill-replay/) before reading the table. The queue starts with all eleven pages shuffled. Pick one of two pages and the winner goes to the back. The last choice after ten rounds is yours. Order can affect the outcome. There is no public ranking or vote collection.

## What happened

All eleven pages passed the six checks on desktop and portrait. At 667 × 375 the watch button extended past the first screen in all eleven cases. Two buttons were partly visible. The other nine started below the viewport. The links still worked after the browser scrolled.

The table gives the **bottom of the watch link** in CSS pixels from the top of each page. The last column shows the top and bottom on the short landscape screen. The first screen ends at 375 px. A smaller coordinate does not establish better design.

| Input | Popularity snapshot | Desktop 1280 × 800 | Portrait 390 × 844 | Landscape 667 × 375 |
| --- | ---: | ---: | ---: | ---: |
| [No skill](outputs/baseline.html) | — | [337](../../docs/shots/baseline-desktop.png) | [402](../../docs/shots/baseline-mobile.png) | [380–428](../../docs/shots/baseline-landscape.png) |
| [Anthropic Frontend Design](outputs/frontend-design.html) | [1.3M](https://skills.sh/anthropics/skills/frontend-design) | [542](../../docs/shots/frontend-design-desktop.png) | [354](../../docs/shots/frontend-design-mobile.png) | [349–397](../../docs/shots/frontend-design-landscape.png) |
| [Taste Skill](outputs/design-taste-frontend.html) | [925.2K](https://skills.sh/leonxlnx/taste-skill/design-taste-frontend) | [589](../../docs/shots/design-taste-frontend-desktop.png) | [379](../../docs/shots/design-taste-frontend-mobile.png) | [384–435](../../docs/shots/design-taste-frontend-landscape.png) |
| [Emil Design Engineering](outputs/emil-design-eng.html) | [555.2K](https://skills.sh/emilkowalski/skills/emil-design-eng) | [607](../../docs/shots/emil-design-eng-desktop.png) | [411](../../docs/shots/emil-design-eng-mobile.png) | [429–479](../../docs/shots/emil-design-eng-landscape.png) |
| [UI UX Pro Max](outputs/ui-ux-pro-max.html) | [527.6K](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ui-ux-pro-max) | [574](../../docs/shots/ui-ux-pro-max-desktop.png) | [427](../../docs/shots/ui-ux-pro-max-mobile.png) | [412–464](../../docs/shots/ui-ux-pro-max-landscape.png) |
| [Impeccable](outputs/impeccable.html) | [504.6K](https://skills.sh/pbakaus/impeccable/impeccable) | [632](../../docs/shots/impeccable-desktop.png) | [419](../../docs/shots/impeccable-mobile.png) | [422–474](../../docs/shots/impeccable-landscape.png) |
| [High-End Visual Design (Classic)](outputs/high-end-visual-design.html) | [459.0K](https://skills.sh/leonxlnx/taste-skill/high-end-visual-design) | [683](../../docs/shots/high-end-visual-design-desktop.png) | [444](../../docs/shots/high-end-visual-design-mobile.png) | [420–468](../../docs/shots/high-end-visual-design-landscape.png) |
| [Minimalist UI (Classic)](outputs/minimalist-ui.html) | [425.2K](https://skills.sh/leonxlnx/taste-skill/minimalist-ui) | [625](../../docs/shots/minimalist-ui-desktop.png) | [436](../../docs/shots/minimalist-ui-mobile.png) | [403–452](../../docs/shots/minimalist-ui-landscape.png) |
| [Industrial Brutalist UI (Classic)](outputs/industrial-brutalist-ui.html) | [397.0K](https://skills.sh/leonxlnx/taste-skill/industrial-brutalist-ui) | [576](../../docs/shots/industrial-brutalist-ui-desktop.png) | [443](../../docs/shots/industrial-brutalist-ui-mobile.png) | [476–526](../../docs/shots/industrial-brutalist-ui-landscape.png) |
| [Apple Design](outputs/apple-design.html) | [395.2K](https://skills.sh/emilkowalski/skills/apple-design) | [586](../../docs/shots/apple-design-desktop.png) | [447](../../docs/shots/apple-design-mobile.png) | [451–504](../../docs/shots/apple-design-landscape.png) |
| [Hallmark](outputs/hallmark.html) | [71,924 stars](https://github.com/Nutlope/hallmark) | [606](../../docs/shots/hallmark-desktop.png) | [384](../../docs/shots/hallmark-mobile.png) | [373–425](../../docs/shots/hallmark-landscape.png) |

The selection was curated on December 22, 2026, using the [skills.sh directory](https://skills.sh/) and GitHub. The rounded numbers are installation counts displayed in the directory. Hallmark's popularity is shown separately as repository stars. These measures have different units. The set includes related styles and does not claim to represent the top ten by a single measure. Three Classic skills use the [last tag before removal](https://github.com/Leonxlnx/taste-skill/tree/b9ca2fd8047f4c72d7da90ebc1c1203e57c72cd2/skills) to preserve the individually named styles. Every input has an upstream revision, path and digest in [skills.lock.json](skills.lock.json).

## What we held constant

- On December 22, 2026, the same Codex CLI 0.179.0, GPT-6.2-Sol model and medium effort generated one page per condition. Each used a fresh ephemeral, read-only, text-only context. No tool calls were used to generate the pages.
- Each request combined the [same instructions](instructions.txt), [product facts](copy.md) and [design brief](task.txt). The optional field contained the unmodified text of a single SKILL.md or was empty for the control. The model received descriptions and local paths for the assets. The actual video and poster were served during capture.
- These are explicit instructions, not a test of automatic skill selection. The comparison excludes setup commands, references, helper scripts, plugins and external assets. Workflows that rely on those features are only partially represented.
- We retained the first complete response from each condition and made no visual edits. See [run digests](runs.json) and [all pages](outputs/). The local CLI reported warnings about disabled code mode. The retained generation events contained text replies and no tool executions.
- The 920.2 ms and 26.8 ms measurements inside the pages come from [a separate validator experiment](outputs/assets/benchmark.json). They say nothing about the speed of a design skill.

## How the checks work

[The measurement runner](measure.mjs) loaded each static output in an independent Playwright Chromium 160.0.8195.19 context on macOS. The viewport matrix used a scale factor of one, reduced motion, the light color scheme and en-US. The two mobile-sized viewports test layout in a desktop browser. The landscape size is an additional diagnostic, not a recorded physical-device rotation.

Each of the 33 first-screen captures has six checks in [evidence.json](../../docs/evidence.json).

1. The full h1 bounding box is visible.
2. The full watch action is visible and its center receives pointer hits.
3. The page fits horizontally. Bounds allow one CSS pixel for rounding.
4. Clicking the marked watch link reaches the visible demo section. The click may scroll.
5. A muted video with native controls plays two frames and reports a duration close to 12 seconds.
6. The evidence link reaches its section and the section contains both medians and the batch size.

This is one sample per condition. The tests measure specific behavior, not aesthetic merit, overall accessibility, causality or cross-model reliability. Font metrics, platform and browser versions can move the first-screen boundary.

## Rerun without a model

From the repository root, use a new directory for each capture.

    npm ci
    npx playwright install --only-shell chromium
    npm run measure -- out/another-run

This checks the original page digests and writes screenshots plus a fresh report. It does not replace the published evidence. To regenerate the compact offline projection alongside a new report, run **node experiments/design-10/summary.mjs out/another-run**. Compare outcomes and coordinates first. PNG digests can differ between hosts.

## Optional fresh generation

Regeneration needs Python 3, a compatible authenticated Codex CLI, access to the named model and network access to pinned GitHub files. It consumes the operator's model quota. Review the [generator](generate.py) before running it. No generation takes place during installation, tests or CI.

    python3 experiments/design-10/generate.py out/new-designs

Each condition writes index.html, run.json and private diagnostic logs in its own directory. Use **--only baseline** for the control alone. Review new HTML before executing it. Keep the logs local. A new draw is a separate experiment and may produce different pages.
