import test from 'node:test';import assert from 'node:assert/strict';
import {portraitKey,portraitPainter,PORTRAIT_POSES} from '../src/cat-portrait.mjs';
import {POSITIONS} from '../src/cat-portrait-data.mjs';
test('portrait atlas covers rest, walk, sleep, cues and every play pose',()=>{
  assert.ok(PORTRAIT_POSES.length>=14);
  for(const name of ['eat','drink','groom','stretch']) assert.equal(portraitKey(name),name);
  assert.deepEqual([0,3,6,9].map(n=>portraitKey('walk',n)),['walkA','walkB','walkA','walkB']);
  for(const name of ['rest','sleep','sit','stalk','pounce','land','swat','eat','drink','groom','stretch']) assert.ok(POSITIONS[portraitKey(name)]);
});
test('portrait keeps a stable draw origin and does not flash the old face on load',()=>{
  let img, args;class Stub{constructor(){img=this}}
  const draw=portraitPainter(Stub),g={drawImage(...a){args=a}};
  assert.equal(draw(g,'walk',3,-72,-83,144,104),true);assert.equal(args,undefined);
  img.naturalWidth=864;img.onload();assert.equal(draw(g,'walk',3,-72,-83,144,104),true);
  assert.deepEqual(args,[img,...POSITIONS.walkB,-72,-83,144,104]);
  img.onerror();assert.equal(draw(g,'rest',0,-72,-83,144,104),false);
});
