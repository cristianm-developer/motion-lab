# Motion Lab

A local-first workspace for creating, testing, and assembling motion graphics and short videos. **HyperFrames** owns the timeline, scene composition, preview, checks, and final render. The lab also includes **Flair** for generating reusable visual assets, plus local motion, audio, and agent workflows.

## Get started

See [HOW_TO_INSTALL.md](HOW_TO_INSTALL.md) for prerequisites and setup. Once installed, run these commands from the repository root:

```powershell
corepack pnpm run dev
corepack pnpm run check
corepack pnpm run render
```

`dev` opens the local HyperFrames preview. `check` validates the root composition. `render` exports it to `renders/`.

## What is included

- A root HyperFrames composition and editable scenes in `compositions/`.
- Independent experiments and finished examples under `projects/`.
- The local Flair asset generator in `evals/flair/`.
- Project assets and locally authored motion ports under `assets/`, the installed agent skills under `.agents/skills/`, and Git links for large upstream libraries in [`assets/library/README.md`](assets/library/README.md).
- Scripts, storyboards, audio workflow notes, and motion resource indexes.

The primary composition is `index.html`. `LABORATORIO.md` describes the workspace and its contents in more detail. `MOTION_ASSET_CATALOG.md` indexes reusable motion resources.

## Create reusable Flair assets

Clone and build Flair using the steps in [`assets/library/README.md`](assets/library/README.md). Then, from the repository root, start the local generator:

```powershell
node .\evals\flair\serve.mjs
```

Open the local URL printed by the command (normally `http://127.0.0.1:4178/evals/flair/`). Preview and export a reusable package, then use it in a HyperFrames composition. Flair creates visual assets; HyperFrames handles the video timeline and render.

## Optional audio tools

Local audio editing, transcription, and alignment tools have separate setup steps and additional system requirements. See [AUDIO_WORKFLOW.md](AUDIO_WORKFLOW.md). OpenRouter voice generation also requires a locally configured API key and explicit confirmation before each generation.

## Public repository and asset rights

This repository includes third-party tools, skills, examples, and media. Their original licenses and notices apply to those materials; this repository does not grant additional rights to them. Check the license and attribution requirements of each bundled resource before reusing or redistributing it. No blanket license is provided for the repository contents.

The Flair generator writes new packages to `assets/generated/flair/`; those local outputs are ignored by Git. A project that needs a particular generated package keeps its copy with that project. `.gitignore` also excludes `.env`, imported or generated audio, local model/data caches, dependency folders, cloned upstream catalogs, and rendered video output.
