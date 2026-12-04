---
name: dtly
description: Create and edit After Effects-style motion graphics with DT.ly through Codex's MCP or CLI, review frames, and export assets for a standalone clip or HyperFrames composition.
---

# DT.ly motion graphics

Use this skill when the person asks for an editable, layer-based motion graphic that Codex can author directly: kinetic type, logo reveals, infographics, app promos, transitions, SVG-based art, or compositions with keyframes, masks, and effects.

DT.ly stores compositions as JSON and renders locally through its package, Skia Canvas, and FFmpeg. It exposes MCP editing and frame-inspection tools, a CLI fallback, and a local browser Studio. The project is still evolving; check the installed version's help and README for current commands, keep its JSON editable, and inspect renders before delivery. MIT license; retain licenses for imported assets.

## Work through Codex

1. Inspect the requested project and its files before editing. Reuse an existing DT.ly JSON project when available; do not replace user work with a starter. Keep this tool's source project and output under `assets/generated/dtly/<slug>/` in the HyperFrames lab, or use the user's requested location.
2. Prefer the DT.ly MCP tools when connected. Otherwise use its documented CLI through `npx @dnyantra/dtly` (Node.js 20+). If the package is unavailable, use the CLI on demand instead of adding a global installation. Check FFmpeg availability before video rendering; do not install system dependencies without the person's request.
3. Build the requested composition from structured editable layers. Use SVG import for supplied vector artwork when helpful; use local media files and preserve source attribution. Match requested canvas size, frame rate, duration, language, and visual style. Preserve exact supplied copy and factual values.
4. Review the output at representative timestamps with `dtly still` or `dtly sheet`; correct clipping, text wrapping, timing, overlaps, contrast, and frame-to-frame jumps. The Studio preview can help inspect motion and retime the composition. Avoid relying only on a successful render command.
5. Render the requested deliverable with `dtly render`. Keep the editable JSON, source assets, and final output together. If the person requested only a reusable asset or preview, do not silently expand it into a full video.

Useful CLI forms (check `npx @dnyantra/dtly --help` if a flag differs in the installed version):

```text
npx @dnyantra/dtly init <project.json> --starter kinetic --title "..."
npx @dnyantra/dtly import-svg <project.json> <art.svg>
npx @dnyantra/dtly still <project.json> <seconds> <frame.png>
npx @dnyantra/dtly sheet <project.json> <review.png> <t1,t2,...>
npx @dnyantra/dtly render <project.json> <output.mp4>
npx @dnyantra/dtly studio <project.json>
npx @dnyantra/dtly mcp
```

## Use with HyperFrames

When the asset belongs in the current HyperFrames film, load `.agents/skills/hyperframes/SKILL.md` and keep HyperFrames in charge of the final timeline, scene assembly, validation, review, audio, and final video render.

- Import a rendered MP4 as local media when a flattened clip is acceptable. Keep the JSON source project alongside it so the graphic can still be edited.
- For a vector or Lottie runtime path, read `.agents/skills/hyperframes/references/runtimes.md` first and verify that the exact player can be seeked deterministically by HyperFrames. Do not assume DT.ly's Studio playback or an animated SVG's internal clock will follow HyperFrames frame seeking.
- Place local deliverables under `assets/generated/dtly/<slug>/`; use relative `assets/...` references when composing them into a film.
- Do not add remote image, font, map-tile, model, or video URLs to the rendered composition. Source local, licensed files instead.
- Follow the HyperFrames paused-root-timeline and deterministic-render contract for any surrounding scene code. Do not put a second autonomous timeline or perpetual animation loop into a composition.

DT.ly Studio listens on localhost and protects its API with a per-session token. Keep it bound to localhost, do not expose the token in output or logs, and close the Studio process when the requested review is done.

## References

- [DT.ly repository and current README](https://github.com/dnyantra/dtly)
- [HyperFrames skill](../hyperframes/SKILL.md)
- [HyperFrames runtime formats](../hyperframes/references/runtimes.md)
