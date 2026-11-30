/* 1.418.3: Historico > ANTECIPACAO > card aberto > ABRIR OPERACAO > VB volta ao Historico com o card aberto (tela fechada: VB da tela; aberta: VB da barra). Uso: node teste/abrir_volta.js [arquivo.html] */
const fs=require('fs');const pw=require('/opt/node-tools/node_modules/playwright-core');
const FAKE=fs.readFileSync(require('path').join(__dirname,'fake.js'),'utf8');
(async()=>{const b=await pw.chromium.launch();
for(const w of [400,867]){const pg=await (await b.newContext({viewport:{width:w,height:700}})).newPage();
 pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{ const ops=[]; for(let i=0;i<5;i++) ops.push({id:'A'+i,nome:'OPERACAO '+i,cliente:'CLIENTE',valor_bruto:10000,valor_liquido:9000,taxa:3.5,tarifa:0,data_operacao:'2026-11-1'+i,created_at:'2026-11-1'+i+'T10:00:00Z',titulos:[{valor:'10.000,00',data:'20/12/2026'}]}); window.__DB={antecipacoes:ops}; });
 await pg.goto('file://'+require('path').resolve(process.argv[2]||require('path').join(__dirname,'..','index.html')));await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{showScreen('hist');HIST_loadTab('ant');});await pg.waitForTimeout(1500);
 await pg.evaluate(()=>{VB_screenTs=0;HIST_toggleExp(1,{stopPropagation(){}});});await pg.waitForTimeout(300);
 const a=await pg.evaluate(()=>{HIST_abrirOperacao(1); return [VB_telaAtual,VB_telaAnterior];});await pg.waitForTimeout(1200);
 const a2=await pg.evaluate(()=>[VB_telaAtual,VB_telaAnterior,typeof VB_temAlteracaoManual==='function'?VB_temAlteracaoManual():'?']);
 await pg.evaluate(w=>{ if(w>=840) MESA_ir('home'); else VB_voltarDeTela(); },w);await pg.waitForTimeout(1500);
 const c=await pg.evaluate(()=>{const d=document.getElementById('hist-exp-1');return [VB_telaAtual, d&&d.style.display];});
 console.log(w,JSON.stringify({a,a2,c})); await pg.close();}
await b.close();})();
