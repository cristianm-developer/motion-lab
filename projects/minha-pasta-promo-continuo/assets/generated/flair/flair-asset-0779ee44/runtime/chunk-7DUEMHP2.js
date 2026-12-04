import {
  EFFECT_META,
  FLAIR_PROVIDER_ID,
  describePlan,
  planOf,
  withControls
} from "./chunk-VHIWYASA.js";
import {
  compileShaderToMetal
} from "./chunk-DBC73S47.js";
import {
  parseControls
} from "./chunk-BONRGKQX.js";

// src/export/metal-document.ts
import { createHash } from "crypto";
var isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function flairSourceHash(source) {
  return createHash("sha256").update(source, "utf8").digest("hex");
}
function documentGlsl(document) {
  const flair = document.flair;
  if (isRecord(flair) && isRecord(flair.effect) && flair.effect.kind === "shader" && typeof flair.effect.source === "string") return flair.effect.source;
  if (typeof document.source === "string" && (document.sourceLanguage === void 0 || document.sourceLanguage === "glsl")) return document.source;
  return null;
}
function attachFlairMetal(document, options = {}) {
  if (!isRecord(document)) return { ok: false, message: "The document must be an object saved with exportDocument." };
  if (document.providerId !== void 0 && document.providerId !== FLAIR_PROVIDER_ID) {
    return { ok: false, message: `The document is for the provider ${JSON.stringify(document.providerId)}; only Flair's ("${FLAIR_PROVIDER_ID}") documents carry Flair's Metal.` };
  }
  const effectId = typeof document.effectId === "string" ? document.effectId : "";
  const meta = EFFECT_META.find((m) => m.id === effectId);
  if (!meta) return { ok: false, message: `The document's effectId ${JSON.stringify(effectId)} is not a Flair effect; findEffectMeta lists them.` };
  if (meta.kind !== "shader") return { ok: false, message: `"${effectId}" is a ${meta.kind} effect; only shader documents compile to Metal.` };
  const glsl = documentGlsl(document);
  if (glsl === null) return { ok: false, message: 'The document has no GLSL: save it with Flair\'s authoring session (its `flair` document), or give `source` with sourceLanguage "glsl".' };
  const sourceHash = flairSourceHash(glsl);
  const controls = parseControls(glsl);
  const compiled = compileShaderToMetal(glsl, { id: `doc-${sourceHash.slice(0, 16)}`, controls, ...options.verify && { verify: true } });
  if (!compiled.ok) {
    return { ok: false, message: `The GLSL doesn't compile to Metal: ${compiled.errors.map((e) => e.line > 0 ? `line ${e.line}: ${e.message}` : e.message).join("; ")}`, errors: compiled.errors };
  }
  const plan = withControls(planOf(meta), controls);
  const byName = new Map(controls.map((c) => [c.name, c]));
  const name = typeof document.name === "string" && document.name.trim() ? document.name : meta.name;
  const metal = {
    version: 1,
    sourceHash,
    functionName: compiled.functionName,
    msl: compiled.msl,
    uniformByteLength: compiled.layout.byteLength,
    fields: compiled.layout.fields.map((f) => {
      const c = byName.get(f.name);
      return { name: f.name, type: f.type, offset: f.offset, min: c.min, max: c.max, color: c.color };
    }),
    samplers: compiled.layout.samplers.map((s) => ({
      name: s.name,
      type: s.type,
      binding: s.binding,
      filter: s.filter,
      wrap: s.wrap,
      ...s.pathFit !== void 0 && { pathFit: s.pathFit },
      ...s.pathMargin !== void 0 && { pathMargin: s.pathMargin }
    })),
    description: JSON.parse(JSON.stringify({ ...describePlan(plan, []), name })),
    inputs: Object.fromEntries(plan.inputs.map((i) => [i.name, i.uniform])),
    transition: plan.transition
  };
  const provider = isRecord(document.provider) ? document.provider : {};
  return { ok: true, document: { ...document, provider: { ...provider, metal } }, metal };
}

export {
  flairSourceHash,
  documentGlsl,
  attachFlairMetal
};
//# sourceMappingURL=chunk-7DUEMHP2.js.map