import {
  didYouMean
} from "./chunk-27K5MRB7.js";
import {
  withNeubrutal
} from "./chunk-REDFXXOO.js";
import {
  renderVectorEffect,
  vectorEffectControls
} from "./chunk-G2HJ4IKN.js";
import {
  parseControls
} from "./chunk-ZIHP7NDO.js";

// src/catalog/ui-hints.ts
var UI_COLOR_ROLES = [
  "surface",
  "surface-raised",
  "ink",
  "ink-muted",
  "accent",
  "accent-ink",
  "border",
  "focus",
  "track-on",
  "track-off",
  "success",
  "warning",
  "danger",
  "overlay"
];
var reading = (n) => String(Math.round(n * 100) / 100);
function gaugeAsProgress(props) {
  const value = props.value;
  const max = typeof props.max === "number" ? props.max : 100;
  const unit = typeof props.unit === "string" ? props.unit : "";
  const label = typeof props.label === "string" && props.label.trim() ? props.label.trim() : "";
  const percent = Math.max(0, Math.min(100, value / max * 100));
  return { implements: "progress", props: { value: Math.round(percent * 100) / 100, label: label ? `${label}: ${reading(value)}${unit}` : `${reading(value)}${unit}` } };
}
function loaderAsProgress(props) {
  const value = props.value;
  if (typeof value !== "number") return { implements: "spinner", props: {} };
  return { implements: "progress", props: { value: Math.round(value * 1e4) / 100 } };
}
var WEB = ["react", "svelte", "html-page"];
function loaderUi(colorRoles, example, platforms = WEB) {
  return {
    implements: "loader",
    group: "paradigm",
    contract: {
      props: {
        type: "object",
        properties: {
          value: {
            type: ["number", "null"],
            minimum: 0,
            maximum: 1,
            description: "How far along the job is, 0\u20131; null (or left out) while it cannot tell, so the loader plays its own loop."
          }
        },
        additionalProperties: false
      },
      state: [],
      events: [],
      a11y: { role: "progressbar", keyboard: {}, labelFrom: "aria-label", reducedMotionAt: 1 },
      colorRoles,
      motion: true,
      sizing: { mode: "fill" }
    },
    platforms,
    example: { value: example },
    fallback: "progress"
  };
}
var UI_HINTS = {
  "toggle-switch": {
    ui: {
      implements: "switch",
      contract: {
        props: { type: "object", properties: {}, additionalProperties: false },
        state: [{ name: "checked", schema: { type: "boolean" }, event: "change", description: "Whether the switch is on." }],
        events: [
          {
            name: "change",
            payload: { type: "object", properties: { checked: { type: "boolean" } }, required: ["checked"] },
            description: "The user flipped it; `checked` is the value asked for."
          }
        ],
        a11y: { role: "switch", keyboard: { Space: "toggle", Enter: "toggle" }, labelFrom: "aria-label", reducedMotionAt: 1 },
        colorRoles: ["surface", "track-off", "track-on", "surface-raised"],
        motion: false,
        sizing: { mode: "intrinsic", aspectRatio: 5 / 3 }
      },
      platforms: WEB,
      example: { checked: true }
    },
    bindings: {
      props: {},
      colors: { surface: "background", "track-off": "off", "track-on": "on", "surface-raised": "knob" },
      state: { checked: { interaction: "click" } }
    }
  },
  "progress-bar": {
    ui: {
      implements: "progress",
      contract: {
        props: {
          type: "object",
          properties: {
            value: { type: "number", minimum: 0, maximum: 100, description: "Percent done." },
            label: { type: "string", description: "What is in progress; also its accessible name." }
          },
          required: ["value"],
          additionalProperties: false
        },
        state: [],
        events: [],
        // At rest the bar is full to its value; its loop fades it out after.
        a11y: { role: "progressbar", keyboard: {}, labelFrom: "prop", reducedMotionAt: 0.5 },
        colorRoles: ["accent", "track-off", "ink"],
        motion: false,
        sizing: { mode: "intrinsic", aspectRatio: 260 / 64 }
      },
      platforms: WEB,
      example: { value: 68, label: "Uploading" }
    },
    bindings: { props: { value: "value", label: "label" }, colors: { accent: "accent", "track-off": "track", ink: "ink" } }
  },
  gauge: {
    ui: {
      implements: "gauge",
      group: "data-visual",
      contract: {
        props: {
          type: "object",
          properties: {
            value: { type: "number", minimum: 0, description: "The reading." },
            max: { type: "number", exclusiveMinimum: 0, description: "The scale's maximum (default 100)." },
            unit: { type: "string", description: 'Written after the reading, e.g. "%" or " km/h".' },
            label: { type: "string", description: "What it measures; also its accessible name." }
          },
          required: ["value"],
          additionalProperties: false
        },
        state: [],
        events: [],
        a11y: { role: "meter", keyboard: {}, labelFrom: "prop", reducedMotionAt: 1 },
        colorRoles: ["success", "warning", "danger", "accent", "surface", "ink"],
        motion: false,
        sizing: { mode: "intrinsic", aspectRatio: 24 / 17 }
      },
      platforms: WEB,
      example: { value: 72, max: 100, unit: "%", label: "Performance" },
      fallback: "progress"
    },
    bindings: {
      props: { value: "value", max: "max", unit: "unit", label: "label" },
      colors: { success: "low", warning: "mid", danger: "high", accent: "needleColor", surface: "hub", ink: "ink" }
    },
    fallback: gaugeAsProgress
  },
  "liquid-loader": {
    ui: loaderUi(["accent", "track-off", "border"], 0.6),
    bindings: { props: {}, colors: { accent: "uLiquid", "track-off": "uBack", border: "uGlass" }, progress: { control: "uProgress", animate: "uAnimate" } },
    fallback: loaderAsProgress
  },
  "flame-loader": {
    ui: loaderUi(["track-off"], 0.65),
    bindings: { props: {}, colors: { "track-off": "uTrack" }, progress: { control: "uProgress", animate: "uAnimate" } },
    fallback: loaderAsProgress
  },
  "generating-field": {
    ui: loaderUi(["accent", "accent-ink", "focus"], null),
    bindings: { props: {}, colors: { accent: "uColorA", "accent-ink": "uColorB", focus: "uColorC" }, progress: { control: "uProgress", animate: "uAnimate" } },
    fallback: loaderAsProgress
  },
  "slop-vat": {
    ui: loaderUi(["accent", "surface", "ink"], 0.4),
    bindings: { props: {}, colors: { accent: "slop", surface: "vat", ink: "inkColor" }, progress: { control: "level", animate: "animate" } },
    fallback: loaderAsProgress
  }
};
function uiHint(id) {
  return Object.hasOwn(UI_HINTS, id) ? UI_HINTS[id] : void 0;
}
function effectUi(effect, controls) {
  if (effect.kind !== "vector" && effect.kind !== "shader") return void 0;
  const hint = uiHint(effect.id);
  if (!hint) return void 0;
  const byName = new Map((controls ?? (effect.kind === "shader" ? parseControls(effect.source) : vectorEffectControls(effect))).map((c) => [c.name, c]));
  const { props, colors, state, progress } = hint.bindings;
  if (!Object.values(props).every((name) => byName.has(name))) return void 0;
  if (!Object.values(colors).every((name) => byName.get(name)?.color)) return void 0;
  if (state && Object.values(state).some((s) => s.interaction === "click") && (effect.kind !== "vector" || effect.trigger !== "click")) return void 0;
  if (progress) {
    const level = byName.get(progress.control);
    if (!level || level.type !== "float" && level.type !== "int") return void 0;
    if (progress.animate !== void 0 && byName.get(progress.animate)?.type !== "bool") return void 0;
  }
  return hint;
}
function progressValues(effect, binding, value) {
  const controls = effect.kind === "shader" ? parseControls(effect.source) : effect.kind === "vector" ? vectorEffectControls(effect) : [];
  const level = controls.find((c) => c.name === binding.control);
  if (value === null) return binding.animate ? { [binding.animate]: true } : {};
  const min = level?.min ?? 0;
  const max = level?.max ?? 1;
  return { [binding.control]: min + (max - min) * value, ...binding.animate && { [binding.animate]: false } };
}
var typeOf = (v) => Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
function misfit(value, schema) {
  if (!schema) return void 0;
  const type = schema.type;
  if (Array.isArray(type)) {
    const fits = type.some((t) => misfit(value, { ...schema, type: t }) === void 0);
    if (fits) return void 0;
    if (!type.some((t) => t === "integer" || t === "number" ? typeof value === "number" : typeOf(value) === t)) return `must be ${type.map((t) => t === "null" ? "null" : t === "integer" ? "an integer" : `a ${String(t)}`).join(" or ")}, not ${JSON.stringify(value)}`;
    return misfit(value, { ...schema, type: typeOf(value) === "number" ? type.includes("integer") ? "integer" : "number" : typeOf(value) });
  }
  const wrong = type === "integer" ? !Number.isInteger(value) : type === "number" ? typeof value !== "number" || !Number.isFinite(value) : typeof type === "string" && typeOf(value) !== type;
  if (wrong) return `must be ${type === "integer" ? "an integer" : `a ${String(type)}`}, not ${JSON.stringify(value)}`;
  if (typeof value === "number") {
    if (typeof schema.minimum === "number" && value < schema.minimum) return `must be at least ${schema.minimum}, not ${value}`;
    if (typeof schema.maximum === "number" && value > schema.maximum) return `must be at most ${schema.maximum}, not ${value}`;
    if (typeof schema.exclusiveMinimum === "number" && value <= schema.exclusiveMinimum) return `must be more than ${schema.exclusiveMinimum}, not ${value}`;
  }
  return void 0;
}
function uiValues(effect, input) {
  const hint = effectUi(effect);
  if (!hint) throw new Error(`"${effect.id}" is not offered as a UI component, so it takes no typed data; give it control values instead (UI_HINTS lists the effects that are).`);
  const props = hint.ui.contract?.props?.properties ?? {};
  const stateFields = hint.ui.contract?.state ?? [];
  const out = { values: {}, state: {} };
  for (const [name, value] of Object.entries(input)) {
    if (value === void 0) continue;
    const field = stateFields.find((s) => s.name === name);
    if (!field && !Object.hasOwn(props, name)) {
      const takes = [...Object.keys(props), ...stateFields.map((s) => s.name)].map((t) => `"${t}"`);
      throw new Error(`"${effect.id}" (${hint.ui.implements}) has no prop "${name}"; it takes ${takes.join(", ") || "nothing"}.`);
    }
    const why = misfit(value, field ? field.schema : props[name]);
    if (why) throw new Error(`"${effect.id}"'s "${name}" ${why}.`);
    if (field) out.state[name] = value;
    else if (name === "value" && hint.bindings.progress) Object.assign(out.values, progressValues(effect, hint.bindings.progress, value));
    else out.values[hint.bindings.props[name]] = value;
  }
  return out;
}
function uiFallback(effect, input) {
  uiValues(effect, input);
  const hint = effectUi(effect);
  if (!hint?.ui.fallback || !hint.fallback) return void 0;
  const props = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== void 0));
  return hint.fallback(props);
}
function fnv1a64(text) {
  let h0 = 8997;
  let h1 = 33826;
  let h2 = 40164;
  let h3 = 52210;
  for (const b of new TextEncoder().encode(text)) {
    h0 ^= b;
    const t0 = h0 * 435;
    let t1 = h1 * 435;
    let t2 = h2 * 435 + (h0 << 8);
    let t3 = h3 * 435 + (h1 << 8);
    t1 += t0 >>> 16;
    t2 += t1 >>> 16;
    t3 += t2 >>> 16;
    h0 = t0 & 65535;
    h1 = t1 & 65535;
    h2 = t2 & 65535;
    h3 = t3 & 65535;
  }
  return [h3, h2, h1, h0].map((h) => h.toString(16).padStart(4, "0")).join("");
}
function canonical(value) {
  return JSON.stringify(
    value,
    (_key, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) : v
  );
}
function uiContentHash(effect, hint, controls) {
  const drawn = effect.kind === "vector" ? [renderVectorEffect(effect, {}), renderVectorEffect(effect, uiValues(effect, hint.ui.example ?? {}).values)] : effect.kind === "shader" ? [effect.source, uiValues(effect, hint.ui.example ?? {}).values] : [];
  return fnv1a64(
    canonical({
      id: effect.id,
      ui: hint.ui,
      bindings: hint.bindings,
      controls,
      presets: effect.presets ?? [],
      ...effect.kind === "vector" && { hold: effect.hold ?? null, trigger: effect.trigger ?? null },
      drawn,
      ...hint.fallback && { fallback: hint.fallback(hint.ui.example ?? {}) }
    })
  );
}

