/* 1.418.7: ENTRADAS, mesmo dia: mais antigo primeiro (operacao pela data da operacao; prorrogada pela data da prorrogacao). Uso: node teste/ordem_dia.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 const r=await pg.evaluate(()=>{ REN_sort='data';
  const it=[{n:'PRORROGADA',venc:'2026-12-10',dOp:'2026-11-04',dComp:'2026-11-30T15:00:00Z'},{n:'NOVA',venc:'2026-12-10',dOp:'2026-11-26'},{n:'VELHA',venc:'2026-12-10',dOp:'2026-09-10'},{n:'ANTES',venc:'2026-12-09',dOp:'2026-11-29'}];
  return REN_ordena(it).map(x=>x.n).join(','); });
 const ok=r==='ANTES,VELHA,NOVA,PRORROGADA'&&!errs.length; console.log(r,errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
