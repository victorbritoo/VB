/* 1.422.0: sociedade 50/50 com gasto adiantado pelo VB e troca. Venda 87.500 = troca 62.500 + 5x 5.000; compra 75.000 (socio 37.500) + gastos 2.350.
   (1) conta: socio 11.325 em dinheiro e 31.250 na troca; (2) salvar a venda grava o repasse combinado 1.325 / 2.500 x4 e a peca da troca nasce
   com o socio e 31.250; (3) ENTRADAS: alvo do socio em dinheiro 11.325. Sem gasto a conta e a de antes. Uso: node teste/socio_troca.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={mercadorias:[{id:'m1',descricao:'RELOGIO A 2024 SN: AB12',custo:75000,socio:'FULANO DE TAL',valor_socio:37500,status:'estoque',data_compra:'2026-11-27'}],
   mercadoria_custos:[{id:'g1',mercadoria_id:'m1',descricao:'POLIMENTO',valor:250,cobrar:true,data:'2026-11-28'},{id:'g2',mercadoria_id:'m1',descricao:'CAIXA',valor:2100,cobrar:true,data:'2026-12-07'}],
   socios:[{id:1,nome:'FULANO DE TAL'}],vendas:[],repasse_previsto:[]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 const conta=await pg.evaluate(()=>{ if(typeof VEN_socioDivNum!=='function') return null; const a=VEN_socioDivNum(42575,25000,62500,2350), s=VEN_socioDivNum(42575,25000,62500,0), c=VEN_socioDivNum(42575,2000,85500,2350);
   return {cash:a.socioCash,troca:a.socioTroca,semEx:s.socioCash,antigo:Math.round(42575*25000/87500*100)/100,pouco:[c.socioCash,c.socioTroca]}; });
 await pg.evaluate(()=>showScreen('ven'));await pg.waitForTimeout(600);
 await pg.evaluate(()=>{ const s=(id,v)=>{document.getElementById(id).value=v;};
   s('ven-total','87.500,00'); s('ven-custo','77.350,00'); s('ven-tabelaDesc','RELOGIO A 2024 SN: AB12'); s('ven-cliente','BELTRANO'); s('ven-dataVenda','07/12/2026'); s('ven-qtd','6');
   VEN_socioNome='FULANO DE TAL'; VEN_socioValor=37500; VEN_lucroVBpct=50; VEN_merVinculo='m1'; VEN_merDataCompra='2026-11-27'; VEN_modoPersonalizado=true; VEN_ordemTrava=true;
   VEN_parcelas=[{id:1,valor:'62.500,00',data:'07/12/2026',obs:'',troca:{modelo:'RELOGIO TROCA',sn:''}}].concat(['07/12/2026','07/01/2027','07/02/2027','07/03/2027','07/04/2027'].map((d,i)=>({id:i+2,valor:'5.000,00',data:d,obs:''})));
   VEN_nomeChecked=true; VEN_confirmarOperacao(document.createElement('button')); });
 await pg.waitForTimeout(3500);
 const g=await pg.evaluate(()=>({ven:(__DB.vendas||[]).length, vid:((__DB.vendas||[])[0]||{}).id, prev:(__DB.repasse_previsto||[]).slice().sort((a,b)=>a.parcela_idx-b.parcela_idx).map(p=>[p.parcela_idx,p.valor]),
   troca:(__DB.mercadorias||[]).filter(m=>m.venda_troca_id).map(m=>[m.custo,m.socio,m.valor_socio]), peca:(__DB.mercadorias||[]).filter(m=>m.id==='m1').map(m=>[m.status,m.custo])}));
 await pg.evaluate((vid)=>{ __DB.repasse_previsto=[]; __DB.mercadorias.forEach(m=>{ if(m.id==='m1'){ m.venda_id=vid; m.status='vendida'; } }); showScreen('ren'); }, g.vid);await pg.waitForTimeout(2500);
 const alvo=await pg.evaluate((vid)=>{ const oi=REN_cache&&REN_cache.opInfo&&REN_cache.opInfo['ven|'+vid]; return oi?[oi.vs,oi.vt]:null; }, g.vid);
 const okConta=conta&&conta.cash===11325&&conta.troca===31250&&conta.semEx===conta.antigo&&conta.pouco[0]===0&&conta.pouco[1]===42575;
 const okPrev=JSON.stringify(g.prev)===JSON.stringify([[1,1325],[2,2500],[3,2500],[4,2500],[5,2500]]);
 const okTroca=g.troca.length===1&&g.troca[0][0]===62500&&g.troca[0][1]==='FULANO DE TAL'&&g.troca[0][2]===31250;
 const okAlvo=alvo&&alvo[0]===11325&&alvo[1]===25000;
 const ok=okConta&&okPrev&&okTroca&&okAlvo&&g.ven===1&&!errs.length;
 console.log(JSON.stringify({conta,g,alvo,okConta,okPrev,okTroca,okAlvo}),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
