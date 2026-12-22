# Compare a published design skill

This local experiment builds two Skill Replay launch pages from the [same task](task.txt), [copy](copy.md), and original benchmark media. Hallmark's published written skill is the only added input. The browser test and recording are kept separate from generation. The [protocol](protocol.md) defines the checks.

Given the populated evaluation directory, render a replay with:

    node examples/design/replay.mjs out/design-ab

Open out/design-ab/replay/index.html to switch between desktop and mobile screenshots or inspect either unchanged generated page. The same directory contains the synchronized video, browser observations, and upstream revision and prompt hashes. Pass a fresh output directory as a second argument to repeat the capture.

An evaluation can contain two or three named variants. For a three-way comparison, set provenance.json's variants to entries with an id, label, and workspace key. Each corresponding workspace directory has an outputs folder. Place the identical original input and task files beside the workspaces, and run the same replay command with that evaluation directory.
