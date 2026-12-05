// localStorage remains the synchronous authoritative save; IndexedDB is a fallback/mirror.
const DB='neko-life',STORE='saves',KEY='current';
export function openMirror(factory=globalThis.indexedDB){
 if(!factory)return Promise.resolve(null);
 return new Promise(resolve=>{let done=false;const finish=v=>{if(!done){done=true;clearTimeout(timer);resolve(v)}else if(v)v.close()};const timer=setTimeout(()=>finish(null),1200);
 try{const req=factory.open(DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};req.onsuccess=()=>finish(req.result);req.onerror=req.onblocked=()=>finish(null)}catch{finish(null)}});
}
export function readMirror(db){return new Promise(resolve=>{if(!db)return resolve(null);try{const r=db.transaction(STORE,'readonly').objectStore(STORE).get(KEY);r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>resolve(null)}catch{resolve(null)}})}
export function writeMirror(db,s){return new Promise(resolve=>{if(!db)return resolve(false);try{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(JSON.parse(JSON.stringify(s)),KEY);tx.oncomplete=()=>resolve(true);tx.onerror=tx.onabort=()=>resolve(false)}catch{resolve(false)}})}
