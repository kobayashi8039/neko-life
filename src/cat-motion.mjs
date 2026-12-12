// Art only. Coordinates are the old 144×104 sprite plane, with the paws
// anchored at y=0. All offsets are local to the cat, never to game state.
export const CAT_POSES = Object.freeze([
  'rest', 'sleep', 'sit', 'walk', 'stretch', 'groom', 'eat', 'drink',
  'stalk', 'pounce', 'land', 'swat'
]);
const TAU = Math.PI * 2;
const band = (u) => Math.sin(Math.PI * u);
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const mix = (a,b,u) => a+(b-a)*u;

export function sampleCatPlay(seconds, reduced = false) {
  if (reduced) return {pose:'rest', frame:0, dx:0, lift:0};
  const t = (Number.isFinite(seconds) ? Math.max(0,seconds) : 0) % 4.4;
  let pose, u, dx = 0, lift = 0;
  if (t < .95) {
    pose = 'stalk';
    u = t/.95;
    dx = -5*band(u);
  } else if (t < 1.87) {
    u = (t-.95)/.92;
    if (u < .70) {
      pose = 'pounce';
      u /= .70;
      dx = 12*Math.sin(Math.PI*u*.5);
      lift = 16*band(u);
    } else {
      pose = 'land';
      u = (u-.70)/.30;
      dx = 6*(1+Math.cos(Math.PI*u));
    }
  } else if (t < 3.40) {
    pose = 'swat';
    u = (t-1.87)/1.53;
    dx = 3*band(u);
  } else {
    pose = 'rest';
    u = (t-3.40);
  }
  return {pose, frame:clamp(Math.floor(u*12),0,11), dx, lift};
}

const palette = Object.freeze({
  line:'#292d43', deep:'#34415a', shade:'#4a5673', coat:'#687795',
  silver:'#9ba9c1', ear:'#927a8e',
  pupil:'#243741', iris:'#b1ca7b', sparkle:'#fff0d4'
});

