# Flair asset generator and technical evaluator

Local motion graphics toolchain: Flair creates reusable animated visual assets; HyperFrames owns the global timeline, scene assembly and final render. The asset generator imports the locally built Flair runtime and does not use Flair's hosted editor, account, a CDN or external API.

## Start

Clone the upstream Flair repository and build the local package once (or after updating its source). Follow the setup commands in [`assets/library/README.md`](../../assets/library/README.md), then return to the lab root to start the generator:

```powershell
Push-Location assets/library/flair
corepack pnpm exec tsup
Pop-Location
```

Install the pinned GSAP dependency only if you will run the separate seek-capture harness:

```powershell
Push-Location evals/flair/hyperframes
corepack pnpm install
Pop-Location
```

Then, in another terminal:

```powershell
node .\evals\flair\serve.mjs
```

Open `http://127.0.0.1:4178/evals/flair/`. The primary generator combines a shader background, animated vector, optional transparent overlay, copy, duration, frame rate and dimensions. Scrub or play the preview, then export the animated asset package. It is written to `assets/generated/flair/<asset-id>/` with a manifest, markup/CSS fragment, mount module, local Flair runtime, seek bridge, license and step-by-step integration guide. Mount it as one layer in a HyperFrames scene; then use HyperFrames to compose the timeline and render the video.

The technical evaluator is collapsed below the generator. Open it to compare exact-time behavior, alpha, render cost and local capture; it can export its own JSON report.

Generated projects include `README.md`, `index.html`, `main.js`, `meta.json`, local runtime assets and license notices. HyperFrames seeks drive both Flair renderers from exact seconds; title motion is also seek-derived. The generated directory is a template result that can be edited like any other HyperFrames composition.

## What it measures

- **Shader / aurora:** renders seconds `0, 1.5, 0, 0.5`, fixes `delta=1/30` and `frame=round(t*30)`, reads RGBA via `ShaderFrames.readPixels`, compares hashes for repeated timestamps, and records average/max render plus GPU readback time.
- **Vector / blob-morph:** calls Flair's pure `svgFrameMarkup` at repeated timestamps, rasterizes the self-contained SVG locally to canvas pixels, and compares their hashes.
- **Transition / flare-wipe:** supplies synthetic `from` and `to` canvases with `setLiveSource`, tests progress `0, 0.5, 1`, and checks the transition's sampled frames. Embedded data URI inputs are allowed; HTTP(S) image inputs stop the case.
- **Alpha / bokeh:** selects a Flair effect flagged as transparent and checks that output pixels preserve transparency; also records the background shader's alpha pixel counts and the browser's WebGL renderer string.
- **Costs:** includes synchronous WebGL readback and local SVG rasterization; timings are diagnostic and depend on browser, GPU, power mode and selected resolution.

Repeated-seek equality shows that these selected timestamps can be regenerated from the supplied time/frame inputs. A shader that intentionally uses frame feedback still needs a sequential-render path; this test does not claim random access for all 738 effects.

## HyperFrames integration hook

`hyperframes-bridge.js` binds a generated asset to HyperFrames' `hf-seek` event, which supplies the exact sought time. The asset does not create a root timeline; the scene it is inserted into registers its one existing paused timeline using the normal `window.__timelines` contract. Generated package `flair-asset.js` owns the local Flair renderers and seek binding. An isolated runnable composition is under `hyperframes/` for testing the capture contract:

```js
import { ShaderFrames } from '../../assets/library/flair/dist/index.js';
import { bindFlairToHyperFrames } from './hyperframes-bridge.js';

const effectFrames = new ShaderFrames({ source, values, width: 640, height: 360, alpha: true });
await effectFrames.ready();
bindFlairToHyperFrames({
  durationSeconds: 2,
  renderFrame: (seconds, frameOptions) => effectFrames.render(seconds, frameOptions),
});
window.__timelines = window.__timelines || {};
const root = gsap.timeline({ paused: true }).to({}, { duration: 2 });
window.__timelines['composition-id'] = root;
```

Run `node .\\evals\\flair\\prepare-hyperframes.mjs`, then `corepack pnpm exec hyperframes check .\\evals\\flair\\hyperframes --json --no-cache` and `corepack pnpm exec hyperframes snapshot .\\evals\\flair\\hyperframes --at 0,0.5,1.5 --no-end`. The harness also dispatches `hf-seek` in order `0, 1.5, 0, 0.5`, reads pixels after each draw, and fails setup if the repeated zero-second frame changes. Its visible time label confirms the CLI's exact captured time. The helper copies the built Flair and pinned GSAP files plus their license notices into project-local `assets/` and leaves the main composition untouched. These checks and snapshots use the local HyperFrames CLI only; no usage events, hosted render, or account APIs are part of this test. For actual videos, put `effectFrames.canvas` into the timed scene's DOM and dispose it with the composition lifecycle; keep setup ready before registering the paused timeline and keep the seek callback synchronous and independent of remote loads or wall-clock time.

## Repository and license

The full upstream repository is retained under `assets/library/flair` at the checked-out revision. Flair declares MIT; keep its license and third-party notices with any copied or distributed portion. The evaluator only imports the local build in `assets/library/flair/dist`.

The isolated capture project pins GSAP 3.15.1 and keeps its license notice beside that test-only browser build. The Flair asset generator does not bundle GSAP; HyperFrames supplies the parent scene timeline.
