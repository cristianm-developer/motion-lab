import { mkdir, readFile, writeFile } from 'node:fs/promises';

const duration = 18;
const width = 1080;
const height = 1920;
const scenes = [
  {
    title: '¿Otra vez buscando ese <em>documento?</em>',
    ui: '<div class="ui-title">Minha Pasta</div><div class="ui-row">📁 <span>Documentos</span> ›</div><div class="ui-row">📁 <span>Facturas</span> ›</div><div class="ui-row">📁 <span>Personales</span> ›</div><div class="ui-row">📁 <span>Otros</span> ›</div>',
    prop: '<img class="paper" src="../assets/tiktok/bill-paper.svg" />',
  },
  {
    title: 'Guárdalo en <em>Minha Pasta.</em>',
    ui: '<div class="ui-title">Minha Pasta</div><div class="upload">⇧<small>Subir documento</small></div><div class="file-row">▣ <span>factura_octubre.pdf</span></div><div class="button">Subir</div>',
    prop: '<img class="paper" src="../assets/tiktok/bill-paper.svg" />',
  },
  {
    title: 'La <em>IA</em> prepara tu información.',
    ui: '<div class="ui-title">Minha Pasta</div><div class="file-row">▣ <span>Factura de luz</span></div><div class="ai-chip">IA</div><div class="progress"><i></i></div><small class="ui-caption">Indexando información…</small>',
    prop: '<div class="data-pills"><b>⚡ luz</b><b>▦ octubre</b><b>▤ valor</b></div>',
  },
  {
    title: 'Busca por lo que <em>recuerdas.</em>',
    ui: '<div class="ui-title">Minha Pasta</div><div class="search">⌕ <span>¿Cuál fue el valor de la factura?</span></div><div class="ui-row">📁 <span>Facturas</span> ›</div><div class="ui-row">📁 <span>Personales</span> ›</div>',
    prop: '<div class="query-tag">luz · octubre · valor</div>',
  },
  {
    title: 'Y ahí <em>está.</em>',
    ui: '<div class="ui-title">Resultados (1)</div><div class="result">▣ <span>Factura de luz — Octubre<small>scan_2026_11_27.pdf</small></span><b>✓</b></div><div class="doc-preview"><strong>Factura de luz</strong><hr/><hr/><label>Valor&nbsp;&nbsp; $ 98,40</label></div>',
    prop: '<img class="paper small-paper" src="../assets/tiktok/bill-paper.svg" />',
  },
  {
    title: 'Deja de buscar tus documentos.',
    subtitle: 'Guárdalos y encuéntralos cuando los necesites.',
    ui: '<div class="ui-title">Minha Pasta</div><div class="ui-row">📁 <span>Todo guardado</span> ✓</div><div class="safe-state">✓</div>',
    prop: '<img class="folder" src="../assets/tiktok/folder-check.svg" /><div class="cta">Empieza gratis <b>→</b></div>',
  },
];

