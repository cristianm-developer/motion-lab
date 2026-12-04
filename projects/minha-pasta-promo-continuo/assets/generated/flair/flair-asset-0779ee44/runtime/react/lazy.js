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

// src/react/core.tsx
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef
} from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var CAP_HEIGHT = "0.72em";
function prefersReducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function hostStyle(svg, inline, contain, style) {
  const box = svgViewBox(svg);
  const aspectRatio = box ? `${box[2]} / ${box[3]}` : void 0;
  const spill = inline && contain ? svgInlineLayout(svg)?.overhang : void 0;
  const base = inline ? {
    display: "inline-block",
    height: typeof inline === "string" ? inline : CAP_HEIGHT,
    aspectRatio,
    ...spill && { margin: `${spill.top}em ${spill.right}em ${spill.bottom}em ${spill.left}em` }
  } : { display: "block", aspectRatio };
  return { position: "relative", ...base, ...style };
}
var LAYER = { position: "absolute", inset: 0, display: "block" };
function SvgPlayerView(props) {
  const {
    motion,
    loop,
    autoplay,
    speed,
    hold,
    duration,
    steps,
    trigger,
    pauseWhenHidden,
    playOnEnter,
    hideWhenPaused,
    clock,
    onPick,
    onPlayer,
    poster,
    reducedMotion = "user",
    inline,
    contain,
    style,
    ...rest
  } = props;
  const still = useRef(null);
  const mount = useRef(null);
  const player = useRef(void 0);
  const callbacks = useRef({ onPick, onPlayer });
  callbacks.current = { onPick, onPlayer };
  const at = poster ?? (trigger === "hover" || trigger === "press" || trigger === "scroll" ? "first" : "last");
  const markup = useMemo(() => svgFrameMarkup(motion, { at, steps }) ?? "", [motion, at, steps]);
  const stepsKey = steps?.join(",");
  const enter = playOnEnter ?? (loop === false && !trigger);
  useIsomorphicLayoutEffect(() => {
    const host = mount.current;
    if (!host) return;
    if (reducedMotion === "always" || reducedMotion === "user" && prefersReducedMotion()) return;
    const p = new SvgPlayer(host, motion, {
      loop,
      autoplay,
      speed,
      hold,
      duration,
      steps,
      trigger,
      pauseWhenHidden,
      playOnEnter: enter,
      hideWhenPaused,
      clock,
      onPick: (id) => callbacks.current.onPick?.(id)
    });
    player.current = p;
    if (still.current) still.current.style.display = "none";
    callbacks.current.onPlayer?.(p);
    return () => {
      p.dispose();
      player.current = void 0;
      if (still.current) still.current.style.display = "block";
      callbacks.current.onPlayer?.(void 0);
    };
  }, [motion, loop, autoplay, hold, duration, stepsKey, trigger, pauseWhenHidden, enter, hideWhenPaused, clock, reducedMotion]);
  useEffect(() => {
    player.current?.setSpeed(speed ?? 1);
  }, [speed]);
  return /* @__PURE__ */ jsxs("span", { ...rest, style: hostStyle(motion.svg, inline, contain, style), children: [
    /* @__PURE__ */ jsx("span", { ref: still, "aria-hidden": "true", style: LAYER, dangerouslySetInnerHTML: { __html: markup } }),
    /* @__PURE__ */ jsx("span", { ref: mount, style: LAYER })
  ] });
}
function createVectorEffect(lookUp, refusal) {
  return function VectorEffect2(props) {
    const { id, values, preset, elementId, ...rest } = props;
    const effect = typeof id === "string" ? lookUp(id) : id;
    if (!effect || effect.kind !== "vector")
      throw new Error(`"${typeof id === "string" ? id : effect?.id}" is not a vector effect${typeof id === "string" && !effect ? refusal : ""}; pick one from findEffects({ kind: "vector" })`);
    const valuesKey = JSON.stringify(values ?? {});
    const motion = useMemo(
      () => renderVectorEffect(effect, effectDefaults(effect, { preset, values })),
      // Values by content, so an inline object literal does not restart it.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [effect, preset, valuesKey]
    );
    return /* @__PURE__ */ jsx(
      SvgPlayerView,
      {
        id: elementId,
        motion,
        hold: effect.hold,
        trigger: effect.trigger,
        inline: values?.inline === true,
        ...rest
      }
    );
  };
}
function createFlairEffect(mount) {
  return function FlairEffect2(props) {
    const { effect, subject, preset, values, autoplay, pauseWhenHidden, data, state, onEvent, label, reducedMotion, onError, itemDuration, overlap, shuffle, onItem, style, ...rest } = props;
    const host = useRef(null);
    const mounted = useRef(void 0);
    const valuesKey = JSON.stringify(values ?? {});
    const dataKey = JSON.stringify(data ?? {});
    const stateKey = JSON.stringify(state ?? {});
    const controlled = state !== void 0;
    const applied = useRef({ valuesKey: "", dataKey: "", stateKey: "" });
    const latest = useRef({ subject, values, valuesKey, data, dataKey, state, stateKey, onEvent, onError, onItem, controlled });
    latest.current = { subject, values, valuesKey, data, dataKey, state, stateKey, onEvent, onError, onItem, controlled };
    const sync = () => {
      const m = mounted.current;
      const now = latest.current;
      if (!m) return;
      if (now.dataKey !== applied.current.dataKey) {
        m.setData?.(now.data ?? {});
        applied.current.dataKey = now.dataKey;
      }
      if (now.controlled && now.stateKey !== applied.current.stateKey) {
        m.setState?.(now.state ?? {});
        applied.current.stateKey = now.stateKey;
      }
      if (now.subject && now.subject !== applied.current.subject) {
        m.setSubject(now.subject);
        applied.current.subject = now.subject;
      }
      if (now.values && now.valuesKey !== applied.current.valuesKey) {
        m.setValues(now.values);
        applied.current.valuesKey = now.valuesKey;
      }
    };
    useEffect(() => {
      const now = latest.current;
      let gone = false;
      let running;
      const take = (m) => {
        if (gone) return m.dispose();
        running = m;
        m.element.style.display = "block";
        m.element.style.width = "100%";
        m.element.style.height = "100%";
        mounted.current = m;
        applied.current = { subject: now.subject, valuesKey: now.valuesKey, dataKey: now.dataKey, stateKey: now.stateKey };
        sync();
      };
      const fail = (error) => {
        if (gone) return;
        if (latest.current.onError) latest.current.onError(error instanceof Error ? error : new Error(String(error)));
        else console.error(error);
      };
      try {
        const m = mount(host.current, effect, {
          ...now.subject ? { subject: now.subject } : {},
          ...preset ? { preset } : {},
          ...now.values ? { values: now.values } : {},
          ...now.data ? { data: now.data } : {},
          ...controlled && now.state ? { state: now.state } : {},
          ...label !== void 0 ? { label } : {},
          ...reducedMotion ? { reducedMotion } : {},
          onEvent: (name, detail) => latest.current.onEvent?.(name, detail),
          onItem: (index) => latest.current.onItem?.(index),
          ...itemDuration !== void 0 ? { itemDuration } : {},
          ...overlap !== void 0 ? { overlap } : {},
          ...shuffle !== void 0 ? { shuffle } : {},
          autoplay: autoplay ?? true,
          pauseWhenHidden: pauseWhenHidden ?? true
        });
        if (m instanceof Promise) m.then(take, fail);
        else take(m);
      } catch (error) {
        if (!latest.current.onError) throw error;
        fail(error);
      }
      return () => {
        gone = true;
        running?.dispose();
        mounted.current = void 0;
      };
    }, [effect, preset, autoplay, pauseWhenHidden, controlled, label, reducedMotion, itemDuration, overlap, shuffle]);
    useEffect(sync, [dataKey, stateKey, controlled, subject, valuesKey]);
    return /* @__PURE__ */ jsx("div", { ref: host, style: { position: "relative", ...style }, ...rest });
  };
}
function createUseFlairMoment(play) {
  return function useFlairMoment2() {
    const controllers = useRef(/* @__PURE__ */ new Set());
    useEffect(() => {
      const live = controllers.current;
      return () => {
        for (const c of live) c.abort();
        live.clear();
      };
    }, []);
    return useCallback((target, effect, options = {}) => {
      const anchor = target === "viewport" ? target : "current" in target ? target.current : target;
      if (!anchor) return Promise.resolve(false);
      const controller = new AbortController();
      controllers.current.add(controller);
      options.signal?.addEventListener("abort", () => controller.abort(), { once: true });
      if (options.signal?.aborted) controller.abort();
      return play(anchor, effect, { ...options, signal: controller.signal }).finally(() => controllers.current.delete(controller));
    }, []);
  };
}

// src/react/lazy.tsx
var VectorEffect = createVectorEffect(getLoadedEffect, " that has been loaded (await loadEffect(id) first)");
var FlairEffect = createFlairEffect(mountEffect);
var useFlairMoment = createUseFlairMoment(playMoment);
export {
  FlairEffect,
  SvgPlayerView,
  VectorEffect,
  getLoadedEffect,
  loadEffect,
  loadEffects,
  useFlairMoment
};
//# sourceMappingURL=lazy.js.map