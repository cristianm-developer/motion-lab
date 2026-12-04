import {
  DEVICE_KINDS,
  deviceIndex
} from "./chunk-L5KJULHX.js";
import {
  svgMarkupUrl
} from "./chunk-CFAGONHM.js";
import {
  MAX_PATH_POINTS,
  componentCount,
  rgbToHex
} from "./chunk-BONRGKQX.js";

// src/shader/schema.ts
var JSON_SCHEMA_DIALECT = "https://json-schema.org/draft/2020-12/schema";
var LABEL_UNITS = {
  px: "pixels",
  "\xB0": "degrees",
  deg: "degrees",
  s: "seconds",
  ms: "milliseconds",
  "%": "percent",
  hz: "hertz",
  x: "times"
};
function controlUnit(control) {
  if (control.unit) return control.unit;
  if (control.color || control.type === "bool" || control.type === "sampler2D" || control.type === "text" || control.type === "path") return void 0;
  const bracket = /\(([^)]+)\)\s*$/.exec(control.label)?.[1]?.trim().toLowerCase();
  return bracket ? LABEL_UNITS[bracket] : void 0;
}
function bareLabel(control) {
  return controlUnit(control) && !control.unit ? control.label.replace(/\s*\([^)]+\)\s*$/, "") : control.label;
}
var shortUrl = (url) => url.startsWith("data:") ? `a ${url.slice(5, url.search(/[;,]/))} data URL` : url.length > 80 ? `${url.slice(0, 79)}\u2026` : url;
var round = (n) => Math.round(n * 1e3) / 1e3;
var show = (value) => JSON.stringify(Array.isArray(value) ? value.map(round) : typeof value === "number" ? round(value) : value);
function anyCase(word) {
  return [...word].map((c) => `[${c.toUpperCase()}${c}]`).join("");
}
var IMAGE_URL_PATTERN = `^(?:|\\s*(?:${anyCase("http")}[Ss]?:|${anyCase("blob")}:|${anyCase("data")}:${anyCase("image")}/).*|(?!\\s*[A-Za-z][A-Za-z0-9+.-]*:)\\s*\\S.*)$`;
var CSS_COLOR_PATTERN = "^\\s*(?:#?(?:[0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})|(?:rgba?|hsla?|RGBA?|HSLA?)\\([^)]*\\))\\s*$";
function controlSchema(control, options = {}) {
  const title = bareLabel(control);
  const unit = controlUnit(control);
  const n = componentCount(control.type);
  const def = control.default;
  const range = `${round(control.min)} to ${round(control.max)}`;
  const inUnit = unit ? ` in ${unit}` : "";
  switch (control.type) {
    case "bool":
      return { type: "boolean", title, description: `${title}: on or off (default ${def}).`, default: def };
    case "text":
      return { type: "string", title, description: `${title}: text (default ${show(def)}).`, default: def };
    case "path": {
      const fit = control.path?.fit ?? "contain";
      const placed = fit === "none" ? "read in frame pixels from the top left" : `fitted into the frame (${fit}, keeping ${round((control.path?.margin ?? 0.1) * 100)}% of the shorter side clear)`;
      const d = String(def);
      return {
        title,
        description: `${title}: SVG path data like "M 10 80 C 40 10 65 10 95 80" (${placed}), or points [x0, y0, x1, y1, \u2026] in frame pixels from the top left, or "" for none. Resampled to at most ${MAX_PATH_POINTS} points (default ${d.length > 80 ? `${JSON.stringify(d.slice(0, 79) + "\u2026")}` : JSON.stringify(d)}).`,
        anyOf: [
          { type: "string", format: "svg-path", pattern: "^\\s*[Mm]" },
          { const: "" },
          { type: "array", items: { type: "number" }, minItems: 4 }
        ],
        default: def
      };
    }
    case "sampler2D":
      return {
        type: "string",
        title,
        description: `${title}: an image URL (https:, http:, blob:, data:image/\u2026 or a relative path), or "" for none (default ${def ? shortUrl(String(def)) : "none"}).`,
        pattern: IMAGE_URL_PATTERN,
        default: def
      };
    case "float":
    case "int":
      return {
        type: control.type === "int" ? "integer" : "number",
        title,
        description: `${title}${inUnit}: ${control.type === "int" ? "a whole number " : ""}from ${range} (default ${show(def)}).`,
        minimum: control.min,
        maximum: control.max,
        default: def
      };
  }
  if (control.color) {
    const channels = n === 4 ? "red, green, blue and alpha" : "red, green and blue";
    const hex = Array.isArray(def) ? rgbToHex(def) : String(def);
    const current = options.currentColor ? ', or "currentColor" to follow the surrounding text' : "";
    return {
      title,
      description: `${title}: a colour, as ${n} sRGB channels (${channels}) from 0 to 1, or a CSS colour string such as "${hex}"${current} (default ${hex}).`,
      anyOf: [
        { type: "array", items: { type: "number", minimum: 0, maximum: 1 }, minItems: n, maxItems: n },
        { type: "string", pattern: CSS_COLOR_PATTERN },
        ...options.currentColor ? [{ const: "currentColor" }] : []
      ],
      default: def,
      examples: [hex]
    };
  }
  const axes = ["x", "y", "z", "w"].slice(0, n).join(", ");
  return {
    type: "array",
    title,
    description: `${title}${inUnit}: ${n} numbers (${axes}), each from ${range} (default ${show(def)}).`,
    items: { type: "number", minimum: control.min, maximum: control.max },
    minItems: n,
    maxItems: n,
    default: def
  };
}
function controlsSchema(controls, meta = {}) {
  return {
    $schema: JSON_SCHEMA_DIALECT,
    ...meta.$id && { $id: meta.$id },
    ...meta.title && { title: meta.title },
    ...meta.description && { description: meta.description },
    type: "object",
    properties: Object.fromEntries(controls.map((c) => [c.name, controlSchema(c, meta)])),
    additionalProperties: false
  };
}

