import {
  getAttr,
  outline,
  serialize,
  setAttr,
  svgFrameTree
} from "./chunk-XYBYWBH4.js";
import {
  svgDuration
} from "./chunk-V6NS3DQ5.js";
import {
  STEP_MS,
  SVG_PICTURE,
  changeCycles,
  changeLength,
  easeFunction,
  isCubicBezier,
  stepStart,
  svgFrame
} from "./chunk-EG3ZNDJX.js";
import {
  pathAngleAt,
  pathPointAt
} from "./chunk-KSOQVLHT.js";

// src/vector/animated.ts
var SPLINES = { linear: "0 0 1 1", in: "0.3333 0 0.6667 0", out: "0.3333 1 0.6667 1" };
var HALFWAY = { linear: 0.5, "in-out": 0.5, out: 1 - 0.5 ** (1 / 3) };
function halfway(ease) {
  if (typeof ease === "string") return HALFWAY[ease];
  const f = easeFunction(ease);
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0.5) lo = mid;
    else hi = mid;
  }
  return hi;
}
var reversed = (shape) => shape === "in" ? "out" : shape === "out" ? "in" : typeof shape === "string" ? shape : [1 - shape[2], 1 - shape[3], 1 - shape[0], 1 - shape[1]];
var splineOf = (shape) => typeof shape === "string" ? SPLINES[shape] : shape.map((n) => String(+n.toFixed(4))).join(" ");
var NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
var HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
var TRANSFORMS = /* @__PURE__ */ new Set(["transform", "gradienttransform", "patterntransform"]);
var URL_REF = /url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g;
function blends(a, b) {
  if (typeof a === "number" && typeof b === "number") return true;
  const [sa, sb] = [String(a), String(b)];
  if (HEX.test(sa) && HEX.test(sb)) return true;
  const na = sa.match(NUMBER) ?? [];
  return na.length > 0 && na.length === (sb.match(NUMBER) ?? []).length && sa.replace(NUMBER, "#") === sb.replace(NUMBER, "#");
}
var num = (n) => String(+n.toFixed(3));
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
var node = (tag, attrs, children = []) => ({
  tag,
  attrs: Object.entries(attrs).filter((e) => e[1] !== void 0),
  children
});
function transformList(value) {
  return [...value.matchAll(/([a-z]+)\s*\(([^)]*)\)/gi)].map((m) => [m[1], (m[2].match(NUMBER) ?? []).map(Number)]);
}
function transformMatrix(value) {
  let m = [1, 0, 0, 1, 0, 0];
  const times = (n) => {
    const [a, b, c, d, e, f] = m;
    m = [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f];
  };
  const rad = Math.PI / 180;
  for (const [name, [p = 0, q, r = 0, s = 0, t = 0, u = 0]] of transformList(value)) {
    if (name === "translate") times([1, 0, 0, 1, p, q ?? 0]);
    else if (name === "scale") times([p, 0, 0, q ?? p, 0, 0]);
    else if (name === "rotate") {
      const [cos, sin] = [Math.cos(p * rad), Math.sin(p * rad)];
      const [cx, cy] = [q ?? 0, r];
      times([1, 0, 0, 1, cx, cy]);
      times([cos, sin, -sin, cos, 0, 0]);
      times([1, 0, 0, 1, -cx, -cy]);
    } else if (name === "skewX") times([1, 0, Math.tan(p * rad), 1, 0, 0]);
    else if (name === "skewY") times([1, Math.tan(p * rad), 0, 1, 0, 0]);
    else if (name === "matrix") times([p, q ?? 0, r, s, t, u]);
  }
  return m;
}
function decompose([a, b, c, d, e, f]) {
  const sx = Math.hypot(a, b);
  const angle = sx ? Math.atan2(b, a) : 0;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const sy = -sin * c + cos * d;
  const skew = sy ? Math.atan((cos * c + sin * d) / sy) : 0;
  return [e, f, angle * 180 / Math.PI, skew * 180 / Math.PI, sx, sy];
}
function timing(keys, loop, repeat, discrete = false) {
  const spline = !discrete && keys.some((k, i) => i > 0 && k.shape !== "linear");
  return {
    ...clock(loop, repeat),
    keyTimes: keys.map((k) => String(+(k.t / loop).toFixed(5))).join(";"),
    calcMode: discrete ? "discrete" : spline ? "spline" : "linear",
    keySplines: spline ? keys.slice(1).map((k) => splineOf(k.shape)).join(";") : void 0
  };
}
var clock = (loop, repeat) => ({
  dur: `${+(loop / 1e3).toFixed(4)}s`,
  repeatCount: repeat ? "indefinite" : void 0,
  fill: repeat ? void 0 : "freeze"
});
function collapse(keys) {
  const out = [];
  keys.forEach((k, i) => {
    const prev = out[out.length - 1];
    if (prev && prev.v === k.v && (prev.t === k.t || keys[i + 1]?.v === k.v && i < keys.length - 1)) return;
    out.push(k);
  });
  return out;
}
function runs(keys) {
  const out = [];
  for (const k of keys) {
    const prev = out[out.length - 1];
    if (prev?.t === k.t) out.pop();
    if (out[out.length - 1]?.v !== k.v) out.push(k);
  }
  return out;
}
function svgAnimatedMarkup(motion, options = {}) {
  const steps = options.steps ?? [];
  const repeat = options.loop ?? true;
  const fps = options.fps ?? 30;
  const loop = Math.max(1, options.duration ?? svgDuration(motion, steps) + (options.hold ?? 600));
  const animations = motion.animate ?? [];
  const tree = svgFrameTree(motion, steps, 0);
  if (!tree) return void 0;
  const { svg, byId, whole } = tree;
  const tracks = /* @__PURE__ */ new Map();
  animations.forEach((anim) => {
    const s = stepStart(steps, anim.step ?? 0);
    const start = s === void 0 ? Infinity : s + (anim.delay ?? 0);
    const add2 = (prop) => {
      const key = `${prop === "view" ? SVG_PICTURE : anim.id}\0${prop}`;
      tracks.set(key, [...tracks.get(key) ?? [], { anim, start }]);
    };
    for (const name of Object.keys(anim.attrs ?? {})) add2(`@${name}`);
    if (anim.draw) add2("draw");
    if (anim.count || anim.write !== void 0) add2("text");
    if (anim.solo !== void 0) add2("solo");
    if (anim.view !== void 0) add2("view");
    if (anim.along) add2("along");
  });
  for (const list of tracks.values()) list.sort((x, y) => x.start - y.start);
  const frames = /* @__PURE__ */ new Map();
  const frameAt = (t) => {
    let f = frames.get(t);
    if (!f) frames.set(t, f = svgFrame(animations, steps, t));
    return f;
  };
  const boxOf = (v) => v === null ? whole : typeof v === "string" ? void 0 : v;
  const read = (frame, id, prop) => {
    const f = frame.get(id);
    if (!f) return void 0;
    if (prop.startsWith("@")) return f.attrs[prop.slice(1)];
    if (prop === "draw") return f.draw === void 0 ? void 0 : num(1 - f.draw);
    if (prop === "along") return f.along && num(f.along.at);
    if (prop === "solo") return f.solo === void 0 ? void 0 : String(f.solo);
    if (prop === "text") return f.text;
    if (!f.view) return void 0;
    const [a, b] = [boxOf(f.view.from), boxOf(f.view.to)];
    const box = a && b ? a.map((n, i) => n + (b[i] - n) * f.view.u) : b ?? a ?? whole;
    return box?.map(num).join(" ");
  };
  const keyframes = (id, prop, list, sampled = false) => {
    const shown = list.filter((c, i) => c.start < loop && !(list[i + 1] && list[i + 1].start <= c.start));
    const value = (k, t, once = false) => read(
      svgFrame(
        shown.slice(Math.max(0, k - 1), k + 1).map(
          (c, i, all) => once && i === all.length - 1 ? { ...c.anim, repeat: void 0, alternate: void 0, strobe: void 0 } : c.anim
        ),
        steps,
        t
      ),
      id,
      prop
    ) ?? "";
    const keys = [];
    const push = (t, v, shape = "linear") => keys.push({ t, v, shape });
    const last = () => keys[keys.length - 1].v;
    if (!shown.length) return [];
    push(0, read(frameAt(0), id, prop) ?? value(0, 0));
    shown.forEach((c, k) => {
      const next = Math.min(shown[k + 1]?.start ?? loop, loop);
      const ms = c.anim.ms ?? STEP_MS;
      const end = Math.min(c.start + changeLength(c.anim), next);
      push(c.start, last());
      push(c.start, value(k, c.start));
      if (!(ms > 0)) return;
      if (c.anim.strobe && c.anim.strobe > 0) {
        const frame = 1e3 / c.anim.strobe;
        for (let i = 1; c.start + i * frame < end; i++) {
          const t = c.start + i * frame;
          push(t, last());
          push(t, value(k, Math.min(t + frame / 2, (t + end) / 2)));
        }
        push(end, last());
        push(end, value(k, end));
        return;
      }
      const ease = c.anim.ease ?? (c.anim.behavior ? "linear" : "in-out");
      const spring = typeof ease === "object" && !isCubicBezier(ease);
      const pair = prop.startsWith("@") ? c.anim.attrs[prop.slice(1)] : void 0;
      const [from, to] = [value(k, c.start, true), value(k, c.start + ms, true)];
      for (let i = 0; i < changeCycles(c.anim.repeat); i++) {
        const start = c.start + i * ms;
        if (start >= end) break;
        const stop = start + ms;
        const back = Boolean(c.anim.alternate) && i % 2 === 1;
        const [a, b] = back ? [to, from] : [from, to];
        if (i > 0) {
          push(start, last());
          push(start, a);
        }
        const whole2 = stop <= end;
        const shape = (s) => back ? reversed(s) : s;
        if (pair && !blends(pair[0], pair[1]) && !spring) {
          const h = halfway(ease);
          const at = start + ms * (back ? 1 - h : h);
          if (at < end) {
            push(at, a);
            push(at, whole2 ? b : value(k, end));
          }
          if (whole2) push(stop, b);
        } else if (!sampled && !c.anim.behavior && whole2 && isCubicBezier(ease) && ease.every((n) => n >= 0 && n <= 1)) {
          push(stop, b, shape(ease));
        } else if (!sampled && !c.anim.behavior && whole2 && (ease === "in-out" || ease === "out")) {
          if (ease === "in-out") {
            push(start + ms / 2, value(k, c.start + ms / 2, true), "in");
            push(stop, b, "out");
          } else push(stop, b, shape("out"));
        } else if (!sampled && !c.anim.behavior && whole2 && ease === "linear") push(stop, b);
        else {
          const until = Math.min(stop, end);
          for (let t = start + 1e3 / fps; t < until; t += 1e3 / fps) push(t, value(k, t));
          push(until, whole2 ? b : value(k, until));
        }
      }
    });
    if (keys[keys.length - 1].t < loop) push(loop, keys[keys.length - 1].v);
    return collapse(keys);
  };
  const sampleTimes = (list) => {
    const times = /* @__PURE__ */ new Set();
    for (let t = 0; t < loop; t += 1e3 / fps) times.add(+t.toFixed(3));
    for (const c of list)
      for (let i = 0; i <= changeCycles(c.anim.repeat); i++) {
        const t = c.start + i * (c.anim.ms ?? STEP_MS);
        if (t < loop) times.add(t);
      }
    return [...times].sort((a, b) => a - b);
  };
  const added = /* @__PURE__ */ new Map();
  const add = (el, ...anims) => added.set(el, [...added.get(el) ?? [], ...anims]);
  const animate = (name, keys, values = keys.map((k) => k.v), discrete = false) => node("animate", { attributeName: name, values: values.join(";"), ...timing(keys, loop, repeat, discrete) });
  const followers = new Set(animations.filter((a) => a.along).map((a) => a.id));
  let viewKeys;
  for (const [key, list] of tracks) {
    const [id, prop] = key.split("\0");
    const el = id === SVG_PICTURE ? svg : byId.get(id);
    if (!el) continue;
    const name = prop.slice(1);
    if (prop === "text") {
      const own = list.map((c) => c.anim);
      const text = (t) => read(svgFrame(own, steps, t), id, prop) ?? "";
      const shown = [];
      let last = -1;
      for (const t of sampleTimes(list)) {
        const v = text(t);
        if (shown.length && v !== shown[shown.length - 1].v) {
          let [lo, hi] = [last, t];
          while (hi - lo > 0.5) {
            const mid = (lo + hi) / 2;
            if (text(mid) === shown[shown.length - 1].v) lo = mid;
            else hi = mid;
          }
          shown.push({ t: text(hi) === v ? hi : (last + t) / 2, v, shape: "linear" });
        }
        if (v !== shown[shown.length - 1]?.v) shown.push({ t, v, shape: "linear" });
        last = t;
      }
      const texts = [...new Set(shown.map((k) => k.v))];
      el.children = texts.map((value, i) => {
        const keys2 = runs(shown.map((k) => ({ ...k, v: k.v === value ? "inline" : "none" })));
        const span = node("tspan", { display: i === 0 ? void 0 : "none" }, [value]);
        if (keys2.length > 1) span.children.push(animate("display", keys2, void 0, true));
        return span;
      });
      continue;
    }
    if (prop.startsWith("@") && TRANSFORMS.has(name.toLowerCase())) {
      if (followers.has(id) && name === "transform") continue;
      let keys2 = keyframes(id, prop, list);
      if (keys2.length < 2) continue;
      const lists = keys2.map((k) => transformList(k.v));
      const shape = (l) => l.map(([f, args]) => `${f}${args.length}`).join(" ");
      if (lists.every((l) => shape(l) === shape(lists[0])) && !/matrix|skewY/.test(shape(lists[0]))) {
        lists[0].forEach(
          ([type], j) => add(el, node("animateTransform", {
            attributeName: name,
            type,
            additive: j ? "sum" : void 0,
            values: lists.map((l) => l[j][1].map(num).join(" ")).join(";"),
            ...timing(keys2, loop, repeat)
          }))
        );
      } else {
        keys2 = keyframes(id, prop, list, true);
        const parts = keys2.map((k) => decompose(transformMatrix(k.v)));
        parts.forEach((p, i) => {
          const before = parts[i - 1];
          if (before) p[2] += 360 * Math.round((before[2] - p[2]) / 360);
        });
        const types = [
          ["translate", (p) => [p[0], p[1]]],
          ["rotate", (p) => [p[2]]],
          ["skewX", (p) => [p[3]]],
          ["scale", (p) => [p[4], p[5]]]
        ];
        types.forEach(
          ([type, pick], j) => add(el, node("animateTransform", {
            attributeName: name,
            type,
            additive: j ? "sum" : void 0,
            values: parts.map((p) => pick(p).map(num).join(" ")).join(";"),
            ...timing(keys2, loop, repeat)
          }))
        );
      }
      continue;
    }
    if (prop === "along") {
      const paths = new Set(list.map((c) => c.anim.along));
      const pathEl = byId.get([...paths][0]);
      const d = pathEl && outline(pathEl);
      if (!d) continue;
      const point = (at) => pathPointAt(d, Number(at));
      const orient = list.some((c) => c.anim.orient);
      const firstAt = read(frameAt(0), id, prop) ?? "0";
      const first = point(firstAt);
      const firstTurn = orient ? ` rotate(${num(pathAngleAt(d, Number(firstAt)))})` : "";
      if (first) setAttr(el, "transform", `translate(${num(first[0])} ${num(first[1])})${firstTurn}`);
      if (paths.size === 1 && pathEl.tag.toLowerCase() === "path" && list.every((c) => Boolean(c.anim.orient) === orient)) {
        const keys2 = keyframes(id, prop, list);
        add(
          el,
          node("animateTransform", { attributeName: "transform", type: "translate", values: "0 0", ...clock(loop, repeat) }),
          node("animateMotion", { keyPoints: keys2.map((k) => k.v).join(";"), rotate: orient ? "auto" : void 0, ...timing(keys2, loop, repeat) }, [
            node("mpath", { href: `#${[...paths][0]}` })
          ])
        );
      } else {
        const samples = sampleTimes(list).map((t) => {
          const f = frameAt(t).get(id)?.along;
          const outlineOf = f && byId.get(f.path) && outline(byId.get(f.path));
          const p = outlineOf ? pathPointAt(outlineOf, f.at) : void 0;
          return { t, v: p ? `${num(p[0])} ${num(p[1])}` : "0 0", turn: outlineOf && f.orient ? num(pathAngleAt(outlineOf, f.at)) : "0" };
        });
        const keysOf = (pick) => {
          const keys2 = samples.map((s) => ({ t: s.t, v: pick(s), shape: "linear" }));
          keys2.push({ t: loop, v: keys2[keys2.length - 1].v, shape: "linear" });
          return collapse(keys2);
        };
        const ks = keysOf((s) => s.v);
        add(el, node("animateTransform", { attributeName: "transform", type: "translate", values: ks.map((k) => k.v).join(";"), ...timing(ks, loop, repeat) }));
        if (orient) {
          const turns = keysOf((s) => s.turn);
          add(el, node("animateTransform", { attributeName: "transform", type: "rotate", additive: "sum", values: turns.map((k) => k.v).join(";"), ...timing(turns, loop, repeat) }));
        }
      }
      continue;
    }
    const keys = keyframes(id, prop, list);
    if (keys.length < 2) continue;
    if (prop === "solo") {
      const shown = runs(keys);
      let i = 0;
      for (const child of el.children) {
        if (typeof child === "string") continue;
        const index = String(i++);
        const toggles = runs(shown.map((k) => ({ ...k, v: k.v === index ? "inline" : "none" })));
        if (toggles.length > 1) add(child, animate("display", toggles, void 0, true));
      }
    } else if (prop === "view") {
      viewKeys = keys;
      add(svg, animate("viewBox", keys));
    } else add(el, animate(prop === "draw" ? "stroke-dashoffset" : name, keys));
  }
  if (viewKeys && whole) {
    const boxes = viewKeys.map((k) => k.v.split(" ").map(Number));
    const all = [];
    const walk = (n) => {
      all.push(n);
      for (const c of n.children) if (typeof c !== "string") walk(c);
    };
    walk(svg);
    const zooms = boxes.map((b) => num(b[2] / whole[2]));
    for (const el of all.filter((n) => getAttr(n, "data-nonscaling") !== void 0)) {
      setAttr(el, "transform", zooms[0] === "1" ? void 0 : `scale(${zooms[0]})`);
      add(el, node("animateTransform", { attributeName: "transform", type: "scale", values: zooms.join(";"), ...timing(viewKeys, loop, repeat) }));
    }
    const fixed = all.filter((n) => getAttr(n, "data-fixed") !== void 0);
    const top = fixed.filter((n) => !fixed.some((f) => f !== n && contains(f, n)));
    if (top.length) {
      for (const el of top) for (const n of all) n.children = n.children.filter((c) => c !== el);
      const fit = boxes.map(([x, y, w, h]) => {
        const k = Math.min(w / whole[2], h / whole[3]);
        return { at: `${num(x + (w - whole[2] * k) / 2 - whole[0] * k)} ${num(y + (h - whole[3] * k) / 2 - whole[1] * k)}`, k: num(k) };
      });
      const layer = node("g", { transform: `translate(${fit[0].at}) scale(${fit[0].k})` }, top);
      add(
        layer,
        node("animateTransform", { attributeName: "transform", type: "translate", values: fit.map((f) => f.at).join(";"), ...timing(viewKeys, loop, repeat) }),
        node("animateTransform", { attributeName: "transform", type: "scale", additive: "sum", values: fit.map((f) => f.k).join(";"), ...timing(viewKeys, loop, repeat) })
      );
      svg.children.push(layer);
    }
  }
  for (const [el, anims] of added) el.children.push(...anims);
  scopeIds(svg, options.idSuffix ?? hash(motion.svg + JSON.stringify(animations)));
  setAttr(svg, "width", "100%");
  setAttr(svg, "height", "100%");
  setAttr(svg, "xmlns", "http://www.w3.org/2000/svg");
  const markup = serialize(svg);
  return /\sxlink:/.test(markup) && !/\sxmlns:xlink=/.test(markup) ? markup.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"') : markup;
}
var contains = (outer, inner) => outer.children.some((c) => c === inner || typeof c !== "string" && contains(c, inner));
function scopeIds(svg, suffix) {
  if (!suffix) return;
  const all = [];
  const walk = (n) => {
    all.push(n);
    for (const c of n.children) if (typeof c !== "string") walk(c);
  };
  walk(svg);
  const referred = /* @__PURE__ */ new Set();
  for (const n of all) {
    const css = n.tag.toLowerCase() === "style" ? n.children.filter((c) => typeof c === "string") : [];
    for (const [name, value] of [...n.attrs, ...css.map((c) => ["", c])]) {
      if (/^(xlink:)?href$/i.test(name) && value.startsWith("#")) referred.add(value.slice(1));
      for (const m of value.matchAll(URL_REF)) referred.add(m[2]);
    }
  }
  const ids = /* @__PURE__ */ new Map();
  for (const n of all) {
    const id = getAttr(n, "id");
    if (id && referred.has(id) && !ids.has(id)) ids.set(id, `${id}-${suffix}`);
  }
  if (!ids.size) return;
  const scoped = (value) => value.replace(URL_REF, (whole, quote, id) => ids.has(id) ? `url(${quote}#${ids.get(id)}${quote})` : whole);
  for (const n of all) {
    for (const attr of n.attrs) {
      if (attr[0] === "id") attr[1] = ids.get(attr[1]) ?? attr[1];
      else if (/^(xlink:)?href$/i.test(attr[0])) attr[1] = attr[1].startsWith("#") && ids.has(attr[1].slice(1)) ? `#${ids.get(attr[1].slice(1))}` : attr[1];
      else attr[1] = scoped(attr[1]);
    }
    if (n.tag.toLowerCase() === "style") n.children = n.children.map((c) => typeof c === "string" ? scoped(c) : c);
  }
}

export {
  transformMatrix,
  svgAnimatedMarkup
};
//# sourceMappingURL=chunk-ZHUNDWPB.js.map