/* 1.424.6: a sugestao do campo NOTAS da venda cabe numa linha na tela fechada (373) e no Duo. Uso: node teste/ven_notas_linha.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();let ok=true;
for(const [w,h] of [[373,678],[320,640],[867,669]]){
 const pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(1800);
 await pg.evaluate(()=>showScreen('ven'));await pg.waitForTimeout(600);
 const r=await pg.evaluate(()=>{ const t=document.getElementById('ven-notas'); const s=getComputedStyle(t); const c=document.createElement('canvas').getContext('2d'); c.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
   const tw=c.measureText(String(t.placeholder).toUpperCase()).width*1.02; return {tw:Math.round(tw), cw:Math.round(t.clientWidth)}; });
 const bom=r.tw<=r.cw; console.log(w,JSON.stringify(r),bom?'OK':'FALHOU'); if(!bom) ok=false; await pg.close(); }
await b.close(); console.log(ok?'OK':'FALHOU'); process.exit(ok?0:1);})();
