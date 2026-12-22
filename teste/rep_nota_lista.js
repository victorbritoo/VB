/* 1.425.0: nota do repasse em lista + conferencia (exemplos genericos) */
const pw=require('/opt/node-tools/node_modules/playwright-core');const fs=require('fs');const FAKE=fs.readFileSync(__dirname+'/fake.js','utf8');
const arq=process.argv[2]||(__dirname+'/../index.html');
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage();
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.goto('file://'+arq);await pg.waitForTimeout(1200);
const r=await pg.evaluate(()=>{ if(typeof REN_repNotaLista!=='function') return 'sem funcao';
  const L=REN_repNotaLista('20,5K PIX FULANO \u00b7 25K CASH GRUPO \u00b7 29.225 PIX BELTRANO \u00b7 1,4K PIX \u00b7 8.075 PIX VB \u00b7 15,8K PIX');
  const s=L.reduce((a,x)=>a+x.v,0);
  const um=REN_repNotaLista('PIX DIRETO');
  const h1=REN_repNotaHtml(L,100000), h2=REN_repNotaHtml(L,110000);
  return {n:L.length,s,um,fecha:/FECHA/.test(h1),falta:/FALTA/.test(h2),tx:L[0].tx,vt:L[2].vt};});
console.log(JSON.stringify(r));
const ok=r&&r.n===6&&r.s===100000&&r.um===null&&r.fecha&&r.falta&&r.tx==='PIX FULANO'&&r.vt==='29.225';
console.log(ok?'OK':'FALHOU');await b.close();process.exit(ok?0:1);})();
