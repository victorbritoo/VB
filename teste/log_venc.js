/* 1.423.2: log de RECEBIVEIS -- pagamento e baixa levam "VENC dd/mm/aaaa" logo depois do nome da operacao. Uso: node teste/log_venc.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={log:[],parcela_pagamentos:[],parcela_baixas:[]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('ren'));await pg.waitForTimeout(1200);
 await pg.evaluate(()=>{ const x={key:'ant|o1|0',tab:'ant',opId:'o1',idx:0,cliente:'FULANO',rot:'OP TESTE · #OUT/26',venc:'2026-12-15',valor:13800};
   REN_cache.map[x.key]=x; REN_gravaBaixa(x, 13800, '2026-12-16', null); });
 await pg.waitForTimeout(1500);
 const l=await pg.evaluate(()=>(__DB.log||[]).filter(r=>r.modulo==='RECEB\u00cdVEIS').map(r=>r.acao+' | '+r.detalhe));
 const ok=l.some(t=>t==='pagamento | OP TESTE · #OUT/26 · VENC 15/12/2026 · R$ 13.800,00 · 16/12/2026')&&l.some(t=>t==='baixa | OP TESTE · #OUT/26 · VENC 15/12/2026 · R$ 13.800,00')&&!errs.length;
 console.log(JSON.stringify(l),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
