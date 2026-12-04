import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectPath = path.join(here, 'route-to-rhythm.json');
const project = JSON.parse(fs.readFileSync(projectPath, 'utf8'));
const comp = project.comps.find(({ id }) => id === 'main');

comp.width = 1920;
comp.height = 1080;
comp.fps = 30;
comp.duration = 2.4;
comp.background = '#0D1933';

const imported = new Map(comp.layers.map(layer => [layer.id, layer]));
const group = imported.get('route-to-rhythm');
const route = imported.get('golden-route');
const halo = imported.get('spark-halo');
const middle = imported.get('spark-middle');
const core = imported.get('spark-core');
const orbit = imported.get('orbit-dash');
const fragments = [...imported.values()].filter(({ id }) => id?.startsWith('fragment-'));

// SVG import stores path coordinates relative to the comp center; place the
// imported null parent at that center so its children land in the canvas.
group.transform.position = [960, 540];

const keyed = (frames) => ({
  keyframes: frames.map(([t, v, ease]) => ({
    t,
    v,
    ...(ease ? { ease } : {}),
  })),
});

route.inPoint = 0;
route.outPoint = comp.duration;
route.trim = {
  start: 0,
  end: keyed([
    [0, 15, 'linear'],
    [0.42, 31, 'easyEase'],
    [0.90, 57, 'easyEase'],
    [1.38, 83, 'easyEase'],
    [1.72, 100, 'easeOut'],
    [2.4, 100, 'linear'],
  ]),
};

orbit.inPoint = 0;
orbit.outPoint = comp.duration;
orbit.transform.opacity = keyed([
  [0, 0, 'linear'],
  [0.62, 0, 'linear'],
  [1.08, 45, 'expoOut'],
  [1.72, 52, 'easyEase'],
  [2.4, 68, 'linear'],
]);

const sparkMotion = keyed([
  [0, [0, 0], 'linear'],
  [0.4, [95, 6], 'easyEase'],
  [0.8, [319, 121], 'easyEase'],
  [1.2, [599, 3], 'easyEase'],
  [1.6, [893, 111], 'easyEase'],
  [2.0, [1186, -9], 'easyEase'],
  [2.4, [1570, 55], 'linear'],
]);
for (const layer of [halo, middle, core]) {
  layer.inPoint = 0;
  layer.outPoint = comp.duration;
  layer.transform.position = structuredClone(sparkMotion);
}

const glyphs = {
  type: 'text',
  id: 'rhythm-word',
  name: 'RITMO — route becomes type',
  text: 'RITMO',
  inPoint: 0.34,
  outPoint: 2.18,
  size: 276,
  weight: 800,
  fontFamily: 'Baloo 2',
  color: '#F2E5CB',
  align: 'center',
  maxWidth: 1420,
  transform: {
    position: [960, 535],
    scale: keyed([
      [0.34, [84, 84], 'expoOut'],
      [0.98, [100, 100], 'easyEase'],
      [1.38, [100, 100], 'easyEase'],
      [2.18, [82, 82], 'easeIn'],
    ]),
  },
  animators: [
    {
      unit: 'grapheme',
      stagger: 0.105,
      duration: 0.38,
      delay: 0.02,
      ease: 'expoOut',
      from: { opacity: 0, x: -42, y: 72, scale: 56, rotation: -12 },
    },
    {
      unit: 'grapheme',
      mode: 'out',
      order: 'ascending',
      stagger: 0.075,
      duration: 0.28,
      delay: 0.02,
      ease: 'easeIn',
      from: { opacity: 0, x: 75, y: -46, scale: 42, rotation: 18 },
    },
  ],
};

const fragmentOffsets = {
  'fragment-01': [-105, -84, -42],
  'fragment-02': [-54, -130, 32],
  'fragment-03': [-148, 72, -22],
  'fragment-04': [-84, 130, 38],
  'fragment-05': [44, -142, -38],
  'fragment-06': [114, -103, 27],
  'fragment-07': [154, -76, 44],
  'fragment-08': [188, 52, -33],
  'fragment-09': [115, -148, 22],
  'fragment-10': [186, -26, -41],
  'fragment-11': [82, 128, 34],
  'fragment-12': [158, 94, -28],
};
for (const fragment of fragments) {
  const [dx, dy, degrees] = fragmentOffsets[fragment.id];
  fragment.name = `paper shard ${fragment.id.slice(-2)}`;
  fragment.inPoint = 1.12;
  fragment.outPoint = comp.duration;
  fragment.transform.opacity = keyed([
    [1.12, 0, 'linear'],
    [1.39, 100, 'expoOut'],
    [2.4, 100, 'linear'],
  ]);
  fragment.transform.scale = keyed([
    [1.12, [8, 8], 'expoOut'],
    [1.40, [100, 100], 'backOut'],
    [2.4, [100, 100], 'linear'],
  ]);
  fragment.transform.position = keyed([
    [1.12, [0, 0], 'linear'],
    [1.46, [dx * 0.24, dy * 0.24], 'expoOut'],
    [2.4, [dx, dy], 'easyEase'],
  ]);
  fragment.transform.rotation = keyed([
    [1.12, 0, 'linear'],
    [2.4, degrees, 'easyEase'],
  ]);
}

comp.layers = [
  glyphs,
  core,
  middle,
  halo,
  ...fragments,
  orbit,
  route,
  group,
];

project.name = 'Route to Rhythm — segment 3';
fs.writeFileSync(projectPath, `${JSON.stringify(project, null, 2)}\n`, 'utf8');
console.log(`Wrote ${projectPath}: ${comp.width}x${comp.height}, ${comp.fps} fps, ${comp.duration}s`);
