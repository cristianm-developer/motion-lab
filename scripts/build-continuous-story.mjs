import { writeFile } from 'node:fs/promises';

const width = 1080;
const height = 1920;
const duration = 18;
const beats = [
  { n: '01', start: .08, exit: 2.25, enterX: -360, leaveX: -400, title: 'Está procurando esse documento de novo?' },
  { n: '02', start: 2.4, exit: 4.8, enterX: 390, leaveX: 420, title: 'Guarde na Minha Pasta.' },
  { n: '03', start: 4.95, exit: 7.46, enterX: -390, leaveX: -420, title: 'A IA organiza suas informações.' },
  { n: '04', start: 7.58, exit: 9.08, enterX: 420, leaveX: 460, title: 'Pesquise pelo que você lembra.' },
  { n: '05', start: 9.2, exit: 12.5, enterX: -400, leaveX: -430, title: 'E pronto, encontrou.' },
  { n: '06', start: 12.62, exit: null, enterX: 380, leaveX: 0, title: 'Guarde seus documentos.' },
];

const folderIcon = `<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M3 10a6 6 0 0 1 6-6h17l7 7h22a6 6 0 0 1 6 6v25a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z" fill="#e9a33e" stroke="#ffd17e" stroke-width="3"/><path d="M5 19h54" stroke="#ffdd9d" stroke-width="3" opacity=".75"/></svg>`;
const fileIcon = `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M8 2h20l12 12v38H8z" fill="#ece8dc" stroke="#fff4dd" stroke-width="2"/><path d="M28 2v13h12" fill="#d6d2c8" stroke="#fff4dd" stroke-width="2"/><path d="M13 29h19M13 36h19M13 43h14" stroke="#90958d" stroke-width="3"/><path d="M14 16h8" stroke="#e54a3b" stroke-width="5"/></svg>`;
const stateMarkup = [
  `<div class="ui-state" id="state-01"><div class="state-label">Seus documentos</div><div class="folder-row row-a"><i>${folderIcon}</i><span>Documentos</span><b>›</b></div><div class="folder-row row-b"><i>${folderIcon}</i><span>Contas</span><b>›</b></div><div class="folder-row row-c"><i>${folderIcon}</i><span>Pessoais</span><b>›</b></div><div class="folder-row row-d"><i>${folderIcon}</i><span>Otros</span><b>›</b></div></div>`,
  `<div class="ui-state" id="state-02"><div class="upload-zone"><div class="cloud-icon">⇧</div><b>Enviar documento</b><small>PDF · JPG · PNG</small></div><div class="file-chip upload-file"><i>${fileIcon}</i><span>Conta de luz<br/><small>conta_outubro.pdf</small></span><b>×</b></div><img class="upload-button" src="assets/tiktok/storybook/upload-button-screen-v2.svg" alt="Enviar documento"/></div>`,
  `<div class="ui-state" id="state-03"><div class="file-chip ai-file"><i>${fileIcon}</i><span>Conta de luz<br/><small>Conta · outubro</small></span></div><div class="ai-tile"><b>IA</b><span class="orbit orbit-a"></span><span class="orbit orbit-b"></span></div><div class="progress-track"><i></i></div><div class="scan-copy">Analisando documento…</div><div class="scan-step step-a"><i></i> Lendo dados</div><div class="scan-step step-b"><i></i> Identificando tipo</div></div>`,
  `<div class="ui-state" id="state-04"><div class="search-field"><b>⌕</b><span>Qual foi o valor da conta de luz?</span><i>×</i></div><div class="state-label">Resultados da busca</div><div class="memory-chip"><span>luz</span><span>outubro</span><span>valor</span></div><div class="folder-row query-row"><i>${folderIcon}</i><span>Contas</span><b>›</b></div><div class="folder-row personal-row"><i>${folderIcon}</i><span>Pessoais</span><b>›</b></div></div>`,
  `<div class="ui-state" id="state-05"><div class="state-label">Resultado encontrado</div><div class="found-file"><i>${fileIcon}</i><span><b>Conta de luz — Outubro</b><small>scan_2026_11_27.pdf</small></span><b class="check-small">✓</b></div><div class="screen-paper"><b>Conta de luz</b><i></i><i></i><label>Valor <strong>R$ 98,40</strong></label></div></div>`,
  `<div class="ui-state" id="state-06"><div class="state-label">Tudo seguro</div><div class="saved-file"><i>${fileIcon}</i><span><b>Tudo salvo</b><small>Disponível quando precisar</small></span><b class="check-small">✓</b></div><div class="safe-ring"><b>✓</b><span>Documento protegido</span></div></div>`,
];

const titleMarkup = beats.map((beat, i) => `<span class="beat-mark mark-${i + 1}" id="mark-${beat.n}">${beat.n}</span><h1 class="headline headline-${i + 1}" id="headline-${beat.n}">${beat.title}</h1>`).join('\n');

