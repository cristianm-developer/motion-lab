# Ported motion effects

These local effects adapt useful patterns from the two vendored MIT repositories to our HTML/GSAP video contract. They use GSAP core already provided by the composition and are driven by the composition's paused root timeline. They do not use ScrollTrigger, mouse/touch input, page-scroll state, timers, network requests, or an animation loop.

## Effects

| ID | What it does | Upstream reference |
| --- | --- | --- |
| `light-sweep` | One directional sheen pass across a button, title plate, logo, or product card. `data-fx-sheen="foil"` changes the band to a metallic reflection. | `motion-patterns/patterns/light-sweep` and `light-card-sheen` |
| `lens-flare-row` | A lamp, ghosts, ring, and streak travel as a finite flare across the frame. Disc `data-fx-flare-k` selects placement along the line through the frame center. | `motion-patterns/patterns/lens-flare` |
| `image-clip-reveal` | Opens an image mask from any edge, settles its scale, then reveals optional caption lines. | `free-gsap-effects/image-clip-reveal` |
| `spotlight-entrance` | CSS beams sweep from the wings and land over a title. This is a video-safe entrance adaptation; it omits the source demo's pointer-following WebGL haze. | `free-gsap-effects/spotlight-background` |

## Use

Load `effects.css` and `effects.js` locally from the scene. Give each effect wrapper a stable `id`, `class="clip"`, `data-start`, and `data-duration` in seconds. Call `mountMotionEffects(window.__timelines["<composition-id>"], sceneRoot)` after creating the composition's single paused root timeline. `data-effect-duration` optionally shortens the effect inside its clip; it cannot exceed `data-duration`.

```html
<div id="shine" class="clip" data-start="1" data-duration="1.2" data-motion-effect="light-sweep">
  <h2>One product. A clearer day.</h2>
  <span data-fx-sheen aria-hidden="true"><span data-fx-sheen-band></span></span>
</div>

<figure id="reveal" class="clip" data-start="2.4" data-duration="1.4"
  data-motion-effect="image-clip-reveal" data-reveal-direction="right">
  <div data-fx-reveal><img data-fx-reveal-image src="assets/product.jpg" alt="Product on a desk"></div>
  <figcaption data-fx-reveal-caption><span data-fx-reveal-copy>Built for the next step</span></figcaption>
</figure>
```

Each clip needs its own content and timing. For a flare, add `[data-fx-flare-disc]` inside `[data-fx-lens-flare]`; `data-fx-flare-disc` values `source`, `ring`, and `streak` define the special discs. Other discs are soft ghosts and accept `data-fx-flare-k` for distance from frame center and `data-fx-flare-opacity` for peak opacity.

```html
<div id="flare" class="clip" data-start="4" data-duration="1.6" data-motion-effect="lens-flare-row">
  <div data-fx-lens-flare aria-hidden="true">
    <span data-fx-flare-disc="source" data-fx-flare-k="1"></span>
    <span data-fx-flare-disc="ring" data-fx-flare-k="-0.8"></span>
    <span data-fx-flare-disc data-fx-flare-k="-0.4"></span>
    <span data-fx-flare-disc="streak" data-fx-flare-k="1"></span>
  </div>
</div>
```

For the spotlight entrance, the layer holds one warm key beam and an optional coloured gel beam:

```html
<div id="lights" class="clip" data-start="5.8" data-duration="2" data-motion-effect="spotlight-entrance">
  <div data-fx-spotlight aria-hidden="true">
    <i data-fx-spotlight-beam="key"></i>
    <i data-fx-spotlight-beam="gel"></i>
  </div>
</div>
```

The flare measures the clip once before playback to position its discs. Keep the clip box laid out at composition setup; do not resize it during the timeline. All motions end within their finite clip duration. Effects are decorative; keep real text in accessible HTML and do not put high-contrast light sweeps across body copy.

## What stays as reference

The full original repositories remain under `assets/library/`. Their scroll, hover, focus, keyboard, cursor, pointer spring, input, and WebGL-loop demos are valuable for learning and web UI work, but require redesign before they can be driven by video time. Existing Opus entries already cover light leak, star glint, and a dim-to-spotlight beat, so those are indexed as covered instead of duplicated here.

See `catalog.json` and `THIRD_PARTY_NOTICES.md` for provenance and coverage decisions.
