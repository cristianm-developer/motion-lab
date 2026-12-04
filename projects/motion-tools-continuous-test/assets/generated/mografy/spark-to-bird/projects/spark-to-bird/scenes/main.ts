// S01: a golden spark draws a paper bird into flight.
import { beats } from '@mografy/runtime';
import type { FrameContext } from '@mografy/runtime';

const C = {
  bg: '#10182C',
  bgLift: '#1C2947',
  ivory: '#F2E7D0',
  pale: '#FFF0CC',
  fold: '#CFC4B0',
  cyan: '#56B6C1',
  cyanLight: '#96D8D5',
  vermilion: '#EC6655',
  gold: '#F8BD57',
  hot: '#FFF1C7',
};

export const BEATS = beats([
  { title: 'S01 Spark becomes a folded bird', end: 2.4, stop: 2.35, note: 'The spark unfolds the bird and continues past frame.' },
]);

export const meta = {
  width: 1920,
  height: 1080,
  duration: BEATS.duration,
  fps: 30,
  background: C.bg,
  shots: BEATS.shots,
};

export const params = {};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth01 = (x: number) => {
  const v = clamp01(x);
  return v * v * (3 - 2 * v);
};

// Keep the same analytic path at both clip boundaries; do not ease to a stop.
function flight(u: number) {
  const progress = u - 0.06 * u * (1 - u);
  const progressSpeed = 1 - 0.06 + 0.12 * u;
  const x = 108 + 1700 * progress;
  const phase = Math.PI * 2 * u;
  const y = 778 - 446 * progress - 10 * Math.sin(phase);
  const dx = 1700 * progressSpeed;
  const dy = -446 * progressSpeed - 20 * Math.PI * Math.cos(phase);
  return { x, y, angle: Math.atan2(dy, dx) };
}

function drawBackground(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createRadialGradient(w * 0.51, h * 0.48, 40, w * 0.51, h * 0.48, w * 0.76);
  g.addColorStop(0, C.bgLift);
  g.addColorStop(0.54, '#151F37');
  g.addColorStop(1, C.bg);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

function trailPath(c: CanvasRenderingContext2D, endU: number) {
  const startU = -0.46;
  const steps = Math.max(10, Math.ceil((endU - startU) * 48));
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = flight(startU + (endU - startU) * i / steps);
    if (i === 0) c.moveTo(p.x, p.y);
    else c.lineTo(p.x, p.y);
  }
}

function drawTrail(c: CanvasRenderingContext2D, u: number) {
  const a = flight(-0.46);
  const b = flight(u);
  const g = c.createLinearGradient(a.x, a.y, b.x, b.y);
  g.addColorStop(0, 'rgba(248,189,87,0.04)');
  g.addColorStop(0.3, 'rgba(248,189,87,0.18)');
  g.addColorStop(0.82, 'rgba(255,196,91,0.62)');
  g.addColorStop(1, C.hot);
  trailPath(c, u);
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.globalAlpha = 0.18;
  c.strokeStyle = g;
  c.lineWidth = 34;
  c.stroke();
  c.globalAlpha = 0.42;
  c.lineWidth = 12;
  c.stroke();
  c.globalAlpha = 0.96;
  c.lineWidth = 3.5;
  c.stroke();
  c.restore();
}