const storyboardProps = `<img id="upload-file-card" class="story-prop" src="assets/tiktok/storybook/invoice-document.svg"/><img id="upload-button-hero" class="story-prop" src="assets/tiktok/storybook/upload-button-hero-v2.svg"/><img id="data-luz-art" class="story-prop" src="assets/tiktok/storybook/pill-luz.svg"/><img id="data-outubro-art" class="story-prop" src="assets/tiktok/storybook/pill-outubro.svg"/><img id="data-valor-art" class="story-prop" src="assets/tiktok/storybook/pill-valor.svg"/><img id="query-bubble-art" class="story-prop" src="assets/tiktok/storybook/query-bubble.svg"/><img id="query-chip-luz" class="story-prop query-chip" src="assets/tiktok/storybook/pill-luz.svg"/><img id="query-chip-outubro" class="story-prop query-chip" src="assets/tiktok/storybook/pill-outubro.svg"/><img id="query-chip-valor" class="story-prop query-chip" src="assets/tiktok/storybook/pill-valor.svg"/><img id="result-receipt" class="story-prop" src="assets/tiktok/storybook/result-receipt.svg"/><img id="cta-art" class="story-prop" src="assets/tiktok/storybook/final-cta.svg"/><img id="story-flare-a" class="story-flare" src="assets/tiktok/storybook/flare.svg"/><img id="story-flare-b" class="story-flare" src="assets/tiktok/storybook/flare.svg"/><img id="story-flare-c" class="story-flare" src="assets/tiktok/storybook/flare.svg"/>`;

const trailDefs = [
  'M -35 1490 C 190 1370 330 1650 500 1510 S 820 1280 1110 1400',
  'M -20 1710 C 170 1580 315 1750 505 1665 S 825 1490 1100 1595',
  'M -30 1280 C 195 1410 310 1250 500 1370 S 810 1590 1110 1450',
  'M -30 1605 C 180 1490 325 1700 510 1575 S 830 1360 1110 1480',
];
const svgTrails = `<svg class="light-trails" viewBox="0 0 ${width} ${height}" aria-hidden="true"><defs>${trailDefs.map((d, i) => `<mask id="erase-mask-${i + 1}" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect x="0" y="0" width="${width}" height="${height}" fill="white"/><path id="eraser-${i + 1}" d="${d}" fill="none" stroke="black" stroke-width="42" stroke-linecap="round"/></mask>`).join('')}</defs>${trailDefs.map((d, i) => `<g mask="url(#erase-mask-${i + 1})"><path class="spline-halo" id="spline-glow-${i + 1}" d="${d}"/><path class="spline-core" id="spline-core-${i + 1}" d="${d}"/></g>`).join('')}<path class="reflection-line reflection-a" d="M-40 1810 C180 1650 380 1850 575 1770 S890 1610 1120 1740"/><path class="reflection-line reflection-b" d="M-30 1170 C200 1260 340 1150 510 1240 S850 1440 1100 1330"/></svg>`;

const sfxCues = [
  ...[.08, 2.4, 4.95, 7.58, 9.2, 12.62].map((start, index) => ({ id: `whoosh-${index + 1}`, src: '.media/audio/sfx/sfx_005.mp3', start: start + .12, duration: .6, track: 11, volume: .22 })),
  { id: 'button-upload', src: '.media/audio/sfx/sfx_003.mp3', start: 3.38, duration: .4, track: 12, volume: .33 },
  { id: 'ai-sparkle', src: '.media/audio/sfx/sfx_004.mp3', start: 5.55, duration: .85, track: 13, volume: .23 },
  { id: 'search-tap', src: '.media/audio/sfx/sfx_003.mp3', start: 8.12, duration: .4, track: 12, volume: .26 },
  { id: 'result-chime', src: '.media/audio/sfx/sfx_002.mp3', start: 10.0, duration: 1.1, track: 14, volume: .2 },
  { id: 'cta-tap', src: '.media/audio/sfx/sfx_003.mp3', start: 14.0, duration: .4, track: 12, volume: .33 },
  { id: 'folder-chime', src: '.media/audio/sfx/sfx_002.mp3', start: 13.2, duration: 1.1, track: 14, volume: .18 },
].map(cue => `<audio id="${cue.id}" class="clip" data-audio-group="sfx" data-start="${cue.start.toFixed(2)}" data-duration="${cue.duration.toFixed(2)}" data-track-index="${cue.track}" data-volume="${cue.volume}" src="${cue.src}"></audio>`).join('\n');

const voiceClips = `<audio id="vo-user" class="clip" data-audio-group="voiceover" data-start="0" data-duration="15.88" data-track-index="20" data-volume="1" src="assets/tiktok/voiceover-user.wav"></audio>`;

