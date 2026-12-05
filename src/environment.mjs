// Virtual weather, deterministic by local calendar day, independent of cat RNG.
const phases=['night','dawn','day','dusk'];
const labels={night:'夜',dawn:'朝焼け',day:'昼',dusk:'夕暮れ'};
const weatherLabels={clear:'晴れ',cloudy:'曇り',rain:'雨'};
const icons={clear:'☀',cloudy:'☁',rain:'☔'};
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0}
export function environment(t=Date.now(),weatherMode='auto',phaseMode='auto'){
 const d=new Date(Number.isFinite(t)?t:Date.now()),h=d.getHours()+d.getMinutes()/60;
 const phase=phases.includes(phaseMode)?phaseMode:h>=5&&h<8?'dawn':h>=8&&h<16?'day':h>=16&&h<19?'dusk':'night';
 const key=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
 const bucket=Math.floor(h/6),n=hash(key*4+bucket)%100;
 const weather=Object.hasOwn(weatherLabels,weatherMode)?weatherMode:n<40?'clear':n<65?'cloudy':'rain';
 return {phase,weather,phaseLabel:labels[phase],weatherLabel:weatherLabels[weather],icon:weather==='clear'&&phase==='night'?'☾':icons[weather],rain:weather==='rain',light:phase==='day'?1:phase==='night'?0:.58};
}
export function sanitizeSettings(s){return {sound:s?.sound===true,volume:Number.isFinite(s?.volume)?Math.max(0,Math.min(1,s.volume)):.35,weather:['auto','clear','cloudy','rain'].includes(s?.weather)?s.weather:'auto',phase:['auto',...phases].includes(s?.phase)?s.phase:'auto',name:typeof s?.name==='string'?s.name.trim().slice(0,24):''}}
