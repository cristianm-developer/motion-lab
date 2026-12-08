import React, { useMemo } from 'react';
import { interpolate as morph } from 'flubber';
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { createTimeline } from 'animejs';
import Matter from 'matter-js';

const C = ['#FF2E88', '#8A5CFF', '#24E7D2', '#FFB52E', '#F4F3FF'];
const BG = '#080512';
const seed = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const BEAT_TITLES = [
  { n: '01', text: 'SPRING / SNAP', sub: 'PHYSICS WITH A LITTLE EXTRA ATTITUDE', color: C[0] },
  { n: '02', text: 'MORPH / FLIP', sub: 'SVG PATHS MELT INTO EACH OTHER', color: C[1] },
  { n: '03', text: 'PARTICLE / POP', sub: 'A WHOLE LOT OF TINY GOOD DECISIONS', color: C[3] },
  { n: '04', text: 'VECTOR / STORM', sub: 'LINES CROSS · COLLIDE · KEEP MOVING', color: C[2] },
  { n: '05', text: 'NEON / ORBIT', sub: '3D ENERGY · VECTOR SPEED · BIG FINISH', color: C[0] },
  { n: '06', text: 'ANIME / TIMELINE', sub: 'REAL ANIME.JS TIMELINE · SEEKED FROM REMOTION FRAME', color: C[0] },
  { n: '07', text: 'MATTER / IMPACT', sub: 'FIXED-STEP 2D PHYSICS · PRECOMPUTED FOR CLEAN SCRUBBING', color: C[3] },
  { n: '08', text: 'THE EFFECT TOOLBOX', sub: 'DIFFERENT ENGINES · SAME FRAME CLOCK', color: C[1] },
  { n: '09', text: 'CLIP PIPELINES', sub: 'RENDER THERE · COMPOSE HERE · REMOTION OWNS THE CUT', color: C[2] },
];
type TransitionMode = 'whip-left' | 'whip-up' | 'zoom' | 'diagonal' | 'burst' | 'whip-down' | 'zoom-out' | 'whip-right' | 'final';
const transitionModes: TransitionMode[] = ['whip-left', 'whip-up', 'zoom', 'diagonal', 'burst', 'whip-down', 'zoom-out', 'whip-right', 'final'];
const easeOut = (v: number) => 1 - (1 - v) ** 4;
const getTransitionPose = (local: number, duration: number, mode: TransitionMode) => {
  const enter = easeOut(interpolate(local, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const leave = interpolate(local, [duration - 16, duration - 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let from = { x: 0, y: 0, scale: 1, rotate: 0 };
  let to = { x: 0, y: 0, scale: 1, rotate: 0 };
  if (mode === 'whip-left') { from.x = -1320; to.x = 1320; }
  if (mode === 'whip-right') { from.x = 1320; to.x = -1320; }
  if (mode === 'whip-up') { from.y = 2050; to.y = -2050; }
  if (mode === 'whip-down') { from.y = -2050; to.y = 2050; }
  if (mode === 'diagonal') { from = { x: -900, y: 780, scale: 0.85, rotate: -8 }; to = { x: 900, y: -780, scale: 1.12, rotate: 8 }; }
  if (mode === 'zoom') { from.scale = 2.4; to.scale = 0.18; }
  if (mode === 'zoom-out') { from.scale = 0.5; to.scale = 2.5; }
  if (mode === 'burst') { from = { x: 0, y: 0, scale: 0.12, rotate: -24 }; to = { x: 0, y: 0, scale: 1.9, rotate: 18 }; }
  // Preserve the handoff's readable body, then accelerate decisively off-screen.
  const out = leave ** 2.35;
  const progress = local < 12 ? enter : out;
  const blur = Math.sin(progress * Math.PI) * (mode.startsWith('whip') ? 13 : 7);
  return {
    opacity: enter * (1 - leave),
    transform: `translate(${from.x * (1 - enter) + to.x * out}px, ${from.y * (1 - enter) + to.y * out}px) scale(${from.scale * (1 - enter) + enter + (to.scale - 1) * out}) rotate(${from.rotate * (1 - enter) + to.rotate * out}deg)`,
    filter: `blur(${blur}px)`,
    progress,
  };
};

const Backdrop: React.FC<{ frame: number; intensity?: number }> = ({ frame, intensity = 1 }) => {
  const bars = useMemo(() => Array.from({ length: 25 }, (_, i) => ({ y: seed(i + 31) * 1920, w: 90 + seed(i + 61) * 620, h: 2 + seed(i + 91) * 14, c: C[i % 4], delay: Math.floor(seed(i + 121) * 75), side: seed(i + 151) > 0.5 ? 1 : -1 })), []);
  return <>
    <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at ${50 + Math.sin(frame / 23) * 25}% ${45 + Math.cos(frame / 31) * 30}%, #25124D 0%, ${BG} 67%)` }} />
    {bars.map((b, i) => {
      const phase = ((frame * (2.7 + seed(i + 211) * 2.3) + b.delay) % 180) / 180;
      const x = b.side > 0 ? -b.w + phase * 1500 : 1080 - phase * 1500;
      const opacity = (0.12 + seed(i + 241) * 0.48) * intensity;
      return <div key={i} style={{ position: 'absolute', left: x, top: b.y, width: b.w, height: b.h, background: b.c, opacity, transform: `rotate(${(seed(i + 271) - 0.5) * 24}deg)`, boxShadow: `0 0 ${b.h * 3}px ${b.c}` }} />;
    })}
    <svg style={{ position: 'absolute', inset: 0 }} viewBox="0 0 1080 1920" preserveAspectRatio="none">
      {Array.from({ length: 12 }, (_, i) => {
        const y = (i * 197 + frame * (9 + i % 4) + 1920) % 2200 - 140;
        const x = ((i * 311 + frame * (4 + i % 3)) % 1450) - 180;
        const color = C[i % C.length];
        return <g key={i} opacity={0.28 + 0.55 * Math.abs(Math.sin(frame * 0.09 + i))}>
          <path d={`M ${x - 310} ${y + 210} L ${x} ${y} L ${x + 360} ${y - 170}`} fill="none" stroke={color} strokeWidth={i % 3 === 0 ? 5 : 2} />
          <path d={`M ${x - 55} ${y + 42} L ${x} ${y} L ${x + 65} ${y - 30}`} fill="none" stroke="#fff" strokeWidth="1.5" />
        </g>;
      })}
    </svg>
    <div style={{ position: 'absolute', inset: 0, opacity: 0.13, backgroundImage: 'radial-gradient(#fff 0.7px, transparent 0.7px)', backgroundSize: '12px 12px', mixBlendMode: 'screen' }} />
  </>;
};

const Word: React.FC<{ frame: number; text: string; sub: string; color: string; n: string; duration?: number }> = ({ frame, text, sub, color, n, duration = 72 }) => {
  const pop = spring({ frame: Math.max(0, frame - 2), fps: 30, config: { damping: 12, stiffness: 155, mass: 0.55 } });
  const enter = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const leave = interpolate(frame, [duration - 16, duration - 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const opacity = enter * (1 - leave);
  const x = interpolate(enter, [0, 1], [-1080, 0]) + leave * 1120;
  const y = interpolate(enter, [0, 1], [0, 0]) - leave * 90;
  const scale = (0.68 + pop * 0.32) * (1 - leave * 0.28);
  const blur = interpolate(leave, [0, 1], [0, 16]);
  return null;
};

const SceneLayer: React.FC<{ duration: number; mode: TransitionMode; children: React.ReactNode }> = ({ duration, mode, children }) => {
  const frame = useCurrentFrame();
  const pose = getTransitionPose(frame, duration, mode);
  return <AbsoluteFill style={{ ...pose, transformOrigin: '50% 50%', willChange: 'transform, filter' }}>{children}</AbsoluteFill>;
};

const SpringBurst: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, f - 8), fps, config: { damping: 7, stiffness: 130, mass: 0.45 } });
  const x = interpolate(s, [0, 1], [-440, 440]);
  return <div style={{ position: 'absolute', left: `calc(50% + ${x}px)`, top: 1020, width: 210, height: 210, borderRadius: 52, background: `linear-gradient(135deg, ${C[0]}, ${C[1]} 55%, ${C[2]})`, boxShadow: `0 0 55px ${C[0]}, 0 0 140px ${C[1]}99`, transform: `rotate(${f * 3}deg) scale(${0.75 + s * 0.4})` }} />;
};

const SpringScene: React.FC = () => {
  const frame = useCurrentFrame();
  return <><Word frame={frame} duration={72} n="01" text="SPRING / SNAP" sub="PHYSICS WITH A LITTLE EXTRA ATTITUDE" color={C[0]} /><SpringBurst /></>;
};

const MorphScene: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useMemo(() => morph('M 0,-190 C 110,-190 190,-110 190,0 C 190,110 110,190 0,190 C -110,190 -190,110 -190,0 C -190,-110 -110,-190 0,-190 Z', 'M -180,-120 L -30,-190 L 190,-90 L 125,60 L 10,190 L -165,95 Z'), []);
  const phase = (frame % 40) / 40;
  const eased = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
  const spin = frame * 8;
  return <><Word frame={frame} duration={72} n="02" text="MORPH / FLIP" sub="SVG PATHS MELT INTO EACH OTHER" color={C[1]} />
    <svg style={{ position: 'absolute', left: 0, top: 1030, width: 1080, height: 760, overflow: 'visible' }} viewBox="-500 -400 1000 800">
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`rotate(${spin * (i % 2 ? -1 : 1) + i * 72}) scale(${1 + i * 0.12})`} opacity={0.8 - i * 0.1}>
        <path d={p(eased)} fill="none" stroke={C[i % C.length]} strokeWidth={i === 0 ? 5 : 2.5} transform={`translate(${i * 11} ${i * -7})`} />
      </g>)}
      {Array.from({ length: 16 }, (_, i) => <path key={`ray${i}`} d="M 0 0 L 0 -390" stroke={C[i % C.length]} strokeWidth={i % 3 === 0 ? 5 : 2} opacity=".72" transform={`rotate(${i * 22.5 + frame * (i % 2 ? -1 : 1) * 2})`} />)}
    </svg>
  </>;
};

const ParticleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const dots = useMemo(() => Array.from({ length: 240 }, (_, i) => ({ x: seed(i + 1) * 1080, y: seed(i + 301) * 1920, r: 2 + seed(i + 601) * 9, phase: seed(i + 901) * Math.PI * 2, speed: 1.2 + seed(i + 1201) * 5 })), []);
  return <><Word frame={frame} duration={72} n="03" text="PARTICLE / POP" sub="A WHOLE LOT OF TINY GOOD DECISIONS" color={C[3]} />
    {dots.map((d, i) => {
      const x = (d.x + Math.sin(frame / 7 + d.phase) * 170 + frame * d.speed * (i % 2 ? 1 : -1) + 1080) % 1080;
      const y = (d.y + Math.cos(frame / 9 + d.phase) * 210 + frame * d.speed * 1.4 + 1920) % 1920;
      const scale = 0.3 + Math.abs(Math.sin(frame / 5 + d.phase)) * 1.7;
      const color = C[i % C.length];
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: d.r * scale, height: d.r * scale, borderRadius: i % 7 === 0 ? 0 : '50%', background: color, transform: `rotate(${frame * 5 + i * 17}deg)`, opacity: 0.3 + seed(i + frame % 13) * 0.7, boxShadow: `0 0 ${d.r * 4}px ${color}` }} />;
    })}
  </>;
};

