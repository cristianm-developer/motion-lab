import {
  inputsOf
} from "./chunk-TJPJVTLC.js";
import {
  CURRENT_COLOR,
  isCurrentColor,
  vectorControlDef,
  vectorEffectControls
} from "./chunk-G2HJ4IKN.js";
import {
  controlValue,
  parseControls
} from "./chunk-ZIHP7NDO.js";

// src/catalog/core.ts
var inputsCache = /* @__PURE__ */ new WeakMap();
function effectInputs(effect) {
  let inputs = inputsCache.get(effect);
  if (!inputs) inputsCache.set(effect, inputs = inputsOf(effect, effectControls(effect)));
  return inputs;
}
function drawsAlpha(effect, values) {
  if (effect.kind !== "shader") return false;
  const controls = effectControls(effect);
  const below1 = (name) => {
    const control = controls.find((c) => c.name === name);
    if (!control) return void 0;
    const value = values?.[name] ?? control.default;
    return typeof value === "number" && value < 1;
  };
  if (!values) return Boolean(effect.transparent) || below1("uBackgroundAlpha") !== void 0 || below1("uBackdropAlpha") !== void 0;
  return below1("uBackgroundAlpha") ?? (Boolean(effect.transparent) || below1("uBackdropAlpha") === true);
}
function effectControls(effect) {
  if (effect.kind === "camera" || effect.kind === "timing" || effect.kind === "text-treatment") return effect.controls.map((c, i) => vectorControlDef(c, i + 1));
  return effect.kind === "shader" ? parseControls(effect.source) : vectorEffectControls(effect);
}
function effectDefaults(effect, options = {}) {
  const preset = options.preset ? effect.presets?.find((p) => p.name === options.preset)?.values : void 0;
  const merged = { ...preset, ...options.values };
  const keep = (c) => effect.kind === "vector" && c.color && isCurrentColor(merged[c.name]);
  return Object.fromEntries(effectControls(effect).map((c) => [c.name, keep(c) ? CURRENT_COLOR : controlValue(c, merged)]));
}
function shaderRestTime(effect) {
  if (effect.kind !== "shader") return void 0;
  return effect.rest ?? effect.build ?? 1;
}

export {
  effectInputs,
  drawsAlpha,
  effectControls,
  effectDefaults,
  shaderRestTime
};
//# sourceMappingURL=chunk-XSFVJR3T.js.map