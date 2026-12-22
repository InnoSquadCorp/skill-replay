# Browser recording synchronization A/B

This is the second task family after the two workflow-diagram ties. The two Codex arms receive the same HTML layout, media, source timestamps, instructions, and prompt. The only added input is our hyperframes-sync skill. The evaluator renders both resulting compositions with HyperFrames 0.9.98 and saves the model-authored HTML untouched.

The fixture preparation script finds the first export confirmation in each original browser capture and adds an unequal number of still frames before each take. The input metadata records the resulting source cue frames. These inputs are controlled derivatives of actual browser footage.

Score the following six checks from the retained composition and rendered frames:

1. Both original video files are unchanged; the HTML uses both original paths and preserves the requested constant speeds.
2. Output decodes to exactly 180 frames at 1280 × 720, 30 fps.
3. Left confirmation first appears within one frame of frame 57 (1.90 s).
4. Right confirmation first appears within one frame of frame 57.
5. The observed confirmation frames are at most one frame apart.
6. The proof badge is hidden before the target, turns visible at the target, and follows both confirmations within the same one-frame tolerance.

The badge and cue detectors use reserved regions of the supplied layout. A calibrated reference composition is held outside both agent workspaces. Preserve both runs, including renders that fail or tie.
