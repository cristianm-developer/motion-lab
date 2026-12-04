import {Circle, Path, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, waitFor} from '@motion-canvas/core';

const NAVY = '#0B1734';
const GOLD = '#F5BE4B';
const ORBIT_GOLD = '#8B713F';
const IVORY = '#F5EEDC';
const CYAN = '#6FC4D8';
const VERMILION = '#EE654D';
const AMBER = '#F0BD5F';
const STAR_GOLD = '#FFD37B';

// Motion Canvas uses a center-origin stage. These route points are translated
// from DT.ly's 1920x1080 SVG artwork by (-960, -540).
const DTLY_ROUTE =
  'M -1040 25 C -890 25 -840 -55 -695 -52 C -560 -48 -528 72 -396 70 C -270 68 -244 -50 -116 -48 C 18 -46 45 62 178 60 C 310 58 342 -58 473 -60 C 613 -62 654 48 792 46 C 876 45 940 -4 1040 -20';
const DTLY_ARC = 'M -375 -20 C -270 -180 210 -190 410 -15';

// Exact angular bird, wing facets, eye diamond, orbit and spark paths from the
// AniCraft handoff, to make the last frame a clean match-cut into its clip.
const ORBIT =
  'M365 0C365 201.58394 201.58394 365 0 365C-201.58394 365 -365 201.58394 -365 0C-365 -201.58394 -201.58394 -365 0 -365C201.58394 -365 365 -201.58394 365 0Z';
const STAR =
  'M-0.0000006993822 -16L4.9497476 -4.9497476L16 0L4.949748 4.9497476L-0.0000006993822 16L-4.9497476 4.9497476L-16 0.0000024159328L-4.9497466 -4.949748Z';
const DIAMOND = 'M0 -7L7 0L0 7L-7 0L0 -7Z';
const CYAN_WING = 'M-85 -50L60 22L85 50L-3 13L-85 -50Z';
const RED_FACET = 'M-87 17.5L18 -48.5L87 -24.5L43 48.5L-87 17.5Z';
const BIRD =
  'M-278.5 -2.5L-146.5 10.5L-186.5 -127.5L-41.5 -55.5L27.5 -31.5L73.5 -85.5L153.5 -89.5L278.5 -55.5L173.5 -22.5L148.5 14.5L203.5 82.5L93.5 64.5L25.5 127.5L-16.5 41.5L-134.5 52.5L-239.5 32.5L-278.5 -2.5Z';
const FLOWER =
  'M0 -260L100 -195L205 -185L190 -75L260 0L190 75L205 185L100 175L0 260L-100 175L-205 185L-190 75L-260 0L-190 -75L-205 -185L-100 -195L0 -260Z';

const fragments = [
  {data: 'M -490 -100 L -430 -125 L -450 -64 Z', fill: VERMILION},
  {data: 'M -454 -110 L -405 -79 L -451 -66 Z', fill: IVORY},
  {data: 'M -285 -54 L -246 -97 L -239 -42 Z', fill: CYAN},
  {data: 'M -262 -36 L -222 -54 L -243 -10 Z', fill: GOLD},
  {data: 'M -66 -122 L -19 -92 L -71 -74 Z', fill: IVORY},
  {data: 'M -34 -85 L 20 -109 L 2 -56 Z', fill: VERMILION},
  {data: 'M 155 -49 L 204 -92 L 208 -32 Z', fill: GOLD},
  {data: 'M 179 -23 L 229 -39 L 208 8 Z', fill: CYAN},
  {data: 'M 354 -105 L 400 -127 L 387 -73 Z', fill: VERMILION},
  {data: 'M 385 -79 L 437 -92 L 416 -46 Z', fill: IVORY},
  {data: 'M 520 13 L 566 -13 L 557 41 Z', fill: CYAN},
  {data: 'M 548 31 L 598 20 L 570 65 Z', fill: GOLD},
];

