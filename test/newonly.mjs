const { chromium } = await import(process.env.PW || 'playwright');
const b = await chromium.launch({executablePath: process.env.CHROME || undefined}); const errs=[];
const p = await (await b.newContext({viewport:{width:390,height:844}})).newPage(); p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.env.SA_URL); await p.waitForTimeout(600);
await p.fill('#pname','新'); await p.click('[data-act=profnew]'); await p.waitForTimeout(300);
const r = await p.evaluate(()=>{ const out={};
  // learn a few cards first so reviews are due
  const first=CLIST.slice(0,4); for(const c of first) for(const q of c.q){ grade(q.id,2); S.q[q.id].d=now()-DAY; }
  save(); home(); out.menu=!!document.querySelector('[data-act=newonly]') && /剩 \d+ 張/.test(document.body.textContent);
  const before=newCardsLeft();
  ACT.newonly(); out.chip=/只學新卡/.test(document.querySelector('.topbar').textContent);
  // walk 40 items answering correctly; none may be a review of an already-seen question
  const seenBefore=new Set(Object.keys(S.q)); let reviews=0, learns=0, qs=0;
  for(let k=0;k<40;k++){ const it=RUN.items[RUN.pos]; if(!it) break;
    if(it.t==='learn'){ learns++; ACT.learnok?ACT.learnok():(RUN.pos++,render()); continue; }
    if(it.t!=='q'){ RUN.pos++; render(); continue; }
    qs++; if(seenBefore.has(it.id)) reviews++;
    const q=Q[it.id]; const st=RUN.st;
    if(q.k==='mc') ACT.mc({i:q.a}); else if(q.k==='tf') ACT.tf({v:q.a?'1':'0'}); else { answer(2,true); }
    ACT.next(); }
  // a sync pull rebuilds the stream: it must stay in new-only mode
  RUN.st={t0:now()}; startFeed(RUN.newOnly); out.keepsMode=RUN.newOnly&&RUN.items.every(x=>x.t!=='q'||!seenBefore.has(x.id));
  out.noReviews=reviews===0; out.learned=learns>=3&&qs>=8; out.fewer=newCardsLeft()<before;
  // when nothing new is left the mode ends instead of falling back to reviews
  for(const c of CLIST) for(const q of c.q) if(!seen(q.id)) grade(q.id,2);
  RUN.items.length=RUN.pos; render(); out.ends=!RUN.endless && /summary|回合|結算|答對/.test(document.body.textContent);
  const old=RUN; ACT.newonly(); out.allDone=RUN===old && !newObjLeft() && newCardsLeft()===0;
  return out; });
console.log(JSON.stringify(r), errs.join('|')); await b.close();
console.log(Object.values(r).every(Boolean)&&!errs.length?'NO ERRORS':'FAILED');
