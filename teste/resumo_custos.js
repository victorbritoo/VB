/* 1.421.1: RESUMO P/ SOCIO mostra COMPRA + gastos mesmo quando a venda e o gasto nasceram DEPOIS da primeira leitura do mapa de custos,
   e quando a ligacao peca-venda so aparece um instante depois de salvar. Uso: node teste/resumo_custos.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={mercadorias:[{id:'m0',venda_id:'v0',custo:1000,status:'vendida'}],mercadoria_custos:[]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 const R={id:'v1',nome:'RELOGIO TESTE 2024 SN: AB12',socio:'FULANO DE TAL',valor_socio:37500,custo:77350,valor_total:87500,data_venda:'2026-12-07',parcelas:[{v:'87.500,00',d:'07/12/2026'}]};
 const abre=async(hint,liga)=>{ await pg.evaluate(()=>{ __DB.mercadorias=__DB.mercadorias.filter(m=>m.id!=='m1'); __DB.mercadoria_custos=[]; }); await pg.evaluate(()=>new Promise(ok=>{VEN_custoDet=null;VEN_custoDetCarrega(ok);}));
   await pg.evaluate(()=>{ __DB.mercadorias=__DB.mercadorias.filter(m=>m.id!=='m1'); __DB.mercadoria_custos=[{mercadoria_id:'m1',descricao:'POLIMENTO DO FULANO',valor:250,cobrar:true,data:'2026-11-28'},{mercadoria_id:'m1',descricao:'CAIXA',valor:2100,cobrar:true,data:'2026-12-07'}]; });
   const poe=()=>pg.evaluate(()=>{ __DB.mercadorias.push({id:'m1',venda_id:'v1',custo:75000,status:'vendida'}); });
   if(liga===0) await poe();
   await pg.evaluate(([r,h])=>{ var o=document.getElementById('vb-rsoc-sheet'); if(o) o.remove(); VEN_resumoSocioSheet(r,h); },[R,hint]);
   if(liga>0){ await pg.waitForTimeout(liga); await poe(); }
   await pg.waitForTimeout(3500);
   return pg.evaluate(()=>{ var o=document.getElementById('vb-rsoc-sheet'); return o?o.textContent:''; }); };
 const t1=await abre(null,0), t2=await abre('2026-11-27',900);
 const bom=t=>/Compra: R\$ 75\.000,00/.test(t)&&/Polimento do Fulano: R\$ 250,00/.test(t)&&/Caixa: R\$ 2\.100,00/.test(t)&&/Custo Total: R\$ 77\.350,00/.test(t);
 const ok=bom(t1)&&bom(t2)&&!errs.length;
 console.log(JSON.stringify({depois:bom(t1),ligaTarde:bom(t2),amostra:t1.slice(0,140)}),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
