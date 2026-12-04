import {
  FrameAverager,
  checkShutter,
  shutterTimes,
  zipStore
} from "./chunk-QKE3IYDH.js";
import {
  SCENE_PLAN_VERSION,
  ShaderFrames,
  ShaderRenderer,
  holdsStill,
  keyAt,
  planLayerOpacity,
  resolveAsset,
  scenePlan
} from "./chunk-CUCZRZWJ.js";
import {
  isSlot
} from "./chunk-TU3HVITW.js";
import {
  preloadImages,
  seekVideo
} from "./chunk-HZ4D3LEU.js";
import {
  analyseAudioBuffer
} from "./chunk-S7NL67J2.js";
import {
  drawsAlpha,
  effectControls,
  effectDefaults,
  effectInputs,
  effectUi,
  getEffect,
  shaderRestTime,
  uiValues
} from "./chunk-5DA5LVOL.js";
import {
  DEVICE_KINDS,
  deviceIndex
} from "./chunk-L5KJULHX.js";
import {
  SAMPLE_IMAGES,
  svgMarkupUrl,
  textImage
} from "./chunk-CFAGONHM.js";
import {
  CAMERA_PREVIEW_SOURCE,
  boardHeight,
  cameraPreviewLength,
  cameraPreviewValues,
  projectPoint
} from "./chunk-5HX5MXMS.js";
import {
  DEFAULT_FOOTAGE_FPS,
  TimingRenderer,
  getTimingEffect,
  timingLength,
  timingValues
} from "./chunk-4VE4H5BQ.js";
import {
  checkStage,
  getTextTreatment,
  planResolvedStage,
  resolveTextTreatment,
  textTreatmentPlan,
  textTreatmentRefusal,
  textTreatmentValues,
  textTreatments
} from "./chunk-5ZITEHTO.js";
import {
  renderVectorEffect
} from "./chunk-2MDUMOWI.js";
import {
  parseColor
} from "./chunk-BONRGKQX.js";
import {
  didYouMean
} from "./chunk-27K5MRB7.js";
import {
  SvgPlayer,
  svgDuration,
  svgView
} from "./chunk-V6NS3DQ5.js";

// src/embed/montage.ts
function orderOf(n, shuffle) {
  const order = Array.from({ length: n }, (_, i) => i);
  if (shuffle)
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  return order;
}
function startMontage(def, host, options = {}) {
  const spec = def.items;
  const n = host.items.length;
  const order = orderOf(n, options.shuffle ?? false);
  const loop = options.loop ?? true;
  const itemMs = (i) => Math.max(200, host.items[i]?.duration ?? options.itemDuration ?? 2500);
  const overlap = Math.max(0, options.overlap ?? 700);
  const shown = /* @__PURE__ */ new Set();
  const pauseVideo = options.pauseOffscreenVideo ?? true;
  const syncVideos = () => {
    if (!pauseVideo) return;
    host.items.forEach((item, i) => {
      const v = item.video;
      if (!v || typeof v.play !== "function") return;
      if (shown.has(i)) void v.play()?.catch?.(() => void 0);
      else v.pause();
    });
  };
  const preload = (i) => {
    const url = host.items[i]?.url;
    if (url) void preloadImages([url]).catch(() => void 0);
  };
  if (spec.cycle === "carousel") {
    const [from, to] = spec.slots;
    const progress = spec.progress;
    let at = 0;
    host.fill(from, order[0]);
    host.fill(to, order[1 % n]);
    shown.add(order[0]);
    syncVideos();
    if (n < 2) return () => void 0;
    let phase = "hold";
    let elapsed2 = 0;
    let last2 = 0;
    let raf2 = 0;
    let stopped2 = false;
    const frame2 = (now) => {
      if (stopped2) return;
      raf2 = requestAnimationFrame(frame2);
      const dt = last2 ? Math.min(now - last2, 100) : 0;
      last2 = now;
      if (!host.playing()) return;
      elapsed2 += dt;
      const cur = order[at];
      const next = order[(at + 1) % n];
      if (phase === "hold" && elapsed2 >= itemMs(cur)) {
        if (!loop && at >= n - 1) return stop2();
        phase = "change";
        elapsed2 = 0;
        shown.add(next);
        syncVideos();
        options.onItem?.(next);
      }
      if (phase === "change") {
        const p = overlap ? Math.min(1, elapsed2 / overlap) : 1;
        if (progress) host.set({ [progress]: p });
        if (p >= 1) {
          at = (at + 1) % n;
          shown.delete(cur);
          host.fill(from, next);
          host.fill(to, order[(at + 1) % n]);
          if (progress) host.set({ [progress]: 0 });
          syncVideos();
          phase = "hold";
          elapsed2 = 0;
        }
      }
    };
    const stop2 = () => {
      stopped2 = true;
      cancelAnimationFrame(raf2);
    };
    raf2 = requestAnimationFrame(frame2);
    return stop2;
  }
  const slots = spec.slots;
  const count = Math.min(n, slots.length);
  const inSlot = order.slice(0, count);
  inSlot.forEach((item, s) => host.fill(slots[s], item));
  for (let s = count; s < slots.length; s++) host.fill(slots[s], -1);
  inSlot.forEach((i) => shown.add(i));
  syncVideos();
  if (n <= slots.length) return () => void 0;
  let nextAt = count;
  let step = 0;
  let elapsed = 0;
  let last = 0;
  let raf = 0;
  let stopped = false;
  preload(order[nextAt % n]);
  const frame = (now) => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (!host.playing()) return;
    elapsed += dt;
    const slot = step % count;
    if (elapsed < itemMs(inSlot[slot])) return;
    if (!loop && nextAt >= n) return stop();
    const item = order[nextAt % n];
    shown.delete(inSlot[slot]);
    inSlot[slot] = item;
    shown.add(item);
    host.fill(slots[slot], item);
    syncVideos();
    options.onItem?.(item);
    nextAt++;
    step++;
    elapsed = 0;
    preload(order[nextAt % n]);
  };
  const stop = () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
  raf = requestAnimationFrame(frame);
  return stop;
}