// Axes: x points from rump toward muzzle; y=0 is the standing paw line.
// Each leg has an upper joint and a separately drawn tapered forearm/hock.
// Far legs are under the torso; near legs overlap their shoulder/haunch.
function legsFor(pose,u) {
  if (pose === 'sleep') return [];
  if (pose === 'rest') return [
    {x:-21,y:-15,kx:-16,ky:-5,px:-9,py:1,hind:true,far:true},
    {x:15,y:-19,kx:20,ky:-7,px:24,py:1,far:true},
    {x:-28,y:-18,kx:-21,ky:-7,px:-12,py:2,hind:true},
    {x:17,y:-18,kx:19,ky:-5,px:28,py:3},
  ];
  if (pose === 'sit' || pose === 'groom') return [
    {x:0,y:-27,kx:6,ky:-12,px:9,py:0,far:true},
    {x:-15,y:-16,kx:-8,ky:-6,px:-8,py:2,hind:true},
    {x:6,y:-26,kx:8,ky:-14,px:15,py:2},
  ];
  const legs=[];
  for (let i=0;i<4;i++) {
    const far=i<2, hind=i%2===0;
    const x=(hind?-27:21)+(far?3:0), ground=far?-1:2;
    let y=hind?-25:-28, px=x+(hind?3:0), py=ground;
    if (pose === 'walk') {
      // Four-beat gait: each planted paw travels backwards, each swinging
      // paw travels ahead while lifting; left/right and fore/hind are staggered.
      const v=(u+[.5,.75,0,.25][i])%1;
      if(v<.68) px+=mix(8,-9,v/.68);
      else {
        const swing=(v-.68)/.32;
        px+=mix(-9,8,swing);
        py-=7*band(swing);
      }
      y += 1.15*Math.cos(TAU*u+(hind?1:0));
    }
    if(pose==='eat'||pose==='drink') {y+=3;if(!hind)px+=3;}
    if(pose==='stretch') {
      if(!hind){y+=11;px+=18+(far?0:4);}
      else{y-=1;px-=4;}
    }
    if(pose==='stalk'||pose==='land'){
      y+=pose==='land'?12:9+3*band(u);
      if(!hind)px+=pose==='land'?10:4;
      else px-=4;
    }
    if(pose==='pounce'){
      y+=4;
      if(hind){
        px+=mix(-15,9,u)+(far?4:0);
        py-=mix(1,16,u);
      } else {
        px+=mix(16,30,u)+(far?-8:0);
        py-=mix(10,1,u);
      }
    }
    if(pose==='swat'&&!far&&!hind){
      const swing=Math.sin(TAU*u)**2;
      px+=28*swing;py-=11*swing;
    }
    legs.push({x,y,kx:mix(x,px,hind?.57:.42)+(hind?6:-2),
      ky:mix(y,py,hind?.50:.52),px,py,hind,far});
  }
  return legs;
}
function drawLeg({p,l},a) {
  const {x,y,kx,ky,px,py,hind,far}=a;
  const wide=hind?7.5:5.3,wrist=hind?3.7:3.2;
  const inner=far?palette.shade:palette.coat;
  p(`M${x-wide} ${y} Q${x-2} ${y-6} ${x+wide} ${y+1}
     Q${kx+6} ${ky-4} ${kx+4} ${ky} Q${px+2} ${py-7} ${px+3} ${py-3}
     Q${px+8} ${py-3} ${px+7} ${py+1} Q${px+4} ${py+4} ${px-wrist} ${py+3}
     Q${px-5} ${py} ${px-4} ${py-4} Q${kx-4} ${ky+3} ${kx-5} ${ky}
     Q${x-wide-3} ${y+6} ${x-wide} ${y}Z`, inner,palette.line,far?.8:1.2);
  if(!far){
    l(kx-3,ky-2,px-2,py-3,'#adbac777',.8);
    l(px+3,py+1,px+3.5,py+2.7,'#36445f',.6);
  }
}

function profile(pose,u){
  // Rump, spine, ribcage and neck form one coherent silhouette. Near
  // shoulder and haunch get separate volume instead of a generic oval.
  switch(pose){
    case 'sleep': return {body:'M-43 -8Q-47 -27 -29 -30Q-6 -34 13 -25Q33 -20 36 -5Q38 4 19 6H-30Q-41 4 -43 -8Z',hx:25,hy:-11,angle:.33,headScale:.82};
    case 'rest': return {body:'M-43 -7Q-46 -22 -26 -25Q-12 -29 5 -25Q29 -30 35 -13Q35 -4 24 -1Q0 4 -27 2Q-39 3 -43 -7Z',hx:28,hy:-12,angle:.16,headScale:.93};
    case 'sit': case 'groom': return {body:'M-31 -1Q-33 -17 -19 -29Q-12 -35 -5 -46Q13 -48 22 -32Q24 -22 15 -12L14 -4Q8 7 -15 6Q-28 7 -31 -1Z',hx:10,hy:-40,angle:pose==='groom'?-.23+.14*Math.sin(TAU*u):-.035,headScale:.92};
    case 'eat': case 'drink': return {body:'M-40 -18Q-44 -32 -27 -38Q-7 -41 9 -33Q22 -33 29 -25L39 -18Q42 -10 34 -7Q23 -6 16 -17Q3 -10 -18 -13Q-37 -10 -40 -18Z',hx:35,hy:-12+2*Math.cos(TAU*u),angle:.28+.09*Math.sin(TAU*u),headScale:.83};
    case 'stretch': return {body:'M-43 -17Q-45 -33 -27 -39Q-18 -42 -10 -32Q2 -25 18 -19Q32 -19 36 -10L37 -4Q20 -5 13 -6Q-10 -11 -20 -12Q-37 -8 -43 -17Z',hx:35,hy:-16,angle:.17,headScale:.88};
    case 'stalk': return {body:`M-42 -12Q-45 -28 -30 -30Q-20 ${-35-2*band(u)} -7 -27Q8 -24 22 -26Q36 -24 39 -13Q33 -4 18 -8Q1 -8 -17 -10Q-31 -5 -42 -12Z`,hx:35,hy:-15,angle:.13,headScale:.89};
    case 'pounce': return {body:'M-46 -15Q-45 -29 -27 -34Q-13 -37 4 -32Q18 -39 34 -34Q42 -30 41 -21Q36 -12 22 -14Q9 -10 -14 -13Q-28 -9 -46 -15Z',hx:36,hy:-31,angle:-.10,headScale:.89};
    case 'land': return {body:`M-40 -16Q-43 -31 -26 -34Q-15 -37 4 -29Q24 -26 36 -16Q40 -9 32 -6Q21 -4 10 -10Q-11 -11 -21 -11Q-38 -9 -40 -16Z`,hx:36,hy:-15,angle:.25-.18*u,headScale:.86};
    case 'swat': return {body:'M-42 -13Q-42 -31 -28 -36Q-15 -41 1 -33Q18 -39 31 -32Q39 -29 40 -21Q35 -12 24 -12Q10 -9 -13 -13Q-31 -8 -42 -13Z',hx:33,hy:-29,angle:-.06+.10*Math.sin(TAU*u),headScale:.91};
    default: {
      const sway=Math.sin(TAU*u)*1.1;
      return {body:`M-43 -16Q-46 -31 -29 -37Q-15 -42 -4 ${-36+sway}Q7 -33 16 -38Q32 -41 38 -32Q44 -27 39 -21Q33 -12 24 -14Q7 -8 -11 -14Q-22 -11 -32 -11Q-41 -11 -43 -16Z`,hx:32,hy:-34+sway,angle:-.045,headScale:.89};
    }
  }
}

