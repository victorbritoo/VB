/* 1.424.7: LUCRO da venda com % fica numa linha (R$ 45.500,00 (21%)) na tela fechada e estreita. Uso: node teste/ven_lucro_linha.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();let ok=true;
for(const [w,h] of [[373,678],[320,640],[867,669]]){
 const pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(1800);
 await pg.evaluate(()=>showScreen('ven'));await pg.waitForTimeout(600);
 const r=await pg.evaluate(()=>{ document.getElementById('ven-total').value='1.265.500,00'; document.getElementById('ven-custo').value='1.220.000,00'; VEN_updateLucro();
   const el=document.getElementById('ven-lucro'); const rs=el.getClientRects(); return {linhas:rs.length, h:Math.round(el.getBoundingClientRect().height), f:el.style.fontSize, sw:Math.round(el.getBoundingClientRect().width), cw:el.parentNode.clientWidth-12}; });
 const bom=r.h<=24 && r.sw<=r.cw; console.log(w,JSON.stringify(r),bom?'OK':'FALHOU'); if(!bom) ok=false; await pg.close(); }
await b.close(); console.log(ok?'OK':'FALHOU'); process.exit(ok?0:1);})();
