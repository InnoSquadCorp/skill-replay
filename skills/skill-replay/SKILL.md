---
name: skill-replay
description: Compare two browser UI versions with an aligned before-and-after video and a checklist of observed changes. Use for redesigns, revisions, or agent-generated pages. Also checks reproducible CSV export tasks on two agent outputs.
---

## Compare two versions of a page

Use the supplied Before and After artifacts in the requested order. For independent variants, record how the pair was produced and treat Before and After as the viewing order. For a skill-on versus skill-off experiment, fix the starting files, prompt, model, tools, and budget across fresh runs. Put the target skill in the After run.

The Skill Replay checkout provides the browser and video runner. Each input is a static HTML file or a directory containing `index.html` with its assets.

    npm run before-after -- --before /path/to/before --after /path/to/after --out /path/to/new-output

Pass `--scenario` with JSON based on `examples/design/before-after.json` to name the versions and add the matching action and section selectors. Use `expectHash` to test a known same-page destination with an actual click. Give the comparison its source context in `context`.

Inspect `index.html` at both viewports and review the wipe and mobile comparison in `before-after.mp4`. Use `evidence.json` to verify each finding against the captured value, viewport, or click result. Describe material changes in copy, hierarchy, layout, and behavior. Review the screenshots for differences the configured selectors miss. State measurements that were unavailable and any observed failures. Tie claims about improvement to a criterion from the original task or a separate evaluation.

Deliver the MP4 and the comparison page so the reader can see both the changes and their evidence.

## Compare a CSV export task

Store each static app in its own outputs folder under the evaluation case, at `without_skill/outputs` and `with_skill/outputs`. Keep app assets local to those folders.

Choose the CSV filename, column order, and expected values from the task before grading the generated apps. Copy examples/csv/scenario.json from the Skill Replay checkout, then adapt the browser click selector and expected rows. From that checkout, run:

    npm run compare -- --eval /path/to/eval-case --scenario /path/to/scenario.json --out /path/to/new-output

Review `index.html`, `evidence.json`, and `skill-replay.mp4`. Keep observed outcomes on both sides, including ties and failures. The built-in demo is a hand-authored fixture.
