/* 1.424.5: contrato de financiamento com EMPRESA devedora -- o socio tambem comparece por si como devedor solidario; assinaturas da empresa (DEVEDORA p.p.) e do socio (DEVEDOR SOLIDARIO). Uso: node teste/ctr_pj_pdf.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:900,height:900}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={clientes:[
   {id:2,nome:'EMPRESA TESTE LTDA',cpf:'11.111.111/0001-11',end1:'RUA B',numero:'10',bairro:'CENTRO',cidade:'FORTALEZA',uf:'CE',cep:'60000-000',ativo:true,representantes:[{nome:'BELTRANO SOCIO',cpf:'222.222.222-22',ec:'SOLTEIRO'}]},
   {id:3,nome:'BELTRANO SOCIO',cpf:'222.222.222-22',doc_tipo:'RG',doc_num:'456',end1:'RUA C',numero:'5',bairro:'CENTRO',cidade:'FORTALEZA',uf:'CE',cep:'60000-000',qualificacao:'brasileiro, solteiro, empresario',estado_civil:'SOLTEIRO',ativo:true}],
   financiamentos_hist:[{id:'f1',nome:'PORSCHE MACAN T 2024 ABC1D23',descricao:'PORSCHE MACAN T 2024 ABC1D23',cliente:'EMPRESA TESTE LTDA',valor_financiado:100000,qtd_parcelas:2,valor_parcela:60000,data_inicio:'2027-01-18',parcelas:[],created_at:'2026-12-17T10:00:00Z'}],contratos:[],vb_meta:[{chave:'ctr_partes',valor:JSON.stringify({rep:{cpf:'000.000.000-00',rg:'1',end:'RUA X'},com:{cnpj:'00.000.000/0001-00',end:'RUA Y',pix:'1',np_end:'RUA Y'},fact:{cnpj:'00.000.000/0001-01',end:'RUA Z',pix:'2',np_end:'RUA Z'}})}]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{ VB_partesCarrega(); });await pg.waitForTimeout(500);
 await pg.evaluate(()=>{ HIST_rowsCache=[__DB.financiamentos_hist[0]]; CTR_finAbrirForm(0); });await pg.waitForTimeout(1500);
 await pg.evaluate(()=>{ CTR_pegaCli(CTR_clientes.findIndex(c=>c.id===2)); const s=(id,v)=>{const e=document.getElementById(id); if(e) e.value=v;}; s('ctrv-placa','ABC1D23'); s('ctrv-renavam','123'); });
 await pg.evaluate(()=>{ const ov=document.getElementById('vb-ctr-sheet')||document.body; try{ CTR_finGerar(ov); }catch(e){ window.__e=String(e); } });
 await pg.waitForTimeout(5000);
 const n=await pg.evaluate(()=>{ const v=document.getElementById('vb-ctr-view'); const f=(document.getElementById('ctr-fin-falta')||{}).textContent; return {view:!!v, imgs:v?v.querySelectorAll('img').length:0, falta:f, e:window.__e||''}; });
 const txt=await pg.evaluate(()=>{ try{ return CTR_finCorpo({devs:[{pj:1,nome:'EMPRESA TESTE LTDA',cpf:'11.111.111/0001-11',end:'Rua B',reps:[{nome:'BELTRANO SOCIO',qual:'brasileiro',cpf:'222.222.222-22',doc:'RG 456',end:'Rua C'}]}],total:1000,veic:{marca:'X',modelo:'Y',placa:'Z',renavam:'1'},cred:null,itens:[],imgPara:''}); }catch(e){ return 'ERRO '+e; } });
 const ok=n.view&&n.imgs>=1&&/por si, na qualidade de devedor solid/.test(txt)&&/DEVEDORA \u00b7 p\.p\. BELTRANO SOCIO/.test(txt)&&/DEVEDOR SOLID\u00c1RIO/.test(txt)&&!errs.length;
 console.log(JSON.stringify(n), errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU');
 if(process.env.FOTOS && n.view){ const srcs=await pg.evaluate(()=>[...document.querySelectorAll('#vb-ctr-view img')].map(i=>i.src)); srcs.forEach((s,i)=>fs.writeFileSync('/tmp/ctrp'+i+'.jpg',Buffer.from(s.split(',')[1],'base64'))); }
 await b.close(); process.exit(ok?0:1);})();
