/* 1.430.1: janela de 951 do app de atalho (volta do multitarefas): a faixa do relogio do iPhone cobre os 84 da direita.
   Barra, coluna, x das folhas e aviso tem que ficar IGUAIS aos da janela de 867. FOTO=arq.png opcional */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const out={},errs=[];
for(const w of [867,951]){const pg=await(await b.newContext({viewport:{width:w,height:669},hasTouch:true})).newPage();pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true});const mm=window.matchMedia.bind(window);window.matchMedia=q=>/pointer:\s*coarse/.test(q)?{matches:true,addListener(){},addEventListener(){}}:mm(q);
  window.__DB={vendas:[{id:1,cliente:'FULANO',descricao:'MARCA MODELO 2020',valor_total:30000,custo:20000,data_venda:'2026-12-05',created_at:'2026-12-05T12:00:00Z',parcelas:[{valor:'30.000,00',data:'05/12/2026'}]}]};});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2200);
 out[w]=await pg.evaluate(async()=>{const W=ms=>new Promise(f=>setTimeout(f,ms));const o={};const q=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.right,r.top].map(x=>Math.round(x)).join('/')};
  showScreen('hist');await W(700);try{HIST_loadTab('ven');}catch(e){}await W(900);
  o.rail=[...document.querySelectorAll('#vb-mesa-rail .vbm-it')].map(q).join(' ');o.col=q(document.getElementById('vb-mesa-col'));
  const x=()=>[...document.querySelectorAll('.vbm-fx')].filter(e=>e.getBoundingClientRect().width>0).map(e=>q(e.querySelector('button')||e)).join(' ');
  const c=document.querySelector('#screen-hist [onclick*="HIST_clickItem"]');if(c)c.click();await W(1100);o.xOp=x();
  FM_abrir&&FM_abrir();await W(1100);o.xFm=x();
  VB_toast('AVISO');await W(300);o.toast=q(document.getElementById('vb-toast'));return o;}).catch(e=>({erro:String(e)}));
 if(process.env.FOTO) await pg.screenshot({path:process.env.FOTO.replace('.png','_'+w+'.png')});await pg.context().close();}
await b.close();console.log(JSON.stringify(out,null,1),errs);const ok=!errs.length&&!out[867].erro&&out[867].xOp&&out[867].xFm&&JSON.stringify(out[867])===JSON.stringify(out[951]);console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
