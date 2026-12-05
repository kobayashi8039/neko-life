import test from 'node:test';
import assert from 'node:assert/strict';
import {environment,sanitizeSettings} from '../src/environment.mjs';
test('local time maps to all four phases',()=>{for(const [h,phase] of [[0,'night'],[5,'dawn'],[8,'day'],[16,'dusk'],[19,'night']])assert.equal(environment(new Date(2026,0,1,h).getTime()).phase,phase)});
test('weather is deterministic in each six-hour window and overrides work',()=>{const t=new Date(2026,0,1,8).getTime();assert.deepEqual(environment(t),environment(t+60000));for(const w of ['clear','cloudy','rain']){const e=environment(t,w,'dusk');assert.equal(e.weather,w);assert.equal(e.phase,'dusk');assert.equal(e.rain,w==='rain')}});
test('settings are sanitized',()=>{assert.deepEqual(sanitizeSettings({sound:'yes',volume:4,weather:'bad',phase:'bad',name:' 猫 '}),{sound:false,volume:1,weather:'auto',phase:'auto',name:'猫'});assert.equal(sanitizeSettings(null).volume,.35)});
