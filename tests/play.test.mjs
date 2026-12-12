import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../src/life.mjs';
import {proposePlay,resolvePlay,restingCat} from '../src/play.mjs';
test('play varies low, high, still and accepts each observed cue without a timer',()=>{
 const s=fresh();
 assert.deepEqual([0,1,2,3].map(n=>proposePlay(s,n).move),['low','high','still','low']);
 for(let i=0;i<3;i++){
  const cue=proposePlay(s,i), yes=resolvePlay(cue,cue.move);
  assert.equal(yes.id,'play');assert.equal(yes.matched,true);
  assert.equal(resolvePlay(cue,cue.move==='high'?'low':'high').id,null);
 }
});
test('sleep, hiding, stress, low play and fatigue always offer a quiet activity',()=>{
 for(const flag of [{action:'sleep'},{action:'hide'},{stress:59},{play:11},{sleep:79}]){
  const s=Object.assign(fresh(),flag);
  assert.equal(restingCat(s),true);
  const cue=proposePlay(s,0);
  assert.equal(resolvePlay(cue,'high').id,'rest');
  assert.equal(resolvePlay(cue,'invalid'),null);
 }
});
