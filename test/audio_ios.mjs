const { chromium } = await import(process.env.PW || 'playwright');
const b = await chromium.launch({executablePath: process.env.CHROME || undefined, args:['--autoplay-policy=no-user-gesture-required']}); const errs=[];
const ctx = await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',hasTouch:true}); const p = await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__sess=[]; Object.defineProperty(navigator,'audioSession',{value:{set type(v){ window.__sess.push(v); }, get type(){ return window.__sess.at(-1)||'auto'; }}}); });
await p.goto(process.env.SA_URL); await p.waitForTimeout(600);
await p.fill('#pname','音'); await p.click('[data-act=profnew]'); await p.waitForTimeout(300);
const r={};
// bgm off (default): ambient, no silent element playing
await p.mouse.click(200,400); await p.waitForTimeout(300);
r.ambient = await p.evaluate(()=>navigator.audioSession.type==='ambient' && (!SFX.el||SFX.el.paused) && SFX.ctx && SFX.ctx.state==='running');
// turn bgm on: playback + music
await p.evaluate(()=>ACT.togglebgm()); await p.waitForTimeout(400);
r.playback = await p.evaluate(()=>navigator.audioSession.type==='playback' && BGM.on);
// leave the page and come back
await p.evaluate(()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); });
r.stopped = await p.evaluate(()=>!BGM.on && SFX.stale);
await p.evaluate(()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); document.dispatchEvent(new Event('visibilitychange')); });
await p.waitForTimeout(1500);
r.waitsForTap = await p.evaluate(()=>!BGM.on && SFX.stale && IOS); await p.mouse.click(200,400); await p.waitForTimeout(1500); r.resumed = await p.evaluate(()=>BGM.on && SFX.ctx.state==='running' && !SFX.stale);
// simulate iOS-style dead context: suspend + stale, then a tap must rebuild and restart
await p.evaluate(async()=>{ BGM.on=false; await SFX.ctx.suspend(); SFX.stale=true; window.__old=SFX.ctx; });
await p.mouse.click(200,400); await p.waitForTimeout(1500);
r.rebuilt = await p.evaluate(()=>BGM.on && SFX.ctx.state==='running');
// turn bgm off: back to ambient, silent element paused
await p.evaluate(()=>ACT.togglebgm()); await p.waitForTimeout(300);
r.ambientAgain = await p.evaluate(()=>navigator.audioSession.type==='ambient' && (!SFX.el||SFX.el.paused) && !BGM.on);
console.log(JSON.stringify(r)); await b.close();
console.log(Object.values(r).every(Boolean)&&!errs.length?'NO ERRORS':'FAILED '+errs.join('|'));
