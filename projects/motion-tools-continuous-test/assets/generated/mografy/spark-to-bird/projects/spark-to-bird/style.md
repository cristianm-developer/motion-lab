# Spark to Bird — S01

## Idea

A single golden spark travels continuously across the midnight-blue field; its wake unfolds into a folded-paper bird whose beak meets the spark. The spark remains the handoff point into the next segment.

## Design tokens

- Canvas: 1920 × 1080, 16:9, 30 fps, 2.4 seconds.
- Background: midnight navy `#10182C`, softly lifted to blue `#1C2947` around the path.
- Paper: warm ivory `#F2E7D0`, pale fold `#FFF0CC`, shaded fold `#CFC4B0`.
- Secondary paper: cyan `#56B6C1`, light cyan `#96D8D5`, tiny vermilion tail accent `#EC6655`.
- Light: golden amber `#F8BD57` with a warm-white core.
- No text, cards, panels, UI, music, or black frame.

## Motion

The spark moves from approximately `(108, 778)` to `(1808, 322)` on a shallow upward-right arc, accelerating by about 13% while keeping nonzero speed at both edges for clip matching. The visible tail extends in from the left at the opening and the path continues toward the right edge at the close. A small folded silhouette is already attached to the leading spark at time zero; its two paper wings open over the first 0.75 seconds, then the recognizable bird keeps gliding. The spark stays at the bird's beak. No pause or settled hold.

## Rendering contract

One full-frame Canvas scene and one shot (`S01`); the TypeScript source is the editable artwork. All motion is a deterministic function of absolute time. Use the same spark position, heading, gold hue and navy field at adjacent clip boundaries.
