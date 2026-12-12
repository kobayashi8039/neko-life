import {sampleCatPlay} from './cat-motion.mjs?v=0.4.1';
export const PLAY_WINDOW=4.4;
// Pure renderer timeline: one chase or cautious reach, never a perpetual jump.
export function roomPlay(elapsed,path,reduced=false){
 const t=Number.isFinite(elapsed)?Math.max(0,elapsed):0;
 if(t>=PLAY_WINDOW||reduced)return null;
 if(path==='still'){
  if(t<1.4)return {pose:'stalk',frame:0,dx:0,lift:0};
  if(t<2.8)return {pose:'swat',frame:Math.floor((t-1.4)*8),dx:2*Math.sin(Math.PI*(t-1.4)/1.4),lift:0};
  return {pose:'rest',frame:0,dx:0,lift:0};
 }
 const a=sampleCatPlay(t);
 return path==='high'&&a.pose==='pounce'?{...a,lift:a.lift*1.18}:a;
}
// Wand origin is not the feather tip: plume reaches ~18 px to the left.
export function playFeather(path,t=0){
 const age=Number.isFinite(t)?Math.min(PLAY_WINDOW,Math.max(0,t)):0;
 if(path==='still')return {x:276,y:229,angle:0};
 const sway=Math.sin(age*4)*Math.max(0,9-age*2);
 const lift=path==='high'?8+10*Math.abs(Math.sin(age*2.1)):0;
 return {x:278+sway,y:229-lift,angle:sway*.015};
}
