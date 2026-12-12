import test from 'node:test';
import assert from 'node:assert/strict';
import {paintFeatherWand,paintGlassDepth,paintRoomDepth} from '../src/room-ambience.mjs';

function record(){
 const calls=[];
 const art={};
 for(const kind of ['r','p','e','l'])art[kind]=(...args)=>{
  for(const arg of args){
   if(typeof arg==='number')assert.ok(Number.isFinite(arg));
   if(typeof arg==='string')assert.doesNotMatch(arg,/NaN|Infinity|undefined/);
  }
  calls.push([kind,...args]);
 };
 return {calls,art};
}

test('room depth is deterministic and confined to a small drawing pass',()=>{
 const a=record(),b=record();
 paintRoomDepth(null,a.art);paintRoomDepth(null,b.art);
 assert.deepEqual(a.calls,b.calls);
 assert.ok(a.calls.length>20&&a.calls.length<65);
});

test('window glass reflections use fixed geometry and phase-aware light',()=>{
 const night=record(),day=record();
 paintGlassDepth(night.art,'night');paintGlassDepth(day.art,'day');
 assert.equal(night.calls.length,5);
 assert.equal(day.calls.length,night.calls.length);
 assert.notDeepEqual(day.calls,night.calls);
});

test('the one feather prop can be painted at rest or moved without copying geometry',()=>{
 const still=record(),moving=record();
 paintFeatherWand(still.art);
 paintFeatherWand(moving.art,{x:213,y:226,angle:-.3});
 assert.equal(still.calls.length,8);
 assert.equal(moving.calls.length,still.calls.length);
 assert.notDeepEqual(still.calls,moving.calls);
 for(const c of moving.calls.filter(c=>c[0]==='p'))assert.match(c[1],/^M.*Q.*Q.*Z$/);
});
