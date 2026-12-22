/* 1.430.0: PAGAMENTOS na tela aberta - ULTIMOS ENCERRADOS embaixo dos em aberto, mesmo card; tocar carrega a esquerda. FOTO=arq.png */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();let ok=true;for(const [w,hh] of [[1183,595],[867,669]]){const pg=await b.newPage({viewport:{width:w,height:hh}});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.goto('file://'+ARQ);await pg.waitForTimeout(2500);
const r=await pg.evaluate(async()=>{const W=ms=>new Promise(f=>setTimeout(f,ms));showScreen('pag');await W(500);
 const D=(i,e)=>({id:'P'+i,nome:'DOC '+i,valor_total:1000,pagamentos:[{desc:'PIX',valor:e?'1.000,00':'400,00'}],created_at:'2026-11-0'+i+'T10:00:00Z',encerrado_em:e?'2026-12-1'+i+'T10:00:00Z':null});
 MESA_pagUltTs=Date.now();MESA_pagUlt=[D(1),D(2),D(3)];MESA_pagAbe=MESA_pagUlt;MESA_pagFim=[D(4,1),D(5,1),D(6,1),D(7,1),D(8,1)];MESA_pagSig=null;MESA_pagPinta(true);
 const d=document.getElementById('vb-mesa-dir'),t=d.innerText.replace(/\s+/g,' ');const c=[...d.querySelectorAll('[onclick^="MESA_pagToque("]')];
 const est=e=>[e,...e.querySelectorAll('*')].map(n=>{const s=getComputedStyle(n);return [s.fontSize,s.fontWeight,s.color,s.marginTop,Math.round(n.getBoundingClientRect().height)].join('/')}).join();
 return {t,n:c.length,igual:c.length>3&&est(c[0])===est(c[3]),pe:Math.round(c[c.length-1].getBoundingClientRect().bottom)};});
if(process.env.FOTO) await pg.screenshot({path:process.env.FOTO.replace('.png','_'+w+'.png')});
const n=await pg.evaluate(async()=>{if(typeof MESA_pagFim==='undefined')return '';const x=document.querySelector('[onclick="MESA_pagToque(0,1)"]');if(!x)return '';x.click();await new Promise(f=>setTimeout(f,900));return document.getElementById('pag-nome').value;}).catch(e=>String(e));
console.log(w,JSON.stringify(r),n,errs);ok=ok&&!errs.length&&r.n===8&&r.igual&&/ÚLTIMOS ENCERRADOS DOC 4 14\/12 TOTAL R\$ 1\.000,00 · QUITADO DOC 5/.test(r.t)&&n==='DOC 4';await pg.close();}
await b.close();console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
