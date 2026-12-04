import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const scene = JSON.parse(readFileSync('assets/generated/excalimate/route-flight-scene.json', 'utf8'));
const camera = JSON.parse(readFileSync('assets/generated/excalimate/route-flight-camera-keyframes.json', 'utf8'));
const popPreset = JSON.parse(readFileSync('assets/generated/excalimate/route-flight-pop-preset.json', 'utf8'));

const escapeAttribute = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const number = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const cleanId = (value) => `excmc-${String(value).replace(/[^a-zA-Z0-9_-]/g, '-')}`;
const isTransparent = (value) => !value || value === 'transparent' || value === 'none';

function styleAttributes(element, drawIds) {
  const fill = isTransparent(element.backgroundColor) ? 'none' : element.backgroundColor;
  const stroke = isTransparent(element.strokeColor) ? 'none' : element.strokeColor;
  const attributes = [
    `fill="${escapeAttribute(fill)}"`,
    `stroke="${escapeAttribute(stroke)}"`,
    `stroke-width="${number(element.strokeWidth, 1)}"`,
    `stroke-linecap="round"`,
    `stroke-linejoin="round"`,
    `opacity="${number(element.opacity, 1)}"`,
  ];
  if (drawIds.has(element.id)) attributes.push('pathLength="1" stroke-dasharray="1" stroke-dashoffset="0.53"');
  return attributes.join(' ');
}

function pointsFor(element) {
  const x = number(element.x);
  const y = number(element.y);
  if (Array.isArray(element.points) && element.points.length > 1) {
    return element.points.map((point) => `${x + number(point[0])},${y + number(point[1])}`).join(' ');
  }
  return `${x},${y} ${x + number(element.width)},${y + number(element.height)}`;
}

const drawIds = new Set(scene.keyframes.filter((frame) => frame.property === 'drawProgress').map((frame) => frame.targetId));

function elementMarkup(element) {
  const id = cleanId(element.id);
  const x = number(element.x);
  const y = number(element.y);
  const width = number(element.width);
  const height = number(element.height);
  const common = styleAttributes(element, drawIds);
  let shape;

  switch (element.type) {
    case 'rectangle':
      shape = `<rect x="${x}" y="${y}" width="${width}" height="${height}" ${common} />`;
      break;
    case 'ellipse':
      shape = `<ellipse cx="${x + width / 2}" cy="${y + height / 2}" rx="${width / 2}" ry="${height / 2}" ${common} />`;
      break;
    case 'diamond':
      shape = `<polygon points="${x + width / 2},${y} ${x + width},${y + height / 2} ${x + width / 2},${y + height} ${x},${y + height / 2}" ${common} />`;
      break;
    case 'line':
    case 'arrow':
    case 'freedraw':
      shape = `<polyline class="${drawIds.has(element.id) ? 'draw-path' : ''}" points="${pointsFor(element)}" fill="none" stroke="${escapeAttribute(isTransparent(element.strokeColor) ? '#FFF2D5' : element.strokeColor)}" stroke-width="${number(element.strokeWidth, 1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${number(element.opacity, 1)}"${drawIds.has(element.id) ? ' pathLength="1" stroke-dasharray="1" stroke-dashoffset="0.53"' : ''} />`;
      break;
    case 'text': {
      const anchor = element.textAlign === 'center' ? 'middle' : element.textAlign === 'right' ? 'end' : 'start';
      const baseline = element.verticalAlign === 'middle' ? 'central' : element.verticalAlign === 'bottom' ? 'text-after-edge' : 'text-before-edge';
      const fillText = escapeAttribute(isTransparent(element.strokeColor) ? (isTransparent(element.backgroundColor) ? '#FFF2D5' : element.backgroundColor) : element.strokeColor);
      shape = `<text x="${x}" y="${y}" fill="${fillText}" font-family="Inter, Arial, sans-serif" font-size="${number(element.fontSize, 32)}" text-anchor="${anchor}" dominant-baseline="${baseline}">${escapeAttribute(element.text)}</text>`;
      break;
    }
    case 'image':
      shape = '';
      break;
    default:
      shape = '';
  }

  const rotation = number(element.angle);
  const rotationDegrees = rotation === 0 ? 0 : (rotation * 180) / Math.PI;
  return `<g id="${id}" data-source-id="${escapeAttribute(element.id)}" data-base-rotation="${rotationDegrees}">${shape}</g>`;
}

