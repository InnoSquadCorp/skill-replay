# Skill Replay

**[Which of these three designs would you ship?](https://innosquadcorp.github.io/skill-replay/agents/)** Pick A, B or C before the names appear. Codex, Claude Code and Gemini in Antigravity CLI each got the same 10 design skills and a plain prompt, one condition at a time.

[![Three blind choices from the same brief](docs/agents/preview.png)](https://innosquadcorp.github.io/skill-replay/agents/?match=a210)

At 667 × 375, all 33 watch links reached the video. Only **2 of 33** buttons fit completely and passed the center hit test before scrolling. [Inspect the 99 screens](https://innosquadcorp.github.io/skill-replay/agents/#results) · [Read the protocol and limits](experiments/agents-3/README.md)

**[Try the real PR replay](https://innosquadcorp.github.io/skill-replay/pr/)** · [Use the GitHub Action](https://github.com/InnoSquadCorp/skill-replay/blob/main/PR-REPLAY.md) · [CLI quick start](#cli-quick-start) · [한국어](https://github.com/InnoSquadCorp/skill-replay/blob/main/README.ko.md)

Review two static builds with a draggable slider, a 12-second video and browser checks at desktop and mobile sizes. The [live demo](https://innosquadcorp.github.io/skill-replay/pr/) uses the actual before and after screenshots from [PR #1](https://github.com/InnoSquadCorp/skill-replay/pull/1). Drag across the navigation bar to see how the new comparison link fits.

## Compare a pull request

Check out the base and head into separate directories. In your GitHub Actions job, point Skill Replay at their built pages.

```yaml
- uses: InnoSquadCorp/skill-replay@v1
  with:
    before: base/docs
    after: proposed/docs
    action-selector: 'main button'
```

[Copy the complete workflow](https://github.com/InnoSquadCorp/skill-replay/blob/main/PR-REPLAY.md). The Action uploads four screenshots, `index.html`, `evidence.json` and `before-after.mp4`. A changed screenshot is an observation. It does not automatically fail the job.

## CLI quick start

Run the [Skill Replay package](https://www.npmjs.com/package/skill-replay) with Node.js 22.12+ and npm. No repository checkout is required.

```sh
npx skill-replay
```

On the first run, npm may ask to install `skill-replay`. The command saves the PR #1 replay as `skill-replay-pr-1.html` in your current directory. In an interactive terminal, it also opens the report in your default browser. The file works offline. If the filename is taken, Skill Replay picks a new one.

Use `npx skill-replay --no-open` to save the report without launching a browser. The sample needs no model key, browser installation or FFmpeg. For new recordings see [Replay your own work](#replay-your-own-work).

## Compare your skill

[Open the comparison](https://innosquadcorp.github.io/skill-replay/submit/?lang=en) and choose a reference from the eleven recorded designs. Drop a first-screen screenshot onto the slider. You can also select your own `SKILL.md` to download the original brief with your skill included. Both files stay in your browser.

To propose a skill for a future run, paste a **public GitHub file link** and review the issue on GitHub. You can save both screenshots as one PNG and attach it yourself after checking for private details. [Review process](https://github.com/InnoSquadCorp/skill-replay/blob/main/CONTRIBUTING.md#skill-requests) · [Submitted skills](https://github.com/InnoSquadCorp/skill-replay/issues?q=is%3Aissue%20in%3Atitle%20%22Skill%20request%22)

## Design skill experiment

**Can you spot the page made without a design skill?**

We gave ten popular design skills the same launch-page brief, then slipped in a plain-prompt control. Pick your favorite before the names appear. Skill Replay also turns your own pair of static pages into a side-by-side video, a browser report and the evidence behind it.

[![Two real pages, a blind choice and a landscape check](launch/replay.gif)](launch/skill-replay.mp4)

**[Play the blind test](https://innosquadcorp.github.io/skill-replay/)** · [Play offline](#play-offline) · [Compare your own pages](#replay-your-own-work) · [Watch the 12-second trailer](launch/skill-replay.mp4) · [See the experiment](experiments/design-10/README.md) · [한국어](README.ko.md)

**[Compare each skill with the plain prompt](https://innosquadcorp.github.io/skill-replay/compare/)** at three viewport sizes. Open an individual comparison, inspect the watch button coordinates, then start the blind test with that pair.

## Play offline

Download **[skill-replay.html](https://github.com/InnoSquadCorp/skill-replay/releases/download/v1.1.0/skill-replay.html)** and open it in your browser. The single file includes all 33 captures. No installation, model account or server required.

- Pick A or B ten times. Click a screenshot to enlarge it and switch between desktop and mobile. Use **Undo** to revisit a choice.
- Choose **Reveal now** to peek at the pair or play to the end. The final page shows the skill, source and browser checks. **All designs** opens all eleven results.
- **Save PNG** downloads a 1600 × 900 card with your pick. **Copy result** copies its name and a link to the same starting order. **Share** opens the system share sheet on browsers that support file sharing.
- The link encodes only the initial order. Round-by-round choices and later shuffles stay in the tab. There is no analytics, remote leaderboard or automatic posting.

You can also open **[docs/index.html](docs/index.html)** from a local checkout. Its card uses the Skill Replay mark in place of screenshots because browsers can restrict exporting images from local files. To build the full offline edition yourself, run `node scripts/standalone.mjs` with Node.js 22.12+ and open `out/skill-replay.html`.

### Language and press materials

The [offline PR replay](https://github.com/InnoSquadCorp/skill-replay/releases/download/v1.1.0/skill-replay-pr-1.html) and blind test start in your browser language (Korean or English). Use the language button to save your choice in this browser. Reopen the same file in the same profile. Browsers that restrict local storage may forget the setting. A link with `?lang=en` or `?lang=ko` overrides your preference for that visit.

The [press kit](https://innosquadcorp.github.io/skill-replay/kits/) and [community kit](https://innosquadcorp.github.io/skill-replay/kits/communities.html) start in English. Switch to **한국어** for Korean drafts, sharing notes and screenshots. [Download either kit](https://github.com/InnoSquadCorp/skill-replay/releases/tag/v1.1.0) as a self-contained HTML file or a ZIP with editable Markdown and media.

## All eleven passed. Then we tried landscape.

Every page passed six checks at 1280 × 800 and 390 × 844. At **667 × 375**, two showed part of the watch button and nine put it entirely below the first screen. The link still worked on every page once scrolled into view.

| Browser check | Desktop | Portrait | Short landscape |
| --- | ---: | ---: | ---: |
| Entire watch button visible and center clickable | 11/11 | 11/11 | 0/11 |
| Watch link reached the demo | 11/11 | 11/11 | 11/11 |
| Video played with native controls | 11/11 | 11/11 | 11/11 |

This is one model output per condition using each skill's entrypoint text. Short landscape was an extra diagnostic. Your pick is a personal preference. [Read the method, limitations and source revisions](experiments/design-10/README.md) or inspect the [raw measurements](docs/evidence.json).

## Replay your own work

Use Node.js 22.12+ and FFmpeg with the libx264 encoder. The first browser setup and render can require downloads. Start with the included pages, or use the last command with your own HTML.

```sh
git clone https://github.com/InnoSquadCorp/skill-replay.git
cd skill-replay
npm ci
npm run setup:browser
npm run before-after -- \
  --before experiments/design-10/outputs/hallmark.html \
  --after experiments/design-10/outputs/impeccable.html \
  --scenario examples/design/before-after.json \
  --out out/my-first-replay
```

Open `out/my-first-replay/index.html` for a draggable comparison and the measurements. The same folder contains `before-after.mp4` and `evidence.json`. [Watch that exact pair](launch/hallmark-impeccable.mp4).

Replace the two paths with your own static HTML files or directories containing `index.html`. Omit the scenario for a general comparison, or edit [the example](examples/design/before-after.json) to check a specific action, section and anchor. Use a new output directory each time. Review the inputs first and keep private files outside their directories. See [safe use](SECURITY.md).

### Did “Exported” actually produce a file?

```sh
npm run demo
```

[Watch the CSV demo](launch/csv-demo.mp4). The two hand-written fixtures show the same success message. Only one downloads the right CSV. Open `out/demo/index.html`, jump to the click and inspect the actual rows. This fixture tests the recorder. It does not measure model performance.

For your own pair, follow the [Agent Skills evaluation layout](https://agentskills.io/skill-creation/evaluating-skills) with `without_skill/outputs/index.html` and `with_skill/outputs/index.html` under one case directory. Supply expected rows independently of the generated app.

```sh
npm run compare -- --eval ./eval-0 --scenario examples/csv/scenario.json --out out/export
```

The CSV check covers a single click and a file up to 1 MB. The CLI compares already-built pages. It never needs model credentials. Model generation in the research example is optional and separate.

## Explore

- [Track GitHub activity](MONITORING.md) with daily public counts and private repository traffic reports.
- [Agent Skill for this CLI](skills/skill-replay/SKILL.md)
- [Tool Call Inspector benchmark](examples/schema/README.md) and [earlier two- or three-way design runner](examples/design/README.md)
- [Contributing and local checks](CONTRIBUTING.md) · [Sources and notices](NOTICE.md) · [MIT license](LICENSE)
