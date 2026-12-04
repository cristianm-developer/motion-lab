---
name: anicraft
description: Create, edit and render vector-cartoon assets through AniCraft's agent CLI or MCP, including frame animation, shape morphs and Lottie or video exports.
---

# AniCraft animation assets

Use AniCraft when the requested asset benefits from vector drawing on a frame timeline: illustrated characters, looping motion, frame-by-frame drawing, shape morphs, sprite sheets or editable vector scenes. Codex authors the document through AniCraft commands and reviews rendered frames; the person does not need to draw in the editor.

## Author and inspect through the agent interface

1. Keep the editable `.anicraft` project and outputs in `assets/generated/anicraft/<slug>/` for this HyperFrames lab. Create the output directory before starting MCP. Preserve an existing project and create a new document for a new request.
2. Prefer the AniCraft MCP server when it is available. Start by using `anicraft_commands` to discover the current command IDs and parameter schemas, then `anicraft_document` to inspect the document. Use `anicraft_run` for individual commands and `anicraft_run_script` for a short sequence. For multiple edits, save and inspect the result before continuing.
3. Use `anicraft_render` to inspect the current scene at key frames. Review the beginning, middle, end and important action poses. Check any `left_out` warning in a frame result; simplify or repair the document before delivering an incomplete render.
4. If MCP is unavailable but `anicraft-cli` is installed, use its current `--help` and `commands` output. The CLI supports headless document inspection, command scripts, single-frame rendering and PNG sequences. MCP frame numbers are zero-based; the CLI `--frame` argument is one-based.
5. Export the format that suits the request. The current project documents PNG frames/sequences, GIF, SVG frame, sprite sheets, Lottie, HTML Canvas and WebM/MP4 through a system FFmpeg. Confirm the installed version exposes the needed exporter; check `ffmpeg` before video export and do not install system dependencies without a direct request. Keep editable source and final assets together.

AniCraft is in early alpha; upstream says it is not yet for production animation work. Prefer it for evaluation or for a requested feature such as editable vector frame/shape tweens, and review every export before delivery. Use the command registry and docs that match the installed build instead of assuming every feature or command from the latest README exists locally. If neither MCP nor `anicraft-cli` is available, check the official release/build instructions and available Rust toolchain, then set up only the CLI needed for the requested asset. Source and engine are dual-licensed MIT/Apache-2.0; retain notices for any bundled or imported third-party art.

## Use with HyperFrames

When the asset belongs in a HyperFrames video, read `.agents/skills/hyperframes/SKILL.md` and `.agents/skills/hyperframes/references/runtimes.md`. HyperFrames owns the full film's timeline, scene assembly, validation, review and final render. Import a flattened local video when appropriate; for PNG sequences, SVG or Lottie, verify the exact runtime, alpha behavior and frame-seek determinism before integration. Do not assume an exported animation's internal clock follows HyperFrames seeking. Follow the paused root timeline and deterministic-render contract for surrounding composition code.

For MCP, give AniCraft narrow existing `--automation-read-root` and `--automation-write-root` folders inside the project. The roots are required, and the write root can replace or delete any file within it. Check the selected output path before saving. AniCraft refuses replacement or destructive edits until they carry confirmation; ask the person before confirming those operations.

## References

- [AniCraft README and current feature status](https://github.com/storytold/AniCraft)
- [AniCraft MCP guide](https://github.com/storytold/AniCraft/blob/main/docs/mcp.md)
- [AniCraft roadmap](https://github.com/storytold/AniCraft/blob/main/docs/roadmap.md)
- [HyperFrames runtime formats](../hyperframes/references/runtimes.md)
