/* 1.420.0: tela aberta. Cadastros > toque num dos ULTIMOS CADASTROS = tela CLIENTES com o panorama aberto e o botao CADASTRO;
   VB da barra em CLIENTES/SOCIOS/CONTRATOS volta para Cadastros; de Cadastros vai para a Home. Uso: node teste/ges_cli.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:1183,height:700}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__DB={clientes:[{id:1,nome:'BELTRANO',ativo:true,created_at:'2026-11-01T10:00:00Z'},{id:2,nome:'FULANO DE TAL',apelido:'FULANO',ativo:true,created_at:'2026-12-04T10:00:00Z'}]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>MESA_ir('ges'));await pg.waitForTimeout(1500);
 const tem=await pg.evaluate(()=>{const e=document.querySelector('#vb-mesa-dir [data-n="FULANO DE TAL"]'); if(!e) return false; e.click(); return true;});
 await pg.waitForTimeout(1800);
 const a=await pg.evaluate(()=>{const ov=document.getElementById('clip-overlay'); const vis=!!ov&&MESA_vis('clip-overlay');
   const cad=vis&&[...ov.querySelectorAll('button')].some(x=>x.textContent.trim()==='CADASTRO'&&x.getBoundingClientRect().width>0);
   const sel=document.querySelector('#screen-cli .vbm-sel'); return {tela:VB_telaAtual,vis,cad,sel:sel?sel.textContent.indexOf('FULANO DE TAL')>=0:false};});
 await pg.evaluate(()=>MESA_ir('home'));await pg.waitForTimeout(1000);
 const v1=await pg.evaluate(()=>[VB_telaAtual,MESA_vis('clip-overlay')]);
 const volta=[];
 for(const t of ['soc','con']){ await pg.evaluate(x=>showScreen(x),t);await pg.waitForTimeout(800); await pg.evaluate(()=>MESA_ir('home'));await pg.waitForTimeout(800); volta.push(await pg.evaluate(()=>VB_telaAtual)); }
 await pg.evaluate(()=>MESA_ir('home'));await pg.waitForTimeout(800);
 const v2=await pg.evaluate(()=>VB_telaAtual);
 const ok=tem&&a.tela==='cli'&&a.vis&&a.cad&&a.sel&&v1[0]==='ges'&&!v1[1]&&volta.join()==='ges,ges'&&v2==='home'&&!errs.length;
 console.log(JSON.stringify({tem,a,v1,volta,v2}),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