// src/catalog/inputs.ts
var EFFECT_INPUTS = ["image", "video", "svg", "text", "mask", "path", "audio", "items"];
var EFFECT_INTERACTIONS = ["hover", "press", "click", "trail", "pointer", "scroll"];
function isTextImage(url) {
  if (!url.startsWith("data:image/svg+xml;charset=utf-8,")) return false;
  try {
    return decodeURIComponent(url.slice(url.indexOf(",") + 1)).includes("<text");
  } catch {
    return false;
  }
}
var PATH_DATA = /^\s*[Mm]\s*[-+.\d]/;
function textSlot(control) {
  const value = String(control.default);
  const holds = control.name === "font" || /\bfont\b/i.test(control.label) ? "font" : PATH_DATA.test(value) ? "path" : control.name === "glyphs" ? "glyphs" : "copy";
  return { name: control.name, label: control.label, holds, default: value };
}
var codeOf = (source) => source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
function shaderInteractions(source) {
  const code = codeOf(source);
  const found = /* @__PURE__ */ new Set();
  if (/\biClicks\b/.test(code)) found.add("click");
  if (/\biTrail\b/.test(code)) found.add("trail");
  if (/\biPointer\s*\.\s*z\b/.test(code)) found.add("hover");
  if (/\biPointer\s*\.\s*w\b/.test(code) || /\biMouse\s*\.\s*z\b/.test(code)) found.add("press");
  if (/\biPointer\s*\.\s*xy?\b/.test(code) || /\biMouse\s*\.\s*xy?\b/.test(code)) found.add("pointer");
  if (/\biScroll\b/.test(code)) found.add("scroll");
  return EFFECT_INTERACTIONS.filter((i) => found.has(i));
}
function inputsOf(effect, controls) {
  if (effect.kind === "camera") {
    return { accepts: ["image", "video", "svg"], images: [{ name: "uImage", label: "Preview picture", wants: "picture" }], texts: [], video: "filter", interactions: [], transparent: false };
  }
  if (effect.kind === "timing") {
    return { accepts: ["video"], images: [{ name: "footage", label: "Footage", wants: "picture" }], texts: [], interactions: [], transparent: false };
  }
  if (effect.kind === "text-treatment") {
    return { accepts: ["text"], images: [], texts: [], interactions: [], transparent: false };
  }
  const accepts = /* @__PURE__ */ new Set();
  const images = [];
  const texts = [];
  for (const control of controls) {
    if (control.type === "sampler2D") {
      const value = String(control.default);
      const video = effect.kind === "shader" ? effect.video : void 0;
      const wants = isTextImage(value) ? "text" : video === "none" ? "mask" : "picture";
      images.push({ name: control.name, label: control.label, wants });
      if (wants === "picture") {
        accepts.add("image").add("svg");
        if (video && video !== "none") accepts.add("video");
      } else {
        accepts.add("mask").add("svg").add("text").add("image");
      }
    } else if (control.type === "text") {
      if (control.name === effect.items?.list) continue;
      const slot = textSlot(control);
      texts.push(slot);
      if (slot.holds === "copy") accepts.add("text");
      if (slot.holds === "path") accepts.add("path");
    } else if (control.type === "path") {
      texts.push({ name: control.name, label: control.label, holds: "path", default: typeof control.default === "string" ? control.default : JSON.stringify(control.default) });
      accepts.add("path");
    }
  }
  if (effect.kind === "shader" && /\bi(Audio|Spectrum|Beat)\b/.test(codeOf(effect.source))) accepts.add("audio");
  if (effect.items) accepts.add("items");
  const interactions = effect.kind === "vector" ? effect.trigger ? [effect.trigger] : [] : shaderInteractions(effect.source);
  return {
    accepts: EFFECT_INPUTS.filter((i) => accepts.has(i)),
    images,
    texts,
    ...effect.kind === "shader" && effect.video ? { video: effect.video } : {},
    interactions,
    ...effect.kind === "vector" && effect.trigger ? { trigger: effect.trigger } : {},
    transparent: effect.kind === "shader" ? Boolean(effect.transparent) : false,
    ...effect.items && { items: { min: effect.items.min, max: effect.items.max, slots: [...effect.items.slots], cycle: effect.items.cycle, ...effect.items.list && { list: effect.items.list }, ...effect.items.count && { count: effect.items.count }, ...effect.items.devices && { devices: [...effect.items.devices] }, ...effect.items.progress && { progress: effect.items.progress } } }
  };
}

