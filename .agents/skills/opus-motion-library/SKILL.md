---
name: opus-motion-library
description: Search and use the lab's local motion libraries and deterministic GSAP ports in HTML video compositions.
---

# Opus Motion Library

Use for selecting and placing motions, recipes, visual styles, transitions, CSS patterns, or GSAP effects from the local motion libraries in this HyperFrames HTML project.

## Local source and index

- Vendored upstream source (MIT): `assets/library/opus-motion-library/`; preserve its `LICENSE` and provenance.
- Also locally vendored: `assets/library/motion-patterns/` and `assets/library/free-gsap-effects/`. Keep their repository licenses and source-level credits; some Motion Patterns entries have their own upstream provenance, and its bundled font files carry OFL.
- Seek-safe adaptations: `assets/library/ported-motion-effects/`. Use these where the effect should scrub with the video timeline; do not load the original repositories' cursor, hover, scroll, timer, ticker, or live WebGL loops into a rendered composition.
- Search across all three catalogs: `npm run index:motion-assets`, then `npm run search:motion-assets -- "foil reflection"` or add `--type pattern|effect|component|template|motion|transition|style|recipe|ported-effect` and optionally `--json`.
- Opus browser bridge and its own index: `assets/library/opus-motion-library/hyperframes/`.
- Rebuild the index after changing upstream catalog metadata: `node scripts/index-opus-motion-library.mjs`.
- Search examples: `node scripts/search-opus-motion-library.mjs "neon title" --type motion`, `... "wipe" --type transition`, or add `--json` for structured results. Types: `motion`, `transition`, `style`, `recipe`.
- Check `docs/CHOOSING.md`, each record's `props`, `textProps`, `colorProps`, `roles`, `mood`, `weight`, `formats`, and preview in `gallery/` or `recipes/previews/` before selecting.

## Place a motion in a composition

Load the local `hyperframes/opus-motion.element.js` bundle, then create a timed wrapper with `class="clip"`, `data-start` and `data-duration` in seconds, and `data-opus-motion`. Put `<opus-motion motion="ID" ...>` inside, setting `fps` and `duration` in frames. Add `hyperframes/seek-adapter.js` and call `mountOpusMotionTracks(window.__timelines["composition-id"])` after the element and root timeline exist. The adapter disables autoplay, viewport playback, and looping, then seeks the player from the existing paused GSAP timeline. Keep exactly one registered paused root timeline per composition.

For recipes/layers use `recipe` or `layers`; for a transition spec use the local `spec` JSON attribute added to the vendored element. All referenced images/fonts/assets must resolve locally for deterministic offline renders. Do not rely on `asset-base` URLs or runtime downloads.

## Porting and constraints

This is a full-catalog local browser bridge, not a rewrite of each Remotion component into GSAP. The bundled React/Remotion runtime renders each motion and is driven by frame seeks; this preserves broad catalog coverage including SVG/Three.js visuals. Keep source and generated bridge local. Do not use HyperFrames/HeyGen APIs, hosted renderers, MCP services, tracking, or remote accounts. Never add fetches, time-dependent state, or randomness to composition code.

Before hand-building a named visual, compare against the local HyperFrames animation rules/registry and the combined motion asset index. The skills teach motion craft and the HyperFrames timing contract; the vendored repositories supply specific source patterns and examples. `MOTION_ASSET_CATALOG.md` records overlap, port decisions, and licensing boundaries.

For repository-specific instructions, use `.agents/skills/motion-patterns/SKILL.md` for CSS/SVG patterns and `.agents/skills/free-gsap-effects/SKILL.md` for GSAP effects and web components. Both guide reuse from the local clones and conversion to finite timeline-driven video motion.

Upstream package code is MIT; retain the upstream license and notices. The upstream project depends on Remotion, whose company licensing terms are separate from the MIT library; do not presume this dependency's production license is free for every organization. Check current local license files before distribution. Treat each asset's separate source and license statement as authoritative.
