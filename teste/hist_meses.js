/* 1.419.0: Historico abre o mes corrente e o anterior; os mais antigos nascem recolhidos (qualquer quantidade). Uso: node teste/hist_meses.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{const D=Date,T0=new D(2026,11,2,9,0,0).getTime();function F(...a){return a.length?new D(...a):new D(T0);}F.prototype=D.prototype;F.now=()=>T0;F.parse=D.parse;F.UTC=D.UTC;window.Date=F;
  const op=(id,d)=>({id,nome:'OP '+id,cliente:'C',valor_bruto:100,valor_liquido:90,taxa:4,tarifa:0,data_operacao:d,created_at:d+'T10:00:00Z',titulos:[]});
  window.__DB={antecipacoes:[op('D1','2026-12-01'),op('N1','2026-11-20'),op('O1','2026-10-10'),op('S1','2026-09-05')]}; });
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{showScreen('hist');HIST_loadTab('ant');});await pg.waitForTimeout(1500);
 const r=await pg.evaluate(()=>{ const t=document.getElementById('hist-lista').textContent; return {d:/OP D1/.test(t),n:/OP N1/.test(t),o:/OP O1/.test(t),s:/OP S1/.test(t)}; });
 const ok=r.d&&r.n&&!r.o&&!r.s&&!errs.length; console.log(JSON.stringify(r),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
