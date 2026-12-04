# Motion tools test: Una idea en movimiento

## Goal

Create one polished, continuous 12-second motion graphic that exercises Mografy, Excalimate, DT.ly, Motion Canvas, and AniCraft. The storyboard is a visual reference for its motif and palette; the final piece is moving artwork, not a sequence of storyboard panels or presentation slides.

## Shared visual direction

- 1920x1080, 30 fps, 12 seconds total.
- Midnight navy field, warm paper ivory, vermilion, soft cyan, and golden amber.
- Refined cut-paper shapes with crisp vector lines and restrained glow.
- One glowing golden spark and its continuous trail carry the viewer through the whole piece.
- No panel grid, slide layout, scene title cards, static holds, or black gaps. Use moving line reveals, camera motion, kinetic type, shape morphs, and match-action transitions.
- The title “UNA IDEA EN MOVIMIENTO” may appear kinetically at the start and travel with the animation; do not stop to present it as a card.

## Tool contributions

Each tool creates one editable, 2.4-second segment in its own directory under `assets/generated/<tool>/`. Use a shared navy background and carry the same spark/trail through the opening and closing frames so the segments can be joined without a presentation-like cut. Inspect rendered frames and report actual format, duration, dimensions, alpha behavior, and any seek limitation.

1. **Mografy — spark to bird:** the spark accelerates, draws a folded-paper bird, and sweeps its trail across the frame.
2. **Excalimate — bird to route:** the moving bird follows a hand-drawn route through three glowing nodes; the camera tracks the path and ends with it continuing off frame.
3. **DT.ly — route to rhythm:** the route becomes the kinetic word “RITMO”; its letters slide, split, and become moving shapes while the golden trail stays in motion.
4. **Motion Canvas — rhythm to bloom:** shapes align into an elegant geometric orbit and flower through precise vector choreography and a gentle camera push.
5. **AniCraft — bird to flower:** a short vector shape morph takes the bird into the blooming flower; the orbit closes as a moving light loop. This contribution is experimental because AniCraft is early alpha.

## Handoff

Keep each editable source project with its export. Do not edit the existing root `index.html`. After the five outputs are reviewed, assemble the continuous clip in a new test composition or use the available local video pipeline. Prefer verified alpha layers; if a tool cannot produce alpha, use its observed export and create a motion-matched transition. Never claim transparency or deterministic seeking until checked.
