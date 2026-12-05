// Original synthesized ambience. No recordings, network, autoplay or external dependencies.
export function audioEngine(){
 let ac=null,master=null,rain=null,air=null,pending=false,enabled=false,volume=.35;
 function noise(seconds,low){
  const b=ac.createBuffer(1,Math.floor(ac.sampleRate*seconds),ac.sampleRate),a=b.getChannelData(0);
  let last=0;for(let i=0;i<a.length;i++){const x=Math.random()*2-1;last=last*.94+x*.06;a[i]=low?last*3:x*.4}
  const source=ac.createBufferSource();source.buffer=b;source.loop=true;
  const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=low?300:3400;
  const gain=ac.createGain();gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(master);source.start();return gain;
 }
 function ramp(node,v){if(node&&ac)node.gain.setTargetAtTime(v,ac.currentTime,.16)}
 async function start(){
  if(pending)return false;pending=true;
  try{
   if(!ac){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return false;ac=new C();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);rain=noise(4,false);air=noise(5,true)}
   await ac.resume();enabled=ac.state==='running';ramp(master,enabled?volume:0);return enabled;
  }catch{enabled=false;return false}finally{pending=false}
 }
 function stop(){enabled=false;ramp(master,0)}
 function update(env,v){volume=v;ramp(master,enabled?volume:0);ramp(rain,env.rain?.22:0);ramp(air,env.rain?.10:.055)}
 function voice(kind='purr'){
  if(!enabled||!ac||ac.state!=='running')return;
  const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  o.type=kind==='meow'?'triangle':'sine';o.frequency.setValueAtTime(kind==='meow'?520:43,t);
  o.frequency.exponentialRampToValueAtTime(kind==='meow'?270:36,t+.35);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(kind==='meow'?.035:.075,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.58);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+.6);o.onended=()=>{o.disconnect();g.disconnect()};
 }
 return {start,stop,update,voice};
}
