import test from 'node:test';
import assert from 'node:assert/strict';
import './gameplay.js';

const P=globalThis.NekoProgression;
const date=(d,h=12,min=0)=>new Date(2026,11,d,h,min,0).getTime();
const action=(at,action,opts={})=>({id:[at,action,opts.zone||''].join(':'),at,action,reaction:'accepted',...opts});
const take=(state,...events)=>events.reduce((s,e)=>P.record(s,e).state,state);

test('a varied pair of local days reaches both purely decorative unlocks',()=>{
  const init=P.create(51);
  const rows=[
    action(date(10,17),'play'),action(date(10,17,1),'pet',{zone:'chin'}),action(date(10,17,2),'rest'),
    action(date(11,15),'play'),action(date(11,15,1),'pet',{zone:'chin'}),action(date(11,15,2),'rest'),
  ];
  const s=take(init,...rows);
  assert.deepEqual(init,P.create(51),'pure event inputs');
  assert.equal(P.view(s,date(11,16)).bond,10);
  assert.equal(P.view(s,date(11,16)).nextUnlock,null);
  assert.deepEqual(P.view(s,date(11,16)).unlocks.map(x=>[x.id,x.unlocked]),[['feather',true],['lamplight',true]]);
  assert.equal(P.view(s,date(11,16)).preferences.find(x=>x.zone==='chin').status,'favorite');
  assert.ok(P.view(s,date(11,16)).album.some(x=>x.id==='familiar'));
  assert.deepEqual(take(P.create(51),...rows),s,'deterministic replay');
});

test('same action and duplicate event cannot farm points or evidence',()=>{
  const ev=action(date(10,12),'pet',{zone:'head'});
  const first=P.record(P.create(),ev);
  const repeat=P.record(first.state,action(date(10,12,1),'pet',{zone:'head'}));
  assert.equal(first.outcome.awarded,1);
  assert.equal(repeat.outcome.awarded,0);
  assert.equal(repeat.state.preferences.head.accepted,1);
  assert.equal(P.record(repeat.state,ev).outcome.reason,'duplicate');
  const withAnotherZone=P.record(repeat.state,action(date(10,12,2),'pet',{zone:'chin'}));
  assert.equal(withAnotherZone.outcome.awarded,0);
  assert.equal(withAnotherZone.state.preferences.chin.accepted,1);
});

test('decline respects boundaries, never adds or subtracts points',()=>{
  let s=P.create();
  const declines=[
    action(date(10,15),'pet',{zone:'belly',reaction:'declined'}),
    action(date(10,15,1),'pet',{zone:'belly',reaction:'declined'}),
    action(date(11,15),'pet',{zone:'belly',reaction:'declined'}),
  ];
  for(const e of declines){
    const r=P.record(s,e);assert.equal(r.outcome.awarded,0);
    assert.equal(r.outcome.reason,'declined');s=r.state;
  }
  const muted=P.view(s,date(11,15));
  assert.ok(muted.album.length===0);
  assert.equal(muted.preferences.find(x=>x.zone==='belly').status,'give-space');
  const pause=P.record(s,action(date(11,15,1),'rest'));
  assert.equal(pause.outcome.awarded,1);
  assert.ok(pause.outcome.newMementos.some(x=>x.id==='space'));
});

test('day boundary is local; long absence never loses collectibles',()=>{
  const before=new Date(2026,11,10,23,58).getTime();
  const after=new Date(2026,11,11,0,3).getTime();
  const s=take(P.create(),action(before,'rest'),action(after,'rest'));
  assert.equal(P.dayKey(before),'2026-12-10');
  assert.equal(P.dayKey(after),'2026-12-11');
  assert.equal(s.bond,2);
  assert.deepEqual(P.view(s,date(24)).today.actions,[]);
  assert.equal(P.view(s,date(24)).bond,2);
  const prior=P.record(s,action(new Date(2026,11,10,23,59).getTime(),'play'));
  assert.equal(prior.outcome.reason,'older');
  assert.deepEqual(prior.state,s);
});

test('sidecar JSON round-trip and hostile/corrupt fields are normalized',()=>{
  const s=take(P.create(),action(date(10),'play'));
  assert.deepEqual(P.normalize(JSON.parse(JSON.stringify(s))),s);
  assert.deepEqual(P.normalize({version:33,bond:99}),P.create());
  const v=P.view({version:1,bond:-3,album:[{id:'constructor',at:date(10)}, {id:'first',at:date(10),title:'<img>'}],
    preferences:{chin:{accepted:Infinity,declined:-4}}},date(10));
  assert.equal(v.bond,0);assert.equal(v.album.length,1);assert.equal(v.album[0].title,'はじめての一歩');
  assert.equal(v.preferences.find(x=>x.zone==='chin').status,'unknown');
  assert.equal(P.record(s,{at:NaN}).outcome.reason,'invalid');
});
