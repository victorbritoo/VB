/* 1.418.9: operacao nova entra na lista do Historico no lugar de uma simulacao: o botao PAGAMENTO aparece (antes lia a linha antiga do cache). Uso: node teste/hist_cache_pag.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{const D=Date,T0=new D(2026,11,1,18,0,0).getTime();function F(...a){return a.length?new D(...a):new D(T0);}F.prototype=D.prototype;F.now=()=>T0;F.parse=D.parse;F.UTC=D.UTC;window.Date=F;
  window.__DB={antecipacoes:[
   {id:'N1',nome:'REAL VELHA',cliente:'A',valor_bruto:100,valor_liquido:90,taxa:4,tarifa:0,data_operacao:'2026-11-26',created_at:'2026-11-26T10:00:00Z',titulos:[]},
   {id:'S1',nome:'SIMULADA',cliente:'B',valor_bruto:100,valor_liquido:90,taxa:4,tarifa:0,data_operacao:'2026-12-04',created_at:'2026-11-30T10:00:00Z',simulacao:true,titulos:[]}]}; });
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{showScreen('hist');HIST_loadTab('ant');});await pg.waitForTimeout(1500);
 await pg.evaluate(()=>{ __DB.antecipacoes.push({id:'R1',nome:'NOVA REAL',cliente:'C',valor_bruto:100,valor_liquido:90,taxa:4,tarifa:0,data_operacao:'2026-12-05',created_at:'2026-12-01T18:30:00Z',titulos:[]}); HIST_loadTab('ant'); });await pg.waitForTimeout(1500);
 const r=await pg.evaluate(()=>{ const row=[...document.querySelectorAll('#hist-lista [data-idx]')].find(x=>/NOVA REAL/.test(x.textContent)); const i=row.getAttribute('data-idx');
   const d=document.getElementById('hist-exp-'+i); return {i, botoes:[...d.querySelectorAll('button')].map(b=>b.textContent).join(',')}; });
 const ok=/PAGAMENTO/.test(r.botoes)&&!errs.length; console.log(JSON.stringify(r),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
