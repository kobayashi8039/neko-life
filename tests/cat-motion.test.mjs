import test from 'node:test';
import assert from 'node:assert/strict';
import { CAT_POSES, catSprite, sampleCatPlay } from '../src/cat-motion.mjs';

test('play progresses through four readable poses with bounded offsets', () => {
  const names = new Set();
  let airborne = 0, previous;
  for (let i=0; i<=440; i++) {
    const a=sampleCatPlay(i/100);
    assert.ok(CAT_POSES.includes(a.pose));
    assert.ok(Number.isInteger(a.frame) && a.frame>=0 && a.frame<12);
    assert.ok(a.dx>=-5 && a.dx<=12);
    assert.ok(a.lift>=0 && a.lift<=16);
    if(previous) {
      assert.ok(Math.abs(a.dx-previous.dx)<2);
      assert.ok(Math.abs(a.lift-previous.lift)<2);
    }
    airborne=Math.max(airborne,a.lift);
    previous=a;names.add(a.pose);
  }
  assert.deepEqual([...names], ['stalk','pounce','land','swat','rest']);
  assert.ok(airborne>14);
  assert.deepEqual(sampleCatPlay(4.4),sampleCatPlay(0));
  assert.deepEqual(sampleCatPlay(-17),sampleCatPlay(0));
  assert.deepEqual(sampleCatPlay(Infinity),sampleCatPlay(0));
  assert.deepEqual(sampleCatPlay(NaN),sampleCatPlay(0));
  for(const t of [0,.95,1.71,2.35,3.39,100])
    assert.deepEqual(sampleCatPlay(t,true),{pose:'rest',frame:0,dx:0,lift:0});
});

test('all 144 sprite combinations render finite paths in the original sprite size', () => {
  let sprites=0, paths=0;
  const ctx={
    scale(...a){assert.ok(a.every(Number.isFinite));},
    translate(...a){assert.ok(a.every(Number.isFinite));},
    rotate(...a){assert.ok(a.every(Number.isFinite));},
    depth:0, save(){this.depth++;},restore(){assert.ok(this.depth>0);this.depth--;},
    clip(path){assert.ok(path instanceof Path2D);}
  };
  const prior=globalThis.Path2D;
  globalThis.Path2D=class {constructor(path){assert.doesNotMatch(path,/NaN|undefined|Infinity/);}};
  const num=(...a)=>{assert.ok(a.filter(x=>typeof x==='number').every(Number.isFinite));};
  const painter=()=>({r:num,e:num,l:num,grad:num,p(path){paths++;assert.doesNotMatch(path,/NaN|undefined|Infinity/);}});
  const surface=(width,height)=>{sprites++;return {width,height,getContext:()=>ctx};};
  const rng=()=>()=>.5;

  try {
    for(const pose of CAT_POSES)for(let n=0;n<12;n++){
      const c=catSprite(pose,n,{surface,painter,rng});
      assert.deepEqual([c.width,c.height],[216,156]);
      assert.equal(ctx.depth,0,'save/restore balance');
    }
  } finally {
    if(prior===undefined) delete globalThis.Path2D;
    else globalThis.Path2D=prior;
  }
  assert.equal(sprites,144);
  assert.ok(paths>1200);
});
