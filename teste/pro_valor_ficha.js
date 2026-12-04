/* 1.418.6: ficha da parcela PRORROGADA: tocar no VALOR copia "O valor fica R$ <falta> dia <nova data>."; a nao prorrogada segue com "Ficamos para...". Uso: node teste/pro_valor_ficha.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{const D=Date,T0=new D(2026,10,30,12,0,0).getTime();function F(...a){return a.length?new D(...a):new D(T0);}F.prototype=D.prototype;F.now=()=>T0;F.parse=D.parse;F.UTC=D.UTC;window.Date=F;});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2500);
 await pg.evaluate(()=>showScreen('ren'));await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{ let cop=null; window.REN_copia=(t)=>{cop=t;};
  const a={tab:'cr',opId:'P',idx:0,cliente:'CLIENTE',rot:'ENTRADA MANUAL',venc:'2026-12-10',valor:10879,tot:12,dnum:1,prorrogada:true,vencOrig:'2026-12-04',valorOrig:10750,proNota:''};
  const n={tab:'cr',opId:'N',idx:0,cliente:'CLIENTE',rot:'ENTRADA MANUAL',venc:'2026-12-10',valor:5000,tot:3,dnum:1};
  const map={};[a,n].forEach(x=>{map[REN_key(x)]=x;});
  REN_cache={itens:[a,n],bx:{},map:map,semTabela:false,opInfo:{},prev:{},pags:{},notas:{},cp:[],cpPag:{},pro:{},cr:[],exVenda:{},exNomes:{},adi:{}};
  const out={};
  REN_ficha(REN_key(a)); [...document.querySelectorAll('#ren-ficha-ov span[onclick*="REN_copia"]')][0].click(); out.pro=cop; cop=null;
  REN_ficha(REN_key(n)); [...document.querySelectorAll('#ren-ficha-ov span[onclick*="REN_copia"]')][0].click(); out.normal=cop;
  return out; });
 const ok=r.pro==='*O valor fica R$ 10.879,00 dia 10/12.*'&&/^Ficamos para dia 10\/12/.test(r.normal||'')&&!errs.length;
 console.log(JSON.stringify(r),errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
