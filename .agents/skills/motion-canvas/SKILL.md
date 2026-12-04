---
name: motion-canvas
description: Create TypeScript-authored 2D vector motion graphics with Motion Canvas for explainers, diagrams, title treatments, and voice-synchronized scenes. Use when Codex should write and render the animation source.
---

# Motion Canvas

Use Motion Canvas when a scene benefits from code-driven vector drawing and precise choreography. Codex authors the animation in TypeScript; the Motion Canvas editor previews it and runs its documented exporters. It is an animation authoring and rendering tool, not the HyperFrames timeline.

## Create the project

- Keep each Motion Canvas project self-contained under `projects/motion-canvas/<slug>/`. Do not add its packages to the HyperFrames root project.
- Use the official scaffold with TypeScript, for example: `npm init @motion-canvas@latest -- --name example-animation --path projects/motion-canvas/example-animation --language ts`. Then install the generated project's dependencies from that directory.
- Preserve the generated lockfile and scene source so the result can be edited and reproduced.
- Write scenes under `src/scenes/` with `@motion-canvas/2d` and `@motion-canvas/core`. Prefer clear vector shapes, readable typography, restrained motion, and purposeful transitions. Use data and copy supplied by the person; do not invent facts or labels.

## Preview and render

- Start the project with `npm start` from its folder and use the local editor preview to inspect the animation. Scrub and inspect representative frames, including the opening, important transitions, and ending. Make visual corrections in the scene source.
- Use the editor's Video Settings and `RENDER` control to export. The documented default exporter produces image sequences; the optional `@motion-canvas/ffmpeg` exporter produces video. Keep export settings and the output directory with the project.
- The documented render workflow runs through the browser editor. Do not assume a supported headless render command or invent one. When browser automation is available, Codex should operate the local editor and complete the export; do not ask the person to draw or animate it manually.
- Set dimensions and frame rate for the intended destination. For an animation that will be inserted into the existing HyperFrames video, match that video's frame size and frame rate where practical. A transparent scene background does not guarantee that every video codec preserves alpha; inspect the actual exported asset before using it as an overlay.

## Deliver the asset

- For a standalone animation request, deliver the requested Motion Canvas export and retain its editable project under `projects/motion-canvas/<slug>/`.
- When the animation belongs in a HyperFrames video, place the exported media in `assets/generated/motion-canvas/<slug>/` and integrate it as an asset. Keep HyperFrames responsible for the full video's scene timing, transitions, audio, checks, and final render. Follow `.agents/skills/hyperframes/SKILL.md` for any composition edits.
- Prefer an export whose alpha and timing have been inspected. If transparency is required and the selected video exporter does not preserve it, use a verified image-sequence workflow or choose another suitable local format; do not claim transparency without checking.
- Keep fonts, images, audio, and other dependencies local to the project. Use the project's media and audio skills for supplied footage or audio, and do not generate audio as part of this workflow unless the person explicitly approves it.

## References

- [Motion Canvas quickstart](https://motion-canvas.io/docs/quickstart/) — scaffolding and TypeScript scene structure.
- [Rendering guide](https://motion-canvas.io/docs/rendering/) — preview/render settings and output behavior.
- [Official GitHub repository](https://github.com/motion-canvas/motion-canvas) — source and MIT license.
