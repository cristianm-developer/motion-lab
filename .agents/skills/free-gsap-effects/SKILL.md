---
name: free-gsap-effects
description: Search and adapt the local MIT Free GSAP Effects repository's animations and UI components into this project's seekable video timeline.
---

# Free GSAP Effects

Use this skill when a composition can benefit from one of the locally vendored GSAP effects, UI components, or templates in `assets/library/free-gsap-effects`.

## Search the local collection

- Search effects: `npm run search:motion-assets -- "image reveal" --type effect`.
- Search UI components: `npm run search:motion-assets -- "toggle" --type component`.
- Search templates: `npm run search:motion-assets -- "observatory" --type template`.
- Add `--json` for structured results. Rebuild the combined index with `npm run index:motion-assets` after source changes.
- The source repository is `assets/library/free-gsap-effects/`. For a selected folder, read `README.md`, `START-HERE-AI.md` when present, `index.html`, and the referenced CSS/JS/assets. The README separates the reusable effect contract from demo-page styling.

## Adapt for a HyperFrames composition

This repository primarily demonstrates web interactions. Reuse the visual technique and the relevant GSAP choreography, not the whole website or its runtime assumptions.

- Keep the composition's existing single paused root timeline and put every timed visual inside a `.clip` with `data-start` and `data-duration` in seconds.
- Replace `ScrollTrigger`/scroll progress with explicit beat positions on that root timeline. Replace hover, pointer, click, keyboard, or form state with authored time-based motion when the effect should appear in the video.
- Remove event listeners, observers, `requestAnimationFrame` loops, autoplay, unbounded repeats, and remote CDN/import-map scripts. Do not add `fetch`, `Date.now()`, or unseeded randomness.
- Use the project's already installed GSAP core; only retain plugins already available and needed by the effect. For clip-path and opacity motion, animate children rather than a `.clip` lifecycle property.
- Preserve useful SVG markup, responsive sizing, contrast, keyboard/ARIA behavior when the component remains interactive, and reduced-motion/fallback handling for any web output. For a non-interactive video layer, use a static initial/final presentation and finite timeline states.
- Templates are website examples, not ready-made scenes: extract a needed component or motion rather than transplanting a full page, fonts, routing, and remote resources.

## License and provenance

The repository is MIT-licensed. Keep `assets/library/free-gsap-effects/LICENSE` and preserve notices in copied or modified source. Review every referenced asset and font separately; do not substitute the demo's remotely loaded CDN scripts in a local composition. Attribution and local port status are tracked in `assets/library/ported-motion-effects/catalog.json` and `MOTION_ASSET_CATALOG.md`.

## Related local skills

- `.agents/skills/hyperframes-animation` for the animation rules, transitions, GSAP adapter, and seek-safe motion craft.
- `.agents/skills/motion-patterns/SKILL.md` for the CSS/SVG/JS pattern catalog and per-entry provenance rules.
- `.agents/skills/opus-motion-library/SKILL.md` for Opus motions, recipes, styles, and its local browser bridge.
- `assets/library/ported-motion-effects/README.md` for the four effects already adapted to this project's timeline.