const VectorsScene: React.FC = () => {
  const f = useCurrentFrame();
  const paths = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ x: seed(i + 19) * 1500 - 200, y: seed(i + 53) * 2100 - 100, dx: 700 + seed(i + 89) * 900, dy: (seed(i + 127) - 0.5) * 1200, width: 1 + seed(i + 163) * 11, color: C[i % C.length], dur: 20 + Math.floor(seed(i + 199) * 35), phase: Math.floor(seed(i + 233) * 45) })), []);
  return <><Word frame={f} duration={72} n="04" text="VECTOR / STORM" sub="LINES CROSS · COLLIDE · KEEP MOVING" color={C[2]} />
    <svg style={{ position: 'absolute', inset: 0 }} viewBox="0 0 1080 1920" preserveAspectRatio="none">
      {paths.map((p, i) => {
        const t = ((f + p.phase) % p.dur) / p.dur;
        const x = p.x - 420 + t * p.dx;
        const y = p.y + t * p.dy;
        const bend = Math.sin((f + i * 7) / 4) * 100;
        return <g key={i} opacity={0.3 + 0.65 * Math.abs(Math.sin((f + i * 3) / 3))}>
          <path d={`M ${x - 280} ${y + 220} Q ${x + bend} ${y} ${x + p.dx * 0.4} ${y - 70} T ${x + p.dx} ${y - p.dy * 0.25}`} fill="none" stroke={p.color} strokeWidth={p.width} />
          <path d={`M ${x - 280} ${y + 220} Q ${x + bend} ${y} ${x + p.dx * 0.4} ${y - 70} T ${x + p.dx} ${y - p.dy * 0.25}`} fill="none" stroke="#fff" strokeWidth={Math.max(1, p.width / 4)} opacity=".8" />
          <circle cx={x + p.dx * t * 0.4} cy={y - p.dy * t * 0.1} r={4 + p.width} fill={p.color} />
        </g>;
      })}
    </svg>
  </>;
};