const baseCss = `
*{box-sizing:border-box} #root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#07140f;color:#f8e8d2;font-family:Arial,Helvetica,sans-serif}
.bg{position:absolute;inset:0;width:100%;height:100%}.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,12,8,.06),rgba(3,12,8,.16) 48%,rgba(3,12,8,.52))}
.scene-no{position:absolute;left:72px;top:164px;color:#08120c;background:#f0a84c;padding:10px 22px;border-radius:13px;font-size:34px;font-weight:800;box-shadow:0 0 30px #f0a84c55}
.headline{position:absolute;left:72px;right:72px;top:252px;font-size:86px;line-height:1.05;font-weight:750;letter-spacing:-.045em;text-shadow:0 10px 38px #020805aa;opacity:0}
.headline em{font-style:italic;color:#08120c;background:linear-gradient(110deg,#f7c06e,#e79237);padding:0 12px 4px;border-radius:12px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.subtitle{position:absolute;left:76px;right:76px;top:460px;font-size:43px;line-height:1.2;color:#f6e8d6;opacity:0}
.phone{position:absolute;width:600px;height:1200px;left:240px;top:650px;opacity:0;filter:drop-shadow(0 38px 55px #0009)}
.phone-frame{position:absolute;inset:0;width:100%;height:100%;z-index:1}.screen{position:absolute;left:9.6%;top:4.2%;width:80.8%;height:91.6%;border-radius:13%;overflow:hidden;background:linear-gradient(160deg,#102b21,#06130f);padding:78px 35px 30px;z-index:2;color:#f4eee4}
.status{position:absolute;top:27px;left:34px;right:34px;display:flex;justify-content:space-between;font-size:18px;color:#f4eee4}.ui-title{text-align:center;font-weight:700;font-size:31px;margin:20px 0 55px}.ui-row,.file-row{height:78px;border:1px solid #ffffff28;border-radius:18px;background:#ffffff0d;display:flex;align-items:center;gap:15px;padding:0 18px;margin:12px 0;font-size:24px}.ui-row span,.file-row span{flex:1}.upload{height:250px;border:2px dashed #f5e5cf88;border-radius:22px;display:flex;align-items:center;justify-content:center;flex-direction:column;font-size:82px;margin-bottom:20px}.upload small{font-size:24px;margin-top:12px}.button{background:linear-gradient(#ffc46b,#e99a3c);color:#12130f;border-radius:36px;height:78px;display:grid;place-items:center;font-weight:800;font-size:27px;margin:36px 18px}.ai-chip{margin:50px auto;width:170px;height:170px;border-radius:34px;border:3px solid #ffc46b;display:grid;place-items:center;font-size:60px;color:#ffe5ae;box-shadow:0 0 55px #ffaf4944}.progress{height:20px;border:2px solid #b9c9af;border-radius:20px;margin-top:45px;overflow:hidden}.progress i{display:block;width:65%;height:100%;background:#eda640}.ui-caption{display:block;text-align:center;font-size:22px;margin-top:15px}.search{height:90px;padding:20px;border:2px solid #f3b75d;border-radius:48px;font-size:24px;white-space:nowrap;overflow:hidden;box-shadow:0 0 35px #ffb34744}.result{display:flex;align-items:center;gap:15px;background:#143624;border:2px solid #8ce9a0;padding:17px;border-radius:20px;font-size:26px}.result span{flex:1}.result small{display:block;font-size:18px;color:#cad8ca;margin-top:8px}.result b,.safe-state{display:grid;place-items:center;background:#45a965;color:white;border-radius:50%;width:52px;height:52px;font-size:30px}.doc-preview{margin:28px auto 0;width:76%;background:#f5eee4;color:#171a17;padding:24px;border-radius:14px;box-shadow:0 16px 36px #0008}.doc-preview strong{font-size:25px}.doc-preview hr{border:0;background:#bbb;height:12px;margin:24px 0}.doc-preview label{display:block;background:#c9edb7;padding:15px;border-radius:12px;font-weight:700}
.paper{position:absolute;width:330px;height:430px;left:52px;top:930px;filter:drop-shadow(0 25px 30px #0008);opacity:0}.small-paper{width:260px;height:340px;left:80px;top:1150px}.data-pills{position:absolute;right:38px;top:750px;display:grid;gap:24px}.data-pills b,.query-tag{font-size:29px;padding:20px 26px;border:2px solid #ffc267;border-radius:48px;background:#07160fdf;box-shadow:0 0 30px #f8a83e44}.query-tag{position:absolute;right:48px;top:820px}.folder{position:absolute;width:470px;height:360px;left:300px;top:1080px;opacity:0;filter:drop-shadow(0 0 40px #ffa84377)}.cta{position:absolute;left:190px;top:1540px;width:700px;height:118px;border-radius:62px;background:linear-gradient(#ffc86f,#e99b40);display:flex;align-items:center;justify-content:center;gap:30px;color:#10130f;font-size:41px;font-weight:800;box-shadow:0 0 44px #ffa23e66;opacity:0}.cta b{font-size:48px}
.gold-line{position:absolute;width:100%;height:500px;left:0;top:860px;opacity:0;pointer-events:none}.spark{position:absolute;width:22px;height:22px;border-radius:50%;background:#ffce75;box-shadow:0 0 34px 15px #ffa84477;opacity:0}
`;

function phoneUi(ui) {
  return `<div class="phone"><div class="screen" data-layout-ignore><div class="status"><span>10:24</span><span>▮▮▮ ◉</span></div>${ui}</div><img class="phone-frame" src="../assets/tiktok/phone-frame.svg" /></div>`;
}