// src/embed/mount.ts
var META_KEYS = /* @__PURE__ */ new Set(["font", "weight", "device", "label", "focus", "duration"]);
var kindOf = (subject) => Object.keys(subject).find((k) => !META_KEYS.has(k));
var svgUrl = svgMarkupUrl;
function pick(slots, wanted, name, effect, what) {
  const slot = name ? slots.find((s) => s.name === name) : slots.find(wanted);
  if (!slot) {
    const names = slots.map((s) => s.name).join(", ");
    throw new Error(
      name ? `"${effect.id}" has no control "${name}" for ${what}${names ? `; it has ${names}` : ""}.` : `"${effect.id}" takes no ${what}; see effectInputs(effect).accepts, or findEffects({ accepts: [...] }) for effects that do.`
    );
  }
  return slot;
}
function subjectValues(effect, subject, slot) {
  if (effect.items && slot === void 0) return itemValues(effect, Array.isArray(subject) ? subject : [subject]);
  const out = { values: {}, live: {} };
  const inputs = effectInputs(effect);
  const used = /* @__PURE__ */ new Set();
  if (effect.kind === "text-treatment")
    throw new Error(`"${effect.id}" is a text treatment: it draws over a host's own text, so it takes no subject. Put it over your text with mountTextTreatment(container, "${effect.id}") and play stages over rangeRects(range, container); mountEffect plays its scripted preview on a paragraph of its own.`);
  for (const s of Array.isArray(subject) ? subject : [subject]) {
    const kind = kindOf(s);
    if (kind === "asset")
      throw new Error(`The subject is the asset "${s.asset}", which only the host's library can turn into artwork; pass resolveAsset to mountEffect, or resolve it first with resolveSubject().`);
    const free = (slots) => slots.filter((x) => !used.has(x.name));
    if (kind === "audio") {
      if (!inputs.accepts.includes("audio"))
        throw new Error(`"${effect.id}" does not react to sound; findEffects({ accepts: ["audio"] }) lists the effects that do.`);
      out.audio = s.audio;
      continue;
    }
    if (kind === "path" || kind === "text" && effect.kind === "vector") {
      const holds = kind === "path" ? "path" : "copy";
      const text = pick(free(inputs.texts), (t) => t.holds === holds, slot, effect, kind === "path" ? "path data" : "text");
      out.values[text.name] = kind === "path" ? s.path : s.text;
      used.add(text.name);
      continue;
    }
    if (effect.kind === "timing" && kind !== "video")
      throw new Error(`"${effect.id}" is a timing effect: it retimes video footage, so give it { video: videoElement }, not ${{ svg: "an SVG", image: "an image", text: "words" }[kind]}.`);
    if (effect.kind === "vector")
      throw new Error(`"${effect.id}" is a vector effect: it draws its own picture and takes words or path data (${inputs.accepts.join(", ") || "nothing"}), not ${{ svg: "an SVG", image: "an image", video: "a video" }[kind]}.`);
    const wanted = (x) => kind === "text" ? x.wants !== "picture" : kind === "video" ? x.wants === "picture" : true;
    const image = pick(free(inputs.images), wanted, slot, effect, kind === "text" ? "text" : `${kind === "svg" ? "SVG" : kind}`);
    used.add(image.name);
    if (kind === "video") {
      if (!inputs.accepts.includes("video")) throw new Error(`"${effect.id}" is not made for video (video: "${inputs.video}"); give it a picture.`);
      out.live[image.name] = s.video;
    } else if (kind === "text") {
      const t = s;
      out.values[image.name] = textImage(t.text, { ...t.font ? { font: t.font } : {}, ...t.weight !== void 0 ? { weight: t.weight } : {} });
    } else out.values[image.name] = kind === "svg" ? svgUrl(s.svg) : s.image;
  }
  return out;
}
function itemValues(effect, items) {
  const spec = effect.items;
  if (items.length < spec.min || items.length > spec.max)
    throw new Error(`"${effect.id}" is a montage that takes ${spec.min} to ${spec.max} items (pictures, videos or SVGs); it was given ${items.length}.`);
  const plain = { ...effect, items: void 0 };
  const out = { values: {}, live: {} };
  items.forEach((item, i) => {
    const kind = kindOf(item);
    if (kind !== "image" && kind !== "video" && kind !== "svg" && kind !== "asset")
      throw new Error(`"${effect.id}" is a montage: its items are pictures, videos or SVGs ({ image }, { video }, { svg }), but item ${i + 1} is ${kind === "text" ? "words" : `a ${kind}`}.`);
    const device = item.device;
    if (device !== void 0 && deviceIndex(device) === void 0)
      throw new Error(`Item ${i + 1} names the device ${JSON.stringify(device)}; devices are ${DEVICE_KINDS.join(", ")}.`);
  });
  if (spec.cycle === "repeat") {
    out.values[spec.list] = JSON.stringify(items.map((item, i) => vectorItem(effect, item, i)));
    return out;
  }
  const fill = (slot, item) => {
    const one = subjectValues(plain, item, slot);
    Object.assign(out.values, one.values);
    Object.assign(out.live, one.live);
    const device = item.device;
    const at = spec.slots.indexOf(slot);
    const control = spec.devices?.[at];
    if (control && device) out.values[control] = deviceIndex(device);
  };
  if (spec.cycle === "carousel") {
    fill(spec.slots[0], items[0]);
    fill(spec.slots[1], items[1 % items.length]);
    if (spec.progress) out.values[spec.progress] = 0;
    if (effectControls(effect).some((c) => c.name === "uAnimate")) out.values.uAnimate = false;
  } else {
    spec.slots.forEach((slot, i) => {
      if (i < items.length) fill(slot, items[i]);
    });
  }
  if (spec.count) out.values[spec.count] = Math.min(items.length, spec.slots.length);
  return out;
}
function vectorItem(effect, item, i) {
  const label = item.label;
  const out = label !== void 0 ? { label } : {};
  if ("svg" in item) return { href: svgUrl(item.svg), ...out };
  if ("image" in item) {
    if (/^data:image\//i.test(item.image.trim())) return { href: item.image.trim(), ...out };
    throw new Error(`Item ${i + 1} of "${effect.id}" is the picture ${JSON.stringify(item.image.slice(0, 80))}; "${effect.id}" is a vector montage, drawn inside an SVG, which shows only pictures given as data:image/\u2026 URLs. Give it the SVG markup ({ svg }) or a data: URL, or use a shader montage for pictures by URL (findEffects({ category: "montage", kind: "shader" })).`);
  }
  if ("asset" in item) throw new Error(`Item ${i + 1} is the asset "${item.asset}", which only the host's library can turn into artwork; pass resolveAsset to mountEffect, or resolve it first with resolveSubject().`);
  throw new Error(`Item ${i + 1} of "${effect.id}" is a video; "${effect.id}" is a vector montage, which shows SVGs and data:image/\u2026 pictures, not video.`);
}
var asList = (subject) => Array.isArray(subject) ? subject : [subject];
var hasAsset = (subject) => !!subject && asList(subject).some((s) => "asset" in s);
async function resolveSubject(subject, resolve) {
  const out = [];
  for (const s of asList(subject)) {
    if (!("asset" in s)) {
      out.push(s);
      continue;
    }
    const found = await resolveAsset(s.asset, resolve);
    if (typeof found === "string") throw new Error(found);
    out.push(found);
  }
  return Array.isArray(subject) ? out : out[0];
}
function resolvingAssets(mounted, resolve, first) {
  const set = mounted.setSubject.bind(mounted);
  const ready = mounted.ready.bind(mounted);
  const transition = mounted.transitionTo?.bind(mounted);
  let pending = Promise.resolve();
  const take = (subject) => {
    pending = resolveSubject(subject, resolve).then(set);
    pending.catch(() => void 0);
  };
  if (first) take(first);
  mounted.setSubject = (subject) => hasAsset(subject) ? take(subject) : set(subject);
  mounted.ready = async () => {
    await pending;
    await ready();
  };
  if (transition) mounted.transitionTo = async (next, options) => transition("asset" in next ? await resolveSubject(next, resolve) : next, options);
  return mounted;
}
function mountDefinition(host, def, options = {}, kinds) {
  if (options.resolveAsset) {
    const { resolveAsset: resolveAsset2, subject, ...rest } = options;
    const first = hasAsset(subject) ? subject : void 0;
    const mounted = mountDefinition(host, def, first ? rest : { ...rest, ...subject ? { subject } : {} }, kinds);
    return resolvingAssets(mounted, resolveAsset2, first);
  }
  let values = { ...effectDefaults(def, { ...options.preset ? { preset: options.preset } : {}, ...options.values ? { values: options.values } : {} }) };
  let live = {};
  let audio;
  const apply = (subject) => {
    if (!subject) return;
    const s = subjectValues(def, subject);
    values = { ...values, ...s.values };
    live = s.live;
    audio = s.audio;
  };
  apply(options.subject);
  if (def.kind === "camera") return mountCameraMove(host, def, values, live, options);
  if (def.kind === "text-treatment") {
    if (!kinds) throw new Error(`"${def.id}" is a text treatment, which this entry does not preview; use @pixerate/flair/embed.`);
    const preview = kinds.previewTextTreatment(host, def, {
      values,
      ...options.loop !== void 0 && { loop: options.loop },
      ...options.autoplay !== void 0 && { autoplay: options.autoplay },
      ...options.reducedMotion && { reducedMotion: options.reducedMotion }
    });
    if (options.className) preview.element.className += ` ${options.className}`;
    return {
      effect: def,
      element: preview.element,
      setSubject: (subject) => void subjectValues(def, subject),
      setValues: (next) => preview.setValues(next),
      play: () => preview.play(),
      pause: () => preview.pause(),
      dispose: () => preview.dispose(),
      ready: () => Promise.resolve()
    };
  }
  if (def.kind === "timing") {
    if (!kinds) throw new Error(`"${def.id}" is a timing effect, which this entry does not mount; use @pixerate/flair/embed.`);
    const timing = kinds.mountTiming(host, def, values, live, options);
    return {
      effect: def,
      element: timing.element,
      setSubject(subject) {
        timing.setLive(subjectValues(def, subject).live);
      },
      setValues: (next) => timing.setValues(next),
      play: () => timing.play(),
      pause: () => timing.pause(),
      dispose: () => timing.dispose(),
      ready: () => timing.ready()
    };
  }
  if (def.kind === "shader") {
    const still2 = holdsStill(options.reducedMotion);
    const ui2 = effectUi(def);
    if (!ui2 && (options.data || options.state)) throw new Error(`"${def.id}" is not offered as a UI component, so it takes no data or state; give it values instead (UI_HINTS lists the effects that are).`);
    if (ui2 && options.state) throw new Error(`"${def.id}" (${ui2.ui.implements}) has no controlled state; give it data instead.`);
    let base = values;
    let data = {};
    const fill = (next) => {
      const input = uiValues(def, next);
      data = next;
      values = { ...base, ...input.values };
    };
    if (ui2) fill(options.data ?? {});
    const isOneShot = !def.items && options.loop === false && ("uProgress" in values || "uAnimate" in values);
    if (isOneShot) {
      if ("uAnimate" in values) values.uAnimate = false;
      if ("uProgress" in values) values.uProgress = still2 ? 1 : 0;
    }
    const renderer = new ShaderRenderer(host, {
      alpha: drawsAlpha(def),
      autoplay: isOneShot ? false : options.autoplay ?? true,
      pauseWhenHidden: options.pauseWhenHidden ?? true,
      reducedMotion: still2 ? "always" : "never",
      restTime: shaderRestTime(def) ?? 0,
      ...options.playOnEnter !== void 0 ? { playOnEnter: options.playOnEnter } : {},
      ...options.className ? { className: options.className } : {}
    });
    renderer.setSource(def.source);
    renderer.setValues(values);
    const describe = () => {
      if (ui2) describeUi(renderer.canvas, ui2, values, data, options.label);
    };
    describe();
    let stopMontage = () => {
    };
    const runMontage = (subject) => {
      stopMontage();
      stopMontage = () => {
      };
      if (!def.items || still2 || !subject) return;
      const list = asList(subject);
      const plain = { ...def, items: void 0 };
      const spec = def.items;
      const items = list.map((item) => ({
        ..."image" in item ? { url: item.image } : {},
        ..."video" in item ? { video: item.video } : {},
        ...item.duration !== void 0 ? { duration: item.duration } : {}
      }));
      stopMontage = startMontage(
        def,
        {
          items,
          fill(slot, index) {
            if (index < 0) return;
            const item = list[index];
            const one = subjectValues(plain, item, slot);
            const device = item.device;
            const control = spec.devices?.[spec.slots.indexOf(slot)];
            values = { ...values, ...one.values, ...control && device ? { [control]: deviceIndex(device) } : {} };
            renderer.setLiveSource(slot, one.live[slot] ?? null);
            renderer.setValues(values);
          },
          set(next) {
            values = { ...values, ...next };
            renderer.setValues(values);
          },
          playing: () => renderer.playing
        },
        options
      );
    };
    runMontage(options.subject);
    const setLive = (previous) => {
      for (const name of Object.keys(previous)) if (!(name in live)) renderer.setLiveSource(name, null);
      for (const [name, source] of Object.entries(live)) renderer.setLiveSource(name, source);
    };
    setLive({});
    if (audio) renderer.setAudioSource(audio);
    let tweenRaf = 0;
    const cancelTween = () => {
      if (tweenRaf) {
        cancelAnimationFrame(tweenRaf);
        tweenRaf = 0;
      }
    };
    let observer;
    const playOneShot = () => {
      cancelTween();
      if (still2) return;
      const defDuration = "duration" in def && typeof def.duration === "number" ? def.duration : void 0;
      const dur = options.duration ?? (defDuration ?? 2500);
      const startTime = performance.now();
      renderer.play();
      const frame = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / dur);
        values = { ...values, uProgress: t };
        renderer.setValues(values);
        if (t < 1) {
          tweenRaf = requestAnimationFrame(frame);
        } else {
          tweenRaf = 0;
          renderer.pause();
        }
      };
      tweenRaf = requestAnimationFrame(frame);
    };
    if (isOneShot && (options.autoplay ?? true)) {
      if (options.playOnEnter && typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(([entry]) => {
          if (entry?.isIntersecting) {
            observer?.disconnect();
            observer = void 0;
            playOneShot();
          }
        });
        observer.observe(renderer.canvas);
      } else {
        playOneShot();
      }
    }
    const transitionTo = async (nextSubject, transitionOptions) => {
      cancelTween();
      const currentTo = values.uTo;
      const nextUrl = "image" in nextSubject ? nextSubject.image : "";
      if (nextUrl) {
        await preloadImages([nextUrl]);
      }
      values = {
        ...values,
        ...currentTo ? { uFrom: currentTo } : {},
        ...nextUrl ? { uTo: nextUrl } : {},
        uAnimate: false,
        uProgress: 0
      };
      renderer.setValues(values);
      await renderer.ready();
      if (still2) {
        values = { ...values, uProgress: 1 };
        renderer.setValues(values);
        return;
      }
      const dur = transitionOptions?.duration ?? options.duration ?? 1e3;
      const easing = transitionOptions?.easing ?? ((t) => t);
      const startTime = performance.now();
      renderer.play();
      return new Promise((resolve) => {
        const step = (now) => {
          const elapsed = now - startTime;
          const p = Math.min(1, elapsed / dur);
          values = { ...values, uProgress: easing(p) };
          renderer.setValues(values);
          if (p < 1) {
            tweenRaf = requestAnimationFrame(step);
          } else {
            tweenRaf = 0;
            resolve();
          }
        };
        tweenRaf = requestAnimationFrame(step);
      });
    };
    return {
      effect: def,
      element: renderer.canvas,
      renderer,
      setSubject(subject) {
        const before = live;
        const heard = audio;
        apply(subject);
        renderer.setValues(values);
        setLive(before);
        if (audio !== heard) renderer.setAudioSource(audio ?? null);
        runMontage(subject);
      },
      setValues(next) {
        base = { ...base, ...next };
        values = { ...values, ...next };
        renderer.setValues(values);
        describe();
      },
      ...ui2 && {
        setData(next) {
          fill({ ...data, ...next });
          renderer.setValues(values);
          describe();
        }
      },
      play() {
        if (isOneShot) playOneShot();
        else renderer.play();
      },
      pause() {
        cancelTween();
        renderer.pause();
      },
      dispose() {
        cancelTween();
        stopMontage();
        observer?.disconnect();
        renderer.dispose();
      },
      ready: () => renderer.ready(),
      transitionTo
    };
  }
  const ui = effectUi(def);
  if (ui) return mountComponent(host, def, ui, values, options);
  if (options.data || options.state) throw new Error(`"${def.id}" is not offered as a UI component, so it takes no data or state; give it values instead (UI_HINTS lists the effects that are).`);
  let player;
  const still = holdsStill(options.reducedMotion);
  const build = () => {
    player?.dispose();
    player = new SvgPlayer(host, renderVectorEffect(def, values), {
      hold: def.hold,
      ...options.loop !== void 0 ? { loop: options.loop } : {},
      ...options.playOnEnter !== void 0 ? { playOnEnter: options.playOnEnter } : {},
      ...options.duration !== void 0 ? { duration: options.duration } : {},
      ...def.trigger ? { trigger: def.trigger } : {},
      autoplay: !still && (options.autoplay ?? true),
      pauseWhenHidden: options.pauseWhenHidden ?? true
    });
    if (options.className) player.view.element.className = options.className;
    if (still && !def.trigger) player.settle();
  };
  build();
  return {
    effect: def,
    get element() {
      return player.view.element;
    },
    get player() {
      return player;
    },
    setSubject(subject) {
      apply(subject);
      build();
    },
    setValues(next) {
      values = { ...values, ...next };
      build();
    },
    play: () => {
      if (!still) player.play();
    },
    pause: () => player.pause(),
    dispose: () => player.dispose(),
    ready: async () => {
    }
  };
}
var KEYS = { " ": "Space", Spacebar: "Space", Enter: "Enter" };
function describeUi(el3, hint, values, data, label) {
  const contract = hint.ui.contract ?? {};
  const a11y = contract.a11y;
  if (a11y?.role) el3.setAttribute("role", a11y.role);
  if (a11y && Object.keys(a11y.keyboard ?? {}).length) el3.tabIndex = 0;
  const name = a11y?.labelFrom === "prop" ? values[hint.bindings.props.label ?? ""] : a11y?.labelFrom === "aria-label" ? label : void 0;
  if (typeof name === "string" && name) el3.setAttribute("aria-label", name);
  if (hint.bindings.progress) {
    const value = data.value;
    el3.setAttribute("aria-valuemin", "0");
    el3.setAttribute("aria-valuemax", "100");
    if (typeof value === "number") el3.setAttribute("aria-valuenow", String(Math.round(value * 100)));
    else el3.removeAttribute("aria-valuenow");
    return;
  }
  const valueControl = hint.bindings.props.value;
  if (valueControl !== void 0 && typeof values[valueControl] === "number") {
    const maxControl = hint.bindings.props.max;
    const schemaMax = contract.props?.properties?.value?.maximum;
    const max = maxControl !== void 0 && typeof values[maxControl] === "number" ? values[maxControl] : schemaMax ?? 100;
    const unit = hint.bindings.props.unit !== void 0 ? values[hint.bindings.props.unit] : void 0;
    el3.setAttribute("aria-valuemin", "0");
    el3.setAttribute("aria-valuemax", String(max));
    el3.setAttribute("aria-valuenow", String(values[valueControl]));
    if (typeof unit === "string" && unit) el3.setAttribute("aria-valuetext", `${values[valueControl]}${unit}`);
  }
}
function mountComponent(host, def, hint, initial, options) {
  const contract = hint.ui.contract ?? {};
  const a11y = contract.a11y;
  const still = holdsStill(options.reducedMotion);
  const [flag] = Object.entries(hint.bindings.state ?? {}).find(([, b]) => b.interaction === "click") ?? [];
  const event = contract.state?.find((s) => s.name === flag)?.event;
  let base = initial;
  let data = {};
  let values = initial;
  const fill = (next) => {
    const input = uiValues(def, next);
    data = next;
    values = { ...base, ...input.values };
    return input.state;
  };
  const given = fill(options.data ?? {});
  const controlled = !!flag && options.state !== void 0 && flag in options.state;
  let on = flag ? Boolean((controlled ? options.state[flag] : given[flag]) ?? false) : false;
  const emit = (name, detail) => options.onEvent?.(name, detail);
  let player;
  const step = () => {
    player.advance();
    if (still) player.settle();
  };
  const toggle = () => {
    if (!flag) return;
    const next = !on;
    if (!controlled) {
      on = next;
      step();
      describe();
    }
    if (event) emit(event, { [flag]: next });
  };
  const onKey = (e) => {
    const action = a11y?.keyboard?.[KEYS[e.key] ?? e.key];
    if (action !== "toggle") return;
    e.preventDefault();
    toggle();
  };
  const describe = () => {
    const el3 = player.view.element;
    describeUi(el3, hint, values, data, options.label);
    if (flag) el3.setAttribute("aria-checked", String(on));
  };
  const build = () => {
    player?.dispose();
    const motion = renderVectorEffect(def, values);
    const rest = Math.max(1, Math.round((a11y?.reducedMotionAt ?? 1) * (svgDuration(motion) + (def.hold ?? 600))));
    player = new SvgPlayer(host, motion, {
      hold: def.hold,
      loop: options.loop ?? false,
      duration: options.duration ?? rest,
      ...options.playOnEnter !== void 0 ? { playOnEnter: options.playOnEnter } : {},
      ...def.trigger ? { trigger: def.trigger } : {},
      // A component's clicks go through its state, so a controlled one changes only when the host says.
      ...flag ? {
        onTrigger: () => {
          toggle();
          return false;
        }
      } : {},
      autoplay: !still && (options.autoplay ?? true),
      pauseWhenHidden: options.pauseWhenHidden ?? true
    });
    if (options.className) player.view.element.className = options.className;
    player.view.element.addEventListener("keydown", onKey);
    if (flag && on) {
      player.advance();
      player.settle();
    } else if (still && !def.trigger) player.settle();
    describe();
  };
  build();
  return {
    effect: def,
    get element() {
      return player.view.element;
    },
    get player() {
      return player;
    },
    get state() {
      return flag ? { [flag]: on } : {};
    },
    setSubject(subject) {
      const taken = subjectValues(def, subject).values;
      base = { ...base, ...taken };
      values = { ...values, ...taken };
      build();
    },
    setValues(next) {
      base = { ...base, ...next };
      values = { ...values, ...next };
      build();
    },
    setData(next) {
      fill({ ...data, ...next });
      build();
    },
    setState(next) {
      if (!flag || !(flag in next)) return;
      const want = Boolean(next[flag]);
      if (want === on) return;
      on = want;
      step();
      describe();
    },
    play: () => player.play(),
    pause: () => player.pause(),
    dispose: () => player.dispose(),
    ready: async () => {
    }
  };
}
function mountCameraMove(host, def, initial, initialLive, options) {
  let values = initial;
  let live = initialLive;
  const renderer = new ShaderRenderer(host, {
    autoplay: false,
    pauseWhenHidden: options.pauseWhenHidden ?? true,
    ...options.className ? { className: options.className } : {}
  });
  renderer.setSource(CAMERA_PREVIEW_SOURCE);
  const picture = () => ({ uImage: typeof values.uImage === "string" && values.uImage ? values.uImage : SAMPLE_IMAGES.landscape });
  const setLive = (previous) => {
    for (const name of Object.keys(previous)) if (!(name in live)) renderer.setLiveSource(name, null);
    for (const [name, source] of Object.entries(live)) renderer.setLiveSource(name, source);
  };
  setLive({});
  const length = cameraPreviewLength(def, options.duration);
  const aspect = () => {
    const c = renderer.canvas;
    const w = c.clientWidth || c.width;
    const h = c.clientHeight || c.height;
    return w > 0 && h > 0 ? w / h : 16 / 9;
  };
  const draw = (ms) => renderer.setValues({ ...picture(), ...cameraPreviewValues(def, values, ms, aspect(), options.duration) });
  let raf = 0;
  let started = 0;
  let at = 0;
  const frame = (now) => {
    at = now - started;
    if (options.loop === false && at >= length) {
      draw(length - 1);
      raf = 0;
      renderer.pause();
      return;
    }
    draw(at);
    raf = requestAnimationFrame(frame);
  };
  const play = () => {
    if (raf) return;
    if (options.loop === false && at >= length) at = 0;
    started = performance.now() - at;
    renderer.play();
    raf = requestAnimationFrame(frame);
  };
  const pause = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    renderer.pause();
  };
  draw(0);
  let observer;
  if (options.autoplay ?? true) {
    if (options.playOnEnter && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer?.disconnect();
        observer = void 0;
        play();
      });
      observer.observe(renderer.canvas);
    } else play();
  }
  return {
    effect: def,
    element: renderer.canvas,
    renderer,
    setSubject(subject) {
      const before = live;
      const next = subjectValues(def, subject);
      values = { ...values, ...next.values };
      if (!("uImage" in next.values)) delete values.uImage;
      live = next.live;
      setLive(before);
      draw(at);
    },
    setValues(next) {
      values = { ...values, ...next };
      draw(at);
    },
    play,
    pause,
    dispose() {
      pause();
      observer?.disconnect();
      renderer.dispose();
    },
    ready: () => renderer.ready()
  };
}