const ThreeInspiredScene: React.FC = () => {
  const f = useCurrentFrame();
  return <><Word frame={f} duration={72} n="05" text="NEON / ORBIT" sub="3D ENERGY · VECTOR SPEED · BIG FINISH" color={C[0]} />
    <div style={{ position: 'absolute', left: 540, top: 1370, width: 460, height: 460, transform: `translate(-50%,-50%) rotate(${f * 3}deg) scale(${1 + Math.sin(f / 3) * 0.06})` }}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{ position: 'absolute', inset: i * 19, border: `3px solid ${C[i % C.length]}`, borderRadius: i % 2 ? '50%' : 42, transform: `rotate(${i * 23 + f * (i % 2 ? -2 : 2)}deg) skew(${Math.sin(f / 5 + i) * 15}deg)`, boxShadow: `0 0 28px ${C[i % C.length]}aa`, mixBlendMode: 'screen' }} />)}
      <div style={{ position: 'absolute', inset: 130, borderRadius: '50%', background: `radial-gradient(circle, #fff 0%, ${C[2]} 18%, ${C[1]} 44%, transparent 72%)`, filter: 'blur(7px)' }} />
    </div>
  </>;
};

const AnimeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const state = useMemo(() => ({ x: -390, y: 0, scale: 0.35, turn: -180 }), []);
  const timeline = useMemo(() => createTimeline({ autoplay: false })
    .add(state, { x: 390, y: -210, scale: 1.45, turn: 180, duration: 1000, ease: 'out(4)' })
    .add(state, { x: -330, y: 200, scale: 0.72, turn: 540, duration: 650, ease: 'inOut(3)' }), [state]);
  timeline.seek((frame / 30 * 1000) % 1650, true);
  return <><Word frame={frame} duration={72} n="06" text="ANIME / TIMELINE" sub="REAL ANIME.JS TIMELINE · SEEKED FROM REMOTION FRAME" color={C[0]} />
    <div style={{ position: 'absolute', left: `calc(50% + ${state.x}px)`, top: 1180, width: 175, height: 175, borderRadius: 40, background: `linear-gradient(135deg, ${C[0]}, ${C[1]}, ${C[2]})`, boxShadow: `0 0 65px ${C[1]}`, transform: `translateY(${state.y}px) rotate(${state.turn}deg) scale(${state.scale})` }} />
    <div style={{ position: 'absolute', left: 130, top: 1110, width: 820, height: 2, background: 'linear-gradient(90deg, transparent, #fff8, transparent)', transform: 'rotate(-13deg)' }} />
  </>;
};

const MatterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const bodies = useMemo(() => {
    const engine = Matter.Engine.create({ enableSleeping: false });
    engine.gravity.y = 0.7;
    const balls = Array.from({ length: 9 }, (_, i) => Matter.Bodies.circle(180 + i * 72, 250 + (i % 2) * 90, 22 + (i % 3) * 6, { restitution: 0.91, friction: 0.004, frictionAir: 0.003 }));
    const walls = [Matter.Bodies.rectangle(540, -20, 1080, 40, { isStatic: true }), Matter.Bodies.rectangle(540, 1940, 1080, 40, { isStatic: true }), Matter.Bodies.rectangle(-20, 960, 40, 1920, { isStatic: true }), Matter.Bodies.rectangle(1100, 960, 40, 1920, { isStatic: true })];
    balls.forEach((ball, i) => Matter.Body.setVelocity(ball, { x: (i % 2 ? -1 : 1) * (3 + i * 0.2), y: -2 - i * 0.4 }));
    Matter.Composite.add(engine.world, [...balls, ...walls]);
    const result: Array<Array<{ x: number; y: number; angle: number }>> = [];
    for (let f = 0; f < 75; f++) {
      if (f > 0) Matter.Engine.update(engine, 1000 / 30);
      result.push(balls.map((body) => ({ x: body.position.x, y: body.position.y, angle: body.angle })));
    }
    return result;
  }, []);
  const frameBodies = bodies[Math.min(frame, bodies.length - 1)];
  return <><Word frame={frame} duration={87} n="07" text="MATTER / IMPACT" sub="FIXED-STEP 2D PHYSICS · PRECOMPUTED FOR CLEAN SCRUBBING" color={C[3]} />
    <svg style={{ position: 'absolute', inset: 0 }} viewBox="0 0 1080 1920">
      <rect x="110" y="1030" width="860" height="760" rx="60" fill="#120D25" stroke="#6A4B9B" strokeWidth="4" />
      <path d="M 140 1260 L 900 1710" stroke="#fff" strokeOpacity=".12" strokeWidth="3" />
      {frameBodies.map((ball, i) => <g key={i} transform={`rotate(${ball.angle * 57.3} ${ball.x} ${ball.y + 900})`}>
        <circle cx={ball.x} cy={ball.y + 900} r={25 + (i % 3) * 6} fill={C[i % C.length]} stroke="#FFF" strokeWidth="3" style={{ filter: `drop-shadow(0 0 16px ${C[i % C.length]})` }} />
        <path d={`M ${ball.x - 10} ${ball.y + 900} L ${ball.x + 10} ${ball.y + 900}`} stroke="#fff" strokeWidth="3" />
      </g>)}
      <text x="150" y="1760" fill="#D7C9F7" fontSize="24" letterSpacing="6">ONE FIXED TIMESTEP PER FRAME</text>
    </svg>
  </>;
};

const ToolboxScene: React.FC = () => {
  const f = useCurrentFrame();
  const names = [
    ['mo.js', 'BURSTS / RIPPLES', C[0]],
    ['KUTE.js', 'SVG DRAW / MORPH', C[1]],
    ['AnimXYZ', 'COMPOSED CSS ENTRANCES', C[2]],
    ['React Spring + Motion', 'SPRING FEEL / UI CURVES', C[3]],
  ];
  return <><Word frame={f} duration={72} n="08" text="THE EFFECT TOOLBOX" sub="DIFFERENT ENGINES · SAME FRAME CLOCK" color={C[1]} />
    {names.map(([name, desc, color], i) => {
      const y = 1050 + i * 190;
      const q = Math.max(0, Math.sin((f + i * 7) / 4));
      return <React.Fragment key={name}>
        <div style={{ position: 'absolute', left: 120, top: y, width: 840, height: 136, border: `2px solid ${color}99`, background: `linear-gradient(110deg, ${color}22, #100A20EE 60%)`, clipPath: 'polygon(0 0, 94% 0, 100% 50%, 94% 100%, 0 100%, 4% 50%)', boxShadow: `0 0 25px ${color}55` }} />
        <div style={{ position: 'absolute', left: 200, top: y + 27, color, font: '900 31px Arial', letterSpacing: 2 }}>{name}</div>
        <div style={{ position: 'absolute', left: 200, top: y + 78, color: '#E5DDF3', font: '700 17px Arial', letterSpacing: 4 }}>{desc}</div>
        <div style={{ position: 'absolute', left: 820 - q * 330, top: y + 55, width: 110, height: 24, borderRadius: 20, background: color, boxShadow: `0 0 30px ${color}` }} />
      </React.Fragment>;
    })}
  </>;
};

