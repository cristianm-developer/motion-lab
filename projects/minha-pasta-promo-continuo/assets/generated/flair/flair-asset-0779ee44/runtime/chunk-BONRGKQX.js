import {
  flatten
} from "./chunk-KSOQVLHT.js";

// src/shader/path.ts
var MAX_PATH_POINTS = 1024;
var PATH_CHUNK = 16;
var PATH_FITS = ["contain", "cover", "none"];
function pathProblem(value) {
  if (typeof value === "string") {
    if (!/^\s*[Mm]/.test(value)) return 'takes SVG path data starting with a move, like "M 10 80 C 40 10 65 10 95 80", or a list of points [x0, y0, x1, y1, \u2026] in pixels';
    let rings;
    try {
      rings = flatten(value);
    } catch (e) {
      return `takes SVG path data, and this does not parse: ${e.message}`;
    }
    return lengthOf(rings.map(closedPoints)) > 0 ? null : "takes a path with some length; this one has every point in the same place";
  }
  if (Array.isArray(value)) {
    if (!value.every((x) => typeof x === "number" && Number.isFinite(x))) return "takes a list of numbers [x0, y0, x1, y1, \u2026] (pixels from the top left)";
    if (value.length < 4 || value.length % 2) return `takes an even list of at least 4 numbers [x0, y0, x1, y1, \u2026], not ${value.length}`;
    return lengthOf([pairs(value)]) > 0 ? null : "takes a path with some length; these points are all in the same place";
  }
  return 'takes SVG path data like "M 10 80 C 40 10 65 10 95 80", or a list of points [x0, y0, x1, y1, \u2026] in pixels';
}
function pathTexture(value, fit = "contain", margin = 0.1) {
  if (pathProblem(value)) return void 0;
  const pieces = (typeof value === "string" ? flatten(value).map(closedPoints) : [pairs(value)]).filter((p) => lengthOf([p]) > 0);
  const length = lengthOf(pieces);
  const vertices = pieces.reduce((n, p) => n + p.length, 0);
  const budget = Math.max(2 * pieces.length, Math.min(MAX_PATH_POINTS, Math.max(64, Math.ceil(vertices / 4))));
  const spacing = length / Math.max(1, budget - pieces.length);
  const points = [];
  let along = 0;
  for (const piece of pieces) {
    const own = lengthOf([piece]);
    const n = Math.max(2, Math.min(MAX_PATH_POINTS - points.length - 2 * (pieces.length - 1 - pieces.indexOf(piece)), Math.round(own / spacing) + 1));
    for (let i = 0; i < n; i++) {
      const [x, y] = pointAlong(piece, own * i / (n - 1));
      points.push([x, y, along + own * i / (n - 1), i === 0 ? 0 : 1]);
    }
    along += own;
  }
  const chunks = Math.ceil((points.length - 1) / PATH_CHUNK);
  const width = Math.max(points.length, 3 + chunks);
  const data = new Float32Array(width * 2 * 4);
  points.forEach((p, i) => data.set(p, i * 4));
  const row = width * 4;
  const box = (from, to) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = from; i <= to; i++) {
      const [x, y] = points[i];
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    return [x0, y0, x1, y1];
  };
  const all = box(0, points.length - 1);
  data.set([points.length, length, chunks, fit === "none" || typeof value !== "string" ? 0 : fit === "contain" ? 1 : 2], row);
  data.set(all, row + 4);
  data.set([margin, 0, 0, 0], row + 8);
  for (let c = 0; c < chunks; c++) data.set(box(c * PATH_CHUNK, Math.min((c + 1) * PATH_CHUNK, points.length - 1)), row + (3 + c) * 4);
  return { data, width, height: 2, points: points.length, pieces: pieces.length, length, bounds: [all[0], all[1], all[2] - all[0], all[3] - all[1]] };
}
function pathPlacement(path, width, height) {
  const fit = path.data[path.width * 4 + 3];
  const margin = path.data[path.width * 4 + 8];
  const [x, y, w, h] = path.bounds;
  if (fit === 0) return { scale: 1, box: [x, y, w, h] };
  const m = margin * Math.min(width, height);
  const sx = (width - 2 * m) / Math.max(w, 1e-6);
  const sy = (height - 2 * m) / Math.max(h, 1e-6);
  const scale = w < 1e-6 ? sy : h < 1e-6 ? sx : fit === 1 ? Math.min(sx, sy) : Math.max(sx, sy);
  return { scale, box: [width / 2 - w / 2 * scale, height / 2 - h / 2 * scale, w * scale, h * scale] };
}
var pairs = (list) => Array.from({ length: list.length / 2 }, (_, i) => [list[2 * i], list[2 * i + 1]]);
var closedPoints = (ring) => ring.closed && ring.points.length > 1 ? [...ring.points, ring.points[0]] : ring.points;
function lengthOf(pieces) {
  let sum = 0;
  for (const p of pieces) for (let i = 1; i < p.length; i++) sum += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return sum;
}
function pointAlong(piece, at) {
  let left = at;
  for (let i = 1; i < piece.length; i++) {
    const a = piece[i - 1], b = piece[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= l && l > 0) return [a[0] + (b[0] - a[0]) * left / l, a[1] + (b[1] - a[1]) * left / l];
    left -= l;
  }
  return piece[piece.length - 1];
}
var KEPT = 16;
var uploaded = /* @__PURE__ */ new WeakMap();
function bindPathTexture(gl, value, fit, margin) {
  const key = `${fit} ${margin} ${typeof value === "string" ? value : `[${value.join(",")}]`}`;
  let kept = uploaded.get(gl);
  if (!kept) uploaded.set(gl, kept = /* @__PURE__ */ new Map());
  const existing = kept.get(key);
  if (existing && gl.isTexture(existing)) {
    kept.delete(key);
    kept.set(key, existing);
    gl.bindTexture(gl.TEXTURE_2D, existing);
    return existing;
  }
  const packed = pathTexture(value, fit, margin);
  if (!packed) {
    gl.bindTexture(gl.TEXTURE_2D, null);
    return null;
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, packed.width, packed.height, 0, gl.RGBA, gl.FLOAT, packed.data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  kept.delete(key);
  kept.set(key, texture);
  for (const [old, t] of kept) {
    if (kept.size <= KEPT) break;
    gl.deleteTexture(t);
    kept.delete(old);
  }
  return texture;
}
function pathPageData(value, fit, margin) {
  const packed = pathTexture(value, fit, margin);
  return packed ? { width: packed.width, data: Array.from(packed.data, (v) => Math.round(v * 1e3) / 1e3) } : null;
}
var PAGE_PATH_TEXTURE = `function pathTexture(gl, unit, path) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (path) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, path.width, 2, 0, gl.RGBA, gl.FLOAT, new Float32Array(path.data));
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
  return t;
}`;

// src/shader/controls.ts
var DECLARATION = /^\s*uniform\s+(float|int|bool|vec2|vec3|vec4|sampler2D)\s+([A-Za-z_]\w*)\s*;\s*\/\/\s*@control\b(.*)$/;
var ATTRIBUTE = /([a-z]+)(?:=("[^"]*"|'[^']*'|\S+))?/gi;
var COMPONENTS = {
  float: 1,
  int: 1,
  bool: 1,
  vec2: 2,
  vec3: 3,
  vec4: 4,
  sampler2D: 1,
  text: 1,
  path: 1
};
function componentCount(type) {
  return COMPONENTS[type];
}
function humanise(name) {
  const words = name.replace(/^u(?=[A-Z])/, "").replace(/_/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex.trim());
  if (!m) return null;
  const digits = m[1];
  const h = digits.length === 3 ? digits.split("").map((c) => c + c).join("") : digits;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}
function parseColor(css) {
  const text = css.trim().toLowerCase();
  const hex = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text);
  if (hex) {
    const d = hex[1].length <= 4 ? Array.from(hex[1], (c) => c + c).join("") : hex[1];
    const rgba = (d.match(/../g) ?? []).map((h) => parseInt(h, 16) / 255);
    return rgba.length === 4 && rgba[3] < 1 ? rgba : rgba.slice(0, 3);
  }
  const fn = /^(rgba?|hsla?)\(\s*([^)]*)\)$/.exec(text);
  if (!fn) return null;
  const parts = fn[2].split(/\s*[,/]\s*|\s+/).filter(Boolean);
  if (parts.length < 3 || parts.length > 4) return null;
  const num = (p, full) => {
    const n = parseFloat(p);
    if (!/^-?(\d+\.?\d*|\.\d+)(%|deg)?$/.test(p) || !Number.isFinite(n)) return NaN;
    return p.endsWith("%") ? n / 100 * full : n;
  };
  const clamp = (n) => Math.min(1, Math.max(0, n));
  let rgb;
  if (fn[1].startsWith("rgb")) rgb = parts.slice(0, 3).map((p) => clamp(num(p, 255) / 255));
  else {
    const h = (num(parts[0], 360) % 360 + 360) % 360 / 360;
    const sat = clamp(num(parts[1], 1));
    const l = clamp(num(parts[2], 1));
    const f = (k) => {
      const t = (k + h * 12) % 12;
      return l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(t - 3, 9 - t, 1));
    };
    rgb = [f(0), f(8), f(4)];
  }
  const alpha = parts[3] === void 0 ? 1 : clamp(num(parts[3], 1));
  if ([...rgb, alpha].some((n) => Number.isNaN(n))) return null;
  return alpha < 1 ? [...rgb, alpha] : rgb;
}
function colourValue(control, rgb) {
  return control.type === "vec4" ? [...rgb.slice(0, 3), rgb[3] ?? 1] : rgb.slice(0, 3);
}
function rgbToHex(rgb) {
  return "#" + rgb.slice(0, 3).map(
    (c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")
  ).join("");
}
function parseDefault(raw, type, color) {
  const n = COMPONENTS[type];
  if (type === "bool") return raw === "true" || raw === "1";
  if (type === "sampler2D" || type === "text" || type === "path") return raw ?? "";
  if (raw === void 0) return n === 1 ? 0 : Array.from({ length: n }, () => color ? 1 : 0);
  if (color && raw.startsWith("#")) {
    const rgb = hexToRgb(raw) ?? [1, 1, 1];
    return type === "vec4" ? [...rgb, 1] : rgb;
  }
  const parts = raw.split(",").map(Number).map((v) => Number.isFinite(v) ? v : 0);
  if (n === 1) return parts[0] ?? 0;
  return Array.from({ length: n }, (_, i) => parts[i] ?? parts[parts.length - 1] ?? 0);
}
function controlFromDeclaration(name, type, attributes, line) {
  const attrs = {};
  for (const a of attributes.matchAll(ATTRIBUTE)) {
    attrs[a[1].toLowerCase()] = a[2]?.replace(/^(["'])(.*)\1$/s, "$2");
  }
  const color = "color" in attrs && (type === "vec3" || type === "vec4");
  const num = (v, fallback) => v !== void 0 && Number.isFinite(Number(v)) ? Number(v) : fallback;
  const min = num(attrs.min, 0);
  const rawMax = num(attrs.max, type === "int" ? 10 : 1);
  const max = rawMax > min ? rawMax : min + 1;
  const control = {
    name,
    type,
    label: attrs.label ?? humanise(name),
    color,
    min,
    max,
    step: num(attrs.step, type === "int" ? 1 : (max - min) / 200),
    default: parseDefault(attrs.default, type, color),
    line
  };
  if (attrs.unit) control.unit = attrs.unit;
  const declared = (v) => v !== void 0 && Number.isFinite(Number(v));
  if (declared(attrs.min) || declared(attrs.max)) {
    control.limits = { ...declared(attrs.min) && { min }, ...declared(attrs.max) && { max } };
  }
  if (type === "path") {
    const fit = PATH_FITS.find((f) => f === attrs.fit?.toLowerCase()) ?? "contain";
    control.path = { fit, margin: Math.min(0.45, Math.max(0, num(attrs.margin, 0.1))) };
  }
  if (type === "sampler2D") {
    const pick = (v, options) => options.find((o) => o === v?.toLowerCase()) ?? options[0];
    control.texture = {
      filter: pick(attrs.filter, ["mipmap", "linear", "nearest"]),
      wrap: pick(attrs.wrap, ["repeat", "clamp", "mirror"])
    };
  }
  return control;
}
function parseControls(source) {
  const controls = [];
  const seen = /* @__PURE__ */ new Set();
  source.split("\n").forEach((text, index) => {
    const m = DECLARATION.exec(text);
    if (!m || seen.has(m[2])) return;
    seen.add(m[2]);
    const type = m[1] === "sampler2D" && /^\s*path\b/.test(m[3]) ? "path" : m[1];
    controls.push(controlFromDeclaration(m[2], type, type === "path" ? m[3].replace(/^\s*path\b/, "") : m[3], index + 1));
  });
  return controls;
}
function controlValue(control, values) {
  const v = values?.[control.name];
  if (v === void 0) return control.default;
  if (control.type === "bool") return typeof v === "boolean" ? v : control.default;
  if (control.type === "sampler2D" || control.type === "text") return typeof v === "string" ? v : control.default;
  if (control.type === "path") return v === "" || !pathProblem(v) ? v : control.default;
  const n = COMPONENTS[control.type];
  if (n === 1) return typeof v === "number" ? v : control.default;
  if (control.color && typeof v === "string") {
    const rgb = parseColor(v);
    return rgb ? colourValue(control, rgb) : control.default;
  }
  return Array.isArray(v) && v.length === n ? v : control.default;
}
function checkControlValue(control, raw, options = {}) {
  const fail = (message) => ({ ok: false, message });
  const { min, max } = options.limits === false ? {} : control.limits ?? {};
  const within = (x) => (min === void 0 || x >= min) && (max === void 0 || x <= max);
  const bounds = min !== void 0 && max !== void 0 ? `from ${min} to ${max}` : min !== void 0 ? `of at least ${min}` : `of at most ${max}`;
  const n = COMPONENTS[control.type];
  if (control.type === "bool") {
    return typeof raw === "boolean" ? { ok: true, value: raw } : fail(`${control.name} takes true or false.`);
  }
  if (control.type === "sampler2D") {
    return typeof raw === "string" && (raw === "" || isImageUrl(raw)) ? { ok: true, value: raw } : fail(`${control.name} takes an image URL: https://\u2026, data:image/\u2026 or blob:\u2026.`);
  }
  if (control.type === "text") {
    return typeof raw === "string" ? { ok: true, value: raw } : fail(`${control.name} takes text.`);
  }
  if (control.type === "path") {
    if (raw === "") return { ok: true, value: "" };
    const problem = pathProblem(raw);
    return problem ? fail(`${control.name} ${problem}.`) : { ok: true, value: Array.isArray(raw) ? [...raw] : raw };
  }
  if (control.color && typeof raw === "string") {
    const rgb = parseColor(raw);
    if (!rgb) return fail(`${control.name} takes a colour like "#77C16A", "rgb(119 193 106)" or "hsl(110 40% 59%)".`);
    return { ok: true, value: colourValue(control, rgb) };
  }
  if (n === 1) {
    if (typeof raw !== "number" || !Number.isFinite(raw)) {
      return fail(`${control.name} takes a number.`);
    }
    if (!within(raw)) return fail(`${control.name} takes a number ${bounds}, not ${raw}.`);
    return { ok: true, value: control.type === "int" ? Math.round(raw) : raw };
  }
  if (!Array.isArray(raw) || raw.length !== n || !raw.every((x) => typeof x === "number" && Number.isFinite(x))) {
    return fail(
      `${control.name} takes ${n} numbers${control.color ? ' (or a colour like "#77C16A")' : ""}.`
    );
  }
  if (!control.color && !raw.every(within)) {
    return fail(`${control.name} takes ${n} numbers, each ${bounds}, not [${raw.join(", ")}].`);
  }
  return { ok: true, value: raw };
}
function coerceControlValue(control, raw) {
  const check = checkControlValue(control, raw);
  return check.ok ? check.value : check.message;
}
function isImageUrl(url) {
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url.trim())?.[1]?.toLowerCase();
  if (scheme === void 0) return url.trim() !== "";
  if (scheme === "data") return /^data:image\//i.test(url.trim());
  return scheme === "http" || scheme === "https" || scheme === "blob";
}
function imageUrls(controls, values) {
  const urls = /* @__PURE__ */ new Set();
  for (const control of controls) {
    if (control.type !== "sampler2D") continue;
    const url = controlValue(control, values);
    if (url) urls.add(url);
  }
  return [...urls];
}
function describeValue(control, value) {
  if (typeof value === "string" && value.startsWith("data:") && value.length > 100) {
    const kb = Math.round(value.length * 3 / 4 / 1024);
    return `${value.slice(0, value.indexOf(",") + 1)}\u2026 (about ${kb} kB)`;
  }
  if (control.color && Array.isArray(value)) return rgbToHex(value);
  if (control.type === "path" && Array.isArray(value) && value.length > 16) {
    const r = (v) => Math.round(v * 10) / 10;
    return `${value.length / 2} points, from (${r(value[0])}, ${r(value[1])}) to (${r(value[value.length - 2])}, ${r(value[value.length - 1])})`;
  }
  if (Array.isArray(value)) return value.map((v) => Math.round(v * 1e3) / 1e3);
  if (typeof value === "number") return Math.round(value * 1e3) / 1e3;
  return value;
}

export {
  MAX_PATH_POINTS,
  PATH_FITS,
  pathProblem,
  pathTexture,
  pathPlacement,
  bindPathTexture,
  pathPageData,
  PAGE_PATH_TEXTURE,
  componentCount,
  humanise,
  hexToRgb,
  parseColor,
  rgbToHex,
  controlFromDeclaration,
  parseControls,
  controlValue,
  checkControlValue,
  coerceControlValue,
  isImageUrl,
  imageUrls,
  describeValue
};
//# sourceMappingURL=chunk-BONRGKQX.js.map