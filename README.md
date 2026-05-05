# Tektite Video Combiner 2.0

Standalone ComfyUI custom node variant with a new class name so it can be installed next to older versions without conflicts.

## Node Name
- `Tektite Video Combiner 2.0`

## Key Features
- Dynamic `clip1..clipN` inputs (autogrow)
- Accepts videos and image sequences
- Preserves input slot order (`clip1`, `clip2`, ...)
- Wait/poll logic with timeout and stable polls
- Optional `audio` input for final mux
- Optional lazy `start_signal` gate to prevent early execution

## Outputs
- `video` (VIDEO)
- `path` (STRING)

## Install
1. Copy this folder into `ComfyUI/custom_nodes/`
2. Restart ComfyUI
3. Add node: `Tektite Video Combiner 2.0`

## Notes
- This package intentionally uses a different backend class (`TektiteVideoCombiner2`) and frontend extension id (`tektite.video.combiner.v2.autogrow`).
