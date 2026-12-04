import fs from 'node:fs/promises';
const navy='#0B1734', ivory='#F4E7CA', ivoryLight='#FFF2D5', gold='#E6B64A', goldLight='#FFD978', cyan='#43C3C8', vermilion='#E5533D';
const E=(id,type,x,y,width,height,strokeColor,backgroundColor,strokeWidth=2,opacity=1,angle=-0.29,extra={})=>({id,type,x,y,width,height,strokeColor,backgroundColor,fillStyle:'solid',strokeWidth,opacity,groupIds:[],angle,...extra});
const routePts=[[0,580],[1808,82],[2070,0],[2450,295],[2900,75],[3600,205],[4140,145]];
const elements=[
 E('field','rectangle',-1200,-1200,6500,3600,navy,navy,1,1,0),
 E('route-halo','line',0,240,4140,580,gold,gold,24,0.15,0,{points:routePts,endArrowhead:null}),
 E('route-ink','line',0,240,4140,580,goldLight,'transparent',7,1,0,{points:routePts,endArrowhead:null}),
 E('route-core','line',0,240,4140,580,ivoryLight,'transparent',1.4,0.88,0,{points:routePts,endArrowhead:null}),
 // Folded-paper bird, placed to meet the previous segment's spark at (1808,322).
 E('bird-back-wing','diamond',1535,274,224,151,ivory,ivory,2,1,-0.12),
 E('bird-wing-fold','diamond',1586,302,142,95,ivoryLight,ivoryLight,1.5,0.95,0.10),
 E('bird-lower-wing','diamond',1664,356,95,122,cyan,cyan,2,1,-0.10),
 E('bird-tail','diamond',1603,364,77,38,vermilion,vermilion,1.5,1,-0.23),
 E('bird-body','diamond',1684,310,113,69,ivory,ivory,2,1,-0.29),
 E('bird-neck-fold','line',1724,319,55,22,ivoryLight,'transparent',3,1,-0.29,{points:[[0,22],[55,2]],endArrowhead:null}),
 E('bird-beak','line',1774,313,34,9,goldLight,'transparent',3,1,0,{points:[[0,9],[34,0]],endArrowhead:null}),
 E('bird-eye','ellipse',1761,322,5,5,navy,navy,1,1,0),
 E('bird-fold-1','line',1560,284,160,109,ivoryLight,'transparent',2,0.95,0,{points:[[0,0],[160,109]],endArrowhead:null}),
 E('bird-fold-2','line',1644,382,65,43,ivoryLight,'transparent',1.8,0.9,0,{points:[[0,43],[65,0]],endArrowhead:null}),
 E('bird-glint','ellipse',1791,312,11,11,goldLight,goldLight,1,0.9,0),
];
const nodes=[{name:'one',x:2070,y:240,at:350},{name:'two',x:2450,y:535,at:1000},{name:'three',x:2900,y:315,at:1650}];
for (const n of nodes) {
  elements.push(E(`node-${n.name}-outer`,`ellipse`,n.x-73,n.y-73,146,146,gold,gold,2,0.27,0,{backgroundColor:'transparent'}));
  elements.push(E(`node-${n.name}-middle`,`ellipse`,n.x-48,n.y-48,96,96,goldLight,'transparent',3,0.44,0));
  elements.push(E(`node-${n.name}-ring`,`ellipse`,n.x-28,n.y-28,56,56,goldLight,'transparent',3,0.8,0));
  elements.push(E(`node-${n.name}-core`,`ellipse`,n.x-11,n.y-11,22,22,goldLight,goldLight,1,1,0));
  elements.push(E(`node-${n.name}-heart`,`ellipse`,n.x-4,n.y-4,8,8,ivoryLight,ivoryLight,1,1,0));
}
const keyframes=[];
for (const targetId of ['route-halo','route-ink','route-core']) {
  keyframes.push({targetId,property:'drawProgress',time:0,value:0.467,easing:'linear'});
  keyframes.push({targetId,property:'drawProgress',time:2400,value:1,easing:'easeInOut'});
}
const birds=['bird-back-wing','bird-wing-fold','bird-lower-wing','bird-tail','bird-body','bird-neck-fold','bird-beak','bird-eye','bird-fold-1','bird-fold-2','bird-glint'];
const path=[{time:0,x:0,y:0},{time:350,x:250,y:-82},{time:1000,x:660,y:213},{time:1650,x:1095,y:-7},{time:2400,x:1720,y:110}];
for (const id of birds) {
 for (const p of path) {
  keyframes.push({targetId:id,property:'translateX',time:p.time,value:p.x,easing:'linear'});
  keyframes.push({targetId:id,property:'translateY',time:p.time,value:p.y,easing:'linear'});
 }
}
for (const n of nodes) {
 for (const kind of ['outer','middle','ring']) {
  const targetId=`node-${n.name}-${kind}`;
  keyframes.push({targetId,property:'opacity',time:0,value:0,easing:'linear'});
  keyframes.push({targetId,property:'opacity',time:n.at,value:kind==='outer'?0.3:kind==='middle'?0.55:0.9,easing:'easeOut'});
  keyframes.push({targetId,property:'opacity',time:n.at+180,value:kind==='outer'?0.22:kind==='middle'?0.35:0.72,easing:'easeInOut'});
 }
}
for (const n of nodes) {
 const targetId=`node-${n.name}-core`, heartId=`node-${n.name}-heart`;
 for (const id of [targetId,heartId]) {
  keyframes.push({targetId:id,property:'opacity',time:0,value:0,easing:'linear'});
  keyframes.push({targetId:id,property:'opacity',time:n.at,value:1,easing:'easeOut'});
 }
 keyframes.push({targetId,property:'scaleX',time:n.at,value:0.65,easing:'easeOut',scaleOrigin:'center'});
 keyframes.push({targetId,property:'scaleX',time:n.at+180,value:1,easing:'easeOut',scaleOrigin:'center'});
 keyframes.push({targetId,property:'scaleY',time:n.at,value:0.65,easing:'easeOut',scaleOrigin:'center'});
 keyframes.push({targetId,property:'scaleY',time:n.at+180,value:1,easing:'easeOut',scaleOrigin:'center'});
}
const payload={elements,keyframes,duration:2400,clipStart:0,clipEnd:2400,cameraFrame:{x:960,y:540,width:1920,aspectRatio:'16:9'}};
await fs.writeFile('create_scene.json',JSON.stringify(payload,null,2));
console.log(JSON.stringify({elements:elements.length,keyframes:keyframes.length,clip:[0,2400],camera:payload.cameraFrame}));