export default makeScene2D(function* (view) {
  view.fill(NAVY);

  // A low-contrast center glow gives the paper shapes depth while preserving
  // the flat, ink-on-navy palette of the two neighboring segments.
  view.add(
    <Circle
      size={880}
      fill={'#14264A'}
      opacity={0.28}
    />,
  );

  const route = createRef<Path>();
  const routeArc = createRef<Path>();
  const routeSpark = createRef<Path>();
  const bloom = createRef<Path>();
  const orbit = createRef<Path>();
  const orbitSpark = createRef<Path>();
  const cyanWing = createRef<Path>();
  const redFacet = createRef<Path>();
  const eye = createRef<Path>();

  view.add(
    <Path
      ref={routeArc}
      data={DTLY_ARC}
      stroke={ORBIT_GOLD}
      lineWidth={2}
      opacity={0.32}
    />,
  );
  view.add(
    <Path
      ref={route}
      data={DTLY_ROUTE}
      stroke={GOLD}
      lineWidth={8}
      lineCap={'round'}
      lineJoin={'round'}
    />,
  );

  const fragmentNodes: Path[] = [];
  for (const fragment of fragments) {
    const node = new Path({
      data: fragment.data,
      fill: fragment.fill,
      stroke: null,
      opacity: 0.9,
    });
    fragmentNodes.push(node);
    view.add(node);
  }

  view.add(
    <Path
      ref={routeSpark}
      data={STAR}
      position={[900, -8]}
      fill={STAR_GOLD}
      stroke={IVORY}
      lineWidth={1.5}
      scale={1.35}
    />,
  );

  view.add(
    <Path
      ref={orbit}
      data={ORBIT}
      stroke={ORBIT_GOLD}
      lineWidth={3}
      lineDash={[3, 15]}
      end={0}
      opacity={0.94}
    />,
  );
  view.add(
    <Path
      ref={bloom}
      data={FLOWER}
      fill={IVORY}
      stroke={'#CAD5D8'}
      lineWidth={3}
      scale={0.12}
      opacity={0}
    />,
  );
  view.add(
    <Path
      ref={orbitSpark}
      data={STAR}
      position={[0, -365]}
      fill={STAR_GOLD}
      stroke={IVORY}
      lineWidth={2}
      scale={0.2}
      opacity={0}
    />,
  );

  view.add(
    <Path
      ref={cyanWing}
      data={CYAN_WING}
      position={[-145, -80]}
      fill={CYAN}
      stroke={null}
      scale={0.78}
      opacity={0}
    />,
  );
  view.add(
    <Path
      ref={redFacet}
      data={RED_FACET}
      position={[-103, -10]}
      fill={VERMILION}
      stroke={null}
      scale={0.78}
      opacity={0}
    />,
  );
  view.add(
    <Path
      ref={eye}
      data={DIAMOND}
      position={[113, -64]}
      fill={AMBER}
      stroke={null}
      scale={0.2}
      opacity={0}
    />,
  );

  yield* waitFor(0.12);

  // The bright route contracts from the right edge. Its small star gathers
  // the paper fragments at center, where the orbit-to-flower transition starts.
  yield* all(
    route().end(0.5, 0.6),
    route().opacity(0, 0.6),
    routeSpark().position([0, 0], 0.6),
    routeSpark().scale(0.55, 0.6),
    routeSpark().opacity(0, 0.6),
    routeArc().opacity(0, 0.5),
    ...fragmentNodes.map((node, index) =>
      all(
        node.position([index % 2 === 0 ? -16 : 16, (index % 3 - 1) * 10], 0.6),
        node.scale(0.08, 0.6),
        node.opacity(0, 0.52),
      ),
    ),
  );

  yield* waitFor(0.08);

  // One complete 8-petal bloom resolves into the dashed golden orbit.
  yield* all(
    bloom().scale(1, 0.52),
    bloom().opacity(1, 0.34),
    bloom().rotation(0, 0.52),
    orbit().end(1, 0.52),
    orbitSpark().scale(1, 0.25),
    orbitSpark().opacity(1, 0.25),
  );

  // Morph that same paper silhouette into AniCraft's exact right-facing bird.
  yield* all(
    bloom().data(BIRD, 0.46),
    bloom().position([-44, -2], 0.46),
    cyanWing().opacity(1, 0.27),
    cyanWing().scale(1, 0.27),
    redFacet().opacity(1, 0.27),
    redFacet().scale(1, 0.27),
    eye().opacity(1, 0.27),
    eye().scale(1, 0.27),
  );

  // A small settling beat leaves the final held pose aligned with the next clip.
  yield* all(
    bloom().scale(1.015, 0.12),
    orbitSpark().scale(1.13, 0.14),
  );
  yield* all(
    bloom().scale(1, 0.16),
    orbitSpark().scale(1, 0.16),
  );
  // Motion Canvas exports the final frame inclusively; subtract one frame
  // interval so the H.264 file is exactly 72 frames / 2.4 seconds at 30 fps.
  yield* waitFor(0.3066666667);
});