// src/embed/timing.ts
var PREVIEW_FOOTAGE_MS = 6e3;
function canvas2d(width, height) {
  const canvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(width, height) : Object.assign(document.createElement("canvas"), { width, height });
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("This browser cannot draw on a 2D canvas, which footage frames are read from.");
  return ctx;
}
var hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function previewFootage(width, height, fps = DEFAULT_FOOTAGE_FPS) {
  const ctx = canvas2d(width, height);
  return {
    width,
    height,
    duration: PREVIEW_FOOTAGE_MS,
    fps,
    frame(ms, out) {
      const t = ms / 1e3;
      const w = width;
      const h = height;
      const u = Math.min(w, h) / 100;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#0b1026");
      sky.addColorStop(0.75, "#1e2a5a");
      sky.addColorStop(1, "#11152b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#cbd5e1";
      for (let i = 0; i < 40; i++) ctx.fillRect(hash(i) * w, hash(i + 99) * h * 0.55, u * 0.4, u * 0.4);
      const fallX = w * 0.08;
      const fallW = w * 0.22;
      ctx.fillStyle = "#13305e";
      ctx.fillRect(fallX, 0, fallW, h * 0.86);
      ctx.fillStyle = "#93c5fd";
      for (let i = 0; i < 70; i++) {
        const x = fallX + hash(i + 7) * fallW;
        const speed = 0.35 + hash(i + 13) * 0.3;
        const y = (hash(i + 3) + t * speed) % 1 * h * 0.86;
        ctx.fillRect(x, y, u * 0.5, u * (2 + hash(i + 5) * 4));
      }
      ctx.fillStyle = "#0a0d1a";
      ctx.fillRect(0, h * 0.86, w, h * 0.14);
      const pivotX = w * 0.62;
      const rope = h * 0.5;
      const lantern = (at) => {
        const angle = 0.6 * Math.sin(at * Math.PI * 2 / 2);
        return [pivotX + Math.sin(angle) * rope, Math.cos(angle) * rope];
      };
      const open = 0.5 / fps;
      const [lx, ly] = lantern(t);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = u * 0.4;
      ctx.beginPath();
      ctx.moveTo(pivotX, 0);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) {
        const [gx, gy] = lantern(t + k / 2 * open);
        const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, u * 7);
        glow.addColorStop(0, "rgba(255,247,214,0.5)");
        glow.addColorStop(0.25, "rgba(253,186,116,0.4)");
        glow.addColorStop(1, "rgba(253,186,116,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(gx, gy, u * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      const along = t / (PREVIEW_FOOTAGE_MS / 1e3);
      const ball = (at) => [w * (0.36 + 0.58 * at / (PREVIEW_FOOTAGE_MS / 1e3)), h * 0.86 - u * 3 - Math.abs(Math.sin(at * Math.PI * 1.25)) * h * 0.45];
      const [bx0, by0] = ball(t);
      const [bx1, by1] = ball(t + open);
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = u * 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx0, by0);
      ctx.lineTo(bx1 + 0.01, by1);
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(0, h - u * 1.2, w * along, u * 1.2);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = `600 ${Math.round(u * 6)}px ui-monospace, Menlo, monospace`;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(`${t.toFixed(2)}s`, w - u * 30, h - u * 4);
      out.set(ctx.getImageData(0, 0, width, height).data);
    }
  };
}
async function metadata(video) {
  if (video.readyState >= 1) return;
  await new Promise((resolve, reject) => {
    video.addEventListener("loadedmetadata", () => resolve(), { once: true });
    video.addEventListener("error", () => reject(new Error("Could not load the video's footage.")), { once: true });
  });
}
async function videoFootage(video, width, height, fps = DEFAULT_FOOTAGE_FPS) {
  await metadata(video);
  if (!Number.isFinite(video.duration) || video.duration <= 0) throw new Error("A timing effect retimes footage of a known length; this video has none (a live stream cannot be retimed).");
  const ctx = canvas2d(width, height);
  const frameMs = 1e3 / fps;
  return {
    width,
    height,
    duration: video.duration * 1e3,
    fps,
    async frame(ms, out) {
      await seekVideo(video, (ms + frameMs / 2) / 1e3);
      const vw = video.videoWidth || width;
      const vh = video.videoHeight || height;
      const scale = Math.max(width / vw, height / vh);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(video, (width - vw * scale) / 2, (height - vh * scale) / 2, vw * scale, vh * scale);
      out.set(ctx.getImageData(0, 0, width, height).data);
    }
  };
}
function footageVideo(effect, live) {
  const source = live.footage;
  if (!source) return void 0;
  if (typeof HTMLVideoElement !== "undefined" && source instanceof HTMLVideoElement) return source;
  throw new Error(`"${effect.id}" retimes a <video>; a canvas or picture has only the one frame, so give it a video element.`);
}
async function timingPlayLength(effect, values, video) {
  if (!video) return timingLength(effect, PREVIEW_FOOTAGE_MS, values);
  await metadata(video);
  return timingLength(effect, Number.isFinite(video.duration) && video.duration > 0 ? video.duration * 1e3 : PREVIEW_FOOTAGE_MS, values);
}
async function timingFootage(effect, live, width, height) {
  const video = footageVideo(effect, live);
  if (!video) return { footage: previewFootage(width, height), restore: () => void 0 };
  const time = video.currentTime;
  const paused = video.paused;
  video.pause();
  return {
    footage: await videoFootage(video, width, height),
    restore() {
      video.currentTime = time;
      if (!paused) void video.play().catch(() => void 0);
    }
  };
}
var PREVIEW_MAX_WIDTH = 640;
function mountTiming(host, effect, initial, initialLive, options) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;width:100%;height:100%;";
  if (options.className) canvas.className = options.className;
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const across = host.clientWidth || 640;
  const down = host.clientHeight || 360;
  canvas.width = Math.max(2, Math.min(PREVIEW_MAX_WIDTH, Math.round(across * Math.min(2, globalThis.devicePixelRatio || 1))));
  canvas.height = Math.max(2, Math.round(canvas.width * down / across));
  const image = ctx.createImageData(canvas.width, canvas.height);
  let values = initial;
  let current;
  const load = (live) => timingFootage(effect, live, canvas.width, canvas.height).then(({ footage, restore }) => ({ renderer: new TimingRenderer(effect, footage, { values }), restore }));
  current = load(initialLive);
  let raf = 0;
  let started = 0;
  let at = 0;
  let busy = false;
  let disposed = false;
  let first;
  const draw = async (ms) => {
    const { renderer } = await current;
    if (disposed) return;
    const length = renderer.length;
    const time = options.loop === false ? Math.min(ms, Math.max(0, length - 1)) : length > 0 ? ms % length : 0;
    await renderer.render(time, image.data);
    if (!disposed) ctx.putImageData(image, 0, 0);
  };
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (busy) return;
    at = now - started;
    busy = true;
    void draw(at).finally(() => busy = false);
  };
  const play = () => {
    if (raf || disposed) return;
    started = performance.now() - at;
    raf = requestAnimationFrame(frame);
  };
  const pause = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  first = draw(0);
  first.catch(() => void 0);
  if (options.autoplay ?? true) play();
  return {
    element: canvas,
    setLive(live) {
      const before = current;
      current = load(live);
      void before.then((b) => b.restore()).catch(() => void 0);
      first = draw(at);
      first.catch(() => void 0);
    },
    setValues(next) {
      const checked = timingValues(effect, { values: { ...values, ...next } });
      if (checked.issues.length) throw new Error(checked.issues.join(" "));
      values = checked.values;
      void current.then(({ renderer }) => renderer.setValues(values));
    },
    play,
    pause,
    dispose() {
      disposed = true;
      pause();
      void current.then((c) => c.restore()).catch(() => void 0);
      canvas.remove();
    },
    ready: async () => {
      await first;
    }
  };
}