// src/catalog/montage.ts
var MONTAGE_ITEM_FIELDS = ["image", "svg", "device", "label"];
function montageValues(id, spec, items) {
  if (!Array.isArray(items)) return { ok: false, issues: [`"${id}"'s items are a list of { "image": url } or { "svg": markup } items, each with an optional "device" and "label".`] };
  const issues = [];
  if (items.length < spec.min || items.length > spec.max) issues.push(`"${id}" takes ${spec.min} to ${spec.max} items; ${items.length} ${items.length === 1 ? "was" : "were"} given.`);
  const pictures = [];
  items.forEach((raw, i) => {
    const where = `Item ${i + 1}`;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return void issues.push(`${where} is an object: { "image": url } or { "svg": markup }, with an optional "device" and "label".`);
    const item = raw;
    const extra = Object.keys(item).filter((k) => !MONTAGE_ITEM_FIELDS.includes(k));
    if (extra.length) issues.push(`${where} has no field ${extra.map((k) => `"${k}"`).join(", ")}; items take ${MONTAGE_ITEM_FIELDS.map((k) => `"${k}"`).join(", ")}.`);
    const hasImage = typeof item.image === "string" && item.image.trim() !== "";
    const hasSvg = typeof item.svg === "string" && item.svg.trim() !== "";
    if (hasImage === hasSvg) return void issues.push(`${where} needs one picture: "image" (a URL or data: URL) or "svg" (markup), not ${hasImage ? "both" : "neither"}.`);
    const href = hasSvg ? svgMarkupUrl(item.svg) : item.image.trim();
    if (spec.cycle === "repeat" && !/^data:image\//i.test(href))
      issues.push(`${where} is the picture ${JSON.stringify(href.slice(0, 80))}; "${id}" is a vector montage, drawn inside an SVG, which shows only SVG markup ("svg") or data:image/\u2026 URLs. Give it one of those, or use a shader montage for pictures by URL.`);
    if (item.device !== void 0 && (typeof item.device !== "string" || deviceIndex(item.device) === void 0))
      issues.push(`${where} names the device ${JSON.stringify(item.device)}; devices are ${DEVICE_KINDS.join(", ")}.`);
    if (item.label !== void 0 && typeof item.label !== "string") issues.push(`${where}'s "label" is words.`);
    pictures.push({ href, ...typeof item.device === "string" && deviceIndex(item.device) !== void 0 && { device: deviceIndex(item.device) }, ...typeof item.label === "string" && { label: item.label } });
  });
  if (issues.length) return { ok: false, issues };
  const values = {};
  if (spec.cycle === "repeat") {
    values[spec.list] = JSON.stringify(pictures.map((p) => ({ href: p.href, ...p.label !== void 0 && { label: p.label } })));
    return { ok: true, values, shown: pictures.length };
  }
  const put = (slot, p) => {
    values[spec.slots[slot]] = p.href;
    const control = spec.devices?.[slot];
    if (control && p.device !== void 0) values[control] = p.device;
  };
  if (spec.cycle === "carousel") {
    put(0, pictures[0]);
    put(1, pictures[1 % pictures.length]);
    if (spec.progress) values[spec.progress] = 0;
  } else pictures.slice(0, spec.slots.length).forEach((p, i) => put(i, p));
  if (spec.count) values[spec.count] = Math.min(pictures.length, spec.slots.length);
  return { ok: true, values, shown: Math.min(pictures.length, spec.cycle === "carousel" ? 1 : spec.slots.length) };
}

export {
  JSON_SCHEMA_DIALECT,
  controlUnit,
  IMAGE_URL_PATTERN,
  CSS_COLOR_PATTERN,
  controlSchema,
  controlsSchema,
  MONTAGE_ITEM_FIELDS,
  montageValues
};
//# sourceMappingURL=chunk-MXLHLXDK.js.map