const timeline = `window.__timelines=window.__timelines||{};
const tl=gsap.timeline({paused:true});
tl.fromTo('.ambient-glow',{scale:.76,opacity:.09},{scale:1.26,opacity:.45,duration:2.7,ease:'sine.inOut',repeat:5,yoyo:true},0);
tl.fromTo('.ambient-glow.secondary',{scale:1.2,opacity:.04},{scale:.82,opacity:.32,duration:2.3,ease:'sine.inOut',repeat:6,yoyo:true},0);
tl.fromTo('.ambient-dust',{y:28,scale:.6,opacity:0},{y:-42,scale:1.25,opacity:.7,duration:1.4,ease:'sine.inOut',stagger:.12,repeat:12,yoyo:true},0);
tl.fromTo('#phone',{x:230,y:125,scale:.78,rotation:2,rotationY:-.8,opacity:0},{x:0,y:0,scale:1,rotation:-.35,rotationY:-.2,opacity:1,duration:.44,ease:'power4.out'},0);
tl.to('#phone',{x:18,y:-16,scale:1.025,rotation:-.15,rotationY:-.15,duration:.24,ease:'power3.out'},2.25);
tl.to('#phone',{x:-16,y:22,scale:.975,rotation:.15,rotationY:-.25,duration:.24,ease:'power3.out'},4.8);
tl.to('#phone',{x:-285,y:5,scale:1.02,rotation:-.4,rotationY:.35,duration:.32,ease:'power4.inOut'},7.46);
tl.to('#phone',{x:-265,y:-14,scale:.985,rotation:.25,rotationY:.15,duration:.18,ease:'power3.out'},9.08);
tl.to('#phone',{x:-285,y:15,scale:1.01,rotation:-.25,rotationY:.3,duration:.2,ease:'power3.out'},12.5);
${beats.map((beat, i) => `
tl.fromTo('#mark-${beat.n}',{x:${beat.enterX},y:16,scale:.5,rotation:${i % 2 ? 8 : -8},opacity:0},{x:0,y:0,scale:1,rotation:0,opacity:1,duration:.22,ease:'back.out(2)'},${beat.start});
tl.fromTo('#headline-${beat.n}',{x:${beat.enterX * 1.18},y:${i % 2 ? 66 : -60},scale:.7,filter:'blur(12px)',opacity:0},{x:0,y:0,scale:1,filter:'blur(0px)',opacity:1,duration:.22,ease:'back.out(1.6)'},${beat.start + .02});
${i < 5 ? `tl.to(['#headline-${beat.n}','#mark-${beat.n}'],{x:${beat.leaveX * 1.12},y:${i % 2 ? -48 : 38},scale:.78,filter:'blur(6px)',opacity:0,duration:.16,ease:'power4.in'},${beat.exit});` : ''}
`).join('')}
tl.fromTo('#state-01',{x:-28,opacity:0},{x:0,opacity:1,duration:.38,ease:'power3.out'},.24);
tl.fromTo('#state-01 .folder-row',{x:-48,opacity:0},{x:0,opacity:1,duration:.38,stagger:.12,ease:'power3.out'},.42);
tl.to('#state-01',{x:38,opacity:0,duration:.26,ease:'power2.in'},2.25);
tl.fromTo('#state-02',{x:25,opacity:0},{x:0,opacity:1,duration:.34,ease:'power3.out'},2.4);
tl.fromTo('#state-02 .upload-zone',{y:32,scale:.92,opacity:0},{y:0,scale:1,opacity:1,duration:.42,ease:'power3.out'},2.52);
tl.fromTo('#state-02 .upload-file',{x:56,opacity:0},{x:0,opacity:1,duration:.36,ease:'power3.out'},2.92);
tl.fromTo('#state-02 .upload-button',{y:35,scale:.72,opacity:0},{y:0,scale:1,opacity:1,duration:.45,ease:'back.out(1.7)'},3.26);
tl.to('#state-02',{x:-36,opacity:0,duration:.26,ease:'power2.in'},4.8);
tl.fromTo('#state-03',{x:-24,opacity:0},{x:0,opacity:1,duration:.34,ease:'power3.out'},4.95);
tl.fromTo('#state-03 .ai-file',{x:-34,opacity:0},{x:0,opacity:1,duration:.36,ease:'power3.out'},5.07);
tl.fromTo('#state-03 .ai-tile',{scale:.62,rotation:-12,opacity:0},{scale:1,rotation:0,opacity:1,duration:.55,ease:'back.out(1.55)'},5.27);
tl.fromTo('#state-03 .progress-track',{scaleX:0,transformOrigin:'left center'},{scaleX:1,duration:.45,ease:'power2.out'},5.65);
tl.fromTo('#state-03 .scan-step',{x:22,opacity:0},{x:0,opacity:1,duration:.3,stagger:.16,ease:'power3.out'},5.85);
tl.to('#state-03',{y:-28,opacity:0,duration:.25,ease:'power2.in'},7.46);
tl.fromTo('#state-04',{x:34,opacity:0},{x:0,opacity:1,duration:.34,ease:'power3.out'},7.58);
tl.fromTo('#state-04 .search-field',{x:52,scale:.96,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:.4,ease:'power3.out'},7.7);
tl.fromTo('#state-04 .memory-chip span',{y:22,scale:.8,opacity:0},{y:0,scale:1,opacity:1,duration:.32,stagger:.1,ease:'back.out(1.5)'},8.1);
tl.fromTo('#state-04 .folder-row',{x:-34,opacity:0},{x:0,opacity:1,duration:.34,stagger:.1,ease:'power3.out'},8.46);
tl.to('#state-04',{x:52,opacity:0,duration:.24,ease:'power2.in'},9.08);
tl.fromTo('#state-05',{x:-28,opacity:0},{x:0,opacity:1,duration:.34,ease:'power3.out'},9.2);
tl.fromTo('#state-05 .found-file',{y:30,scale:.92,opacity:0},{y:0,scale:1,opacity:1,duration:.4,ease:'back.out(1.45)'},9.36);
tl.fromTo('#state-05 .screen-paper',{x:42,opacity:0},{x:0,opacity:1,duration:.42,ease:'power3.out'},9.72);
tl.fromTo('#state-05 .check-small',{scale:.35,opacity:0},{scale:1,opacity:1,duration:.34,ease:'back.out(1.7)'},9.95);
tl.to('#state-05',{y:-24,opacity:0,duration:.24,ease:'power2.in'},12.5);
tl.fromTo('#state-06',{x:22,opacity:0},{x:0,opacity:1,duration:.38,ease:'power3.out'},12.62);
tl.fromTo('#state-06 .saved-file',{x:-38,opacity:0},{x:0,opacity:1,duration:.4,ease:'power3.out'},12.78);
tl.fromTo('#state-06 .safe-ring',{scale:.72,opacity:0},{scale:1,opacity:1,duration:.52,ease:'back.out(1.45)'},13.13);
tl.fromTo('.subtitle',{x:-70,y:16,opacity:0},{x:0,y:0,opacity:1,duration:.46,ease:'power3.out'},13.05);
tl.fromTo('#invoice',{x:-310,y:40,rotation:-15,scale:.78,opacity:0},{x:0,y:0,rotation:-8,scale:1,opacity:1,duration:.62,ease:'back.out(1.3)'},.4);
tl.to('#invoice',{x:430,y:-80,rotation:2,scale:.5,opacity:0,duration:.7,ease:'power2.inOut'},2.25);
tl.fromTo('#upload-file-card',{x:-300,y:50,rotation:-15,scale:.58,opacity:0},{x:0,y:0,rotation:-6,scale:1,opacity:1,duration:.3,ease:'back.out(1.9)'},2.55);
tl.to('#upload-file-card',{x:190,y:-90,rotation:9,scale:.62,opacity:0,duration:.22,ease:'power3.in'},4.78);
tl.fromTo('#data-luz',{x:-140,scale:.78,opacity:0},{x:0,scale:1,opacity:1,duration:.4,ease:'back.out(1.5)'},5.1);
tl.fromTo('#data-outubro',{x:-175,y:30,scale:.78,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:.4,ease:'back.out(1.45)'},5.32);
tl.fromTo('#data-valor',{x:-115,y:44,scale:.78,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:.4,ease:'back.out(1.55)'},5.54);
tl.to(['#data-luz','#data-outubro','#data-valor'],{x:-85,opacity:0,duration:.24,ease:'power2.in'},7.46);
tl.fromTo('#query-card',{x:240,y:-35,scale:.86,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:.48,ease:'power3.out'},7.72);
tl.fromTo('#query-tags span',{y:26,scale:.75,opacity:0},{y:0,scale:1,opacity:1,duration:.3,stagger:.1,ease:'back.out(1.5)'},8.05);
tl.to('#query-card',{x:170,y:-24,opacity:0,duration:.25,ease:'power2.in'},9.08);
tl.fromTo('#folder-check',{scale:.3,opacity:0},{scale:1,opacity:1,duration:.42,ease:'back.out(1.7)'},13.2);
tl.fromTo('#cta',{y:70,scale:.7,opacity:0},{y:0,scale:1,opacity:1,duration:.54,ease:'back.out(1.65)'},13.52);
${trailDefs.map((_, i) => {
  const drawStarts = [.22, 3.62, 7.42, 12.82];
  const drawDurations = [.72, .76, .7, .74];
  const eraseStarts = [1.62, 5.72, 8.92, 15.15];
  const eraseDurations = [.52, .5, .52, .54];
  return `(() => {const length=document.getElementById('spline-core-${i + 1}').getTotalLength();tl.set(['#spline-core-${i + 1}','#spline-glow-${i + 1}'],{strokeDasharray:length,strokeDashoffset:length},0);tl.set('#eraser-${i + 1}',{strokeDasharray:length,strokeDashoffset:length},0);tl.to(['#spline-core-${i + 1}','#spline-glow-${i + 1}'],{strokeDashoffset:0,duration:${drawDurations[i]},ease:'power2.out'},${drawStarts[i]});tl.to('#eraser-${i + 1}',{strokeDashoffset:0,duration:${eraseDurations[i]},ease:'power2.in'},${eraseStarts[i]});})();`;
}).join('\n')}
tl.fromTo('.reflection-line',{opacity:.08},{opacity:.24,duration:4,ease:'sine.inOut',repeat:3,yoyo:true},0);
tl.fromTo('#upload-button-hero',{x:-280,y:70,rotation:-12,scale:.52,opacity:0},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.32,ease:'back.out(2)'},3.28);
tl.to('#upload-button-hero',{x:-180,y:-80,rotation:10,scale:.56,opacity:0,duration:.24,ease:'power3.in'},4.82);
tl.fromTo('#data-luz-art',{x:-300,rotation:-14,scale:.5,opacity:0},{x:0,rotation:0,scale:1,opacity:1,duration:.28,ease:'back.out(2)'},5.08);
tl.fromTo('#data-outubro-art',{x:-330,y:28,rotation:12,scale:.5,opacity:0},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.28,ease:'back.out(2)'},5.3);
tl.fromTo('#data-valor-art',{x:-280,y:55,rotation:-12,scale:.45,opacity:0},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.28,ease:'back.out(2)'},5.52);
tl.to(['#data-luz-art','#data-outubro-art','#data-valor-art'],{x:-220,y:-30,scale:.6,opacity:0,duration:.19,ease:'power3.in'},7.46);
tl.fromTo('#query-bubble-art',{x:360,y:60,rotation:9,scale:.64,opacity:0},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.32,ease:'back.out(1.9)'},7.7);
tl.fromTo('#query-chip-luz',{x:230,rotation:10,scale:.55,opacity:0},{x:0,rotation:0,scale:1,opacity:1,duration:.26,ease:'back.out(2)'},8.08);
tl.fromTo('#query-chip-outubro',{x:280,rotation:-11,scale:.52,opacity:0},{x:0,rotation:0,scale:1,opacity:1,duration:.26,ease:'back.out(2)'},8.24);
tl.fromTo('#query-chip-valor',{x:330,rotation:12,scale:.5,opacity:0},{x:0,rotation:0,scale:1,opacity:1,duration:.26,ease:'back.out(2)'},8.4);
tl.to(['#query-bubble-art','#query-chip-luz','#query-chip-outubro','#query-chip-valor'],{x:260,y:-40,scale:.68,opacity:0,duration:.18,ease:'power3.in'},9.08);
tl.fromTo('#result-receipt',{x:300,y:85,rotation:13,scale:.55,opacity:0},{x:0,y:0,rotation:4,scale:1,opacity:1,duration:.34,ease:'back.out(1.8)'},9.4);
tl.fromTo('#result-arrow',{scaleX:0,transformOrigin:'left center',opacity:0},{scaleX:1,opacity:1,duration:.3,ease:'power3.out'},9.72);
tl.to('#result-receipt',{x:270,y:-60,rotation:14,scale:.66,opacity:0,duration:.22,ease:'power3.in'},12.5);
tl.to('#result-arrow',{scaleX:0,opacity:0,duration:.2,ease:'power3.in'},12.5);
tl.fromTo('#folder-hero',{x:250,y:80,rotation:14,scale:.45,opacity:0},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.34,ease:'back.out(2)'},12.95);
tl.fromTo('#cta-art',{y:145,rotation:6,scale:.55,opacity:0},{y:0,rotation:0,scale:1,opacity:1,duration:.3,ease:'back.out(2)'},13.5);
tl.fromTo('#story-flare-a',{scale:.3,opacity:0},{scale:1.7,opacity:.9,duration:.22,ease:'power3.out'},9.7);
tl.to('#story-flare-a',{scale:.3,opacity:0,duration:.34,ease:'power2.in'},10.05);
tl.fromTo('#story-flare-b',{scale:.35,opacity:0},{scale:1.5,opacity:.85,duration:.2,ease:'power3.out'},13.06);
tl.to('#story-flare-b',{scale:.35,opacity:0,duration:.32,ease:'power2.in'},13.42);
window.__timelines.main=tl;`;

