/* 1.423.0: NP de VENDA sai sem as parcelas ja pagas por inteiro (parcial fica); a lista de fora fica gravada na NP.
   Uso: node teste/np_pagas.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:373,height:678}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={vendas:[{id:'v1',cliente:'FULANO DE TAL',descricao:'RELOGIO C 2024',data_venda:'2026-12-01',valor_total:30000,
   parcelas:[{v:'10.000,00',d:'01/12/2026'},{v:'5.000,00',d:'01/01/2027'},{v:'5.000,00',d:'01/02/2027'},{v:'5.000,00',d:'01/03/2027'},{v:'5.000,00',d:'01/04/2027'}]}],
   parcela_baixas:[{op_tab:'ven',op_id:'v1',parcela_idx:0,valor_recebido:10000,recebido_em:'2026-12-01'},{op_tab:'ven',op_id:'v1',parcela_idx:1,valor_recebido:2000,recebido_em:'2026-12-05'}],contratos:[],clientes:[]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{ HIST_rowsCache=[__DB.vendas[0]]; NPV_porta(0); });await pg.waitForTimeout(1500);
 const a=await pg.evaluate(()=>({n:NP_r&&NP_r.titulos.length, d:NP_r&&NP_r.titulos.map(t=>t.d), fora:NP_st&&NP_st.fora, txt:(document.getElementById('np-ov')||{}).textContent||''}));
 const tits=await pg.evaluate(()=>{ const v=Object.assign({},__DB.vendas[0],{np:{fora:[0]}}); return NP_venR(v).titulos.length; });
 const ok=a.n===4&&a.d[0]==='01/01/2027'&&JSON.stringify(a.fora)==='[0]'&&/FORA 1 J. PAGA/.test(a.txt)&&tits===4&&!errs.length;
 console.log(JSON.stringify({a:{n:a.n,d:a.d,fora:a.fora,fora_txt:/FORA 1/.test(a.txt)},tits}),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
