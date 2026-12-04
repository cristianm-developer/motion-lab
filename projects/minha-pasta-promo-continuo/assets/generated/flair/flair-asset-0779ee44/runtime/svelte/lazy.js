import {
  svgFrameMarkup,
  svgInlineLayout,
  svgViewBox
} from "../chunk-V6Q7PK5B.js";
import {
  mountEffect,
  playMoment
} from "../chunk-H3QI2XYQ.js";
import {
  effectDefaults
} from "../chunk-XSFVJR3T.js";
import {
  SvgPlayer
} from "../chunk-G3RBAWRF.js";
import "../chunk-N655O43C.js";
import "../chunk-3YXC54DP.js";
import "../chunk-EZREE25N.js";
import "../chunk-MLMEMUYU.js";
import "../chunk-K7ZUCJ7V.js";
import {
  getLoadedEffect,
  loadEffect,
  loadEffects
} from "../chunk-TJPJVTLC.js";
import "../chunk-27K5MRB7.js";
import "../chunk-REDFXXOO.js";
import {
  renderVectorEffect
} from "../chunk-G2HJ4IKN.js";
import "../chunk-ZIHP7NDO.js";
import "../chunk-KSOQVLHT.js";
import "../chunk-L6W37QMS.js";

// src/svelte/core.ts
var CAP_HEIGHT = "0.72em";
var STILL_ATTR = "data-flair-still";
var LAYER = "position:absolute;inset:0;display:block";
function resolve(lookUp, params, cache) {
  if (params.motion) return { motion: params.motion, hold: params.hold, trigger: params.trigger, inline: params.inline, contain: params.contain };
  const { id, values, preset } = params;
  const effect = typeof id === "string" ? lookUp(id) : id;
  if (!effect || effect.kind !== "vector")
    throw new Error(
      `"${typeof id === "string" ? id : effect?.id ?? id}" is not a vector effect; pick one from findEffects({ kind: "vector" }), or pass a motion`
    );
  const key = JSON.stringify([preset ?? null, values ?? {}]);
  let motion;
  if (cache?.current && cache.current.effect === effect && cache.current.key === key) motion = cache.current.motion;
  else {
    motion = renderVectorEffect(effect, effectDefaults(effect, { preset, values }));
    if (cache) cache.current = { key, effect, motion };
  }
  return {
    motion,
    hold: params.hold ?? effect.hold,
    trigger: params.trigger ?? effect.trigger,
    inline: params.inline ?? values?.inline === true,
    contain: params.contain
  };
}
function hostStyle(svg, inline, contain) {
  const box = svgViewBox(svg);
  const style = [
    ["position", "relative"],
    ["display", inline ? "inline-block" : "block"]
  ];
  if (inline) style.push(["height", typeof inline === "string" ? inline : CAP_HEIGHT]);
  if (box) style.push(["aspect-ratio", `${box[2]} / ${box[3]}`]);
  const spill = inline && contain ? svgInlineLayout(svg)?.overhang : void 0;
  if (spill) style.push(["margin", `${spill.top}em ${spill.right}em ${spill.bottom}em ${spill.left}em`]);
  return style;
}
var enters = (r, p) => p.playOnEnter ?? (p.loop === false && !r.trigger);
function stillMarkup(r, params) {
  const at = params.poster ?? (r.trigger === "hover" || r.trigger === "press" || r.trigger === "scroll" ? "first" : "last");
  return svgFrameMarkup(r.motion, { at, steps: params.steps }) ?? "";
}
function vectorEffectStillWith(lookUp, params) {
  const r = resolve(lookUp, params);
  return {
    markup: `<span ${STILL_ATTR} aria-hidden="true" style="${LAYER}">${stillMarkup(r, params)}</span>`,
    style: hostStyle(r.motion.svg, r.inline, r.contain).map(([k, v]) => `${k}: ${v}`).join("; ")
  };
}
function prefersReducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function playerKey(r, p) {
  return [
    r.motion,
    p.loop,
    p.autoplay,
    r.hold,
    p.duration,
    p.steps?.join(","),
    r.trigger,
    p.pauseWhenHidden,
    enters(r, p),
    p.hideWhenPaused,
    p.clock,
    p.reducedMotion ?? "user"
  ];
}
function vectorEffectWith(lookUp, node, initial) {
  const cache = {};
  const doc = node.ownerDocument;
  const mount = doc.createElement("span");
  mount.style.cssText = LAYER;
  node.appendChild(mount);
  let params = initial;
  let resolved = resolve(lookUp, params, cache);
  let player;
  let key = [];
  let ownStill;
  const sized = /* @__PURE__ */ new Set();
  const stills = () => node.querySelectorAll(`:scope > [${STILL_ATTR}]`);
  const showStills = (show) => {
    for (const s of stills()) s.style.display = show ? "block" : "none";
  };
  const reattach = () => {
    if (mount.parentNode !== node) node.appendChild(mount);
    if (player) showStills(false);
  };
  const observer = typeof MutationObserver === "function" ? new MutationObserver(reattach) : void 0;
  observer?.observe(node, { childList: true });
  const size = () => {
    const style = hostStyle(resolved.motion.svg, resolved.inline, resolved.contain);
    for (const [prop, value] of style) {
      if (!sized.has(prop) && node.style.getPropertyValue(prop)) continue;
      node.style.setProperty(prop, value);
      sized.add(prop);
    }
    for (const prop of sized)
      if (!style.some(([p]) => p === prop)) {
        node.style.removeProperty(prop);
        sized.delete(prop);
      }
  };
  if (stills().length === 0) {
    ownStill = doc.createElement("span");
    ownStill.setAttribute(STILL_ATTR, "");
    ownStill.setAttribute("aria-hidden", "true");
    ownStill.style.cssText = LAYER;
    node.insertBefore(ownStill, mount);
    size();
  }
  const stop = () => {
    if (!player) return;
    player.dispose();
    player = void 0;
    showStills(true);
    params.onPlayer?.(void 0);
  };
  const start = () => {
    const reduced = params.reducedMotion ?? "user";
    if (reduced === "always" || reduced === "user" && prefersReducedMotion()) return;
    player = new SvgPlayer(mount, resolved.motion, {
      loop: params.loop,
      autoplay: params.autoplay,
      speed: params.speed,
      hold: resolved.hold,
      duration: params.duration,
      steps: params.steps,
      trigger: resolved.trigger,
      pauseWhenHidden: params.pauseWhenHidden,
      playOnEnter: enters(resolved, params),
      hideWhenPaused: params.hideWhenPaused,
      clock: params.clock,
      // The latest params' callback, without remaking the player.
      onPick: (id) => params.onPick?.(id)
    });
    showStills(false);
    params.onPlayer?.(player);
  };
  const apply = () => {
    reattach();
    if (ownStill) {
      ownStill.innerHTML = stillMarkup(resolved, params);
      size();
    }
    const next = playerKey(resolved, params);
    if (player && next.every((v, i) => v === key[i])) {
      player.setSpeed(params.speed ?? 1);
      return;
    }
    key = next;
    stop();
    start();
  };
  apply();
  return {
    update(next) {
      params = next;
      resolved = resolve(lookUp, params, cache);
      apply();
    },
    destroy() {
      observer?.disconnect();
      stop();
      mount.remove();
      ownStill?.remove();
      for (const prop of sized) node.style.removeProperty(prop);
    }
  };
}
function flairEffectWith(mount, node, initial) {
  let params = initial;
  const win = node.ownerDocument?.defaultView ?? (typeof window !== "undefined" ? window : null);
  const computedPos = win && typeof win.getComputedStyle === "function" ? win.getComputedStyle(node).position : "";
  const setPosition = !node.style.position && (!computedPos || computedPos === "static");
  if (setPosition) node.style.position = "relative";
  let mounted;
  let generation = 0;
  let applied = params;
  const sync = () => {
    if (!mounted) return;
    const next = params;
    if (next.subject && next.subject !== applied.subject) mounted.setSubject(next.subject);
    if (next.values && JSON.stringify(next.values) !== JSON.stringify(applied.values ?? {})) mounted.setValues(next.values);
    if (next.data && JSON.stringify(next.data) !== JSON.stringify(applied.data ?? {})) mounted.setData?.(next.data);
    if (next.state && JSON.stringify(next.state) !== JSON.stringify(applied.state ?? {})) mounted.setState?.(next.state);
    applied = next;
  };
  const start = () => {
    const mine = ++generation;
    const take = (m2) => {
      if (mine !== generation) return m2.dispose();
      m2.element.style.display = "block";
      m2.element.style.width = "100%";
      m2.element.style.height = "100%";
      mounted = m2;
      sync();
    };
    const fail = (error) => {
      if (mine !== generation) return;
      if (params.onError) params.onError(error instanceof Error ? error : new Error(String(error)));
      else console.error(error);
    };
    applied = params;
    const m = mount(node, params.effect, {
      ...params.subject ? { subject: params.subject } : {},
      ...params.preset ? { preset: params.preset } : {},
      ...params.values ? { values: params.values } : {},
      autoplay: params.autoplay ?? true,
      pauseWhenHidden: params.pauseWhenHidden ?? true,
      ...params.loop !== void 0 ? { loop: params.loop } : {},
      ...params.playOnEnter !== void 0 ? { playOnEnter: params.playOnEnter } : {},
      ...params.duration !== void 0 ? { duration: params.duration } : {},
      ...params.data ? { data: params.data } : {},
      ...params.state ? { state: params.state } : {},
      ...params.label !== void 0 ? { label: params.label } : {},
      ...params.reducedMotion ? { reducedMotion: params.reducedMotion } : {},
      onEvent: (name, detail) => params.onEvent?.(name, detail),
      onItem: (index) => params.onItem?.(index),
      ...params.itemDuration !== void 0 ? { itemDuration: params.itemDuration } : {},
      ...params.overlap !== void 0 ? { overlap: params.overlap } : {},
      ...params.shuffle !== void 0 ? { shuffle: params.shuffle } : {}
    });
    if (m instanceof Promise) m.then(take, fail);
    else take(m);
  };
  start();
  return {
    update(next) {
      const restart = next.effect !== params.effect || next.preset !== params.preset || next.autoplay !== params.autoplay || next.pauseWhenHidden !== params.pauseWhenHidden || next.loop !== params.loop || next.playOnEnter !== params.playOnEnter || next.duration !== params.duration || next.state === void 0 !== (params.state === void 0) || next.label !== params.label || next.reducedMotion !== params.reducedMotion || next.itemDuration !== params.itemDuration || next.overlap !== params.overlap || next.shuffle !== params.shuffle;
      params = next;
      if (restart) {
        mounted?.dispose();
        mounted = void 0;
        start();
        return;
      }
      sync();
    },
    destroy() {
      generation++;
      if (setPosition) node.style.position = "";
      mounted?.dispose();
      mounted = void 0;
    }
  };
}
function flairMomentWith(play, node, initial) {
  let params = initial;
  const running = /* @__PURE__ */ new Set();
  const fire = () => {
    const { effect, key: _key, onMount: _onMount, onDone, onError, ...options } = params;
    const controller = new AbortController();
    running.add(controller);
    play(node, effect, { ...options, signal: controller.signal }).then(
      (played) => {
        running.delete(controller);
        onDone?.(played);
      },
      (error) => {
        running.delete(controller);
        if (onError) onError(error instanceof Error ? error : new Error(String(error)));
        else console.error(error);
      }
    );
  };
  if (!("key" in params) || params.onMount) fire();
  return {
    update(next) {
      const changed = "key" in next && next.key !== params.key;
      params = next;
      if (changed) fire();
    },
    destroy() {
      for (const c of running) c.abort();
      running.clear();
    }
  };
}

// src/svelte/lazy.ts
var loadedOnly = (id) => {
  const effect = getLoadedEffect(id);
  if (!effect) throw new Error(`"${id}" has not been loaded; await loadEffect("${id}") first, or pass the effect itself.`);
  return effect;
};
function vectorEffectStill(params) {
  return vectorEffectStillWith(loadedOnly, params);
}
function vectorEffect(node, initial) {
  return vectorEffectWith(loadedOnly, node, initial);
}
function flairEffect(node, initial) {
  return flairEffectWith(mountEffect, node, initial);
}
function flairMoment(node, initial) {
  return flairMomentWith(playMoment, node, initial);
}
export {
  flairEffect,
  flairMoment,
  getLoadedEffect,
  loadEffect,
  loadEffects,
  vectorEffect,
  vectorEffectStill
};
//# sourceMappingURL=lazy.js.map