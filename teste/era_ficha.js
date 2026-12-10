/* 1.423.1: ficha de parcela prorrogada com valor antigo diferente: "ERA dd/mm" e o valor antigo cabem na coluna do VENCIMENTO (nada cortado).
   Uso: node teste/era_ficha.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];let ok=true;
for(const [w,h] of [[373,678],[560,700],[1183,700]]){
 const pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('ren'));await pg.waitForTimeout(1500);
 const r=await pg.evaluate(()=>{
   if(!REN_cache) return {erro:'sem cache'};
   const k='ant|x1|0'; const x={key:k,tab:'ant',opId:'x1',idx:0,cliente:'FULANO DE TAL',rot:'OPERACAO TESTE 92K',venc:'2026-12-10',vencOrig:'2026-12-05',valor:5603.48,valorOrig:5548,prorrogada:true,dOp:'2026-11-06',dnum:0};
   REN_cache.map[k]=x; REN_cache.itens=(REN_cache.itens||[]).concat([x]);
   try{ REN_ficha(k); }catch(e){ return {erro:String(e)}; }
   const el=[...document.querySelectorAll('.ren-era-f')].filter(e=>e.getBoundingClientRect().width>0)[0];
   if(!el) return {erro:'sem era'};
   let p=el, cort=false; for(let i=0;i<3&&p;i++,p=p.parentElement){ if(p.scrollWidth>p.clientWidth+1) cort=true; }
   return {txt:el.innerText.replace(/\n/g,' | '), cort};
 });
 const bom=r&&!r.erro&&!r.cort&&/ERA 05\/12/.test(r.txt)&&/5\.548,00/.test(r.txt);
 console.log(w,JSON.stringify(r),bom?'OK':'FALHOU'); if(!bom) ok=false; await pg.close();}
await b.close(); if(errs.length){console.log(errs);ok=false;} console.log(ok?'OK':'FALHOU'); process.exit(ok?0:1);})();