// src/embed/treatment.ts
var SVG_NS = "http://www.w3.org/2000/svg";
function originOf(container) {
  const box2 = container.getBoundingClientRect();
  return { x: box2.left + container.clientLeft - container.scrollLeft, y: box2.top + container.clientTop - container.scrollTop };
}
function textPieces(range) {
  const out = [];
  const root = range.commonAncestorContainer;
  if (root.nodeType === Node.TEXT_NODE) {
    out.push({ node: root, start: range.startOffset, end: range.endOffset });
    return out;
  }
  const doc = root.ownerDocument ?? document;
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!range.intersectsNode(node)) continue;
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    if (end > start) out.push({ node, start, end });
  }
  return out;
}
function rangeRects(range, container) {
  const origin = originOf(container);
  const doc = container.ownerDocument;
  const rects = [];
  for (const piece of textPieces(range)) {
    const sub = doc.createRange();
    sub.setStart(piece.node, piece.start);
    sub.setEnd(piece.node, piece.end);
    for (const r of Array.from(sub.getClientRects?.() ?? [])) {
      if (r.width > 0.5 && r.height > 0.5) rects.push({ x: r.left - origin.x, y: r.top - origin.y, width: r.width, height: r.height });
    }
  }
  const lines = [];
  for (const r of rects) {
    const mid = r.y + r.height / 2;
    const line = lines.find((l) => mid > l.y && mid < l.y + l.height);
    if (!line) {
      lines.push({ ...r });
      continue;
    }
    const left = Math.min(line.x, r.x);
    const top = Math.min(line.y, r.y);
    line.width = Math.max(line.x + line.width, r.x + r.width) - left;
    line.height = Math.max(line.y + line.height, r.y + r.height) - top;
    line.x = left;
    line.y = top;
  }
  return lines;
}
function caretAt(node, offset, container) {
  const origin = originOf(container);
  const doc = container.ownerDocument;
  const range = doc.createRange();
  const at = Math.max(0, Math.min(offset, node.length));
  const after = at < node.length;
  if (!after && at === 0) return void 0;
  range.setStart(node, after ? at : at - 1);
  range.setEnd(node, after ? at + 1 : at);
  const r = Array.from(range.getClientRects?.() ?? []).find((x) => x.height > 0.5);
  if (!r) return void 0;
  return { x: (after ? r.left : r.right) - origin.x, y: r.top - origin.y, height: r.height };
}
var rgb = (c) => `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;
var rgba = (c) => `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${c[3]})`;
var num = (v) => String(Math.round(v * 1e3) / 1e3);
function el(doc, name, attrs) {
  const node = doc.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}
function textWidth(text, label, size) {
  try {
    const w = text.getComputedTextLength?.();
    if (typeof w === "number" && w > 0) return w;
  } catch {
  }
  return label.length * size * 0.58;
}
function drawLayer(svg, defs, layer, id) {
  const doc = svg.ownerDocument;
  const style = [];
  if (layer.blend !== "normal") style.push(`mix-blend-mode: ${layer.blend}`);
  if (layer.glow) style.push(`filter: drop-shadow(0 0 ${num(layer.glow)}px ${rgba(layer.color)})`);
  const common = { opacity: num(layer.opacity), "data-source": layer.source };
  if (style.length) common.style = style.join("; ");
  if (layer.kind === "path") {
    const g = el(doc, "g", common);
    for (const seg of layer.segments ?? []) {
      g.appendChild(el(doc, "polygon", { points: seg.points.map(([x, y]) => `${num(x)},${num(y)}`).join(" "), fill: rgb(seg.color), "fill-opacity": num(seg.color[3]) }));
    }
    svg.appendChild(g);
    return;
  }
  if (layer.kind === "text") {
    const text = el(doc, "text", { ...common, x: num(layer.x), y: num(layer.y + layer.height / 2), "dominant-baseline": "central", fill: rgb(layer.color), "fill-opacity": num(layer.color[3]), "xml:space": "preserve" });
    text.style.whiteSpace = "pre";
    if (layer.font) text.style.font = layer.font;
    text.textContent = layer.text ?? "";
    svg.appendChild(text);
    return;
  }
  if (layer.kind === "tag") {
    const g = el(doc, "g", common);
    const size = layer.size ?? 11;
    const padX = layer.padX ?? size * 0.6;
    const pill = el(doc, "rect", { x: num(layer.x), y: num(layer.y), height: num(layer.height), rx: num(layer.radius), fill: rgb(layer.color), "fill-opacity": num(layer.color[3]) });
    const text = el(doc, "text", { x: num(layer.x + padX), y: num(layer.y + layer.height / 2), "dominant-baseline": "central", fill: rgb(layer.textColor ?? [1, 1, 1, 1]) });
    text.style.font = `600 ${num(size)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    text.style.whiteSpace = "pre";
    text.textContent = layer.text ?? "";
    g.append(pill, text);
    svg.appendChild(g);
    pill.setAttribute("width", num(textWidth(text, layer.text ?? "", size) + 2 * padX));
    return;
  }
  const attrs = { ...common, x: num(layer.x), y: num(layer.y), width: num(layer.width), height: num(layer.height) };
  if (layer.radius > 0) attrs.rx = num(layer.radius);
  if (layer.stroke) {
    const s = Math.min(layer.stroke, layer.width / 2, layer.height / 2);
    Object.assign(attrs, { x: num(layer.x + s / 2), y: num(layer.y + s / 2), width: num(layer.width - s), height: num(layer.height - s), fill: "none", stroke: rgb(layer.color), "stroke-opacity": num(layer.color[3]), "stroke-width": num(s) });
    if (layer.radius > 0) attrs.rx = num(Math.max(0, layer.radius - s / 2));
  } else if (layer.gradient) {
    const gid = id();
    const g = layer.gradient;
    const grad = el(doc, "linearGradient", { id: gid, gradientUnits: "userSpaceOnUse", x1: num(g.x0), y1: num(g.y0), x2: num(g.x1), y2: num(g.y1) });
    for (const stop of g.stops) grad.appendChild(el(doc, "stop", { offset: num(stop.offset), "stop-color": rgb(stop.color), "stop-opacity": num(stop.color[3]) }));
    defs.appendChild(grad);
    attrs.fill = `url(#${gid})`;
  } else {
    attrs.fill = rgb(layer.color);
    attrs["fill-opacity"] = num(layer.color[3]);
  }
  svg.appendChild(el(doc, "rect", attrs));
}
var overlays = 0;
function drawTextTreatmentPlans(svgs, plans, idPrefix = `flair-tt${++overlays}`) {
  let next = 0;
  const id = () => `${idPrefix}-g${next++}`;
  for (const [z, svg] of [["behind", svgs.behind], ["above", svgs.above]]) {
    svg.replaceChildren();
    const defs = el(svg.ownerDocument, "defs", {});
    svg.appendChild(defs);
    for (const plan of plans) for (const layer of plan.layers) if (layer.z === z) drawLayer(svg, defs, layer, id);
  }
}
function treatmentOf(effect) {
  if (typeof effect !== "string") {
    if (effect?.kind !== "text-treatment") throw new Error(`"${effect?.id}" is not a text treatment; the treatments are ${textTreatments.map((e) => e.id).join(", ")}.`);
    return effect;
  }
  const found = getTextTreatment(effect);
  if (!found) throw new Error(`There is no text treatment "${effect}".${didYouMean(effect, textTreatments.map((e) => e.id))} The treatments are ${textTreatments.map((e) => e.id).join(", ")}.`);
  return found;
}
function prefersReducedMotion() {
  try {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
function mountTextTreatment(container, effect, options = {}) {
  let def = treatmentOf(effect);
  const doc = container.ownerDocument;
  const view = doc.defaultView;
  const clock = options.clock ?? (() => typeof performance !== "undefined" ? performance.now() : Date.now());
  const autoplay = options.autoplay ?? true;
  const checkValues = (d, values2, preset) => {
    const checked = textTreatmentValues(d, { ...preset !== void 0 && { preset }, ...values2 && { values: values2 } });
    if (checked.issues.length) throw new Error(checked.issues.join(" "));
    return checked.values;
  };
  let values = checkValues(def, options.values, options.preset);
  let given = { ...options.values };
  let resolved = resolveTextTreatment(def, values);
  const restore = { position: container.style.position, isolation: container.style.isolation };
  const computed = view?.getComputedStyle(container);
  if (!computed || computed.position === "static" || computed.position === "") container.style.position = "relative";
  container.style.isolation = "isolate";
  const svg = (z) => {
    const s = doc.createElementNS(SVG_NS, "svg");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("data-flair-treatment", def.id);
    Object.assign(s.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", zIndex: String(z) });
    return s;
  };
  const behind = svg(-1);
  const above = svg(1);
  container.prepend(behind);
  container.append(above);
  const prefix = `flair-tt${++overlays}`;
  const playing = /* @__PURE__ */ new Set();
  let frame = 0;
  let drawn = "";
  const reduceNow = () => options.reducedMotion === "always" || options.reducedMotion !== "never" && prefersReducedMotion();
  const finish = (p) => {
    if (!playing.delete(p)) return;
    p.done();
    p.onDone?.();
  };
  const render = () => {
    const now = clock();
    const plans = [];
    for (const p of [...playing]) {
      const target = typeof p.target === "function" ? p.target() : p.target;
      p.plan = planResolvedStage(resolved, p.stage, Math.max(0, now - p.start), target, p.reduce);
      if (p.plan.done) finish(p);
      else plans.push(p.plan);
    }
    const key = JSON.stringify(plans.map((p) => p.layers));
    if (key === drawn) return;
    drawn = key;
    drawTextTreatmentPlans({ behind, above }, plans, prefix);
  };
  const tick = () => {
    frame = 0;
    render();
    schedule();
  };
  const schedule = () => {
    if (!autoplay || frame || playing.size === 0 || typeof requestAnimationFrame !== "function") return;
    frame = requestAnimationFrame(tick);
  };
  const overlay = {
    get effect() {
      return def;
    },
    behind,
    above,
    get reduceMotion() {
      return reduceNow();
    },
    play(stageName, target, playOptions = {}) {
      const stage = checkStage(stageName);
      const first = typeof target === "function" ? target() : target;
      const reduce = reduceNow();
      const length = textTreatmentPlan(def, { stage, time: 0, target: first, values, reduceMotion: reduce }).duration;
      let done;
      const finished = new Promise((resolve) => done = resolve);
      const p = { stage, start: clock(), target, reduce, done, ...playOptions.onDone && { onDone: playOptions.onDone } };
      playing.add(p);
      schedule();
      if (autoplay && !def.stages[stage].loop) {
        const check = () => {
          if (!playing.has(p)) return;
          render();
          if (playing.has(p)) setTimeout(check, 250);
        };
        setTimeout(check, length + 30);
      }
      return {
        stage,
        finished,
        get plan() {
          return p.plan;
        },
        update(next) {
          const t = typeof next === "function" ? next() : next;
          textTreatmentPlan(def, { stage, time: 0, target: t, values });
          p.target = next;
        },
        stop() {
          finish(p);
          if (!autoplay || typeof requestAnimationFrame !== "function") render();
        }
      };
    },
    setValues(next) {
      values = checkValues(def, { ...values, ...next });
      given = { ...given, ...next };
      resolved = resolveTextTreatment(def, values);
    },
    setEffect(next) {
      const d = treatmentOf(next);
      const names = new Set(d.controls.map((c) => c.name));
      const kept = Object.fromEntries(Object.entries(given).filter(([k]) => names.has(k)));
      def = d;
      values = checkValues(d, kept);
      resolved = resolveTextTreatment(d, values);
      behind.setAttribute("data-flair-treatment", d.id);
      above.setAttribute("data-flair-treatment", d.id);
    },
    render,
    clear() {
      for (const p of [...playing]) finish(p);
      render();
    },
    dispose() {
      if (frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
      frame = 0;
      for (const p of [...playing]) finish(p);
      behind.remove();
      above.remove();
      container.style.position = restore.position;
      container.style.isolation = restore.isolation;
    }
  };
  return overlay;
}
var TREATMENT_PREVIEW_SCRIPT = {
  lead: "A writing partner reads along as you go. ",
  sentence: [
    { text: "It checks each " },
    { text: "sentance", fix: "sentence" },
    { text: ", fixes the odd " },
    { text: "wrod", fix: "word" },
    { text: " and leaves the rest alone." }
  ],
  label: "Partner"
};
function backgroundOf(el3) {
  const view = el3.ownerDocument.defaultView;
  for (let node = el3; node && view; node = node.parentElement) {
    const bg = view.getComputedStyle(node).backgroundColor;
    if (bg && bg !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(bg)) return bg;
  }
  return "#ffffff";
}
function measure(el3, text) {
  const view = el3.ownerDocument.defaultView;
  const style = view?.getComputedStyle(el3);
  try {
    const canvas = el3.ownerDocument.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx && style) {
      ctx.font = style.font || `${style.fontSize} ${style.fontFamily}`;
      return ctx.measureText(text).width;
    }
  } catch {
  }
  const size = parseFloat(style?.fontSize ?? "16") || 16;
  return text.length * size * 0.52;
}
function previewTextTreatment(host, effect, options = {}) {
  const doc = host.ownerDocument;
  const element = doc.createElement("div");
  element.className = "flair-treatment-preview";
  Object.assign(element.style, { padding: "1em 1.25em", lineHeight: "1.6", font: "inherit", color: "inherit" });
  const p = doc.createElement("p");
  p.style.margin = "0";
  element.appendChild(p);
  host.appendChild(element);
  const base = options.clock ?? (() => typeof performance !== "undefined" ? performance.now() : Date.now());
  let pausedAt;
  let offset = 0;
  const clock = () => (pausedAt ?? base()) - offset;
  const overlay = mountTextTreatment(element, effect, { ...options, clock, autoplay: true });
  const typeMs = options.typeMs ?? 70;
  const label = options.label ?? TREATMENT_PREVIEW_SCRIPT.label;
  let run = 0;
  let disposed = false;
  let stopRun = () => void 0;
  let stopped = new Promise(() => void 0);
  const newRun = () => {
    stopRun();
    stopped = new Promise((_, reject) => stopRun = () => reject(new Error("stopped")));
    stopped.catch(() => void 0);
  };
  const wait = (ms, id) => Promise.race([
    stopped,
    new Promise((resolve) => {
      const end = clock() + ms;
      const step = () => {
        if (disposed || id !== run) return;
        if (pausedAt !== void 0) return void setTimeout(step, 200);
        const left = end - clock();
        if (left <= 0) resolve();
        else setTimeout(step, left);
      };
      step();
    })
  ]);
  const until = (playback) => Promise.race([stopped, playback.finished]);
  const build = () => {
    p.replaceChildren();
    p.append(doc.createTextNode(TREATMENT_PREVIEW_SCRIPT.lead));
    const spans = TREATMENT_PREVIEW_SCRIPT.sentence.map((part) => {
      const span = doc.createElement("span");
      span.textContent = part.text;
      p.appendChild(span);
      return { span, part };
    });
    return spans;
  };
  const textOf = (span) => span.firstChild;
  const rangeOver = (from, fromOffset, to, toOffset) => {
    const r = doc.createRange();
    r.setStart(from, fromOffset);
    r.setEnd(to, toOffset);
    return r;
  };
  const colours = () => {
    const view = doc.defaultView;
    const style = view?.getComputedStyle(p);
    return { background: backgroundOf(element), ...style?.color && { color: style.color }, ...style?.font && { font: style.font } };
  };
  const hostColour = (c) => {
    if (!c) return void 0;
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return c;
    const parts = m[1].split(",").map((x) => parseFloat(x));
    return parts.slice(0, 3).map((x) => x / 255).concat(parts[3] !== void 0 ? [parts[3]] : []);
  };
  const target = (t) => {
    const c = colours();
    return { ...t, background: hostColour(c.background), ...c.color && { color: hostColour(c.color) }, ...c.font && { font: c.font } };
  };
  const script = async (id) => {
    const spans = build();
    const first = textOf(spans[0].span);
    let caretAtNode = { node: first, offset: 0 };
    const caretTarget = () => target({ ...(() => {
      const c = caretAt(caretAtNode.node, caretAtNode.offset, element);
      return c ? { caret: c } : {};
    })(), label });
    let caret = overlay.play("caret", caretTarget);
    await wait(500, id);
    const last = textOf(spans[spans.length - 1].span);
    await until(overlay.play("checking", target({ lines: rangeRects(rangeOver(first, 0, last, last.length), element) })));
    for (const { span, part } of spans) {
      if (!("fix" in part)) continue;
      const word = textOf(span);
      caretAtNode = { node: word, offset: 0 };
      await wait(220, id);
      caretAtNode = { node: word, offset: word.length };
      await until(overlay.play("selecting", target({ lines: rangeRects(rangeOver(word, 0, word, word.length), element), .../* @__PURE__ */ ((c) => c ? { caret: c } : {})(caretAt(word, word.length, element)) })));
      caret.stop();
      const lines = rangeRects(rangeOver(word, 0, word, word.length), element);
      const start2 = caretAt(word, 0, element);
      let typed = "";
      const typing = overlay.play(
        "typing",
        () => target({ lines, text: typed, ...start2 && { caret: { ...start2, x: start2.x + measure(p, typed) } } })
      );
      for (const letter of part.fix) {
        await wait(typeMs, id);
        typed += letter;
      }
      await wait(typeMs * 2, id);
      word.data = part.fix;
      typing.stop();
      const end = caretAt(word, word.length, element);
      overlay.play("landed", target({ lines: rangeRects(rangeOver(word, 0, word, word.length), element), ...end && { caret: end } }));
      caretAtNode = { node: word, offset: word.length };
      caret = overlay.play("caret", caretTarget);
      await wait(320, id);
    }
    await wait(900, id);
    caret.stop();
    await wait(1400, id);
  };
  const loop = async (id) => {
    try {
      do
        await script(id);
      while (options.loop !== false && !disposed && id === run);
    } catch {
    }
  };
  const start = () => {
    run++;
    newRun();
    overlay.clear();
    void loop(run);
  };
  if (options.autoplay !== false) start();
  else build();
  let userPaused = false;
  let visible = true;
  const settle = () => {
    if (userPaused || !visible) {
      if (pausedAt === void 0) pausedAt = base();
    } else if (pausedAt !== void 0) {
      offset += base() - pausedAt;
      pausedAt = void 0;
      overlay.render();
    }
  };
  const observer = options.pauseWhenHidden !== false && typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    settle();
  }) : void 0;
  observer?.observe(element);
  return {
    get effect() {
      return overlay.effect;
    },
    element,
    overlay,
    play() {
      userPaused = false;
      if (run === 0) start();
      settle();
    },
    pause() {
      userPaused = true;
      settle();
    },
    setValues: (values) => overlay.setValues(values),
    setEffect: (next) => overlay.setEffect(next),
    dispose() {
      disposed = true;
      run++;
      stopRun();
      observer?.disconnect();
      overlay.dispose();
      element.remove();
    }
  };
}

// src/embed/moment.ts
function place(overlay, anchor, outset) {
  const [ox, oy] = typeof outset === "number" ? [outset, outset] : outset ?? [0, 0];
  const rect = anchor === "viewport" ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight } : anchor.getBoundingClientRect();
  overlay.style.left = `${rect.left - ox}px`;
  overlay.style.top = `${rect.top - oy}px`;
  overlay.style.width = `${Math.max(1, rect.width + 2 * ox)}px`;
  overlay.style.height = `${Math.max(1, rect.height + 2 * oy)}px`;
}
function momentLength(effect, values, duration) {
  if (duration !== void 0) return Math.max(0, duration);
  if (effect.kind === "shader") {
    if ("uProgress" in values || "uAnimate" in values) return 2500;
    return effect.loop ? effect.loop * 1e3 : 2e3;
  }
  if (effect.kind === "vector") return svgDuration(renderVectorEffect(effect, values));
  return 0;
}
async function playMomentWith(anchor, load, options = {}) {
  if (holdsStill(options.reducedMotion) || typeof document === "undefined" || options.signal?.aborted) return false;
  const def = typeof load === "function" ? await load() : load;
  if (def.kind !== "shader" && def.kind !== "vector")
    throw new Error(`"${def.id}" is a ${def.kind} effect; a moment plays a shader or vector effect over an element (findEffects({ kind: "shader" }) or { kind: "vector" }).`);
  if (options.signal?.aborted) return false;
  if (anchor !== "viewport" && !anchor.isConnected) return false;
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  overlay.dataset.flairMoment = def.id;
  if (options.className) overlay.className = options.className;
  Object.assign(overlay.style, { position: "fixed", pointerEvents: "none", zIndex: String(options.zIndex ?? 2147483e3), overflow: "visible", contain: "layout paint" });
  place(overlay, anchor, options.outset);
  document.body.appendChild(overlay);
  const values = effectDefaults(def, { ...options.preset ? { preset: options.preset } : {}, ...options.values ? { values: options.values } : {} });
  const length = momentLength(def, values, options.duration);
  let mounted;
  try {
    mounted = mountDefinition(overlay, def, {
      ...options.subject ? { subject: options.subject } : {},
      ...options.resolveAsset ? { resolveAsset: options.resolveAsset } : {},
      ...options.preset ? { preset: options.preset } : {},
      ...options.values ? { values: options.values } : {},
      loop: false,
      autoplay: true,
      pauseWhenHidden: false,
      reducedMotion: "never",
      duration: length
    });
  } catch (error) {
    overlay.remove();
    throw error;
  }
  Object.assign(mounted.element.style, { display: "block", width: "100%", height: "100%" });
  if (mounted.renderer && !mounted.renderer.supported) {
    mounted.dispose();
    overlay.remove();
    return false;
  }
  return new Promise((resolve) => {
    let raf = 0;
    let done = false;
    const finish = (played) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", abort);
      mounted.dispose();
      overlay.remove();
      resolve(played);
    };
    const abort = () => finish(false);
    const follow = () => {
      if (anchor !== "viewport" && !anchor.isConnected) return finish(false);
      place(overlay, anchor, options.outset);
      raf = requestAnimationFrame(follow);
    };
    const timer = setTimeout(() => finish(true), length + 32);
    options.signal?.addEventListener("abort", abort, { once: true });
    raf = requestAnimationFrame(follow);
  });
}