// src/catalog/modules.generated.ts
var EFFECT_MODULES = {
  "anime": () => import("./anime-WWY2MZVI.js"),
  "annotation": () => import("./annotation-5LV6A2PS.js"),
  "beauty": () => import("./beauty-KLNFTV5Z.js"),
  "broadcast": () => import("./broadcast-HJQNVITK.js"),
  "bubble": () => import("./bubble-OMIN6ILH.js"),
  "camera": () => import("./camera-US5Q3QQN.js"),
  "cinematic": () => import("./cinematic-ZQR2YDBY.js"),
  "comic": () => import("./comic-KZKHQB5J.js"),
  "crt": () => import("./crt-BHAEM6JJ.js"),
  "data": () => import("./data-QFVG42U3.js"),
  "electric": () => import("./electric-RABTOMXC.js"),
  "emergency": () => import("./emergency-EQ7OPTS4.js"),
  "film": () => import("./film-WVJPRQET.js"),
  "fire": () => import("./fire-5G5ONX5S.js"),
  "glow": () => import("./glow-ZKQWPBMY.js"),
  "hologram": () => import("./hologram-TMQPOQ3P.js"),
  "horror": () => import("./horror-GR3H5H2A.js"),
  "icons": () => import("./icons-Z55ZOLKW.js"),
  "impact": () => import("./impact-UIKAK6EU.js"),
  "interaction": () => import("./interaction-SSGT4BGC.js"),
  "lighting": () => import("./lighting-FTIXRX7O.js"),
  "loaders": () => import("./loaders-3XT3BPDS.js"),
  "melt": () => import("./melt-GXOZKQGB.js"),
  "meme": () => import("./meme-PEJUFNMI.js"),
  "moments": () => import("./moments-SSU5MT3U.js"),
  "montage-vector": () => import("./montage-vector-SD6DSPB3.js"),
  "morph": () => import("./morph-5NKDGKXW.js"),
  "pixel": () => import("./pixel-WW2X5CT6.js"),
  "promo": () => import("./promo-QN4OOLAP.js"),
  "pyro": () => import("./pyro-AO3NFCGF.js"),
  "scroll": () => import("./scroll-ZSBXU3P6.js"),
  "shaders/anime": () => import("./anime-JPJH5OJZ.js"),
  "shaders/atmosphere": () => import("./atmosphere-MNCXHSM4.js"),
  "shaders/audio": () => import("./audio-UHUF2S2R.js"),
  "shaders/beauty": () => import("./beauty-YK4YQSNF.js"),
  "shaders/bubble": () => import("./bubble-7KPK5266.js"),
  "shaders/censor": () => import("./censor-ZLKWV6ZC.js"),
  "shaders/cinematic": () => import("./cinematic-KTU53KZV.js"),
  "shaders/comic": () => import("./comic-RZQLIHRH.js"),
  "shaders/creatures": () => import("./creatures-NU46Z5CU.js"),
  "shaders/crt": () => import("./crt-KX5IBNMS.js"),
  "shaders/debris": () => import("./debris-NS3ZRF46.js"),
  "shaders/decay": () => import("./decay-CC7AAOQL.js"),
  "shaders/distortion": () => import("./distortion-EMQ2GOKM.js"),
  "shaders/electric": () => import("./electric-34LS6G4P.js"),
  "shaders/emergency": () => import("./emergency-O3ZIPYB7.js"),
  "shaders/film": () => import("./film-ZSEND6KH.js"),
  "shaders/fire": () => import("./fire-TMASAV5P.js"),
  "shaders/glass": () => import("./glass-PBQHGHEY.js"),
  "shaders/glow": () => import("./glow-WZRPAKSP.js"),
  "shaders/gore": () => import("./gore-MJH4CH4G.js"),
  "shaders/gradients": () => import("./gradients-37DAZ7S4.js"),
  "shaders/gradients-more": () => import("./gradients-more-6VPVEKVH.js"),
  "shaders/growth": () => import("./growth-IOXUGN56.js"),
  "shaders/haunted": () => import("./haunted-CTM5NUQN.js"),
  "shaders/hologram": () => import("./hologram-IBUFCPAP.js"),
  "shaders/horror": () => import("./horror-FQX2IH7Q.js"),
  "shaders/horror-transitions": () => import("./horror-transitions-VBN6ABPV.js"),
  "shaders/image": () => import("./image-6O7BCZSJ.js"),
  "shaders/impact": () => import("./impact-LWYH5X4S.js"),
  "shaders/interaction": () => import("./interaction-FSUSIGR3.js"),
  "shaders/iridescent": () => import("./iridescent-WCW6CZTG.js"),
  "shaders/light": () => import("./light-CH5R252H.js"),
  "shaders/lighting": () => import("./lighting-3F26SCES.js"),
  "shaders/loaders": () => import("./loaders-XIZOC3KH.js"),
  "shaders/melt": () => import("./melt-WS5ZU2UJ.js"),
  "shaders/meme": () => import("./meme-KA7M7L3V.js"),
  "shaders/mirror": () => import("./mirror-7NJD2742.js"),
  "shaders/moments": () => import("./moments-CCMA7S7K.js"),
  "shaders/montage": () => import("./montage-WULUQ642.js"),
  "shaders/montage-gallery": () => import("./montage-gallery-EJWQMPD6.js"),
  "shaders/morph": () => import("./morph-J4FJWAUR.js"),
  "shaders/occult": () => import("./occult-FMI2CTY5.js"),
  "shaders/organic": () => import("./organic-3SECYCC5.js"),
  "shaders/overlay": () => import("./overlay-UZKADVAY.js"),
  "shaders/particles": () => import("./particles-PQKA5MNO.js"),
  "shaders/paths": () => import("./paths-6LYNXVGK.js"),
  "shaders/patterns": () => import("./patterns-57SHNLKA.js"),
  "shaders/phyllotaxis": () => import("./phyllotaxis-76FTJQTF.js"),
  "shaders/pixel": () => import("./pixel-RIJ2U7UP.js"),
  "shaders/promo": () => import("./promo-4KJ3CQ2I.js"),
  "shaders/pyro": () => import("./pyro-OA7ZNXOF.js"),
  "shaders/recap": () => import("./recap-JYDAKSYZ.js"),
  "shaders/relief": () => import("./relief-VPKPZWYV.js"),
  "shaders/retro": () => import("./retro-XXBY5QED.js"),
  "shaders/scroll": () => import("./scroll-AM4FGGWF.js"),
  "shaders/shadow": () => import("./shadow-MKLFTDLJ.js"),
  "shaders/shock": () => import("./shock-R3O537SJ.js"),
  "shaders/sketch": () => import("./sketch-STXB7K3W.js"),
  "shaders/space-more": () => import("./space-more-CV7Q3TWB.js"),
  "shaders/splatter": () => import("./splatter-U7SGRLFQ.js"),
  "shaders/sticker": () => import("./sticker-FSPQ7CFO.js"),
  "shaders/text": () => import("./text-LCCSWVGZ.js"),
  "shaders/three-d": () => import("./three-d-65KZSVQT.js"),
  "shaders/timewarp": () => import("./timewarp-H3GZLRX7.js"),
  "shaders/trail": () => import("./trail-7ESFMFFH.js"),
  "shaders/treatments": () => import("./treatments-J3VIBJRR.js"),
  "shaders/ui": () => import("./ui-4GBX27DO.js"),
  "shaders/water": () => import("./water-6WPYL3EV.js"),
  "shaders/weather": () => import("./weather-IKPLPIVO.js"),
  "shaders/web": () => import("./web-QL7ZGHFY.js"),
  "shadow": () => import("./shadow-B2OUCLAF.js"),
  "splatter": () => import("./splatter-6LRYRZHG.js"),
  "sticker": () => import("./sticker-4UN4XR4K.js"),
  "text": () => import("./text-ZGJKRQ5V.js"),
  "timewarp": () => import("./timewarp-4U5GM4KK.js"),
  "timing": () => import("./timing-AWEUGER3.js"),
  "trail": () => import("./trail-446U3DY2.js"),
  "treatment": () => import("./treatment-5ET3NO6L.js"),
  "ui": () => import("./ui-QS3OACQ5.js"),
  "vector": () => import("./vector-RPU2Z2RB.js"),
  "web": () => import("./web-IVS7RGO6.js")
};
var EFFECT_IDS = {
  "anime": "menacing eyecatch",
  "annotation": "hand-circle hand-arrow callout bracket-note scribble-out redact-box step-badges focus-box fake-cursor tooltip-tour presence-cursors selection-frame",
  "beauty": "lipstick-swipe swatch-reveal",
  "broadcast": "lower-third lower-third-stacked title-card logo-reveal logo-sting end-card countdown subscribe-button news-ticker scoreboard chapter-marker",
  "bubble": "chat-bubble bubble-pop-loader",
  "camera": "camera-glide camera-whip-pan camera-punch-zoom camera-cut camera-ken-burns camera-crash-zoom camera-handheld",
  "cinematic": "opening-credits end-credits-roll",
  "comic": "sound-effect speech-bubble fight-cloud dizzy-stars cartoon-poof line-boil doodle-burst anime-emotes",
  "crt": "crt-terminal",
  "data": "donut-chart pie-chart gauge bar-race sparkline leaderboard area-chart kpi-tile rolodex fan-out-links hub-spoke-graph stat-cards year-scrubber sentiment-tile branch-menu metric-strip sticky-board sheet-fill",
  "electric": "zap-icon power-button battery-charge",
  "emergency": "caution-tape emergency-alert",
  "film": "film-projector",
  "fire": "flame-icon match-strike",
  "glow": "glow-ring-pulse glow-button",
  "hologram": "holo-hud holo-panel",
  "horror": "haunted-hover emergency-broadcast poltergeist coffin-loader candle-burndown ghost-loader skeleton-hand-loader jack-o-lantern bat-flap skull-chatter",
  "icons": "weather-icons notification-bell animated-arrows emoji-reactions bookmark-star trash-delete lock-unlock wifi-signal wish-star",
  "impact": "hit-marker",
  "interaction": "like-button toggle-switch checkbox menu-toggle bookmark copy-button send-button download-button link-hover button-hover-fill tooltip-pop press-button toast-notification slider-scrub card-fan",
  "lighting": "lamp-switch",
  "loaders": "skeleton-shimmer progress-bar indeterminate-bar step-progress circle-dots-loader wave-bars hourglass infinity-loader orbit-loader shape-morph-loader riffle-shuffle",
  "melt": "ice-cube-melt candle",
  "meme": "impact-caption deal-with-it stonks-chart error-cascade bonk hitmarker-montage reaction-rain wordart-text",
  "moments": "goo-drop-reveal slop-vat memphis-burst",
  "montage-vector": "logo-wall",
  "morph": "shape-morph icon-toggle morph-sequence gooey-morph particle-morph digit-morph word-to-icons",
  "pixel": "pixel-text coin-spin space-invader pixel-heart-health rpg-dialog led-ticker pixel-explosion chomp-loader pixel-snake-loader pixel-weather",
  "promo": "slime-drop app-window",
  "pyro": "firework-burst",
  "scroll": "scroll-draw scroll-counter scroll-steps",
  "shaders/anime": "manga-tone anime-sky sakura-petals shoujo-sparkles gloom-lines",
  "shaders/atmosphere": "volumetric-clouds fog-banks rising-steam mist-over-image sky-timelapse smoke-curl dry-ice-fog",
  "shaders/audio": "spectrum-bars circular-spectrum waveform-line bass-pulse audio-particles audio-plasma vinyl black-hole-spectrum cymatics liquid-chrome aurora-curtain neon-skyline fractal-pulse ferrofluid-spikes saturn-rings solar-prominence plasma-globe pulsar nebula-pillars black-hole-silhouette arcane-sigil spell-trace ripple-dot",
  "shaders/beauty": "beauty-skin-smooth beauty-dewy-glow beauty-soft-focus beauty-brighten beauty-lip-tint beauty-blush beauty-eyeshadow beauty-highlighter beauty-retouch-reveal beauty-product-shine",
  "shaders/bubble": "soap-bubbles underwater-bubbles fizz foam bubble-wrap lava-bubbles",
  "shaders/censor": "censor-pixelate censor-blur censor-scramble redaction-bars",
  "shaders/cinematic": "anamorphic-lens rack-focus bleach-bypass technicolor day-for-night trailer-title-slam dolly-zoom daydream letterbox academy-leader cinema-projector transition-focus-pull transition-flare-wipe",
  "shaders/comic": "comic-book cel-shade action-lines focus-lines transition-comic-panels",
  "shaders/creatures": "tentacles bat-swarm passing-silhouette",
  "shaders/crt": "crt-power vertical-roll crt-television",
  "shaders/debris": "rubble-fall glass-shatter crumbling-text paper-shreds leaves-blowing sand-erosion money-rain petal-fall",
  "shaders/decay": "rust-spread mold-bloom wither peeling-wallpaper aged-photo film-burn",
  "shaders/distortion": "twirl pinch-bulge fisheye mirror-tiles wave-warp ribbed-glass shower-glass datamosh polar-warp texture-displace corner-pin",
  "shaders/electric": "lightning tesla-arc plasma-ball electric-border electric-text jacobs-ladder short-circuit power-surge electric-field",
  "shaders/emergency": "siren-lights red-alert",
  "shaders/film": "film-strip film-damage dramatic-letterbox",
  "shaders/fire": "fire-border flaming-text burn-away fire-ring fireball campfire",
  "shaders/glass": "stained-glass prism-light image-stained-glass glass-text condensation-wipe glass-orb glass-blocks cracked-glass dichroic-glass gemstone",
  "shaders/glow": "aura bloom pulsing-halo neon-outline backlight-glow rim-light",
  "shaders/gore": "blood-drip-border claw-slash blood-moon",
  "shaders/gradients": "mesh-gradient aurora gradient-flow conic-sweep silk",
  "shaders/gradients-more": "grainy-gradient stripe-gradient holographic-gradient radial-glow",
  "shaders/growth": "reaction-diffusion cell-division coral-growth veins ferrofluid jellyfish fur",
  "shaders/haunted": "cursor-follow-eyes mirror-mismatch",
  "shaders/hologram": "hologram hologram-text hologram-projector",
  "shaders/horror": "vhs-tracking night-vision-cam signal-lost trail-cam ghost-apparition ectoplasm-wisps spirit-orbs eyes-in-the-dark creeping-dark shadow-hands",
  "shaders/horror-transitions": "transition-claw-slash transition-blood-wipe transition-shadow-swallow transition-static-cut transition-film-burn",
  "shaders/image": "crt image-ripple image-glitch image-duotone image-halftone image-pixelate film-look transition-wipe transition-iris transition-block-dissolve transition-grid-wipe transition-glass-wipe transition-twister transition-light-leak transition-cross-zoom",
  "shaders/impact": "shockwave ground-slam impact-frame meteor-strike screen-shake",
  "shaders/interaction": "click-ripple click-burst cursor-glow hover-liquid hover-reveal magnifier holo-card card-flip press-charge hover-swap",
  "shaders/iridescent": "neon-fluid molten-web iridescent-blobs neon-worms prism-burst neon-warp iridescent-text",
  "shaders/light": "bokeh god-rays sparkles neon-ripple light-ribbons light-waves tarot-reveal starfield nebula event-horizon led-net light-strand-text",
  "shaders/lighting": "relight point-light studio-lighting time-of-day gobo-projection neon-spill candlelight pool-caustics party-lights",
  "shaders/loaders": "liquid-loader glow-ring-spinner metaball-loader flame-loader ringed-orb",
  "shaders/melt": "drip-melt heat-haze wax-melt melting-text liquify dali-clock lava-flow",
  "shaders/meme": "deep-fried dramatic-zoom laser-eyes to-be-continued needs-more-jpeg triggered vaporwave-grade galaxy-brain sad-mode game-over-banner",
  "shaders/mirror": "chrome-text floor-reflection infinity-mirror funhouse-mirror water-reflection transition-mirror-fold",
  "shaders/moments": "dragover-attract card-complete-burst agent-working-border change-pulse denoise-reveal generating-field",
  "shaders/montage": "device-showcase screenshot-carousel",
  "shaders/montage-gallery": "device-morph bento-montage photo-scatter filmstrip-montage split-grid-reveal orbit-gallery before-after-series wall-zoom",
  "shaders/morph": "feature-morph silhouette-morph transition-liquid-morph transition-displacement transition-luma transition-particle-swap transition-ink-bleed transition-whip-pan",
  "shaders/occult": "summoning-circle cauldron candle-ring",
  "shaders/organic": "marble smoke lava-lamp plasma caustics flames",
  "shaders/overlay": "rain-on-glass snowfall lens-flare vignette-grain scanline-sweep spotlight embers shine-sweep glare-sweep frost-creep pixel-speckles",
  "shaders/particles": "flow-particles magnetic-swarm dust-in-light boids particle-text confetti-cannon fireflies",
  "shaders/paths": "glass-tube glass-writing",
  "shaders/patterns": "dot-wave truchet hex-pulse voronoi moire kaleidoscope stripes memphis-pattern chevron-tunnel neon-circuit",
  "shaders/phyllotaxis": "pixel-bloom transition-pixel-bloom pixel-bloom-reveal",
  "shaders/pixel": "image-8bit gameboy-screen pixel-fire pixel-landscape outrun-road palette-cycle raster-bars loading-stripes pixel-water image-pixel-sort image-led-wall image-subpixel image-bricks pixel-sprites pixel-city transition-pixel-dissolve transition-screen-melt transition-pixel-staircase",
  "shaders/promo": "orbit-swoosh tick-ring-burst seed-head-burst before-after swoosh-underline knockout-wipe",
  "shaders/pyro": "fireworks sparkler explosion spark-fountain roman-candle fuse-burn smoke-bomb light-show",
  "shaders/recap": "stepped-gradient ribbon-bands concentric-shapes shape-tiles image-pixel-stretch image-photocopy echo-text stretch-text transition-color-blocks",
  "shaders/relief": "relief-hex-tiles relief-hex-ink relief-paper-text relief-paper-waves relief-emboss",
  "shaders/retro": "synthwave digital-rain dither-gradient tv-static",
  "shaders/scroll": "scroll-reveal parallax-layers scroll-progress-glow scroll-velocity-blur scroll-zoom",
  "shaders/shadow": "long-shadow drop-shadow-lift light-sweep-shadows contact-shadow window-shadows shadow-puppets",
  "shaders/shock": "scare-cut subliminal-flicker failing-light heartbeat-vignette",
  "shaders/sketch": "image-pencil-sketch image-watercolor image-crosshatch image-charcoal sketch-reveal wireframe-reveal",
  "shaders/space-more": "planet spiral-galaxy solar-system shooting-star meteor-shower comet northern-lights satellite-pass star-trails",
  "shaders/splatter": "paint-splatter ink-splash splash-crown goo-splat paint-roller water-splash slime-curtain-wipe gooey-frame goo-vortex",
  "shaders/sticker": "holo-foil-sticker sticker-cutout sticker-peel-reveal",
  "shaders/text": "shader-text swash-text",
  "shaders/three-d": "globe rotating-shapes isometric-city wireframe-terrain metaballs-3d torus-knot cover-flow",
  "shaders/timewarp": "time-echo chrono-split time-slice rewind bullet-time time-tunnel speed-ramp stutter-freeze",
  "shaders/trail": "comet-trail ribbon-trail sparkle-trail pixerate-paint brush-trail ghost-trail light-painting",
  "shaders/treatments": "image-ken-burns image-ascii image-shatter image-melt image-risograph image-thermal image-edge-glow image-tilt-shift image-slit-scan image-mosaic image-chromatic-lens image-oil-paint image-chroma-key image-lut-grade scratch-card polaroid-develop",
  "shaders/ui": "border-beam gradient-border meteors background-beams grid-spotlight dot-grid glass-card liquid-glass noise-grain-bg metal-card card-spotlight",
  "shaders/water": "ocean-waves underwater-scene pond-ripples waterfall",
  "shaders/weather": "rain-streaks thunderstorm rainbow wind-gust hail",
  "shaders/web": "spider-web cobweb-corners web-shot plexus-web live-network network-bloom",
  "shadow": "lift-card exploded-layers",
  "splatter": "splat-stamp",
  "sticker": "sticker-slap sticker-peel holo-sticker sticker-sheet stamp-badge washi-tape seal-badge die-cut-sticker sticker-label speech-sticker sticker-wrap",
  "text": "typewriter scramble-text kinetic-stagger caption-word-bounce caption-karaoke caption-pop neon-sign stroke-draw-text split-reveal highlighter word-cycle liquid-fill glitch-text extruded-text circle-text zalgo-text fogged-mirror-writing scratched-text ransom-note carved-pumpkin-text text-on-path possessed-text rune-glow bleeding-text",
  "timewarp": "time-lapse-clock",
  "timing": "retime-speed retime-ramp retime-reverse retime-boomerang retime-freeze retime-stutter retime-step frame-echo long-exposure",
  "trail": "motion-streak dotted-trail",
  "treatment": "soft-sweep marker-swipe glow-underline shimmer scan-line presence design-frame ribbon-curl",
  "ui": "marquee number-ticker animated-badge swipe-stack pack-opening ai-prompt-bar insight-cards detail-panel logo-cloud",
  "vector": "blob-morph viewfinder drip-text route signature spinner bouncing-dots pulse-ping equalizer progress-ring upload-card bar-chart line-chart stat-counter timeline-track flow-network success-check error-cross heartbeat confetti",
  "web": "spider-web-loader"
};

