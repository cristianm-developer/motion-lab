import {
  FLAIR_PROVIDER_ID,
  checkRenderRequest,
  contractValue,
  describePlan,
  drawShaderFrame,
  finishVectorFrame,
  flairValues,
  loadEffect,
  rendererSize,
  shaderPipeline,
  withControls
} from "./chunk-VHIWYASA.js";
import {
  PassCompileError
} from "./chunk-ND5PSSHW.js";
import {
  createEffectDocument,
  createEffectEditor,
  documentControls,
  motionAt,
  normalizeKeyframes,
  parseEffectDocument,
  valuesAt
} from "./chunk-7RO2FDK3.js";
import "./chunk-B5YH2NQZ.js";
import "./chunk-7E3YQUEH.js";
import "./chunk-HKAXOQCR.js";
import "./chunk-ZHUNDWPB.js";
import "./chunk-XYBYWBH4.js";
import "./chunk-TU3HVITW.js";
import {
  ShaderCompileError,
  compileShader,
  createContext
} from "./chunk-HZ4D3LEU.js";
import "./chunk-S7NL67J2.js";
import "./chunk-5DA5LVOL.js";
import "./chunk-ZN6OQARH.js";
import "./chunk-DYX65DWT.js";
import "./chunk-ODAY473Q.js";
import "./chunk-UPIDQQWG.js";
import "./chunk-SG2CKUZK.js";
import "./chunk-EZTQDVUE.js";
import "./chunk-NV5OGULT.js";
import "./chunk-MNPDESP4.js";
import "./chunk-H3HKDQRN.js";
import "./chunk-N5X6GF6U.js";
import "./chunk-IAP6NM3T.js";
import "./chunk-LAFN5N5W.js";
import "./chunk-D7OSLUUN.js";
import "./chunk-W3OHJ5N4.js";
import "./chunk-Q24VSPQ5.js";
import "./chunk-H7ZCDIZ7.js";
import "./chunk-ML6HCCCM.js";
import "./chunk-IWK47K62.js";
import "./chunk-QKFGOCEQ.js";
import "./chunk-K3LA3C3A.js";
import "./chunk-44UST67V.js";
import "./chunk-D3LNLVUE.js";
import "./chunk-F75FR7HY.js";
import "./chunk-ZRZ2AI75.js";
import "./chunk-2DY77S7M.js";
import "./chunk-MTG4C3BQ.js";
import "./chunk-DENVCE36.js";
import "./chunk-IWJU66NS.js";
import "./chunk-ULY6WROZ.js";
import "./chunk-ZXPU2ACV.js";
import "./chunk-TOY3DQP5.js";
import "./chunk-QLFWEMKX.js";
import "./chunk-7YDDUTDS.js";
import "./chunk-KZZACWBL.js";
import "./chunk-57KGSSNO.js";
import "./chunk-4C3D2IE2.js";
import "./chunk-2PTLWGJS.js";
import "./chunk-74LTAD2M.js";
import "./chunk-M5NNUCCN.js";
import "./chunk-VOTDGZUK.js";
import "./chunk-U5PNBCD4.js";
import "./chunk-SKYBAU2K.js";
import "./chunk-LANB5F2Y.js";
import "./chunk-JU6XNO7Z.js";
import "./chunk-QHNW44PI.js";
import "./chunk-FA5C3RTM.js";
import "./chunk-Z5D6BL3P.js";
import "./chunk-JTHJ36WK.js";
import "./chunk-FXUCQLUO.js";
import "./chunk-YXO4VBZF.js";
import "./chunk-BV2LWBPI.js";
import "./chunk-G46IP45F.js";
import "./chunk-HV7P47CC.js";
import "./chunk-RLQWXTM7.js";
import "./chunk-TV6MVGQV.js";
import "./chunk-YLSWYOSI.js";
import "./chunk-YFMSKAXM.js";
import "./chunk-3Y4TB7ST.js";
import "./chunk-ALQR4T5I.js";
import "./chunk-5GOFQK67.js";
import "./chunk-GCK5I6SF.js";
import "./chunk-XE2C6LC6.js";
import "./chunk-4RSA7T2J.js";
import "./chunk-SSV57WXK.js";
import "./chunk-7UPA7PCA.js";
import "./chunk-F3VFTQPW.js";
import "./chunk-AGCW56LO.js";
import "./chunk-OSG4CQTA.js";
import "./chunk-7STZQTIX.js";
import "./chunk-OAAWSGX5.js";
import "./chunk-PY5JKN7I.js";
import "./chunk-TNQA5LAC.js";
import "./chunk-DTWRGN4E.js";
import "./chunk-KTKHZHEA.js";
import "./chunk-WIP3MYOO.js";
import "./chunk-ZQFX5E4K.js";
import "./chunk-MSWTVQZW.js";
import "./chunk-Q37QVS52.js";
import "./chunk-W7C6553M.js";
import "./chunk-KLJCEFSR.js";
import "./chunk-DZ75IJFL.js";
import "./chunk-3WNAW7NR.js";
import "./chunk-NSU5RYT4.js";
import "./chunk-QI6S252W.js";
import "./chunk-4KU6EDX5.js";
import "./chunk-PNI2LLQB.js";
import "./chunk-RW5YL6VU.js";
import "./chunk-CRET2CES.js";
import "./chunk-6FI4XAQQ.js";
import "./chunk-SSFSLE7O.js";
import "./chunk-MGGZQLXG.js";
import "./chunk-PMFGR3DS.js";
import "./chunk-2AZ5ZXDF.js";
import "./chunk-KPEJZGMF.js";
import "./chunk-TCYBWW2M.js";
import "./chunk-HDXXRQDP.js";
import "./chunk-PLJJCCMU.js";
import "./chunk-F3664MGB.js";
import "./chunk-SEOXDIPL.js";
import "./chunk-2MX4CQI2.js";
import "./chunk-D22NCRKR.js";
import "./chunk-P5LEDAXB.js";
import "./chunk-SMBZ24CZ.js";
import "./chunk-FG2Y6H5T.js";
import "./chunk-V3CN7JFV.js";
import "./chunk-AYL4VGSL.js";
import "./chunk-Y24WUVXQ.js";
import "./chunk-S3F43CMX.js";
import "./chunk-VBV5IOKE.js";
import "./chunk-LHIJVDX3.js";
import "./chunk-5K2RSDCV.js";
import "./chunk-5GTJYOH5.js";
import "./chunk-XCLRESJA.js";
import "./chunk-IB2ETZYB.js";
import "./chunk-MXLHLXDK.js";
import "./chunk-L5KJULHX.js";
import "./chunk-GJ7LEF52.js";
import "./chunk-53FUHB72.js";
import "./chunk-CFAGONHM.js";
import "./chunk-5HX5MXMS.js";
import "./chunk-4VE4H5BQ.js";
import "./chunk-5ZITEHTO.js";
import "./chunk-6ZBRIBRV.js";
import "./chunk-2MDUMOWI.js";
import {
  checkControlValue
} from "./chunk-BONRGKQX.js";
import "./chunk-SBBXAOYQ.js";
import "./chunk-27K5MRB7.js";
import "./chunk-V6NS3DQ5.js";
import "./chunk-EG3ZNDJX.js";
import "./chunk-L3RJCXUX.js";
import "./chunk-CRFXIIZB.js";
import "./chunk-KSOQVLHT.js";

