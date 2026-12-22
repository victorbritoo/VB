/* 1.427.3: card do repasse = card da parcela atrasada, elemento por elemento.
   1.427.2: topo do A REPASSAR = linha do mes (mesma fonte): total preto + (vencido) menor em vermelho; tudo vencido = so o total em vermelho. FOTO=arquivo.png opcional */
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
const a=await ler(); const cd=await pg.evaluate(()=>{const I=REN_cache.itens,A=I[0];const salvo=REN_cache;
 const P={tab:'cr',opId:'P',idx:0,venc:'2020-01-10',valor:6000,cliente:'FULANO',rot:'PECA'};const kP=REN_key(P),kA=REN_key(A);
 REN_cache=Object.assign({},salvo,{itens:[A,P],map:Object.assign({},salvo.map,{[kP]:P}),bx:{[kA]:Object.assign({},salvo.bx[kA],{repasse_pago:1000})},pags:{[kP]:[{id:'1',valor:1000,data:'2020-01-05'}]}});
 REN_repAberto['SOCIO UM']=true;REN_render();
 const c=k=>[...document.querySelectorAll('#ren-body [onclick="REN_ficha(\''+k+'\')"]')][0];
 const f=e=>[e,...e.querySelectorAll('*')].map(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect(),o=e.getBoundingClientRect();return [n.tagName,s.fontSize,s.fontWeight,s.letterSpacing,s.color,s.marginTop,Math.round(r.top-o.top),Math.round(r.height)].join('/')});
 const l=e=>[...e.children].slice(0,2).map(n=>n.textContent).join(' | ');
 const a=c(kA),b=c(kP);const out={rep:l(a),par:l(b),dif:f(a).filter((v,i)=>v!==f(b)[i]&&!/\/0$/.test(v))};window.__volta=()=>{REN_cache=salvo;REN_render();};return out;}).catch(e=>({erro:String(e)}));
if(process.env.FOTO) await pg.screenshot({path:process.env.FOTO.replace('.png','_card.png')});
await pg.evaluate(()=>window.__volta&&window.__volta());console.log(JSON.stringify(cd));
if(process.env.FOTO) await pg.screenshot({path:process.env.FOTO});
await pg.evaluate(()=>{REN_cache.itens.splice(1,1);}); const c=await ler();
const olho=await pg.evaluate(()=>{REN_oculto=true;REN_render();const s=[...document.querySelectorAll('span')].find(d=>/^A REPASSAR ·/.test(d.textContent)&&!d.children.length);const z=s.nextElementSibling.textContent;REN_oculto=false;return z;});
console.log(olho,r,JSON.stringify(a),JSON.stringify(c),errs);
const ok=!errs.length&&cd.rep===cd.par&&cd.dif.length===0&&/^FULANO ?M ?R\$ 5\.000,00 · 10\/01\/2020 \| R\$ 6\.000,00 · PAGO: R\$ 1\.000,00/.test(cd.rep)&&!/\d/.test(olho)&&a&&a.t==='R$ 45.000,00 (R$ 6.000,00)'&&a.cor.join()==='var(--red)'&&a.fs.rep===a.fs.mes&&a.h<20&&c&&c.t==='R$ 6.000,00'&&c.lab==='var(--red)';
console.log(ok?'OK':'FALHOU');await b.close();process.exit(ok?0:1);})();
