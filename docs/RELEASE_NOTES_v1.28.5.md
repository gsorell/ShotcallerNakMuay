# Release Notes — v1.28.5

**Date:** 2026-11-30
**versionCode:** 125
**Type:** Patch, Android only. The highlight reel's sound is back in step with its picture.

---

## Reel sound in step with the picture (`ReelExport.java`)

On Android the reel's sound ran behind the picture: 53 ms at the start of
an 18-clip reel, 93 ms by its end. Enough to see on bag hits and callouts.
Measured by matching the reel back to its source recording, sound against
sound and picture against picture; the picture was cut exactly where asked.

Two causes, both in the sound:

- **Encoder priming.** The AAC encoder puts 2048 frames (42.7 ms at 48 kHz)
  before the first real sample, and the framework muxer writes no edit list
  to skip them. The whole reel played that much late.
- **Clips' sound running long.** Media3 lays each clip's sound end to end by
  however much it produces, and the decoder gave 10-20 ms more than the clip.
  The lag grew by a few ms with every clip.

`GainFade` (the per-clip gain and fade) now hands on exactly the clip's
length, trimmed or filled with silence, and the first clip drops 2048 frames
from its start to cancel the priming.

Test: re-exported the 2026-11-30 session on the Pixel 9 from the same source
and clips. Every clip within −6..+15 ms, no drift; the sound track now ends
21 ms (one AAC frame) after the picture instead of 106 ms.

iOS is unaffected: the iPhone makes no reel (full session only, since 1.27.0).

## Store "What's new"

Play: Highlight reels now keep the sound in step with the picture. Before,
the sound lagged slightly behind, more so toward the end of the reel.
