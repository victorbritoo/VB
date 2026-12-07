/* 1.422.1: SN na troca da venda procura nas pecas. Vendida antes: MODELO preenche, aviso JA PASSOU AQUI e a peca nova nasce com marca/modelo/ano/ref
   da passagem anterior. Ainda no estoque: aviso vermelho JA ESTA NO ESTOQUE. Uso: node teste/troca_sn.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={mercadorias:[
   {id:'a1',descricao:'ROLEX DATEJUST TESTE 2020 SN: XY123456',marca:'ROLEX',modelo:'DATEJUST TESTE',ano:'2020',ref:'126300',sn:'XY123456',status:'vendida',data_compra:'2026-01-10',data_venda:'2026-02-10',custo:50000},
   {id:'a2',descricao:'ROLEX SUB TESTE 2021 SN: EST99999',marca:'ROLEX',modelo:'SUB TESTE',ano:'2021',sn:'EST99999',status:'estoque',data_compra:'2026-11-01',custo:60000}],vendas:[]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('ven'));await pg.waitForTimeout(600);
 await pg.evaluate(()=>{ const s=(id,v)=>{document.getElementById(id).value=v;};
   s('ven-total','70.000,00'); s('ven-tabelaDesc','RELOGIO B 2024'); s('ven-cliente','BELTRANO'); s('ven-dataVenda','07/12/2026'); s('ven-qtd','2');
   VEN_modoPersonalizado=true; VEN_ordemTrava=true;
   VEN_parcelas=[{id:1,valor:'60.000,00',data:'07/12/2026',obs:'',troca:{modelo:'',sn:''}},{id:2,valor:'10.000,00',data:'07/12/2026',obs:'',troca:{modelo:'',sn:''}}];
   VEN_renderParcelas(); VEN_mostrarLista(true); });
 await pg.waitForTimeout(500);
 const tipa=async(pid,v)=>{ await pg.evaluate(([pid,v])=>{ const el=document.querySelector('[data-field="trocaSn"][data-pid="'+pid+'"]'); el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); },[pid,v]); };
 await tipa(1,'xy123456'); await tipa(2,'EST99999'); await pg.waitForTimeout(1200);
 const ui=await pg.evaluate(()=>({m1:document.querySelector('[data-field="trocaModelo"][data-pid="1"]').value, i1:(document.getElementById('ven-troca-info-1')||{}).textContent||'', i2:(document.getElementById('ven-troca-info-2')||{}).textContent||''}));
 await pg.evaluate(()=>{ VEN_parcelas[1].troca=null; VEN_parcelas[1].valor='10.000,00'; VEN_nomeChecked=true; VEN_confirmarOperacao(document.createElement('button')); });
 await pg.waitForTimeout(3000);
 const nova=await pg.evaluate(()=>__DB.mercadorias.filter(m=>m.venda_troca_id).map(m=>({d:m.descricao,mk:m.marca,mo:m.modelo,a:m.ano,r:m.ref,sn:m.sn,c:m.custo})));
 const ok=ui.m1==='ROLEX DATEJUST TESTE 2020'&&/J. PASSOU AQUI/.test(ui.i1)&&/J. EST. NO ESTOQUE/.test(ui.i2)
   &&nova.length===1&&nova[0].d==='ROLEX DATEJUST TESTE 2020 SN: XY123456'&&nova[0].mk==='ROLEX'&&nova[0].a==='2020'&&nova[0].r==='126300'&&nova[0].c===60000&&!errs.length;
 console.log(JSON.stringify({ui,nova}),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
