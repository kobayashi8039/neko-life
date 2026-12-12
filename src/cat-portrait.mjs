import {POSITIONS,URL} from './cat-portrait-data.mjs';
export const PORTRAIT_POSES=Object.freeze(Object.keys(POSITIONS));
export function portraitKey(pose,frame=0){
 if(pose==='walk')return Math.floor(frame/3)%2?'walkB':'walkA';
 return Object.hasOwn(POSITIONS,pose)?pose:'rest';
}
// In a browser, wait for the new atlas for the first frame rather than flashing
// the rejected older face. The original vector code is still a no-Image fixture.
export function portraitPainter(ImageClass=globalThis.Image){
 if(!ImageClass)return ()=>false;
 const art=new ImageClass();let ready=false,failed=false;
 art.onload=()=>{ready=art.naturalWidth>0};
 art.onerror=()=>{failed=true;};
 art.src=URL;
 if(art.complete&&art.naturalWidth>0)ready=true;
 return (ctx,pose,frame,x,y,w,h)=>{
  if(failed)return false;
  if(!ready)return true;
  const slot=POSITIONS[portraitKey(pose,frame)];
  ctx.drawImage(art,...slot,x,y,w,h);return true;
 };
}
