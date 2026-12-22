/* 1.427.0: repasses em lista (parcial soma linha, x com 2 toques devolve so aquele valor) e trava no x do pagamento. Nomes genericos. */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.goto('file://'+ARQ);await pg.waitForTimeout(1500);
const r=await pg.evaluate(async()=>{
  const W=ms=>new Promise(f=>setTimeout(f,ms)),out={};
  const x={tab:'cr',opId:'A',idx:0,venc:'2026-12-20',valor:10000,cliente:'FULANO',rot:'PECA'},k=REN_key(x);
  let row={id:1,valor_recebido:10000,recebido_em:'2026-12-20T12:00:00Z',repasse_valor:10000};const wr=[];let dels=0;
  REN_cache={itens:[x],bx:{},map:{},opInfo:{},prev:{},pags:{},notas:{},cp:[],cpPag:{},pro:{},cr:[],exVenda:{},exNomes:{},adi:{}};REN_cache.map[k]=x;REN_cache.bx[k]=row;
  window.REN_abrir=()=>{};
  const real=sb.from.bind(sb);
  sb.from=t=>{ if(t==='parcela_pagamentos') return {delete:()=>({eq:()=>{dels++;return Promise.resolve({})}})};
    if(t!=='parcela_baixas') return real(t);
    return {delete:()=>({eq:()=>Promise.resolve({})}),update:u=>{const q={eq:()=>q,select:()=>q,then:(f,g)=>{Object.assign(row,JSON.parse(JSON.stringify(u)));wr.push(u);return Promise.resolve({data:[row]}).then(f,g);},catch:()=>q};return q;}};};
  const paga=async(v,d,n)=>{REN_repassar(k);document.getElementById('renr-valor').value=v;document.getElementById('renr-data').value=d;document.getElementById('renr-nota').value=n;REN_salvaRepasse(k);await W(60);};
  await paga('4.000,00','20/12/2026','PIX FULANO'); out.p1=[row.repasse_pago,!!row.repassado_em,(row.repasse_pags||[]).length];
  await paga('5.000,00','21/12/2026','CASH'); await paga('1.000,00','22/12/2026','PIX');
  out.fim=[row.repasse_pago,!!row.repassado_em,(row.repasse_pags||[]).map(q=>q.d).join(),row.repasse_nota];
  REN_ficha(k); const ov=document.getElementById('ren-ficha-ov'); out.ficha=ov.innerText.replace(/\s+/g,' ');
  const xs=[...ov.querySelectorAll('[onclick^="REN_apagaRep"]')]; out.nx=xs.length;
  if(xs[1]){ const n=wr.length; xs[1].click(); await W(60); out.umToque=wr.length-n; await W(450); xs[1].click(); await W(80); }
  out.apagou=[row.repasse_pago,row.repassado_em,(row.repasse_pags||[]).length,row.repasse_nota,REN_repFalta(x,row)];
  /* antigo: so a nota, sem lista -> sem x, com FECHA */
  row={id:1,recebido_em:'2026-12-20T12:00:00Z',repasse_valor:10000,repasse_pago:10000,repassado_em:'2026-12-21T12:00:00Z',repasse_nota:'4K PIX \u00b7 6K CASH'};REN_cache.bx[k]=row;REN_ficha(k);
  out.antigo=[document.querySelectorAll('[onclick^="REN_apagaRep"]').length,/REPASSES R\$ 4\.000,00 ?PIX R\$ 6\.000,00 ?CASH R\$ 10\.000,00 REPASSADO 21\/12\/2026/.test(ov.innerText.replace(/\s+/g,' ')),/EDITAR REPASSE/.test(ov.innerText)];
  /* x do pagamento sem repasse pago: um toque nao apaga */
  delete REN_cache.bx[k]; const s=document.createElement('span'); REN_apagaPag(s,'9',k); await W(450); out.pag1=dels; REN_apagaPag(s,'9',k); await W(60); out.pag2=dels;
  row={id:1,recebido_em:'2026-12-20T12:00:00Z',repasse_valor:10000,repasse_pago:9000,repasse_pags:[{v:4000,d:'2026-12-20',n:'PIX FULANO'},{v:5000,d:'2026-12-21',n:'CASH GRUPO'}]};REN_cache.bx[k]=row;REN_ficha(k);
  out.parcial=/REPASSES.*R\$ 9\.000,00 RESTA: R\$ 1\.000,00/.test(ov.innerText.replace(/\s+/g,' '));
  return out;});
if(process.env.FOTO) await pg.waitForTimeout(3500);if(process.env.FOTO) await pg.screenshot({path:process.env.FOTO});
console.log(JSON.stringify(r,null,1),errs);
const ok=!errs.length&&r.parcial&&/R\$ 10\.000,00 REPASSADO/.test(r.ficha)&&r.p1.join()==='4000,false,1'&&r.fim.slice(0,3).join('|')==='10000|true|2026-12-20,2026-12-21,2026-12-22'&&r.nx===3&&!/EDITAR REPASSE/.test(r.ficha)&&r.umToque===0&&r.apagou[0]===5000&&r.apagou[1]===null&&r.apagou[2]===2&&r.apagou[4]===5000&&r.antigo.join()==='0,true,true'&&r.pag1===0&&r.pag2===1;
console.log(ok?'OK':'FALHOU');await b.close();process.exit(ok?0:1);})();