// src/catalog/load.ts
var moduleById = /* @__PURE__ */ new Map();
for (const [module, ids] of Object.entries(EFFECT_IDS)) for (const id of ids.split(" ")) if (id) moduleById.set(id, module);
var loaded = /* @__PURE__ */ new Map();
var loadingModules = /* @__PURE__ */ new Map();
function effectsIn(module) {
  const isEffect = (v) => !!v && typeof v === "object" && "id" in v && "kind" in v && ["shader", "vector", "camera", "timing", "text-treatment"].includes(v.kind);
  return Object.values(module).flatMap((v) => Array.isArray(v) ? v.filter(isEffect) : isEffect(v) ? [v] : []);
}
function loadEffect(id) {
  const done = loaded.get(id);
  if (done) return Promise.resolve(done);
  const module = moduleById.get(id);
  if (!module) return Promise.reject(new Error(`There is no effect ${JSON.stringify(id)} in the catalog.${didYouMean(id, [...moduleById.keys()])} findEffectMeta lists them.`));
  let moduleLoad = loadingModules.get(module);
  if (!moduleLoad) {
    moduleLoad = EFFECT_MODULES[module]().then((exports) => {
      for (const effect of effectsIn(exports)) if (moduleById.get(effect.id) === module && !loaded.has(effect.id)) loaded.set(effect.id, withNeubrutal(effect));
    });
    loadingModules.set(module, moduleLoad);
    moduleLoad.then(
      () => loadingModules.delete(module),
      () => loadingModules.delete(module)
    );
  }
  return moduleLoad.then(() => {
    const effect = loaded.get(id);
    if (!effect) throw new Error(`The catalog module "${module}" does not have the effect "${id}".`);
    return effect;
  });
}
function loadEffects(ids) {
  return Promise.all(ids.map(loadEffect));
}
function getLoadedEffect(id) {
  return loaded.get(id);
}

export {
  UI_COLOR_ROLES,
  UI_HINTS,
  uiHint,
  effectUi,
  uiValues,
  uiFallback,
  uiContentHash,
  EFFECT_INPUTS,
  EFFECT_INTERACTIONS,
  isTextImage,
  inputsOf,
  loadEffect,
  loadEffects,
  getLoadedEffect
};
//# sourceMappingURL=chunk-TJPJVTLC.js.map