import {fresh,catchUp,care,migrate,scores,dayKey,describe} from './life.mjs';
import {room} from './room.mjs';
import {environment,sanitizeSettings} from './environment.mjs';
import {audioEngine} from './audio.mjs';
import {proposePlay,resolvePlay,restingCat} from './play.mjs';
import {openMirror,readMirror,writeMirror} from './storage.mjs';
const $=id=>document.getElementById(id), P=globalThis.NekoProgression;
const LIFE_KEY='neko-life-v2', LEGACY_KEY='neko-life-v1', SETTINGS_KEY='neko-life-settings', STUDIO_KEY='neko-life-studio-v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const local=migrate(read(LIFE_KEY))||migrate(read(LEGACY_KEY));
const db=await openMirror();
let mirror=null;
if(db)try{mirror=migrate(await Promise.race([readMirror(db),new Promise(resolve=>setTimeout(()=>resolve(null),1000))]))}catch{}
const packed=read(STUDIO_KEY);
let s=local&&mirror?(local.last>=mirror.last?local:mirror):(local||mirror||fresh());
let progress=P.normalize(packed?.progress,s.created);
let settings=sanitizeSettings(read(SETTINGS_KEY)??{phase:'night',weather:'rain'}), props=safeProps(packed?.props);
let pending=null, turn=progress.bond%3, message='', until=0, toy=null, journalStamp='';
settings.sound=false;
const audio=audioEngine(), motion=matchMedia('(prefers-reduced-motion: reduce)');
const env=()=>({...environment(s.last,settings.weather,settings.phase),props,cue:pending&&!pending.rest?pending.move:null,toy:toy&&performance.now()-toy.at<3500?toy:null});
const moods={sleep:'すやすや眠っている。',eat:'ごはんを食べている。',drink:'水を飲んでいる。',hide:'静かな場所で落ち着いている。',play:'羽を追いかけている。',approach:'こちらが気になるみたい。',rest:'ラグでくつろいでいる。',groom:'毛づくろいをしている。',watch:'窓の外を眺めている。',toilet:'トイレに向かっている。'};
const items=[['pet','🐾','なでる'],['feed','🍚','ごはん'],['water','💧','水替え'],['play','🪶','遊びに誘う'],['brush','🪮','ブラシ'],['clean','🧹','掃除'],['rest','☾','見守る']];
const time=t=>new Date(t).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'});
const node=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;return el};
const view=()=>P.view(progress,s.last);
function safeProps(value){return {feather:value?.feather===true,lamplight:value?.lamplight===true}}
function sanitizeProps(){const unlocked=new Set(view().unlocks.filter(x=>x.unlocked).map(x=>x.id));for(const id of Object.keys(props))if(!unlocked.has(id))props[id]=false}
function serialize(){return {version:1,life:s,progress,settings:{...settings,sound:false},props}}
let saveSeq=0;
function save(){
 const seq=++saveSeq;
 let lifeOK=false,extrasOK=false;
 try{localStorage.setItem(LIFE_KEY,JSON.stringify(s));lifeOK=true}catch{}
 try{localStorage.setItem(SETTINGS_KEY,JSON.stringify({...settings,sound:false}));localStorage.setItem(STUDIO_KEY,JSON.stringify({progress,props}));extrasOK=true}catch{}
 const show=(mirrorOK=false)=>{
  if(seq!==saveSeq)return;
  $('save-status').textContent=lifeOK&&extrasOK?'ゲームデータを端末内に保存 · '+time(Date.now()):lifeOK||mirrorOK?'猫の生活は保存済み。一部の設定・観察記録はバックアップしてください。':'端末に保存できません。データ・バックアップから手動で保存できます。';
 };
 show();if(db)writeMirror(db,s).then(show);
}
function sync(){catchUp(s,Math.max(Date.now(),s.last))}
function soundLabel(){$('sound-toggle').textContent=settings.sound?'音 ON':'音 OFF';$('sound-toggle').setAttribute('aria-pressed',String(settings.sound))}
function refreshAudio(){audio.update(env(),settings.volume)}
function tween(target,kind){
 const gs=globalThis.gsap;if(!gs||motion.matches||!target)return;
 gs.killTweensOf(target);
 if(kind==='panel')gs.fromTo(target,{y:7,opacity:0},{y:0,opacity:1,duration:.27,ease:'power2.out',clearProps:'transform,opacity'});
 else gs.timeline().fromTo(target,{scale:.965,opacity:.72},{scale:1,opacity:1,duration:.30,ease:'back.out(1.65)',clearProps:'transform,opacity'});
}
function journal(){
 const v=view(), stamp=JSON.stringify([v,props]);
 if(stamp===journalStamp)return;journalStamp=stamp;
 $('progress-bond').textContent='観察ハート '+v.bond+' ／ 今日見つけた行動 '+v.today.count+' 種類';
 const max=v.nextUnlock?.threshold??Math.max(10,v.bond);$('progress-bar').max=max;$('progress-bar').value=Math.min(max,v.bond);
 $('progress-next').textContent=v.nextUnlock?'次は「'+v.nextUnlock.title+'」（ハート '+v.nextUnlock.threshold+'）': 'しつらえがそろいました。これからものんびり。';
 const labels={unknown:'まだ分からない',curious:'観察中',liked:'好きそう',favorite:'好きそう',mixed:'その時の気分次第',disliked:'そっとしておこう',avoid:'そっとしておこう'};
 $('observed-preferences').replaceChildren(...v.preferences.map(x=>{
  const d=node('div',null,'studio-card preference-card');d.append(node('strong',x.label),node('span',x.note||labels[x.status]||'観察中','studio-muted'));return d;
 }));
 $('unlocks').replaceChildren(...v.unlocks.map(x=>{
  const d=node('article',null,'studio-card unlock-card');d.append(node('h3',x.title),node('p',x.description,'studio-muted'));
  const b=node('button',x.unlocked?(props[x.id]?'使用中':'使ってみる'):'♥ '+x.threshold,'studio-chip');b.type='button';b.disabled=!x.unlocked;b.setAttribute('aria-pressed',String(!!props[x.id]));b.dataset.prop=x.id;
  d.append(b);return d;
 }));
 $('album').replaceChildren(...(v.album.length?v.album.map(x=>{
  const d=node('article',null,'studio-card memory-card');d.dataset.memory=x.id;
  const form=node('span',x.id.includes('play')?'✦':x.id.includes('lamp')?'☾':'✧','memory-mark');form.setAttribute('aria-hidden','true');
  const t=node('time',new Date(x.at).toLocaleDateString('ja-JP',{month:'long',day:'numeric'}));t.dateTime=new Date(x.at).toISOString();
  d.append(form,t,node('h3',x.title),node('p',x.description,'studio-muted'));return d;
 }):[node('p','最初は「ごはん」や「見守る」から。何かを見つけたら、ここに思い出が増えます。','studio-empty')]));
}
function render(){
 const e=env(), info=describe(s), d=new Date(s.last);
 $('cat-name').textContent=settings.name||'ロシアンブルー';refreshAudio();
 $('clock').textContent=d.toLocaleDateString('ja-JP',{month:'numeric',day:'numeric',weekday:'short'})+' '+e.icon+' '+e.phaseLabel;
 $('days').textContent=(Math.floor((s.last-s.created)/86400000)+1)+' 日目';
 const n=Math.round(s.bond/20);$('hearts').textContent='♥'.repeat(n)+'♡'.repeat(5-n);$('hearts').setAttribute('aria-label','愛着 '+Math.round(s.bond));
 $('personality-short').textContent=info.personality;
 $('meters').replaceChildren(...[['空腹','hunger','#e2ad82'],['水分不足','thirst','#87cbdc'],['眠気','sleep','#9f99db'],['安心','comfort','#a2d191'],['ストレス','stress','#e3919d'],['健康','health','#b5d2a1'],['排泄欲','bladder','#c8a4d3']].map(([label,k,c])=>{
  const el=node('div',null,'meter'),track=node('div',null,'track'), fill=node('div',null,'fill');
  fill.style.setProperty('--c',c);fill.style.setProperty('--v',s[k]+'%');track.append(fill);el.append(node('span',label),track,node('span',Math.round(s[k])+'%'));return el;
 }));
 $('relation').textContent='信頼 '+Math.round(s.trust)+' / 友好 '+Math.round(s.affection)+' / 愛着 '+Math.round(s.bond);
 $('favorite').textContent='好きな場所：'+info.favorite;
 $('activity').textContent=moods[s.action]||moods.rest;
 $('nerves').textContent='交感 '+Math.round(s.sym)+' / 副交感 '+Math.round(s.para);
 const bubble=Date.now()<until?message:moods[s.action]||moods.rest;if($('mood').textContent!==bubble)$('mood').textContent=bubble;
 $('life-summary').textContent='性格：'+info.personality+' ｜ 行動継続 '+info.minutes+' 分 ｜ 交流の記憶 '+s.memory.length+' 件';
 $('logs').replaceChildren(...s.logs.filter(x=>dayKey(x.t)===dayKey(s.last)).slice(0,5).map(l=>{
  const el=node('div',null,'log');el.append(node('time',time(l.t)),node('span',l.msg));return el;
 }));
 if(!$('logs').children.length)$('logs').textContent='今日はまだ記録がありません。';
 $('goals').replaceChildren(...[['ごはんを用意','feed'],['優しくなでる','pet'],['一緒に遊ぶ','play']].map(([label,k])=>node('div',(s.goals[k]>=1?'✓':'○')+' '+label)));
 if($('monitor').open)$('state').textContent=JSON.stringify({scores:scores(s),state:Object.fromEntries(Object.entries(s).filter(([k])=>k!=='logs'))},null,2);
 journal();
}
function act(id){
 sync();const previous=s.memory[0]; message=care(s,id,s.last,$('pet-zone').value);until=Date.now()+4500;
 const m=s.memory[0];let outcome=null;
 if(m&&m!==previous&&m.t===s.last&&m.kind===id){
  const r=P.record(progress,{id:m.t+':'+m.kind+':'+(m.zone||''),action:m.kind,at:m.t,reaction:m.ok?'accepted':'declined',zone:m.zone});progress=r.state;outcome=r.outcome;
  if(m.ok){if(id==='pet'||id==='brush')audio.voice('purr');else if(id==='play')audio.voice('meow')}
 }
 save();render();if(outcome?.newMementos?.length)tween($('album').querySelector('.memory-card'),'stamp');
 return {message,accepted:m&&m!==previous&&m.t===s.last&&m.kind===id&&m.ok};
}
function showPlay(){
 sync();pending=proposePlay(s,turn);$('play-cue').textContent=pending.line;$('play-result').textContent='';
 $('play-session').hidden=false;$('play-open').hidden=true;
 toy={path:'still',at:performance.now()};$('play-panel').dataset.open='true';
 if(matchMedia('(max-width: 649px)').matches)$('scene').scrollIntoView({block:'start',behavior:'auto'});
 tween($('play-session'),'panel');$('play-session').querySelector('button')?.focus({preventScroll:true});
}
function closePlay(){
 pending=null;delete $('play-panel').dataset.open;$('play-session').hidden=true;$('play-open').hidden=false;$('play-open').focus({preventScroll:true});
}
$('play-open').onclick=showPlay;
$('play-session').addEventListener('keydown',e=>{if(e.key==='Escape'){$('play-cancel').click();e.preventDefault()}});$('play-cancel').onclick=()=>{toy=null;closePlay();$('play-result').textContent='羽を片づけた。';};
$('play-session').onclick=e=>{
 const b=e.target.closest('[data-move]');if(!b||!pending)return;sync();
 const cue=restingCat(s)?proposePlay(s,turn):pending;
 const r=resolvePlay(cue,b.dataset.move);if(!r)return;
 toy={path:r.choice,at:performance.now()};
 if(!r.id){$('play-result').textContent=r.message;tween($('play-cue'),'stamp');return}
 const result=act(r.id);if(r.id==='play'&&result.accepted)turn++; else if(r.id==='play')toy=null;
 closePlay();$('play-result').textContent=result.accepted?r.message+' '+result.message:result.message;
};
for(const [id,icon,name] of items){
 const b=node('button',null,'care-button');b.type='button';const span=node('span',icon);span.setAttribute('aria-hidden','true');b.append(span,node('span',name));
 b.onclick=id==='play'?()=>{const p=$('play-panel');if(!matchMedia('(max-width: 649px)').matches)p.scrollIntoView({block:'nearest',behavior:motion.matches?'auto':'smooth'});if(!pending)showPlay();else $('play-session').querySelector('button')?.focus({preventScroll:true})}:()=>act(id);
 $('actions').append(b);
}
$('unlocks').onclick=e=>{
 const b=e.target.closest('[data-prop]'), id=b?.dataset.prop;
 if(!id||!view().unlocks.some(x=>x.id===id&&x.unlocked))return;
 props[id]=!props[id];save();render();const next=[...$('unlocks').querySelectorAll('button')].find(x=>x.dataset.prop===id);next?.focus({preventScroll:true});tween(next,'stamp');
};
$('photo').onclick=()=>{
 try{$('scene').toBlob(blob=>{if(!blob)return;download(blob,'neko-life-room.png');tween($('photo'),'stamp')},'image/png')}
 catch{$('play-result').textContent='このブラウザでは写真を書き出せません。'}
};
function download(blob,name){const u=URL.createObjectURL(blob),a=node('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}
$('debug').onclick=()=>{const m=$('monitor');m.open=!m.open;if(m.open)m.scrollIntoView({block:'nearest'});};
$('monitor').ontoggle=()=>{$('debug').setAttribute('aria-expanded',String($('monitor').open));if($('monitor').open)render();};
$('export').onclick=()=>{sync();save();download(new Blob([JSON.stringify(serialize(),null,2)],{type:'application/json'}),'neko-life-save.json');};
$('restore').onchange=async e=>{
 const f=e.target.files?.[0];if(!f)return;
 try{
  if(f.size>1048576)throw Error();
  const x=JSON.parse(await f.text()), valid=migrate(x?.life??x);if(!valid)throw Error();
  s=valid;progress=P.normalize(x?.progress,s.created);
  if(x?.settings){audio.stop();settings=sanitizeSettings(x.settings);settings.sound=false;}
  props=safeProps(x?.props);sanitizeProps();if(pending)closePlay();toy=null;turn=progress.bond%3;sync();hydrate();save();render();$('backup-status').textContent='バックアップを読み込みました。';
 }catch{$('backup-status').textContent='バックアップを読み込めませんでした。形式を確認してください。';}
 e.target.value='';
};
function hydrate(){$('name').value=settings.name;$('phase').value=settings.phase;$('weather').value=settings.weather;$('volume').value=Math.round(settings.volume*100);soundLabel();}
$('name').onchange=()=>{settings=sanitizeSettings({...settings,name:$('name').value});hydrate();save();render();};
for(const id of ['phase','weather'])$(id).onchange=()=>{settings[id]=$(id).value;save();render();};
$('volume').oninput=()=>{settings.volume=Number($('volume').value)/100;save();refreshAudio();};
$('sound-toggle').onclick=async()=>{
 const b=$('sound-toggle');b.disabled=true;
 try{if(settings.sound){audio.stop();settings.sound=false}else{settings.sound=await audio.start();if(document.hidden){audio.stop();settings.sound=false}if(!settings.sound)$('play-result').textContent='この端末では音を開始できませんでした。';}soundLabel();refreshAudio();}
 finally{b.disabled=false;}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.stop();settings.sound=false;soundLabel()}sync();save();render()});
window.addEventListener('pagehide',()=>{sync();save()});
if('serviceWorker' in navigator && location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  const show=()=>$('pwa-status').textContent=reg.waiting?'更新版があります。ゲーム画面をすべて閉じて開き直してください。':reg.active?'オフライン準備完了。スマホではホーム画面に追加できます。':'オフライン準備中…';
  show();reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',show));
  navigator.serviceWorker.ready.then(show);navigator.serviceWorker.addEventListener('controllerchange',show);
 }).catch(()=>$('pwa-status').textContent='オフライン準備はできませんでした。このページでは遊べます。');
}else $('pwa-status').textContent='このブラウザはオフライン機能非対応です。';
sanitizeProps();hydrate();sync();room($('scene'),()=>s,env);render();save();setInterval(()=>{sync();render();save()},15000);
