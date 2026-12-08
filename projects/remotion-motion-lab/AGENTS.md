# Agent setup for Remotion Motion Lab

## Primary workflow

- This is a **Remotion-first** video lab. Use `src/root.tsx` and `src/scenes.tsx` as the editable source. The `hyperframes/` folder is an optional media-level experiment, not the default editor or render path.
- Before changing Remotion composition code, read the official `remotion-best-practices` agent skill if it is installed. Load the narrower Remotion skill that matches the task when useful.
- Keep rendering deterministic: derive animation from `useCurrentFrame()` or a seeded, precomputed simulation; do not drive renders with wall-clock time, unseeded randomness, timers, or live network data.

## Prepare a fresh clone

From this directory:

1. Install the exact dependency graph from the lockfile: `corepack pnpm install --frozen-lockfile`.
2. Install the official Remotion agent skills into this project: `corepack pnpm exec remotion skills add`. Follow its prompt, then read the installed `remotion-best-practices` skill before authoring. These agent instructions are separate from npm dependencies.
3. Verify setup with `corepack pnpm check` and start the authoring preview with `corepack pnpm dev`.
4. Render with `corepack pnpm render`; output goes to `renders/motion-lab.mp4`.

The official skill source is [remotion-dev/skills](https://github.com/remotion-dev/skills). If this agent environment cannot register project skills, continue using the repository instructions and tell the person that the skill step needs that environment's supported installer.

## Dependencies and additional tools

- `package.json` and `pnpm-lock.yaml` already declare the JavaScript/React animation packages used by this lab. Install them through pnpm; do not replace pinned Remotion packages or add duplicate package managers.
- The toolbox panels are visual probes. They do not mean every named tool is wired as an adapter. Read the README and inspect actual imports before claiming an integration.
- Motion Canvas, Manim, OpenToonz, Synfig, and Inochi2D are external authoring/rendering tools, not packages installed by this lockfile. Install one only when the requested video needs it; preserve Remotion as the composition and render source of truth unless the person asks to change workflows.
- Opus and Motion Patterns references mentioned in the README are not vendored in this repository. Do not assume another workspace's catalogs exist in a fresh clone. The current Remotion code remains self-contained.

## Optional HyperFrames experiment

`hyperframes/` wraps the final Remotion MP4 as a single media clip. It can edit that clip's timing and placement, but it cannot edit the Remotion elements or transitions. To try it, render first, run `corepack pnpm run sync:hyperframes` from the project root, then use the HyperFrames project. Do not make it the default workflow.
