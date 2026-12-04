---
name: motion-patterns
description: Search and adapt the locally vendored rujilabs/motion-patterns collection of CSS, SVG, and JavaScript motion patterns for video compositions.
---

# Motion Patterns

Use this skill when a composition needs a surface treatment, light effect, transition, object animation, or a documented CSS/SVG pattern from the local `assets/library/motion-patterns` repository.

## Search the local collection

- Search the combined local catalog: `npm run search:motion-assets -- "lens flare" --type pattern` (add `--json` for structured results).
- Refresh the catalog after adding or updating repositories: `npm run index:motion-assets`.
- Browse the full pattern files at `assets/library/motion-patterns/patterns/<slug>/`. Read its `meta.json`, `README.md`, and the referenced CSS/JS/SVG before using it. The README gives markup, variables, variants, reduced-motion behavior, and do/don't guidance.
- The repository currently has 311 pattern folders. The combined index also includes Opus, Free GSAP Effects, and locally ported seekable effects.

## Use a pattern in a video

Treat the upstream pattern as a design/source reference, then adapt it to our composition contract in `AGENTS.md`: timed visuals belong inside `.clip` elements with `data-start` and `data-duration`; animate them from the composition's single paused root timeline. Make output a deterministic function of timeline time.

- Convert `hover`, `focus`, pointer, keyboard, and scroll triggers into explicit finite timeline beats. Do not carry `play.js`, observers, input listeners, timers, or infinite CSS animation into a rendered composition.
- Prefer CSS/SVG when the pattern is simple and each frame remains reproducible. For timeline-driven effects use GSAP core already in this project; avoid adding dependencies.
- Keep page content visible outside the video's animated interval and preserve semantic text. For reusable visual clips, keep the wrapper, children, and IDs editable in HTML.
- Check whether the matching Opus effect or a port already exists before making another version. Search with no `--type` to compare the entire combined index.

## Provenance and licenses

Keep the upstream clone's `LICENSE` and its `meta.json` source notes. Follow the pattern's `relation` field:

- `original`: repository-authored pattern; retain repository attribution when porting.
- `port`: inspect the named source and its license; retain that source's notice with any copied code.
- `recreation` or `inspired-by`: write a fresh implementation rather than copying source code, and preserve the source link/credit in project notes.

The repository code is MIT, but some entries carry third-party credits/licenses. Its bundled fonts are OFL; do not copy a font unless its included license is kept with it. See `MOTION_ASSET_CATALOG.md` for collection overlap and port decisions.

## Useful local references

- Seek-safe adaptations: `assets/library/ported-motion-effects/` and its `catalog.json`.
- Overall comparison: `MOTION_ASSET_CATALOG.md`.
- Other local source examples: load `.agents/skills/free-gsap-effects/SKILL.md` for GSAP site components, or `.agents/skills/opus-motion-library/SKILL.md` for the Opus catalog and frame-seek bridge.
