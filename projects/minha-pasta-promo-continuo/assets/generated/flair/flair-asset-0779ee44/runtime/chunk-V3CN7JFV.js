import {
  vectorEffectControls
} from "./chunk-2MDUMOWI.js";
import {
  parseControls
} from "./chunk-BONRGKQX.js";

// src/catalog/neubrutal.ts
var NEUBRUTAL = {
  ink: "#09090b",
  pink: "#ff2a85",
  cyan: "#06b6d4",
  yellow: "#facc15",
  purple: "#c084fc",
  paper: "#ffffff",
  shadowOffset: 8
};
var NEUBRUTAL_CATEGORIES = ["sticker", "comic", "splatter", "icon", "loader"];
function styleControls(defaults = {}) {
  return [
    `{{shadowStyle: int min=0 max=1 default=${defaults.style ?? 0} label='Shadow (0 soft, 1 hard)'}}`,
    `{{shadowOffset: float min=0 max=16 step=1 default=${defaults.offset ?? NEUBRUTAL.shadowOffset} label='Hard shadow offset'}}`,
    `{{inkWidth: float min=0 max=8 step=0.5 default=${defaults.ink ?? 0} label='Ink outline width'}}`,
    `{{inkColor: color default=${defaults.inkColor ?? "#09090B"} label='Ink'}}`,
    `{{sheen: float min=0 max=1 step=0.05 default=${defaults.sheen ?? 1} label='Sheen'}}`
  ].join(" ");
}
function styleDerived(v, soft = {}) {
  const hard = Math.round(Number(v.shadowStyle ?? 0)) === 1;
  const offset = Number(v.shadowOffset ?? NEUBRUTAL.shadowOffset);
  return {
    shDx: hard ? offset : 0,
    shDy: hard ? offset : soft.dy ?? 5,
    shBlur: hard ? 0 : soft.blur ?? 4,
    shAlpha: hard ? 1 : soft.alpha ?? 0.3,
    inkOn: Number(v.inkWidth ?? 0) > 0 ? 1 : 0,
    sheenA: Math.max(0, Math.min(1, Number(v.sheen ?? 1)))
  };
}
var styleShadow = (id) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="{{shDx}}" dy="{{shDy}}" stdDeviation="{{shBlur}}" flood-color="{{inkColor}}" flood-opacity="{{shAlpha}}"/></filter>`;
var hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map((c) => Math.round(c * 1e3) / 1e3);
};
var INKY = /ink|outline|stroke|line|text|label|word|frame|shadow|edge|rim|border|hand|needle|digit|letter|font|dark/i;
var PAPERY = /background|backdrop|paper|page|card|sheet|surface|bg\b|backing|glass|track|vat|panel/i;
function neubrutalValues(effect) {
  if (effect.kind !== "vector" && effect.kind !== "shader") return void 0;
  const controls = effect.kind === "shader" ? parseControls(effect.source) : vectorEffectControls(effect);
  const brights = [NEUBRUTAL.pink, NEUBRUTAL.cyan, NEUBRUTAL.yellow, NEUBRUTAL.purple];
  const values = {};
  let next = 0;
  for (const c of controls) {
    if (!c.color || c.type !== "vec3") continue;
    const words = `${c.name} ${c.label}`;
    if (effect.kind === "shader" && /^uBack(ground|drop)$/.test(c.name)) continue;
    if (INKY.test(words) && !/background/i.test(words)) values[c.name] = hex(NEUBRUTAL.ink);
    else if (PAPERY.test(words)) values[c.name] = hex(effect.kind === "vector" && /background|page/i.test(words) ? NEUBRUTAL.yellow : NEUBRUTAL.paper);
    else values[c.name] = hex(brights[next++ % brights.length]);
  }
  if (Object.keys(values).length < 2) return void 0;
  const names = new Set(controls.map((c) => c.name));
  if (names.has("shadowStyle")) values.shadowStyle = 1;
  if (names.has("shadowOffset")) values.shadowOffset = NEUBRUTAL.shadowOffset;
  if (names.has("sheen")) values.sheen = 0;
  if (names.has("inkWidth")) values.inkWidth = 3;
  if (names.has("inkColor")) values.inkColor = hex(NEUBRUTAL.ink);
  return values;
}
function withNeubrutal(effect) {
  if (!NEUBRUTAL_CATEGORIES.includes(effect.category)) return effect;
  if (effect.presets?.some((p) => p.name === "Neubrutal")) return effect;
  const values = neubrutalValues(effect);
  if (!values) return effect;
  const preset = { name: "Neubrutal", values };
  effect.presets = [...effect.presets ?? [], preset];
  return effect;
}

export {
  NEUBRUTAL,
  NEUBRUTAL_CATEGORIES,
  styleControls,
  styleDerived,
  styleShadow,
  neubrutalValues,
  withNeubrutal
};
//# sourceMappingURL=chunk-V3CN7JFV.js.map