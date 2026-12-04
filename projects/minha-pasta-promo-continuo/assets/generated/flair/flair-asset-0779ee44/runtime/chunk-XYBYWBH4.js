import {
  svgDuration
} from "./chunk-V6NS3DQ5.js";
import {
  SVG_PICTURE,
  svgFrame
} from "./chunk-EG3ZNDJX.js";
import {
  pathAngleAt,
  pathPointAt
} from "./chunk-KSOQVLHT.js";

// src/vector/static.ts
var DROPPED = /* @__PURE__ */ new Set(["script", "foreignobject", "iframe", "object", "embed"]);
var ATTR = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
var TOKEN = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[([\s\S]*?)(?:\]\]>|$)|<[!?][^>]*>|<\/\s*([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[^\s=/>"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)\s*(\/?)>/g;
var ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\xA0" };
var decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (match, e) => {
  if (e[0] !== "#") return ENTITIES[e.toLowerCase()] ?? match;
  const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return code > 0 && code <= 1114111 ? String.fromCodePoint(code) : "";
});
var escapeText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var escapeAttr = (s) => escapeText(s).replace(/"/g, "&quot;");
function safeAttr(name, value) {
  const n = name.toLowerCase();
  if (n.startsWith("on") || !/^[a-z_][\w:.-]*$/i.test(n)) return false;
  if (n === "href" || n === "xlink:href" || n === "src") return /^(#|data:image\/)/i.test(value.trim());
  return true;
}
function parse(markup) {
  const root = { tag: "", attrs: [], children: [] };
  const stack = [root];
  let dropping = 0;
  let at = 0;
  const text = (s) => {
    if (!dropping && s) stack[stack.length - 1].children.push(decode(s));
  };
  for (const m of markup.matchAll(TOKEN)) {
    text(markup.slice(at, m.index));
    at = m.index + m[0].length;
    const [, cdata, close, open, attrs = "", selfClosing] = m;
    if (cdata !== void 0) {
      if (!dropping) stack[stack.length - 1].children.push(cdata);
    } else if (close) {
      const tag = close.toLowerCase();
      if (dropping) {
        if (DROPPED.has(tag)) dropping--;
        continue;
      }
      let i = stack.length - 1;
      while (i > 0 && stack[i].tag.toLowerCase() !== tag) i--;
      if (i > 0) stack.length = i;
    } else if (open) {
      if (DROPPED.has(open.toLowerCase())) {
        if (!selfClosing) dropping++;
        continue;
      }
      if (dropping) continue;
      const node = { tag: open, attrs: [], children: [] };
      for (const a of attrs.matchAll(ATTR)) {
        const value = decode(a[2] ?? a[3] ?? a[4] ?? "");
        if (safeAttr(a[1], value)) node.attrs.push([a[1], value]);
      }
      stack[stack.length - 1].children.push(node);
      if (!selfClosing) stack.push(node);
    }
  }
  text(markup.slice(at));
  const svg = root.children.find((c) => typeof c !== "string");
  return svg && svg.tag.toLowerCase() === "svg" ? svg : void 0;
}
function serialize(node) {
  if (typeof node === "string") return escapeText(node);
  const attrs = node.attrs.map(([k, v]) => ` ${k}="${escapeAttr(v)}"`).join("");
  return `<${node.tag}${attrs}>${node.children.map(serialize).join("")}</${node.tag}>`;
}
function setAttr(node, name, value) {
  const i = node.attrs.findIndex(([k]) => k === name);
  if (value === void 0) {
    if (i >= 0) node.attrs.splice(i, 1);
  } else if (!safeAttr(name, value)) return;
  else if (i >= 0) node.attrs[i][1] = value;
  else node.attrs.push([name, value]);
}
var getAttr = (node, name) => node.attrs.find(([k]) => k === name)?.[1];
function parseViewBox(value) {
  const box = (value ?? "").trim().split(/[\s,]+/).map(Number);
  return box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0 ? box : void 0;
}
function svgViewBox(markup) {
  const open = /<svg\b[^>]*>/i.exec(markup)?.[0] ?? "";
  return parseViewBox(/\sviewBox\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(open)?.slice(1).find((v) => v !== void 0));
}
function svgInlineLayout(markup) {
  const viewBox = svgViewBox(markup);
  if (!viewBox || !(viewBox[3] > 0)) return void 0;
  const open = /<svg\b[^>]*>/i.exec(markup)?.[0] ?? "";
  const spill = (/\sdata-overhang\s*=\s*"([^"]*)"/i.exec(open)?.[1] ?? "").trim().split(/\s+/).map(Number);
  const [top, right, bottom, left] = [0, 1, 2, 3].map((i) => Number.isFinite(spill[i]) ? Math.max(0, spill[i]) : 0);
  return { viewBox, aspectRatio: viewBox[2] / viewBox[3], overhang: { top, right, bottom, left } };
}
function svgFrameMarkup(motion, options = {}) {
  const steps = options.steps ?? [];
  const at = options.at ?? "last";
  const time = at === "first" ? 0 : at === "last" ? svgDuration(motion, steps) : at;
  const tree = svgFrameTree(motion, steps, time);
  if (!tree) return void 0;
  const { svg } = tree;
  setAttr(svg, "width", "100%");
  setAttr(svg, "height", "100%");
  if (!getAttr(svg, "xmlns")) setAttr(svg, "xmlns", "http://www.w3.org/2000/svg");
  return serialize(svg);
}
function svgFrameTree(motion, steps, time) {
  const svg = parse(motion.svg.trim());
  if (!svg) return void 0;
  const byId = /* @__PURE__ */ new Map();
  const index = (node) => {
    const id = getAttr(node, "id");
    if (id && !byId.has(id)) byId.set(id, node);
    for (const c of node.children) if (typeof c !== "string") index(c);
  };
  index(svg);
  const whole = parseViewBox(getAttr(svg, "viewBox"));
  for (const [id, frame] of svgFrame(motion.animate ?? [], steps, time)) {
    if (id === SVG_PICTURE && frame.view) {
      const { from, to, u } = frame.view;
      const a = from === null ? whole : typeof from === "string" ? void 0 : from;
      const b = typeof to === "string" ? void 0 : to;
      if (a && b) setAttr(svg, "viewBox", a.map((n, i) => +(n + (b[i] - n) * u).toFixed(2)).join(" "));
      continue;
    }
    const el = byId.get(id);
    if (!el) continue;
    for (const [name, value] of Object.entries(frame.attrs)) setAttr(el, name, value);
    if (frame.draw !== void 0) {
      setAttr(el, "pathLength", "1");
      setAttr(el, "stroke-dasharray", "1 1");
      setAttr(el, "stroke-dashoffset", String(1 - frame.draw));
    }
    if (frame.text !== void 0) el.children = [frame.text];
    if (frame.solo !== void 0) {
      let i = 0;
      for (const child of el.children)
        if (typeof child !== "string") setAttr(child, "display", i++ === frame.solo ? void 0 : "none");
    }
    if (frame.along) {
      const path = byId.get(frame.along.path);
      const d = path && outline(path);
      const p = d ? pathPointAt(d, frame.along.at) : void 0;
      if (d && p) {
        const turn = frame.along.orient ? ` rotate(${+pathAngleAt(d, frame.along.at).toFixed(2)})` : "";
        setAttr(el, "transform", `translate(${+p[0].toFixed(2)} ${+p[1].toFixed(2)})${turn}`);
      }
    }
  }
  return { svg, byId, whole };
}
function outline(el) {
  const at = (name) => Number(getAttr(el, name) ?? 0);
  switch (el.tag.toLowerCase()) {
    case "path":
      return getAttr(el, "d");
    case "line":
      return `M${at("x1")} ${at("y1")}L${at("x2")} ${at("y2")}`;
    case "polyline":
    case "polygon":
      return `M${getAttr(el, "points") ?? ""}${el.tag.toLowerCase() === "polygon" ? "Z" : ""}`;
    default:
      return void 0;
  }
}

export {
  serialize,
  setAttr,
  getAttr,
  parseViewBox,
  svgViewBox,
  svgInlineLayout,
  svgFrameMarkup,
  svgFrameTree,
  outline
};
//# sourceMappingURL=chunk-XYBYWBH4.js.map