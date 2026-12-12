import test from 'node:test';import assert from 'node:assert/strict';
import {PLAY_WINDOW,roomPlay,playFeather} from '../src/cat-play-presentation.mjs';
test('pouncing is a one-shot, with higher reach for an elevated lure',()=>{
 assert.equal(roomPlay(1.25,'low').pose,'pounce');
 assert.ok(roomPlay(1.25,'high').lift>roomPlay(1.25,'low').lift);
 assert.equal(roomPlay(PLAY_WINDOW,'low'),null);
 assert.equal(roomPlay(80,'low'),null);
 assert.equal(roomPlay(1.25,'high',true),null);
});
test('waiting yields a grounded reach and a feather that stays still',()=>{
 const frames=Array.from({length:44},(_,i)=>roomPlay(i/10,'still'));
 assert.ok(frames.every(x=>x.lift===0));
 assert.ok(frames.some(x=>x.pose==='swat'));
 assert.deepEqual(playFeather('still',0),playFeather('still',4));
 assert.ok(playFeather('high',2).y<playFeather('low',2).y);
 assert.ok(playFeather('low',2).y<=230);
});
