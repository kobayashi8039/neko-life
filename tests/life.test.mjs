import test from 'node:test';import assert from 'node:assert/strict';import{fresh,care,catchUp,valid,scores}from '../src/life.mjs';
test('初期状態と7日経過で値が範囲内',()=>{let s=fresh(1700000000000);assert.ok(valid(s));catchUp(s,s.last+7*86400000);assert.ok(valid(s));assert.ok(s.logs.length<=80)});
test('撫で方は状態によって反応が変わる',()=>{let s=fresh();let trust=s.trust;care(s,'pet');assert.ok(s.trust>trust);s.stress=70;trust=s.trust;care(s,'pet');assert.equal(s.trust,trust);assert.ok(s.stress>70)});
test('餌なしでは食事を選べない',()=>{let s=fresh();s.food=0;assert.equal(scores(s).eat,-1);care(s,'feed');assert.equal(s.food,100)});
test('時間逆行で状態を変えない',()=>{let s=fresh();let old=JSON.stringify(s);catchUp(s,s.last-1);assert.equal(JSON.stringify(s),old)});
test('壊れたセーブを拒否',()=>{let s=fresh();s.hunger=101;assert.equal(valid(s),false)});
