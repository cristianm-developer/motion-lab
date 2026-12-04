import {
  transformMatrix
} from "./chunk-ZHUNDWPB.js";
import {
  didYouMean,
  resolveParams,
  sentence
} from "./chunk-27K5MRB7.js";
import {
  isSvgEase,
  svgMotionIssues
} from "./chunk-EG3ZNDJX.js";
import {
  pathBounds
} from "./chunk-KSOQVLHT.js";

// src/motion/library.ts
var ENTRANCE_EASE = [1 / 3, 1, 2 / 3, 1];
var EXIT_EASE = [0.42, 0, 1, 1];
var MOVE_EASE = [0.65, 0, 0.35, 1];
var BACK_EASE = [0.34, 1.56, 0.64, 1];
var PrimitiveError = class extends Error {
};
var fmt = (n) => String(Math.round(n * 1e3) / 1e3);
var scaleAbout = ([cx, cy], s) => `translate(${fmt(cx)} ${fmt(cy)}) scale(${fmt(s)}) translate(${fmt(-cx)} ${fmt(-cy)})`;
var rotateAbout = ([cx, cy], a) => `rotate(${fmt(a)} ${fmt(cx)} ${fmt(cy)})`;
var translate = (x, y) => `translate(${fmt(x)} ${fmt(y)})`;
var DIRECTIONS = ["up", "down", "left", "right"];
var STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
var OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };
var param = (p) => p;
var direction = (fallback, description) => param({ name: "direction", type: "enum", label: "Direction", default: fallback, options: DIRECTIONS, description });
var distance = (fallback) => param({ name: "distance", type: "float", label: "Distance", default: fallback, min: 0, max: 2e3, step: 1, unit: "viewBox units" });
var count = (fallback, max = 20) => param({ name: "count", type: "int", label: "Count", default: fallback, min: 1, max, step: 1 });
var SHAPES = "a shape (path, line, polyline, polygon, rect, circle, ellipse)";
var ANY = "any drawn element (a shape, text, image, group or use)";
function restValue(attrs, name, fallback) {
  const v = attrs[name]?.trim();
  if (v === void 0 || v === "") return fallback;
  const placeholder = /^\{\{\s*([A-Za-z_]\w*)\s*(?::[^}]*)?\}\}$/.exec(v);
  if (placeholder) return `{{${placeholder[1]}}}`;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function wipeRect(dir, reveal, [px, py]) {
  if (!reveal) {
    const shown = wipeRect(OPPOSITE[dir], true, [px, py]);
    return Object.fromEntries(Object.entries(shown).map(([k, v]) => [k, typeof v === "number" ? v : [v[1], v[0]]]));
  }
  const [w, h] = [1 + 2 * px, 1 + 2 * py];
  switch (dir) {
    case "right":
      return { x: -px, y: -py, width: [0, w], height: h };
    case "left":
      return { x: [1 + px, -px], y: -py, width: [0, w], height: h };
    case "down":
      return { x: -px, y: -py, width: w, height: [0, h] };
    case "up":
      return { x: -px, y: [1 + py, -py], width: w, height: [0, h] };
  }
}
function clipParts(attrs) {
  const fixed = {};
  const changing = {};
  const r = (n) => Math.round(n * 1e4) / 1e4;
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === "number") fixed[k] = r(v);
    else {
      fixed[k] = r(v[0]);
      changing[k] = [r(v[0]), r(v[1])];
    }
  }
  return { fixed, changing };
}
function clipReveal(ctx, name, shape, attrs) {
  const { fixed, changing } = clipParts(attrs);
  ctx.wrap(name);
  const clip = ctx.clip(shape, fixed);
  ctx.add({ id: clip, ...ctx.timing(), attrs: changing });
}
function drawOn(ctx, on) {
  if (!["path", "line", "polyline", "polygon", "rect", "circle", "ellipse"].includes(ctx.tagName))
    throw new PrimitiveError(
      `${on ? "entrance.draw" : "exit.undraw"} draws a stroke, so it needs ${SHAPES}; "${ctx.id}" is a <${ctx.tagName}>. Apply it to each shape inside, or use ${on ? "entrance.fade or entrance.wipe" : "exit.fade or exit.wipe"} on the whole element.`
    );
  const rest = restValue(ctx.attrs, "fill-opacity", 1);
  if (on) {
    ctx.add({ id: ctx.id, ...ctx.timing(0, 0.75), draw: true });
    if (ctx.values.fill) ctx.add({ id: ctx.id, ...ctx.timing(0.6, 1, ENTRANCE_EASE), attrs: { "fill-opacity": [0, rest] } });
  } else {
    if (ctx.values.fill) ctx.add({ id: ctx.id, ...ctx.timing(0, 0.4, EXIT_EASE), attrs: { "fill-opacity": [rest, 0] } });
    ctx.add({ id: ctx.id, ...ctx.timing(), draw: [1, 0] });
  }
}
function restColour(ctx, name) {
  const style = new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(ctx.attrs.style ?? "")?.[1];
  const v = (style ?? ctx.attrs[name])?.trim();
  const placeholder = v && /^\{\{\s*([A-Za-z_]\w*)\s*(?::[^}]*)?\}\}$/.exec(v);
  if (placeholder) return `{{${placeholder[1]}}}`;
  if (v && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) return v;
  throw new PrimitiveError(
    `emphasis.color-pulse tints the element's own ${name}, so "${ctx.id}" needs a ${name} written #rrggbb (or a {{colour}} control)${v ? `; it has ${JSON.stringify(v)}` : `, and it has none (a group's children keep their own colours: apply it to each shape)`}. Set its ${name} to a hex colour with effect.setMotion first.`
  );
}
function seedOf(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) % 2147483647 || 1;
}
var PRIMITIVE_LIST = [
  // ── Entrances ─────────────────────────────────────────────────────
  {
    descriptor: { id: "entrance.fade", name: "Fade in", kind: "entrance", description: "Fades the element in from nothing.", appliesTo: ANY, params: [], ms: 600, ease: ENTRANCE_EASE, needsBox: false },
    expand(ctx) {
      const w = ctx.wrap("fade");
      ctx.add({ id: w, ...ctx.timing(), attrs: { opacity: [0, 1] } });
    }
  },
  {
    descriptor: {
      id: "entrance.pop",
      name: "Pop in",
      kind: "entrance",
      description: "Scales up from `from` past full size and settles (a back ease), fading in over the first 40%.",
      appliesTo: ANY,
      params: [{ name: "from", type: "float", label: "Starting scale", default: 0.5, min: 0, max: 1, step: 0.05, unit: "\xD7" }],
      ms: 600,
      ease: BACK_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("pop");
      ctx.add({ id: w, ...ctx.timing(0, 0.4, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, ctx.values.from), scaleAbout(c, 1)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.slap",
      name: "Slap on",
      kind: "entrance",
      description: "Slaps down like a sticker: starts `from` times its size and turned `turn` degrees, comes down past full size with a counter-twist over the first 48%, bounces up a touch and settles straight, fading in over the first 25%.",
      appliesTo: ANY,
      params: [
        { name: "from", type: "float", label: "Starting scale", default: 2.2, min: 1, max: 4, step: 0.1, unit: "\xD7" },
        { name: "turn", type: "float", label: "Starting turn", default: 14, min: -45, max: 45, step: 1, unit: "\xB0" }
      ],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("slap");
      const turn = ctx.values.turn;
      const keys = [
        [0, ctx.values.from, turn],
        [0.48, 0.9, -turn * 0.4],
        [0.65, 1.06, -turn * 0.15],
        [1, 1, 0]
      ];
      const pose = (s, a) => `${rotateAbout(c, a)} ${scaleAbout(c, s)}`;
      ctx.add({ id: w, ...ctx.timing(0, 0.25, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      keys.slice(1).forEach(([at, s, a], i) => {
        const [was, ws, wa] = keys[i];
        ctx.add({ id: w, ...ctx.timing(was, at, i === 0 ? EXIT_EASE : MOVE_EASE), attrs: { transform: [pose(ws, wa), pose(s, a)] } });
      });
    }
  },
  {
    descriptor: {
      id: "entrance.grow",
      name: "Grow in",
      kind: "entrance",
      description: "Grows from nothing at its centre to full size, fading in over the first 30%.",
      appliesTo: ANY,
      params: [],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("grow");
      ctx.add({ id: w, ...ctx.timing(0, 0.3, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, 0), scaleAbout(c, 1)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.slide",
      name: "Slide in",
      kind: "entrance",
      description: "Slides into place travelling `direction` (from `distance` the other way), fading in as it goes.",
      appliesTo: ANY,
      params: [direction("up", "The way it travels: up comes from below."), distance(40)],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [dx, dy] = STEP[ctx.values.direction];
      const d = ctx.values.distance;
      const w = ctx.wrap("slide");
      ctx.add({ id: w, ...ctx.timing(0, 1, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [translate(-dx * d, -dy * d), translate(0, 0)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.wipe",
      name: "Wipe in",
      kind: "entrance",
      description: "Reveals the element behind an edge travelling `direction` (a clip path over its box).",
      appliesTo: `${ANY} with a width and a height (not a lone straight line)`,
      params: [direction("right", "The way the edge travels: right reveals from the left.")],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      clipReveal(ctx, "wipe", "rect", wipeRect(ctx.values.direction, true, ctx.padding()));
    }
  },
  {
    descriptor: {
      id: "entrance.iris",
      name: "Iris in",
      kind: "entrance",
      description: "Reveals the element from its centre outwards, through a circle (an ellipse on a box that is not square) or a box.",
      appliesTo: `${ANY} with a width and a height`,
      params: [{ name: "shape", type: "enum", label: "Shape", default: "circle", options: ["circle", "box"] }],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [px, py] = ctx.padding();
      if (ctx.values.shape === "circle") clipReveal(ctx, "iris", "circle", { cx: 0.5, cy: 0.5, r: [0, Math.hypot(0.5 + px, 0.5 + py)] });
      else clipReveal(ctx, "iris", "rect", { x: [0.5, -px], y: [0.5, -py], width: [0, 1 + 2 * px], height: [0, 1 + 2 * py] });
    }
  },
  {
    descriptor: {
      id: "entrance.split",
      name: "Split in",
      kind: "entrance",
      description: "Reveals the element from a line through its middle outwards: horizontal opens up and down from a horizontal line, vertical opens left and right.",
      appliesTo: `${ANY} with a width and a height`,
      params: [{ name: "orientation", type: "enum", label: "Orientation", default: "horizontal", options: ["horizontal", "vertical"] }],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [px, py] = ctx.padding();
      if (ctx.values.orientation === "horizontal") clipReveal(ctx, "split", "rect", { x: -px, y: [0.5, -py], width: 1 + 2 * px, height: [0, 1 + 2 * py] });
      else clipReveal(ctx, "split", "rect", { x: [0.5, -px], y: -py, width: [0, 1 + 2 * px], height: 1 + 2 * py });
    }
  },
  {
    descriptor: {
      id: "entrance.zoom",
      name: "Zoom in",
      kind: "entrance",
      description: "Settles from `from` times its size (larger by default, as if the camera pulls back onto it) to full size round its centre, fading in over the first half.",
      appliesTo: ANY,
      params: [{ name: "from", type: "float", label: "Starting scale", default: 1.6, min: 0, max: 8, step: 0.1, unit: "\xD7" }],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("zoom");
      ctx.add({ id: w, ...ctx.timing(0, 0.5, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, ctx.values.from), scaleAbout(c, 1)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.rise",
      name: "Rise in",
      kind: "entrance",
      description: "Rises a short way into place, overshooting a touch and settling (a back ease), fading in over the first half.",
      appliesTo: ANY,
      params: [distance(20)],
      ms: 600,
      ease: BACK_EASE,
      needsBox: false
    },
    expand(ctx) {
      const w = ctx.wrap("rise");
      ctx.add({ id: w, ...ctx.timing(0, 0.5, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [translate(0, ctx.values.distance), translate(0, 0)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.draw",
      name: "Draw in",
      kind: "entrance",
      description: "Draws the outline on along its length over the first 75%, then (with `fill`) fades the fill in over the last 40%, easing out.",
      appliesTo: `${SHAPES} with a stroke`,
      params: [{ name: "fill", type: "bool", label: "Fade the fill in", default: true }],
      ms: 600,
      ease: MOVE_EASE,
      needsBox: false
    },
    expand(ctx) {
      drawOn(ctx, true);
    }
  },
  // ── Exits ─────────────────────────────────────────────────────────
  {
    descriptor: { id: "exit.fade", name: "Fade out", kind: "exit", description: "Fades the element out to nothing.", appliesTo: ANY, params: [], ms: 450, ease: EXIT_EASE, needsBox: false },
    expand(ctx) {
      const w = ctx.wrap("fade-out");
      ctx.add({ id: w, ...ctx.timing(), attrs: { opacity: [1, 0] } });
    }
  },
  {
    descriptor: {
      id: "exit.shrink",
      name: "Shrink out",
      kind: "exit",
      description: "Shrinks to nothing at its centre, fading out over the last 40% (ease in).",
      appliesTo: ANY,
      params: [],
      ms: 450,
      ease: EXIT_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("shrink");
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, 1), scaleAbout(c, 0)] } });
      ctx.add({ id: w, ...ctx.timing(0.6, 1, EXIT_EASE), attrs: { opacity: [1, 0] } });
    }
  },
  {
    descriptor: {
      id: "exit.slide",
      name: "Slide out",
      kind: "exit",
      description: "Slides `distance` away travelling `direction`, fading out as it goes: slide in reversed.",
      appliesTo: ANY,
      params: [direction("down", "The way it travels."), distance(40)],
      ms: 450,
      ease: EXIT_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [dx, dy] = STEP[ctx.values.direction];
      const d = ctx.values.distance;
      const w = ctx.wrap("slide-out");
      ctx.add({ id: w, ...ctx.timing(), attrs: { opacity: [1, 0] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [translate(0, 0), translate(dx * d, dy * d)] } });
    }
  },
  {
    descriptor: {
      id: "exit.wipe",
      name: "Wipe out",
      kind: "exit",
      description: "Hides the element behind an edge travelling `direction` (right hides from the left): wipe in reversed in time.",
      appliesTo: `${ANY} with a width and a height`,
      params: [direction("right", "The way the edge travels.")],
      ms: 450,
      ease: EXIT_EASE,
      needsBox: false
    },
    expand(ctx) {
      clipReveal(ctx, "wipe-out", "rect", wipeRect(ctx.values.direction, false, ctx.padding()));
    }
  },
  {
    descriptor: {
      id: "exit.undraw",
      name: "Undraw out",
      kind: "exit",
      description: "Fades the fill out over the first 40% (with `fill`, ease in), and takes the outline back along its length: draw in reversed.",
      appliesTo: `${SHAPES} with a stroke`,
      params: [{ name: "fill", type: "bool", label: "Fade the fill out", default: true }],
      ms: 450,
      ease: MOVE_EASE,
      needsBox: false
    },
    expand(ctx) {
      drawOn(ctx, false);
    }
  },
  // ── Emphasis ──────────────────────────────────────────────────────
  {
    descriptor: {
      id: "emphasis.pulse",
      name: "Pulse",
      kind: "emphasis",
      description: "Swells by `amount` and back round its centre, `count` times (scale \xD7 (1 + amount \xB7 sin\xB2(\u03C0 \xB7 count \xB7 t))).",
      appliesTo: ANY,
      params: [{ name: "amount", type: "float", label: "Amount", default: 0.15, min: 0, max: 2, step: 0.01, unit: "\xD7", description: "Extra scale at the peak." }, count(1)],
      ms: 600,
      ease: "linear",
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("pulse");
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "pulse", count: ctx.values.count }, attrs: { transform: [scaleAbout(c, 1), scaleAbout(c, 1 + ctx.values.amount)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.shake",
      name: "Shake",
      kind: "emphasis",
      description: "Shakes side to side (or up and down) by `amount`, `count` times, settling as it goes (amount \xB7 sin(2\u03C0 \xB7 count \xB7 t) \xB7 (1 \u2212 t)).",
      appliesTo: ANY,
      params: [
        { name: "amount", type: "float", label: "Amount", default: 8, min: 0, max: 500, step: 1, unit: "viewBox units" },
        count(3, 40),
        { name: "axis", type: "enum", label: "Axis", default: "horizontal", options: ["horizontal", "vertical"] }
      ],
      ms: 500,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const a = ctx.values.amount;
      const w = ctx.wrap("shake");
      const to = ctx.values.axis === "vertical" ? translate(0, a) : translate(a, 0);
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "oscillate", count: ctx.values.count, decay: 1 }, attrs: { transform: [translate(0, 0), to] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.teeter",
      name: "Teeter",
      kind: "emphasis",
      description: "Rocks round its centre by `angle` either way, `count` times, settling as it goes (a decaying sine).",
      appliesTo: ANY,
      params: [{ name: "angle", type: "float", label: "Angle", default: 8, min: 0, max: 180, step: 1, unit: "degrees" }, count(3, 40)],
      ms: 600,
      ease: "linear",
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("teeter");
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "oscillate", count: ctx.values.count, decay: 1 }, attrs: { transform: [rotateAbout(c, 0), rotateAbout(c, ctx.values.angle)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.wave",
      name: "Wave",
      kind: "emphasis",
      description: "Bobs up and down by `amount`, `count` times, smoothly and without settling, like something floating on a swell.",
      appliesTo: ANY,
      params: [{ name: "amount", type: "float", label: "Amount", default: 6, min: 0, max: 500, step: 1, unit: "viewBox units" }, count(2, 40)],
      ms: 1e3,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const w = ctx.wrap("wave");
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "oscillate", count: ctx.values.count }, attrs: { transform: [translate(0, 0), translate(0, -ctx.values.amount)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.color-pulse",
      name: "Colour pulse",
      kind: "emphasis",
      description: "Tints the element's fill (or stroke) toward `color` and back, `count` times.",
      appliesTo: "an element with its own fill (or stroke) written #rrggbb or as a {{colour}} control",
      params: [
        { name: "color", type: "color", label: "Colour", default: "#f59e0b" },
        { name: "attribute", type: "enum", label: "Paints", default: "fill", options: ["fill", "stroke"] },
        count(1)
      ],
      ms: 600,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const name = ctx.values.attribute;
      ctx.add({ id: ctx.id, ...ctx.timing(), behavior: { type: "pulse", count: ctx.values.count }, attrs: { [name]: [restColour(ctx, name), ctx.values.color] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.spin",
      name: "Spin",
      kind: "emphasis",
      description: "Turns round its centre by `angle` (a whole turn by default, so it ends as it began).",
      appliesTo: ANY,
      params: [{ name: "angle", type: "float", label: "Angle", default: 360, min: -3600, max: 3600, step: 15, unit: "degrees", description: "Positive turns clockwise." }],
      ms: 700,
      ease: MOVE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("spin");
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [rotateAbout(c, 0), rotateAbout(c, ctx.values.angle)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.wiggle",
      name: "Wiggle",
      kind: "emphasis",
      description: "Wanders round its place by up to about `amount` (and turns by up to about `rotate`), as smooth seeded noise at `frequency` Hz with `octaves` layers of detail, easing out of and back to rest. The same seed always wanders the same way.",
      appliesTo: ANY,
      params: [
        { name: "amount", type: "float", label: "Amount", default: 6, min: 0, max: 500, step: 1, unit: "viewBox units" },
        { name: "frequency", type: "float", label: "Frequency", default: 3, min: 0.1, max: 30, step: 0.1, unit: "Hz" },
        { name: "octaves", type: "int", label: "Octaves", default: 2, min: 1, max: 8, step: 1, description: "Layers of finer detail." },
        { name: "rotate", type: "float", label: "Turn", default: 0, min: 0, max: 180, step: 1, unit: "degrees", description: "How far it also turns round its centre (needs its box)." },
        { name: "seed", type: "int", label: "Seed", default: 0, min: 0, max: 2147483647, step: 1, description: "0 picks one from the element's id, so each element wanders its own way." }
      ],
      ms: 1500,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const a = ctx.values.amount;
      const r = ctx.values.rotate;
      const c = r > 0 ? ctx.centre() : void 0;
      const w = ctx.wrap("wiggle");
      const seed = ctx.values.seed || seedOf(ctx.id);
      const from = c ? `${translate(0, 0)} ${rotateAbout(c, 0)}` : translate(0, 0);
      const to = c ? `${translate(a, a)} ${rotateAbout(c, r)}` : translate(a, a);
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "wriggle", frequency: ctx.values.frequency, octaves: ctx.values.octaves, seed }, attrs: { transform: [from, to] } });
    }
  },
  // ── Path ──────────────────────────────────────────────────────────
  {
    descriptor: {
      id: "path.follow",
      name: "Follow a path",
      kind: "path",
      description: "Moves the element's centre along a path in the picture (by id) from `from` to `to` of its length, turning with it when `orient` is on (draw it pointing right). It sits at the path's `from` point until it starts.",
      appliesTo: `${ANY}; \`path\` is the id of a path, line, polyline or polygon in the same units as the element's parent`,
      params: [
        { name: "path", type: "text", label: "Path id", default: "", description: "The id of the path to follow." },
        { name: "orient", type: "bool", label: "Turn with the path", default: false },
        { name: "from", type: "float", label: "From", default: 0, min: 0, max: 1, step: 0.01, unit: "fraction" },
        { name: "to", type: "float", label: "To", default: 1, min: 0, max: 1, step: 0.01, unit: "fraction" }
      ],
      ms: 1400,
      ease: MOVE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const path = ctx.values.path.trim();
      if (!path) throw new PrimitiveError('path.follow needs `path`: the id of a path, line, polyline or polygon in the picture to follow (params: {path: "route"}).');
      if (path === ctx.id) throw new PrimitiveError(`"${ctx.id}" cannot follow itself; give the id of another path.`);
      const el = ctx.element(path);
      if (!el) throw new PrimitiveError(`There is no element "${path}" to follow; give the id of a path, line, polyline or polygon in the picture.`);
      if (!["path", "line", "polyline", "polygon"].includes(el.tagName)) throw new PrimitiveError(`path.follow follows a path, line, polyline or polygon; "${path}" is a <${el.tagName}>.`);
      if (ctx.sameUnits(path) === false)
        throw new PrimitiveError(`"${path}" and "${ctx.id}" sit in groups with different transforms, so the element would follow it in the wrong place; put the path beside the element (in the same group) and try again.`);
      const c = ctx.centre();
      const w = ctx.wrap("follow");
      ctx.wrap("follow-centre", { transform: translate(-c[0], -c[1]) });
      ctx.add({ id: w, ...ctx.timing(), along: path, at: [ctx.values.from, ctx.values.to], ...ctx.values.orient ? { orient: true } : {} });
    }
  },
  {
    descriptor: {
      id: "path.text",
      name: "Text along a path",
      kind: "path",
      description: "Sets a <text>'s words along a path in the picture (by id) and moves them from `from` to `to` of its length, where the text's anchor sits (its middle with text-anchor=\"middle\"); with `from` equal to `to` the words just sit on the path. `lift` raises them off it.",
      appliesTo: "a <text> with words in it; `path` is the id of a <path> in the picture",
      params: [
        { name: "path", type: "text", label: "Path id", default: "", description: "The id of the path the words follow." },
        { name: "from", type: "float", label: "From", default: 0, min: 0, max: 1, step: 0.01, unit: "fraction" },
        { name: "to", type: "float", label: "To", default: 0.5, min: 0, max: 1, step: 0.01, unit: "fraction" },
        { name: "lift", type: "float", label: "Lift", default: 0, min: -100, max: 100, step: 1, unit: "viewBox units", description: "How far above the path the words sit (below when negative)." }
      ],
      ms: 1600,
      ease: MOVE_EASE,
      needsBox: false
    },
    expand(ctx) {
      if (ctx.tagName !== "text") throw new PrimitiveError(`path.text sets a <text>'s words along a path; "${ctx.id}" is a <${ctx.tagName}>. Apply it to a <text>, or use path.follow to move a shape along the path.`);
      const path = ctx.values.path.trim();
      if (!path) throw new PrimitiveError('path.text needs `path`: the id of a <path> in the picture for the words to follow (params: {path: "curve"}).');
      const el = ctx.element(path);
      if (!el) throw new PrimitiveError(`There is no element "${path}" for the words to follow; give the id of a <path> in the picture.`);
      if (el.tagName !== "path") throw new PrimitiveError(`path.text follows a <path> (browsers set text along paths only); "${path}" is a <${el.tagName}>.`);
      const pct = (v) => `${+(v * 100).toFixed(2)}%`;
      const from = pct(ctx.values.from);
      const along = ctx.wrapContent("along", "textPath", { href: `#${path}`, startOffset: from });
      ctx.wrapContent("on-path", "tspan", { x: "0", y: "0", dy: String(-ctx.values.lift) });
      ctx.add({ id: along, ...ctx.timing(), attrs: { startOffset: [from, pct(ctx.values.to)] } });
    }
  }
];
var PRIMITIVES = PRIMITIVE_LIST.map((p) => p.descriptor);
var BY_ID = new Map(PRIMITIVE_LIST.map((p) => [p.descriptor.id, p]));
var primitiveById = (id) => BY_ID.get(id);
function getPrimitive(id) {
  return BY_ID.get(id)?.descriptor;
}
function listPrimitives(kind) {
  return PRIMITIVES.filter((p) => !kind || p.kind === kind);
}

// src/motion/markup.ts
var TOKEN = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<[!?][^>]*>|<\/\s*([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[^\s=/>"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)\s*(\/?)>/g;
var ATTR = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
var ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
var decode = (s) => s.replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ENTITIES[e]);
var escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function scanMarkup(svg) {
  const top = { tag: "", attrs: {}, start: 0, openEnd: 0, closeStart: svg.length, end: svg.length, children: [] };
  const stack = [top];
  const byId = /* @__PURE__ */ new Map();
  for (const m of svg.matchAll(TOKEN)) {
    const [whole, close, open, attrs = "", selfClosing] = m;
    if (close) {
      const tag = close.toLowerCase();
      let i = stack.length - 1;
      while (i > 0 && stack[i].tag.toLowerCase() !== tag) i--;
      if (i === 0) continue;
      for (let j = stack.length - 1; j >= i; j--) {
        stack[j].closeStart = m.index;
        stack[j].end = m.index + whole.length;
      }
      stack.length = i;
    } else if (open) {
      const el = { tag: open, attrs: {}, start: m.index, openEnd: m.index + whole.length, closeStart: m.index + whole.length, end: m.index + whole.length, parent: stack[stack.length - 1], children: [] };
      for (const a of attrs.matchAll(ATTR)) el.attrs[a[1]] = decode(a[2] ?? a[3] ?? a[4] ?? "");
      el.parent.children.push(el);
      if (el.attrs.id !== void 0 && !byId.has(el.attrs.id)) byId.set(el.attrs.id, el);
      if (!selfClosing) stack.push(el);
    }
  }
  const root = top.children[0];
  if (root) root.parent = void 0;
  return { root, byId };
}
function ancestorsOf(el) {
  const out = [];
  for (let p = el.parent; p; p = p.parent) out.push(p);
  return out;
}
function tagged(svg, tag) {
  const { root } = scanMarkup(svg);
  const find = (el) => {
    if (el.attrs["data-flair-tag"] === tag) return el;
    for (const c of el.children) {
      const hit = find(c);
      if (hit) return hit;
    }
    return void 0;
  };
  return root && find(root);
}
var UNWRAPPED = /* @__PURE__ */ new Set(["g", "textpath", "tspan"]);
function removeTagged(svg, tag) {
  let removed = 0;
  for (let el = tagged(svg, tag); el; el = tagged(svg, tag)) {
    removed++;
    const tagName = el.tag.toLowerCase();
    svg = UNWRAPPED.has(tagName) ? svg.slice(0, el.start) + svg.slice(el.openEnd, el.closeStart) + svg.slice(el.end) : svg.slice(0, el.start) + svg.slice(el.end);
  }
  return { svg, removed };
}
function markupIds(svg) {
  return new Set([...svg.matchAll(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => decode(m[1] ?? m[2] ?? "")));
}

// src/motion/geometry.ts
var IDENTITY = [1, 0, 0, 1, 0, 0];
function multiply(m, n) {
  const [a, b, c, d, e, f] = m;
  return [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f];
}
function invert([a, b, c, d, e, f]) {
  const det = a * d - b * c;
  if (!det || !Number.isFinite(det)) return void 0;
  return [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
}
function transformBox(box, m) {
  const [x, y, w, h] = box;
  const pts = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h]
  ].map(([px, py]) => [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
}
function union(boxes) {
  if (!boxes.length) return void 0;
  const x = Math.min(...boxes.map((b) => b[0]));
  const y = Math.min(...boxes.map((b) => b[1]));
  return [x, y, Math.max(...boxes.map((b) => b[0] + b[2])) - x, Math.max(...boxes.map((b) => b[1] + b[3])) - y];
}
var UNDRAWN = /* @__PURE__ */ new Set(["defs", "clippath", "mask", "symbol", "marker", "pattern", "lineargradient", "radialgradient", "filter", "title", "desc", "metadata", "style", "script"]);
function isUndrawn(el) {
  return [el, ...ancestorsOf(el)].some((e) => UNDRAWN.has(e.tag.toLowerCase()));
}
function ownTransform(el) {
  const t = el.attrs.transform;
  if (!t || !t.trim()) return IDENTITY;
  if (/\{\{/.test(t)) return void 0;
  const m = transformMatrix(t);
  return m.every(Number.isFinite) ? m : void 0;
}
function parentMatrix(el) {
  let m = IDENTITY;
  for (const a of ancestorsOf(el)) {
    if (!a.parent) break;
    if (a.tag.toLowerCase() === "svg") {
      if (a.attrs.viewBox) return void 0;
      const [x, y] = [Number(a.attrs.x ?? 0), Number(a.attrs.y ?? 0)];
      if (!Number.isFinite(x) || !Number.isFinite(y)) return void 0;
      m = multiply([1, 0, 0, 1, x, y], m);
      continue;
    }
    const t = ownTransform(a);
    if (!t) return void 0;
    m = multiply(t, m);
  }
  return m;
}
var numberOf = (el, name, fallback = 0) => {
  const v = el.attrs[name];
  if (v === void 0 || v.trim() === "") return fallback;
  return /^\s*-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?\s*(?:px)?\s*$/i.test(v) ? parseFloat(v) : NaN;
};
var finite = (box) => box && box.every(Number.isFinite) ? box : void 0;
function localBox(el, byId, depth = 0) {
  if (depth > 32) return void 0;
  const n = (name, fallback = 0) => numberOf(el, name, fallback);
  switch (el.tag.toLowerCase()) {
    case "rect":
    case "image":
      return finite([n("x"), n("y"), n("width"), n("height")]);
    case "circle":
      return finite([n("cx") - n("r"), n("cy") - n("r"), 2 * n("r"), 2 * n("r")]);
    case "ellipse":
      return finite([n("cx") - n("rx"), n("cy") - n("ry"), 2 * n("rx"), 2 * n("ry")]);
    case "line": {
      const [x1, y1, x2, y2] = [n("x1"), n("y1"), n("x2"), n("y2")];
      return finite([Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)]);
    }
    case "polyline":
    case "polygon": {
      const pts = (el.attrs.points ?? "").trim().split(/[\s,]+/).filter(Boolean).map(Number);
      if (pts.length < 2 || pts.some((p) => !Number.isFinite(p))) return void 0;
      const xs = pts.filter((_, i) => i % 2 === 0);
      const ys = pts.filter((_, i) => i % 2 === 1);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    }
    case "path": {
      const d = el.attrs.d;
      return d && !/\{\{/.test(d) ? pathBounds(d) : void 0;
    }
    case "use": {
      const ref = (el.attrs.href ?? el.attrs["xlink:href"] ?? "").replace(/^#/, "");
      const used = byId.get(ref);
      if (!used || used === el) return void 0;
      const inner = localBox(used, byId, depth + 1);
      const t = ownTransform(used);
      if (!inner || !t) return void 0;
      return finite(transformBox(transformBox(inner, t), [1, 0, 0, 1, n("x"), n("y")]));
    }
    case "g":
    case "a":
    case "switch":
    case "svg": {
      const boxes = [];
      for (const c of el.children) {
        if (UNDRAWN.has(c.tag.toLowerCase())) continue;
        const b = boxInParent(c, byId, depth + 1);
        if (!b) return void 0;
        boxes.push(b);
      }
      const box = union(boxes);
      return box && el.tag.toLowerCase() === "svg" && el.parent ? transformBox(box, [1, 0, 0, 1, n("x"), n("y")]) : box;
    }
    default:
      return void 0;
  }
}
function boxInParent(el, byId, depth = 0) {
  const box = localBox(el, byId, depth);
  const t = ownTransform(el);
  return box && t ? finite(transformBox(box, t)) : void 0;
}
function strokeWidth(el) {
  const read = (e, name) => {
    const style = new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(e.attrs.style ?? "")?.[1];
    return (style ?? e.attrs[name])?.trim();
  };
  let stroke;
  let width;
  for (const e of [el, ...ancestorsOf(el)]) {
    stroke ??= read(e, "stroke");
    width ??= read(e, "stroke-width");
  }
  if (!stroke || stroke === "none") return 0;
  const w = width === void 0 ? 1 : parseFloat(width);
  return Number.isFinite(w) && w > 0 ? w : 1;
}

// src/motion/apply.ts
var MOVABLE = /* @__PURE__ */ new Set(["g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "image", "use", "a", "svg", "switch"]);
var ids = (list) => [...list].filter(Boolean);
var listIds = (list) => list.length > 12 ? `${list.slice(0, 12).map((i) => `"${i}"`).join(", ")} and ${list.length - 12} more` : list.map((i) => `"${i}"`).join(", ");
function primitiveTags(motion) {
  const tags = /* @__PURE__ */ new Set();
  for (const a of motion.animate ?? []) if (typeof a?.tag === "string") tags.add(a.tag);
  for (const m of (motion.svg ?? "").matchAll(/\sdata-flair-tag\s*=\s*"([^"]*)"/g)) tags.add(m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<"));
  return [...tags];
}
function timingProblems(use) {
  const problems = [];
  if (use.step !== void 0 && !(Number.isInteger(use.step) && use.step >= 0)) problems.push("`step` is a whole number, 0 or more (0 when the picture starts, 1 with the next shot, \u2026)");
  if (use.delay !== void 0 && !(typeof use.delay === "number" && use.delay >= 0 && Number.isFinite(use.delay))) problems.push("`delay` is a number of ms, 0 or more");
  if (use.ms !== void 0 && !(typeof use.ms === "number" && use.ms > 0 && Number.isFinite(use.ms))) problems.push("`ms` is a number of ms above 0");
  if (use.ease !== void 0 && !isSvgEase(use.ease))
    problems.push('`ease` is "linear", "out", "in-out", a cubic-bezier [x1, y1, x2, y2] with x1 and x2 from 0 to 1, or {spring: {mass?, stiffness?, damping?, velocity?}}');
  if (use.repeat !== void 0 && !(Number.isInteger(use.repeat) && use.repeat >= 1)) problems.push("`repeat` is a whole number of cycles, 1 or more");
  if (use.alternate !== void 0 && typeof use.alternate !== "boolean") problems.push("`alternate` is true or false");
  if (use.box !== void 0) {
    const b = use.box;
    if (!Array.isArray(b) || b.length !== 4 || !b.every((n) => typeof n === "number" && Number.isFinite(n)) || !(b[2] >= 0 && b[3] >= 0))
      problems.push("`box` is [x, y, width, height] in the viewBox's units, width and height 0 or more");
  }
  return problems;
}
function unmeasurable(el) {
  const all = [];
  const walk = (e) => {
    all.push(e);
    e.children.forEach(walk);
  };
  walk(el);
  if (all.some((e) => e.tag.toLowerCase() === "text")) return "text needs layout to measure";
  if (all.some((e) => Object.values(e.attrs).some((v) => v.includes("{{")))) return "its numbers are {{placeholders}}";
  return `Flair cannot measure a <${el.tag}> from its markup`;
}
function applyPrimitive(motion, use, options = {}) {
  const fail = (message) => ({ ok: false, message });
  if (!motion || typeof motion.svg !== "string" || !motion.svg.trim()) return fail("The motion needs `svg`: one <svg>\u2026</svg> element with a viewBox.");
  if (!use || typeof use !== "object") return fail("A use is {primitive, target, params?, step?, delay?, ms?, ease?, repeat?, alternate?, box?}.");
  if (typeof use.primitive !== "string" || !use.primitive) return fail(`\`primitive\` is a primitive's id: ${PRIMITIVES.map((p) => p.id).join(", ")}.`);
  const primitive = primitiveById(use.primitive);
  if (!primitive)
    return fail(`There is no primitive "${use.primitive}".${didYouMean(use.primitive, PRIMITIVES.map((p) => p.id))} The primitives are ${PRIMITIVES.map((p) => p.id).join(", ")}.`);
  const { descriptor } = primitive;
  const { root, byId } = scanMarkup(motion.svg);
  if (!root || root.tag.toLowerCase() !== "svg") return fail("The motion's `svg` must be one <svg>\u2026</svg> element.");
  const elementIds = ids([...byId].filter(([, el]) => el !== root && MOVABLE.has(el.tag.toLowerCase()) && !isUndrawn(el)).map(([id]) => id));
  if (typeof use.target !== "string" || !use.target) return fail(`\`target\` is the id of the element to move; the elements it can move are ${listIds(elementIds) || "none (give the element an id first)"}.`);
  const target = byId.get(use.target);
  if (!target)
    return fail(
      `There is no element "${use.target}" in the picture.${didYouMean(use.target, elementIds)} ${elementIds.length ? `The elements it can move are ${listIds(elementIds)}.` : "No drawn element has an id yet: give the one to move an id with effect.setMotion."}`
    );
  const tagName = target.tag.toLowerCase();
  if (target === root) return fail(`"${use.target}" is the whole picture; apply ${descriptor.id} to an element inside it.`);
  if (isUndrawn(target)) return fail(`"${use.target}" is inside a <defs>, <clipPath>, <mask> or similar, which is not drawn where it is written; apply ${descriptor.id} to a drawn element.`);
  if (!MOVABLE.has(tagName))
    return fail(`${descriptor.id} moves a drawn element (a shape, text, image, group or use); "${use.target}" is a <${target.tag}>${tagName === "tspan" || tagName === "textpath" ? ": apply it to its <text>" : ""}.`);
  const problems = timingProblems(use);
  if ((use.repeat !== void 0 || use.alternate !== void 0) && descriptor.kind !== "emphasis")
    problems.push(`\`repeat\` and \`alternate\` go with emphasis primitives (${PRIMITIVES.filter((p) => p.kind === "emphasis").map((p) => p.id).join(", ")}); ${descriptor.id} is ${descriptor.kind === "entrance" ? "an" : "a"} ${descriptor.kind} primitive`);
  const params = resolveParams(descriptor, use.params);
  if (!params.ok) problems.push(...params.problems);
  if (problems.length) return fail(`Cannot apply ${descriptor.id} to "${use.target}": ${problems.map(sentence).join(" ")}`);
  const values = params.values;
  const measured = options.measure ? scanMarkup(options.measure.svg) : { root, byId };
  const measuredTarget = measured.byId.get(use.target) ?? target;
  const parentBox = () => {
    if (use.box) {
      const m = parentMatrix(measuredTarget);
      const inverse = m && invert(m);
      return inverse ? transformBox(use.box, inverse) : void 0;
    }
    return boxInParent(measuredTarget, measured.byId);
  };
  const taken = new Set(primitiveTags(motion));
  let tag = `${descriptor.id}@${use.target}`;
  for (let n = 2; taken.has(tag); n++) tag = `${descriptor.id}@${use.target}#${n}`;
  const usedIds = markupIds(motion.svg);
  const freshId = (name) => {
    let id = `${use.target}--${name}`;
    for (let n = 2; usedIds.has(id); n++) id = `${use.target}--${name}-${n}`;
    usedIds.add(id);
    return id;
  };
  const step = use.step ?? 0;
  const delay = use.delay ?? 0;
  const ms = use.ms ?? descriptor.ms;
  const mainEase = use.ease ?? descriptor.ease;
  const wraps = [];
  const contentWraps = [];
  const added = [];
  const ctx = {
    id: use.target,
    tagName,
    attrs: target.attrs,
    values,
    timing: (from = 0, to = 1, ease) => ({
      ...step ? { step } : {},
      ...delay + ms * from ? { delay: +(delay + ms * from).toFixed(3) } : {},
      ms: +(ms * (to - from)).toFixed(3),
      ease: ease ?? mainEase
    }),
    wrap(name, attrs = {}) {
      const id = freshId(name);
      wraps.push({ id, attrs });
      return id;
    },
    wrapContent(name, element2, attrs = {}) {
      if (target.closeStart <= target.openEnd) throw new PrimitiveError(`"${use.target}" has nothing inside it for ${descriptor.id} to wrap.`);
      const id = freshId(name);
      contentWraps.push({ id, element: element2, attrs });
      return id;
    },
    clip(shape, attrs) {
      const wrap = wraps[wraps.length - 1];
      if (!wrap) throw new Error("clip() needs a wrapper first");
      const clipId = `${wrap.id}-clip`;
      const shapeId = `${wrap.id}-clip-shape`;
      usedIds.add(clipId);
      usedIds.add(shapeId);
      const shapeAttrs = Object.entries(attrs).map(([k, v]) => ` ${k}="${+v.toFixed(4)}"`).join("");
      wrap.attrs["clip-path"] = `url(#${clipId})`;
      wrap.defs = `<defs data-flair-tag="${escapeAttr(tag)}"><clipPath id="${escapeAttr(clipId)}" clipPathUnits="objectBoundingBox"><${shape} id="${escapeAttr(shapeId)}"${shapeAttrs}/></clipPath></defs>`;
      return shapeId;
    },
    centre() {
      const box = parentBox();
      if (!box)
        throw new PrimitiveError(
          `${descriptor.id} turns or scales "${use.target}" round its centre, but ${unmeasurable(measuredTarget)}; pass \`box\`: its [x, y, width, height] in the viewBox's units.`
        );
      return [box[0] + box[2] / 2, box[1] + box[3] / 2];
    },
    padding() {
      const box = parentBox();
      if (box && (box[2] <= 0 || box[3] <= 0))
        throw new PrimitiveError(`${descriptor.id} reveals through a clip over "${use.target}"'s box, which has no ${box[2] <= 0 ? "width" : "height"} (a straight line); use entrance.draw or entrance.fade for it instead.`);
      if (!box) return [0.05, 0.05];
      const s = strokeWidth(measuredTarget) / 2;
      return [Math.min(1, s / box[2] + 0.02), Math.min(1, s / box[3] + 0.02)];
    },
    add(anim) {
      added.push({ ...anim, ...use.repeat && use.repeat > 1 ? { repeat: use.repeat } : {}, ...use.alternate ? { alternate: true } : {}, tag });
    },
    element(id) {
      const el = byId.get(id);
      return el && { tagName: el.tag.toLowerCase() };
    },
    sameUnits(pathId) {
      const path = measured.byId.get(pathId);
      if (!path) return void 0;
      const [pm, own, tm] = [parentMatrix(path), ownTransform(path), parentMatrix(measuredTarget)];
      if (!pm || !own || !tm) return void 0;
      const a = multiply(pm, own);
      return a.every((v, i) => Math.abs(v - tm[i]) < 1e-6);
    }
  };
  try {
    primitive.expand(ctx);
  } catch (e) {
    if (e instanceof PrimitiveError) return fail(e.message);
    throw e;
  }
  const attrsOf = (attrs) => Object.entries(attrs).map(([k, v]) => ` ${k}="${escapeAttr(v)}"`).join("");
  let element = motion.svg.slice(target.start, target.end);
  if (contentWraps.length) {
    const [from, to] = [target.openEnd - target.start, target.closeStart - target.start];
    const open = contentWraps.map((w) => `<${w.element} id="${escapeAttr(w.id)}" data-flair-tag="${escapeAttr(tag)}"${attrsOf(w.attrs)}>`).join("");
    const close = [...contentWraps].reverse().map((w) => `</${w.element}>`).join("");
    element = element.slice(0, from) + open + element.slice(from, to) + close + element.slice(to);
  }
  if (wraps.length) {
    const open = wraps.map((w) => `<g id="${escapeAttr(w.id)}" data-flair-tag="${escapeAttr(tag)}"${attrsOf(w.attrs)}>${w.defs ?? ""}`).join("");
    element = open + element + "</g>".repeat(wraps.length);
  }
  const svg = motion.svg.slice(0, target.start) + element + motion.svg.slice(target.end);
  const next = { ...motion, svg, animate: [...motion.animate ?? [], ...added] };
  const before = new Set(svgMotionIssues(motion));
  const issues = svgMotionIssues(next).filter((i) => !before.has(i));
  if (issues.length) return fail(`Applying ${descriptor.id} to "${use.target}" would break the picture: ${issues.join("; ")}.`);
  const elements = [...wraps.flatMap((w) => w.defs ? [w.id, `${w.id}-clip`] : [w.id]), ...contentWraps.map((w) => w.id)];
  return { ok: true, motion: next, tag, added, elements };
}
function removePrimitive(motion, tag) {
  if (!motion || typeof motion.svg !== "string") return { ok: false, message: "The motion needs `svg`: one <svg>\u2026</svg> element with a viewBox." };
  const tags = primitiveTags(motion);
  if (typeof tag !== "string" || !tags.includes(tag))
    return {
      ok: false,
      message: tags.length ? `No primitive in the picture is tagged ${JSON.stringify(tag)}.${typeof tag === "string" ? didYouMean(tag, tags) : ""} The tags are ${tags.map((t) => `"${t}"`).join(", ")}.` : "No primitive has been applied to this picture, so there is nothing to remove."
    };
  const removed = (motion.animate ?? []).filter((a) => a?.tag === tag);
  const animate = (motion.animate ?? []).filter((a) => a?.tag !== tag);
  const { svg } = removeTagged(motion.svg, tag);
  const next = { ...motion, svg };
  if (motion.animate !== void 0 || animate.length) next.animate = animate;
  return { ok: true, motion: next, removed };
}

export {
  ENTRANCE_EASE,
  EXIT_EASE,
  MOVE_EASE,
  BACK_EASE,
  PRIMITIVES,
  getPrimitive,
  listPrimitives,
  primitiveTags,
  applyPrimitive,
  removePrimitive
};
//# sourceMappingURL=chunk-HKAXOQCR.js.map