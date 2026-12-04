import {
  checkControlValue,
  controlFromDeclaration,
  hexToRgb,
  rgbToHex
} from "./chunk-BONRGKQX.js";

// src/catalog/types.ts
var EFFECT_CATEGORIES = [
  "gradient",
  "organic",
  "pattern",
  "light",
  "lighting",
  "space",
  "retro",
  "crt",
  "image",
  "cinematic",
  "film",
  "beauty",
  "overlay",
  "text",
  "treatment",
  "morph",
  "interaction",
  "pyrotechnics",
  "timewarp",
  "timing",
  "melt",
  "montage",
  "electric",
  "fire",
  "hologram",
  "splatter",
  "bubble",
  "sticker",
  "trail",
  "path",
  "particles",
  "debris",
  "impact",
  "comic",
  "anime",
  "horror",
  "emergency",
  "meme",
  "atmosphere",
  "glow",
  "shadow",
  "relief",
  "distortion",
  "audio",
  "scroll",
  "broadcast",
  "annotation",
  "ui",
  "3d",
  "weather",
  "water",
  "transition",
  "loader",
  "data",
  "icon",
  "camera"
];
var EFFECT_CATEGORY_GROUPS = [
  { name: "Backgrounds", categories: ["gradient", "organic", "pattern", "relief", "space", "3d", "weather", "water", "atmosphere"] },
  { name: "Light", categories: ["light", "lighting", "glow", "shadow", "electric", "fire", "hologram"] },
  { name: "Pictures", categories: ["image", "cinematic", "film", "beauty", "distortion", "retro", "crt", "comic", "anime", "horror", "emergency", "meme", "timewarp", "timing", "melt", "montage"] },
  { name: "Particles & FX", categories: ["overlay", "splatter", "bubble", "particles", "trail", "debris", "impact", "pyrotechnics"] },
  { name: "Type & titles", categories: ["text", "treatment", "morph", "broadcast", "annotation", "sticker"] },
  { name: "Paths", categories: ["path"] },
  { name: "Inputs", categories: ["interaction", "audio", "scroll"] },
  { name: "Interface", categories: ["ui", "icon", "data"] },
  { name: "Loaders", categories: ["loader"] },
  { name: "Transitions", categories: ["transition"] },
  { name: "Camera", categories: ["camera"] }
];
function categoryGroup(category) {
  return EFFECT_CATEGORY_GROUPS.find((g) => g.categories.includes(category));
}
var VIDEO_USES = ["filter", "transition", "interactive", "stills", "none"];
var VECTOR_CONTROL_TYPES = ["float", "int", "bool", "color", "text"];
var PLACEHOLDER = /\{\{\s*([A-Za-z_]\w*)\s*(?::\s*([A-Za-z0-9]*)([^}]*))?\}\}/g;
function motionStrings(motion) {
  const out = [];
  const walk = (v) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(motion);
  return out;
}
function vectorControls(motion) {
  const controls = [];
  const seen = /* @__PURE__ */ new Set();
  for (const text of motionStrings(motion)) {
    for (const [, name, type, attributes] of text.matchAll(PLACEHOLDER)) {
      if (type === void 0 || seen.has(name) || !VECTOR_CONTROL_TYPES.includes(type)) continue;
      seen.add(name);
      const colour = type === "color";
      controls.push(controlFromDeclaration(name, colour ? "vec3" : type, `${attributes}${colour ? " color" : ""}`, controls.length + 1));
    }
  }
  return controls;
}
function vectorEffectControls(effect) {
  const declared = vectorControls(effect.motion);
  const names = new Set(declared.map((c) => c.name));
  const listed = (effect.controls ?? []).filter((c) => !names.has(c.name));
  return [...declared, ...listed.map((c, i) => vectorControlDef(c, declared.length + i + 1))];
}
function vectorControlIssues(motion) {
  const issues = [];
  const declarations = /* @__PURE__ */ new Map();
  for (const text of motionStrings(motion)) {
    for (const [whole, name, type] of text.matchAll(PLACEHOLDER)) {
      if (type === void 0) continue;
      if (!VECTOR_CONTROL_TYPES.includes(type))
        issues.push(`${whole}: a control's type is one of ${VECTOR_CONTROL_TYPES.join(", ")}`);
      else if (declarations.has(name) && declarations.get(name) !== whole)
        issues.push(`"${name}" is declared twice; declare it once and write {{${name}}} everywhere else`);
      else declarations.set(name, whole);
    }
  }
  return issues;
}
function written(control, value) {
  if (control.color && Array.isArray(value)) return rgbToHex(value);
  if (Array.isArray(value)) return value.join(" ");
  return value;
}
var escapeMarkup = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
function vectorControlDef(control, line = 0) {
  const min = control.min ?? 0;
  const max = control.max ?? Math.max(min + 1, 1);
  const def = {
    name: control.name,
    type: control.type,
    label: control.label ?? control.name,
    color: control.color ?? false,
    min,
    max,
    step: control.step ?? (control.type === "int" ? 1 : 0.01),
    default: control.default,
    line
  };
  if (control.min !== void 0 || control.max !== void 0) {
    def.limits = { ...control.min !== void 0 && { min }, ...control.max !== void 0 && { max } };
  }
  return def;
}
var CURRENT_COLOR = "currentColor";
function isCurrentColor(value) {
  return typeof value === "string" && value.trim().toLowerCase() === "currentcolor";
}
function renderVectorEffect(effect, values = {}) {
  const filled = {};
  const placeholders = /* @__PURE__ */ new Map();
  for (const control of vectorEffectControls(effect)) {
    const given = values[control.name];
    if (control.color && isCurrentColor(given)) {
      filled[control.name] = CURRENT_COLOR;
      placeholders.set(control.name, CURRENT_COLOR);
      continue;
    }
    const check = given === void 0 ? void 0 : checkControlValue(control, given, { limits: false });
    filled[control.name] = check?.ok ? check.value : control.default;
    placeholders.set(control.name, written(control, filled[control.name]));
  }
  for (const [name, value] of Object.entries(effect.derived?.(filled) ?? {})) placeholders.set(name, value);
  const motion = effect.items?.cycle === "repeat" ? repeatItems(effect, filled, placeholders) : effect.motion;
  const fill = (text, markup) => {
    const whole = /^\{\{\s*([A-Za-z_]\w*)\s*(?::[^}]*)?\}\}$/.exec(text);
    if (!markup && whole && placeholders.has(whole[1])) return placeholders.get(whole[1]);
    return text.replace(PLACEHOLDER, (match, name) => {
      if (!placeholders.has(name)) return match;
      const value = String(placeholders.get(name));
      return markup ? escapeMarkup(value) : value;
    });
  };
  const walk = (v) => {
    if (typeof v === "string") return fill(v, false);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  const { svg, ...rest } = motion;
  return { svg: fill(svg.replace(/<!--[\s\S]*?-->/g, ""), true), ...walk(rest) };
}
var REPEAT_BLOCK = /\{\{#items\}\}([\s\S]*?)\{\{\/items\}\}/g;
var ITEM_PLACEHOLDER = /\{\{\s*item\.([A-Za-z_]\w*)\s*\}\}/g;
function vectorItems(effect, value) {
  if (typeof value !== "string" || !value.trim()) return [];
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const out = [];
  for (const v of parsed) {
    if (!v || typeof v !== "object") continue;
    const { href, label } = v;
    const item = {};
    if (typeof href === "string" && /^data:image\//i.test(href.trim())) item.href = href.trim();
    if (typeof label === "string") item.label = label;
    if (item.href !== void 0 || item.label !== void 0) out.push(item);
  }
  return out.slice(0, effect.items?.max ?? out.length);
}
function repeatItems(effect, filled, placeholders) {
  const spec = effect.items;
  const items = vectorItems(effect, spec.list ? filled[spec.list] : void 0);
  const count = items.length;
  placeholders.set("itemCount", count);
  const perItem = items.map((item, i) => ({
    i,
    n: i + 1,
    count,
    href: item.href ?? "",
    label: item.label ?? "",
    ...effect.itemDerived?.(i, count, filled)
  }));
  const fillItem = (text, i, markup) => {
    const values = perItem[i];
    const whole = /^\{\{\s*item\.([A-Za-z_]\w*)\s*\}\}$/.exec(text);
    if (!markup && whole && whole[1] in values) return values[whole[1]];
    return text.replace(ITEM_PLACEHOLDER, (match, name) => {
      if (!(name in values)) return match;
      const value = String(values[name]);
      return markup ? escapeMarkup(value).replace(/\{/g, "&#123;").replace(/\}/g, "&#125;") : value;
    });
  };
  const walk = (v, i) => {
    if (typeof v === "string") return fillItem(v, i, false);
    if (Array.isArray(v)) return v.map((x) => walk(x, i));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, i)]));
    return v;
  };
  const svg = effect.motion.svg.replace(REPEAT_BLOCK, (_, block) => perItem.map((__, i) => fillItem(block, i, true)).join(""));
  const animate = effect.motion.animate?.flatMap((a) => {
    if (!motionStrings({ svg: "", animate: [a] }).some((t) => /\{\{\s*item\./.test(t))) return [a];
    return perItem.map((_, i) => {
      const out = walk(a, i);
      return spec.stagger ? { ...out, delay: (out.delay ?? 0) + i * spec.stagger } : out;
    });
  });
  return { ...effect.motion, svg, ...animate && { animate } };
}
function colorControl(name, hex, label) {
  return { name, type: "vec3", color: true, default: hexToRgb(hex) ?? [1, 1, 1], label: label ?? name };
}
function numberControl(name, value, min, max, label, step) {
  return { name, type: "float", default: value, min, max, label: label ?? name, step };
}

export {
  EFFECT_CATEGORIES,
  EFFECT_CATEGORY_GROUPS,
  categoryGroup,
  VIDEO_USES,
  VECTOR_CONTROL_TYPES,
  vectorControls,
  vectorEffectControls,
  vectorControlIssues,
  vectorControlDef,
  CURRENT_COLOR,
  isCurrentColor,
  renderVectorEffect,
  vectorItems,
  colorControl,
  numberControl
};
//# sourceMappingURL=chunk-2MDUMOWI.js.map