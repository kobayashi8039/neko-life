// Small, procedural depth accents in the renderer's 360×280 coordinate space.
// Room details are painted once into the cached furnishing layer.
const vine = [
 [114,5,118,16], [118,16,123,22], [123,22,121,30], [121,30,125,36],
 [125,36,130,42], [130,42,129,51], [129,51,132,58],
];
const leaves = [
 [116,10,-1,6,3],[119,17,1,7,4],[122,23,-1,8,4],[121,28,1,5,3],
 [124,34,-1,7,4],[127,39,1,7,3],[130,44,-1,6,3],[129,49,1,5,3],
 [131,54,-1,5,2],[132,58,1,5,3],
];

export function paintRoomDepth(g,{r,p,e,l}){
 // A dark recess below the sill makes the front edge read as a separate plane.
 for(const [x,w] of [[93,19],[130,42],[190,49],[251,16]]){
  r(x,149,w,1,'#1c1a30a0');
  r(x+1,143,w-2,.7,'#f3cda368');
 }
 // Trailing foliage lies in front of the glass: lamp-lit near edges and cool
 // undersides against the distant window. Kept to one corner to frame the cat.
 r(105,3,18,4,'#3b302e');
 r(106,4,16,1,'#c39871');
 for(const [x,y,X,Y] of vine)l(x,y,X,Y,'#263b35',1.55);
 for(const [x,y,d,w,h] of leaves){
  const X=x+d*w;
  p(`M${x} ${y} Q${x+d*w*.6} ${y-h*1.6} ${X} ${y-h} Q${X+d} ${y+h*.35} ${x} ${y+1}Z`,'#435c4e','#263a38',.6);
  l(x,y,X,y-h,'#9b9d6388',.65);
  r(X-d,y-h,1,.65,'#bdb17c99');
 }
 // A small foreground cushion tuck and two cool edge lights on the sofa leg.
 p('M293 167Q305 172 329 169L327 173Q310 177 296 173Z','#38324751');
 l(278,191,278,197,'#b9948280',.65);
 l(350,191,350,195,'#8994b477',.65);
 e(289,197,6,1,'#d3a37428');
}

export function paintGlassDepth({p,l},phase){
 // Draw only inside the existing window clip, behind the mullions.
 const night=phase==='night';
 const reflected=night?'#c7d1ff10':'#eff8fc20';
 p('M101 9H109L156 79H148Z',reflected);
 p('M184 80H189L226 142H219Z',reflected);
 p('M246 9H250L268 41V47Z',reflected);
 l(94,10,94,140,night?'#bac9ea44':'#e4edf345',.7);
 l(266,10,266,140,night?'#7ea1cd3d':'#ecf3fa47',.7);
}

export function paintFeatherWand({e,l,p},{x=259,y=251,angle=0,gold=false}={}){
 // Optional replacement for the cached ground wand; drive only during the
 // author's existing play state and use this same primitive at rest.
 const c=Math.cos(angle),s=Math.sin(angle);
 const point=(dx,dy)=>[x+dx*c-dy*s,y+dx*s+dy*c];
 const path=(opcode,coords)=>opcode+coords.map(([u,v])=>point(u,v).join(' ')).join(' ');
 const stem=(u,v,U,V,color,width)=>l(...point(u,v),...point(U,V),color,width);
 e(x,y+1,7,1.7,'#392c433d');
 stem(9,-1,32,-28,'#533d49',2.7);
 stem(10,-2,32,-29,'#c79b75',1.35);
 stem(0,0,9,-1,'#e8c4a6',.8);
 p(path('M',[[0,0]])+path('Q',[[-10,-15],[-18,-6]])+path('Q',[[-17,0],[0,0]])+'Z',gold?'#d69c5f':'#ad7287','#68526b',.6);
 p(path('M',[[0,0]])+path('Q',[[-13,-8],[-23,3]])+path('Q',[[-15,9],[0,0]])+'Z',gold?'#ffe0a4':'#e7c3c1','#886980',.6);
 stem(-20,4,0,0,'#f4dacb',.7);
 const [tipX,tipY]=point(0,0);
 e(tipX,tipY,1.45,1.35,'#edbf88');
}
