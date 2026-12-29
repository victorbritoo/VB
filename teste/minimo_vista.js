/* 1.432.0: MINIMO A VISTA HOJE na ficha da peca comprada a prazo. Relogio fixo em 01/06/2026. FOTO=arq.png */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:373,height:900},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.clock.install({time:new Date('2026-06-01T15:00:00Z')});
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.addInitScript(()=>{const m=(id,o)=>Object.assign({id,descricao:'MARCA MODELO '+id,custo:100000,status:'estoque',data_compra:'2026-05-01',created_at:'2026-05-01T12:00:00Z'},o);const c=(id,o,v,d,p)=>({id,origem_tab:'mercadorias',origem_id:o,valor:v,venc:d,pago_em:p||null,credor:'FULANO',created_at:'2026-05-01T12:00:00Z'});
 window.__DB={mercadorias:[m('A'),m('B'),m('C',{socio:'FULANO',valor_socio:100000}),m('D')],mercadoria_custos:[{id:'g',mercadoria_id:'A',valor:2000,cobrar:true,descricao:'PULSEIRA'}],
 contas_pagar:[c('1','A',100000,'2027-05-27'),c('2','B',40000,'2026-05-10','2026-05-10T12:00:00Z'),c('3','B',60000,'2026-07-01'),c('4','C',100000,'2027-05-27')],conta_pagamentos:[{id:'p',conta_id:'3',valor:10000,data:'2026-05-20'}]};});
await pg.goto('file://'+ARQ);await pg.clock.runFor(3000);
const ve=async id=>{await pg.evaluate(async i=>{showScreen('mer');},id);await pg.clock.runFor(1500);await pg.evaluate(i=>MER_abrir(i),id);for(let k=0;k<6;k++)await pg.clock.runFor(300);return pg.evaluate(()=>{const e=document.getElementById('mer-min-card');return e?e.innerText.replace(/\s+/g,' ').trim():null;});};
const o={};for(const i of ['B','C','D','A']) o[i]=await ve(i);
await pg.evaluate(()=>{MER_minToggle('A');const v=document.getElementById('mer-min-v');v.value='90.000,00';MER_minAtual();}).catch(e=>errs.push(String(e).slice(0,100)));
o.sobra=await pg.evaluate(()=>(document.getElementById('mer-min-det')||{}).innerText);
o.falta=await pg.evaluate(()=>{document.getElementById('mer-min-v').value='80.000,00';MER_minAtual();const t=document.getElementById('mer-min-det').innerText;document.getElementById('mer-min-v').value='90.000,00';MER_minAtual();return t;}).catch(e=>'');
if(process.env.FOTO){await pg.clock.runFor(1500);await pg.evaluate(()=>document.getElementById('mer-min-card').scrollIntoView({block:'center'}));await pg.screenshot({path:process.env.FOTO});}
console.log(JSON.stringify(o,null,1),errs);await b.close();
/* A: 360 dias = 12 meses: 100000/1,015^12 = 83.638,74 + 2.000. B: 50.000 ja pagos + 50.000/1,015 (30 dias) = 99.261,08 */
const ok=!errs.length&&/R\$ 85\.638,74/.test(o.A)&&/1,5% A\.M\./.test(o.A)&&/R\$ 99\.261,08/.test(o.B)&&o.C===''&&o.D===''&&/SOBRA HOJE\s*R\$ 4\.361,26/.test(o.sobra)&&/FALTA\s*R\$ 5\.638,74/.test(o.falta);
console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
