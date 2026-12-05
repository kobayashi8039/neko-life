// NEKO LIFE 0.2 — original procedural 2D pixel artwork.
// All static layers are rasterized once; only rain, light, objects and cat animate.
const W=540,H=420,S=1.5;
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function surface(w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rng(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function painter(g){
 g.imageSmoothingEnabled=false;
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x*S)/S,Math.round(y*S)/S,Math.max(1,Math.round(w*S))/S,Math.max(1,Math.round(h*S))/S)};
 const p=(d,c,stroke=null,width=1)=>{const path=new Path2D(d);if(c){g.fillStyle=c;g.fill(path)}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke(path)}};
 const e=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()};
 const l=(x,y,X,Y,c,w=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.stroke()};
 const grad=(x,y,X,Y,stops)=>{const a=g.createLinearGradient(x,y,X,Y);stops.forEach(([v,c])=>a.addColorStop(v,c));return a};
 const glow=(x,y,rad,stops)=>{const a=g.createRadialGradient(x,y,0,x,y,rad);stops.forEach(([v,c])=>a.addColorStop(v,c));return a};
 return {r,p,e,l,grad,glow};
}
function layer(draw){const c=surface(),g=c.getContext('2d');g.scale(S,S);draw(g,painter(g));return c}
function skyLayer(phase='night'){return layer((g,{r,l,grad,e})=>{
 const R=rng(342),night=phase==='night';const colors={night:['#10192f','#263958','#435577'],dawn:['#667f9f','#cf9a9e','#f6c5a0'],day:['#74a8d2','#b0d5e8','#e1e4d7'],dusk:['#57557e','#b77d92','#efb18b']}[phase];
 r(0,0,360,280,'#151c35');r(88,9,184,145,grad(0,9,0,154,[[0,colors[0]],[.5,colors[1]],[1,colors[2]]]));
 if(phase==='day'||phase==='dawn'||phase==='dusk'){e(phase==='dawn'?118:phase==='dusk'?245:211,phase==='day'?24:64,12,12,phase==='day'?'#fff5d1':'#ffd0a5')}else{e(236,31,9,9,'#dbe2dc');e(240,27,8,8,colors[0]);for(let i=0;i<22;i++)r(94+R()*170,12+R()*52,.7,.7,'#dde4ef99')}
 // Low clouds, distant skyline, illuminated windows, elevated railway.
 for(let i=0;i<165;i++){let x=90+R()*180,y=10+R()*90;r(x,y,5+R()*23,.7,['#27395144','#53618325','#31446344'][i%3])}
 for(let depth=0;depth<3;depth++){
  let x=90;while(x<270){let w=5+R()*15,h=14+R()*73+depth*5,y=148-h;
   r(x,y,w,h,(night?['#34455e','#27364e','#192b42']:phase==='day'?['#8aa1ae','#718a9e','#566e85']:['#80758b','#655d77','#454c68'])[depth]);r(x,y,w,1,['#51607a','#3d516a','#42516a'][depth]);
   if(R()>.6){r(x+w*.6,y-4,1,4,'#60728e');r(x+w*.6,y-5,1,1,'#c78982')}
   for(let yy=y+4;yy<145;yy+=5)for(let xx=x+2;xx<x+w-1;xx+=4)if(R()>.62)r(xx,yy,1.5,2,(night?['#728ea4','#c8a57e','#e4c49b','#617790']:['#9eb0ba','#a9b3bd','#788c9f','#9ba1a8'])[Math.floor(R()*4)]);
   x+=w+1+R()*3;
  }
 }
 for(let y of [131,133,136])l(90,y,270,y,'#72839a55');
 for(let i=0;i<18;i++)r(95+R()*170,130+R()*3,2+R()*4,1,'#d6b79b99');
})}
function interiorLayer(){return layer((g,{r,p,e,l,grad,glow})=>{
 const R=rng(908);
 // Wall and wooden floor, with an actual transparent opening for the skyline.
 r(0,0,360,156,grad(0,0,360,145,[[0,'#453040'],[.35,'#634657'],[.72,'#3c3d54'],[1,'#332c42']]));
 for(let x=0;x<360;x+=36){l(x,0,x,149,'#24233a44');l(x+1,0,x+1,149,'#ab80941d')}
 for(let i=0;i<3800;i++){let x=R()*360,y=R()*150;r(x,y,1+R()*2,.7,['#b68d8b0b','#231c371c','#e2a99b0e'][i%3])}
 g.clearRect(91,9,178,133);
 r(0,149,360,6,'#292437');r(0,149,360,1,'#a77c76');r(0,155,360,125,grad(0,155,0,280,[[0,'#62434b'],[.55,'#8a5e54'],[1,'#523947']]));
 // Perspective boards with staggered joints and grain.
 for(let row=0;row<7;row++){let y=155+Math.pow(row/7,1.45)*125,Y=155+Math.pow((row+1)/7,1.45)*125;
  for(let i=-3;i<10;i++){let x=i*56+(row%2)*24;let X=x+(x-180)*.08;p('M'+x+' '+y+' H'+(x+55)+' L'+(X+58)+' '+Y+' H'+X+'Z',['#91635b','#80564e','#754e4c','#895957','#a16d5b'][Math.floor(R()*5)]);l(x,y,X,Y,'#4b3540');}
  l(0,Y,360,Y,'#49313c');l(0,Y+1,360,Y+1,'#bc8a6c66');
 }
 for(let i=0;i<950;i++){let x=R()*360,y=156+R()*124;l(x,y,x+3+R()*19,y,'#3b273623')}
 // Window wood, sill, curtains, and soft glass reflections.
 r(85,3,190,7,'#211c30');r(85,9,6,135,'#30283d');r(269,9,6,135,'#30283d');r(90,9,2,133,'#9a7372');r(267,9,2,133,'#a67a76');
 r(177,9,6,133,'#41394d');r(177,9,1,133,'#9b8490');r(91,79,178,5,'#42394d');r(91,79,178,1,'#b29798');
 r(81,142,198,4,'#bd8e7b');r(84,146,192,4,'#704952');r(87,150,187,2,'#35273a');
 for(let side of [0,1]){let x=side?258:75;let d=side?1:-1;p('M'+x+' 1 q'+(d*12)+' 68 '+(d*5)+' 101 l'+(d*13)+' 36 h'+(-d*22)+' q'+(-d*6)+' -63 '+(-d*4)+' -137Z','#41364e');for(let i=0;i<5;i++)l(x+d*i*4,5,x+d*(i*4+2),137,['#6c5265','#302c45','#786078','#554357','#322b40'][i]);r(Math.min(x,x+d*16),104,17,2,'#b28b83')}
 // Tall bookshelf, individually shaded books, ornaments and cabinet handles.
 r(5,16,72,139,'#2a2334');r(8,18,65,134,'#5c3d40');r(10,20,61,128,'#2d2536');r(8,18,3,134,'#a5755d');r(70,18,3,134,'#7e5450');
 for(let row=0;row<3;row++){let y=24+row*36,x=13;while(x<65){let w=3+Math.floor(R()*6),h=13+R()*15,c=['#9e695d','#c1a07b','#536c7d','#856c81','#667b6b','#c28672'][Math.floor(R()*6)];r(x,y+29-h,w,h,c);r(x,y+29-h,1,h,'#e1bba34d');r(x+1,y+31-h,w-1,1,'#e5c49e88');if(h>20)r(x+1,y+24,w-2,2,'#302a3d66');x+=w+1}r(10,y+29,60,3,'#a16d56');r(10,y+32,60,2,'#392839')}
 r(12,132,56,16,'#764e49');l(40,132,40,148,'#382c3d');r(33,139,3,1,'#d6af80');r(44,139,3,1,'#d6af80');
 // Framed art and hanging pothos.
 r(292,17,41,33,'#332a3a');r(294,19,36,28,'#af8d77');r(297,22,30,22,'#d6b39b');p('M298 40 l8 -11 7 7 5 -9 8 13Z','#60747a');e(320,27,3,3,'#f4d0a0');
 function plant(x,y,scale,kind=0){g.save();g.translate(x,y);g.scale(scale,scale);
  e(0,9,12,4,'#392b36');p('M-11 -1H11L8 12H-8Z',grad(-11,0,11,0,[[0,'#68474c'],[.4,'#c08a6c'],[1,'#89564e']]));r(-12,-3,24,4,'#cb9575');r(-9,4,1,6,'#e3b18c');
  for(let i=0;i<13;i++){let xx=(R()-.5)*39,yy=-8-R()*35,lean=xx*.4;l(0,-3,lean,yy*.5,'#777c57',1);l(lean,yy*.5,xx,yy,'#a6a170',.8);let w=4+R()*4,h=2+R()*3;g.save();g.translate(xx,yy);g.rotate(xx*.035);p('M0 0 Q'+(-w)+' '+(-h*2)+' '+(-w*1.3)+' 0 Q'+(-w)+' '+h+' 0 0 Q'+w+' '+(-h*2)+' '+(w*1.2)+' -1 Q'+w+' '+h+' 0 0Z',['#556c5c','#819269','#a1a876','#3e675b'][i%4]);l(-w,0,w,0,'#b9b98b66',.6);g.restore()}
  g.restore()
 }
 plant(113,137,.78);plant(252,137,.95);
 // Cat tree with sisal posts and fabric seams.
 e(109,190,39,8,'#3b2c3e77');p('M78 182H140L145 189H75Z','#bc967b');r(75,189,70,3,'#68484b');
 function post(x,y,h){r(x,y,10,h,'#9a785f');r(x,y,2,h,'#d9ad83');for(let yy=y;yy<y+h;yy+=2.5)l(x,yy,x+10,yy-1,'#634b4d88',.7)}
 post(91,160,24);post(123,160,24);post(105,93,40);p('M86 126H131V165H86Z',grad(86,126,131,165,[[0,'#bd9a7c'],[1,'#85645f']]));r(84,124,49,4,'#e1bd97');p('M98 165V148Q98 135 110 135Q123 135 123 148V165Z','#3a2d40');p('M101 165V149Q101 139 110 139Q119 139 119 149V165Z','#201f32');r(86,163,45,2,'#d6a783');
 p('M80 88H135L139 94H76Z','#d8b195');r(76,94,63,3,'#92716b');e(108,89,23,4,'#c8a28b');for(let i=0;i<170;i++){let x=80+R()*55,y=88+R()*7;r(x,y,1,.7,'#f0d1ab44')}
 // Side table and amber lamp.
 e(38,191,36,8,'#39273777');p('M13 147H61L66 154H8Z','#b58268');r(9,154,56,4,'#684249');for(let x of [15,57]){p('M'+x+' 158h5l-1 29h-4Z','#60414a');r(x,158,1,26,'#c08b6b')}
 e(37,148,12,3,'#513641');r(35,116,3,31,'#8e6555');r(36,116,1,30,'#ffd193');p('M25 91H49L59 119Q38 125 15 119Z',grad(15,100,59,116,[[0,'#c28667'],[.35,'#f6d49b'],[.58,'#ffe1a5'],[1,'#c38a65']]));for(let i=0;i<8;i++)l(26+i*3,92,16+i*6,119,'#98635355',.7);p('M15 119Q37 126 59 119L58 121Q37 128 16 121Z','#f9ca8e');e(37,92,12,2,'#ffe2a5');
 // Sofa: perspective, separate upholstered cushions, stitched seams, plaid throw.
 e(320,202,50,12,'#34283c99');p('M279 123Q278 115 287 114H350Q360 114 360 125V182H279Z','#41354d');
 for(let i=0;i<2;i++){let x=282+i*39;p('M'+x+' 124Q'+x+' 119 '+(x+5)+' 119H'+(x+34)+'Q'+(x+38)+' 119 '+(x+38)+' 125V155H'+x+'Z',grad(x,120,x+38,155,[[0,'#93819a'],[.35,'#7c708d'],[1,'#60556f']]));l(x+4,122,x+34,122,'#b6a0ab88');l(x+37,126,x+37,151,'#423b54')}
 p('M275 154H360V181Q360 188 354 189H278Z','#62526d');p('M275 153Q282 150 296 151H360V167H277Z','#a18a9f');r(278,167,82,2,'#53465e');
 p('M267 151Q267 142 275 142H281Q288 144 288 155V190H274Q267 189 267 181Z',grad(267,142,288,190,[[0,'#a18da0'],[.5,'#7b6882'],[1,'#5b4a63']]));l(270,148,270,180,'#c4a7b566');
 r(276,190,5,10,'#513843');r(348,189,5,10,'#493340');p('M311 129l24 -7 13 25 -27 10Z','#b97970');p('M315 130l18 -5 10 20 -21 8Z','#d29a83');for(let i=0;i<6;i++)l(316+i*3,131-i*.6,324+i*3,151-i*.6,'#f3c0a44d');
 p('M347 153H360V198L348 193Z','#8c9b9b');for(let y=155;y<194;y+=5)l(347,y,360,y,'#d2c7ad66');for(let x=350;x<360;x+=4)l(x,155,x,194,'#354d6266');
 // Ambient warm light pooled around the lamp; cool blue from window.
 r(0,0,200,215,glow(37,113,145,[[0,'#ffb75b38'],[.45,'#ffa76214'],[1,'#ffa76200']]));
 r(85,150,205,75,glow(180,146,110,[[0,'#85b6dc22'],[1,'#85b6dc00']]));
})}
function rugLayer(){return layer((g,{r,e,l,p})=>{
 const R=rng(418);e(182,230,127,36,'#3b2d3c88');e(182,226,125,36,'#987778');e(182,224,123,35,'#c3a296');e(182,224,119,32,'#e0bea2');e(182,224,111,28,'#a78b91');e(182,224,105,25,'#c5a7a0');
 for(let i=0;i<10500;i++){let x=57+R()*250,y=189+R()*70,d=((x-182)/123)**2+((y-224)/35)**2;if(d<1){let c=d>.79?['#f0d4b4','#b38a82','#e4b99e']:['#dfbda74d','#6d586b32','#f5d6b94d','#a0818f66'];r(x,y,1+R()*2,.65,c[i%c.length])}}
 for(let x=64;x<300;x+=4){let d=Math.sqrt(Math.max(0,1-((x-182)/124)**2));if(d>.25){l(x,224+35*d,x,227+35*d,'#dfbda7');l(x,224-35*d,x,222-35*d,'#dfbda788')}}
 // Woven mat under bowls and feather wand.
 p('M8 231L90 226 99 255 15 261Z','#5c4658');p('M11 232L88 228 96 253 17 258Z','#8c777c');for(let i=0;i<200;i++)r(14+R()*77,233+R()*19,1.5,.7,'#c6a99a44');
 l(269,250,291,223,'#4c3745',2.5);l(269,249,291,222,'#c69b72',1.5);l(268,250,259,251,'#e3b49a');p('M259 251Q249 237 242 248Q242 258 259 251Z','#b67c83');p('M258 251Q244 245 237 253Q243 263 258 251Z','#dbc1bd');l(239,254,259,251,'#8a6678');
})}
const destinations={rest:[184,223],sleep:[184,223],play:[216,224],approach:[184,242],eat:[62,235],drink:[106,244],hide:[112,180],groom:[184,223],watch:[165,175],toilet:[290,218]};
function catSprite(pose,frame){
 // Alpha sprites are generated once per pose/frame at the same resolution as the scene.
 const c=surface(216,156),g=c.getContext('2d');g.scale(S,S);g.translate(72,83);
 const {r,p,e,l,grad}=painter(g),R=rng(77),t=frame/12*Math.PI*2;
 const sleep=pose==='sleep',walk=pose==='walk',sit=pose==='sit',stretch=pose==='stretch',groom=pose==='groom',low=pose==='eat'||pose==='drink',blink=frame===11||sleep;
 const outline='#35394c',shadow='#555c73',mid='#777e96',light='#a2a8bb',rim='#c0b9bb';
 const coat=grad(-12,-48,8,4,[[0,light],[.3,'#939aaf'],[.64,mid],[1,shadow]]);
 const body=sleep?'M-43 -8Q-48 -27 -32 -30Q-8 -38 19 -23Q37 -13 36 0Q13 10 -24 6Q-40 5 -43 -8Z':sit||groom?'M-29 1Q-36 -15 -22 -35Q-12 -50 4 -47Q22 -42 23 -19L27 1Q11 9 -14 8Z':stretch?'M-47 -9Q-49 -31 -35 -36Q-18 -32 -9 -18Q11 -6 40 -6L47 2H-37Z':'M-46 -14Q-49 -32 -32 -39Q-13 -46 9 -36Q30 -40 39 -24Q44 -10 24 -4Q1 1 -26 -3Q-43 -4 -46 -14Z';
 let breath=Math.sin(t)*.9;g.save();g.translate(0,breath);
 // Tail silhouette, secondary tail lighting.
 if(sleep){p('M-36 -7Q-62 -3 -55 11Q-35 23 12 9L10 4Q-31 15 -45 6Q-50 1 -34 -1Z',shadow,outline,1.4);p('M-50 7Q-34 15 -8 11',null,'#9297aa',2)}
 else{const ty=walk?Math.sin(t)*6:Math.sin(t)*3;const d='M-35 -18Q-63 -8 -62 '+(-25+ty)+'Q-60 '+(-47+ty)+' -48 '+(-40+ty);p(d,null,outline,9);p(d,null,shadow,7);p(d,null,'#9298ae',2.5)}
 // Legs behind torso; gait phase offsets front/rear.
 if(walk||low){for(let i=0;i<4;i++){let x=[-31,-17,20,33][i],dx=walk?Math.sin(t+(i%2)*Math.PI)*9:0,dy=walk?Math.max(0,Math.cos(t+(i%2)*Math.PI))*5:0;p('M'+(x-5)+' -16Q'+(x+3)+' -13 '+(x+dx+3)+' '+(1-dy)+'L'+(x+dx+9)+' '+(4-dy)+'Q'+(x+dx+8)+' '+(8-dy)+' '+(x+dx-3)+' '+(6-dy)+'Z',i%2?shadow:mid,outline,1.1)}}
 p(body,coat,outline,1.5);
 g.save();g.clip(new Path2D(body));
 // Short fur follows the contours, not arbitrary stripes.
 for(let i=0;i<360;i++){let x=-46+R()*88,y=-49+R()*57;l(x,y,x+1+R()*2.4,y+.5,['#d6cfcd22','#3c405521','#aab1c333','#e4c7b422'][i%4],.55)}
 if(!sleep&&!sit&&!groom&&!stretch)p('M-40 -27Q-23 -43 -6 -37Q-25 -31 -36 -18',null,'#c4bfc866',2);
 if(sit||groom)p('M-23 -27Q-33 -7 -15 3Q-2 7 6 1',null,'#454c6488',2.5);
 g.restore();
 if(!walk&&!low){if(stretch){p('M15 -10Q27 -5 48 -4L54 0Q56 5 45 6H15Z',mid,outline,1.3);l(41,5,46,2,shadow)}
 else if(sleep){e(22,5,17,5,shadow);e(25,3,12,4,mid)}
 else{p('M8 -17Q17 -20 20 -9L20 2Q30 6 24 9H10Q5 6 8 -2Z',mid,outline,1.2);p('M-4 -12Q4 -18 8 -8L9 4Q17 7 11 10H-2Q-7 6 -4 -2Z','#9098ae',outline,1.2);l(4,7,4,9,shadow);l(18,7,18,9,shadow)}}
 // Head with long Russian Blue ears, wedge cheeks, green almond-shaped eyes.
 let hx=sleep?19:sit||groom?13:stretch?32:31,hy=sleep?-12:sit||groom?-43:stretch?-13:low?-11:-32;
 g.translate(hx,hy);
 if(groom)g.rotate(-.23+Math.sin(t)*.10);
 if(sleep)g.rotate(.13);
 if(low)g.rotate(.16+Math.sin(t)*.045);
 const head='M-21 -8L-24 -29Q-23 -34 -19 -30L-6 -20Q1 -22 7 -20L21 -30Q25 -34 25 -28L22 -8Q26 0 19 10Q10 18 0 18Q-10 18 -20 9Q-25 1 -21 -8Z';
 p(head,grad(-12,-28,13,17,[[0,'#aab0c0'],[.42,'#9299af'],[1,'#626b84']]),outline,1.4);
 p('M-20 -25L-10 -19 -19 -9Z','#b28d99',shadow,.6);p('M21 -25L11 -19 20 -9Z','#b28d99',shadow,.6);
 p('M-21 -27L-22 -10M23 -27L21 -11',null,rim,1);
 p('M-16 -12Q-5 -19 0 -13Q6 -19 17 -12',null,'#c3c5d144',2);
 p('M-2 3Q-12 1 -13 9Q-10 15 0 14Q10 15 13 9Q12 1 2 3Z','#a2a8b8');
 for(let ex of [-11,11]){if(blink){p('M'+(ex-6)+' 0q6 4 12 -1',null,'#424958',1.5)}else{
   p('M'+(ex-7)+' -2q7 -5 14 1q-6 8 -14 -1Z','#34434b');
   e(ex,-.5,4.4,3.8,'#a8c286');e(ex,-.3,pose==='play'?2.8:1.6,3.3,'#2b3944');r(ex-2,-2.5,1.5,1.5,'#fff3cf');
 }}
 p('M-4 7Q0 5 4 7L0 10Z','#765c75','#4e4a61',.5);l(0,10,0,13,'#56566b',.7);p('M-6 13Q-2 15 0 13Q2 15 6 13',null,'#55566a',.7);
 for(let side of [-1,1])for(let i=0;i<3;i++){let x=side*9,y=8+i*2.2;l(x,y,side*(27+i),y+(i-1)*3,'#d5c9c5aa',.65);r(side*8,y,1,1,'#6d6e84')}
 if(groom){p('M-17 16Q-21 6 -16 3Q-11 3 -9 11L-8 20Z',mid,outline,1);l(-16,7,-13,8,'#bbc1cc')}
 if(pose==='drink'&&frame%3===0)r(0,15,2,2,'#cf9cab');
 g.restore();return c
}
export function room(canvas,state,environment=()=>({phase:'night',weather:'rain',rain:true,light:0})){
 canvas.width=W;canvas.height=H;const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
 const skies=new Map(),interior=interiorLayer(),rug=rugLayer(),R=rng(919),drops=Array.from({length:85},()=>({x:92+R()*175,y:R()*133,v:28+R()*50,len:2+R()*5})),dust=Array.from({length:22},()=>[R()*160,R()*180,R()*4]);
 const sprites=new Map();let pos=[184,223],facing=1,last=-100,prev=0,elapsed=0,raf=0,stopped=false;
 const getSprite=(pose,n)=>{const k=pose+':'+n;if(!sprites.has(k))sprites.set(k,catSprite(pose,n));return sprites.get(k)};
 function frame(ms){
  if(stopped)return;
  if(ms-last<33){raf=requestAnimationFrame(frame);return}
  const dt=Math.min(.1,Math.max(0,(ms-(prev||ms))/1000));prev=ms;last=ms;const reduced=reducedMotion();if(!reduced)elapsed+=dt;const t=elapsed,s=state(),env=environment();if(!skies.has(env.phase))skies.set(env.phase,skyLayer(env.phase));const sky=skies.get(env.phase);
  const action=Object.hasOwn(destinations,s.action)?s.action:'rest',target=destinations[action],dx=target[0]-pos[0],dy=target[1]-pos[1],dist=Math.hypot(dx,dy);let moving=dist>1.3&&!reduced;
  if(moving){let speed=action==='play'?46:30,k=Math.min(1,dt*speed/dist);pos[0]+=dx*k;pos[1]+=dy*k;if(Math.abs(dx)>1)facing=dx<0?-1:1}else{pos=target.slice();facing=action==='eat'||action==='drink'?-1:1}
  g.setTransform(1,0,0,1,0,0);g.drawImage(sky,0,0);g.save();g.scale(S,S);let {r,e,l,p,glow}=painter(g);
  g.save();g.beginPath();g.rect(91,9,178,133);g.clip();
  if(env.weather==='cloudy'||env.rain)r(91,9,178,133,env.phase==='night'?'#677d9528':'#8293aa60');
  if(env.rain)for(const d of drops){let y=9+(d.y+t*d.v)%133;l(d.x,y,d.x-1.5,y+d.len,'#9fc4e262',.7);r(d.x-1,y+d.len,1,.65,'#d2deef55')}
  if(env.rain)for(let i=0;i<8;i++){let x=99+i*22,y=11+(i*31+t*7)%127;l(x,y,x,y+12,'#83aac53b',.7);r(x,y+13,1.3,2,'#c6dbed77')}
  g.restore();g.restore();g.drawImage(interior,0,0);g.drawImage(rug,0,0);
  g.save();g.scale(S,S);({r,e,l,p,glow}=painter(g));
  // Food/water are stateful and drawn over the cached scene.
  for(const [x,y,amount,water] of [[31,237,s.food,false],[75,246,s.water,true]]){e(x,y+5,19,5,'#48354399');p('M'+(x-17)+' '+(y-4)+'H'+(x+17)+'L'+(x+13)+' '+(y+6)+'Q'+x+' '+(y+10)+' '+(x-13)+' '+(y+6)+'Z',water?'#7296a6':'#b48a84','#4b4055');e(x,y-4,17,5,'#e3c4ad');e(x,y-4,14,3.5,amount>0?(water?'#547f9f':'#805844'):'#685566');if(amount>0&&water){l(x-10,y-4,x+8,y-4,'#bcdce2');r(x+4,y-6,4,1,'#e4e7d9')}if(amount>0&&!water){const f=rng(52);for(let i=0;i<Math.ceil(amount*.25);i++)r(x-12+f()*24,y-6+f()*4,1.8,1.3,['#d4a171','#ae764f','#f2bd82'][i%3])}}
  // Litter tray is a distinct destination; no explicit elimination animation.
  p('M303 210H345L352 227H299Z','#4c3e53');p('M307 211H342L346 222H303Z','#b69e96');p('M308 213H341L344 220H305Z','#8c7c82');for(let j=0;j<12;j++)r(308+j*3,215+j%3,1,1,'#cab4a4');
  let pose=moving?'walk':action==='groom'?'groom':action==='watch'||action==='toilet'?'sit':action==='sleep'?'sleep':action==='eat'||action==='drink'?action:action==='approach'?'sit':action==='play'?'play':action==='rest'?(t%42>38?'stretch':'rest'):'rest';
  let n=reduced?0:Math.floor(t*(moving?9:pose==='play'?8:5))%12;
  let bounce=!moving&&action==='play'&&!reduced?Math.abs(Math.sin(t*3))*2:0;
  let px=pos[0],py=pos[1]-bounce;
  if(action==='hide'&&!moving){px=112;py=175}
  if(action==='hide'&&!moving){g.save();g.beginPath();g.rect(99,136,23,28);g.clip();g.translate(92,163);g.scale(.65,.65);g.drawImage(getSprite('sit',n),-72,-83,144,104);g.restore()}else{e(px,py+3,pose==='sit'?29:48,pose==='sleep'?7:9,'#52405277');g.save();g.translate(Math.round(px*S)/S,Math.round(py*S)/S);g.scale(facing,1);g.drawImage(getSprite(pose,n),-72,-83,144,104);g.restore()}
  if(action==='sleep'&&!reduced){for(let i=0;i<2;i++){let z=(t*6+i*12)%25,x=px+35+z*.35,y=py-25-z;l(x,y,x+3,y,'#ebd6c4aa');l(x+3,y,x,y+3,'#ebd6c4aa');l(x,y+3,x+3,y+3,'#ebd6c4aa')}}
  if(action==='drink'&&!moving){let a=2+(t*4)%4;e(75,242,a,1,'#d2e8e655')}
  // Daylight, dusk and dawn have different ambient color and window light.
  if(env.phase!=='night'){
   r(0,145,360,135,glow(180,142,170,[[0,env.phase==='day'?(env.weather==='clear'?'#fff3d94a':'#d4e3f02e'):env.phase==='dawn'?'#ffcba135':'#e7a27b35'],[1,'#ffe0b000']]));
   r(0,0,360,280,env.phase==='day'?'#c4e1ef1e':env.phase==='dawn'?'#ffd2b51a':'#ffad941b');
   if(env.weather==='clear') {p('M100 151H170L248 258H181Z','#ffedbd1b');p('M184 151H260L343 258H269Z','#ffedbd1b')}
  }
  // Front edge vignette and warm airborne dust; no expensive full-frame pixel loops.
  r(0,0,360,280,glow(180,143,227,[[0,'#21192b00'],[.62,'#21192b00'],[1,env.phase==='day'?'#1b172f26':'#1b172f66']]));
  for(const [x,y,v] of dust)r(x+Math.sin(t*.5+y)*2,20+(y-t*(1+v*.25)+18000)%180,.7,.7,'#ffe0b36b');
  g.restore();raf=requestAnimationFrame(frame);
 }
 raf=requestAnimationFrame(frame);return()=>{stopped=true;cancelAnimationFrame(raf);sprites.clear();skies.clear()};
}