// src/export/mp4mux.ts
var AAC_RATES = [96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3, 7350];
function aacConfig(sampleRate, channels) {
  const index = AAC_RATES.indexOf(sampleRate);
  if (index < 0) throw new Error(`AAC has no standard rate of ${sampleRate} Hz; resample to 48000 or 44100.`);
  return Uint8Array.of(2 << 3 | index >> 1, (index & 1) << 7 | channels << 3);
}
var MOVIE_TIMESCALE = 1e3;
var UINT32 = 4294967296;
var ascii = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
var Writer = class {
  parts = [];
  size = 0;
  bytes(b) {
    this.parts.push(b);
    this.size += b.length;
    return this;
  }
  u8(n) {
    return this.bytes(Uint8Array.of(n & 255));
  }
  u16(n) {
    return this.bytes(Uint8Array.of(n >>> 8 & 255, n & 255));
  }
  u32(n) {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, n >>> 0);
    return this.bytes(b);
  }
  u64(n) {
    return this.u32(Math.floor(n / UINT32)).u32(n % UINT32);
  }
  zeros(n) {
    return this.bytes(new Uint8Array(n));
  }
  done() {
    const out = new Uint8Array(this.size);
    let at = 0;
    for (const p of this.parts) {
      out.set(p, at);
      at += p.length;
    }
    return out;
  }
};
function box(type, ...content) {
  const w = new Writer();
  const size = 8 + content.reduce((n, c) => n + c.length, 0);
  w.u32(size).bytes(ascii(type));
  for (const c of content) w.bytes(c);
  return w.done();
}
function fullBox(type, version, flags, ...content) {
  return box(type, Uint8Array.of(version, flags >> 16 & 255, flags >> 8 & 255, flags & 255), ...content);
}
var fields = (fill) => {
  const w = new Writer();
  fill(w);
  return w.done();
};
var MATRIX = fields((w) => [65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824].forEach((n) => w.u32(n)));
function sampleTicks(samples, timescale) {
  const tick = (us) => Math.round(us * timescale / 1e6);
  return samples.map((s, i) => {
    const next = samples[i + 1];
    if (next) return Math.max(1, tick(next.timestamp) - tick(s.timestamp));
    if (s.duration) return Math.max(1, tick(s.duration));
    const prev = samples[i - 1];
    return prev ? Math.max(1, tick(s.timestamp) - tick(prev.timestamp)) : Math.max(1, tick(1e6 / 30));
  });
}
function stts(ticks) {
  const runs = [];
  for (const t of ticks) {
    const last = runs[runs.length - 1];
    if (last && last[1] === t) last[0]++;
    else runs.push([1, t]);
  }
  return fullBox("stts", 0, 0, fields((w) => {
    w.u32(runs.length);
    for (const [count, delta] of runs) w.u32(count).u32(delta);
  }));
}
var descriptor = (tag, ...content) => {
  const body = fields((w) => content.forEach((c) => w.bytes(c)));
  if (body.length > 127) throw new Error("An esds descriptor this long is not written here.");
  return fields((w) => w.u8(tag).u8(body.length).bytes(body));
};
function oneChunk(samples, offset, wide) {
  const stsz = fullBox("stsz", 0, 0, fields((w) => {
    w.u32(0).u32(samples.length);
    for (const s of samples) w.u32(s.data.length);
  }));
  const stsc = fullBox("stsc", 0, 0, fields((w) => samples.length ? w.u32(1).u32(1).u32(samples.length).u32(1) : w.u32(0)));
  const stco = wide ? fullBox("co64", 0, 0, fields((w) => w.u32(1).u64(offset))) : fullBox("stco", 0, 0, fields((w) => w.u32(1).u32(offset)));
  return [stsz, stsc, stco];
}
function audioTrak(audio, offset, wide) {
  const timescale = audio.sampleRate;
  const ticks = sampleTicks(audio.samples, timescale);
  const trackTicks = ticks.reduce((a, b) => a + b, 0);
  const movieTicks = Math.round(trackTicks * MOVIE_TIMESCALE / timescale);
  const tkhd = fullBox("tkhd", 0, 3, fields(
    (w) => w.u32(0).u32(0).u32(2).u32(0).u32(movieTicks).zeros(8).u16(0).u16(1).u16(256).u16(0).bytes(MATRIX).u32(0).u32(0)
  ));
  const mdhd = fullBox("mdhd", 0, 0, fields((w) => w.u32(0).u32(0).u32(timescale).u32(trackTicks).u16(21956).u16(0)));
  const hdlr = fullBox("hdlr", 0, 0, fields((w) => w.u32(0).bytes(ascii("soun")).zeros(12).bytes(ascii("SoundHandler\0"))));
  const smhd = fullBox("smhd", 0, 0, new Uint8Array(4));
  const dinf = box("dinf", fullBox("dref", 0, 0, fields((w) => w.u32(1)), fullBox("url ", 0, 1)));
  const bitrate = Math.round(audio.samples.reduce((n, s) => n + s.data.length, 0) * 8 / Math.max(1e-3, trackTicks / timescale));
  const esds = fullBox(
    "esds",
    0,
    0,
    descriptor(
      3,
      // ES_Descriptor
      fields((w) => w.u16(2).u8(0)),
      // ES id, flags
      descriptor(
        4,
        // DecoderConfigDescriptor
        fields((w) => w.u8(64).u8(21).u8(0).u16(0).u32(bitrate).u32(bitrate)),
        // MPEG-4 audio, audio stream, buffer size, bitrates
        descriptor(5, audio.config ?? aacConfig(audio.sampleRate, audio.channels))
        // DecoderSpecificInfo
      ),
      descriptor(6, Uint8Array.of(2))
      // SLConfigDescriptor
    )
  );
  const mp4a = box(
    "mp4a",
    fields((w) => w.zeros(6).u16(1).zeros(8).u16(audio.channels).u16(16).u16(0).u16(0).u32(Math.min(audio.sampleRate, 65535) * 65536)),
    esds
  );
  const stsd = fullBox("stsd", 0, 0, fields((w) => w.u32(1)), mp4a);
  const stbl = box("stbl", stsd, stts(ticks), ...oneChunk(audio.samples, offset, wide));
  const trak = box("trak", tkhd, box("mdia", mdhd, hdlr, box("minf", smhd, dinf, stbl)));
  return { trak, movieTicks };
}
function moov(options, ticks, dataOffset, wide) {
  const { width, height, avcC, samples } = options;
  const timescale = options.timescale ?? 9e4;
  const trackTicks = ticks.reduce((a, b) => a + b, 0);
  const videoTicks = Math.round(trackTicks * MOVIE_TIMESCALE / timescale);
  const videoBytes = samples.reduce((n, s) => n + s.data.length, 0);
  const sound = options.audio?.samples.length ? audioTrak(options.audio, dataOffset + videoBytes, wide) : void 0;
  const movieTicks = Math.max(videoTicks, sound?.movieTicks ?? 0);
  const mvhd = fullBox("mvhd", 0, 0, fields(
    (w) => w.u32(0).u32(0).u32(MOVIE_TIMESCALE).u32(movieTicks).u32(65536).u16(256).zeros(10).bytes(MATRIX).zeros(24).u32(sound ? 3 : 2)
    // pre_defined, next track id
  ));
  const tkhd = fullBox("tkhd", 0, 3, fields(
    (w) => (
      // enabled, in the movie
      w.u32(0).u32(0).u32(1).u32(0).u32(videoTicks).zeros(8).u16(0).u16(0).u16(0).u16(0).bytes(MATRIX).u32(width * 65536).u32(height * 65536)
    )
  ));
  const mdhd = fullBox("mdhd", 0, 0, fields((w) => w.u32(0).u32(0).u32(timescale).u32(trackTicks).u16(21956).u16(0)));
  const hdlr = fullBox("hdlr", 0, 0, fields((w) => w.u32(0).bytes(ascii("vide")).zeros(12).bytes(ascii("VideoHandler\0"))));
  const vmhd = fullBox("vmhd", 0, 1, new Uint8Array(8));
  const dinf = box("dinf", fullBox("dref", 0, 0, fields((w) => w.u32(1)), fullBox("url ", 0, 1)));
  const avc1 = box(
    "avc1",
    fields(
      (w) => w.zeros(6).u16(1).zeros(16).u16(width).u16(height).u32(4718592).u32(4718592).u32(0).u16(1).zeros(32).u16(24).u16(65535)
      // compressor name, depth, pre_defined
    ),
    box("avcC", avcC)
  );
  const stsd = fullBox("stsd", 0, 0, fields((w) => w.u32(1)), avc1);
  const keys = samples.flatMap((s, i) => s.key ? [i + 1] : []);
  const stss = keys.length === samples.length ? [] : [fullBox("stss", 0, 0, fields((w) => {
    w.u32(keys.length);
    for (const k of keys) w.u32(k);
  }))];
  const stbl = box("stbl", stsd, stts(ticks), ...stss, ...oneChunk(samples, dataOffset, wide));
  const minf = box("minf", vmhd, dinf, stbl);
  const trak = box("trak", tkhd, box("mdia", mdhd, hdlr, minf));
  return box("moov", mvhd, trak, ...sound ? [sound.trak] : []);
}
function muxMp4(options) {
  const { samples } = options;
  if (!samples.length) throw new Error("An MP4 needs at least one frame.");
  if (!samples[0].key) throw new Error("An MP4's first frame must be a keyframe.");
  const ftyp = box("ftyp", ascii("isom"), fields((w) => w.u32(512)), ascii("isomiso2avc1mp41"));
  const ticks = sampleTicks(samples, options.timescale ?? 9e4);
  const all = [...samples, ...options.audio?.samples ?? []];
  const payload = all.reduce((n, s) => n + s.data.length, 0);
  const large = payload + 8 >= UINT32;
  const mdatHeader = large ? 16 : 8;
  const wide = ftyp.length + moov(options, ticks, 0, large).length + mdatHeader + payload >= UINT32;
  const index = moov(options, ticks, 0, wide);
  const dataOffset = ftyp.length + index.length + mdatHeader;
  const head = fields((w) => {
    w.bytes(ftyp).bytes(moov(options, ticks, dataOffset, wide));
    if (large) w.u32(1).bytes(ascii("mdat")).u64(payload + 16);
    else w.u32(payload + 8).bytes(ascii("mdat"));
  });
  const out = new Uint8Array(head.length + payload);
  out.set(head);
  let at = head.length;
  for (const s of all) {
    out.set(s.data, at);
    at += s.data.length;
  }
  return out;
}

