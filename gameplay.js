/* NEKO LIFE — bookmark-style progression, separate from the care simulator.
   Works as a classic browser script; has no DOM, storage or network effects. */
(() => {
  'use strict';
  const KEY = 'neko-life-progression-v1';
  const ACTIONS = Object.freeze(['pet','feed','water','play','brush','clean','rest']);
  const ZONES = Object.freeze({head:'頭',chin:'あご',back:'背中',belly:'お腹'});
  const UNLOCKS = Object.freeze([
    Object.freeze({id:'feather',title:'羽根のおもちゃ',description:'遊ぶときに羽根のおもちゃを飾れるようになります。',threshold:5}),
    Object.freeze({id:'lamplight',title:'琥珀色のランプ',description:'部屋にあたたかい灯りを足せるようになります。',threshold:10}),
  ]);
  const ALBUM = Object.freeze({
    first: ['はじめての一歩','猫がこちらの気配を受け入れてくれた日。'],
    play: ['羽根を追いかけた日','同じおもちゃを見つめて、短い時間を一緒に過ごした。'],
    variety: ['いろいろな、いつものこと','違う過ごし方を三つ。暮らしのリズムが少しそろった。'],
    space: ['静かに待てた日','いまは触らない。猫が選ぶ距離を、そっと見守った。'],
    familiar: ['おなじみの場所','猫とのふれあいに、何度か好まれる場所が見えてきた。'],
    feather: ['小さな羽根の贈り物','一緒の時間を重ねて、お部屋に新しい彩りが増えた。'],
    lamplight: ['琥珀色の夜','静かな時間を重ねるうちに、部屋にやさしい灯りがともった。'],
  });
  const has = (obj,key) => Object.hasOwn(obj,key);
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const integer = (n,max) => Number.isFinite(n) ? Math.min(max,Math.max(0,Math.round(n))) : 0;
  const validAt = n => Number.isSafeInteger(n) && n >= 0 && n < 253402214400000;
  const validDay = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
  const validId = x => typeof x === 'string' && x.length > 0 && x.length <= 96;
  const preferenceStatus = ({accepted,declined}) =>
    declined >= 2 && declined>accepted ? 'give-space' :
    accepted >= 2 && accepted>declined ? 'favorite' :
    accepted+declined > 0 ? 'observing' : 'unknown';
  const preferenceNotes = Object.freeze({
    'give-space':'控えめに見守るとよさそう',favorite:'気に入っている様子',observing:'様子を見ているところ',unknown:'まだ未観察'
  });

  function dayKey(at) {
    if(!validAt(at)) return '';
    const d=new Date(at);
    return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  const daily = (date='') => ({date, actions:[], varietyBonus:false, declined:false, observations:[]});
  function create(seed=0) {
    return {
      version:1, seed:integer(seed,0xffffffff), lastAt:null, seen:[], bond:0,
      day:daily(),
      preferences:Object.fromEntries(Object.keys(ZONES).map(z=>[z,{accepted:0,declined:0}])),
      album:[],
    };
  }
  function normalize(raw,seed=0) {
    const state=create(seed);
    if(!obj(raw)||raw.version!==1) return state;
    state.seed=Number.isFinite(raw.seed)?integer(raw.seed,0xffffffff):state.seed;
    state.lastAt=validAt(raw.lastAt)?raw.lastAt:null;
    state.bond=integer(raw.bond,9999);
    if(Array.isArray(raw.seen)) state.seen=[...new Set(raw.seen.slice(-64).filter(validId))];
    if(obj(raw.day)&&validDay(raw.day.date)){
      state.day={
        date:raw.day.date,
        actions:Array.isArray(raw.day.actions)?[...new Set(raw.day.actions.slice(0,20).filter(a=>ACTIONS.includes(a)))]:[],
        varietyBonus:raw.day.varietyBonus===true,
        declined:raw.day.declined===true,
        observations:Array.isArray(raw.day.observations)?[...new Set(raw.day.observations.slice(0,20)
          .filter(v=>typeof v==='string'&&/^(head|chin|back|belly):(accepted|declined)$/.test(v)))]:[],
      };
      if(state.day.actions.length<3)state.day.varietyBonus=false;
    }
    if(obj(raw.preferences))for(const z of Object.keys(ZONES)){
      const v=raw.preferences[z];
      if(obj(v))state.preferences[z]={accepted:integer(v.accepted,999),declined:integer(v.declined,999)};
    }
    if(Array.isArray(raw.album)){
      const seen=new Set();
      for(const m of raw.album.slice(0,32)){
        if(!obj(m)||!has(ALBUM,m.id)||!validAt(m.at)||seen.has(m.id))continue;
        seen.add(m.id);state.album.push({id:m.id,at:m.at});
      }
      state.album.sort((a,b)=>b.at-a.at);
    }
    return state;
  }

  const note = ({id,at}) => ({id,at,title:ALBUM[id][0],description:ALBUM[id][1]});
  function record(raw,event) {
    const state=normalize(raw);
    const outcome={awarded:0,newMementos:[],newUnlocks:[],reason:null};
    // Event identity must come from the authoritative care record.
    if(!obj(event)||!ACTIONS.includes(event.action)||!validAt(event.at)||!validId(event.id)||
       !['accepted','declined'].includes(event.reaction)){
      outcome.reason='invalid';return {state,outcome};
    }
    if(state.seen.includes(event.id)){outcome.reason='duplicate';return {state,outcome};}
    const date=dayKey(event.at);
    if((state.lastAt!==null&&event.at<state.lastAt)||(state.day.date&&date<state.day.date)){
      outcome.reason='older';return {state,outcome};
    }
    if(state.day.date!==date)state.day=daily(date);
    state.lastAt=event.at;
    state.seen.push(event.id);
    if(state.seen.length>64)state.seen.shift();
    const earn = id => {
      if(state.album.some(m=>m.id===id))return;
      const item={id,at:event.at};
      state.album.unshift(item);outcome.newMementos.push(note(item));
    };
    if(event.action==='pet'||event.action==='brush'){
      const zone=event.action==='brush'?'back':event.zone;
      if(has(ZONES,zone)){
        const signature=zone+':'+event.reaction;
        if(!state.day.observations.includes(signature)){
          state.day.observations.push(signature);
          const pref=state.preferences[zone];
          pref[event.reaction]=integer(pref[event.reaction]+1,999);
          if(event.reaction==='accepted'&&preferenceStatus(pref)==='favorite')earn('familiar');
        }
      }
    }
    if(event.reaction==='declined'){
      state.day.declined=true;outcome.reason='declined';return {state,outcome};
    }
    const old=state.bond;
    earn('first');
    if(event.action==='play')earn('play');
    if(event.action==='rest'&&state.day.declined)earn('space');
    if(!state.day.actions.includes(event.action)){
      state.day.actions.push(event.action);
      state.bond++;
    }
    if(state.day.actions.length>=3&&!state.day.varietyBonus){
      state.day.varietyBonus=true;state.bond+=2;earn('variety');
    }
    state.bond=integer(state.bond,9999);
    outcome.awarded=state.bond-old;
    for(const u of UNLOCKS)if(old<u.threshold&&state.bond>=u.threshold){
      outcome.newUnlocks.push(u.id);earn(u.id);
    }
    return {state,outcome};
  }

  function view(raw,now=Date.now()) {
    const state=normalize(raw);
    const date=dayKey(now);
    const d=state.day.date===date?state.day:daily(date);
    const unlocks=UNLOCKS.map(u=>({...u,unlocked:state.bond>=u.threshold,
      remaining:Math.max(0,u.threshold-state.bond)}));
    return {
      bond:state.bond,
      today:{date,actions:d.actions,count:d.actions.length,varietyBonus:d.varietyBonus},
      preferences:Object.entries(ZONES).map(([zone,label])=>{
        const pref=state.preferences[zone],status=preferenceStatus(pref);
        return {zone,label,...pref,status,note:preferenceNotes[status]};
      }),
      album:state.album.map(note),
      unlocks,
      nextUnlock:unlocks.find(u=>!u.unlocked)||null,
    };
  }

  globalThis.NekoProgression=Object.freeze({KEY,create,normalize,record,view,dayKey});
})();
