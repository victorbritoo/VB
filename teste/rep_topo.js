/* 1.427.2: topo do A REPASSAR = linha do mes (mesma fonte): total preto + (vencido) menor em vermelho; tudo vencido = so o total em vermelho. FOTO=arquivo.png opcional */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:373,height:700},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.goto('file://'+ARQ);await pg.waitForTimeout(1500);
await pg.evaluate(()=>showScreen('ren'));await pg.waitForTimeout(900);
const r=await pg.evaluate(async()=>{const mk=(id,v,venc,c)=>({tab:'cr',opId:id,idx:0,venc:venc,valor:v,cliente:c,rot:'PECA'});
 const I=[mk('A',6000,'2020-01-10','FULANO'),mk('B',39000,'2099-01-10','BELTRANO'),mk('C',4000,'2099-02-10','CICLANO')];
 REN_cache={itens:I,bx:{},map:{},opInfo:{'cr|A':{socio:'SOCIO UM'},'cr|B':{socio:'SOCIO DOIS'}},prev:{},pags:{},notas:{},cp:[],cpPag:{},pro:{},cr:[],exVenda:{},exNomes:{},adi:{}};
 I.forEach(x=>{REN_cache.map[REN_key(x)]=x;if(x.opId==='C'){REN_cache.opInfo['cr|C']={socio:'SOCIO UM'};REN_cache.prev['cr|C|0']=1000;return;}REN_cache.bx[REN_key(x)]={id:x.opId,recebido_em:'2026-12-20T12:00:00Z',repasse_valor:x.valor};});
 return null;}).catch(e=>String(e));
const ler=()=>pg.evaluate(()=>{REN_render();const s=[...document.querySelectorAll('span')].find(d=>/^A REPASSAR ·/.test(d.textContent)&&!d.children.length);if(!s)return null;const n=s.nextElementSibling;return {t:n.textContent,cor:[...n.children].map(c=>c.style.color),fs:(()=>{const f=e=>{const c=getComputedStyle(e);return [c.fontSize,c.fontWeight,c.letterSpacing].join('/')};const m=document.querySelector('[id^="renmes-"]');const g=m&&m.children[1].children[0];return {rep:[f(s),f(n),n.children[0]?f(n.children[0]):'',getComputedStyle(n).color].join(' '),mes:m?[f(m.children[0]),f(m.children[1]),f(g),getComputedStyle(m.children[1]).color].join(' '):null};})(),lab:s.style.color,h:n.getBoundingClientRect().height};}).catch(e=>String(e));
const a=await ler(); if(process.env.FOTO) await pg.screenshot({path:process.env.FOTO});
await pg.evaluate(()=>{REN_cache.itens.splice(1,1);}); const c=await ler();
const olho=await pg.evaluate(()=>{REN_oculto=true;REN_render();const s=[...document.querySelectorAll('span')].find(d=>/^A REPASSAR ·/.test(d.textContent)&&!d.children.length);const z=s.nextElementSibling.textContent;REN_oculto=false;return z;});
console.log(olho,r,JSON.stringify(a),JSON.stringify(c),errs);
const ok=!errs.length&&!/\d/.test(olho)&&a&&a.t==='R$ 45.000,00 (R$ 6.000,00)'&&a.cor.join()==='var(--red)'&&a.fs.rep===a.fs.mes&&a.h<20&&c&&c.t==='R$ 6.000,00'&&c.lab==='var(--red)';
console.log(ok?'OK':'FALHOU');await b.close();process.exit(ok?0:1);})();