function polygon(c: CanvasRenderingContext2D, points: [number, number][], fill: string) {
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

function drawBird(c: CanvasRenderingContext2D, time: number, u: number) {
  const lag = 0.205 / meta.duration;
  const p = flight(u - lag);
  const unfold = smooth01((time - 0.03) / 0.74);
  const scale = 0.28 + 0.72 * unfold;
  const wing = 0.08 + 0.92 * unfold;
  const flap = 0.045 * smooth01(time / 0.22) * Math.sin(time * 4.5);

  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.angle);
  c.scale(scale, scale);

  // A quiet offset silhouette gives the paper planes separation from the trail.
  c.save();
  c.translate(5, 9);
  c.globalAlpha = 0.23;
  polygon(c, [[-138, 3], [-51, -20], [27, -30], [78, -47], [111, -54], [83, -16], [24, 17], [-54, 35]], '#070D1B');
  c.restore();

  // Far wing opens first; each crease stays attached to its folded-paper plane.
  c.save();
  c.rotate(-flap * 0.75);
  const far = ([x, y]: [number, number]): [number, number] => [x * wing, y * wing];
  polygon(c, [far([-20, 8]), far([-83, 122]), far([15, 86]), far([75, 23]), far([17, 4])], C.cyan);
  polygon(c, [far([-83, 122]), far([17, 4]), far([15, 86])], C.cyanLight);
  c.beginPath(); c.moveTo(-83 * wing, 122 * wing); c.lineTo(17 * wing, 4 * wing);
  c.strokeStyle = 'rgba(14,56,70,0.54)'; c.lineWidth = 2.4; c.stroke();
  c.restore();

  // Near wing and triangular paper facet.
  c.save();
  c.rotate(flap);
  const near = ([x, y]: [number, number]): [number, number] => [x * wing, y * wing];
  polygon(c, [near([-27, -14]), near([-94, -136]), near([18, -105]), near([94, -28]), near([20, -1])], C.ivory);
  polygon(c, [near([-94, -136]), near([20, -1]), near([18, -105])], C.fold);
  polygon(c, [near([18, -105]), near([94, -28]), near([20, -1])], C.pale);
  c.beginPath(); c.moveTo(-94 * wing, -136 * wing); c.lineTo(20 * wing, -1 * wing);
  c.strokeStyle = 'rgba(88,75,62,0.52)'; c.lineWidth = 2.5; c.stroke();
  c.restore();

  // Tail, long body, raised neck and beak form a readable paper-bird silhouette.
  polygon(c, [[-119, 8], [-176, -9], [-134, 17], [-174, 33], [-114, 26], [-90, 13]], C.vermilion);
  polygon(c, [[-138, 3], [-52, -20], [24, -30], [74, -46], [106, -54], [82, -16], [25, 13], [-53, 32], [-130, 18]], C.ivory);
  polygon(c, [[28, -25], [74, -67], [104, -57], [91, -35], [76, -17], [42, -7]], C.pale);
  polygon(c, [[99, -59], [143, -51], [105, -43]], C.gold);
  c.beginPath(); c.arc(82, -45, 3.4, 0, Math.PI * 2); c.fillStyle = '#22304A'; c.fill();
  polygon(c, [[-50, -18], [25, -30], [74, -46], [35, -8], [-42, 21]], 'rgba(255,240,204,0.56)');
  c.beginPath(); c.moveTo(-132, 8); c.lineTo(29, -11); c.lineTo(91, -43);
  c.strokeStyle = 'rgba(91,79,68,0.42)'; c.lineWidth = 2.1; c.stroke();
  c.restore();
}

function drawSpark(c: CanvasRenderingContext2D, x: number, y: number, angle: number, time: number) {
  const pulse = 0.96 + 0.04 * Math.sin(time * 6.5);
  const aura = c.createRadialGradient(x, y, 0, x, y, 76 * pulse);
  aura.addColorStop(0, 'rgba(255,239,190,0.72)');
  aura.addColorStop(0.19, 'rgba(255,197,87,0.32)');
  aura.addColorStop(1, 'rgba(255,183,61,0)');
  c.fillStyle = aura;
  c.beginPath(); c.arc(x, y, 76 * pulse, 0, Math.PI * 2); c.fill();

  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, -20); c.lineTo(5, -5); c.lineTo(20, 0); c.lineTo(5, 5);
  c.lineTo(0, 20); c.lineTo(-5, 5); c.lineTo(-20, 0); c.lineTo(-5, -5);
  c.closePath();
  c.fillStyle = C.gold; c.fill();
  c.beginPath(); c.arc(0, 0, 6.5, 0, Math.PI * 2); c.fillStyle = C.hot; c.fill();
  c.restore();
}

function drawFlecks(c: CanvasRenderingContext2D, time: number, u: number) {
  const head = flight(u);
  const nx = -Math.sin(head.angle), ny = Math.cos(head.angle);
  c.save();
  for (let i = 1; i <= 7; i++) {
    const q = flight(u - i * 0.035);
    const wobble = Math.sin(time * 5.2 - i * 1.7) * (4 + i * 1.4);
    const size = 1.3 + (i % 3) * 0.75;
    c.globalAlpha = 0.72 - i * 0.07;
    c.beginPath(); c.arc(q.x + nx * wobble, q.y + ny * wobble, size, 0, Math.PI * 2);
    c.fillStyle = i % 2 ? C.gold : C.hot; c.fill();
  }
  c.restore();
}

export function renderFrame(ctx: FrameContext, time: number) {
  const u = time / meta.duration;
  ctx.withCanvas((c) => {
    drawBackground(c, ctx.width, ctx.height);
    drawTrail(c, u);
    drawFlecks(c, time, u);
    drawBird(c, time, u);
    const p = flight(u);
    drawSpark(c, p.x, p.y, p.angle, time);
  });
}
