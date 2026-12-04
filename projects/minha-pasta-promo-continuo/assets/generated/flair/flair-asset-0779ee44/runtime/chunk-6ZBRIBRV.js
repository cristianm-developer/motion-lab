import {
  vectorControlDef
} from "./chunk-2MDUMOWI.js";
import {
  checkControlValue,
  controlValue
} from "./chunk-BONRGKQX.js";

// src/catalog/listed-controls.ts
function listedControls(effect) {
  return effect.controls.map((c, i) => vectorControlDef(c, i + 1));
}
function listedValues(effect, options = {}) {
  const issues = [];
  const controls = listedControls(effect);
  let preset;
  if (options.preset !== void 0) {
    preset = effect.presets?.find((p) => p.name === options.preset)?.values;
    if (!preset) {
      const names = (effect.presets ?? []).map((p) => `"${p.name}"`).join(", ");
      issues.push(`"${effect.id}" has no preset "${options.preset}"; ${names ? `its presets are ${names}` : "it has none"}.`);
    }
  }
  const given = {};
  for (const [name, value] of Object.entries(options.values ?? {})) {
    const control = controls.find((c) => c.name === name);
    if (!control) {
      issues.push(`"${effect.id}" has no control "${name}"; ${controls.length ? `its controls are ${controls.map((c) => c.name).join(", ")}` : "it has none"}.`);
      continue;
    }
    const check = checkControlValue(control, value);
    if (check.ok) given[name] = check.value;
    else issues.push(`"${effect.id}": ${check.message}`);
  }
  const merged = { ...preset, ...given };
  return { values: Object.fromEntries(controls.map((c) => [c.name, controlValue(c, merged)])), issues };
}

export {
  listedControls,
  listedValues
};
//# sourceMappingURL=chunk-6ZBRIBRV.js.map