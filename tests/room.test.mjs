import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/room.mjs',import.meta.url),'utf8');
test('all actions render without mutating life state; reduced motion and cleanup',()=>{
 const methods=['fillRect','clearRect','beginPath','moveTo','lineTo','stroke','fill','ellipse','scale','translate','rotate','save','restore','clip','rect','drawImage','setTransform'];
 const ctx=()=>{const c={};for(const k of methods)c[k]=(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),k)};for(const k of ['createLinearGradient','createRadialGradient'])c[k]=()=>({addColorStop(v){assert.ok(v>=0&&v<=1)}});return c};
 let queued=null,reduced=false,created=0;
 const document={createElement(){created++;return{width:0,height:0,getContext:ctx}}};
 class Path2D{constructor(d){assert.equal(typeof d,'string');assert.doesNotMatch(d,/NaN|undefined|Infinity/)}}
 const init=new Function('document','Path2D','matchMedia','requestAnimationFrame','cancelAnimationFrame',source.replace('export function room','function room')+'\nreturn room')(document,Path2D,()=>({matches:reduced}),cb=>{queued=cb;return 1},()=>{queued=null});
 const s={action:'rest',food:70,water:80};const canvas={getContext:ctx};
 let env={phase:'night',weather:'rain',rain:true,light:0};const stop=init(canvas,()=>s,()=>env);let ms=0;
 for(const action of ['rest','sleep','eat','drink','hide','play','approach','groom','watch','toilet','invalid']){
  s.action=action;const snapshot=JSON.stringify(s);
  for(let i=0;i<180;i++){const cb=queued;queued=null;cb(ms+=34)}
  assert.equal(JSON.stringify(s),snapshot);
 }
 for(const phase of ['dawn','day','dusk','night'])for(const weather of ['clear','cloudy','rain']){env={phase,weather,rain:weather==='rain',light:phase==='day'?1:0};queued(ms+=34)}
 assert.deepEqual([canvas.width,canvas.height],[540,420]);
 assert.ok(created<=6+9*12,'bounded sprite cache');
 reduced=true;queued(ms+=34);stop();assert.equal(queued,null);
});
