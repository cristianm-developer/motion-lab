---
name: flair-evaluation
description: Verify whether locally vendored Flair shader, vector, or transition effects are deterministic, transparent, local-media safe, and capturable by HyperFrames.
---

# Flair evaluation

Use this skill when compatibility or performance of a Flair effect needs verification. For creating and exporting new visual assets, use `flair-scene-assets`.

## Local assets and restrictions

- Flair's full source is in `assets/library/flair`; retain its MIT license and third-party notices.
- The test utility and isolated HyperFrames harness are in `evals/flair`. They use local package files and the local HyperFrames CLI. Do not add Flair hosted editor/API, HyperFrames hosted render/API, CDN imports, or account calls to this workflow.
- Read `evals/flair/README.md` before running the evaluator. The `hyperframes/` seek harness is separate from generated asset packages under `assets/generated/flair/`.
- Keep the generated copies under `evals/flair/hyperframes/assets/` local and ignored; rebuild them with `prepare-hyperframes.mjs` after updating Flair.

## Evaluate before recommending

1. Run the browser utility with `node evals/flair/serve.mjs`; compare at least one shader, one vector, one transition, and one transparent overlay. Export the JSON when the measurements need to be retained.
2. Interpret repeated-time hashes alongside render order, fixed `delta`, frame number, alpha pixels, local sampler inputs, output dimensions, and GPU/readback timings. Feedback shaders may still need sequential rendering.
3. For claims about HyperFrames compatibility, run `powershell -ExecutionPolicy Bypass -File .\evals\flair\run-hyperframes.ps1`. It runs the full local check and captures exact timestamps in Chrome. Review the PNGs under `evals/flair/hyperframes/.hyperframes/artifacts/snapshots/`.
4. Report the tested Flair version, selected effect IDs, resolution, renderer, and what was actually verified. The default four effect cases are samples of the catalog, not proof that all effects are seekable.

## Use in a composition

- Before editing video HTML, read the `hyperframes` skill and its runtime reference for canvas seek events.
- Import Flair from a project-local copy; do not use React/Svelte/editor packages just to render a frame.
- Connect `ShaderFrames.render(time, {delta, frame})` or pure `svgFrameMarkup` output to `hf-seek`. Complete shader setup and local image decoding before registering the composition timeline. No wall-clock loops, random values, or network image dependencies in the seek callback.
- Use the isolated harness first when browser GPU output, alpha, or local image samplers have not been proven in this lab.
