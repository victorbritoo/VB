/* 1.421.0: venda a vista 14 dias depois de uma compra 1+3x: a linha SEU DINHEIRO aparece sem taxa ("R$ 25K POR 14D · COMPRA 1+3X")
   e o toque abre a folha das parcelas. Sem parcela de compra, ciclo curto segue sem a linha. Uso: node teste/seudin_curto.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{const R=Date;const F=new R(2026,11,7,10,0,0).getTime();class D extends R{constructor(...a){if(a.length)super(...a);else super(F);}static now(){return F;}}window.Date=D;});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('ven'));await pg.waitForTimeout(600);
 const set=async(id,v)=>{ await pg.click('#'+id); await pg.fill('#'+id,''); await pg.type('#'+id,v); };
 await set('ven-total','13000000'); await set('ven-qtd','1'); await set('ven-custo','11500000'); await pg.waitForTimeout(500);
 const monta=(crono)=>pg.evaluate((cr)=>{ VEN_merDataCompra='2026-11-23'; VEN_crono=cr; VEN_cronoCarregando=false; VEN_updateLucro(); try{VEN_seuDinPinta();}catch(e){}
   const el=document.getElementById('ven-seudin'); return {vis:el.style.display==='block', txt:el.textContent.replace(/\s+/g,' ').trim(), rend:(document.getElementById('ven-rend')||{}).textContent}; },crono);
 const sem=await monta([]);
 const com=await monta([{valor:25000,venc:'2026-11-23'},{valor:30000,venc:'2026-12-23'},{valor:30000,venc:'2027-01-23'},{valor:30000,venc:'2027-02-23'}]);
 await pg.evaluate(()=>document.getElementById('ven-seudin').click()); await pg.waitForTimeout(600);
 const folha=await pg.evaluate(()=>{const o=document.getElementById('ven-crono-ov')||document.querySelector('[id*=crono]'); return !!o&&o.getBoundingClientRect().height>0;});
 const ok=!sem.vis&&com.vis&&/R\$ 25K POR 14D/.test(com.txt)&&/COMPRA 1\+3X/.test(com.txt)&&!/%/.test(com.txt)&&folha&&!errs.length;
 console.log(JSON.stringify({sem,com,folha}),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
