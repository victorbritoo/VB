/* 1.427.2: a secao REPASSES (fora a palavra QUITADA/QUITADO) tem que ter o MESMO estilo da secao PAGAMENTOS, elemento por elemento (fonte, peso, cor, margens, posicao) */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:373,height:900},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.goto('file://'+ARQ);await pg.waitForTimeout(1500);
const r=await pg.evaluate(()=>{const x={tab:'cr',opId:'A',idx:0,venc:'2026-11-10',valor:9000,cliente:'FULANO',rot:'PECA'},k=REN_key(x);
 REN_cache={itens:[x],bx:{},map:{},opInfo:{'cr|A':{socio:'SOCIO UM'}},prev:{},pags:{},notas:{},cp:[],cpPag:{},pro:{},cr:[],exVenda:{},exNomes:{},adi:{}};REN_cache.map[k]=x;
 const P=[{id:'1',valor:4000,data:'2026-12-20',nota:'PIX FULANO'},{id:'2',valor:5000,data:'2026-12-21',nota:'CASH'}];window.REN_pagsDe=()=>P;window.REN_pagoTot=()=>9000;window.REN_falta=()=>0;
 REN_cache.bx[k]={id:1,valor_recebido:9000,recebido_em:'2026-12-21T12:00:00Z',repasse_valor:9000,repasse_pago:9000,repassado_em:'2026-12-21T12:00:00Z',repasse_pags:P.map(p=>({v:p.valor,d:p.data,n:p.nota}))};
 REN_ficha(k);const ov=document.getElementById('ren-ficha-ov');const sec=t=>[...ov.querySelectorAll('div')].find(d=>d.textContent===t&&!d.children.length).parentElement;
 const PR=['fontSize','fontWeight','letterSpacing','color','textAlign','marginTop','marginBottom','marginLeft','paddingTop','borderTopWidth','borderTopColor','display'];
 const f=s=>{const o=s.getBoundingClientRect();return [s,...s.querySelectorAll('*')].map(e=>{const c=getComputedStyle(e),q=e.getBoundingClientRect();return [e.tagName,...PR.map(p=>c[p]),Math.round(q.left-o.left),Math.round(q.top-o.top),Math.round(q.height)].join('|')});};
 const a=f(sec('PAGAMENTOS')),z=f(sec('REPASSES'));const dif=[];for(let i=0;i<Math.max(a.length,z.length);i++) if(a[i]!==z[i]) dif.push([a[i],z[i]]);return {n:[a.length,z.length],dif};}).catch(e=>String(e));
if(process.env.FOTO){await pg.waitForTimeout(900);await pg.screenshot({path:process.env.FOTO});}
console.log(JSON.stringify(r,null,1),errs);await b.close();const ok=!errs.length&&r.dif&&r.n[0]===r.n[1]&&r.dif.length<=1;console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