const SegmentPipelines: React.FC = () => {
  const f = useCurrentFrame();
  const items = [
    ['Motion Canvas', 'CODED VECTOR SCENES', C[2]],
    ['Manim', 'MATH / DIAGRAM EXPLAINERS', C[1]],
    ['OpenToonz + Synfig', 'DRAWN OR RIGGED 2D CLIPS', C[0]],
    ['Rive + Inochi2D + Lottie', 'CHARACTERS / EXPORTED ASSETS', C[3]],
  ];
  return <><Word frame={f} duration={72} n="09" text="CLIP PIPELINES" sub="RENDER THERE · COMPOSE HERE · REMOTION OWNS THE CUT" color={C[2]} />
    <svg style={{ position: 'absolute', inset: 0 }} viewBox="0 0 1080 1920">
      <path d="M 540 1040 L 540 1790" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeDasharray="10 14" />
      {items.map(([name, desc, color], i) => {
        const left = i % 2 === 0 ? 95 : 565;
        const top = 1060 + Math.floor(i / 2) * 330;
        const pulse = 1 + Math.sin(f / 4 + i) * 0.035;
        return <g key={name as string}>
          <rect x={left} y={top} width="420" height="230" rx="34" fill="#140F29" stroke={color as string} strokeWidth="3" />
          <path d={`M ${left + 30} ${top + 152} Q ${left + 150} ${top + 80 + Math.sin(f / 3 + i) * 25} ${left + 260} ${top + 150} T ${left + 390} ${top + 118}`} fill="none" stroke={color as string} strokeWidth="5" transform={`scale(${pulse},1) translate(${left * (1 - pulse)},0)`} />
          <text x={left + 28} y={top + 64} fill="#FFF" fontSize="27" fontWeight="bold">{name as string}</text>
          <text x={left + 28} y={top + 105} fill={color as string} fontSize="14" letterSpacing="2">{desc as string}</text>
        </g>;
      })}
    </svg>
    <div style={{ position: 'absolute', left: 250, top: 1780, color: '#D7C9F7', font: '800 18px Arial', letterSpacing: 5 }}>ALPHA CLIPS + VECTOR ASSETS + AUDIO = ONE CUT</div>
  </>;
};

