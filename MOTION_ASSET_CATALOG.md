# Motion assets and skills catalog

## Catalogs and resources

| Collection | Where it comes from | Main use |
| --- | ---: | --- |
| Flair | 738 effects in the vendored catalog; local animated-asset generator | Generate seekable WebGL shader backgrounds, SVG/vector motion and transparent effects, then export a reusable asset package for HyperFrames. Flair supplies the visual layers; HyperFrames still owns the timeline, scene assembly and final render. |
| Opus Motion Library | 617 motions, 97 transitions, 148 styles, 33 recipes | Complete motion scenes, backgrounds, UI and type animation, 3D and transitions; local React/Remotion browser bundle is bridged to the composition timeline. |
| rujilabs/motion-patterns | 311 pattern folders | CSS/SVG/JS examples with use guidance, reduced-motion states, technical metadata and source/credit records. Includes light sweep, lens flare, light leaks, lighting and reflections. |
| jaydickinson/free-gsap-effects | 10 effects, 11 UI components, 8 site templates, a skill guide | GSAP-specific copyable implementations, including image reveal, spotlights, parallax and typewriter; most are built for web interactions rather than video timelines. |
| HyperFrames registry skill | About 450 editable blocks/components | HyperFrames-ready transitions, overlays, titles, charts, camera moves and reusable composition pieces. Search the local/installed registry when it is available; do not send its optional usage beacon for this workspace. |
| HyperFrames animation skill | Rules, scene blueprints, techniques and runtime adapters | Teaches temporal motion design, GSAP seekability, scene transitions and other runtime contracts; it is guidance rather than a separate source asset catalog. |

## Recommended flow

1. Use **Flair** to make original procedural visual layers and export them to `assets/generated/flair/<asset-id>/`.
2. Integrate those layers into a **HyperFrames** scene; HyperFrames owns timing, track order, scene transitions, footage, titles, audio, validation and final rendering.
3. Use **Opus**, the **HyperFrames registry**, Motion Patterns and Free GSAP when an existing motion or implementation recipe is a better fit than generating a new Flair asset.

The Flair generator is a primary asset tool, not a video timeline editor. Its export is an animated asset package with a seek adapter, not a finished video or an independent HyperFrames project.

The combined index is generated locally at `assets/library/motion-assets-index.json` after cloning the catalogs listed in [`assets/library/README.md`](assets/library/README.md). It is ignored by Git. Refresh it with `corepack pnpm run index:motion-assets`; search with `corepack pnpm run search:motion-assets -- "light sheen"`, optionally followed by `--type pattern` or `--json`. The Opus-specific search command remains available for Opus-only queries.

## What is new compared with our skills/catalogs

- **Motion Patterns adds documented recipes and provenance**, particularly for lighting and surfaces. Existing guidance explains glow, clip-path and motion quality, and Opus already has `light-leak-wash`, `star-glint` and `spotlight-dim-focus`; the extra value is the source collection, finer variants, CSS/SVG construction examples, and the physical reflection model behind `light-card-sheen`.
- **Free GSAP Effects adds ready-made GSAP implementations**, but it is mostly a web UI collection. Its image-clip reveal contributes concrete directional masks and caption staging beyond the generic clip-path technique. Its spotlight demo includes useful lighting art direction but its live pointer-following WebGL runtime is not seek-safe.
- **Skills remain the rules of use**: follow the single paused root timeline and deterministic composition contract. The repos are examples and code sources, not permission to bring hover, scroll, timers, RAF/ticker loops or remote CDN loaders into a rendered composition.

## Seekable ports made here

`assets/library/ported-motion-effects/` contains local GSAP-core adaptations for:

1. `light-sweep`: bounded sheen pass; `data-fx-sheen="foil"` gives it a metallic reflection treatment.
2. `lens-flare-row`: finite moving lamp, ghosts, ring and streak.
3. `image-clip-reveal`: four directional masks, image settling and optional caption lines.
4. `spotlight-entrance`: two CSS spot beams sweep in and land over the title; no WebGL or live input.

These mount into the existing paused timeline. All are finite, local, and independent of pointer/scroll state. Existing Opus light leak and star-glint remain the preferred existing motions; they were not duplicated.

## Kept as downloaded reference

The upstream repositories are linked in [`assets/library/README.md`](assets/library/README.md) and can be cloned locally when their original demos are useful for studying details we have not converted: full interactive 3D card reflection, hover/focus and keyboard inputs, scroll-linked choreography, the continuous spotlight haze simulation, interactive UI widgets and complete web templates. For video, translate their trigger into a finite timeline and retain only effects that render deterministically. The port catalog explains why some pieces are reference-only.

## Licensing

- Keep each repository's MIT `LICENSE` with its clone.
- Motion Patterns records `original`, `port`, `recreation`, or `inspired-by` per item. Check the specific `meta.json`, README, and source notice before copying any pattern other than the documented original patterns referenced by our port.
- Motion Patterns' bundled fonts are SIL OFL; none were copied into our ports.
- Free GSAP Effects is MIT. Its examples reference GSAP core and, for the original spotlight, Three.js and remote demo modules; our local ports do not load those remote modules.
- Port provenance is listed in `assets/library/ported-motion-effects/catalog.json` and `THIRD_PARTY_NOTICES.md`.
