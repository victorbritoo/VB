/* 1.418.5: PRORROGAR copia "O valor fica R$ <saldo> dia <nova data>." no toque. Uso: node teste/pro_frase.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 const r=await pg.evaluate(()=>new Promise(res=>{ let cop=null; Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{cop=t;return Promise.resolve();}},configurable:true});
  REN_cache=REN_cache||{}; REN_cache.map={K:{tab:'fin',opId:'F1',idx:1,valor:10750,venc:'2026-12-04',cliente:'CLIENTE',rot:'OP'}}; REN_cache.pro={}; REN_cache.pags={}; REN_cache.bx={};
  REN_proK='K'; ['renpr-data','renpr-val','renpr-nota'].forEach(id=>{ if(!document.getElementById(id)){ const i=document.createElement('input'); i.id=id; document.body.appendChild(i);} });
  document.getElementById('renpr-data').value='10/12/2026'; document.getElementById('renpr-val').value='10.879,00'; document.getElementById('renpr-nota').value='';
  window.REN_proPode=()=>true; REN_proSalvar(); setTimeout(()=>res(cop),600); }));
 const ok=r==='*O valor fica R$ 10.879,00 dia 10/12.*'&&!errs.length; console.log(JSON.stringify(r),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
