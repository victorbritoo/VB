/* 1.418.4: tela aberta, Historico > FECHAMENTO aberto > Estoque pela barra: o Fechamento fecha. Uso: node teste/fecha_troca.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();let falhas=0;const errs=[];
 for(const [w,h] of [[867,669],[1183,595]]){const pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
  pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
  await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
  await pg.evaluate(()=>{showScreen('hist');FM_abrir();});await pg.waitForTimeout(1200);
  const aberto=await pg.evaluate(()=>MESA_vis('fm-overlay'));
  await pg.evaluate(()=>MESA_ir('mer'));await pg.waitForTimeout(1200);
  const depois=await pg.evaluate(()=>[VB_telaAtual,MESA_vis('fm-overlay')]);
  const ok=aberto&&depois[0]==='mer'&&!depois[1]; if(!ok) falhas++; console.log(w,ok?'ok':'FALHOU',JSON.stringify({aberto,depois})); await pg.close();}
 await b.close(); console.log(errs.length?errs:'sem erro', falhas?'FALHOU':'OK'); process.exit(falhas||errs.length?1:0);})();
