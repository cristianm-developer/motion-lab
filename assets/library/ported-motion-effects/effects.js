/*
 * Local seekable GSAP adaptations inspired by:
 * - rujilabs/motion-patterns (MIT), Copyright (c) 2026 motion-patterns contributors
 * - jaydickinson/free-gsap-effects (MIT), Copyright (c) 2026 GSAP Vault
 * See THIRD_PARTY_NOTICES.md; no upstream JavaScript is copied into this file.
 */
(function (global) {
  'use strict';

  const readNumber = (element, key, fallback) => {
    const value = Number(element.dataset[key]);
    return Number.isFinite(value) ? value : fallback;
  };

  function mountMotionEffects(timeline, root = document) {
    if (!timeline || typeof timeline.set !== 'function' || typeof timeline.to !== 'function') {
      throw new TypeError('mountMotionEffects requiere el timeline GSAP pausado de la composición.');
    }
    const clips = [...root.querySelectorAll('.clip[data-motion-effect]')];
    for (const clip of clips) {
      const start = Number(clip.dataset.start);
      const clipDuration = Number(clip.dataset.duration);
      const duration = readNumber(clip, 'effectDuration', clipDuration);
      if (!Number.isFinite(start) || !Number.isFinite(clipDuration) || clipDuration <= 0 || duration <= 0 || duration > clipDuration) {
        throw new Error(`Clip de efecto inválido (${clip.dataset.motionEffect}): requiere data-start, data-duration positivo y data-effect-duration no mayor al clip.`);
      }
      const id = clip.dataset.motionEffect;
      if (id === 'light-sweep') addLightSweep(timeline, clip, start, duration);
      else if (id === 'lens-flare-row') addLensFlare(timeline, clip, start, duration);
      else if (id === 'image-clip-reveal') addImageReveal(timeline, clip, start, duration);
      else if (id === 'spotlight-entrance') addSpotlightEntrance(timeline, clip, start, duration);
      else throw new Error(`Efecto desconocido: ${id}`);
    }
    return clips.length;
  }

  function addLightSweep(tl, clip, start, duration) {
    const band = clip.querySelector('[data-fx-sheen-band]');
    if (!band) throw new Error('light-sweep requiere [data-fx-sheen-band].');
    const travel = {xPercent: -170, opacity: 0};
    tl.set(band, travel, start);
    tl.to(band, {xPercent: 170, duration, ease: 'sine.inOut'}, start);
    tl.to(band, {opacity: 0.82, duration: duration * 0.18, ease: 'sine.out'}, start + duration * 0.27);
    tl.to(band, {opacity: 0, duration: duration * 0.18, ease: 'sine.in'}, start + duration * 0.7);
  }

  function addLensFlare(tl, clip, start, duration) {
    const discs = [...clip.querySelectorAll('[data-fx-flare-disc]')];
    const {width, height} = clip.getBoundingClientRect();
    if (!discs.length || width <= 0 || height <= 0) throw new Error('lens-flare-row requiere discos y un clip con dimensiones.');
    const center = {x: width / 2, y: height / 2};
    const lights = [{x: width * 0.14, y: height * 0.34}, {x: width * 0.52, y: height * 0.14}, {x: width * 0.88, y: height * 0.32}];
    const positionFor = (k, light) => ({x: center.x + (light.x - center.x) * k, y: center.y + (light.y - center.y) * k});
    for (const disc of discs) {
      const k = readNumber(disc, 'fxFlareK', disc.dataset.fxFlareDisc === 'source' ? 1 : -0.45);
      const peak = readNumber(disc, 'fxFlareOpacity', disc.dataset.fxFlareDisc === 'source' ? 0.95 : 0.36);
      const from = positionFor(k, lights[0]);
      const middle = positionFor(k, lights[1]);
      const to = positionFor(k, lights[2]);
      tl.set(disc, {...from, opacity: 0}, start);
      tl.to(disc, {...middle, opacity: peak, duration: duration / 2, ease: 'sine.inOut'}, start);
      tl.to(disc, {...to, opacity: 0, duration: duration / 2, ease: 'sine.inOut'}, start + duration / 2);
    }
  }

  function addImageReveal(tl, clip, start, duration) {
    const image = clip.querySelector('[data-fx-reveal-image]');
    if (!image) throw new Error('image-clip-reveal requiere [data-fx-reveal-image].');
    const direction = clip.dataset.revealDirection || 'right';
    const closed = {
      right: 'polygon(0 0, 0 0, 0 100%, 0 100%)',
      left: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)',
      up: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)',
      down: 'polygon(0 0, 100% 0, 100% 0, 0 0)',
    }[direction];
    if (!closed) throw new Error(`Dirección de reveal no válida: ${direction}`);
    tl.set(image, {clipPath: closed, scale: 1.12}, start);
    tl.to(image, {clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', scale: 1, duration: duration * 0.82, ease: 'power3.inOut'}, start);
    const caption = [...clip.querySelectorAll('[data-fx-reveal-copy]')];
    if (caption.length) {
      tl.set(caption, {yPercent: 110, opacity: 0}, start + duration * 0.38);
      tl.to(caption, {yPercent: 0, opacity: 1, duration: duration * 0.34, stagger: 0.07, ease: 'power3.out'}, start + duration * 0.4);
    }
  }

  function addSpotlightEntrance(tl, clip, start, duration) {
    const beams = [...clip.querySelectorAll('[data-fx-spotlight-beam]')];
    if (!beams.length) throw new Error('spotlight-entrance requiere [data-fx-spotlight-beam].');
    const end = Math.max(0.01, duration * 0.38);
    beams.forEach((beam, index) => {
      const sign = index % 2 === 0 ? -1 : 1;
      tl.set(beam, {xPercent: sign * 105, rotation: sign * 28, opacity: 0}, start);
      tl.to(beam, {xPercent: sign * 10, rotation: sign * 5, opacity: 0.5, duration: end, ease: 'power2.out'}, start);
      tl.to(beam, {xPercent: 0, rotation: sign * 1.5, opacity: 0.32, duration: duration - end, ease: 'sine.inOut'}, start + end);
    });
  }

  global.mountMotionEffects = mountMotionEffects;
})(window);
