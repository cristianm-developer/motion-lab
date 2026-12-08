# Remotion Motion Lab

An experimental motion-graphics lab built **primarily for Remotion**. Remotion is the source of truth for scenes, effects, transitions, timing, preview, and final renders.

## Current study

The 16.9-second, 1080×1920, 30 fps study uses one continuous animated background and varied handoffs: horizontal and vertical whip pans, diagonal pushes, zoom snaps, and radial bursts. It adds a moving lens-flare row, transition sparks, and bloom.

The choreography adapts ideas from the local Opus Motion Library transitions `push-blur:whip` and `zoom:snap`, plus the Motion Patterns `lens-flare`. The effects are implemented as deterministic, frame-seekable Remotion code; the composition does not load the other lab's browser bridge. Spark bursts and bloom are original SVG/CSS layers.

## Work in Remotion

From this folder:

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm exec remotion skills add
corepack pnpm dev
```

The skills command installs the official Remotion guidance for AI agents; follow its prompt, then reload the agent if it does not detect the new skills. Remotion Studio opens on the `MotionLab` composition. Validate the TypeScript and render the MP4 with:

```powershell
corepack pnpm check
corepack pnpm render
```

The editable source is in `src/scenes.tsx` and `src/root.tsx`. The rendered output is `renders/motion-lab.mp4`.

When asking an AI to prepare a fresh clone, say: **“Clone this repository, install from the pnpm lockfile, add the official Remotion agent skills, read the repository and Remotion instructions, then open the Remotion preview and confirm the project is ready for video work.”** The repository `AGENTS.md` provides those setup steps and explains which libraries are actual dependencies versus visual probes or optional external tools.

## HyperFrames experiment (optional)

`hyperframes/` is a separate proof of concept from the earlier HyperFrames experiment. It loads the final Remotion MP4 as one media clip so HyperFrames can preview and place that clip on its timeline. It does **not** import the Remotion source or expose the internal transitions as editable HyperFrames elements. Remotion remains the main authoring environment; this folder is not needed for the normal workflow above.

If you want to inspect that experiment, first update its media from the latest Remotion render, then run its own commands:

```powershell
corepack pnpm run sync:hyperframes
cd hyperframes
npm run dev
```

From `hyperframes/`, `npm run check` validates the wrapper and `npm run render` renders it. The sync command is manual so an optional HyperFrames experiment never changes or delays the Remotion render.

## Included techniques

- Spring snap, Flubber SVG morphing, particle pop, vector storm, neon orbit, and Anime.js timeline.
- Matter.js collision sequence precomputed at a fixed timestep for reproducible frame seeking.
- Visual probes for mo.js, KUTE.js, AnimXYZ, React Spring, and Motion.
- External-segment concepts for Motion Canvas, Manim, OpenToonz, Synfig, Rive, Inochi2D, and Lottie.

Toolbox and pipeline panels are visual probes, not adapters around each named package. Anime.js and Matter.js are exercised directly. Animation values derive from `useCurrentFrame()` or seeded calculations; no wall-clock timers or unseeded randomness drive the render.

## Project layout

- `src/` — Remotion source.
- `renders/motion-lab.mp4` — current rendered study.
- `hyperframes/` — optional media-level import experiment.
- `scripts/sync-hyperframes-media.mjs` — manually copies the Remotion render into the optional experiment.

## Create a portable package

Run `./scripts/package-lab.ps1` from this folder. It creates `dist/remotion-motion-lab.zip` with the Remotion source, agent instructions, lockfile, README, final MP4, and optional HyperFrames wrapper. It leaves out `node_modules`, review snapshots, HyperFrames check artifacts, and the duplicate MP4 copy; after extracting, run `corepack pnpm install --frozen-lockfile`, then `corepack pnpm run sync:hyperframes` only if you want to try the optional wrapper.
