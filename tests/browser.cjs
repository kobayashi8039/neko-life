const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage'],headless:true});
try {
 const all=[], artifact=process.env.SCREENSHOTS;
 const base=process.env.TEST_URL||'http://127.0.0.1:8734/';
 const KEY='neko-life-v2';
 for(const width of [320,390,768,1280]){
  const context=await browser.newContext({viewport:{width,height:width<800?844:900},isMobile:width<650,hasTouch:width<650});
  const page=await context.newPage();
  page.on('pageerror',e=>all.push(String(e)));
  await page.goto(base);
  await page.waitForFunction(()=>document.querySelectorAll('#actions button').length===7);
  const facts=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
    height:Math.min(...[...document.querySelectorAll('#actions button')].map(b=>b.getBoundingClientRect().height)),
    wr:document.querySelector('canvas').clientWidth/document.querySelector('canvas').clientHeight,gsap:globalThis.gsap?.version,
    scene:document.querySelector('canvas').getContext('2d').getImageData(150,150,1,1).data[3]}));
  assert.ok(facts.overflow<=1,JSON.stringify(facts));assert.ok(facts.height>=44);assert.ok(Math.abs(facts.wr-9/7)<.03);
  assert.equal(facts.gsap,'3.13.0');assert.equal(facts.scene,255);
  if(artifact && [390,1280].includes(width))await page.screenshot({path:artifact+'/neko-life-'+width+'.png'});
  await context.close();
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,timezoneId:'Asia/Tokyo'});
 const page=await ctx.newPage();page.on('pageerror',e=>all.push(String(e)));
 await page.goto(base); await page.locator('#play-open').click();
 assert.equal(await page.locator('#play-session').isVisible(),true);
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.move),'high');
 const split=await page.evaluate(()=>[document.querySelector('canvas').getBoundingClientRect().bottom,document.querySelector('#play-panel').getBoundingClientRect().top]);
 assert.ok(split[0]<=split[1],JSON.stringify(split));
 if(artifact)await page.screenshot({path:artifact+'/neko-life-playing.png'});
 await page.locator('[data-move=high]').click();
 assert.match(await page.locator('#play-result').textContent(),/見送った/);
 await page.locator('[data-move=low]').click();
 assert.match(await page.locator('#play-result').textContent(),/ラグの端/);
 assert.match(await page.locator('#activity').textContent(),/羽を/);
 await page.locator('#actions button').filter({hasText:'ごはん'}).click();
 await page.locator('#actions button').filter({hasText:'水替え'}).click();
 assert.match(await page.locator('#progress-bond').textContent(),/5 ／/);
 assert.ok(await page.locator('#album .memory-card').count()>=3);
 const feather=page.locator('[data-prop=feather]');
 assert.equal(await feather.isEnabled(),true);
 await feather.click();
 assert.equal(await feather.getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('[data-prop=lamplight]').isEnabled(),false);
 if(artifact)await page.locator('#album-title').scrollIntoViewIfNeeded().then(()=>page.screenshot({path:artifact+'/neko-life-album.png',fullPage:true}));
 const photoPromise=page.waitForEvent('download');
 await page.locator('#photo').click();
 const photo=await photoPromise;
 assert.equal(photo.suggestedFilename(),'neko-life-room.png');
 if(artifact)await photo.saveAs(artifact+'/neko-life-room.png');
 await page.reload();
 assert.equal(await feather.getAttribute('aria-pressed'),'true');
 assert.match(await page.locator('#progress-bond').textContent(),/5 ／/);
 assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'),'false');
 await page.locator('#sound-toggle').click();
 assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'),'true');
 await page.locator('#sound-toggle').click();
 assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'),'false');
 await page.locator('#monitor summary').click();
 const exportPromise=page.waitForEvent('download');
 await page.locator('#export').click();
 const backup=await exportPromise;
 const data=JSON.parse(await require('node:fs/promises').readFile(await backup.path(),'utf8'));
 assert.equal(data.version,1);assert.equal(data.progress.bond,5);assert.ok(data.props.feather);
 await page.waitForFunction(()=>navigator.serviceWorker.controller && document.querySelector('#pwa-status').textContent.includes('オフライン準備完了'));
 await ctx.setOffline(true);
 await page.reload();await page.locator('#play-open').waitFor();assert.match(await page.locator('#progress-bond').textContent(),/5 ／/);
 await ctx.close();
 const night=await browser.newContext({timezoneId:'Asia/Tokyo',reducedMotion:'reduce',acceptDownloads:true});
 const revisit=await night.newPage();revisit.on('pageerror',e=>all.push(String(e)));
 const invariant='private preview data must stay untouched';
 await revisit.addInitScript(({data,invariant,KEY})=>{
  const old=JSON.parse(JSON.stringify(data.life));
  old.action='sleep';old.actionSince=old.last;old.actionUntil=old.last+600000;
  if(!sessionStorage.getItem('verified')){
   localStorage.setItem(KEY,JSON.stringify(old));localStorage.setItem('neko-life-preview-050',invariant);
   localStorage.setItem('neko-life-studio-v1',JSON.stringify({progress:data.progress,props:data.props}));
   sessionStorage.setItem('verified','true');
  }
 },{data,invariant,KEY});
 await revisit.goto(base);await revisit.locator('#play-open').click();
 assert.match(await revisit.locator('#play-cue').textContent(),/静かに/);
 await revisit.locator('[data-move=still]').click();assert.match(await revisit.locator('#play-result').textContent(),/ひと休み/);
 assert.equal(await revisit.evaluate(()=>localStorage.getItem('neko-life-preview-050')),invariant);
 const next=structuredClone(data);
 const day=next.life.last+86400000;
 const {fresh}=await import(path.resolve('src/life.mjs'));
 next.life=fresh(day);next.life.created=day-86400000;
 await revisit.clock.setFixedTime(new Date(day));
 await revisit.locator('#monitor summary').click();
 await revisit.locator('#restore').setInputFiles({name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(next))});
 await revisit.waitForFunction(()=>document.querySelector('#backup-status').textContent.includes('読み込みました'));
 for(const label of ['ごはん','水替え','見守る'])await revisit.locator('#actions button').filter({hasText:label}).click();
 assert.match(await revisit.locator('#progress-bond').textContent(),/10 ／/);
 const lamp=revisit.locator('[data-prop=lamplight]');await lamp.click();assert.equal(await lamp.getAttribute('aria-pressed'),'true');
 assert.equal(await revisit.evaluate(()=>localStorage.getItem('neko-life-preview-050')),invariant);
 await night.close();
 assert.deepEqual(all,[]);console.log('PASS: four viewports, play branches, unlocks, persistence, photo, sound, backup/restore, isolated preview key and offline');
} finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