export function catSprite(pose,frame,{surface,painter,rng,scale=1.5}){
  if(!CAT_POSES.includes(pose))pose='rest';
  frame=Number.isFinite(frame)?Math.floor(frame):0;
  frame=((frame%12)+12)%12;
  const u=frame/12, {body,hx,hy,angle,headScale}=profile(pose,u);
  const canvas=surface(216,156),g=canvas.getContext('2d');
  g.scale(scale,scale);g.translate(72,83);
  const brush=painter(g),{r,p,e,l,grad}=brush,R=rng(772);
  const isLow=pose==='sleep'||pose==='rest';
  g.save();
  // Far tail, then far limbs, then torso, then near haunch/foreleg.
  const sway=Math.sin(TAU*u)*(pose==='swat'?9:4);
  const seated=pose==='sit'||pose==='groom';
  const tail=seated
    ? `M-23 0Q-39 3 -46 -3Q-49 ${-8+sway} -43 ${-13+sway}
       Q-40 ${-16+sway} -35 ${-12+sway}`
    : isLow
      ? `M-32 -8Q-54 -6 -58 3Q-60 ${13+sway*.18} -22 9Q-11 8 -8 4`
      : `M-35 -20Q-54 -14 -61 -23Q-69 ${-34+sway} -53 ${-39+sway}Q-50 ${-40+sway} -48 ${-37+sway}`;
  p(tail,null,palette.line,9.2);
  p(tail,null,palette.shade,7);
  p(tail,null,'#a4b0c454',2);
  const legs=legsFor(pose,u);
  for(const a of legs)if(a.far)drawLeg(brush,a);
  const breath=(isLow?.65:pose==='stalk'?.25:0)*Math.sin(TAU*u);
  g.save();g.translate(0,breath);
  p(body,grad(-12,-47,11,12,[[0,palette.silver],[.45,'#8291ab'],[.75,palette.coat],[1,palette.shade]]),palette.line,1.4);
  g.save();g.clip(new Path2D(body));
  for(let i=0;i<150;i++){
    const x=-45+R()*89,y=-46+R()*54,w=.65+R()*2.1;
    r(x,y,w,.48,['#eff1f02b','#22355042','#bbd0eb28','#e8c7af25'][i%4]);
  }
  p(isLow?'M-44 -19Q-22 -30 -10 -23Q7 -21 29 -26':
    'M-39 -26Q-23 -40 -9 -36Q2 -31 18 -38Q30 -41 37 -31',
    null,'#f1d5bd55',1.4);
  p(isLow?'M-31 -10Q-25 -3 -11 -2':
    'M-29 -31Q-43 -21 -30 -14Q-24 -11 -19 -13',null,'#38486288',1.7);
  g.restore();g.restore();
  for(const a of legs)if(!a.far)drawLeg(brush,a);
  if(pose==='sleep'){e(12,3,14,4,palette.shade);e(20,2,9,3,palette.coat);}
  // Wedge head, asymmetric cheeks, tall conical ears and silver fur.
  g.translate(hx,hy+breath);
  g.rotate(angle);g.scale(headScale,headScale);
  const head='M-19 -9L-22 -27Q-23 -30 -19 -28L-8 -20Q1 -23 8 -19L19 -29Q24 -33 23 -27L22 -9Q26 0 19 8Q11 15 2 16Q-7 16 -16 10Q-23 4 -19 -9Z';
  p(head,grad(-15,-26,13,17,[[0,'#aebbd1'],[.51,'#8898b4'],[1,palette.shade]]),palette.line,1.4);
  p('M-20 -25L-10 -19 -18 -11Z',palette.ear,palette.shade,.55);
  p('M21 -26L12 -19 20 -11Z','#a38391',palette.shade,.55);
  p('M-21 -27L-19 -11M21 -27L21 -13M-17 -10Q-13 -16 -8 -17',null,'#e2ccbdab',.8);
  p('M-13 2Q-9 -1 -2 3Q3 0 9 2Q16 3 16 8Q12 14 5 13Q0 16 -8 12Q-13 10 -13 2Z','#a4b0c4');
  const blink=pose==='sleep'||frame===11&&!['pounce','land','swat'].includes(pose);
  for(let i=0;i<2;i++){
    const x=i===0?-8.5:11.4,f=i===0?.84:1;
    g.save();g.translate(x,-2);g.scale(f,f);
    if(blink)p('M-6 0Q0 4 6 0',null,'#3b4860',1.45);
    else{
      p('M-6.6 0Q0 -5 6.4 -.6Q.8 6 -6.6 0Z','#2e3b4e');
      e(.35,.15,4.05,2.85,palette.iris);
      e(.6,.8,3.4,1.6,'#c7d88c');
      e(.72,0,pose==='stalk'||pose==='swat'||pose==='pounce'?2.1:1.22,2.75,palette.pupil);
      r(-1.65,-1.75,1.4,1.25,palette.sparkle);
      r(1.9,1.15,.7,.6,'#e6edd2');
    }
    g.restore();
  }
  p('M-1 7Q2 5 5.5 7L2.8 10Z','#875f77',palette.deep,.55);
  p('M-3 12Q-1 15 2.8 12Q6 14.5 8.4 11.5',null,'#53617c',.72);
  l(2.7,9.5,2.8,12.2,'#53617c',.65);
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const x0=2.5+side*8,y0=7+i*2.05;
    l(x0,y0,2.5+side*(23+i*.5),y0+(i-1)*3,'#e4d0c4b4',.64);
    r(x0-side*1.6,y0,.7,.65,'#55647e');
  }
  if(pose==='groom'){
    p('M-12 19Q-18 13 -15 7Q-11 4 -8 8L-4 17Z',palette.coat,palette.line,.9);
    p('M-11 13L-9 8',null,'#b1bccd',.7);
  }
  if(pose==='drink'&&frame%3===0)r(3,14,1.7,1.7,'#cf9cab');
  g.restore();
  return canvas;
}