const html = `<!doctype html><html lang="es"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${width},height=${height}"/><title>Minha Pasta — Storyboard motion</title><style>
*{box-sizing:border-box}html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:#07140f}#main{position:relative;width:${width}px;height:${height}px;overflow:hidden;background:#07140f;color:#f8e8d2;font-family:Inter,Arial,Helvetica,sans-serif;isolation:isolate}
.backdrop{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover}.shade{position:absolute;inset:0;z-index:0;background:linear-gradient(180deg,rgba(3,12,8,.04),rgba(3,12,8,.08) 48%,rgba(3,12,8,.34))}.ambient-glow{position:absolute;z-index:1;left:-150px;top:820px;width:780px;height:620px;border-radius:50%;background:radial-gradient(ellipse,#e6a24436,transparent 68%);filter:blur(18px);transform-origin:center}.ambient-glow.secondary{left:610px;top:510px;width:670px;height:750px;background:radial-gradient(ellipse,#398e5a38,transparent 69%)}
.light-trails{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;overflow:visible}.spline-halo{fill:none;stroke:#f3ae4c;stroke-width:30;stroke-linecap:round;stroke-linejoin:round;opacity:.14;filter:blur(11px)}.spline-core{fill:none;stroke:#f4b95d;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;opacity:.58}.reflection-line{fill:none;stroke:#67c889;stroke-width:2;stroke-linecap:round;opacity:.14}.reflection-b{stroke:#d7a64d;stroke-width:1.8}
.ambient-dust{position:absolute;z-index:1;width:8px;height:8px;border-radius:50%;background:#ffcb79;box-shadow:0 0 22px 9px #ffb74a55;opacity:0}.dust-1{left:15%;top:48%}.dust-2{left:84%;top:63%;width:6px;height:6px}.dust-3{left:54%;top:77%;width:5px;height:5px}.dust-4{left:72%;top:42%;width:7px;height:7px}.dust-5{left:26%;top:70%;width:5px;height:5px}.dust-6{left:92%;top:53%;width:4px;height:4px}
.phone{position:absolute;left:30%;top:26%;width:76%;height:64%;z-index:3;opacity:0;transform-origin:55% 50%;filter:drop-shadow(0 34px 42px #0008)}.phone-art{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.phone-ui{position:absolute;left:20%;top:7.7%;width:60%;height:86%;z-index:2;border-radius:76px;overflow:hidden;color:#f7f1e5;padding:18px 32px;background:transparent}.status{position:relative;display:flex;align-items:center;justify-content:space-between;height:38px;font-size:21px;font-weight:650;color:#f0f1e8}.status-icons{letter-spacing:3px;font-size:18px}.app-brand{height:100px;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:750;letter-spacing:-1.2px;text-shadow:0 2px 12px #0008}.brand-mark{position:absolute;left:31px;top:95px;width:32px;height:28px;color:#efaa49}.phone-ui:after{content:"";position:absolute;inset:0;border-radius:76px;pointer-events:none;box-shadow:inset 0 0 34px #0004}
.ui-state{position:absolute;left:30px;right:30px;top:170px;opacity:0}.state-label{font-size:25px;font-weight:720;color:#efe6d8;margin:0 0 18px 2px}.folder-row{height:82px;padding:0 18px;margin:12px 0;border:1.5px solid #ffffff24;border-radius:18px;background:#ffffff0c;display:flex;align-items:center;gap:15px;font-size:25px;box-shadow:0 6px 14px #0002}.folder-row i{width:35px;height:29px;display:block}.folder-row i svg{width:100%;height:100%}.folder-row span{flex:1}.folder-row b{font-size:32px;font-weight:400;color:#e8d8c2}
.upload-zone{height:262px;border:2px dashed #f4e6cd80;border-radius:24px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:11px;background:#ffffff06}.cloud-icon{font-size:70px;line-height:1;color:#f7ead6}.upload-zone b{font-size:28px}.upload-zone small{font-size:20px;color:#c1ccbe}.file-chip{height:86px;display:flex;align-items:center;gap:18px;padding:11px 18px;border-radius:18px;background:linear-gradient(110deg,#13271e,#0d1c15);border:1.5px solid #d5dfcd38;box-shadow:0 10px 24px #0004}.file-chip i{width:42px;height:49px;display:block}.file-chip i svg{width:100%;height:100%}.file-chip span{flex:1;font-size:23px;font-weight:700}.file-chip small{font-size:18px;color:#b7c1b4;font-weight:450}.file-chip>b{font-size:28px;color:#d7ded3;font-weight:400}.upload-file{margin-top:16px}.upload-button{display:block;width:calc(100% - 50px);height:76px;margin:23px 25px 0;object-fit:contain}
.ai-file{margin-bottom:30px}.ai-tile{position:relative;margin:18px auto 26px;width:176px;height:176px;border-radius:37px;display:grid;place-items:center;border:2px solid #ffc66d;background:linear-gradient(145deg,#15281e,#09130e);box-shadow:0 0 40px #edaa4940}.ai-tile b{font-size:64px;color:#fff0d1}.orbit{position:absolute;inset:-13px;border:1px solid #f7be6444;border-radius:50%;transform:rotate(-18deg) scaleX(1.18)}.orbit-b{inset:-26px;transform:rotate(42deg) scaleX(.72);opacity:.55}.progress-track{height:20px;border:2px solid #b6c7b4;border-radius:20px;overflow:hidden;margin:0 12px}.progress-track i{display:block;width:68%;height:100%;background:linear-gradient(90deg,#e89e3b,#f8c26b);box-shadow:0 0 15px #f1aa42}.scan-copy{text-align:center;font-size:22px;margin:13px 0 20px;color:#efe7d9}.scan-step{height:40px;font-size:19px;color:#cfdbce;display:flex;align-items:center;gap:12px;margin:6px 18px}.scan-step i{width:17px;height:17px;border:2px solid #67cd86;border-radius:50%;box-shadow:0 0 9px #6dd99077}
.search-field{height:86px;padding:0 19px;border:2px solid #efb85f;border-radius:50px;background:#081811ed;display:flex;align-items:center;gap:15px;box-shadow:0 0 24px #f1a64433}.search-field b{font-size:43px;font-weight:400}.search-field span{flex:1;font-size:19px;line-height:1.12}.search-field i{font-style:normal;font-size:28px;color:#c8d0c6}.memory-chip{display:flex;gap:10px;margin:23px 0 24px}.memory-chip span{padding:11px 18px;border:1.5px solid #efb458;border-radius:30px;background:#0b1a12;font-size:19px;color:#fff0d8;box-shadow:0 0 15px #f5ad4540}.query-row,.personal-row{height:68px;font-size:22px;margin:9px 0}
.found-file,.saved-file{display:flex;align-items:center;gap:13px;padding:16px 14px;border:2px solid #85d393;border-radius:19px;background:#123422;box-shadow:0 0 21px #6ccd8540}.found-file>i,.saved-file>i{width:35px;height:43px}.found-file>i svg,.saved-file>i svg{width:100%;height:100%}.found-file>span,.saved-file>span{flex:1;font-size:21px}.found-file small,.saved-file small{display:block;margin-top:6px;color:#c7d5c8;font-size:16px}.check-small{width:45px;height:45px;border-radius:50%;display:grid;place-items:center;background:#49aa6d;color:white;font-size:27px;box-shadow:0 0 13px #6ae28a77}.screen-paper{width:78%;height:345px;margin:28px auto 0;padding:24px;border-radius:17px;background:#f3eee5;color:#151a16;box-shadow:0 15px 30px #0007}.screen-paper>b{font-size:25px}.screen-paper>i{display:block;height:12px;margin:25px 0;background:#b7b9b5}.screen-paper label{display:flex;align-items:center;justify-content:space-between;padding:13px 14px;border-radius:12px;background:#c8ebb4;color:#233021;font-size:20px;font-weight:700}.screen-paper strong{font-size:25px}.safe-ring{width:228px;height:228px;margin:48px auto 0;border-radius:50%;border:2px solid #73df91;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:13px;box-shadow:0 0 35px #62d88445,inset 0 0 27px #62d88424}.safe-ring b{width:78px;height:78px;border-radius:50%;display:grid;place-items:center;background:#279356;color:#fff;font-size:49px}.safe-ring span{font-size:18px;color:#cce0d0}
.headline{position:absolute;z-index:7;max-width:860px;margin:0;color:#f8e8d2;font-size:91px;line-height:1.02;font-weight:820;letter-spacing:-.055em;text-shadow:0 8px 32px #020805ba;opacity:0}.headline em{display:inline-block;font-style:italic;color:#11170f;background:linear-gradient(110deg,#f7c16c,#e89838);padding:0 12px 6px;border-radius:12px;box-decoration-break:clone;-webkit-box-decoration-break:clone}.headline-1{left:100px;top:280px;width:850px}.headline-2{right:220px;top:280px;width:760px;text-align:right;font-size:88px}.headline-3{left:100px;top:280px;width:690px;font-size:86px}.headline-4{right:210px;top:280px;width:620px;text-align:right;font-size:85px}.headline-5{left:110px;top:280px;width:530px;font-size:98px}.headline-6{left:110px;top:280px;width:850px;font-size:88px}
.beat-mark{position:absolute;z-index:8;left:110px;top:200px;border-radius:13px;padding:8px 19px;color:#13170f;background:#eaa346;font-size:32px;font-weight:900;box-shadow:0 0 25px #efad4b44;opacity:0}.beat-mark.mark-2,.beat-mark.mark-4{left:auto;right:120px}.subtitle{position:absolute;z-index:7;left:200px;top:500px;width:560px;margin:0;color:#f2e6d2;font-size:40px;line-height:1.22;font-weight:600;text-shadow:0 4px 22px #020805;opacity:0}
.invoice{position:absolute;z-index:5;left:58px;top:900px;width:350px;height:470px;object-fit:contain;filter:drop-shadow(0 24px 30px #0008);opacity:0}.data-pill{position:absolute;z-index:6;left:120px;padding:19px 26px;border:2px solid #f2b554;border-radius:48px;background:#08170fed;color:#fff0d9;font-size:32px;font-weight:750;box-shadow:0 0 27px #f4ad4944;opacity:0}.pill-luz{top:820px}.pill-outubro{top:953px;left:130px}.pill-valor{top:1087px;left:120px}.query-card{display:none;position:absolute;z-index:6;right:60px;top:785px;width:470px;padding:25px 28px;border:2px solid #f0b252;border-radius:39px;background:#0b1b13f2;color:#fff0dd;font-size:31px;line-height:1.22;box-shadow:0 0 30px #f4b65b55;opacity:0}.query-card .magnify{font-size:37px;margin-right:13px}.query-card .query-tags{display:flex;gap:11px;margin-top:20px}.query-card .query-tags span{padding:10px 15px;border-radius:27px;background:#17281d;border:1px solid #eeb656;font-size:20px}.result-arrow{position:absolute;z-index:5;left:354px;top:1172px;width:370px;height:80px;border-top:4px solid #e9a748;border-radius:50%;transform:rotate(-10deg);transform-origin:left center;filter:drop-shadow(0 0 11px #e9a748);opacity:0}.result-arrow:after{content:"";position:absolute;right:-2px;top:-13px;width:22px;height:22px;border-top:4px solid #e9a748;border-right:4px solid #e9a748;transform:rotate(45deg)}
.folder-hero{position:absolute;z-index:5;left:600px;top:900px;width:460px;height:360px;object-fit:contain;filter:drop-shadow(0 0 44px #f4a64288);opacity:0}.cta{position:absolute;z-index:9;left:590px;top:1290px;width:420px;height:110px;border-radius:60px;background:linear-gradient(#ffd080,#e79b3b);display:flex;align-items:center;justify-content:center;gap:17px;color:#15170f;font-size:35px;font-weight:900;box-shadow:0 0 38px #efa94777;opacity:0}.cta span{font-size:42px}.phone-ui .ui-state{pointer-events:none}
</style></head><body><main id="main" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="${width}" data-height="${height}"><img class="backdrop" src="assets/tiktok/night-garden.svg"/><div class="shade"></div><div class="ambient-glow"></div><div class="ambient-glow secondary"></div><div class="ambient-dust dust-1"></div><div class="ambient-dust dust-2"></div><div class="ambient-dust dust-3"></div><div class="ambient-dust dust-4"></div><div class="ambient-dust dust-5"></div><div class="ambient-dust dust-6"></div>${svgTrails}<div id="phone" class="phone"><img class="phone-art" src="assets/tiktok/phone-render.png"/><div class="phone-ui" data-layout-ignore="true"><div class="status"><span>10:24</span><span class="status-icons">▮▮▮ ◉</span></div><div class="app-brand"><span class="brand-mark">${folderIcon}</span>Minha Pasta</div>${stateMarkup}</div></div>${titleMarkup}${storyboardProps}<img id="invoice" class="invoice" src="assets/tiktok/bill-paper.svg"/><div id="data-luz" class="data-pill pill-luz">⚡ luz</div><div id="data-outubro" class="data-pill pill-outubro">▦ outubro</div><div id="data-valor" class="data-pill pill-valor">▤ valor</div><div id="query-card" class="query-card"><span class="magnify">⌕</span>Qual foi o valor da conta de luz?<div id="query-tags" class="query-tags"><span>luz</span><span>outubro</span><span>valor</span></div></div><div id="result-arrow" class="result-arrow"></div><img id="folder-hero" class="folder-hero" src="assets/tiktok/folder-check.svg"/><div id="folder-check" class="signal-check" style="display:none"></div><p class="subtitle">Encontre-os quando precisar.</p><div id="cta" class="cta">Comece grátis <span>→</span></div><hf-audio-group id="sfx" data-label="Sound Effects"></hf-audio-group><hf-audio-group id="music" data-label="Music"></hf-audio-group><hf-audio-group id="voiceover" data-label="Narration"></hf-audio-group><audio id="music-bed" class="clip" data-audio-group="music" data-start="0" data-duration="${duration}" data-track-index="10" src=".media/audio/bgm/bgm_001.wav"></audio>${sfxCues}${voiceClips}</main><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><script>${timeline}</script></body></html>`;