function timelineScript(index) {
  const hasSubtitle = index === 5;
  const includePaper = [0, 1, 4].includes(index);
  const includeFolder = index === 5;
  const uiMotion = [
    `tl.fromTo('.ui-row',{x:90,opacity:0},{x:0,opacity:1,duration:.42,stagger:.1,ease:'power3.out'},.78);`,
    `tl.fromTo('.upload',{y:65,scale:.92,opacity:0},{y:0,scale:1,opacity:1,duration:.5,ease:'power3.out'},.8);tl.fromTo('.file-row',{x:75,opacity:0},{x:0,opacity:1,duration:.42,ease:'power3.out'},1);tl.fromTo('.button',{y:45,scale:.65,opacity:0},{y:0,scale:1,opacity:1,duration:.5,ease:'back.out(1.8)'},1.15);`,
    `tl.fromTo('.file-row',{x:70,opacity:0},{x:0,opacity:1,duration:.42,ease:'power3.out'},.9);tl.fromTo('.ai-chip',{scale:.45,rotation:-18,opacity:0},{scale:1,rotation:0,opacity:1,duration:.6,ease:'back.out(1.7)'},1.1);tl.fromTo('.progress',{scaleX:0,transformOrigin:'left center'},{scaleX:1,duration:.5,ease:'power2.out'},1.55);tl.fromTo('.ui-caption',{y:20,opacity:0},{y:0,opacity:1,duration:.35},1.75);`,
    `tl.fromTo('.search',{x:100,opacity:0},{x:0,opacity:1,duration:.48,ease:'power3.out'},.85);tl.fromTo('.ui-row',{x:75,opacity:0},{x:0,opacity:1,duration:.42,stagger:.12,ease:'power3.out'},1.12);`,
    `tl.fromTo('.result',{y:55,scale:.9,opacity:0},{y:0,scale:1,opacity:1,duration:.5,ease:'back.out(1.5)'},.95);tl.fromTo('.doc-preview',{x:90,opacity:0},{x:0,opacity:1,duration:.5,ease:'power3.out'},1.3);`,
    `tl.fromTo('.ui-row',{x:70,opacity:0},{x:0,opacity:1,duration:.45,ease:'power3.out'},.9);tl.fromTo('.safe-state',{scale:.35,opacity:0},{scale:1,opacity:1,duration:.5,ease:'back.out(1.8)'},1.2);`,
  ][index];
  return `window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});
tl.fromTo('.scene-no',{x:-120,opacity:0,scale:.7},{x:0,opacity:1,scale:1,duration:.42,ease:'back.out(1.7)'},0);
tl.fromTo('.headline',{y:95,opacity:0,filter:'blur(14px)'},{y:0,opacity:1,filter:'blur(0px)',duration:.72,ease:'power3.out'},.12);
tl.fromTo('.headline em',{scaleX:0,transformOrigin:'left center'},{scaleX:1,duration:.46,ease:'back.out(1.6)'},.52);
tl.fromTo('.phone',{x:${index%2===0?'280':'-280'},y:90,scale:.86,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:.8,ease:'power3.out'},${hasSubtitle?'.34':'.38'});
${uiMotion}
${includePaper?`tl.fromTo('.paper',{x:-230,y:100,rotation:-18,scale:.72,opacity:0},{x:0,y:0,rotation:-7,scale:1,opacity:1,duration:.66,ease:'back.out(1.45)'},.8);`:''}
${includeFolder?`tl.fromTo('.folder',{y:170,scale:.55,rotation:-12,opacity:0},{y:0,scale:1,rotation:0,opacity:1,duration:.72,ease:'back.out(1.65)'},.62);`:''}
${hasSubtitle?`tl.fromTo('.subtitle',{x:100,opacity:0},{x:0,opacity:1,duration:.52,ease:'power3.out'},.8);tl.fromTo('.cta',{y:80,scale:.72,opacity:0},{y:0,scale:1,opacity:1,duration:.6,ease:'back.out(1.7)'},1.0);`:''}
tl.fromTo('.gold-line',{x:-240,opacity:0},{x:240,opacity:.8,duration:1.15,ease:'power2.inOut'},.7);
tl.fromTo('.spark',{scale:0,opacity:0},{scale:1,opacity:.9,stagger:.13,duration:.35,repeat:2,yoyo:true,ease:'sine.inOut'},1.12);
window.__timelines['scene-${String(index+1).padStart(2,'0')}']=tl;`;
}

await mkdir('compositions', { recursive: true });
for (const [index, scene] of scenes.entries()) {
  const n = String(index + 1).padStart(2, '0');
  const props = `${scene.prop}<img class="gold-line" src="../assets/tiktok/gold-streak.svg"/><i class="spark" style="left:19%;top:52%"></i><i class="spark" style="left:77%;top:61%"></i><i class="spark" style="left:55%;top:71%"></i>`;
  const title = `<h1 class="headline">${scene.title}</h1>`;
  const subtitle = scene.subtitle ? `<p class="subtitle">${scene.subtitle}</p>` : '';
  const layout = index === 2 ? '.phone{left:42px;top:760px;width:520px;height:1040px}.data-pills{right:32px;top:850px}.data-pills b{font-size:30px;padding:19px 22px}' : index === 5 ? '.phone{left:48px;top:660px;width:500px;height:1000px}.folder{left:500px;top:950px;width:470px;height:360px}' : '';
  const markup = `<template><style>${baseCss}${layout}</style><main id="root" data-composition-id="scene-${n}" data-width="${width}" data-height="${height}"><img class="bg" src="../assets/tiktok/night-garden.svg"/><div class="shade"></div><b class="scene-no">0${index + 1}</b>${title}${subtitle}${phoneUi(scene.ui)}${props}<script>${timelineScript(index)}</script></main></template>`;
  await writeFile(`compositions/scene-${n}.html`, `<!doctype html><html lang="es"><head><meta charset="UTF-8"/></head><body>${markup}</body></html>`, 'utf8');
}

