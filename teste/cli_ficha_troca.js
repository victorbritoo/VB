/* 1.419.2: tela aberta, ficha do cliente (leitura) aberta > Historico pela barra: a ficha fecha. Uso: node teste/cli_ficha_troca.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:1183,height:595}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={clientes:[{id:1,nome:'FULANO DE TAL',apelido:'FULANO',ativo:true}]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('cli'));await pg.waitForTimeout(1200);
 await pg.evaluate(()=>CLI_ficha(0));await pg.waitForTimeout(800);
 const aberto=await pg.evaluate(()=>MESA_vis('vb-clif-sheet'));
 await pg.evaluate(()=>MESA_ir('hist'));await pg.waitForTimeout(1200);
 const d=await pg.evaluate(()=>[VB_telaAtual,MESA_vis('vb-clif-sheet')]);
 const ok=aberto&&d[0]==='hist'&&!d[1]&&!errs.length; console.log(JSON.stringify({aberto,d}),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
