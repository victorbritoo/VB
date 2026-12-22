/* 1.426.0: copia -- parcela vencida com DATA DO REPASSE no futuro (repasse_venc) nao entra. Base 1.419.1: quadro A REPASSAR da Home conta so repasse de parcela ja vencida (o pago adiantado fica de fora). Uso: node teste/home_repassar.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await (await b.newContext({viewport:{width:867,height:669}})).newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{const D=Date,T0=new D(2026,11,3,10,0,0).getTime();function F(...a){return a.length?new D(...a):new D(T0);}F.prototype=D.prototype;F.now=()=>T0;F.parse=D.parse;F.UTC=D.UTC;window.Date=F;});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2200);
 const r=await pg.evaluate(()=>{ const v={tab:'cr',opId:'A',idx:0,venc:'2026-11-20',valor:30000,cliente:'X'}, f={tab:'cr',opId:'B',idx:0,venc:'2026-12-20',valor:20000,cliente:'Y'};
   const map={}; [v,f].forEach(x=>map[REN_key(x)]=x);
   REN_cache={itens:[v,f],bx:{},map:map,opInfo:{},prev:{},pags:{},notas:{},cp:[],cpPag:{},pro:{},cr:[],exVenda:{},exNomes:{},adi:{}};
   REN_cache.bx[REN_key(v)]={recebido_em:'2026-11-20'}; REN_cache.bx[REN_key(f)]={recebido_em:'2026-12-01'};
   const w={tab:'cr',opId:'C',idx:0,venc:'2026-11-25',valor:9000,cliente:'Z'}; REN_cache.itens.push(w); map[REN_key(w)]=w; REN_cache.bx[REN_key(w)]={recebido_em:'2026-11-25',repasse_venc:'2026-12-30'};
   window.REN_repFalta=(x)=>x.opId==='A'?10000:(x.opId==='C'?7000:5000);
   showScreen('home'); try{MESA_resumoHome();}catch(e){}
   const el=[...document.querySelectorAll('#vb-mesa-dir div')].find(d=>/^A REPASSAR · /.test(d.textContent)&&d.children.length===0);
   return el?el.textContent+' | '+el.nextElementSibling.textContent:'?'; });
 const ok=/A REPASSAR · 1/.test(r)&&/10\.000,00/.test(r)&&!errs.length; console.log(r,errs.length?errs:'sem erro'); console.log(ok?'OK':'FALHOU'); await b.close(); process.exit(ok?0:1);})();
