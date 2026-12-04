import {
  listedControls,
  listedValues
} from "./chunk-6ZBRIBRV.js";

// src/scene/geometry.ts
function boundsOf(e) {
  if (e.points?.length) {
    const xs = e.points.map((p) => e.x + p[0]);
    const ys = e.points.map((p) => e.y + p[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return {
      x,
      y,
      width: Math.max(1, Math.max(...xs) - x),
      height: Math.max(1, Math.max(...ys) - y)
    };
  }
  return { x: e.x, y: e.y, width: Math.max(1, e.width), height: Math.max(1, e.height) };
}
function overlapArea(a, b) {
  const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}
var areaOf = (r) => r.width * r.height;

// src/scene/camera.ts
var DEFAULT_STAGE = {
  width: 1920,
  height: 1080,
  caption: 0
};
var DEFAULT_PERSPECTIVE = 1.2;
var MAX_TILT = 75;
var boardHeight = (stage) => stage.height - (stage.caption ?? 0);
function viewAt(cx, cy, zoom, stage) {
  return {
    zoom,
    scrollX: stage.width / (2 * zoom) - cx,
    scrollY: boardHeight(stage) / (2 * zoom) - cy
  };
}
function centreOf(view, stage) {
  return [
    stage.width / (2 * view.zoom) - view.scrollX,
    boardHeight(stage) / (2 * view.zoom) - view.scrollY
  ];
}
function frame(rect, stage) {
  if (!(rect.width > 0 && rect.height > 0)) {
    throw new Error("A camera rectangle needs a positive width and height");
  }
  const zoom = Math.min(stage.width / rect.width, boardHeight(stage) / rect.height);
  return viewAt(rect.x + rect.width / 2, rect.y + rect.height / 2, zoom, stage);
}
function calculateFramingRect(elements, stage, options = {}) {
  const activeElements = elements.filter((e) => !e.isDeleted);
  const targetH = boardHeight(stage);
  const stageAspect = stage.width / Math.max(1, targetH);
  if (activeElements.length === 0) {
    return {
      x: 0,
      y: 0,
      width: stage.width,
      height: targetH
    };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const el of activeElements) {
    const b = boundsOf(el);
    if (b.x < minX) minX = b.x;
    if (b.y < minY) minY = b.y;
    if (b.x + b.width > maxX) maxX = b.x + b.width;
    if (b.y + b.height > maxY) maxY = b.y + b.height;
  }
  let width = maxX - minX;
  let height = maxY - minY;
  const padding = options.padding ?? 0.15;
  if (padding > 0) {
    const padX = width * padding;
    const padY = height * padding;
    minX -= padX;
    minY -= padY;
    width += padX * 2;
    height += padY * 2;
  }
  if (options.minWidth && width < options.minWidth) {
    const diff = options.minWidth - width;
    minX -= diff / 2;
    width = options.minWidth;
  }
  if (options.minHeight && height < options.minHeight) {
    const diff = options.minHeight - height;
    minY -= diff / 2;
    height = options.minHeight;
  }
  const currentAspect = width / Math.max(1, height);
  if (currentAspect < stageAspect) {
    const targetWidth = height * stageAspect;
    const diff = targetWidth - width;
    minX -= diff / 2;
    width = targetWidth;
  } else if (currentAspect > stageAspect) {
    const targetHeight = width / stageAspect;
    const diff = targetHeight - height;
    minY -= diff / 2;
    height = targetHeight;
  }
  return {
    x: minX,
    y: minY,
    width,
    height
  };
}
var ANGLES = ["tilt", "turn", "roll"];
function isAngled(view) {
  return ANGLES.some((k) => (view[k] ?? 0) !== 0);
}
function cameraAngle(view) {
  const out = {};
  const clamp = (v, max) => Math.max(-max, Math.min(max, v));
  if (view.tilt) out.tilt = clamp(view.tilt, MAX_TILT);
  if (view.turn) out.turn = clamp(view.turn, MAX_TILT);
  if (view.roll) out.roll = clamp(view.roll, 180);
  if (view.perspective !== void 0 && view.perspective !== DEFAULT_PERSPECTIVE) out.perspective = Math.max(0.3, view.perspective);
  return out;
}
function between(from, to, t, stage) {
  const [x0, y0] = centreOf(from, stage);
  const [x1, y1] = centreOf(to, stage);
  const zoom = from.zoom * Math.pow(to.zoom / from.zoom, t);
  const view = viewAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, zoom, stage);
  if (!isAngled(from) && !isAngled(to) && from.perspective === to.perspective) return view;
  const lerp = (a = 0, b = 0) => a + (b - a) * t;
  return {
    ...view,
    ...cameraAngle({
      tilt: lerp(from.tilt, to.tilt),
      turn: lerp(from.turn, to.turn),
      roll: lerp(from.roll, to.roll),
      perspective: lerp(from.perspective ?? DEFAULT_PERSPECTIVE, to.perspective ?? DEFAULT_PERSPECTIVE)
    })
  };
}
function cameraTransform(view, stage, width = stage.width) {
  if (!isAngled(view)) return "none";
  const a = cameraAngle(view);
  const distance = (a.perspective ?? DEFAULT_PERSPECTIVE) * width;
  return `perspective(${round(distance)}px) rotateX(${round(a.tilt ?? 0)}deg) rotateY(${round(a.turn ?? 0)}deg) rotateZ(${round(a.roll ?? 0)}deg)`;
}
function cameraBlur(view, stage, width = stage.width) {
  const blur = (view.blur ?? 0) * (width / stage.width);
  if (!(blur >= 0.05)) return [0, 0];
  if (view.blurAngle === void 0) return [round(blur), round(blur)];
  const a = (view.blurAngle - (cameraAngle(view).roll ?? 0)) * Math.PI / 180;
  const across = blur * 0.15;
  return [round(Math.max(across, blur * Math.abs(Math.cos(a)))), round(Math.max(across, blur * Math.abs(Math.sin(a))))];
}
function cameraFilter(view, stage, width = stage.width) {
  const blur = (view.blur ?? 0) * (width / stage.width);
  return blur >= 0.05 ? `blur(${round(blur)}px)` : "none";
}
var round = (n) => Math.round(n * 1e3) / 1e3;
function projectPoint(view, stage, [x, y]) {
  const cx = stage.width / 2;
  const cy = boardHeight(stage) / 2;
  let px = (x + view.scrollX) * view.zoom - cx;
  let py = (y + view.scrollY) * view.zoom - cy;
  if (!isAngled(view)) return [px + cx, py + cy];
  const a = cameraAngle(view);
  const rad = Math.PI / 180;
  const [sr, cr] = [Math.sin((a.roll ?? 0) * rad), Math.cos((a.roll ?? 0) * rad)];
  [px, py] = [px * cr - py * sr, px * sr + py * cr];
  const [st, ct] = [Math.sin((a.turn ?? 0) * rad), Math.cos((a.turn ?? 0) * rad)];
  let pz = -px * st;
  px = px * ct;
  const [sx, cx2] = [Math.sin((a.tilt ?? 0) * rad), Math.cos((a.tilt ?? 0) * rad)];
  [py, pz] = [py * cx2 - pz * sx, py * sx + pz * cx2];
  const distance = (a.perspective ?? DEFAULT_PERSPECTIVE) * stage.width;
  if (pz >= distance) return null;
  const k = distance / (distance - pz);
  return [cx + px * k, cy + py * k];
}
function screenMotion(from, to, stage) {
  const [x0, y0] = centreOf(from, stage);
  const [x1, y1] = centreOf(to, stage);
  const zoom = Math.sqrt(from.zoom * to.zoom);
  const scale = Math.abs(Math.log(to.zoom / from.zoom)) * stage.width * 0.5;
  const turn = ANGLES.reduce((sum, k) => sum + Math.abs((to[k] ?? 0) - (from[k] ?? 0)), 0) * (stage.width / 180);
  return { dx: (x1 - x0) * zoom, dy: (y1 - y0) * zoom, other: scale + turn };
}
function motionBlur(from, to, stage, strength) {
  if (!(strength > 0)) return 0;
  const { dx, dy, other } = screenMotion(from, to, stage);
  return round(Math.min(40, (Math.hypot(dx, dy) + other) * 0.35 * strength));
}
function motionBlurAngle(from, to, stage) {
  const { dx, dy, other } = screenMotion(from, to, stage);
  const pan = Math.hypot(dx, dy);
  if (!(pan > 0) || pan < 0.6 * (pan + other)) return void 0;
  const a = Math.atan2(dy, dx) * 180 / Math.PI;
  return round((a % 180 + 180) % 180);
}
function moveBlur(from, to, stage, strength) {
  const blur = motionBlur(from, to, stage, strength);
  if (!(blur > 0)) return {};
  const blurAngle = motionBlurAngle(from, to, stage);
  return blurAngle === void 0 ? { blur } : { blur, blurAngle };
}
var CAMERA_STEPS = 15;
function visibleRect(view, stage) {
  return {
    x: -view.scrollX,
    y: -view.scrollY,
    width: stage.width / view.zoom,
    height: boardHeight(stage) / view.zoom
  };
}
var easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// src/catalog/camera.ts
var num = (values, name, fallback) => {
  const v = values[name];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
};
var vec2 = (values, name, fallback) => {
  const v = values[name];
  return Array.isArray(v) && v.length >= 2 && v.every((n) => typeof n === "number") ? [v[0], v[1]] : fallback;
};
var easeInCubic = (t) => t * t * t;
var easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
var STEP = 1 / CAMERA_STEPS;
function blurred(view, before, stage, strength) {
  return strength > 0 ? { ...view, ...moveBlur(before, view, stage, strength) } : view;
}
function half(kind, { from, to, stage }, out, t, punch) {
  const at = out ? from : to;
  const off = out ? easeInCubic(t) : 1 - easeOutCubic(t);
  const [cx, cy] = centreOf(at, stage);
  const angle = cameraAngle(at);
  if (kind === "punch") return { ...viewAt(cx, cy, at.zoom * Math.pow(punch, off), stage), ...angle };
  const [x0, y0] = centreOf(from, stage);
  const [x1, y1] = centreOf(to, stage);
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const [dx, dy] = dist > 1e-6 ? [(x1 - x0) / dist, (y1 - y0) / dist] : [1, 0];
  const reach = stage.width / at.zoom * off * (out ? 1 : -1);
  return { ...viewAt(cx + dx * reach, cy + dy * reach, at.zoom, stage), ...angle };
}
function whipOrPunch(kind, ctx, blur, punch) {
  const { u, to, stage } = ctx;
  if (u >= 1) return to;
  const out = u < 0.5;
  const t = out ? Math.max(0, u) * 2 : (u - 0.5) * 2;
  const view = half(kind, ctx, out, t, punch);
  const before = half(kind, ctx, out, out ? Math.max(0, t - 2 * STEP) : t - 2 * STEP, punch);
  return blurred(view, before, stage, blur * 0.25);
}
var MOTION_BLUR = { name: "motionBlur", type: "float", label: "Motion blur", min: 0, max: 3, step: 0.1 };
var cameraGlide = {
  kind: "camera",
  id: "camera-glide",
  name: "Glide",
  description: "The camera eases across from the last framing to the next, zooming and turning smoothly on the way.",
  category: "camera",
  tags: ["camera", "move", "pan", "zoom", "ease", "glide"],
  controls: [{ ...MOTION_BLUR, default: 0 }],
  motion: {
    role: "transition",
    duration: 600,
    view({ from, to, u, stage }, values) {
      if (u >= 1) return to;
      const view = between(from, to, easeInOutCubic(Math.max(0, u)), stage);
      const before = between(from, to, easeInOutCubic(Math.max(0, u - STEP)), stage);
      return blurred(view, before, stage, num(values, "motionBlur", 0));
    }
  },
  presets: [
    { name: "Natural blur", values: { motionBlur: 1 } },
    { name: "Swoop", values: { motionBlur: 1.8 } }
  ]
};
var cameraWhipPan = {
  kind: "camera",
  id: "camera-whip-pan",
  name: "Whip pan",
  description: "The camera whips off the last framing toward the next in a streak of motion blur and whips in onto it, cutting at the blurriest moment.",
  category: "camera",
  tags: ["camera", "move", "whip", "pan", "swish", "motion-blur", "energetic"],
  controls: [{ ...MOTION_BLUR, default: 2 }],
  motion: {
    role: "transition",
    duration: 600,
    cut: 0.5,
    view: (ctx, values) => whipOrPunch("whip", ctx, num(values, "motionBlur", 2), 1)
  },
  presets: [
    { name: "Soft", values: { motionBlur: 1 } },
    { name: "Hard", values: { motionBlur: 3 } }
  ]
};
var cameraPunchZoom = {
  kind: "camera",
  id: "camera-punch-zoom",
  name: "Punch zoom",
  description: "The camera punches into the last framing, blurring every way, and cuts to the next one settling out of a punched-in view.",
  category: "camera",
  tags: ["camera", "move", "zoom", "punch", "push-in", "motion-blur", "energetic"],
  controls: [
    { ...MOTION_BLUR, default: 2 },
    { name: "punch", type: "float", label: "Punch (\xD7)", min: 1.2, max: 6, step: 0.1, default: 3 }
  ],
  motion: {
    role: "transition",
    duration: 600,
    cut: 0.5,
    view: (ctx, values) => whipOrPunch("punch", ctx, num(values, "motionBlur", 2), Math.max(1, num(values, "punch", 3)))
  },
  presets: [
    { name: "Gentle", values: { motionBlur: 1, punch: 1.6 } },
    { name: "Slam", values: { motionBlur: 3, punch: 5 } }
  ]
};
var cameraCut = {
  kind: "camera",
  id: "camera-cut",
  name: "Cut",
  description: "The camera jumps straight to the next framing, taking no time.",
  category: "camera",
  tags: ["camera", "cut", "jump", "instant"],
  controls: [],
  motion: { role: "transition", duration: 0, view: ({ to }) => to }
};
var framingSize = (view, stage) => [stage.width / view.zoom, boardHeight(stage) / view.zoom];
var cameraKenBurns = {
  kind: "camera",
  id: "camera-ken-burns",
  name: "Ken Burns",
  description: "While the shot holds, the camera drifts slowly across the framing, easing from one zoom to another as it pans.",
  category: "camera",
  tags: ["camera", "hold", "ken-burns", "drift", "documentary", "slideshow", "push-in"],
  controls: [
    { name: "zoomStart", type: "float", label: "Start zoom (\xD7)", min: 1, max: 3, step: 0.01, default: 1 },
    { name: "zoomEnd", type: "float", label: "End zoom (\xD7)", min: 1, max: 3, step: 0.01, default: 1.25 },
    { name: "angle", type: "float", label: "Pan direction (\xB0, 90 up)", min: 0, max: 360, step: 1, default: 20 }
  ],
  motion: {
    role: "hold",
    duration: 4e3,
    view({ to, u, stage }, values) {
      const k = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
      const zoom = Math.max(1, num(values, "zoomStart", 1) + (num(values, "zoomEnd", 1.25) - num(values, "zoomStart", 1)) * k);
      const a = num(values, "angle", 20) * Math.PI / 180;
      const [w, h] = framingSize(to, stage);
      const reach = (1 - 1 / zoom) * 0.5 * (2 * k - 1);
      const [cx, cy] = centreOf(to, stage);
      return { ...viewAt(cx + Math.cos(a) * reach * w, cy - Math.sin(a) * reach * h, to.zoom * zoom, stage), ...cameraAngle(to) };
    }
  },
  presets: [
    { name: "Push in", values: { zoomStart: 1, zoomEnd: 1.5, angle: 0 } },
    { name: "Pull out", values: { zoomStart: 1.6, zoomEnd: 1.05, angle: 200 } },
    { name: "Slow drift", values: { zoomStart: 1.2, zoomEnd: 1.25, angle: 0 } }
  ]
};
function crashView(to, stage, ms, values) {
  const steps = Math.max(1, Math.round(num(values, "steps", 3)));
  const stepMs = Math.max(50, num(values, "stepTime", 0.4) * 1e3);
  const t = ms - Math.max(0, num(values, "delay", 0.3) * 1e3);
  let level = 0;
  let age = Infinity;
  if (t >= 0) {
    const k = Math.min(Math.floor(t / stepMs), steps - 1);
    age = (t - k * stepMs) / 1e3;
    const e = Math.min(1, age / 0.09) - 1;
    level = (k + 1 + 2.7 * e * e * e + 1.7 * e * e) / steps;
  }
  const z = Math.pow(Math.max(1, num(values, "zoom", 3.4)), level);
  const [w, h] = framingSize(to, stage);
  const [tx, ty] = vec2(values, "target", [0.5, 0.42]);
  const [cx, cy] = centreOf(to, stage);
  const target = [cx + (tx - 0.5) * w, cy + (ty - 0.5) * h];
  const kick = Number.isFinite(age) ? num(values, "shake", 0.5) * Math.exp(-age * 16) : 0;
  const x = target[0] + (cx - target[0]) / z + (kick ? kick * 0.03 / z * w * Math.sin(age * 90) : 0);
  const y = target[1] + (cy - target[1]) / z + (kick ? kick * 0.03 / z * h * Math.cos(age * 70 + 1) : 0);
  return { ...viewAt(x, y, to.zoom * z, stage), ...cameraAngle(to) };
}
var HOLD_STEP_MS = 600 / CAMERA_STEPS;
var cameraCrashZoom = {
  kind: "camera",
  id: "camera-crash-zoom",
  name: "Crash zoom",
  description: "While the shot holds, the camera crashes in on a point (a face, a stare, a detail) in a few sudden steps, each landing with a kick, and stays there.",
  category: "camera",
  tags: ["camera", "hold", "zoom", "crash-zoom", "dramatic", "meme", "shake"],
  controls: [
    { name: "target", type: "vec2", label: "Zoom onto (0\u20131 across the framing, y down)", min: 0, max: 1, step: 0.01, default: [0.5, 0.42] },
    { name: "zoom", type: "float", label: "Zoom (\xD7)", min: 1.2, max: 8, step: 0.1, default: 3.4 },
    { name: "steps", type: "int", label: "Steps", min: 1, max: 4, step: 1, default: 3 },
    { name: "stepTime", type: "float", label: "Seconds per step", min: 0.15, max: 1.5, step: 0.05, default: 0.4 },
    { name: "delay", type: "float", label: "Seconds before the first step", min: 0, max: 3, step: 0.05, default: 0.3 },
    { name: "shake", type: "float", label: "Kick", min: 0, max: 1, step: 0.05, default: 0.5 },
    { ...MOTION_BLUR, default: 0.6 }
  ],
  motion: {
    role: "hold",
    duration: 2e3,
    view({ to, u, stage, ms }, values) {
      const at = Math.max(0, u) * ms;
      const view = crashView(to, stage, at, values);
      return blurred(view, crashView(to, stage, Math.max(0, at - HOLD_STEP_MS), values), stage, num(values, "motionBlur", 0.6));
    }
  },
  presets: [
    { name: "One crash", values: { steps: 1, zoom: 4, stepTime: 0.5 } },
    { name: "Slow dread", values: { steps: 4, zoom: 2.6, stepTime: 0.9, shake: 0.15 } },
    { name: "Extreme close-up", values: { zoom: 7, shake: 0.8 } }
  ]
};
function wander(t, seed, k) {
  const phase = (i) => {
    const s = Math.sin(seed * 12.9898 + k * 78.233 + i * 37.719) * 43758.5453;
    return (s - Math.floor(s)) * Math.PI * 2;
  };
  return 0.55 * Math.sin(t * 1.1 + phase(0)) + 0.3 * Math.sin(t * 2.3 + phase(1)) + 0.15 * Math.sin(t * 5.7 + phase(2));
}
function handheldView(to, stage, sec, values) {
  const amount = num(values, "amount", 0.4);
  const roll = num(values, "roll", 0.8);
  const steps = num(values, "footsteps", 0);
  const seed = Math.round(num(values, "seed", 1));
  const t = sec * Math.max(0, num(values, "speed", 1));
  const r = Math.min(1, Math.max(0, sec / 0.5));
  const settle = r * r * (3 - 2 * r);
  const [w, h] = framingSize(to, stage);
  const bob = steps * 0.012 * h * (Math.abs(Math.sin(sec * Math.PI * 1.8)) - 2 / Math.PI);
  const [cx, cy] = centreOf(to, stage);
  const x = cx + amount * 0.025 * w * wander(t, seed, 0) * settle;
  const y = cy + (amount * 0.02 * h * wander(t, seed, 1) + bob) * settle;
  const zoom = to.zoom * (1 + (amount * 0.05 + roll * 0.032 + steps * 0.024) * settle);
  return { ...viewAt(x, y, zoom, stage), ...cameraAngle({ ...to, roll: (to.roll ?? 0) + roll * wander(t, seed, 2) * settle }) };
}
var cameraHandheld = {
  kind: "camera",
  id: "camera-handheld",
  name: "Handheld",
  description: "While the shot holds, the camera is held by hand: it drifts, sways and rolls a little around the framing, from a documentary's gentle float to found-footage shake, with footsteps if the operator walks.",
  category: "camera",
  tags: ["camera", "hold", "handheld", "shake", "wobble", "documentary", "found-footage", "cinematic"],
  controls: [
    { name: "amount", type: "float", label: "Shake", min: 0, max: 1, step: 0.01, default: 0.4 },
    { name: "speed", type: "float", label: "Speed", min: 0.2, max: 3, step: 0.05, default: 1 },
    { name: "roll", type: "float", label: "Roll (\xB0)", min: 0, max: 3, step: 0.05, default: 0.8 },
    { name: "footsteps", type: "float", label: "Footsteps", min: 0, max: 1, step: 0.05, default: 0 },
    { name: "seed", type: "int", label: "Seed", min: 1, max: 99, step: 1, default: 1 },
    { ...MOTION_BLUR, default: 0 }
  ],
  motion: {
    role: "hold",
    duration: 4e3,
    view({ to, u, stage, ms }, values) {
      const at = Math.max(0, u) * ms;
      const view = handheldView(to, stage, at / 1e3, values);
      return blurred(view, handheldView(to, stage, Math.max(0, at - HOLD_STEP_MS) / 1e3, values), stage, num(values, "motionBlur", 0));
    }
  },
  presets: [
    { name: "Subtle", values: { amount: 0.2, speed: 0.7, roll: 0.4 } },
    { name: "Walking", values: { amount: 0.35, footsteps: 0.7 } },
    { name: "Shaky cam", values: { amount: 0.9, speed: 1.8, roll: 1.6, motionBlur: 0.8 } },
    { name: "Found footage", values: { amount: 1, speed: 2.4, roll: 2.5, footsteps: 0.5, motionBlur: 1.2 } }
  ]
};
var cameraEffects = [cameraGlide, cameraWhipPan, cameraPunchZoom, cameraCut, cameraKenBurns, cameraCrashZoom, cameraHandheld];
var byId = new Map(cameraEffects.map((e) => [e.id, e]));
function getCameraMove(id) {
  return byId.get(id);
}
function cameraMoveControls(move) {
  return listedControls(move);
}
function cameraMoveValues(move, options = {}) {
  return listedValues(move, options);
}
function previewStage(aspect) {
  return { width: 1e3, height: 1e3 / (aspect > 0 ? aspect : 16 / 9), caption: 0 };
}
var PREVIEW_REST = [500, 900];
function cameraPreviewLength(move, ms = move.motion.duration) {
  return move.motion.role === "transition" ? PREVIEW_REST[0] + ms + PREVIEW_REST[1] : Math.max(ms, 1e3) + PREVIEW_REST[1];
}
function previewFramings(move, stage) {
  const whole = frame({ x: 0, y: 0, width: stage.width, height: stage.height }, stage);
  if (move.motion.role === "hold") return [whole, whole];
  return [whole, frame({ x: stage.width * 0.45, y: stage.height * 0.15, width: stage.width * 0.4, height: stage.height * 0.4 }, stage)];
}
function cameraPreviewView(move, values, timeMs, aspect, ms = move.motion.duration) {
  const stage = previewStage(aspect);
  const [from, to] = previewFramings(move, stage);
  const loop = cameraPreviewLength(move, ms);
  const t = (timeMs % loop + loop) % loop;
  if (move.motion.role === "hold") {
    const length = Math.max(ms, 1e3);
    return { view: move.motion.view({ from, to, u: Math.min(1, t / length), stage, ms: length }, values), stage };
  }
  const u = ms > 0 ? (t - PREVIEW_REST[0]) / ms : t < PREVIEW_REST[0] ? -1 : 1;
  const view = u < 0 ? from : move.motion.view({ from, to, u: Math.min(1, u), stage, ms }, values);
  return { view, stage };
}
function screenToScene(view, stage) {
  const cx = stage.width / 2;
  const cy = boardHeight(stage) / 2;
  const z = view.zoom;
  const toScene = [
    [1 / z, 0, -view.scrollX],
    [0, 1 / z, -view.scrollY],
    [0, 0, 1]
  ];
  const centred = (m2) => (
    // Screen point s → s − c, through m, then + c: m', in homogeneous form.
    multiply(multiply([[1, 0, cx], [0, 1, cy], [0, 0, 1]], m2), [[1, 0, -cx], [0, 1, -cy], [0, 0, 1]])
  );
  if (!isAngled(view)) return multiply(toScene, centred([[1, 0, 0], [0, 1, 0], [0, 0, 1]]));
  const a = cameraAngle(view);
  const rad = Math.PI / 180;
  const d = (a.perspective ?? DEFAULT_PERSPECTIVE) * stage.width;
  const [sr, cr] = [Math.sin((a.roll ?? 0) * rad), Math.cos((a.roll ?? 0) * rad)];
  const [st, ct] = [Math.sin((a.turn ?? 0) * rad), Math.cos((a.turn ?? 0) * rad)];
  const [sx, cx2] = [Math.sin((a.tilt ?? 0) * rad), Math.cos((a.tilt ?? 0) * rad)];
  const roll = [[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]];
  const turn = [[ct, 0, st], [0, 1, 0], [-st, 0, ct]];
  const tilt = [[1, 0, 0], [0, cx2, -sx], [0, sx, cx2]];
  const r = multiply(tilt, multiply(turn, roll));
  const n = [r[0][2], r[1][2], r[2][2]];
  const m = [
    [n[2] * d, 0, 0],
    [0, n[2] * d, 0],
    [-d * n[0], -d * n[1], 0]
  ];
  const rt = [0, 1, 2].map((i) => [r[0][i], r[1][i], r[2][i]]);
  const q = multiply(rt, m);
  const k = [q[0], q[1], [-n[0], -n[1], n[2] * d]];
  return multiply(toScene, centred(k));
}
function multiply(a, b) {
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
}
function cameraPreviewValues(move, values, timeMs, aspect, ms) {
  const { view, stage } = cameraPreviewView(move, values, timeMs, aspect, ms);
  const h = screenToScene(view, stage);
  const angle = view.blurAngle === void 0 ? void 0 : view.blurAngle * Math.PI / 180;
  return {
    uRow0: h[0],
    uRow1: h[1],
    uRow2: h[2],
    uStage: [stage.width, stage.height],
    uBlur: (view.blur ?? 0) / stage.width,
    uBlurDir: angle === void 0 ? [0, 0] : [Math.cos(angle), Math.sin(angle)]
  };
}
var CAMERA_PREVIEW_SOURCE = `// Camera preview: a picture seen through a camera move's view, blurred as it moves.
uniform sampler2D uImage; // @control filter=linear wrap=clamp label="Image"
uniform vec3 uRow0;       // @control min=-10000 max=10000 default=1,0,0 label="View row 1"
uniform vec3 uRow1;       // @control min=-10000 max=10000 default=0,1,0 label="View row 2"
uniform vec3 uRow2;       // @control min=-10000 max=10000 default=0,0,1 label="View row 3"
uniform vec2 uStage;      // @control min=1 max=10000 default=1000,562.5 label="Stage size"
uniform float uBlur;      // @control min=0 max=1 default=0 label="Blur"
uniform vec2 uBlurDir;    // @control min=-1 max=1 default=0,0 label="Blur direction"

// The picture at a point on screen (stage units, y down), cover-fitted to the stage; dark off it.
vec3 seen(vec2 s) {
  vec3 h = vec3(dot(uRow0, vec3(s, 1.0)), dot(uRow1, vec3(s, 1.0)), dot(uRow2, vec3(s, 1.0)));
  if (h.z <= 0.0) return vec3(0.04);
  vec2 uv = (h.xy / h.z) / uStage;
  vec2 size = vec2(textureSize(uImage, 0));
  float stageAspect = uStage.x / uStage.y;
  float imageAspect = size.x > 1.0 ? size.x / size.y : stageAspect;
  vec2 cover = stageAspect > imageAspect ? vec2(1.0, imageAspect / stageAspect) : vec2(stageAspect / imageAspect, 1.0);
  vec2 st = 0.5 + (uv - 0.5) * cover;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.04);
  return texture(uImage, vec2(st.x, 1.0 - st.y)).rgb;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 s = vec2(fragCoord.x, iResolution.y - fragCoord.y) * (uStage.x / iResolution.x);
  float r = uBlur * uStage.x;
  vec3 col = vec3(0.0);
  // Nine taps along the streak, or a small ring when it blurs every way.
  bool streak = dot(uBlurDir, uBlurDir) > 0.0;
  for (int i = 0; i < 9; i++) {
    float k = float(i) / 8.0 - 0.5;
    vec2 off = streak ? uBlurDir * k * 2.0 * r : r * k * vec2(cos(float(i) * 2.4), sin(float(i) * 2.4));
    col += seen(s + off);
  }
  fragColor = vec4(col / 9.0, 1.0);
}`;

export {
  boundsOf,
  overlapArea,
  areaOf,
  DEFAULT_STAGE,
  DEFAULT_PERSPECTIVE,
  MAX_TILT,
  boardHeight,
  viewAt,
  centreOf,
  frame,
  calculateFramingRect,
  isAngled,
  cameraAngle,
  between,
  cameraTransform,
  cameraBlur,
  cameraFilter,
  projectPoint,
  motionBlur,
  motionBlurAngle,
  moveBlur,
  CAMERA_STEPS,
  visibleRect,
  easeInOutCubic,
  cameraGlide,
  cameraWhipPan,
  cameraPunchZoom,
  cameraCut,
  cameraKenBurns,
  cameraCrashZoom,
  cameraHandheld,
  cameraEffects,
  getCameraMove,
  cameraMoveControls,
  cameraMoveValues,
  previewStage,
  cameraPreviewLength,
  cameraPreviewView,
  screenToScene,
  cameraPreviewValues,
  CAMERA_PREVIEW_SOURCE
};
//# sourceMappingURL=chunk-5HX5MXMS.js.map