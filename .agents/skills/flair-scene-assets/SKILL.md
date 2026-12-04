---
name: flair-scene-assets
description: Generate original seekable visual assets with the local Flair motion generator, then integrate them into HyperFrames scenes for timeline assembly and final video rendering.
---

# Flair scene assets

Use Flair as a first-class **asset generator** in the lab's motion graphics flow:

**Flair → animated visual assets → HyperFrames timeline and scene assembly → final video**

Flair creates shader backgrounds, animated SVG/vector layers, transparent visual effects and styled copy. HyperFrames remains responsible for scene composition, timeline timing, transitions between video scenes, other footage/media, audio, validation and final rendering. Do not describe the generator's output as a finished video or a standalone editing project.

## Generate an asset package

1. Read `evals/flair/README.md` and start the local utility with `node evals/flair/serve.mjs`; use `http://127.0.0.1:4178/evals/flair/`.
2. Select a shader background, vector layer and optional transparent effect; set duration, aspect ratio, frame rate, title/subtitle and accent. Preview, play and scrub at multiple times before export.
3. Export the package. It is written under `assets/generated/flair/<asset-id>/` and contains `manifest.json`, a HyperFrames markup/CSS fragment, a mount module, the local Flair runtime, a seek bridge, license and integration guide.
4. Integrate the fragment as one timed visual layer in a HyperFrames scene. Set its `data-start` and `data-duration` for the video timeline. Import and await `mountFlairAsset(element)` before registering the scene's existing paused root timeline. The package listens to `hf-seek`; it must not create a second root timeline.
5. Continue editing and assembling the video in HyperFrames. Run the local project check and review snapshots before rendering.

## Keep the roles and runtime local

- Keep HyperFrames in charge of global timing, other scenes, transitions, footage, voice/music, check and render. Add other visual or media tools in that stage when the video needs them.
- The mount module is seek-driven: render the requested local seconds/frame, never a wall-clock loop. Keep local pixels/raster capture synchronous after WebGL draw so a seek is ready for the renderer.
- Use only the package's local Flair runtime and preserve its MIT license. Do not add Flair hosted services, CDNs, HyperFrames account/usage/telemetry/hosted-render APIs, or remote assets to this workflow.
- Prefer Flair for an original procedural visual layer. For an existing named motion, compare local Opus, the HyperFrames registry and the motion asset index rather than recreating it automatically.
- For seek determinism, alpha, GPU cost or local capture questions, switch to `flair-evaluation`; do not turn every asset-generation request into a catalog audit.
