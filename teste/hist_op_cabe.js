/* 1.430.2: operacao do Historico na direita (867): data nao fica sob o x, SEU DINHEIRO em uma linha, linha do cliente dentro do card;
   card de PAGAMENTOS com a mesma altura do de VENDAS (data dentro da borda). FOTO=arq.png */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const errs=[];const pg=await(await b.newContext({viewport:{width:867,height:669},hasTouch:true,deviceScaleFactor:2})).newPage();pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true});const mm=window.matchMedia.bind(window);window.matchMedia=q=>/pointer:\s*coarse/.test(q)?{matches:true,addListener(){},addEventListener(){}}:mm(q);
 window.__DB={vendas:[{id:1,cliente:'FULANO GRANDE COMPRIDO',descricao:'MARCA MODELO 100 GRANDE 2024 SN: 1234567890',valor_total:56000,custo:46000,data_venda:'2026-12-27',created_at:'2026-12-27T17:45:00Z',parcelas:[{v:'56.000,00',d:'27/12/2026'}]}],
  pagamentos:[{id:'P1',nome:'DOC UM',valor_total:50000,pagamentos:[{desc:'X',valor:'5.000,00'}],created_at:'2026-12-23T10:00:00Z',encerrado_em:null}]};});
await pg.goto('file://'+ARQ);await pg.waitForTimeout(2200);
const r=await pg.evaluate(async()=>{const W=ms=>new Promise(f=>setTimeout(f,ms)),o={};showScreen('hist');await W(700);HIST_loadTab('ven');await W(900);
 const cs=()=>{const e=document.querySelector('#hist-lista [data-idx="0"]'),q=e.getBoundingClientRect(),s=document.getElementById('hist-stamp-0').getBoundingClientRect();return [Math.round(q.height),Math.round((q.bottom-s.bottom)*10)/10];};
 o.ven=cs();const ex=document.getElementById('hist-exp-0').firstElementChild;const src=document.documentElement.outerHTML.indexOf('')>=0;
 /* celula igual a que o app monta para SEU DINHEIRO parcelado */
 const vAlt=/vAlt:VB_tirTxt\(_td\)/.test(String(HIST_buildRow)+[...document.scripts].map(s=>s.textContent).join(''));
 ex.insertAdjacentHTML('beforeend','<div style="min-width:0;" id="cel"><div>SEU DINHEIRO</div><div style="font-size:13px;font-weight:600;">'+(vAlt?'<span class="vb-alt-a">17,12% A.M. \u00b7 COMPRA 5X</span><span class="vb-alt-b" style="display:none;">17,12% A.M. (5X)</span>':'17,12% A.M. \u00b7 COMPRA 5X')+'</div></div>');
 MESA_histOp(0);await W(1300);const ov=document.getElementById('vbm-hist-op'),x=ov.querySelector('.vbm-fx button').getBoundingClientRect();
 const cab=[...ov.querySelectorAll('span')].find(e=>/27\/12\/2026/.test(e.textContent)&&!e.children.length),rg=document.createRange();rg.selectNodeContents(cab);o.folga=Math.round(x.left-rg.getBoundingClientRect().right);
 const c=ov.querySelector('#cel').lastElementChild;o.din=[Math.round(c.getBoundingClientRect().height),c.innerText];
 const n=ov.querySelector('.hist-l2nome'),l=ov.querySelector('.hist-l2');o.nome=Math.round(l.getBoundingClientRect().right-n.getBoundingClientRect().right);return o;}).catch(e=>({erro:String(e)}));
if(process.env.FOTO) await pg.screenshot({path:process.env.FOTO});
const p=await pg.evaluate(async()=>{const W=ms=>new Promise(f=>setTimeout(f,ms));HIST_loadTab('pag');await W(900);const e=document.querySelector('#hist-lista [data-idx="0"]'),q=e.getBoundingClientRect(),s=document.getElementById('hist-stamp-0').getBoundingClientRect();return [Math.round(q.height),Math.round((q.bottom-s.bottom)*10)/10];}).catch(e=>String(e));
console.log(JSON.stringify(r),JSON.stringify(p),errs);await b.close();
const ok=!errs.length&&!r.erro&&r.folga>=4&&r.din[0]<22&&r.nome>=0&&p[0]===r.ven[0]&&p[1]>=1;console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
