---
name: mografy
description: Create, inspect, and export agent-authored Canvas motion graphics with Mografy; use for standalone animated assets or shots intended for a HyperFrames film.
---

# Mografy

Use Mografy when the request calls for an editable, code-authored Canvas animation, vector scene, kinetic title, diagram, product loop, or short motion asset. Codex writes the scene; the user does not need to draw or keyframe it manually.

Mografy is a separate TypeScript/Canvas renderer and project timeline. Its current v0.1 release is pre-1.0, so check the installed CLI and project skill for current capabilities and verify every export. It can export MP4, WebM, MOV, Lottie, and SVGA. In this lab, HyperFrames remains the composition and delivery renderer for a larger HyperFrames film.

## Workflow

1. Find an existing Mografy workspace by locating `mografy.workspace.json`. Reuse it when possible. If none exists and the user has asked for an asset, create a dedicated project-local workspace under `projects/mografy-workspace` with `npx mografy@latest init <path>`; do not install globally or place Mografy's `node_modules` at the HyperFrames project root.
2. Read the workspace's own `AGENTS.md`, `style.md`, project scene, `mografy.json`, and saved timeline edits before changing an existing film. Consult the Mografy scene-authoring reference shipped with the workspace when available; otherwise consult the current official docs for exact helper names and project conventions. Do not replace user-authored timeline edits with scene-code changes.
3. Create or adapt the TypeScript scene from the user's brief. Prefer built-in components, templates, extras, and reference films before implementing low-level drawing. Preserve the requested subject, text, brand, framing, duration, and visual style.
4. Keep each frame deterministic: draw from absolute `time` and resolved parameters; do not depend on wall-clock time, retained frame state, unseeded randomness, network fetches, or a continuously running animation loop. Use Mografy's runtime helpers and follow its current scene-authoring reference.
5. Inspect the result yourself. Run `npx mografy check <project> --motion`, fix unintended warnings and temporal jumps, then `npx mografy review <project>` and inspect the generated review frames/transition sheets. Use the Mografy preview/editor when it helps visual review; Codex performs the edits.
6. Export only the formats needed for the request with `npx mografy export <project> --format <mp4|webm|mov|lottie|svga>`. Keep the editable Mografy source project. Place deliverable exports used by this lab in `assets/generated/mografy/<slug>/` and retain applicable license/provenance files.

Mografy requires Node.js 22.12 or later. Check setup with `npx mografy setup --check`; video export may download FFmpeg into the local workspace on first use.

## Using an export in HyperFrames

When the asset belongs in a HyperFrames film, read `.agents/skills/hyperframes/SKILL.md` before editing the composition. Treat the Mografy export as an asset input; do not let its independent timeline take control of the HyperFrames root timeline.

- Prefer a local video export when it should play as a bounded clip. Verify its codec, transparency needs, duration, and alpha behavior before integration.
- Use Lottie only after verifying that the local HyperFrames runtime can load and seek the specific export deterministically. If not, use a video or another supported local representation.
- Follow HyperFrames' asset path, timed-clip, root-timeline, audio, check, snapshot, and render rules for the final film.

Keep Mografy projects and outputs local. If a task calls for music or generated audio, follow this lab's audio skills and explicit-confirmation rules rather than enabling Mografy's optional music helper automatically.

## References

- Mografy project and CLI/MCP guide: https://github.com/mografy/mografy
- HyperFrames composition contract: `.agents/skills/hyperframes/SKILL.md`

