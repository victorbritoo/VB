/* 1.419.6: Antecipacao mostra o rendimento ao vivo ao lado da taxa, igual ao VB_tirAntReg do Historico. Uso: node teste/ant_rend_live.js [arquivo.html] [foto.png] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678},deviceScaleFactor:2})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('ant'));await pg.waitForTimeout(600);
 const set=async(id,v)=>{ await pg.click('#'+id); await pg.fill('#'+id,''); await pg.type('#'+id,v); };
 await set('ant-dataOperacao','04122026'); await set('ant-valorBruto','33000000'); await set('ant-qtd','6'); await set('ant-taxa','350'); await set('ant-dataPrimeiro','04012027').catch(()=>{});
 await pg.waitForTimeout(900);
 const r=await pg.evaluate(()=>{ const p=ANT_payloadTitulos(); const t=VB_tirAntReg({valor_liquido:ANT_parseBR(document.getElementById('ant-valorLiquido').value),valor_bruto:ANT_parseBR(document.getElementById('ant-valorBruto').value),data_operacao:'2026-12-04',titulos:p});
   const el=document.getElementById('ant-rendLive'); const c=el.parentNode.getBoundingClientRect(), e=el.getBoundingClientRect();
   return {liq:document.getElementById('ant-valorLiquido').value, n:p.length, live:el.textContent, esp:t==null?null:'('+t.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%)', umaLinha:Math.abs(e.top-c.top)<30, sw:document.documentElement.scrollWidth}; });
 if(process.argv[3]) await pg.screenshot({path:process.argv[3]});
 const ok=r.live&&r.live===r.esp&&r.umaLinha&&r.sw<=373&&!errs.length; console.log(JSON.stringify(r),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
