// src/time/keyframe.ts
var EASY_EASE = {
  speed: 0,
  influence: 1 / 3
};
function bez1d(p0, p1, p2, p3, u) {
  const v = 1 - u;
  return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
}
function bez1dDerivative(p0, p1, p2, p3, u) {
  const v = 1 - u;
  return 3 * v * v * (p1 - p0) + 6 * v * u * (p2 - p1) + 3 * u * u * (p3 - p2);
}
function solveBezierU(x0, x1, x2, x3, x) {
  if (x <= x0) return 0;
  if (x >= x3) return 1;
  if (Math.abs(x1 - x3) < 1e-12 && Math.abs(x2 - x0) < 1e-12) {
    const progress = (x - x0) / (x3 - x0);
    return 0.5 + Math.cbrt((progress - 0.5) * 0.25);
  }
  let u = (x - x0) / (x3 - x0);
  for (let iter = 0; iter < 8; iter++) {
    const f = bez1d(x0, x1, x2, x3, u) - x;
    const d = bez1dDerivative(x0, x1, x2, x3, u);
    if (Math.abs(d) < 1e-12) break;
    if (Math.abs(f / d) < 1e-12) return u;
    const nextU = u - f / d;
    if (nextU < 0 || nextU > 1) break;
    u = nextU;
  }
  let lo = 0;
  let hi = 1;
  for (let iter = 0; iter < 60; iter++) {
    const mid = (lo + hi) * 0.5;
    if (bez1d(x0, x1, x2, x3, mid) < x) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) * 0.5;
}
function easeProgress(outSpeedNorm, outInfluence, inSpeedNorm, inInfluence, x) {
  const i0 = Math.min(1, Math.max(0, outInfluence));
  const i1 = Math.min(1, Math.max(0, inInfluence));
  const u = solveBezierU(0, i0, 1 - i1, 1, x);
  return bez1d(0, outSpeedNorm * i0, 1 - inSpeedNorm * i1, 1, u);
}
function evaluateKeyframeSegment(from, to, duration, t, outEase = EASY_EASE, inEase = EASY_EASE) {
  if (duration <= 0 || t <= 0) return from;
  if (t >= duration) return to;
  const delta = to - from;
  const x = t / duration;
  if (Math.abs(delta) < 1e-12) {
    return from;
  }
  const outSpeedNorm = outEase.speed * duration / delta;
  const inSpeedNorm = inEase.speed * duration / delta;
  const progress = easeProgress(outSpeedNorm, outEase.influence, inSpeedNorm, inEase.influence, x);
  return from + progress * delta;
}