export const MotionLab: React.FC = () => {
  const frame = useCurrentFrame();
  const beats = [
    { from: 0, duration: 66, mode: transitionModes[0], component: <SpringScene /> },
    { from: 54, duration: 66, mode: transitionModes[1], component: <MorphScene /> },
    { from: 108, duration: 66, mode: transitionModes[2], component: <ParticleScene /> },
    { from: 162, duration: 66, mode: transitionModes[3], component: <VectorsScene /> },
    { from: 216, duration: 66, mode: transitionModes[4], component: <ThreeInspiredScene /> },
    { from: 270, duration: 66, mode: transitionModes[5], component: <AnimeScene /> },
    { from: 324, duration: 75, mode: transitionModes[6], component: <MatterScene /> },
    { from: 387, duration: 66, mode: transitionModes[7], component: <ToolboxScene /> },
    { from: 432, duration: 75, mode: transitionModes[8], component: <SegmentPipelines /> },
  ];
  return <div style={{ width: '100%', height: '100%', overflow: 'hidden', background: BG, position: 'relative' }}>
    <AbsoluteFill style={{ zIndex: 0 }}><Backdrop frame={frame} intensity={0.42} /></AbsoluteFill>
    <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: `radial-gradient(ellipse at ${50 + Math.sin(frame / 19) * 15}% 51%, #35127322 0%, transparent 36%, ${BG}88 78%)`, pointerEvents: 'none' }} />
    <svg style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }} viewBox="0 0 1080 1920" preserveAspectRatio="none">
      {Array.from({ length: 7 }, (_, i) => {
        const phase = (frame * (7 + i * 0.73) + i * 277) % 1740;
        const x = -230 + phase;
        const y = (i * 347 + frame * (4 + i % 3)) % 2070 - 70;
        const color = C[(i + Math.floor(frame / 54)) % C.length];
        return <g key={i} opacity={0.42 + 0.35 * Math.sin((frame + i * 9) / 7) ** 2}>
          <path d={`M ${x - 420} ${y + 350} Q ${x - 90} ${y + 150} ${x} ${y} T ${x + 480} ${y - 260}`} fill="none" stroke={color} strokeWidth={i % 2 ? 3 : 7} />
          <path d={`M ${x - 420} ${y + 350} Q ${x - 90} ${y + 150} ${x} ${y} T ${x + 480} ${y - 260}`} fill="none" stroke="#fff" strokeWidth="1.5" opacity=".85" />
        </g>;
      })}
      <path d={`M -100 ${1220 + Math.sin(frame / 17) * 90} Q 540 ${780 + Math.cos(frame / 13) * 110} 1180 ${1110 + Math.sin(frame / 21) * 80}`} fill="none" stroke={C[(Math.floor(frame / 54) + 2) % C.length]} strokeWidth="2" opacity=".48" />
    </svg>
    <svg style={{ position: 'absolute', inset: 0, zIndex: 9, pointerEvents: 'none', mixBlendMode: 'screen' }} viewBox="0 0 1080 1920" preserveAspectRatio="none">
      <defs>
        <filter id="spark-bloom" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {beats.map((beat, bi) => {
        const burst = interpolate(frame - beat.from, [0, 5, 17], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (burst <= 0) return null;
        const col = BEAT_TITLES[bi].color;
        const centerX = beat.mode === 'whip-left' ? 440 : beat.mode === 'whip-right' ? 640 : 540;
        const centerY = beat.mode === 'whip-up' ? 1130 : beat.mode === 'whip-down' ? 820 : beat.mode === 'burst' ? 960 : 1010;
        return <g key={beat.from} opacity={burst} filter="url(#spark-bloom)">
          {Array.from({ length: 18 }, (_, si) => {
            const angle = seed(bi * 101 + si * 7 + 3) * Math.PI * 2;
            const reach = 50 + seed(bi * 211 + si * 13 + 9) * 390;
            const bend = (seed(si * 31 + bi * 17) - 0.5) * 95;
            const distance = burst * reach;
            const x1 = centerX + Math.cos(angle) * distance * 0.18;
            const y1 = centerY + Math.sin(angle) * distance * 0.18;
            const x2 = centerX + Math.cos(angle) * distance;
            const y2 = centerY + Math.sin(angle) * distance;
            return <g key={si}>
              <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2 - bend} ${x2} ${y2}`} stroke={col} strokeWidth={2 + seed(si + bi * 19) * 4} strokeLinecap="round" opacity=".85" />
              <circle cx={x2} cy={y2} r={2 + seed(si * 3 + bi) * 5} fill="#fff" />
            </g>;
          })}
          <ellipse cx={centerX} cy={centerY} rx={140 + burst * 280} ry={12 + burst * 34} fill={col} opacity=".42" />
          <ellipse cx={centerX} cy={centerY} rx={95 + burst * 120} ry={5 + burst * 12} fill="#fff" opacity=".82" />
        </g>;
      })}
    </svg>
    <div style={{ position: 'absolute', inset: 0, zIndex: 8, pointerEvents: 'none', overflow: 'hidden', mixBlendMode: 'screen' }}>
      {(() => {
        const lx = 8 + ((frame * 0.72) % 84);
        const ly = 23 + 8 * Math.sin(frame / 19);
        return <>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 42% 18% at ${lx}% ${ly}%, #FFB52E25, transparent 72%)` }} />
          {[-1.1, -0.55, 0, 0.62, 1.15].map((k, i) => {
            const gx = 50 + (lx - 50) * k;
            const gy = 50 + (ly - 50) * k;
            const size = [150, 74, 190, 55, 95][i];
            return <div key={k} style={{ position: 'absolute', left: `${gx}%`, top: `${gy}%`, width: size, height: size, borderRadius: '50%', transform: 'translate(-50%,-50%)', border: i === 1 || i === 4 ? '2px solid #FFD98A44' : 'none', background: i === 1 || i === 4 ? 'transparent' : `radial-gradient(circle, ${i === 2 ? '#FFF8D944' : '#FFB52E22'} 0%, transparent 70%)`, filter: 'blur(3px)', opacity: i === 2 ? 0.65 : 0.42 }} />;
          })}
          <div style={{ position: 'absolute', left: `${lx}%`, top: `${ly}%`, width: 260, height: 4, transform: 'translate(-50%,-50%)', background: 'linear-gradient(90deg, transparent, #FFE8A8AA, #FFF, #FFE8A8AA, transparent)', boxShadow: '0 0 16px #FFD98A, 0 0 42px #FFB52E99', opacity: 0.56 }} />
        </>;
      })()}
    </div>
    <div style={{ position: 'absolute', inset: 0, zIndex: 10, overflow: 'hidden', pointerEvents: 'none' }}>
      {beats.map((beat, i) => {
        const local = frame - beat.from;
        const pose = getTransitionPose(local, beat.duration, beat.mode);
        const title = BEAT_TITLES[i];
        return <React.Fragment key={beat.from}>
          <div style={{ position: 'absolute', left: 68, right: 68, top: 600, transform: pose.transform, opacity: pose.opacity, filter: `${pose.filter} drop-shadow(0 0 20px ${title.color})`, color: '#fff', font: '900 126px/0.94 Arial, sans-serif', letterSpacing: -7, textAlign: 'center', textShadow: `0 0 16px ${title.color}, 0 0 58px ${title.color}CC, 0 0 110px ${title.color}77, 0 14px 0 #10051D` }}>{title.text}</div>
          <div style={{ position: 'absolute', left: 72, top: 110, color: title.color, font: '800 16px Arial', letterSpacing: 5, opacity: pose.opacity, transform: pose.transform, filter: pose.filter }}>{title.n} / MOTION STUDY</div>
          <div style={{ position: 'absolute', top: 890, left: 110, right: 110, color: title.color, font: '800 20px Arial', letterSpacing: 5, textAlign: 'center', opacity: pose.opacity * interpolate(local, [7, 17], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), transform: pose.transform, filter: pose.filter }}>{title.sub}</div>
          <div style={{ position: 'absolute', left: 72, right: 72, bottom: 74, height: 2, background: `linear-gradient(90deg, transparent, ${title.color}, #fff, ${title.color}, transparent)`, boxShadow: `0 0 28px ${title.color}, 0 0 60px ${title.color}`, opacity: pose.opacity * 0.8, transform: pose.transform }} />
        </React.Fragment>;
      })}
    </div>
    {beats.map((beat) => <Sequence key={beat.from} from={beat.from} durationInFrames={beat.duration} layout="none">
      <SceneLayer duration={beat.duration} mode={beat.mode}>{beat.component}</SceneLayer>
    </Sequence>)}
    <AbsoluteFill style={{ zIndex: 30, pointerEvents: 'none', background: 'linear-gradient(180deg, #08051266, transparent 23%, transparent 77%, #08051288)' }} />
  </div>;
};
