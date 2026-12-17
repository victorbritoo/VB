/* 1.424.3: contrato de financiamento -- escolher na lista um devedor EMPRESA troca o 2o DEVEDOR por REPRESENTANTES, e o 2o devedor
   ja escolhido vira o REPRESENTANTE 1. Uso: node teste/ctr_pj.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={clientes:[
   {id:1,nome:'FULANO DE TAL',cpf:'111.111.111-11',doc_tipo:'RG',doc_num:'123',end1:'RUA A',cidade:'FORTALEZA',uf:'CE',cep:'60000-000',ativo:true},
   {id:2,nome:'EMPRESA TESTE LTDA',cpf:'11.111.111/0001-11',end1:'RUA B',cidade:'FORTALEZA',uf:'CE',cep:'60000-000',ativo:true},
   {id:3,nome:'BELTRANO SOCIO',cpf:'222.222.222-22',doc_tipo:'RG',doc_num:'456',end1:'RUA C',cidade:'FORTALEZA',uf:'CE',cep:'60000-000',qualificacao:'brasileiro, casado, empresario',ativo:true}],
   financiamentos_hist:[{id:'f1',nome:'CARRO TESTE 2024',cliente:'FULANO DE TAL',valor_financiado:100000,parcelas:[],created_at:'2026-12-17T10:00:00Z'}],contratos:[]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{ HIST_rowsCache=[__DB.financiamentos_hist[0]]; CTR_finAbrirForm(0); });await pg.waitForTimeout(1500);
 const r=await pg.evaluate(()=>{
   const i2=CTR_clientes.findIndex(c=>c.id===3), ie=CTR_clientes.findIndex(c=>c.id===2);
   CTR_finPega2(i2); CTR_pegaCli(ie);
   const vis=id=>{const e=document.getElementById(id); return !!e && e.style.display!=='none';};
   return {rep:vis('ctr-rep-box'), dev2:vis('ctr2-box'), rep1:(document.getElementById('ctrr1-nome')||{}).value, temRep:!!CTR_finReps[1], d2:!!CTR_finDev2};
 });
 const ok=r.rep&&!r.dev2&&r.rep1==='BELTRANO SOCIO'&&r.temRep&&!r.d2&&!errs.length;
 console.log(JSON.stringify(r),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