const hosts = scenes.map((_, index) => {
  const n = String(index + 1).padStart(2, '0');
  const start = (index * 2.9).toFixed(1);
  return `<div class="scene-slot clip" id="mount-${n}" data-composition-id="scene-${n}" data-composition-src="compositions/scene-${n}.html" data-start="${start}" data-duration="3.2" data-track-index="1" data-width="${width}" data-height="${height}"></div>`;
}).join('\n');

const sfxCues = [
  ...[0, 2.9, 5.8, 8.7, 11.6, 14.5].map((start, index) => ({
    id: `whoosh-${index + 1}`, src: '.media/audio/sfx/sfx_005.mp3', start: start + .32, duration: .6, track: 11, volume: .24,
  })),
  { id: 'button-upload', src: '.media/audio/sfx/sfx_003.mp3', start: 4.35, duration: .4, track: 12, volume: .34 },
  { id: 'ai-sparkle', src: '.media/audio/sfx/sfx_004.mp3', start: 6.9, duration: .85, track: 13, volume: .24 },
  { id: 'search-tap', src: '.media/audio/sfx/sfx_003.mp3', start: 9.56, duration: .4, track: 12, volume: .28 },
  { id: 'result-chime', src: '.media/audio/sfx/sfx_002.mp3', start: 12.62, duration: 1.1, track: 14, volume: .22 },
  { id: 'cta-tap', src: '.media/audio/sfx/sfx_003.mp3', start: 15.7, duration: .4, track: 12, volume: .36 },
  { id: 'folder-chime', src: '.media/audio/sfx/sfx_002.mp3', start: 15.18, duration: 1.1, track: 14, volume: .2 },
].map(cue => `<audio id="${cue.id}" class="clip" data-audio-group="sfx" data-start="${cue.start.toFixed(2)}" data-duration="${cue.duration.toFixed(2)}" data-track-index="${cue.track}" data-volume="${cue.volume}" src="${cue.src}"></audio>`).join('\n');

const voiceStarts = { 'vo-01': .12, 'vo-02': 3.02, 'vo-03': 5.92, 'vo-04': 8.82, 'vo-05': 11.72, 'vo-06': 14.62 };
let voiceClips = '';
try {
  const audioMetaRaw = await readFile('audio_meta.json', 'utf8');
  const audioMeta = JSON.parse(audioMetaRaw.replace(/^\uFEFF/, ''));
  voiceClips = (audioMeta.voices ?? []).map(voice => {
    const start = voiceStarts[voice.id];
    if (start === undefined || !voice.path || !voice.duration_s) return '';
    return `<audio id="${voice.id}" class="clip" data-audio-group="voiceover" data-start="${start}" data-duration="${voice.duration_s.toFixed(3)}" data-track-index="20" data-volume="1" src="${voice.path}"></audio>`;
  }).filter(Boolean).join('\n');
} catch {}

const main = `<!doctype html><html lang="es"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${width},height=${height}"/><title>Minha Pasta — TikTok Motion Test</title><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:#07140f}#main{position:relative;width:${width}px;height:${height}px;overflow:hidden}.scene-slot{position:absolute;inset:0}</style></head><body><main id="main" data-composition-id="main" data-start="0" data-duration="18" data-width="${width}" data-height="${height}">${hosts}<hf-audio-group id="sfx" data-label="Sound Effects"></hf-audio-group><hf-audio-group id="music" data-label="Music"></hf-audio-group><hf-audio-group id="voiceover" data-label="Narration"></hf-audio-group><audio id="music-bed" class="clip" data-audio-group="music" data-start="0" data-duration="18" data-track-index="10" src=".media/audio/bgm/bgm_001.wav"></audio>${sfxCues}${voiceClips}</main><script>window.__timelines=window.__timelines||{};window.__timelines.main=gsap.timeline({paused:true});</script></body></html>`;
await writeFile('index.html', main, 'utf8');
const meta = { id: 'minha-pasta-tiktok-motion-test', name: 'Minha Pasta - TikTok Motion Test' };
await writeFile('meta.json', `${JSON.stringify(meta, null, 2)}\n`, 'utf8');
console.log('Built six modular 1080x1920 scenes with independent assets and element motion.');