// src/export/webmmux.ts
function opusHead(sampleRate, channels, preSkip = 312) {
  const b = new Uint8Array(19);
  b.set(new TextEncoder().encode("OpusHead"));
  const v = new DataView(b.buffer);
  v.setUint8(8, 1);
  v.setUint8(9, channels);
  v.setUint16(10, preSkip, true);
  v.setUint32(12, sampleRate, true);
  return b;
}
var ID = {
  EBML: 440786851,
  EBMLVersion: 17030,
  EBMLReadVersion: 17143,
  EBMLMaxIDLength: 17138,
  EBMLMaxSizeLength: 17139,
  DocType: 17026,
  DocTypeVersion: 17031,
  DocTypeReadVersion: 17029,
  Segment: 408125543,
  Info: 357149030,
  TimestampScale: 2807729,
  Duration: 17545,
  MuxingApp: 19840,
  WritingApp: 22337,
  Tracks: 374648427,
  TrackEntry: 174,
  TrackNumber: 215,
  TrackUID: 29637,
  TrackType: 131,
  FlagLacing: 156,
  CodecID: 134,
  DefaultDuration: 2352003,
  CodecPrivate: 25506,
  CodecDelay: 22186,
  SeekPreRoll: 22203,
  Audio: 225,
  SamplingFrequency: 181,
  Channels: 159,
  MaxBlockAdditionID: 21998,
  Video: 224,
  PixelWidth: 176,
  PixelHeight: 186,
  AlphaMode: 21440,
  Cluster: 524531317,
  Timestamp: 231,
  SimpleBlock: 163,
  BlockGroup: 160,
  Block: 161,
  ReferenceBlock: 251,
  BlockAdditions: 30113,
  BlockMore: 166,
  BlockAddID: 238,
  BlockAdditional: 165
};
var SCALE_NS = 1e6;
var MAX_OFFSET = 32767;
var concat = (parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
function idBytes(id) {
  const out = [];
  for (let n = id; n > 0; n = Math.floor(n / 256)) out.unshift(n & 255);
  return Uint8Array.from(out);
}
function vint(n) {
  for (let len = 1; len <= 8; len++) {
    if (n < 2 ** (7 * len) - 1) {
      const out = new Uint8Array(len);
      let v = n;
      for (let i = len - 1; i >= 0; i--) {
        out[i] = v % 256;
        v = Math.floor(v / 256);
      }
      out[0] |= 1 << 8 - len;
      return out;
    }
  }
  throw new RangeError(`An EBML size cannot be ${n}.`);
}
var el2 = (id, ...content) => {
  const body = concat(content);
  return concat([idBytes(id), vint(body.length), body]);
};
var uint = (id, n) => {
  const out = [];
  for (let v = n; v > 0 || out.length === 0; v = Math.floor(v / 256)) out.unshift(v % 256);
  return el2(id, Uint8Array.from(out));
};
var float = (id, n) => {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setFloat64(0, n);
  return el2(id, b);
};
var str = (id, s) => el2(id, new TextEncoder().encode(s));
function blockHeader(offset, flags, track = 1) {
  const b = new Uint8Array(4);
  b[0] = 128 | track;
  new DataView(b.buffer).setInt16(1, offset);
  b[3] = flags;
  return b;
}
function muxWebm(options) {
  const { codec, width, height, frames, fps } = options;
  if (!frames.length) throw new Error("A WebM needs at least one frame.");
  if (!frames[0].key) throw new Error("A WebM's first frame must be a keyframe.");
  const alpha = frames.some((f) => f.alpha);
  const sound = options.audio?.packets.length ? options.audio : void 0;
  const ms = (us) => Math.round(us / 1e3);
  const last = frames[frames.length - 1];
  const frameUs = fps ? 1e6 / fps : frames.length > 1 ? (last.timestamp - frames[0].timestamp) / (frames.length - 1) : 1e6 / 30;
  const durationUs = options.duration ?? last.timestamp + frameUs;
  const header = el2(
    ID.EBML,
    uint(ID.EBMLVersion, 1),
    uint(ID.EBMLReadVersion, 1),
    uint(ID.EBMLMaxIDLength, 4),
    uint(ID.EBMLMaxSizeLength, 8),
    str(ID.DocType, "webm"),
    // BlockAdditions came in version 4.
    uint(ID.DocTypeVersion, alpha ? 4 : 2),
    uint(ID.DocTypeReadVersion, 2)
  );
  const info = el2(
    ID.Info,
    uint(ID.TimestampScale, SCALE_NS),
    float(ID.Duration, durationUs / 1e3),
    str(ID.MuxingApp, "flair"),
    str(ID.WritingApp, options.app ?? "flair")
  );
  const tracks = el2(
    ID.Tracks,
    el2(
      ID.TrackEntry,
      uint(ID.TrackNumber, 1),
      uint(ID.TrackUID, 1),
      uint(ID.TrackType, 1),
      // video
      uint(ID.FlagLacing, 0),
      str(ID.CodecID, codec === "vp9" ? "V_VP9" : "V_VP8"),
      ...fps ? [uint(ID.DefaultDuration, Math.round(1e9 / fps))] : [],
      ...alpha ? [uint(ID.MaxBlockAdditionID, 1)] : [],
      el2(ID.Video, uint(ID.PixelWidth, width), uint(ID.PixelHeight, height), ...alpha ? [uint(ID.AlphaMode, 1)] : [])
    ),
    ...sound ? [soundTrack(sound)] : []
  );
  const clusters = [];
  let blocks = [];
  let clusterMs = 0;
  let previousMs = 0;
  const close = () => {
    if (blocks.length) clusters.push(el2(ID.Cluster, uint(ID.Timestamp, clusterMs), ...blocks));
    blocks = [];
  };
  const items = [...frames.map((frame) => ({ frame })), ...(sound?.packets ?? []).map((packet) => ({ packet }))];
  const timeOf = (item) => (item.frame ?? item.packet).timestamp;
  items.sort((a, b) => timeOf(a) - timeOf(b) || (a.frame ? -1 : 0) - (b.frame ? -1 : 0));
  let started = false;
  for (const item of items) {
    const at = ms(timeOf(item));
    const frame = item.frame;
    if (!frame) {
      if (!started || at - clusterMs > MAX_OFFSET) {
        close();
        clusterMs = at;
        started = true;
      }
      blocks.push(el2(ID.SimpleBlock, blockHeader(at - clusterMs, 128, 2), item.packet.data));
      continue;
    }
    if (!started || frame.key || at - clusterMs > MAX_OFFSET) {
      close();
      clusterMs = at;
      started = true;
    }
    const offset = at - clusterMs;
    if (frame.alpha) {
      blocks.push(
        el2(
          ID.BlockGroup,
          el2(ID.Block, blockHeader(offset, 0), frame.data),
          el2(ID.BlockAdditions, el2(ID.BlockMore, uint(ID.BlockAddID, 1), el2(ID.BlockAdditional, frame.alpha))),
          ...frame.key ? [] : [el2(ID.ReferenceBlock, signed(previousMs - at))]
        )
      );
    } else {
      blocks.push(el2(ID.SimpleBlock, blockHeader(offset, frame.key ? 128 : 0), frame.data));
    }
    previousMs = at;
  }
  close();
  const segment = el2(ID.Segment, info, tracks, ...clusters);
  return concat([header, segment]);
}
function soundTrack(sound) {
  const head = sound.codecPrivate?.length ? sound.codecPrivate : opusHead(sound.sampleRate, sound.channels);
  const preSkip = head.length >= 12 ? head[10] | head[11] << 8 : 312;
  return el2(
    ID.TrackEntry,
    uint(ID.TrackNumber, 2),
    uint(ID.TrackUID, 2),
    uint(ID.TrackType, 2),
    // audio
    uint(ID.FlagLacing, 0),
    str(ID.CodecID, "A_OPUS"),
    el2(ID.CodecPrivate, head),
    uint(ID.CodecDelay, Math.round(preSkip * 1e9 / 48e3)),
    uint(ID.SeekPreRoll, 8e7),
    el2(ID.Audio, float(ID.SamplingFrequency, sound.sampleRate), uint(ID.Channels, sound.channels))
  );
}
function signed(n) {
  for (let len = 1; len <= 8; len++) {
    if (n >= -(2 ** (8 * len - 1)) && n < 2 ** (8 * len - 1)) {
      const out = new Uint8Array(len);
      let v = n < 0 ? 2 ** (8 * len) + n : n;
      for (let i = len - 1; i >= 0; i--) {
        out[i] = v % 256;
        v = Math.floor(v / 256);
      }
      return out;
    }
  }
  throw new RangeError(`${n} is out of range.`);
}

// src/embed/record.ts
var AUDIO_RATE = 48e3;
async function audioConfig(format) {
  if (typeof AudioEncoder === "undefined" || typeof AudioData === "undefined") return void 0;
  const config = { codec: format === "mp4" ? "mp4a.40.2" : "opus", sampleRate: AUDIO_RATE, numberOfChannels: 2, bitrate: 128e3 };
  try {
    return (await AudioEncoder.isConfigSupported(config)).supported ? config : void 0;
  } catch {
    return void 0;
  }
}
var DEFAULT_SECONDS = 4;
var yieldToBrowser = () => new Promise((resolve) => setTimeout(resolve, 0));
var formats = (list) => list.map((f) => `"${f}"`).join(", ").replace(/, ([^,]*)$/, " or $1");
var AVC_LEVELS = [
  [31, 3600, 108e3],
  // 3.1
  [40, 8192, 245760],
  // 4.0
  [42, 8704, 522240],
  // 4.2
  [50, 22080, 589824],
  // 5.0
  [51, 36864, 983040],
  // 5.1
  [52, 36864, 2073600],
  // 5.2
  [60, 139264, 4177920]
  // 6.0
];
function avcCodecs(width, height, fps) {
  const mbs = Math.ceil(width / 16) * Math.ceil(height / 16);
  const level = (AVC_LEVELS.find(([, f, s]) => mbs <= f && mbs * fps <= s) ?? AVC_LEVELS[AVC_LEVELS.length - 1])[0];
  const hex = level.toString(16).toUpperCase().padStart(2, "0");
  return ["avc1.6400", "avc1.4D00", "avc1.42E0"].map((p) => p + hex);
}
async function supported(codecs, base) {
  for (const codec of codecs) {
    const config = { ...base, codec };
    try {
      const answer = await VideoEncoder.isConfigSupported(config);
      if (answer.supported) return config;
    } catch {
    }
  }
  return void 0;
}
var hasWebCodecs = () => typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined";
async function videoConfig(format, width, height, fps, bitrate) {
  const base = {
    width,
    height,
    bitrate,
    framerate: fps,
    latencyMode: "quality",
    ...format === "mp4" ? { avc: { format: "avc" } } : {}
  };
  return supported(format === "mp4" ? avcCodecs(width, height, fps) : ["vp09.00.10.08", "vp8"], base);
}
var resolveEffect = (effect) => {
  const def = typeof effect === "string" ? getEffect(effect) : effect;
  if (!def) throw new Error(`There is no effect "${String(effect)}" in the catalog; findEffects() lists them.`);
  return def;
};
function positive(name, value, fallback) {
  const n = value ?? fallback;
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${name} must be a number above 0 (it was ${String(value)}).`);
  return n;
}
var even = (n) => Math.max(2, Math.ceil(n / 2) * 2);
async function recordingPlan(effect, options = {}) {
  const def = resolveEffect(effect);
  if (def.kind === "text-treatment") throw new Error(textTreatmentRefusal(def.id));
  if (options.preset && !def.presets?.some((p) => p.name === options.preset)) {
    const names = def.presets?.map((p) => `"${p.name}"`).join(", ");
    throw new Error(`"${def.id}" has no preset "${options.preset}"${names ? `; it has ${names}` : ""}.`);
  }
  const fps = positive("fps", options.fps, 30);
  const start = options.start ?? 0;
  if (!Number.isFinite(start) || start < 0) throw new Error(`start must be 0 or more seconds (it was ${String(options.start)}).`);
  const duration = positive("duration", options.duration, def.kind === "timing" ? await timingSeconds(def, options) : defaultDuration(def, options));
  const shutter = checkShutter(options);
  const alpha = options.alpha ?? drawsAlpha(def, effectDefaults(def, { ...options.preset ? { preset: options.preset } : {}, ...options.values ? { values: options.values } : {} }));
  const output = await negotiateOutput(options, fps, alpha);
  return { effect: def, ...output, fps, duration, start, frames: Math.max(1, Math.round(duration * fps)), ...shutter ? { shutter } : {} };
}
async function negotiateOutput(options, fps, drawnAlpha) {
  let width = Math.round(positive("width", options.width, 1280));
  let height = Math.round(positive("height", options.height, 720));
  const explicitAlpha = options.alpha === true;
  let alpha = options.alpha ?? drawnAlpha;
  let format = options.format;
  if (format && !["mp4", "webm", "gif", "png"].includes(format)) throw new Error(`format is one of "mp4", "webm", "gif" or "png" (it was "${format}").`);
  if (format === "mp4" && alpha) {
    if (explicitAlpha) throw new Error(`An mp4 (H.264) cannot keep transparency; record ${formats(["webm", "png", "gif"])} to keep it, or pass alpha: false.`);
    alpha = false;
  }
  let encoder;
  if (format !== "gif" && format !== "png") {
    if (!hasWebCodecs())
      throw new Error(`This browser cannot encode video (it has no WebCodecs VideoEncoder), so it cannot record ${format ?? "a video"}; record ${formats(["gif", "png"])} instead.`);
    const w = even(width);
    const h = even(height);
    const bitrate = Math.round(positive("bitrate", options.bitrate, w * h * fps * 0.15));
    const tryFormat = (f) => videoConfig(f, w, h, fps, bitrate);
    const choices = format ? [format] : alpha ? ["webm"] : ["mp4", "webm"];
    for (const f of choices) {
      encoder = await tryFormat(f);
      if (encoder) {
        format = f;
        break;
      }
    }
    if (!encoder && !format && alpha && !explicitAlpha) {
      encoder = await tryFormat("mp4");
      if (encoder) {
        format = "mp4";
        alpha = false;
      }
    }
    if (!encoder) {
      const asked = format ?? (alpha ? "webm" : "mp4");
      const other = asked === "mp4" ? "webm" : "mp4";
      if (alpha && asked === "webm") throw new Error(`This browser cannot encode VP8 or VP9, so it cannot record a webm with transparency; record ${formats(["png", "gif"])} to keep it, or pass alpha: false.`);
      const otherWorks = format && await tryFormat(other);
      const codec = asked === "mp4" ? "H.264" : "VP8 or VP9";
      throw new Error(
        format ? `This browser cannot encode ${codec} at ${w} \xD7 ${h}, so it cannot record ${asked}; record ${formats(otherWorks ? [other, "gif", "png"] : ["gif", "png"])} instead.` : `This browser cannot encode H.264, VP8 or VP9 at ${w} \xD7 ${h}; record ${formats(["gif", "png"])} instead.`
      );
    }
    width = w;
    height = h;
  }
  let audioEncoder;
  if (options.audio !== void 0 && options.audioTrack !== false && (format === "mp4" || format === "webm")) {
    audioEncoder = await audioConfig(format);
    if (!audioEncoder && format === "mp4" && !options.format) {
      const webm = await videoConfig("webm", width, height, fps, encoder.bitrate ?? Math.round(width * height * fps * 0.15));
      const opus = webm && await audioConfig("webm");
      if (webm && opus) {
        format = "webm";
        encoder = webm;
        audioEncoder = opus;
      }
    }
    if (!audioEncoder) {
      const codec = format === "mp4" ? "AAC" : "Opus";
      throw new Error(`This browser cannot encode ${codec} audio, so it cannot put the sound in ${format === "mp4" ? "an mp4" : "a webm"}; ${format === "mp4" ? 'record "webm" (Opus), or ' : ""}pass audioTrack: false to record the picture alone (the sound still drives it).`);
    }
  }
  return { format, width, height, alpha, ...encoder ? { encoder } : {}, ...audioEncoder ? { audioEncoder } : {} };
}
function defaultDuration(def, options) {
  if (def.kind === "shader") return def.loop ?? DEFAULT_SECONDS;
  if (def.kind === "camera") return cameraPreviewLength(def) / 1e3;
  if (def.kind === "timing" || def.kind === "text-treatment") return DEFAULT_SECONDS;
  const motion = renderVectorEffect(def, effectValues(def, options).values);
  return (svgDuration(motion, options.steps ?? []) + (def.hold ?? 600)) / 1e3;
}
async function timingSeconds(def, options) {
  const { values, live } = effectValues(def, options);
  return await timingPlayLength(def, values, footageVideo(def, live)) / 1e3;
}
function effectValues(def, options) {
  const values = effectDefaults(def, { ...options.preset ? { preset: options.preset } : {}, ...options.values ? { values: options.values } : {} });
  if (!options.subject) return { values, live: {} };
  const s = subjectValues(def, options.subject);
  return { values: { ...values, ...s.values }, live: s.live };
}
function shaderSource(plan, values, live, options, sound) {
  const def = plan.effect;
  const camera = def.kind === "camera" ? def : void 0;
  const base = camera ? { uImage: typeof values.uImage === "string" && values.uImage ? values.uImage : SAMPLE_IMAGES.landscape } : values;
  const viewAt = (time) => camera ? cameraPreviewValues(camera, values, time * 1e3, plan.width / plan.height) : {};
  const frames = new ShaderFrames({
    source: camera ? CAMERA_PREVIEW_SOURCE : def.source,
    values: { ...base, ...viewAt(plan.start) },
    width: plan.width,
    height: plan.height,
    alpha: plan.alpha || drawsAlpha(def, values)
  });
  const videos = [];
  for (const [name, source] of Object.entries(live)) {
    frames.setLiveSource(name, source);
    if (typeof HTMLVideoElement !== "undefined" && source instanceof HTMLVideoElement) {
      videos.push({ video: source, time: source.currentTime, paused: source.paused });
      source.pause();
    }
  }
  const script = options.pointer;
  return {
    async frame(time, index, out) {
      for (const { video } of videos) await seekVideo(video, time);
      await options.beforeFrame?.(time, index);
      await frames.ready();
      const pointer = typeof script === "function" ? script(time) : script;
      if (camera) frames.setValues({ ...base, ...viewAt(time) });
      frames.render(time, { frame: index, delta: 1 / plan.fps, ...pointer, ...sound ? { audio: sound.at(time) } : {} });
      frames.readPixels(out);
    },
    dispose() {
      frames.dispose();
      for (const { video, time, paused } of videos) {
        video.currentTime = time;
        if (!paused) void video.play().catch(() => void 0);
      }
    }
  };
}
function timingSource(plan, values, live, options) {
  const def = plan.effect;
  const loaded = timingFootage(def, live, plan.width, plan.height).then(({ footage, restore }) => ({ renderer: new TimingRenderer(def, footage, { values }), restore }));
  loaded.catch(() => void 0);
  return {
    async frame(time, index, out) {
      const { renderer } = await loaded;
      await options.beforeFrame?.(time, index);
      await renderer.render(time * 1e3, out);
    },
    dispose() {
      void loaded.then(({ restore }) => restore()).catch(() => void 0);
    }
  };
}
function vectorSource(plan, values, options) {
  const def = plan.effect;
  const view = svgView(renderVectorEffect(def, values));
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = `position:fixed;left:-100000px;top:0;width:${plan.width}px;height:${plan.height}px;pointer-events:none;`;
  host.appendChild(view.element);
  document.body.appendChild(host);
  const steps = options.steps ?? [];
  return {
    async frame(time, index, out) {
      await options.beforeFrame?.(time, index);
      view.draw(time * 1e3, steps);
      const canvas = await view.capture({ width: plan.width, height: plan.height });
      if (!canvas) throw new Error(`"${def.id}" has no picture to record: its SVG does not parse.`);
      out.set(canvas.getContext("2d").getImageData(0, 0, plan.width, plan.height).data);
    },
    dispose: () => host.remove()
  };
}
function shutterSource(source, plan, shutter) {
  const average = new FrameAverager(plan.width * plan.height);
  const sub = new Uint8ClampedArray(plan.width * plan.height * 4);
  return {
    async frame(time, index, out) {
      for (const t of shutterTimes(time, plan.fps, shutter)) {
        await source.frame(t, index, sub);
        average.add(sub);
      }
      average.result(out);
    },
    dispose: () => source.dispose()
  };
}
function flatten(rgba2, background) {
  const [br, bg, bb] = background;
  for (let i = 0; i < rgba2.length; i += 4) {
    const a = rgba2[i + 3];
    if (a === 255) continue;
    const k = a / 255;
    rgba2[i] = rgba2[i] * k + br * (1 - k);
    rgba2[i + 1] = rgba2[i + 1] * k + bg * (1 - k);
    rgba2[i + 2] = rgba2[i + 2] * k + bb * (1 - k);
    rgba2[i + 3] = 255;
  }
}
async function gifEncoder(plan) {
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const gif = GIFEncoder();
  const delay = 1e3 / plan.fps;
  return {
    async add(rgba2, i) {
      const repeat = i === 0 ? { repeat: 0 } : {};
      if (!plan.alpha) {
        const palette2 = quantize(rgba2, 256);
        gif.writeFrame(applyPalette(rgba2, palette2), plan.width, plan.height, { palette: palette2, delay, ...repeat });
        return;
      }
      const palette = quantize(rgba2, 256, { format: "rgba4444", oneBitAlpha: true });
      const transparentIndex = palette.findIndex((c) => c[3] === 0);
      gif.writeFrame(applyPalette(rgba2, palette, "rgba4444"), plan.width, plan.height, {
        palette,
        delay,
        dispose: 2,
        ...transparentIndex >= 0 ? { transparent: true, transparentIndex } : {},
        ...repeat
      });
    },
    async finish() {
      gif.finish();
      return new Blob([gif.bytes()], { type: "image/gif" });
    },
    close() {
    }
  };
}
function pngEncoder(plan) {
  const canvas = document.createElement("canvas");
  canvas.width = plan.width;
  canvas.height = plan.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw on a canvas, so it cannot make PNG frames.");
  const entries = [];
  const digits = Math.max(4, String(plan.frames).length);
  return {
    async add(rgba2, i) {
      context.putImageData(new ImageData(rgba2, plan.width, plan.height), 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("The browser could not encode a PNG frame.");
      entries.push({ name: `frame-${String(i + 1).padStart(digits, "0")}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
    },
    async finish() {
      return new Blob([zipStore(entries)], { type: "application/zip" });
    },
    close() {
    }
  };
}
var bytesOf = (source) => source instanceof ArrayBuffer || typeof SharedArrayBuffer !== "undefined" && source instanceof SharedArrayBuffer ? new Uint8Array(source.slice(0)) : new Uint8Array(source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength));
function collector(config, fail) {
  const chunks = [];
  const out = { chunks, description: void 0, encoder: void 0 };
  out.encoder = new VideoEncoder({
    output(chunk, metadata2) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      const desc = metadata2?.decoderConfig?.description;
      if (desc && !out.description) out.description = bytesOf(desc);
      chunks.push({ data, timestamp: chunk.timestamp, ...chunk.duration ? { duration: chunk.duration } : {}, key: chunk.type === "key" });
    },
    error: (e) => fail(new Error(`The video encoder failed: ${e.message}`, { cause: e }))
  });
  out.encoder.configure(config);
  return out;
}
async function decodeAudio(url) {
  if (typeof OfflineAudioContext === "undefined") throw new Error("This browser has no Web Audio (OfflineAudioContext), so it cannot decode the audio.");
  let bytes;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    bytes = await response.arrayBuffer();
  } catch (e) {
    throw new Error(`The audio at ${url} could not be loaded (${e.message}); a file from another site needs CORS.`, { cause: e });
  }
  try {
    return await new OfflineAudioContext(2, 1, AUDIO_RATE).decodeAudioData(bytes);
  } catch (e) {
    throw new Error(`The audio at ${url} could not be decoded; give it an mp3, AAC, Ogg, Opus, FLAC or WAV file the browser plays.`, { cause: e });
  }
}
async function encodeSound(buffer, plan) {
  const config = plan.audioEncoder;
  const channels = config.numberOfChannels;
  const length = Math.max(1, Math.round(plan.duration * AUDIO_RATE));
  const offline = new OfflineAudioContext(channels, length, AUDIO_RATE);
  const node = offline.createBufferSource();
  node.buffer = buffer;
  node.connect(offline.destination);
  node.start(0, Math.min(plan.start, buffer.duration));
  const rendered = await offline.startRendering();
  const out = { codec: config.codec === "opus" ? "opus" : "aac", sampleRate: AUDIO_RATE, channels, chunks: [] };
  let failure;
  const encoder = new AudioEncoder({
    output(chunk, metadata2) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      const desc = metadata2?.decoderConfig?.description;
      if (desc && !out.description) out.description = bytesOf(desc);
      out.chunks.push({ data, timestamp: chunk.timestamp, ...chunk.duration ? { duration: chunk.duration } : {}, key: true });
    },
    error: (e) => failure ??= new Error(`The audio encoder failed: ${e.message}`, { cause: e })
  });
  encoder.configure(config);
  const block = 4800;
  for (let at = 0; at < length; at += block) {
    const n = Math.min(block, length - at);
    const planes = new Float32Array(n * channels);
    for (let c = 0; c < channels; c++) planes.set(rendered.getChannelData(c).subarray(at, at + n), c * n);
    const data = new AudioData({ format: "f32-planar", sampleRate: AUDIO_RATE, numberOfFrames: n, numberOfChannels: channels, timestamp: Math.round(at * 1e6 / AUDIO_RATE), data: planes });
    try {
      encoder.encode(data);
    } finally {
      data.close();
    }
  }
  await encoder.flush();
  encoder.close();
  if (failure) throw failure;
  out.chunks.sort((a, b) => a.timestamp - b.timestamp);
  return out;
}
function videoEncoder(plan, sound) {
  const config = plan.encoder;
  let failure;
  const fail = (e) => failure ??= e;
  const color = collector(config, fail);
  const alpha = plan.alpha ? collector(config, fail) : void 0;
  const encoders = [color.encoder, ...alpha ? [alpha.encoder] : []];
  const frameUs = 1e6 / plan.fps;
  const keyEvery = Math.max(1, Math.round(plan.fps * 2));
  const { width, height } = plan;
  const plane = alpha ? new Uint8Array(width * height * 1.5).fill(128) : void 0;
  const check = () => {
    if (failure) throw failure;
  };
  const encode = (encoder, frame, key) => {
    try {
      encoder.encode(frame, { keyFrame: key });
    } finally {
      frame.close();
    }
  };
  return {
    async add(rgba2, i) {
      check();
      const timing = { codedWidth: width, codedHeight: height, timestamp: Math.round(i * frameUs), duration: Math.round(frameUs) };
      const key = i % keyEvery === 0;
      encode(color.encoder, new VideoFrame(rgba2, { format: "RGBX", ...timing }), key);
      if (alpha && plane) {
        for (let p = 0, q = 3; p < width * height; p++, q += 4) plane[p] = rgba2[q];
        encode(alpha.encoder, new VideoFrame(plane, { format: "I420", ...timing }), key);
      }
      while (encoders.some((e) => e.encodeQueueSize > 4) && !failure) await new Promise((resolve) => setTimeout(resolve, 1));
    },
    async finish() {
      await Promise.all(encoders.map((e) => e.flush()));
      check();
      for (const e of encoders) e.close();
      const byTime = (a, b) => a.timestamp - b.timestamp;
      const chunks = color.chunks.sort(byTime);
      const audio = await sound;
      if (plan.format === "mp4") {
        if (!color.description) throw new Error("The H.264 encoder gave no decoder configuration (avcC), so the mp4 cannot be written.");
        const file2 = muxMp4({
          width,
          height,
          avcC: color.description,
          samples: chunks,
          ...audio ? { audio: { sampleRate: audio.sampleRate, channels: audio.channels, ...audio.description ? { config: audio.description } : {}, samples: audio.chunks } } : {}
        });
        return new Blob([file2], { type: "video/mp4" });
      }
      const alphas = new Map(alpha?.chunks.map((c) => [c.timestamp, c.data]));
      const frames = chunks.map((c) => {
        const a = alphas.get(c.timestamp);
        if (alpha && !a) throw new Error(`The alpha encoder dropped the frame at ${c.timestamp / 1e6} s, so the webm cannot keep transparency; record "png" or "gif" instead.`);
        return { ...c, ...a ? { alpha: a } : {} };
      });
      const codec = config.codec.startsWith("vp8") ? "vp8" : "vp9";
      const file = muxWebm({
        codec,
        width,
        height,
        frames,
        duration: plan.frames * frameUs,
        fps: plan.fps,
        ...audio ? { audio: { sampleRate: audio.sampleRate, channels: audio.channels, ...audio.description ? { codecPrivate: audio.description } : {}, packets: audio.chunks } } : {}
      });
      return new Blob([file], { type: "video/webm" });
    },
    close() {
      for (const e of encoders) if (e.state !== "closed") e.close();
    }
  };
}
async function recordEffect(effect, options = {}) {
  const plan = await recordingPlan(effect, options);
  const { values, live } = effectValues(plan.effect, options);
  const background = (parseColor(options.background ?? (plan.effect.kind !== "vector" ? "#000000" : "#ffffff")) ?? [0, 0, 0]).map((c) => Math.round(c * 255));
  const buffer = options.audio === void 0 ? void 0 : typeof options.audio === "string" ? await decodeAudio(options.audio) : options.audio;
  const sound = buffer && plan.effect.kind === "shader" && effectInputs(plan.effect).accepts.includes("audio") ? analyseAudioBuffer(buffer) : void 0;
  const track = buffer && plan.audioEncoder ? encodeSound(buffer, plan) : void 0;
  track?.catch(() => void 0);
  const drawn = plan.effect.kind === "timing" ? timingSource(plan, values, live, options) : plan.effect.kind !== "vector" ? shaderSource(plan, values, live, options, sound) : vectorSource(plan, values, options);
  return encodeFrames(plan, drawn, background, options, track);
}
async function encodeFrames(plan, drawn, background, options, track) {
  const { signal, onProgress } = options;
  const source = plan.shutter ? shutterSource(drawn, plan, plan.shutter) : drawn;
  let encoder;
  try {
    encoder = plan.format === "gif" ? await gifEncoder(plan) : plan.format === "png" ? pngEncoder(plan) : videoEncoder(plan, track);
    const rgba2 = new Uint8ClampedArray(plan.width * plan.height * 4);
    for (let i = 0; i < plan.frames; i++) {
      if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
      await source.frame(plan.start + i / plan.fps, i, rgba2);
      if (!plan.alpha) flatten(rgba2, background);
      await encoder.add(rgba2, i);
      onProgress?.((i + 1) / plan.frames);
      if (i % 2 === 1) await yieldToBrowser();
    }
    if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    return await encoder.finish();
  } finally {
    encoder?.close();
    source.dispose();
  }
}

