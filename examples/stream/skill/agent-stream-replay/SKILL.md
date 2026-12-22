---
name: agent-stream-replay
description: Decode recorded UTF-8 Server-Sent Events incrementally for AI response replays, including split characters and line endings, persistent IDs, empty events, and EOF.
---

Use the tested local decoder in assets/decoder.mjs when the requested contract matches its API. Copy it into the project so the replay remains portable. It consumes Uint8Array chunks through createDecoder({ onEvent, onRetry }). Each event contains type, data and lastEventId. onRetry receives the original digit string for a valid retry field.

A CR completes a line immediately. Remember to swallow exactly one following LF even if it arrives in another chunk. A single streaming TextDecoder preserves split code points and the initial BOM rule. Keep event type and accumulated data per block while preserving the ID across blocks. An empty data line still counts as data. EOF discards an incomplete block.
