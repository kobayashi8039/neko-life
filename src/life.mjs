// Pure deterministic life simulation. All values are fictional game mechanics, not veterinary models.
export const clamp=n=>Math.min(100,Math.max(0,n));
export const dayKey=t=>new Date(t).toLocaleDateString('sv-SE');
export const TICK=5*60000;
const DAY=86400000, MAX_GAP=7*DAY, MAX_LOGS=80;
const core=['hunger','thirst','sleep','stress','comfort','trust','affection','sym','para','food','water','litter','play','touch'];
const extra=['health','bladder','bond','lonely'];
const zones=['head','chin','back','belly'];
const bounds=n=>Number.isFinite(n)&&n>=0&&n<=100;
const timestamp=n=>Number.isSafeInteger(n)&&Math.abs(n)<=8.64e15;
const between=(n,a,b)=>Math.max(a,Math.min(b,n));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const specs={
 sleep:{min:25,max:110,label:'クッションで眠った',place:'rug'},
 eat:{min:10,max:25,label:'ごはんを食べた',place:'food'},
 drink:{min:5,max:15,label:'水を飲んだ',place:'water'},
 toilet:{min:5,max:10,label:'トイレを使った',place:'litter'},
 hide:{min:10,max:45,label:'静かな場所で休んだ',place:'tower'},
 play:{min:10,max:25,label:'おもちゃで遊んだ',place:'toy'},
 approach:{min:5,max:20,label:'飼い主のそばに来た',place:'owner'},
 groom:{min:5,max:15,label:'毛づくろいをした',place:'rug'},
 watch:{min:10,max:40,label:'窓の外を眺めた',place:'window'},
 rest:{min:10,max:35,label:'のんびりくつろいだ',place:'rug'}
};
const actions=Object.keys(specs);
const baseActions=['sleep','eat','drink','hide','play','approach','rest'];
export const actionInfo=Object.freeze(Object.fromEntries(actions.map(k=>[k,Object.freeze({...specs[k]})])));
const traits=['curiosity','sociability','sensitivity','energy'];
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function seedOf(t){return (Math.floor(t/1000)^0x9e3779b9)>>>0}
function enrich(s){
 const seed=seedOf(s.created);
 let v={...s,version:2,simAt:s.last,actionSince:s.last,actionUntil:s.last+10*60000,seed,
 health:90,bladder:30,bond:Math.round((s.trust+s.affection)/2),lonely:25,
 personality:{},preferences:{},memory:[],lastCare:{},lastEvent:'',events:0,
 recentActions:{},stats:{transitions:0,minutes:Object.fromEntries(actions.map(k=>[k,0]))}};
 for(const k of traits)v.personality[k]=Math.round(30+random(v)*40);
 for(const k of zones)v.preferences[k]=Math.round((k==='belly'?25:k==='back'?62:72)+(random(v)-.5)*18);
 return v;
}
export function fresh(t=Date.now()){return enrich({version:1,created:t,last:t,hunger:34,thirst:22,sleep:49,stress:14,comfort:83,trust:56,affection:45,sym:28,para:72,food:65,water:90,litter:95,play:43,touch:0,action:'rest',logs:[],goals:{date:dayKey(t),feed:0,pet:0,play:0}})}
function baseValid(s){return !!s&&timestamp(s.created)&&timestamp(s.last)&&s.created<=s.last&&core.every(k=>bounds(s[k]))&&Array.isArray(s.logs)&&s.logs.length<=MAX_LOGS&&s.logs.every(x=>x&&timestamp(x.t)&&typeof x.msg==='string'&&x.msg.length<=500)&&typeof s.goals?.date==='string'&&['feed','pet','play'].every(k=>Number.isFinite(s.goals[k])&&s.goals[k]>=0)}
export function valid(s){
 if(!baseValid(s))return false;
 if(s.version===1)return baseActions.includes(s.action);
 if(s.version!==2||!actions.includes(s.action)||!extra.every(k=>bounds(s[k])))return false;
 return timestamp(s.simAt)&&s.simAt>=s.created&&s.simAt<=s.last&&timestamp(s.actionSince)&&timestamp(s.actionUntil)&&s.actionSince<=s.last&&s.actionUntil>=s.actionSince&&
 Number.isInteger(s.seed)&&s.seed>=0&&s.seed<=0xffffffff&&traits.every(k=>bounds(s.personality?.[k]))&&zones.every(k=>bounds(s.preferences?.[k]))&&
 Array.isArray(s.memory)&&s.memory.length<=40&&s.memory.every(x=>x&&timestamp(x.t)&&typeof x.kind==='string'&&typeof x.ok==='boolean'&&typeof x.zone==='string')&&
 !!s.lastCare&&typeof s.lastCare==='object'&&!Array.isArray(s.lastCare)&&Object.keys(s.lastCare).length<=12&&Object.values(s.lastCare).every(timestamp)&&
 !!s.recentActions&&typeof s.recentActions==='object'&&Object.keys(s.recentActions).every(k=>actions.includes(k)&&timestamp(s.recentActions[k]))&&typeof s.lastEvent==='string'&&Number.isSafeInteger(s.events)&&s.events>=0&&Number.isSafeInteger(s.stats?.transitions)&&s.stats.transitions>=0&&actions.every(k=>Number.isFinite(s.stats?.minutes?.[k])&&s.stats.minutes[k]>=0);
}
// Keep existing logs, goals, identity and all v1 metrics; version 2 is validated before use.
export function migrate(s){if(!valid(s))return null;return s.version===2?s:enrich(JSON.parse(JSON.stringify(s)))}
function upgrade(s){if(s.version===1){const v=migrate(s);if(!v)throw Error('invalid save');Object.assign(s,v)}return s}
export function log(s,msg,t=s.last){s.logs.unshift({t,msg});s.logs=s.logs.slice(0,MAX_LOGS)}
function rollDay(s,t){if(s.goals.date!==dayKey(t))s.goals={date:dayKey(t),feed:0,pet:0,play:0}}
function rhythm(t){const h=new Date(t).getHours()+new Date(t).getMinutes()/60;return h>=5&&h<9||h>=17&&h<22?1:h>=11&&h<16||h<4?.35:.65}
function available(s,k){
 if(k==='eat')return s.food>0&&s.hunger>8;
 if(k==='drink')return s.water>0&&s.thirst>7;
 if(k==='toilet')return s.bladder>8;
 return true;
}
function recentRefusal(s,t){return s.memory.filter(x=>!x.ok&&t-x.t>=0&&t-x.t<45*60000).length}
export function scores(s,t=s.last){
 const p=s.personality||{curiosity:50,sociability:50,sensitivity:50,energy:50},a=rhythm(t),ref=s.memory?recentRefusal(s,t):0;
 return {
 sleep:s.sleep*1.13+(1-a)*19+(100-s.stress)*.06,
 eat:available(s,'eat')?s.hunger*1.32+(s.hunger>70?15:0):-1,
 drink:available(s,'drink')?s.thirst*1.42+(s.thirst>70?20:0):-1,
 toilet:available(s,'toilet')?(s.bladder||0)*1.34-(100-s.litter)*.18:-1,
 hide:s.stress*1.22+p.sensitivity*.18+ref*5,
 play:s.play*.84+a*19+p.energy*.25-s.sleep*.38-s.stress*.38,
 approach:(s.lonely||0)*.70+s.trust*.18+p.sociability*.18-s.touch*.7-s.stress*.45-ref*7,
 groom:51+(100-s.comfort)*.23+s.touch*.13-s.sleep*.16,
 watch:36+p.curiosity*.29+a*12-s.stress*.25,
 rest:49+(1-a)*8
 };
}
function start(s,k,t,announce=true){
 const old=s.action,sp=specs[k],minutes=sp.min+Math.round(random(s)*(sp.max-sp.min));
 s.recentActions[old]=t;s.action=k;s.actionSince=t;s.actionUntil=t+minutes*60000;
 if(old!==k){s.stats.transitions++;if(announce)log(s,sp.label,t)}
}
function decide(s,t){
 const urgent=(s.thirst>=76&&available(s,'drink'))?'drink':(s.bladder>=85&&available(s,'toilet'))?'toilet':(s.hunger>=82&&available(s,'eat'))?'eat':s.stress>=82?'hide':null;
 if(urgent&&s.action!==urgent){start(s,urgent,t);return}
 const current=specs[s.action];
 if(available(s,s.action)&&t<s.actionUntil&&t-s.actionSince<current.min*60000)return;
 if(available(s,s.action)&&t<s.actionUntil){
  const done=s.action==='sleep'&&s.sleep<20||s.action==='eat'&&s.hunger<18||s.action==='drink'&&s.thirst<15||s.action==='toilet'&&s.bladder<18||s.action==='hide'&&s.stress<20;
  if(!done)return;
 }
 const ranked=Object.entries(scores(s,t)).filter(([k,v])=>v>=0&&available(s,k)).map(([k,v])=>[k,v+(k==='rest'?0:random(s)*8)+( ['groom','watch','rest'].includes(k)?Math.min(22,Math.max(0,(t-(s.recentActions[k]??s.created))/3600000)*3):0)-(k===s.action?15:0)-(['play','approach','groom','watch','rest'].includes(k)&&Number.isFinite(s.recentActions[k])?Math.max(0,24-(t-s.recentActions[k])/60000*.4):0)]).sort((a,b)=>b[1]-a[1]);
 start(s,urgent||ranked[0]?.[0]||'rest',t);
}
function dailyEvent(s,t){
 const d=new Date(t),date=dayKey(t);
 if(d.getHours()!==18||s.lastEvent===date)return;
 s.lastEvent=date;s.events++;
 const n=Math.floor(random(s)*3);
 if(n===0){s.stress+=4+s.personality.sensitivity*.06;log(s,'窓の外の物音に耳を澄ませた。',t)}
 if(n===1){s.play+=9;log(s,'転がったおもちゃを見つけた。',t)}
 if(n===2){s.comfort+=6;log(s,'静かな夕方を気持ちよく過ごした。',t)}
}
function normalize(s){for(const k of [...core,...extra])s[k]=clamp(s[k]);for(const k of zones)s.preferences[k]=clamp(s.preferences[k])}
function tick(s,minutes,t){
 const h=minutes/60,a=rhythm(t),p=s.personality;
 rollDay(s,t);
 s.hunger+=4.3*h;s.thirst+=4.8*h;s.bladder+=4.5*h;s.sleep+=(3.6+a*1.8)*h;s.play+=(2+p.energy*.027)*h;s.touch-=14*h;s.lonely+=(1.1+p.sociability*.025)*h;
 s.stress+=(s.litter<20?2.5:-2.6)*h;
 if(s.hunger>85||s.thirst>85||s.bladder>90)s.stress+=2*h;
 dailyEvent(s,t);normalize(s);decide(s,t);
 const k=s.action;s.stats.minutes[k]+=minutes;
 if(k==='sleep'){s.sleep-=9*h;s.stress-=3*h}
 if(k==='eat'){let q=Math.min(s.food,100*h,s.hunger);s.food-=q;s.hunger-=q}
 if(k==='drink'){let q=Math.min(s.water,120*h,s.thirst);s.water-=q;s.thirst-=q;s.bladder+=q*.3}
 if(k==='toilet'){let q=Math.min(s.bladder,620*h);s.bladder-=q;s.litter-=q*.24;if(s.litter<15)s.stress+=4*h}
 if(k==='play'){s.play-=21*h;s.sleep+=4*h}
 if(k==='hide'){s.stress-=8*h;s.touch-=7*h}
 if(k==='groom'){s.stress-=3*h;s.comfort+=4*h}
 if(k==='watch')s.play-=5*h;
 if(k==='approach'){s.lonely-=22*h;s.comfort+=2*h}
 let strain=Math.max(0,s.hunger-75)+Math.max(0,s.thirst-70)+Math.max(0,s.bladder-85)+Math.max(0,s.stress-70);
 s.health+=strain>0?-Math.min(2,strain*.028)*h:.65*h;
 s.health=Math.max(25,s.health); // No death or permanent punishment.
 s.comfort+=(89-s.stress*.52-s.hunger*.14-s.thirst*.1-s.bladder*.08-s.comfort)*Math.min(1,h*.7);
 s.sym+=(18+s.stress*.62+(k==='play'?42:k==='watch'?12:0)-s.sym)*Math.min(1,h*3);
 s.para+=(88-s.stress*.5-(k==='play'?40:0)-s.para)*Math.min(1,h*3);
 s.memory=s.memory.filter(x=>t-x.t<2*DAY);
 normalize(s);
}
export function step(s,minutes,t=s.last+minutes*60000){if(!Number.isFinite(minutes)||minutes<=0)return s;return catchUp(s,t)}
// Fixed grid, independent of refresh frequency. Simulated timestamp is separate from wall clock.
// At most 7 days per reopening; skipped time never creates extra punishment or phantom interactions.
export function catchUp(s,now=Date.now()){
 if(!timestamp(now)||now<=s.last)return s;
 upgrade(s);
 if(now-s.simAt>MAX_GAP){s.simAt=now-MAX_GAP;s.actionSince=s.simAt;s.actionUntil=s.simAt;log(s,'久しぶりの再会。直近7日分の生活を振り返った。',s.simAt)}
 while(s.simAt+TICK<=now){s.simAt+=TICK;tick(s,5,s.simAt)}
 s.last=now;rollDay(s,now);return s;
}
function remember(s,kind,ok,zone,t){s.memory.unshift({t,kind,ok,zone});s.memory=s.memory.slice(0,40)}
export function care(s,id,t=s.last,zone='head'){
 upgrade(s);if(!timestamp(t))t=s.last;if(t>s.last)catchUp(s,t);t=s.last;rollDay(s,t);
 if(!['pet','feed','water','play','brush','clean','rest'].includes(id))return '';
 if(!zones.includes(zone))zone='head';
 const prev=s.lastCare[id],cool={pet:12000,play:60000,brush:30000,feed:30000,water:30000,clean:30000,rest:30000}[id];
 if(Number.isFinite(prev)&&t-prev<cool)return '少し時間を置いて、猫の様子を見よう。';
 s.lastCare[id]=t;
 let msg='',ok=true,record=true;
 const p=s.personality,ref=recentRefusal(s,t),limit=72-p.sensitivity*.22;
 if(id==='pet'||id==='brush'){
  const z=id==='brush'?'back':zone,pref=s.preferences[z];
  if(s.action==='sleep'||s.action==='hide'||s.stress>limit||s.touch>limit||pref<38||ref>=3){
   ok=false;s.stress+=4+p.sensitivity*.025;s.touch+=8;s.trust-=.5;
   if(s.action!=='sleep')s.preferences[z]-=.7;
   msg=s.action==='sleep'?'眠っているので、そっとしておこう。':'今はそこを触られたくないみたい。';
  }else{
   const gain=.45+pref*.009;s.trust+=gain*.65;s.affection+=gain;s.bond+=gain*.2;s.lonely-=4;s.stress-=3;s.touch+=13;s.preferences[z]+=.45;
   if(id==='pet')s.goals.pet++;
   msg=id==='brush'?'気持ちよさそうに毛並みを整えた。':({head:'頭をなでると目を細めた。',chin:'あごを上げて、気持ちよさそうにした。',back:'背中をなでるとゆっくり尻尾を動かした。',belly:'お腹をなでさせてくれた。'}[z]);
  }
  zone=z;
 }else if(id==='feed'||id==='water'||id==='clean'){
  const k={feed:'food',water:'water',clean:'litter'}[id],before=s[k];s[k]=100;record=before<95;
  if(record){s.trust+=.35;if(id==='feed')s.goals.feed++;if(id==='clean')s.stress-=2}
  msg={feed:'ごはんを用意した。',water:'新鮮な水に替えた。',clean:'トイレをきれいにした。'}[id];
 }else if(id==='play'){
  if(s.action==='sleep'||s.action==='hide'||s.sleep>78||s.stress>58||s.play<12){ok=false;msg='今は遊ぶ気分ではないみたい。'}
  else{s.play-=13;s.sleep+=5;s.sym+=10;s.affection+=.9;s.bond+=.15;s.lonely-=8;s.goals.play++;start(s,'play',t,false);msg='おもちゃを追いかけて遊んだ。'}
 }else{
  s.touch-=12;s.stress-=4;if((ref>0||s.action==='sleep'||s.action==='hide')&&(!s.lastCare.restReward||t-s.lastCare.restReward>=3600000)){s.trust+=.3;s.bond+=.2;s.lastCare.restReward=t}
  msg='猫のペースを尊重して静かに見守った。';
 }
 if(record){remember(s,id,ok,id==='pet'||id==='brush'?zone:'',t);log(s,msg,t)}
 normalize(s);return msg;
}
export function describe(s){
 const p=s.personality,labels=[];
 if(p.curiosity>=55)labels.push('好奇心旺盛');if(p.sociability>=55)labels.push('人なつっこい');if(p.sensitivity>=55)labels.push('慎重');if(p.energy>=55)labels.push('活発');
 if(!labels.length)labels.push('おだやか');
 const fav=zones.filter(z=>s.preferences[z]>=60).sort((a,b)=>s.preferences[b]-s.preferences[a])[0];
 return {personality:labels.join('・'),favorite:fav?{head:'頭',chin:'あご',back:'背中',belly:'お腹'}[fav]:'まだ探り中',place:specs[s.action]?.place||'rug',minutes:Math.max(0,Math.floor((s.last-s.actionSince)/60000))};
}