// src/embed/compositor.ts
function svgUrl2(svg) {
  const markup = svg.trim();
  if (!markup.startsWith("<")) return svg;
  const withNs = /\sxmlns\s*=/.test(markup.slice(0, markup.indexOf(">") + 1)) ? markup : markup.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(withNs)}`;
}
var isLive = (v) => !!v && typeof v === "object";
function newCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`The picture at ${url.slice(0, 80)} could not be loaded; a picture from another site needs CORS.`));
    img.src = url;
  });
}
function videoFrom(url) {
  const video = document.createElement("video");
  video.crossOrigin = "anonymous";
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  return video;
}
var TIMING_MAX_PIXELS = 1280;
var isVideoElement = (v) => typeof HTMLVideoElement !== "undefined" && v instanceof HTMLVideoElement;
var SceneCompositor = class {
  canvas;
  plan;
  width;
  height;
  ctx;
  options;
  drawers = /* @__PURE__ */ new Map();
  /** Layers' retimed videos, by layer key. */
  retimed = /* @__PURE__ */ new Map();
  transitions = /* @__PURE__ */ new Map();
  host;
  elements;
  readyPromise;
  constructor(plan, options = {}) {
    if (plan.version !== SCENE_PLAN_VERSION) throw new Error(`This player draws scene plans of version ${SCENE_PLAN_VERSION}; this one is version ${String(plan.version)}. Make it again with scenePlan(scene).`);
    this.plan = plan;
    this.options = options;
    this.width = Math.round(options.width ?? plan.stage.width);
    this.height = Math.round(options.height ?? plan.stage.height);
    this.canvas = options.canvas ?? newCanvas(this.width, this.height);
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("This browser cannot draw on a canvas, so it cannot draw the scene.");
    this.ctx = ctx;
    this.elements = plan.elements;
    this.host = document.createElement("div");
    this.host.setAttribute("aria-hidden", "true");
    this.host.style.cssText = "position:fixed;left:-100000px;top:0;pointer-events:none;";
    document.body.appendChild(this.host);
  }
  /** Compiles every layer's shader and loads its pictures. Rejects with a sentence when one cannot be drawn. */
  ready() {
    this.readyPromise ??= this.prepare();
    return this.readyPromise;
  }
  async prepare() {
    const waits = [];
    for (const layer of this.plan.layers) {
      const drawer = this.drawerFor(layer, waits);
      if (drawer) this.drawers.set(layer.key, drawer);
    }
    for (const t of this.plan.transitions) {
      const from = newCanvas(this.width, this.height);
      const to = newCanvas(this.width, this.height);
      const frames = new ShaderFrames({ source: t.draw.source, values: { ...t.draw.values, [t.controls.from]: "", [t.controls.to]: "" }, width: this.width, height: this.height });
      frames.setLiveSource(t.controls.from, from);
      frames.setLiveSource(t.controls.to, to);
      waits.push(frames.ready());
      this.transitions.set(t.shot, { frames, from, to, fromDrawn: false });
    }
    await Promise.all(waits);
  }
  /** A layer's subject, with its slot filled. */
  subjectOf(layer) {
    const s = layer.subject;
    if (!s) return void 0;
    if (isSlot(s)) return this.options.subjects?.[s.slot];
    return s;
  }
  /** The video a layer shows, kept in step with the scene's time. */
  follow(video, localMs) {
    const t = video.duration > 0 && Number.isFinite(video.duration) ? localMs / 1e3 % video.duration : localMs / 1e3;
    if (this.options.exact !== false) return seekVideo(video, t);
    if (video.paused) void video.play().catch(() => void 0);
    if (Math.abs(video.currentTime - t) > 0.3) video.currentTime = t;
  }
  /**
   * A layer's video retimed by its timing effect at `size` (capped at
   * {@link TIMING_MAX_PIXELS}), its footage read once the video knows its
   * length. Throws a sentence for a timing effect this player does not know.
   */
  retime(key, timing, video, size, waits) {
    const effect = getTimingEffect(timing.effect);
    if (!effect) throw new Error(`Layer "${key}" retimes its video with "${timing.effect}", which is not a timing effect this player knows; make the plan again with scenePlan(scene).`);
    const fit = Math.min(1, TIMING_MAX_PIXELS / Math.max(size[0], size[1]));
    const canvas = newCanvas(size[0] * fit, size[1] * fit);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser cannot draw on a canvas, so it cannot retime a video.");
    const image = ctx.createImageData(canvas.width, canvas.height);
    let last;
    video.pause();
    const renderer = videoFootage(video, canvas.width, canvas.height).then(
      (footage) => new TimingRenderer(effect, footage, { values: timing.values }),
      (e) => {
        throw new Error(`Layer "${key}" cannot retime its video with "${effect.id}": ${e.message}`, { cause: e });
      }
    );
    waits.push(renderer);
    renderer.catch(() => void 0);
    const retimed = {
      canvas,
      at: async (local) => {
        if (local === last) return;
        const r = await renderer;
        const length = r.length;
        await r.render(length > 0 ? local % length : 0, image.data);
        ctx.putImageData(image, 0, 0);
        last = local;
      }
    };
    this.retimed.set(key, retimed);
    return retimed;
  }
  drawerFor(layer, waits) {
    const subject = this.subjectOf(layer);
    const draw = layer.draw;
    const size = this.nominalSize(layer);
    if (layer.timing && subject && !("video" in subject) && isSlot(layer.subject))
      throw new Error(`Layer "${layer.key}" retimes the slot "${layer.subject.slot}" with "${layer.timing.effect}", which needs a video; fill the slot with { video }.`);
    if (draw.kind === "shader") return this.shaderDrawer(layer, draw, subject, size, waits);
    if (draw.kind === "vector") return this.vectorDrawer(draw);
    if (!subject) return void 0;
    if ("text" in subject) {
      const url2 = textImage(subject.text, { ...subject.font ? { font: subject.font } : {}, ...subject.weight !== void 0 ? { weight: subject.weight } : {} });
      let img2;
      waits.push(loadImage(url2).then((i) => img2 = i));
      return { draw: async () => img2, dispose() {
      } };
    }
    if ("video" in subject) {
      const video = typeof subject.video === "string" ? videoFrom(subject.video) : subject.video;
      const retimed = layer.timing && isVideoElement(video) ? this.retime(layer.key, layer.timing, video, size, waits) : void 0;
      return {
        draw: async (local) => {
          if (retimed) {
            await retimed.at(local);
            return retimed.canvas;
          }
          if (isVideoElement(video)) await this.follow(video, local);
          return video;
        },
        dispose: () => {
          if (typeof subject.video === "string") video.removeAttribute("src");
        }
      };
    }
    const url = "svg" in subject ? svgUrl2(subject.svg) : subject.image;
    let img;
    waits.push(loadImage(url).then((i) => img = i));
    return { draw: async () => img, dispose() {
    } };
  }
  shaderDrawer(layer, draw, subject, size, waits) {
    const key = layer.key;
    const values = { ...draw.values };
    let video;
    let live;
    let retimed;
    if (subject && draw.subjectControl) {
      if ("text" in subject) values[draw.subjectControl] = textImage(subject.text, { ...subject.font ? { font: subject.font } : {}, ...subject.weight !== void 0 ? { weight: subject.weight } : {} });
      else if ("svg" in subject) values[draw.subjectControl] = svgUrl2(subject.svg);
      else if ("image" in subject) values[draw.subjectControl] = subject.image;
      else if (typeof subject.video === "string") live = video = videoFrom(subject.video);
      else if (isLive(subject.video)) {
        live = subject.video;
        if (isVideoElement(live)) video = live;
      }
      if (video && layer.timing) {
        retimed = this.retime(key, layer.timing, video, size, waits);
        live = retimed.canvas;
        video = void 0;
      }
      if (live) values[draw.subjectControl] = "";
    }
    let frames;
    try {
      frames = new ShaderFrames({ source: draw.source, values, width: size[0], height: size[1], alpha: true });
    } catch (e) {
      throw new Error(`Layer "${key}"${draw.effect ? ` ("${draw.effect}")` : ""} cannot be drawn: ${e.message}`, { cause: e });
    }
    if (live && draw.subjectControl) frames.setLiveSource(draw.subjectControl, live);
    waits.push(frames.ready());
    return {
      draw: async (local, ms) => {
        if (video) await this.follow(video, local);
        if (retimed) await retimed.at(local);
        const track = layer.tracks ? keyAt(layer.tracks, ms) : void 0;
        if (track) frames.setValues({ ...values, ...track.values });
        frames.render(local / 1e3, { delta: 1 / this.plan.fps });
        return frames.canvas;
      },
      dispose: () => frames.dispose()
    };
  }
  vectorDrawer(draw) {
    const view = svgView(draw.motion);
    const box2 = document.createElement("div");
    box2.appendChild(view.element);
    this.host.appendChild(box2);
    const loop = svgDuration(draw.motion) + draw.holdMs;
    return {
      draw: async (local, _ms, w, h) => {
        box2.style.width = `${w}px`;
        box2.style.height = `${h}px`;
        view.draw(loop > 0 ? local % loop : local);
        return view.capture({ width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
      },
      dispose: () => box2.remove()
    };
  }
  /** The pixels a layer is drawn at: the output for a screen layer, its box on the board at zoom 1 otherwise. */
  nominalSize(layer) {
    const s = this.width / this.plan.stage.width;
    const box2 = this.layerBox(layer, layer.startMs);
    if (!box2) return [this.width, this.height];
    const cap = (n) => Math.max(16, Math.min(2048, Math.round(n * s)));
    return [cap(box2.width), cap(box2.height)];
  }
  /** The elements at a time, as the plan keys them. */
  elementsAt(ms) {
    const out = [];
    for (const e of this.elements) {
      const key = keyAt(e.keys, ms);
      if (key?.element && !key.element.isDeleted) out.push(key.element);
    }
    return out;
  }
  /** A layer's box on the board (undefined for a screen layer, or elements not drawn yet). */
  layerBox(layer, ms) {
    const place2 = layer.place;
    if ("rect" in place2) return place2.rect;
    if (!("ids" in place2)) return void 0;
    const wanted = new Set(place2.ids);
    const els = this.elementsAt(ms).filter((el3) => wanted.has(el3.id) || wanted.has(el3.id.replace(/_\d+$/, "")));
    if (!els.length) return void 0;
    const x0 = Math.min(...els.map((e) => e.x)) - place2.padding;
    const y0 = Math.min(...els.map((e) => e.y)) - place2.padding;
    const x1 = Math.max(...els.map((e) => e.x + e.width)) + place2.padding;
    const y1 = Math.max(...els.map((e) => e.y + e.height)) + place2.padding;
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  }
  /** The camera at a time. */
  viewAt(ms) {
    return (keyAt(this.plan.camera, ms) ?? this.plan.camera[0])?.view ?? { zoom: 1, scrollX: 0, scrollY: 0 };
  }
  /**
   * Sets `ctx` to draw a board box's local space (0 to its width and
   * height): its corners through the camera, as an affine fit of three of
   * them (exact flat; close in perspective). False when it is behind the camera.
   */
  toBoard(ctx, space, box2) {
    const stage = this.plan.stage;
    const p0 = projectPoint(space.view, stage, [box2.x, box2.y]);
    const p1 = projectPoint(space.view, stage, [box2.x + box2.width, box2.y]);
    const p2 = projectPoint(space.view, stage, [box2.x, box2.y + box2.height]);
    if (!p0 || !p1 || !p2) return false;
    const s = space.scale;
    const w = box2.width || 1;
    const h = box2.height || 1;
    ctx.setTransform((p1[0] - p0[0]) * s / w, (p1[1] - p0[1]) * s / w, (p2[0] - p0[0]) * s / h, (p2[1] - p0[1]) * s / h, p0[0] * s, p0[1] * s);
    return true;
  }
  drawElement(ctx, space, el3) {
    const style = el3;
    const box2 = { x: el3.x, y: el3.y, width: el3.width, height: el3.height };
    ctx.save();
    if (!this.toBoard(ctx, space, box2)) return ctx.restore();
    ctx.globalAlpha *= el3.opacity ?? 1;
    if (style.rotation) {
      ctx.translate(el3.width / 2, el3.height / 2);
      ctx.rotate(style.rotation * Math.PI / 180);
      ctx.translate(-el3.width / 2, -el3.height / 2);
    }
    ctx.fillStyle = style.backgroundColor || "rgba(59, 130, 246, 0.4)";
    ctx.strokeStyle = style.strokeColor || "#3b82f6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (el3.type === "ellipse") ctx.ellipse(el3.width / 2, el3.height / 2, el3.width / 2, el3.height / 2, 0, 0, Math.PI * 2);
    else if (el3.points?.length) el3.points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    else ctx.rect(0, 0, el3.width, el3.height);
    if (!el3.points?.length) ctx.fill();
    ctx.stroke();
    if (el3.text) {
      ctx.fillStyle = "#fff";
      ctx.font = `${el3.fontSize ?? 24}px sans-serif`;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(el3.text, 16, Math.min(el3.height - 8, 16 + (el3.fontSize ?? 24)));
    }
    ctx.restore();
  }
  async drawLayer(ctx, space, layer, ms) {
    const drawer = this.drawers.get(layer.key);
    const opacity = planLayerOpacity(layer, ms);
    if (!drawer || opacity <= 0) return;
    const box2 = this.layerBox(layer, ms);
    if (!("screen" in layer.place) && !box2) return;
    const size = box2 ? this.nominalSize(layer) : [this.width, this.height];
    const pixels = await drawer.draw(ms - layer.startMs, ms, size[0], size[1]);
    if (!pixels) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    if (box2) {
      if (this.toBoard(ctx, space, box2)) ctx.drawImage(pixels, 0, 0, box2.width, box2.height);
    } else {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(pixels, 0, 0, this.width, this.height);
    }
    ctx.restore();
  }
  drawWords(ctx, ms) {
    const shot = this.plan.shots[shotIndexAt(this.plan, ms)];
    if (!shot) return;
    const s = this.width / this.plan.stage.width;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (shot.title) {
      ctx.font = `600 ${Math.round(30 * s)}px system-ui, sans-serif`;
      const w = ctx.measureText(shot.title).width + 64 * s;
      const h = 60 * s;
      const x = this.width / 2 - w / 2;
      const y = 24 * s;
      ctx.fillStyle = "rgba(15, 17, 23, 0.85)";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, h / 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(shot.title, this.width / 2, y + h / 2);
    }
    if (shot.caption) {
      const band = (this.plan.stage.caption ?? 0) * s;
      ctx.font = `${Math.round(28 * s)}px system-ui, sans-serif`;
      const w = Math.min(this.width * 0.9, ctx.measureText(shot.caption).width + 40 * s);
      const h = 52 * s;
      const y = band > 0 ? boardHeight(this.plan.stage) * s + (band - h) / 2 : this.height - h - 64 * s;
      ctx.fillStyle = "rgba(15, 17, 23, 0.88)";
      ctx.beginPath();
      ctx.roundRect(this.width / 2 - w / 2, y, w, h, 8 * s);
      ctx.fill();
      ctx.fillStyle = "#f1f5f9";
      ctx.fillText(shot.caption, this.width / 2, y + h / 2, w - 40 * s);
    }
    ctx.restore();
  }
  /** Draws the scene (without a transition) at `ms` onto `ctx`. */
  async drawScene(ctx, ms) {
    const space = { view: this.viewAt(ms), scale: this.width / this.plan.stage.width };
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.options.background ?? "#000";
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
    const showing = this.plan.layers.filter((l) => ms >= l.startMs && ms < l.endMs);
    for (const layer of showing.filter((l) => l.role === "background")) await this.drawLayer(ctx, space, layer, ms);
    const blur = (space.view.blur ?? 0) * space.scale;
    if (blur >= 0.5) ctx.filter = `blur(${blur.toFixed(1)}px)`;
    for (const el3 of this.elementsAt(ms)) this.drawElement(ctx, space, el3);
    for (const layer of showing.filter((l) => l.role === "subject")) await this.drawLayer(ctx, space, layer, ms);
    ctx.filter = "none";
    for (const layer of showing.filter((l) => l.role === "overlay")) await this.drawLayer(ctx, space, layer, ms);
  }
  /** Draws the frame at `ms` on the scene's timeline. */
  async draw(ms) {
    await this.ready();
    await Promise.all(this.plan.layers.filter((l) => ms >= l.startMs && ms < l.endMs).map((l) => this.retimed.get(l.key)?.at(ms - l.startMs)));
    const t = this.plan.transitions.find((x) => ms >= x.startMs && ms < x.startMs + x.ms);
    const ready = t && this.transitions.get(t.shot);
    if (t && ready) {
      await this.drawTransition(t, ready, ms);
    } else {
      await this.drawScene(this.ctx, ms);
    }
    if (this.options.words !== false) this.drawWords(this.ctx, ms);
  }
  async drawTransition(t, parts, ms) {
    if (!parts.fromDrawn) {
      await this.drawScene(parts.from.getContext("2d"), Math.max(0, t.startMs - 1));
      parts.fromDrawn = true;
    }
    await this.drawScene(parts.to.getContext("2d"), ms);
    const progress = Math.min(1, Math.max(0, (ms - t.startMs) / t.ms));
    parts.frames.setValues({ ...t.draw.values, [t.controls.from]: "", [t.controls.to]: "", [t.controls.progress]: progress, [t.controls.animate]: false });
    parts.frames.render((ms - t.startMs) / 1e3, { delta: 1 / this.plan.fps });
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.drawImage(parts.frames.canvas, 0, 0, this.width, this.height);
    this.ctx.restore();
  }
  /** Lets go of the shaders, pictures and the hidden layout box. */
  dispose() {
    for (const d of this.drawers.values()) d.dispose();
    for (const t of this.transitions.values()) t.frames.dispose();
    this.drawers.clear();
    this.retimed.clear();
    this.transitions.clear();
    this.host.remove();
  }
};
function shotIndexAt(plan, ms) {
  let shot = 0;
  for (const s of plan.shots) if (ms >= s.startMs) shot = s.index;
  return shot;
}

// src/embed/scene.ts
function writtenSubjects(subjects) {
  if (!subjects) return void 0;
  return Object.fromEntries(Object.entries(subjects).filter(([, s]) => !("video" in s) || typeof s.video === "string"));
}
async function planOf(scene, subjects, resolveAsset2) {
  if (scene.version !== void 0 && Array.isArray(scene.layers)) return scene;
  const given = writtenSubjects(subjects);
  return scenePlan(scene, { ...given ? { subjects: given } : {}, ...resolveAsset2 ? { resolveAsset: resolveAsset2 } : {} });
}
async function sceneRecordingPlan(scene, options = {}) {
  const plan = await planOf(scene, options.subjects, options.resolveAsset);
  const fps = options.fps ?? 30;
  if (!(fps > 0)) throw new Error(`fps must be a number above 0 (it was ${String(options.fps)}).`);
  const start = options.start ?? 0;
  if (!(start >= 0)) throw new Error(`start must be 0 or more seconds (it was ${String(options.start)}).`);
  const duration = options.duration ?? Math.max(1e-3, plan.durationMs / 1e3 - start);
  if (!(duration > 0)) throw new Error(`duration must be a number above 0 (it was ${String(options.duration)}).`);
  const shutter = checkShutter(options);
  const output = await negotiateOutput({ ...options, width: options.width ?? plan.stage.width, height: options.height ?? plan.stage.height }, fps, false);
  return { plan, ...output, fps, duration, start, frames: Math.max(1, Math.round(duration * fps)), ...shutter ? { shutter } : {} };
}
async function recordScene(scene, options = {}) {
  const rec = await sceneRecordingPlan(scene, options);
  const compositor = new SceneCompositor(rec.plan, { width: rec.width, height: rec.height, exact: true, ...options.subjects ? { subjects: options.subjects } : {}, ...options.words !== void 0 ? { words: options.words } : {}, ...options.background ? { background: options.background } : {} });
  const source = {
    async frame(time, _i, out) {
      await compositor.draw(time * 1e3);
      out.set(compositor.canvas.getContext("2d").getImageData(0, 0, rec.width, rec.height).data);
    },
    dispose: () => compositor.dispose()
  };
  const background = (parseColor(options.background ?? "#000000") ?? [0, 0, 0]).map((c) => Math.round(c * 255));
  try {
    await compositor.ready();
  } catch (e) {
    compositor.dispose();
    throw e;
  }
  return encodeFrames(rec, source, background, options);
}
async function mountScene(host, scene, options = {}) {
  const { resolveAsset: resolveAsset2, ...rest } = options;
  const plan = await planOf(scene, options.subjects, resolveAsset2);
  const compositor = new SceneCompositor(plan, { ...rest, exact: false });
  compositor.canvas.style.cssText = "display:block;width:100%;height:100%;object-fit:contain;";
  host.appendChild(compositor.canvas);
  await compositor.ready();
  let time = 0;
  let playing = false;
  let from = 0;
  let frame = 0;
  let drawing = false;
  const tick = async () => {
    frame = 0;
    if (!playing || drawing) return;
    drawing = true;
    time = performance.now() - from;
    if (time >= plan.durationMs) {
      if (options.loop) {
        from = performance.now();
        time = 0;
      } else {
        time = Math.max(0, plan.durationMs - 1);
        playing = false;
      }
    }
    await compositor.draw(time);
    drawing = false;
    mounted.onFrame?.(time);
    if (playing) frame = requestAnimationFrame(tick);
  };
  const mounted = {
    compositor,
    plan,
    get time() {
      return time;
    },
    get playing() {
      return playing;
    },
    play() {
      if (playing) return;
      if (time >= plan.durationMs - 1) time = 0;
      playing = true;
      from = performance.now() - time;
      frame = requestAnimationFrame(tick);
    },
    pause() {
      playing = false;
      if (frame) cancelAnimationFrame(frame);
    },
    async seek(ms) {
      time = Math.min(Math.max(0, ms), Math.max(0, plan.durationMs - 1));
      from = performance.now() - time;
      if (!playing) {
        await compositor.draw(time);
        mounted.onFrame?.(time);
      }
    },
    dispose() {
      mounted.pause();
      compositor.dispose();
      compositor.canvas.remove();
    }
  };
  await compositor.draw(0);
  if (options.autoplay !== false) mounted.play();
  return mounted;
}

// src/embed/index.ts
var KINDS = { mountTiming, previewTextTreatment };
function lookUp(effect) {
  const def = typeof effect === "string" ? getEffect(effect) : effect;
  if (!def) throw new Error(`There is no effect "${String(effect)}" in the catalog; findEffects() lists them.`);
  return def;
}
function mountEffect(host, effect, options = {}) {
  return mountDefinition(host, lookUp(effect), options, KINDS);
}
function playMoment(anchor, effect, options = {}) {
  return playMomentWith(anchor, lookUp(effect), options);
}

export {
  subjectValues,
  resolveSubject,
  PREVIEW_FOOTAGE_MS,
  previewFootage,
  videoFootage,
  rangeRects,
  caretAt,
  drawTextTreatmentPlans,
  treatmentOf,
  mountTextTreatment,
  TREATMENT_PREVIEW_SCRIPT,
  previewTextTreatment,
  momentLength,
  recordingPlan,
  recordEffect,
  SceneCompositor,
  shotIndexAt,
  sceneRecordingPlan,
  recordScene,
  mountScene,
  mountEffect,
  playMoment
};
//# sourceMappingURL=chunk-UYOOPOZG.js.map