// src/scene/motionpath.ts
function toVec3(p) {
  if (!p) return [0, 0, 0];
  return [p[0], p[1], p[2] ?? 0];
}
function cubicPos(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2]
  ];
}
function cubicVel(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = -3 * u * u;
  const b = 3 * u * u - 6 * u * t;
  const c = 6 * u * t - 3 * t * t;
  const d = 3 * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2]
  ];
}
function cubicAcc(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = 6 * u;
  const b = -12 * u + 6 * t;
  const c = 6 * u - 12 * t;
  const d = 6 * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2]
  ];
}
function dist3(a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
function createMotionPath(waypoints, options) {
  if (waypoints.length < 2) {
    throw new Error("SpatialMotionPath requires at least 2 waypoints.");
  }
  const closed = options?.closed ?? false;
  const segmentCount = closed ? waypoints.length : waypoints.length - 1;
  const segments = [];
  let totalLength = 0;
  for (let i = 0; i < segmentCount; i++) {
    const nextIdx = (i + 1) % waypoints.length;
    const w0 = waypoints[i];
    const w1 = waypoints[nextIdx];
    const p0 = toVec3(w0.point);
    const outT = toVec3(w0.outTangent);
    const p1 = [p0[0] + outT[0], p0[1] + outT[1], p0[2] + outT[2]];
    const p3 = toVec3(w1.point);
    const inT = toVec3(w1.inTangent);
    const p2 = [p3[0] + inT[0], p3[1] + inT[1], p3[2] + inT[2]];
    const chord = dist3(p0, p1) + dist3(p1, p2) + dist3(p2, p3);
    const stepCount = Math.max(16, Math.min(256, Math.ceil(chord / (options?.resolution ?? 2))));
    const samples = [];
    let segLen = 0;
    let prev = p0;
    samples.push({ t: 0, s: 0, pos: p0 });
    for (let k = 1; k <= stepCount; k++) {
      const t = k / stepCount;
      const pos = cubicPos(p0, p1, p2, p3, t);
      segLen += dist3(prev, pos);
      samples.push({ t, s: segLen, pos });
      prev = pos;
    }
    segments.push({
      p0,
      p1,
      p2,
      p3,
      length: segLen,
      samples
    });
    totalLength += segLen;
  }
  return {
    waypoints,
    closed,
    totalLength,
    segments
  };
}
function sampleMotionPath(path, distanceFraction) {
  const clampedFraction = Math.max(0, Math.min(1, distanceFraction));
  const targetDistance = clampedFraction * path.totalLength;
  if (path.totalLength === 0) {
    const p = toVec3(path.waypoints[0].point);
    return {
      position: p,
      tangent: [1, 0, 0],
      heading: 0,
      normal: [0, 1, 0],
      curvature: 0,
      distance: 0
    };
  }
  let accumulated = 0;
  let targetSeg = path.segments[0];
  let segDistance = targetDistance;
  for (const seg of path.segments) {
    if (accumulated + seg.length >= targetDistance || seg === path.segments[path.segments.length - 1]) {
      targetSeg = seg;
      segDistance = Math.max(0, Math.min(seg.length, targetDistance - accumulated));
      break;
    }
    accumulated += seg.length;
  }
  const samples = targetSeg.samples;
  let low = 0;
  let high = samples.length - 1;
  while (low <= high) {
    const mid = low + high >> 1;
    if (samples[mid].s < segDistance) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  const idx = Math.max(0, Math.min(samples.length - 2, high));
  const s0 = samples[idx];
  const s1 = samples[idx + 1];
  const segRange = s1.s - s0.s;
  const factor = segRange > 1e-7 ? (segDistance - s0.s) / segRange : 0;
  const t = s0.t + factor * (s1.t - s0.t);
  const pos = cubicPos(targetSeg.p0, targetSeg.p1, targetSeg.p2, targetSeg.p3, t);
  const vel = cubicVel(targetSeg.p0, targetSeg.p1, targetSeg.p2, targetSeg.p3, t);
  const acc = cubicAcc(targetSeg.p0, targetSeg.p1, targetSeg.p2, targetSeg.p3, t);
  const speed = Math.sqrt(vel[0] * vel[0] + vel[1] * vel[1] + vel[2] * vel[2]);
  const safeSpeed = speed > 1e-6 ? speed : 1;
  const tangent = [vel[0] / safeSpeed, vel[1] / safeSpeed, vel[2] / safeSpeed];
  const heading = Math.atan2(tangent[1], tangent[0]);
  const normal = [-tangent[1], tangent[0], 0];
  const cx = vel[1] * acc[2] - vel[2] * acc[1];
  const cy = vel[2] * acc[0] - vel[0] * acc[2];
  const cz = vel[0] * acc[1] - vel[1] * acc[0];
  const crossMag = Math.sqrt(cx * cx + cy * cy + cz * cz);
  const curvature = crossMag / (safeSpeed * safeSpeed * safeSpeed);
  return {
    position: pos,
    tangent,
    heading,
    normal,
    curvature,
    distance: targetDistance
  };
}
function sampleMotionPathAtTime(path, time, duration, ease) {
  const distanceFraction = evaluateKeyframeSegment(
    0,
    1,
    duration,
    time,
    ease?.easeOut,
    ease?.easeIn
  );
  return sampleMotionPath(path, distanceFraction);
}

// src/time/noise.ts
var GOLDEN_GAMMA = 0x9e3779b97f4a7c15n;
var MULT1 = 0xbf58476d1ce4e5b9n;
var MULT2 = 0x94d049bb133111ebn;
var MASK64 = 0xffffffffffffffffn;
var BASE_MIX = 0x2545f4914f6cdd1dn;
var POW2_53 = 9007199254740992;
function hash64(x) {
  let v = x + GOLDEN_GAMMA & MASK64;
  v = (v ^ v >> 30n) * MULT1 & MASK64;
  v = (v ^ v >> 27n) * MULT2 & MASK64;
  return (v ^ v >> 31n) & MASK64;
}
function mixSeeds(parts) {
  let h = BASE_MIX;
  for (const p of parts) {
    const val = typeof p === "bigint" ? p : BigInt(Math.floor(p));
    h = hash64(h ^ hash64(val & MASK64));
  }
  return h;
}
function unitFloat(seed) {
  const s = typeof seed === "bigint" ? seed : BigInt(Math.floor(seed));
  const hashed = hash64(s);
  const shifted = Number(hashed >> 11n);
  return shifted / POW2_53;
}
function quinticFade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}
function lattice(seed, i) {
  const mixed = seed ^ hash64(i & MASK64);
  return unitFloat(mixed) * 2 - 1;
}
function noise1d(seed, x) {
  if (!Number.isFinite(x)) return 0;
  const s = typeof seed === "bigint" ? seed : BigInt(Math.floor(seed));
  const floorX = Math.floor(x);
  const u = quinticFade(x - floorX);
  const i = BigInt(Math.floor(floorX));
  const a = lattice(s, i);
  const b = lattice(s, i + 1n);
  return a + (b - a) * u;
}
function fractalWiggle(freq, amp, octaves = 3, ampMult = 0.5, t = 0, seed = 42, dimension = 0) {
  const oct = Math.max(1, Math.min(16, Math.floor(octaves)));
  let currentAmp = amp;
  let currentFreq = freq;
  let sum = 0;
  const baseSeed = BigInt(seed);
  for (let k = 0; k < oct; k++) {
    const s = mixSeeds([baseSeed, BigInt(dimension), BigInt(k)]);
    const phaseOffset = unitFloat(s) * 1e3;
    sum += currentAmp * noise1d(s, currentFreq * t + phaseOffset);
    currentAmp *= ampMult;
    currentFreq *= 2;
  }
  return sum;
}

// src/scene/behavior.ts
var BEHAVIOR_TYPES = ["oscillate", "ramp", "rate", "wriggle", "overshoot", "throw", "path"];
var paths = /* @__PURE__ */ new WeakMap();
function pathOf(behavior) {
  let path = paths.get(behavior);
  if (!path) {
    path = createMotionPath(behavior.waypoints, { closed: behavior.closed });
    paths.set(behavior, path);
  }
  return path;
}
function behaviorProps(behavior, elapsedSec, durationSec, base) {
  if (behavior.type === "path") {
    const sample = sampleMotionPathAtTime(pathOf(behavior), Math.max(0, elapsedSec), durationSec, { easeOut: behavior.easeOut, easeIn: behavior.easeIn });
    const w = typeof base.width === "number" ? base.width : 0;
    const h = typeof base.height === "number" ? base.height : 0;
    return {
      x: sample.position[0] - w / 2,
      y: sample.position[1] - h / 2,
      ...behavior.orient ? { rotation: sample.heading * 180 / Math.PI } : {}
    };
  }
  const start = base[behavior.property];
  return { [behavior.property]: evaluateBehavior(behavior, elapsedSec, durationSec, typeof start === "number" ? start : 0) };
}
function evaluateWriggle(t, freq, amount, octaves = 3, seed = 42) {
  return fractalWiggle(freq, amount, octaves, 0.5, t, seed, 0);
}
function evaluateBehavior(behavior, elapsedSec, durationSec, baseValue = 0) {
  const t = Math.max(0, elapsedSec);
  switch (behavior.type) {
    case "oscillate": {
      const freq = behavior.frequency;
      const phase = behavior.phase ?? 0;
      const angle = 2 * Math.PI * freq * t + phase;
      let waveVal = 0;
      switch (behavior.wave) {
        case "square":
          waveVal = Math.sin(angle) >= 0 ? 1 : -1;
          break;
        case "triangle":
          waveVal = 2 / Math.PI * Math.asin(Math.sin(angle));
          break;
        case "sawtooth": {
          const norm = angle / (2 * Math.PI) % 1;
          waveVal = 2 * (norm < 0 ? norm + 1 : norm) - 1;
          break;
        }
        case "sine":
        default:
          waveVal = Math.sin(angle);
          break;
      }
      const offset = waveVal * behavior.amplitude;
      return behavior.center !== void 0 ? behavior.center + offset : baseValue + offset;
    }
    case "ramp": {
      const from = behavior.from ?? baseValue;
      const to = behavior.to;
      const p = durationSec > 0 ? Math.min(1, Math.max(0, t / durationSec)) : 1;
      let eased = p;
      switch (behavior.ease) {
        case "easeIn":
          eased = p * p;
          break;
        case "easeOut":
          eased = p * (2 - p);
          break;
        case "easeInOut":
          eased = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
          break;
        case "linear":
        default:
          eased = p;
          break;
      }
      return from + (to - from) * eased;
    }
    case "rate": {
      return baseValue + behavior.rate * t;
    }
    case "wriggle": {
      const wander = evaluateWriggle(
        t,
        behavior.frequency,
        behavior.amount,
        behavior.octaves ?? 3,
        behavior.seed ?? 42
      );
      return baseValue + wander;
    }
    case "overshoot": {
      const from = behavior.startValue ?? baseValue;
      const target = behavior.targetValue;
      const cycles = behavior.cycles ?? 3;
      const damping = behavior.damping ?? 4;
      if (durationSec <= 0) return target;
      const p = Math.min(1, t / durationSec);
      if (p >= 1) return target;
      const envelope = Math.exp(-damping * p);
      const oscillation = Math.cos(cycles * Math.PI * p);
      const progress = 1 - envelope * oscillation;
      return from + (target - from) * progress;
    }
    case "path":
      return baseValue;
    case "throw": {
      const v0 = behavior.initialVelocity;
      const k = Math.max(1e-3, behavior.friction ?? 2);
      const displacement = v0 / k * (1 - Math.exp(-k * t));
      return baseValue + displacement;
    }
  }
}

// src/vector/motion.ts
var EASES = {
  linear: (t) => t,
  "in-out": (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
  out: (t) => 1 - (1 - t) ** 3
};
var SPRING_DEFAULTS = { mass: 1, stiffness: 170, damping: 26, velocity: 0 };
var finite = (n, fallback) => typeof n === "number" && Number.isFinite(n) ? n : fallback;
function springSetup(spring) {
  const stiffness = Math.max(1e-6, finite(spring.stiffness, SPRING_DEFAULTS.stiffness));
  const damping = Math.max(0, finite(spring.damping, SPRING_DEFAULTS.damping));
  const mass = Math.max(1e-6, finite(spring.mass, SPRING_DEFAULTS.mass));
  return {
    w0: Math.sqrt(stiffness / mass),
    zeta: damping / (2 * Math.sqrt(stiffness * mass)),
    v0: -finite(spring.velocity, SPRING_DEFAULTS.velocity)
  };
}
function springProgress(spring, seconds) {
  const { w0, zeta, v0 } = springSetup(spring);
  const t = Math.max(0, seconds);
  let x;
  if (zeta < 1 - 1e-6) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    x = Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 + v0) / wd * Math.sin(wd * t));
  } else if (zeta <= 1 + 1e-6) {
    x = Math.exp(-w0 * t) * (1 + (w0 + v0) * t);
  } else {
    const r = Math.sqrt(zeta * zeta - 1);
    const s1 = -w0 * (zeta - r);
    const s2 = -w0 * (zeta + r);
    const c2 = (v0 - s1) / (s2 - s1);
    const c1 = 1 - c2;
    x = c1 * Math.exp(s1 * t) + c2 * Math.exp(s2 * t);
  }
  return 1 - x;
}
function isSpringEase(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  const spring = value.spring;
  if (keys.length !== 1 || keys[0] !== "spring" || !spring || typeof spring !== "object" || Array.isArray(spring)) return false;
  return Object.entries(spring).every(
    ([k, v]) => k in SPRING_DEFAULTS && (v === void 0 || typeof v === "number" && Number.isFinite(v))
  );
}
function isCubicBezier(value) {
  return Array.isArray(value) && value.length === 4 && value.every((n) => typeof n === "number" && Number.isFinite(n)) && value[0] >= 0 && value[0] <= 1 && value[2] >= 0 && value[2] <= 1;
}
var isSvgEase = (value) => typeof value === "string" && value in EASES || isCubicBezier(value) || isSpringEase(value);
var bezierCache = /* @__PURE__ */ new Map();
function cubicBezierEase([x1, y1, x2, y2]) {
  const key = `${x1},${y1},${x2},${y2}`;
  const hit = bezierCache.get(key);
  if (hit) return hit;
  const at = (a, b, s) => 3 * a * (1 - s) ** 2 * s + 3 * b * (1 - s) * s * s + s ** 3;
  const slope = (a, b, s) => 3 * a * (1 - s) ** 2 + 6 * (b - a) * (1 - s) * s + 3 * (1 - b) * s * s;
  const fn = (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i = 0; i < 8; i++) {
      const dx = at(x1, x2, s) - t;
      if (Math.abs(dx) < 1e-7) return at(y1, y2, s);
      const d = slope(x1, x2, s);
      if (Math.abs(d) < 1e-6) break;
      s -= dx / d;
    }
    let [lo, hi] = [0, 1];
    s = t;
    for (let i = 0; i < 40; i++) {
      const x = at(x1, x2, s);
      if (Math.abs(x - t) < 1e-7) break;
      if (x < t) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return at(y1, y2, s);
  };
  if (bezierCache.size > 256) bezierCache.clear();
  bezierCache.set(key, fn);
  return fn;
}
function easeFunction(ease, fallback = "in-out", ms = STEP_MS) {
  if (ease === void 0) return EASES[fallback];
  if (typeof ease === "string") return EASES[ease];
  if (isCubicBezier(ease)) return cubicBezierEase(ease);
  const spring = ease.spring;
  return (t) => !(t > 0) ? 0 : t >= 1 ? 1 : springProgress(spring, t * Math.max(0, ms) / 1e3);
}
var STEP_MS = 800;
var clamp01 = (t) => t < 0 ? 0 : t > 1 ? 1 : t;
function stepStart(steps, step) {
  if (step <= 0) return 0;
  return steps[step - 1];
}
var changeCycles = (repeat) => typeof repeat === "number" && Number.isInteger(repeat) && repeat >= 1 ? repeat : 1;
function changeLength(timing) {
  return (timing.ms ?? STEP_MS) * changeCycles(timing.repeat);
}
function changeTime(timing, elapsed) {
  const ms = timing.ms ?? STEP_MS;
  const cycles = changeCycles(timing.repeat);
  const total = ms * cycles;
  let at = elapsed >= total ? total : Math.max(0, elapsed);
  if (timing.strobe && timing.strobe > 0 && at < total) at = Math.floor(at * timing.strobe / 1e3) / timing.strobe * 1e3;
  let cycle = cycles - 1;
  let u = 1;
  if (ms > 0 && at < total) {
    cycle = Math.floor(at / ms);
    u = (at - cycle * ms) / ms;
  } else if (!(ms > 0) && elapsed < 0) u = 0;
  return timing.alternate && cycle % 2 === 1 ? 1 - u : u;
}
function stepProgress(steps, timeMs, step, options = {}) {
  const start = stepStart(steps, step);
  if (start === void 0) return 0;
  const elapsed = timeMs - (start + (options.delay ?? 0));
  if (elapsed < 0) return 0;
  return easeFunction(options.ease, "in-out", options.ms ?? STEP_MS)(changeTime(options, elapsed));
}
var SVG_BEHAVIORS = ["pulse", "oscillate", "wriggle", "overshoot"];
var WRIGGLE_EDGE = 0.15;
function behaviorProgress(behavior, t, index = 0, ms = STEP_MS) {
  switch (behavior.type) {
    case "pulse":
      return evaluateBehavior({ type: "oscillate", target: "", property: "", amplitude: 0.5, frequency: behavior.count ?? 1, phase: -Math.PI / 2, center: 0.5 }, t, 1);
    case "oscillate": {
      const wave = evaluateBehavior({ type: "oscillate", target: "", property: "", wave: behavior.wave, amplitude: 1, frequency: behavior.count ?? 1, center: 0 }, t, 1);
      const decay = behavior.decay ?? 0;
      return decay > 0 ? wave * Math.max(0, 1 - t) ** decay : wave;
    }
    case "wriggle": {
      const edge = quinticFade(Math.min(1, Math.max(0, Math.min(t, 1 - t) / WRIGGLE_EDGE)));
      if (edge === 0) return 0;
      return edge * fractalWiggle(behavior.frequency ?? 2, 1, behavior.octaves ?? 2, 0.5, t * ms / 1e3, behavior.seed ?? 42, index);
    }
    case "overshoot":
      return evaluateBehavior({ type: "overshoot", target: "", property: "", targetValue: 1, startValue: 0, cycles: behavior.cycles, damping: behavior.damping }, t, 1);
  }
}
function behaviorIssues(behavior) {
  const b = behavior ?? {};
  if (typeof behavior !== "object" || !SVG_BEHAVIORS.includes(b.type))
    return [`\`behavior\` is {type: ${SVG_BEHAVIORS.join(" | ")}, \u2026}`];
  const issues = [];
  const positive = (name) => {
    if (b[name] !== void 0 && !(typeof b[name] === "number" && b[name] > 0 && Number.isFinite(b[name])))
      issues.push(`\`behavior.${name}\` is a number above 0`);
  };
  const atLeastZero = (name) => {
    if (b[name] !== void 0 && !(typeof b[name] === "number" && b[name] >= 0 && Number.isFinite(b[name])))
      issues.push(`\`behavior.${name}\` is a number, 0 or more`);
  };
  if (b.type === "pulse") positive("count");
  if (b.type === "oscillate") {
    positive("count");
    atLeastZero("decay");
    if (b.wave !== void 0 && !["sine", "triangle", "square", "sawtooth"].includes(b.wave))
      issues.push("`behavior.wave` is sine, triangle, square or sawtooth");
  }
  if (b.type === "wriggle") {
    positive("frequency");
    if (b.octaves !== void 0 && !(Number.isInteger(b.octaves) && b.octaves >= 1 && b.octaves <= 8))
      issues.push("`behavior.octaves` is a whole number from 1 to 8");
    if (b.seed !== void 0 && !Number.isSafeInteger(b.seed)) issues.push("`behavior.seed` is a whole number");
  }
  if (b.type === "overshoot") {
    positive("cycles");
    atLeastZero("damping");
  }
  return issues;
}
var SCRAMBLE_MS = 50;
function writtenText(text, u, options = {}) {
  const letters = Array.from(text);
  const shown = Math.round(clamp01(u) * letters.length);
  let out = letters.slice(0, shown).join("");
  const pool = Array.from(options.scramble ?? "");
  if (pool.length) {
    const tick = Math.floor((options.timeMs ?? 0) / SCRAMBLE_MS);
    for (let i = shown; i < letters.length; i++)
      out += /\s/.test(letters[i]) ? letters[i] : pool[Math.floor(noise(i, tick) * pool.length)];
  }
  return shown < letters.length && options.caret ? out + options.caret : out;
}
function noise(i, tick) {
  const x = Math.sin(i * 127.1 + tick * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
var SVG_PICTURE = "";
var NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
var HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
function rgb(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
var round = (n) => Math.round(n * 1e3) / 1e3;
function lerpAttr(a, b, u) {
  const at = typeof u === "number" ? () => u : u;
  if (typeof a === "number" && typeof b === "number") return String(round(a + (b - a) * at(0)));
  const sa = String(a);
  const sb = String(b);
  if (HEX.test(sa) && HEX.test(sb)) {
    const [ca, cb] = [rgb(sa), rgb(sb)];
    const k = at(0);
    return `#${ca.map(
      (c, i) => Math.min(255, Math.max(0, Math.round(c + (cb[i] - c) * k))).toString(16).padStart(2, "0")
    ).join("")}`;
  }
  const na = sa.match(NUMBER) ?? [];
  const nb = sb.match(NUMBER) ?? [];
  if (na.length && na.length === nb.length && sa.replace(NUMBER, "#") === sb.replace(NUMBER, "#")) {
    let i = 0;
    return sa.replace(NUMBER, () => {
      const v = Number(na[i]) + (Number(nb[i]) - Number(na[i])) * at(i);
      i++;
      return String(round(v));
    });
  }
  return at(0) < 0.5 ? sa : sb;
}
function formatCount(value, options = {}) {
  const n = value.toFixed(options.decimals ?? 0);
  return (options.format ?? "{n}").replace("{n}", n);
}
function changeProgress(anim, steps, timeMs) {
  if (!anim.behavior) {
    const u = stepProgress(steps, timeMs, anim.step ?? 0, anim);
    return () => u;
  }
  const t = stepProgress(steps, timeMs, anim.step ?? 0, { ...anim, ease: anim.ease ?? "linear" });
  const behavior = anim.behavior;
  const ms = anim.ms ?? STEP_MS;
  return (index) => behaviorProgress(behavior, t, index, ms);
}
var startOf = (a, steps) => {
  const s = stepStart(steps, a.step ?? 0);
  return s === void 0 ? Infinity : s + (a.delay ?? 0);
};
function svgFrame(animations, steps, timeMs) {
  const tracks = /* @__PURE__ */ new Map();
  const add = (prop, anim, index) => {
    const key = `${prop === "view" ? SVG_PICTURE : anim.id}\0${prop}`;
    const list = tracks.get(key) ?? [];
    list.push({ anim, start: startOf(anim, steps), index });
    tracks.set(key, list);
  };
  animations.forEach((a, i) => {
    for (const name of Object.keys(a.attrs ?? {})) add(`@${name}`, a, i);
    if (a.draw) add("draw", a, i);
    if (a.count) add("count", a, i);
    if (a.write !== void 0) add("count", a, i);
    if (a.solo !== void 0) add("solo", a, i);
    if (a.view !== void 0) add("view", a, i);
    if (a.along) add("along", a, i);
  });
  const frames = /* @__PURE__ */ new Map();
  for (const [key, list] of tracks) {
    list.sort((x, y) => x.start - y.start || x.index - y.index);
    const [id, prop] = key.split("\0");
    const started = list.filter((c) => c.start <= timeMs);
    const current = started[started.length - 1];
    const anim = (current ?? list[0]).anim;
    const progress = current ? changeProgress(anim, steps, timeMs) : () => 0;
    const u = progress(0);
    const frame = frames.get(id) ?? { attrs: {} };
    if (prop === "view") {
      const before = current ? list[list.indexOf(current) - 1] : void 0;
      frame.view = { from: before?.anim.view ?? null, to: anim.view, u };
    } else if (prop === "along") {
      const [a, b] = anim.at ?? [0, 1];
      frame.along = { path: anim.along, at: a + (b - a) * u, ...anim.orient && { orient: true } };
    } else if (prop === "solo") {
      frame.solo = anim.solo;
    } else if (prop.startsWith("@")) {
      const [a, b] = anim.attrs[prop.slice(1)];
      frame.attrs[prop.slice(1)] = lerpAttr(a, b, progress);
    } else if (prop === "draw") {
      const [a, b] = anim.draw === true ? [0, 1] : anim.draw;
      frame.draw = a + (b - a) * u;
    } else if (anim.write !== void 0) {
      frame.text = writtenText(anim.write, u, { scramble: anim.scramble, caret: anim.caret, timeMs });
    } else {
      const [a, b] = anim.count;
      frame.text = formatCount(a + (b - a) * u, anim);
    }
    frames.set(id, frame);
  }
  return frames;
}
function svgOpeningTag(markup) {
  const end = markup.indexOf(">");
  return end < 0 ? markup : markup.slice(0, end + 1);
}
function svgMotionIssues(motion) {
  const issues = [];
  const m = motion ?? {};
  const svg = typeof m.svg === "string" ? m.svg.trim() : "";
  if (!svg) return ["`svg` needs the picture's markup: one <svg> element"];
  if (!/^<svg[\s>]/i.test(svg) || !svg.toLowerCase().endsWith("</svg>"))
    issues.push("`svg` must be one <svg>\u2026</svg> element");
  if (!/\sviewBox\s*=/i.test(svgOpeningTag(svg)))
    issues.push("the <svg> needs a `viewBox`, so it scales to where it is placed");
  if (/<script|<foreignObject|\son\w+\s*=/i.test(svg))
    issues.push("`svg` cannot have scripts, event handlers or <foreignObject>");
  if (/<(animate|animateTransform|animateMotion|set)[\s/>]/i.test(svg))
    issues.push(
      "`svg` cannot animate itself (<animate>, <animateTransform>, <animateMotion>, <set>): give changes in `animate`, so every frame is a function of time"
    );
  if (/(?:href|src)\s*=\s*["'](?!#|data:image\/)/i.test(svg))
    issues.push("`svg` cannot link outside itself (only #ids and data:image URLs)");
  const ids = new Set([...svg.matchAll(/\sid\s*=\s*["']([^"']+)["']/g)].map((x) => x[1]));
  if (m.animate !== void 0 && !Array.isArray(m.animate)) issues.push("`animate` must be a list");
  (Array.isArray(m.animate) ? m.animate : []).forEach((a, i) => {
    const where = `animate[${i}]`;
    if (!a || typeof a !== "object") return void issues.push(`${where} is not an animation`);
    if (typeof a.id !== "string") {
      if (a.view === void 0) return void issues.push(`${where} needs an \`id\``);
    } else if (!ids.has(a.id))
      issues.push(`${where}: there is no element with id "${a.id}" in the SVG`);
    if (a.step !== void 0 && !(Number.isInteger(a.step) && a.step >= 0))
      issues.push(`${where}: \`step\` is a whole number, 0 or more`);
    if (a.ms !== void 0 && !(a.ms >= 0)) issues.push(`${where}: \`ms\` must be 0 or more`);
    if (a.delay !== void 0 && !(a.delay >= 0))
      issues.push(`${where}: \`delay\` must be 0 or more`);
    if (a.ease !== void 0 && !isSvgEase(a.ease)) {
      const spring = a.ease.spring;
      issues.push(
        spring !== void 0 ? `${where}: \`ease.spring\` is {mass?, stiffness?, damping?, velocity?}, each a number (defaults 1, 170, 26, 0)` : `${where}: \`ease\` is one of ${Object.keys(EASES).join(", ")}, a cubic-bezier [x1, y1, x2, y2] with x1 and x2 from 0 to 1, or {spring: {mass?, stiffness?, damping?, velocity?}}`
      );
    }
    if (a.repeat !== void 0 && !(Number.isInteger(a.repeat) && a.repeat >= 1))
      issues.push(`${where}: \`repeat\` is a whole number of cycles, 1 or more (it was ${JSON.stringify(a.repeat)})`);
    if (a.alternate !== void 0 && typeof a.alternate !== "boolean")
      issues.push(`${where}: \`alternate\` is true or false`);
    if (a.strobe !== void 0 && !(typeof a.strobe === "number" && a.strobe > 0 && Number.isFinite(a.strobe)))
      issues.push(`${where}: \`strobe\` is frames a second, above 0 (12 holds each frame for two at 24 fps)`);
    if (!a.attrs && !a.draw && !a.count && a.write === void 0 && a.view === void 0 && !a.along && a.solo === void 0)
      issues.push(
        `${where} changes nothing: give \`attrs\`, \`draw\`, \`count\`, \`write\`, \`view\`, \`along\` or \`solo\``
      );
    if (a.solo !== void 0 && !(Number.isInteger(a.solo) && a.solo >= 0))
      issues.push(`${where}: \`solo\` is an index (whole number, 0 or more)`);
    if (a.view !== void 0) {
      const box = a.view;
      if (typeof box === "string") {
        if (!ids.has(box))
          issues.push(`${where}: \`view\` frames "${box}", which is not an id in the SVG`);
      } else if (!Array.isArray(box) || box.length !== 4 || !box.every((n) => Number.isFinite(n)) || !(box[2] > 0 && box[3] > 0))
        issues.push(
          `${where}: \`view\` is [x, y, width, height] (width and height above 0) or an element's id`
        );
    }
    if (a.along !== void 0) {
      if (typeof a.along !== "string" || !ids.has(a.along))
        issues.push(`${where}: \`along\` is the id of a path in the SVG`);
      if (typeof a.id !== "string")
        issues.push(`${where}: \`along\` moves an element: give its \`id\``);
    }
    if (a.orient !== void 0 && (typeof a.orient !== "boolean" || a.along === void 0))
      issues.push(`${where}: \`orient\` is true or false, and goes with \`along\``);
    if (a.behavior !== void 0) for (const issue of behaviorIssues(a.behavior)) issues.push(`${where}: ${issue}`);
    if (a.tag !== void 0 && typeof a.tag !== "string") issues.push(`${where}: \`tag\` is a string`);
    if (a.at !== void 0 && !(Array.isArray(a.at) && a.at.length === 2 && a.at.every((v) => v >= 0 && v <= 1)))
      issues.push(`${where}: \`at\` is [from, to] between 0 and 1`);
    for (const [name, pair] of Object.entries(a.attrs ?? {}))
      if (!Array.isArray(pair) || pair.length !== 2)
        issues.push(`${where}: \`attrs.${name}\` is [from, to]`);
    if (Array.isArray(a.draw) && a.draw.some((v) => !(v >= 0 && v <= 1)))
      issues.push(`${where}: \`draw\` is true or [from, to] between 0 and 1`);
    if (a.count !== void 0 && !(Array.isArray(a.count) && a.count.length === 2))
      issues.push(`${where}: \`count\` is [from, to]`);
    if (a.write !== void 0 && typeof a.write !== "string")
      issues.push(`${where}: \`write\` is the text to write`);
    if ((a.scramble !== void 0 || a.caret !== void 0) && a.write === void 0)
      issues.push(`${where}: \`scramble\` and \`caret\` go with \`write\``);
  });
  return issues;
}

export {
  BEHAVIOR_TYPES,
  behaviorProps,
  isSvgEase,
  changeLength,
  SVG_PICTURE,
  lerpAttr,
  formatCount,
  svgFrame,
  svgOpeningTag,
  svgMotionIssues
};
//# sourceMappingURL=chunk-K7ZUCJ7V.js.map