const storyboardStyle = `
#main{perspective:6000px;background:#04110b}
.backdrop{filter:saturate(1.08) brightness(.86)}
.shade{background:linear-gradient(180deg,rgba(2,12,7,.06),rgba(2,12,7,.02) 54%,rgba(2,12,7,.20))}
.phone{left:36%;top:25%;width:70%;height:64%;transform-style:preserve-3d;filter:drop-shadow(0 32px 46px #000b)}
.phone-ui{left:20%;width:60%;font-family:Inter,Arial,sans-serif}
.headline{font-family:Georgia,'Times New Roman',serif;font-weight:600;letter-spacing:-.035em;line-height:.94;color:#f6e6c9;text-shadow:0 5px 28px #000b;max-width:900px}
.headline em{background:none;color:inherit;padding:0;font-style:normal}
.headline-1{left:66px;top:228px;width:510px;font-size:76px;text-align:left}
.headline-2{left:410px;right:auto;top:220px;width:590px;font-size:92px;text-align:right}
.headline-3{left:72px;top:218px;width:790px;font-size:92px;text-align:left}
.headline-4{left:460px;right:auto;top:222px;width:560px;font-size:88px;text-align:left}
.headline-5{left:72px;top:225px;width:370px;font-size:102px;text-align:left}
.headline-6{left:72px;top:230px;width:900px;font-size:92px;line-height:.94;text-align:left}
.beat-mark{left:72px!important;right:auto!important;top:145px!important;padding:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#f5e6c9!important;font-family:Georgia,'Times New Roman',serif;font-size:34px!important;font-weight:500!important;text-shadow:0 2px 14px #0009}
.beat-mark::after{content:'';display:inline-block;vertical-align:middle;width:118px;height:2px;margin-left:18px;background:linear-gradient(90deg,#eeb04a,#eeb04a44);position:relative;top:-4px}
.subtitle{left:730px;top:730px;width:310px;font-family:Georgia,'Times New Roman',serif;font-size:43px;line-height:1.02;font-weight:500;color:#f7e9d1;text-shadow:0 4px 22px #000b}
.invoice{left:40px;top:900px;width:340px;height:470px;filter:drop-shadow(0 20px 32px #0009)}
.data-pill,.query-card,.cta{display:none!important}
.story-prop{position:absolute;z-index:6;object-fit:contain;opacity:0;filter:drop-shadow(0 10px 24px #0008);transform-origin:center center}
#upload-button-hero{left:48px;top:1400px;width:430px;height:130px;z-index:9}
#upload-file-card{left:46px;top:840px;width:290px;height:370px;z-index:7}
#data-luz-art{left:72px;top:850px;width:290px;height:84px}
#data-outubro-art{left:92px;top:958px;width:320px;height:84px}
#data-valor-art{left:72px;top:1066px;width:290px;height:84px}
#query-bubble-art{left:570px;top:930px;width:470px;height:244px;z-index:8}
.query-chip{width:155px;height:56px;z-index:8}
#query-chip-luz{left:575px;top:1192px}
#query-chip-outubro{left:735px;top:1192px}
#query-chip-valor{left:895px;top:1192px}
#result-receipt{left:730px;top:900px;width:300px;height:400px;z-index:7}
.result-arrow{left:390px;top:1255px;width:330px;height:78px;border-top:5px solid #ffc260;filter:drop-shadow(0 0 16px #ffb742);z-index:6}
.result-arrow:after{border-color:#ffc260;border-width:5px;top:-15px}
#folder-hero{left:680px;top:900px;width:350px;height:300px;filter:drop-shadow(0 0 38px #ffb64b99);z-index:7}
#cta-art{left:650px;top:1310px;width:410px;height:112px;z-index:9}
.story-flare{position:absolute;z-index:2;width:190px;height:190px;object-fit:contain;opacity:0;pointer-events:none;filter:drop-shadow(0 0 18px #ffc96e)}
#story-flare-a{left:420px;top:840px}
#story-flare-b{left:600px;top:1280px}
#story-flare-c{left:780px;top:790px}
.spline-halo{stroke:#f4ad46;stroke-width:34;opacity:.2;filter:blur(12px)}
.spline-core{stroke:#ffd078;stroke-width:4.4;opacity:.78}
.reflection-line{stroke-width:2.6;opacity:.24}
`;
const finalHtml = html
  .replace('Encontre-os quando precisar.', 'Encontre-os quando precisar.')
  .replace('</style>', `${storyboardStyle}</style>`)
  .replaceAll('assets/tiktok/night-garden.svg', 'assets/tiktok/storybook/background.png')
  .replaceAll('assets/tiktok/bill-paper.svg', 'assets/tiktok/storybook/invoice-document.svg')
  .replaceAll('assets/tiktok/folder-check.svg', 'assets/tiktok/storybook/folder-saved.svg');
await writeFile('index.html', finalHtml, 'utf8');
await writeFile('meta.json', `${JSON.stringify({ id: 'minha-pasta-continuous-tiktok', name: 'Minha Pasta — Historia continua' }, null, 2)}\n`, 'utf8');
console.log('Built one continuous 1080x1920 composition with a shared phone, 6 evolving beats, foreground UI, and spline draw/erase motion.');
