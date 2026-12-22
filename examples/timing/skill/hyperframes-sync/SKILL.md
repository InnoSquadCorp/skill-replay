---
name: hyperframes-sync
description: Align a visible event across differently trimmed or retimed local recordings in an editable HyperFrames video. Use for synchronized comparison clips and timecoded proof overlays.
---

HyperFrames timing has two clocks. The clip's data-start is its placement in the composition. The video element's data-media-start is the seek offset inside the recording. Set data-playback-rate for the requested constant speed. The duration attribute is time on the composition clock.

To place an observed source cue at a target output time, compute the source trim as:

    mediaStart = sourceCueTime - (outputCueTime - clipStart) * playbackRate

Confirm mediaStart is at least zero and the source has enough frames to cover the timed clip. Keep several digits of precision when deriving seconds from a frame number. Give each video its own trim and speed. Using the same trim on both clips only aligns clips that already share the same relative cue.

For HyperFrames, place the source trim and speed on the timed video element as data-media-start and data-playback-rate. Use the proof element's data-start as its absolute placement and data-duration as the remaining length in the composition. Use the declared clip timing for media and badges so direct seeks have the same result as linear play. A declarative composition without an animation timeline can use data-no-timeline on its root.

Check visible frames immediately before and after the target and compare the first frame on which each cue appears. Report the measured mismatch if either cue or the proof badge is early or late.