// src/integrations/authoring.ts
import {
  EffectControlError,
  EffectDisposedError,
  EffectUnsupportedError,
  UnknownEffectError,
  effectValueErrors,
  resolveEffectValues
} from "@pixerate/editor/effects";
var fail = (message) => ({ ok: false, message });
var CLOSED = fail("the session is closed; open the effect again with openAuthoring.");
var isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function valueMessage(problems) {
  return problems.map((p) => {
    const [control, ...rest] = p.path.replace(/^\//, "").split("/");
    return `control "${control}"${rest.length ? ` (item ${rest.join("/")})` : ""}: ${p.message}`;
  }).join("; ");
}
function toFlair(control, value) {
  if (control.color && typeof value === "string" && value.trim().toLowerCase() === "currentcolor") return value;
  const checked = checkControlValue(control, value);
  return checked.ok ? checked.value : value;
}
function unsupportedPrimitive(id) {
  return new EffectUnsupportedError(`"${id}" is a motion primitive: it moves vector art and has no picture or source of its own to edit. Apply it with applyVectorEffect instead.`, id);
}
function planOf(env, id) {
  if (env.isPrimitive(id)) throw unsupportedPrimitive(id);
  const plan = env.plans.get(id);
  if (!plan) throw new UnknownEffectError(String(id), "Flair");
  if (plan.meta.kind === "camera") {
    throw new EffectUnsupportedError(`"${id}" is a camera move: it has no picture or source to edit here. Set its controls where a shot uses it, and see where it puts the camera with cameraView.`, id);
  }
  if (plan.meta.kind === "text-treatment") {
    throw new EffectUnsupportedError(`"${id}" is a text treatment: it has no picture or source to edit here. Set its controls (color is the agent's colour) where an agent's edits are drawn, and see what each stage draws with textTreatmentPlan.`, id);
  }
  if (plan.meta.kind === "timing") {
    throw new EffectUnsupportedError(`"${id}" is a timing effect: it has no picture or source to edit here. Set its controls where a clip uses it, and see which footage frames it shows with timingSample.`, id);
  }
  return plan;
}
function documentProblems(doc, description) {
  const problems = [];
  const controls = Object.keys(description.controls.properties);
  const valueProblems = (at, values) => effectValueErrors(description, values).map((e) => ({ path: `${at}${e.path}`, message: e.message }));
  if (doc.name !== void 0 && typeof doc.name !== "string") problems.push({ path: "/name", message: "must be a string" });
  if (doc.values !== void 0) {
    if (!isRecord(doc.values)) problems.push({ path: "/values", message: "must be an object of control values" });
    else problems.push(...valueProblems("/values", doc.values));
  }
  if (doc.tracks !== void 0) {
    if (!isRecord(doc.tracks)) problems.push({ path: "/tracks", message: "must be an object of keyframe lists" });
    else
      for (const [control, keyframes] of Object.entries(doc.tracks)) {
        const at = `/tracks/${control}`;
        if (!controls.includes(control)) problems.push({ path: at, message: `there is no control "${control}"; the controls are ${controls.join(", ") || "none"}` });
        else if (!Array.isArray(keyframes)) problems.push({ path: at, message: "must be a list of keyframes" });
        else
          keyframes.forEach((k, i) => {
            if (!isRecord(k)) return void problems.push({ path: `${at}/${i}`, message: "must be a keyframe object" });
            if (typeof k.time !== "number" || !Number.isFinite(k.time) || k.time < 0) problems.push({ path: `${at}/${i}/time`, message: "must be a finite number of ms >= 0" });
            problems.push(...effectValueErrors(description, { [control]: k.value }).map((e) => ({ path: `${at}/${i}/value`, message: e.message })));
          });
      }
  }
  if (doc.presets !== void 0) {
    if (!Array.isArray(doc.presets)) problems.push({ path: "/presets", message: "must be a list of presets" });
    else
      doc.presets.forEach((p, i) => {
        if (!isRecord(p) || typeof p.name !== "string" || !p.name) return void problems.push({ path: `/presets/${i}`, message: "must have a name" });
        problems.push(...valueProblems(`/presets/${i}/values`, p.values));
      });
  }
  if (doc.duration !== void 0 && (typeof doc.duration !== "number" || !Number.isFinite(doc.duration) || !(doc.duration > 0))) {
    problems.push({ path: "/duration", message: "must be a finite number of ms > 0" });
  }
  if (doc.loop !== void 0 && typeof doc.loop !== "boolean") problems.push({ path: "/loop", message: "must be a boolean" });
  if (doc.provider !== void 0 && !isRecord(doc.provider)) problems.push({ path: "/provider", message: "must be an object of the provider's own data" });
  return problems;
}
async function readDocument(raw, env) {
  if (!isRecord(raw)) throw new EffectControlError("", [{ path: "/", message: "must be a document saved with exportDocument (an object)" }]);
  const header = [];
  if (raw.version !== 1) header.push({ path: "/version", message: "must be 1" });
  if (raw.providerId !== void 0 && raw.providerId !== FLAIR_PROVIDER_ID) {
    header.push({ path: "/providerId", message: `is ${JSON.stringify(raw.providerId)}; this is Flair's provider ("${FLAIR_PROVIDER_ID}"): open it with the provider that saved it` });
  }
  if (typeof raw.effectId !== "string" || !raw.effectId) header.push({ path: "/effectId", message: "must be the id of the effect the document was made from" });
  const effectId = typeof raw.effectId === "string" ? raw.effectId : "";
  if (header.length) throw new EffectControlError(effectId, header);
  const plan = planOf(env, effectId);
  let doc;
  const problems = [];
  if (raw.flair !== void 0) {
    const parsed = parseEffectDocument(raw.flair);
    if (!parsed.ok) throw new EffectControlError(effectId, parsed.errors.map((message) => ({ path: "/flair", message })));
    if (parsed.document.effect.kind !== plan.meta.kind) {
      throw new EffectControlError(effectId, [{ path: "/flair/effect/kind", message: `is "${parsed.document.effect.kind}", but "${effectId}" is a ${plan.meta.kind} effect` }]);
    }
    doc = { ...parsed.document, basedOn: parsed.document.basedOn ?? effectId };
  } else {
    doc = createEffectDocument(await loadEffect(effectId));
    if (raw.source !== void 0) {
      if (typeof raw.source !== "string") throw new EffectControlError(effectId, [{ path: "/source", message: "must be a string" }]);
      if (raw.sourceLanguage !== void 0 && raw.sourceLanguage !== "glsl") {
        throw new EffectControlError(effectId, [{ path: "/sourceLanguage", message: `is ${JSON.stringify(raw.sourceLanguage)}; Flair's shader documents are written in "glsl"` }]);
      }
      if (doc.effect.kind !== "shader") throw new EffectControlError(effectId, [{ path: "/source", message: `"${effectId}" is a ${plan.meta.kind} effect, which has no GLSL` }]);
      doc = { ...doc, effect: { kind: "shader", source: raw.source } };
    }
  }
  const controls = documentControls(doc);
  const description = describePlan(withControls(plan, controls), []);
  problems.push(...documentProblems(raw, description));
  if (problems.length) throw new EffectControlError(effectId, problems);
  if (raw.flair !== void 0) return doc;
  const byName = new Map(controls.map((c) => [c.name, c]));
  const flairOf = (values) => Object.fromEntries(Object.entries(values).flatMap(([name, value]) => byName.has(name) ? [[name, toFlair(byName.get(name), value)]] : []));
  const tracks = {};
  for (const [name, keyframes] of Object.entries(raw.tracks ?? {})) {
    if (!keyframes.length) continue;
    tracks[name] = {
      keyframes: normalizeKeyframes(
        keyframes.map((k) => ({ time: k.time, value: toFlair(byName.get(name), k.value), ...k.easing !== void 0 && { easing: k.easing } }))
      )
    };
  }
  return {
    ...doc,
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name : doc.name,
    values: flairOf(raw.values ?? {}),
    tracks,
    presets: Array.isArray(raw.presets) ? raw.presets.map((p) => ({ name: p.name, values: flairOf(p.values ?? {}) })) : doc.presets,
    duration: typeof raw.duration === "number" ? raw.duration : doc.duration,
    loop: typeof raw.loop === "boolean" ? raw.loop : doc.loop
  };
}
async function openFlairAuthoring(source, env) {
  if (!isRecord(source)) throw new EffectUnsupportedError("openAuthoring takes { effectId, preset? } or { document } (one saved with exportDocument).");
  let doc;
  if ("document" in source) doc = await readDocument(source.document, env);
  else if (typeof source.effectId === "string") {
    const plan = planOf(env, source.effectId);
    doc = createEffectDocument(await loadEffect(plan.meta.id));
    if (source.preset !== void 0) {
      const preset = doc.presets.find((p) => p.name === source.preset);
      if (!preset) {
        throw new EffectUnsupportedError(
          `"${plan.meta.id}" has no preset ${JSON.stringify(source.preset)}; its presets are ${doc.presets.map((p) => `"${p.name}"`).join(", ") || "none"}.`,
          plan.meta.id
        );
      }
      doc = { ...doc, values: { ...preset.values } };
    }
  } else throw new EffectUnsupportedError("openAuthoring takes { effectId, preset? } or { document } (one saved with exportDocument).");
  const raw = "document" in source && isRecord(source.document) ? source.document : void 0;
  const providerData = raw && isRecord(raw.provider) ? { data: JSON.parse(JSON.stringify(raw.provider)), effect: JSON.stringify(doc.effect) } : void 0;
  return new FlairAuthoringSession(createEffectEditor({ document: doc }), planOf(env, doc.basedOn), env.rasterize, providerData);
}
var FlairAuthoringSession = class {
  constructor(editor, basePlan, rasterize, providerData) {
    this.editor = editor;
    this.basePlan = basePlan;
    this.rasterize = rasterize;
    this.providerData = providerData;
    this.compileSource();
  }
  editor;
  basePlan;
  rasterize;
  providerData;
  disposed = false;
  previews = /* @__PURE__ */ new Set();
  /** The source the editor's latest compile report is for: a report for an older source is not shown. */
  reportedSource = null;
  /** A small context for compiling sources no preview has drawn yet (null: none could be made). */
  compiler;
  flairState;
  state;
  described;
  // ── Reading ────────────────────────────────────────────────────────
  getState() {
    const flair = this.editor.getState();
    if (this.state && flair === this.flairState) return this.state;
    const doc = flair.document;
    const { plan, description } = this.describe(flair);
    const shown = new Map(plan.controls.map((c) => [c.name, c]));
    const source = doc.effect.kind === "shader" ? doc.effect.source : null;
    const report = source !== null && source === this.reportedSource ? flair.compile : null;
    const tracks = {};
    for (const [name, track] of Object.entries(doc.tracks)) {
      const control = shown.get(name);
      if (!control || track.enabled === false) continue;
      tracks[name] = track.keyframes.map((k) => ({ time: k.time, value: contractValue(control, k.value), ...k.easing !== void 0 && { easing: k.easing } }));
    }
    const issues = [
      ...(report?.errors ?? []).map((e) => ({ message: e.message, ...e.line > 0 && { line: e.line }, severity: "error" })),
      ...flair.issues.map((message) => ({ message, severity: "warning" }))
    ];
    this.flairState = flair;
    this.state = {
      providerId: FLAIR_PROVIDER_ID,
      effectId: doc.basedOn ?? this.basePlan.meta.id,
      name: doc.name,
      kind: this.basePlan.meta.kind,
      description,
      source,
      sourceLanguage: source === null ? null : "glsl",
      values: this.contractValues(plan, flair.values),
      tracks,
      issues,
      compiled: report ? report.ok : null,
      time: flair.time,
      duration: doc.duration,
      loop: doc.loop,
      playing: flair.playing,
      canUndo: flair.history.canUndo,
      canRedo: flair.history.canRedo
    };
    return this.state;
  }
  subscribe(listener) {
    return this.editor.subscribe(() => listener(this.getState()));
  }
  /** The plan and description for the editor's controls now; the same objects until the controls, presets or name change. */
  describe(flair) {
    const { controls, document: doc } = flair;
    const d = this.described;
    if (d && d.controls === controls && d.presets === doc.presets && d.name === doc.name) return d;
    const plan = withControls(this.basePlan, controls);
    const description = { ...describePlan(plan, doc.presets), name: doc.name, duration: doc.duration, loop: doc.loop };
    this.described = { controls, presets: doc.presets, name: doc.name, plan, description };
    return this.described;
  }
  contractValues(plan, values) {
    return Object.fromEntries(plan.controls.map((c) => [c.name, contractValue(c, values[c.name] ?? c.default)]));
  }
  // ── Checking what comes in ─────────────────────────────────────────
  /** The shown control, or the refusal naming the ones there are. */
  control(name) {
    const { plan } = this.describe(this.editor.getState());
    const control = typeof name === "string" ? plan.controls.find((c) => c.name === name) : void 0;
    return control ? { control } : fail(`there is no control ${JSON.stringify(name)}; the controls are ${plan.controls.map((c) => c.name).join(", ") || "none"}.`);
  }
  /** Contract values as Flair's, or the refusal naming each control that is wrong. */
  incoming(values) {
    if (!isRecord(values)) return fail("values must be an object of control values, by control name.");
    for (const name of Object.keys(values)) {
      const found = this.control(name);
      if ("message" in found) return found;
    }
    const { plan, description } = this.describe(this.editor.getState());
    const problems = effectValueErrors(description, values);
    if (problems.length) return fail(`${valueMessage(problems)}.`);
    return { values: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, toFlair(plan.controls.find((c) => c.name === name), value)])) };
  }
  // ── Writing ────────────────────────────────────────────────────────
  setSource(source) {
    if (this.disposed) return CLOSED;
    if (typeof source !== "string") return fail(`setSource takes the whole GLSL source as a string; got ${source === null ? "null" : typeof source}.`);
    if (this.editor.document.effect.kind !== "shader") {
      return fail(`"${this.basePlan.meta.id}" is a vector effect, and its picture cannot be edited as source here (sourceLanguage is null); change its controls instead.`);
    }
    const result = this.editor.setSource(source);
    if (!result.ok) return fail(result.message);
    this.compileSource();
    return { ok: true, issues: this.getState().issues };
  }
  setValue(name, value, options) {
    if (this.disposed) return CLOSED;
    const found = this.incoming({ [name]: value });
    if ("message" in found) return found;
    return this.editor.setValue(name, found.values[name], { gesture: options?.gesture });
  }
  setValues(values, options) {
    if (this.disposed) return CLOSED;
    const found = this.incoming(values);
    if ("message" in found) return found;
    return this.editor.setValues(found.values, { gesture: options?.gesture });
  }
  resetValues(names) {
    if (this.disposed) return CLOSED;
    if (names !== void 0) {
      if (!Array.isArray(names)) return fail("resetValues takes a list of control names, or nothing to reset them all.");
      for (const name of names) {
        const found = this.control(name);
        if ("message" in found) return found;
      }
    }
    return this.editor.resetValues(names);
  }
  applyPreset(name) {
    if (this.disposed) return CLOSED;
    const presets = this.editor.document.presets;
    if (!presets.some((p) => p.name === name)) return fail(`there is no preset ${JSON.stringify(name)}; the presets are ${presets.map((p) => `"${p.name}"`).join(", ") || "none"}.`);
    return this.editor.applyPreset(name);
  }
  savePreset(name) {
    if (this.disposed) return CLOSED;
    if (typeof name !== "string" || !name.trim()) return fail("A preset needs a name (a non-empty string).");
    return this.editor.savePreset(name.trim());
  }
  setKeyframe(name, time, value, easing) {
    if (this.disposed) return CLOSED;
    const found = this.control(name);
    if ("message" in found) return found;
    if (typeof time !== "number" || !Number.isFinite(time) || time < 0) return fail(`control "${name}": a keyframe's time is a number of ms, 0 or more; got ${JSON.stringify(time)}.`);
    let flair;
    if (value !== void 0) {
      const checked = this.incoming({ [name]: value });
      if ("message" in checked) return checked;
      flair = checked.values[name];
    }
    const result = this.editor.setKeyframe(name, time, flair, easing);
    return result.ok ? result : fail(`control "${name}": ${result.message}`);
  }
  removeKeyframe(name, time) {
    if (this.disposed) return CLOSED;
    const found = this.control(name);
    if ("message" in found) return found;
    const keyframes = this.editor.document.tracks[name]?.keyframes ?? [];
    if (!keyframes.some((k) => Math.abs(k.time - time) < 1e-3)) {
      return fail(`control "${name}" has no keyframe at ${JSON.stringify(time)} ms; ${keyframes.length ? `its keyframes are at ${keyframes.map((k) => k.time).join(", ")} ms` : "it has none"}.`);
    }
    return this.editor.removeKeyframe(name, time);
  }
  clearTrack(name) {
    if (this.disposed) return CLOSED;
    const found = this.control(name);
    if ("message" in found) return found;
    if (!this.editor.document.tracks[name]) return fail(`control "${name}" has no keyframes to clear.`);
    return this.editor.clearTrack(name);
  }
  setTiming(timing) {
    if (this.disposed) return CLOSED;
    if (!isRecord(timing)) return fail("setTiming takes { duration?, loop? }: duration in ms above 0, loop true or false.");
    const { duration, loop } = timing;
    if (duration !== void 0 && (typeof duration !== "number" || !Number.isFinite(duration) || duration <= 0)) return fail(`duration is a number of ms above 0; got ${JSON.stringify(duration)}.`);
    if (loop !== void 0 && typeof loop !== "boolean") return fail(`loop is true or false; got ${JSON.stringify(loop)}.`);
    return this.editor.setTiming({ duration, loop });
  }
  // ── Playback and history ───────────────────────────────────────────
  play() {
    if (!this.disposed) this.editor.play();
  }
  pause() {
    this.editor.pause();
  }
  seek(time) {
    if (!this.disposed && typeof time === "number" && Number.isFinite(time)) this.editor.seek(time);
  }
  undo() {
    if (this.disposed) return false;
    const undone = this.editor.undo();
    if (undone) this.compileSource();
    return undone;
  }
  redo() {
    if (this.disposed) return false;
    const redone = this.editor.redo();
    if (redone) this.compileSource();
    return redone;
  }
  // ── Compiling ──────────────────────────────────────────────────────
  /** Records a compile of `source` (from a preview, or compiled here). */
  report(source, report) {
    if (this.disposed) return;
    this.reportedSource = source;
    this.editor.reportCompile(report);
  }
  /**
   * Compiles the current source when no report is for it yet, so its errors
   * are known without a preview (an agent setting source gets them back).
   * Where there is no WebGL2 it stays unknown (`compiled` null).
   */
  compileSource() {
    const effect = this.editor.document.effect;
    if (effect.kind !== "shader" || effect.source === this.reportedSource) return;
    if (this.compiler === void 0) {
      try {
        const canvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1) : typeof document !== "undefined" ? document.createElement("canvas") : void 0;
        const gl2 = canvas ? createContext(canvas) : null;
        this.compiler = gl2 ? { gl: gl2 } : null;
      } catch {
        this.compiler = null;
      }
    }
    if (!this.compiler) return;
    const { gl } = this.compiler;
    const compiled = compileShader(gl, effect.source, []);
    if (compiled.ok) gl.deleteProgram(compiled.shader.program);
    this.report(effect.source, compiled.ok ? { ok: true, errors: [] } : { ok: false, errors: compiled.errors });
  }
  // ── Preview and lifecycle ──────────────────────────────────────────
  createPreview(options) {
    const id = this.basePlan.meta.id;
    if (this.disposed) throw new EffectDisposedError(id);
    const size = rendererSize(id, options, "createPreview");
    if (this.editor.document.effect.kind === "vector" && !this.rasterize) {
      return Promise.reject(
        new EffectUnsupportedError(`"${id}" is a vector effect, and a Worker has no DOM to draw SVG in: preview it on the page, or pass rasterizeSvg to flairEffects.`, id)
      );
    }
    const preview = new AuthoringPreview(this, size, this.rasterize, () => this.previews.delete(preview));
    this.previews.add(preview);
    return preview;
  }
  /** The current plan and description, for previews. */
  current() {
    const flair = this.editor.getState();
    return { ...this.describe(flair), document: flair.document, controls: flair.controls };
  }
  exportDocument() {
    const doc = this.editor.document;
    const { plan } = this.describe(this.editor.getState());
    const shown = new Map(plan.controls.map((c) => [c.name, c]));
    const contract = (values) => Object.fromEntries(Object.entries(values).flatMap(([name, value]) => shown.has(name) ? [[name, contractValue(shown.get(name), value)]] : []));
    const state = this.getState();
    return JSON.parse(
      JSON.stringify({
        // A shader's GLSL as the contract's source too, so editors can tell what it is written in.
        ...doc.effect.kind === "shader" && { source: doc.effect.source, sourceLanguage: "glsl" },
        version: 1,
        providerId: FLAIR_PROVIDER_ID,
        effectId: state.effectId,
        name: doc.name,
        values: contract(doc.values),
        tracks: state.tracks,
        presets: doc.presets.map((p) => ({ name: p.name, values: contract(p.values) })),
        duration: doc.duration,
        loop: doc.loop,
        flair: doc,
        // Dropped once the source is edited: it may describe the old source.
        ...this.providerData && JSON.stringify(doc.effect) === this.providerData.effect && { provider: this.providerData.data }
      })
    );
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const preview of [...this.previews]) preview.dispose();
    this.editor.dispose();
    this.compiler?.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.compiler = null;
  }
};
var AuthoringPreview = class {
  constructor(session, size, rasterize, forget) {
    this.session = session;
    this.rasterize = rasterize;
    this.forget = forget;
    this.width = size.width;
    this.height = size.height;
    this.depth = this.asked = size.depth;
  }
  session;
  rasterize;
  forget;
  width;
  height;
  depth;
  asked;
  pipeline = null;
  /** The source the pipeline was made from (or failed to compile). */
  pipelineSource = null;
  disposed = false;
  get effectId() {
    return this.session.current().plan.meta.id;
  }
  async render(request) {
    if (this.disposed) throw new EffectDisposedError(this.effectId);
    const { plan, description, document: doc, controls } = this.session.current();
    checkRenderRequest(plan, plan.meta.id, request);
    const values = request.values ? { ...valuesAt(doc, request.time, controls), ...flairValues(plan.controls, resolveEffectValues(description, request.values)) } : valuesAt(doc, request.time, controls);
    if (doc.effect.kind === "vector") {
      const motion = motionAt(request.values ? { ...doc, values, tracks: {} } : doc, request.time);
      const pixels = await this.rasterize(motion, request.time, { width: this.width, height: this.height });
      if (this.disposed) throw new EffectDisposedError(plan.meta.id);
      return finishVectorFrame(pixels, plan.meta.id, request, { width: this.width, height: this.height, depth: this.asked });
    }
    const pipeline = this.pipelineFor(doc.effect.source, plan.meta.id);
    if (!pipeline) return { width: this.width, height: this.height, data: new Uint8ClampedArray(this.width * this.height * 4) };
    return drawShaderFrame(pipeline, plan, request, values, {
      width: this.width,
      height: this.height,
      depth: this.depth,
      duration: doc.duration,
      disposed: () => this.disposed
    });
  }
  /** The pipeline for `source`, made (and its compile reported) when the source changed; null when it does not compile. */
  pipelineFor(source, id) {
    if (source === this.pipelineSource) return this.pipeline;
    this.pipeline?.dispose();
    this.pipeline = null;
    this.pipelineSource = source;
    try {
      const made = shaderPipeline(source, id, this.width, this.height, this.asked);
      this.pipeline = made.pipeline;
      this.depth = made.depth;
      this.session.report(source, { ok: true, errors: [] });
    } catch (e) {
      if (e instanceof PassCompileError || e instanceof ShaderCompileError) this.session.report(source, { ok: false, errors: e.errors });
      else {
        this.pipelineSource = null;
        throw new EffectUnsupportedError(`"${id}" cannot render here: ${e instanceof Error ? e.message : String(e)}`, id);
      }
    }
    return this.pipeline;
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.pipeline?.dispose();
    this.pipeline = null;
    this.forget();
  }
};
export {
  openFlairAuthoring
};
//# sourceMappingURL=authoring-UUF3TI26.js.map