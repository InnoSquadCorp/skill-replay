---
name: workflow-diagram
description: Turn branching AI workflow data into a responsive, interactive HTML diagram with legible labels, reproducible branch highlighting and step-level source evidence.
---

Use the source as the single data model. Render both possible paths even when the reader is tracing one. Derive the exact active nodes and the ordered trace from the chosen route. Keep a separate selection for the step whose evidence is open. A branch choice should not silently remove the other route from the diagram. Use native buttons to preserve click and Enter behavior.

On a wide screen, separate the common sequence, decision, and outcomes so the reader sees where the flow branches. At narrow widths, reflow the wide diagram into a vertical flow of step cards. Use a wrapping list of named connections where arrows cannot carry their labels. Include the source and destination in each item so that relationships survive the change in layout. Keep labels in HTML text, at actual readable size. If using SVG for connector strokes, keep the text outside a scaled SVG viewBox.

Use the optional [layout stylesheet](assets/workflow.css) as a starting point. Copy it into the output and use the role classes that match your structure. The CSS wraps long labels and stacks outcome panes. Use meaningful status text, including the exact result or evidence, in addition to active colors.

Before finalizing, inspect the common path and both outcomes. Confirm that the displayed evidence for each step comes from the corresponding source record, not a generated rationale. When the task specifies DOM hooks or minimum font sizes, use them on the elements that actually carry the visible text.
