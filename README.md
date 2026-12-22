# Skill Replay

Turn two versions of a page into a before-and-after video with a checklist of the changes. The browser captures both pages at the same desktop and mobile viewports.

## Compare two versions

Install Node.js 22+ and FFmpeg with the H.264 encoder. Then run:

    npm ci
    npm run setup:browser
    npm run before-after -- --before ./before --after ./after --out ./out/review

Use a directory containing `index.html` or a direct path to a static HTML file for each version. Open `out/review/index.html` for the reveal slider, viewport switcher, and measurements. The same folder contains `before-after.mp4` and `evidence.json`.

Use [the example scenario](examples/design/before-after.json) as a starting point for `--scenario`. It identifies the main action and a section to compare, and tests the action's expected anchor destination. The tool records observed changes and click results for the supplied pages.

## Replay a CSV export

Skill Replay takes a pair of static HTML apps in the Agent Skills evaluation layout. It records both apps with [Agent Browser](https://github.com/vercel-labs/agent-browser), independently checks the downloaded CSV, and renders the comparison with [HyperFrames](https://github.com/heygen-com/hyperframes). The HTML replay includes the recorded outputs, the expected file, and the captured evidence.

## Try the fixture

Install Node.js 22+ and FFmpeg with the H.264 encoder. Then run:

    npm ci
    npm run setup:browser
    npm run demo

Open [out/demo/index.html](out/demo/index.html) after the command completes. Press **Replay** to play both recordings and **Jump to click** to see the export action. The same folder has the 12-second MP4, the evidence JSON, and the captured CSV.

Both fixtures show the same confirmation. One intentionally omits the download and the other writes the file. This fixture verifies recording and grading. A paired model run is needed to measure how a skill affects a model's output.

## Replay your own evaluation

Run both configurations with the same task and browser environment. Keep the prompt, model, starting files, tools, and available time fixed. Add the skill in one configuration. Keep results from both runs, including when both pass or both fail.

Provide built static HTML from each run:

    eval-0/
      without_skill/outputs/index.html
      with_skill/outputs/index.html

This follows the output layout in the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills). Keep each app's JS, CSS, fonts, and images under its outputs directory. The runner serves the apps on loopback in separate browser sessions.

Copy [the scenario](examples/csv/scenario.json), then set the title, prompt, relative HTML entry, export button selector, expected filename, and CSV rows. List the header as the first row. Supply expected data from the task or fixture so the check is independent of the generated code.

    npm run compare -- --eval ./eval-0 --scenario ./scenario.json --out ./out/my-replay

Use a fresh output directory for each replay. This version exercises one click and verifies a CSV of up to 1 MB. The HTML report and its media directory can be shared together. The MP4 is self-contained.

## A measured Agent Skill example

The [Tool Call Inspector example](examples/schema/README.md) compares two actual Codex outputs. It records browser batch-validation times and preserves the separate correctness results. The [Agent Schema Check skill](skills/agent-schema-check/SKILL.md) supplies a bundled offline validator.

## Compare a published design skill

The [Hallmark example](examples/design/README.md) records two designs from one prompt and adds paired desktop and mobile screenshots to the replay.

## Agent Skill

The [skill directory](skills/skill-replay/SKILL.md) describes how to prepare a fair pair and interpret the report. Run the CLI from this repository with the installed dependencies. A [CSV export verification skill](examples/csv/skill/csv-download-check/SKILL.md) is included as a sample treatment.

    npm test
