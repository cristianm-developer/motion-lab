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
function noise3d(x, y, z, seed = 0) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    return 0;
  }
  const s = typeof seed === "bigint" ? seed : BigInt(Math.floor(seed));
  const fx = Math.floor(x);
  const fy = Math.floor(y);
  const fz = Math.floor(z);
  const u = quinticFade(x - fx);
  const v = quinticFade(y - fy);
  const w = quinticFade(z - fz);
  const ix = BigInt(fx);
  const iy = BigInt(fy);
  const iz = BigInt(fz);
  const g = (dx, dy, dz) => {
    const combined = mixSeeds([s, ix + dx, iy + dy, iz + dz]);
    return unitFloat(combined) * 2 - 1;
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const x00 = lerp(g(0n, 0n, 0n), g(1n, 0n, 0n), u);
  const x10 = lerp(g(0n, 1n, 0n), g(1n, 1n, 0n), u);
  const x01 = lerp(g(0n, 0n, 1n), g(1n, 0n, 1n), u);
  const x11 = lerp(g(0n, 1n, 1n), g(1n, 1n, 1n), u);
  const y0 = lerp(x00, x10, v);
  const y1 = lerp(x01, x11, v);
  return lerp(y0, y1, w);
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

export {
  EASY_EASE,
  bez1d,
  bez1dDerivative,
  solveBezierU,
  easeProgress,
  evaluateKeyframeSegment,
  hash64,
  mixSeeds,
  unitFloat,
  quinticFade,
  noise1d,
  noise3d,
  fractalWiggle,
  createMotionPath,
  sampleMotionPath,
  sampleMotionPathAtTime,
  BEHAVIOR_TYPES,
  behaviorProps,
  evaluateBehavior
};
//# sourceMappingURL=chunk-CRFXIIZB.js.map