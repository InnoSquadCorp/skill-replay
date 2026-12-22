# Workflow diagram A/B protocol

The input files, instructions, prompt, model, reasoning effort and workspace permissions are identical within a pair. One side also has workflow-diagram, including its reusable CSS resource. Case A is the discovery workflow. Case B uses a different input with the same task, skill and browser checks. The comparison reports both outcomes and keeps the generated app sources.

The outside browser checks, fixed before generation:

1. All source step and transition labels have one visible, exact match at desktop width.
2. Readability at 1180 px. Labels are at least 14 rendered CSS px. Check coverage, horizontal overflow, clipping against ancestor containers, and crossings of distinct label boxes.
3. The same readability check at 390 px.
4. The same readability check at 320 px.
5. Approve selects the exact set of path nodes and lists their names in the source order. Check button state and visible output.
6. Decline checks the other route using the same rules.
7. Clicking the decision step exposes its exact evidence.
8. Using Enter on the selected outcome's last step exposes its distinct evidence.

A comparison requires a browser observation on both sides. Compilation or self-reported claims alone do not count. A video may use the discovery or follow-up task that makes an observed difference easiest to see. Link the checks and results from both tasks. One or two runs do not estimate performance across all agents or diagrams.
