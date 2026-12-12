const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 const link=process.env.TEST_ROOT, freshRoot=process.cwd(), oldRoot=process.env.TEST_OLD;
 const base=process.env.TEST_URL;
 const setRoot=root=>{fs.symlinkSync(root,link+'.next','dir');fs.renameSync(link+'.next',link)};
 try{
  setRoot(oldRoot);
  const {fresh}=await import(path.resolve('src/life.mjs'));
  const ctx=await browser.newContext();
  const old=await ctx.newPage();
  const state={...fresh(Date.now()),bond:64,affection:61};
  await old.addInitScript(s=>{if(!sessionStorage.seedOld){localStorage.setItem('neko-life-v2',JSON.stringify(s));sessionStorage.seedOld='yes'}},state);
  await old.goto(base);await old.locator('#actions button').first().waitFor();
  await old.locator("#settings summary").click();
  await old.locator('#name').fill('ミント');await old.locator('#name').blur();
  await old.waitForFunction(()=>navigator.serviceWorker.controller);
  await old.waitForFunction(()=>document.querySelector('#save-status').textContent.includes('二重保存'));
  setRoot(freshRoot);
  await old.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
  await old.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting);
  await old.close();
  let page;
  for(let i=0;i<6;i++){
   await new Promise(resolve=>setTimeout(resolve,600));
   page=await ctx.newPage();await page.goto(base);
   if(await page.locator('#play-open').count())break;
   await page.close();page=null;
  }
  assert.ok(page,'v0.5.1 did not become active after v0.4 closed');
  await page.addInitScript(()=>{if(!sessionStorage.cleared){localStorage.removeItem('neko-life-v2');sessionStorage.cleared='yes'}});
  await page.reload();await page.locator('#play-open').waitFor();
  await page.waitForFunction(()=>document.querySelectorAll('#actions button').length===7);
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  assert.equal(await page.locator('#cat-name').textContent(),'ミント');
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('neko-life-v2')));
  assert.equal(persisted.version,2);assert.equal(persisted.bond,64);assert.equal(persisted.affection,61);
  assert.equal(persisted.created,state.created);
  await ctx.setOffline(true);await page.reload();await page.locator('#play-open').waitFor();
  assert.equal(await page.locator('#cat-name').textContent(),'ミント');
  await ctx.close();
  const isolated=await browser.newContext();const legacy=await isolated.newPage();
  const init={...fresh(Date.now()),version:1,trust:40,affection:42};
  await legacy.addInitScript(init=>{if(!sessionStorage.seed){localStorage.setItem('neko-life-v1',JSON.stringify(init));sessionStorage.seed='yes'}},init);
  await legacy.goto(base);await legacy.locator('#play-open').waitFor();
  const [v1,v2]=await legacy.evaluate(()=>['neko-life-v1','neko-life-v2'].map(k=>JSON.parse(localStorage.getItem(k))));
  assert.deepEqual(v1,init);assert.equal(v2.version,2);assert.equal(v2.bond,41);assert.equal(v2.trust,40);assert.equal(v2.affection,42);
  await isolated.close();
  console.log('PASS: actual v0.4 service worker upgrade, IndexedDB-only save, cat name, offline reload, v1 migration and unchanged v1 backup');
 }finally{await browser.close();setRoot(freshRoot)}
})().catch(e=>{console.error(e);process.exitCode=1});
