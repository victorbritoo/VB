/* 1.420.0: venda guardada com o nome digitado (FULANO SILVA) e ligada pelo cliente_id a um cadastro de nome completo com apelido:
   o card mostra o apelido. Nome guardado que e nome de outro cliente, ou ligado a dois clientes, nao ganha apelido. Uso: node teste/apelido_ligado.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={clientes:[{id:1,nome:'ANTONIO FULANO DA COSTA SILVA',apelido:'fulano silva loja',ativo:true},{id:2,nome:'BELTRANO SOUZA',apelido:'BEL',ativo:true},{id:3,nome:'CICRANO LIMA',ativo:true},{id:4,nome:'OUTRO DE TAL',apelido:'OUTRO',ativo:true}],
   vendas:[{id:'a',cliente:'FULANO SILVA',cliente_id:1},{id:'b',cliente:'CICRANO LIMA',cliente_id:2},{id:'c',cliente:'DUPLO',cliente_id:1}],antecipacoes:[{id:'d',cliente:'DUPLO',cliente_id:4}],financiamentos_hist:[]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{VB_apelidos=null;VB_apelidosCarrega();});await pg.waitForTimeout(800);
 const r=await pg.evaluate(()=>({lig:VB_nomeCurto('FULANO SILVA'),cheio:VB_nomeCurto('ANTONIO FULANO DA COSTA SILVA'),outro:VB_nomeCurto('CICRANO LIMA'),duplo:VB_nomeCurto('DUPLO'),bel:VB_nomeCurto('BELTRANO SOUZA')}));
 const ok=r.lig==='FULANO SILVA LOJA'&&r.cheio==='FULANO SILVA LOJA'&&r.outro==='CICRANO LIMA'&&r.duplo==='DUPLO'&&r.bel==='BEL'&&!errs.length;
 console.log(JSON.stringify(r),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
