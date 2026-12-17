/* 1.424.0: logs de RECEBIVEIS e PAGAMENTO mais completos (operacao, VENC, socio, antes -> depois). Uso: node teste/log_completo.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={log:[],parcela_pagamentos:[{id:'p9',op_tab:'ven',op_id:'o1',parcela_idx:0,valor:4500,data:'2026-12-10',nota:'PIX'}],parcela_baixas:[],repasse_previsto:[],pagamentos:[{id:'g1',nome:'FOLHA TESTE',valor_total:10000,pagamentos:[{desc:'A',valor:'4.000,00'}]}]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('ren'));await pg.waitForTimeout(1200);
 await pg.evaluate(()=>{ const x={key:'ven|o1|0',tab:'ven',opId:'o1',idx:0,cliente:'FULANO',rot:'RELOGIO TESTE',venc:'2026-12-15',valor:13800};
   REN_cache.map[x.key]=x; REN_cache.opInfo=REN_cache.opInfo||{}; REN_cache.opInfo['ven|o1']={socio:'BELTRANO',vs:5000,vt:13800};
   REN_cache.pags=REN_cache.pags||{}; try{ REN_cache.pags[x.key]=[__DB.parcela_pagamentos[0]]; }catch(e){}
   const row={op_tab:'ven',op_id:'o1',parcela_idx:0,valor:5000,data:'2026-12-17',nota:'PG GRUPO'};
   VB_log('RECEB\u00cdVEIS','repasse adiantado', x.cliente, REN_rotVenc(x)+(REN_socioLog(x)?(' \u00b7 '+REN_socioLog(x)):'')+' \u00b7 '+HIST_fmtMoeda(row.valor));
   HIST_rowsCache=[__DB.pagamentos[0]]; const el=document.createElement('div'); el.setAttribute('data-enc-idx','0'); HIST_clickEncerra(el,{stopPropagation(){}}); });
 await pg.waitForTimeout(1200);
 const l=await pg.evaluate(()=>(__DB.log||[]).map(r=>r.acao+' | '+r.detalhe));
 const ok=l.some(t=>t==='repasse adiantado | RELOGIO TESTE · VENC 15/12/2026 · BELTRANO · R$ 5.000,00')&&l.some(t=>t==='encerrou | Total: R$ 10.000,00 · Pago: R$ 4.000,00 · Saldo: R$ 6.000,00')&&!errs.length;
 console.log(JSON.stringify(l),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