const shapes = scene.elements.map(elementMarkup).join('\n');
const sceneKeyframes = JSON.stringify(scene.keyframes);
const cameraKeyframes = JSON.stringify(camera.keyframes ?? []);
const popAction = JSON.stringify(popPreset.preset ?? {});
const durationSeconds = number(scene.duration, 2400) / 1000;
const compositionDurationSeconds = durationSeconds + 4 / 30;

const html = `<template>
  <style>
    #root { position: absolute; inset: 0; overflow: hidden; background: #0B1734; }
    #excmc-stage { position: absolute; inset: 0; width: 100%; height: 100%; display: block; background: #0B1734; }
    #excmc-world > g { transform-box: fill-box; transform-origin: center center; }
    #excmc-hero-bird { transform-box: fill-box; transform-origin: center center; }
    #excmc-bird-back-wing, #excmc-bird-wing-fold, #excmc-bird-lower-wing, #excmc-bird-tail,
    #excmc-bird-body, #excmc-bird-neck-fold, #excmc-bird-beak, #excmc-bird-eye,
    #excmc-bird-fold-1, #excmc-bird-fold-2, #excmc-bird-glint { opacity: 0.18; }
  </style>
  <div id="root" data-composition-id="excalimate-route" data-width="1920" data-height="1080" data-duration="${compositionDurationSeconds}">
    <svg id="excmc-stage" class="clip" data-start="0" data-duration="${compositionDurationSeconds}" data-track-index="0" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Pájaro de papel siguiendo una ruta de tres nodos">
      <g id="excmc-world" data-layout-allow-overflow>${shapes}</g>
      <path id="excmc-hero-trail" d="M 1320 438 C 1450 414 1532 360 1690 352" fill="none" stroke="#FFD978" stroke-width="5" stroke-linecap="round" opacity="0.9" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" />
      <g id="excmc-hero-bird" data-layout-allow-overflow>
        <path d="M -72 3 L -14 -29 L 27 -21 L 56 -10 L 20 3 L 70 18 L 3 17 L -39 40 L -24 11 Z" fill="#FFF2D5" stroke="#FFF2D5" stroke-width="2" stroke-linejoin="round" />
        <path d="M -39 7 L -11 -25 L 15 -12 L -4 8 Z" fill="#43C3C8" />
        <path d="M -64 4 L -91 0 L -71 24 L -43 14 Z" fill="#E5533D" />
        <path d="M 48 -11 L 82 -18 L 57 2 Z" fill="#FFD978" />
        <circle cx="27" cy="-10" r="3.2" fill="#0B1734" />
      </g>
    </svg>
  </div>
  <script>
    (() => {
      window.__timelines = window.__timelines || {};
      const timeline = gsap.timeline({paused: true});
      const sceneKeyframes = ${sceneKeyframes};
      const cameraKeyframes = ${cameraKeyframes};
      const popAction = ${popAction};
      const easeMap = {
        linear: 'none',
        easeIn: 'power1.in',
        easeOut: 'power1.out',
        easeInOut: 'power1.inOut',
        easeInQuad: 'power1.in',
        easeOutQuad: 'power1.out',
        easeInOutQuad: 'power1.inOut',
        easeInCubic: 'power2.in',
        easeOutCubic: 'power2.out',
        easeInOutCubic: 'power2.inOut',
        easeInBack: 'back.in(1.4)',
        easeOutBack: 'back.out(1.4)',
        easeInOutBack: 'back.inOut(1.4)',
      };
      const propertyMap = {
        opacity: 'opacity',
        translateX: 'x',
        translateY: 'y',
        scaleX: 'scaleX',
        scaleY: 'scaleY',
        rotation: 'rotation',
      };

      document.querySelectorAll('[data-base-rotation]').forEach((element) => {
        timeline.set(element, {
          rotation: Number(element.dataset.baseRotation) || 0,
          transformOrigin: 'center center',
        }, 0);
      });

      const hero = document.getElementById('excmc-hero-bird');
      timeline.set(hero, {x: 1720, y: 350, rotation: -8, transformOrigin: 'center center'}, 0);
      timeline.to(hero, {x: 1835, y: 322, rotation: -5, duration: 0.58, ease: 'sine.inOut'}, 0);
      timeline.to(hero, {x: 1970, y: 356, rotation: 7, duration: 0.58, ease: 'sine.inOut'}, 0.58);
      timeline.to(hero, {x: 2100, y: 292, rotation: -13, duration: 0.58, ease: 'sine.inOut'}, 1.16);
      timeline.to(hero, {x: 2230, y: 244, rotation: -8, duration: 0.66, ease: 'power1.in'}, 1.74);
      timeline.to('#excmc-hero-trail', {strokeDashoffset: 0, duration: 1.9, ease: 'none'}, 0.2);

      const grouped = new Map();
      for (const frame of sceneKeyframes) {
        const key = frame.targetId + '|' + frame.property;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(frame);
      }

      for (const [key, frames] of grouped) {
        const [sourceId, property] = key.split('|');
        const target = document.getElementById('excmc-' + sourceId.replace(/[^a-zA-Z0-9_-]/g, '-'));
        if (!target) continue;
        frames.sort((a, b) => a.time - b.time);
        const deduped = frames.filter((frame, index) => index === frames.length - 1 || frame.time !== frames[index + 1].time);
        const targetNodes = property === 'drawProgress'
          ? Array.from(target.querySelectorAll('.draw-path'))
          : [target];
        const mappedProperty = propertyMap[property];
        if (property !== 'drawProgress' && !mappedProperty) continue;

        for (const node of targetNodes) {
          const valueFor = (value) => property === 'drawProgress' ? 1 - Number(value) : Number(value);
          const gsapProp = property === 'drawProgress' ? 'strokeDashoffset' : mappedProperty;
          const first = deduped[0];
          const firstTime = Number(first.time) / 1000;
          if (firstTime > 0) timeline.set(node, {[gsapProp]: valueFor(first.value)}, 0);
          timeline.set(node, {[gsapProp]: valueFor(first.value)}, firstTime);
          for (let index = 1; index < deduped.length; index += 1) {
            const previous = deduped[index - 1];
            const current = deduped[index];
            const start = Number(previous.time) / 1000;
            const duration = Math.max(0, Number(current.time - previous.time) / 1000);
            const vars = {[gsapProp]: valueFor(current.value), duration, ease: easeMap[current.easing] || 'power1.inOut'};
            timeline.to(node, vars, start);
          }
        }
      }

      const cameraTracks = new Map();
      for (const frame of cameraKeyframes) {
        if (!cameraTracks.has(frame.property)) cameraTracks.set(frame.property, []);
        cameraTracks.get(frame.property).push(frame);
      }
      for (const [property, frames] of cameraTracks) {
        const mappedProperty = propertyMap[property];
        if (!mappedProperty) continue;
        frames.sort((a, b) => a.time - b.time);
        const target = document.getElementById('excmc-world');
        const first = frames[0];
        timeline.set(target, {[mappedProperty]: 0}, 0);
        for (let index = 0; index < frames.length; index += 1) {
          const current = frames[index];
          const previous = index === 0 ? {time: 0} : frames[index - 1];
          const start = Number(previous.time) / 1000;
          const duration = Math.max(0, Number(current.time - previous.time) / 1000);
          timeline.to(target, {
            [mappedProperty]: Number(current.value),
            duration,
            ease: easeMap[current.easing] || 'none',
          }, start);
        }
      }

      if (popAction.name === 'pop') {
        const timing = popAction.timing;
        const targets = popAction.targetIds || [];
        targets.forEach((sourceId, index) => {
          const target = document.getElementById('excmc-' + sourceId.replace(/[^a-zA-Z0-9_-]/g, '-'));
          if (!target) return;
          const start = (Number(timing.startMs) + index * Number(timing.staggerMs)) / 1000;
          const duration = Number(timing.durationMs) / 1000;
          timeline.set(target, {scaleX: 0.65, scaleY: 0.65}, start);
          timeline.to(target, {scaleX: 1, scaleY: 1, duration, ease: 'back.out(1.6)'}, start);
        });
      }

      window.__timelines['excalimate-route'] = timeline;
      timeline.seek(0);
    })();
  </script>
</template>
`;

const output = resolve('compositions/excalimate-route.html');
writeFileSync(output, html, 'utf8');
process.stdout.write(`Wrote ${output} with ${scene.elements.length} source vectors, ${scene.keyframes.length} authored keyframes, and an editorial bird-to-route continuation.\n`);
