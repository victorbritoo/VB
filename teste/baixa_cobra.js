/* 1.428.0: baixa manual de peca consignada com gasto lanca a cobranca do dono nas ENTRADAS; sem dono 100% ou sem gasto, tudo como antes. */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:373,height:678},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.goto('file://'+ARQ);await pg.waitForTimeout(1500);
const r=await pg.evaluate(async()=>{const W=ms=>new Promise(f=>setTimeout(f,ms)),o={},wr=[];let falha=false;
 window.MER_load=()=>{};const real=sb.from.bind(sb);
 sb.from=t=>t==='mercadorias'?{update:u=>({eq:(c,id)=>{wr.push(['baixa',id,u.status]);return Promise.resolve({})}})}:(t==='contas_receber'?{insert:a=>{wr.push(['cobra',a[0]]);return Promise.resolve(falha?{error:{message:'x'}}:{})}}:real(t));
 const P=(id,vs,socio)=>({id,descricao:'MARCA MODELO 2018 SN: 123',socio,custo:50000,valor_socio:vs,status:'estoque'});
 MER_rows=[P('A',50000,'FULANO'),P('B',25000,'FULANO'),P('C',0,null),P('D',50000,'FULANO')];MER_gastosLoad=true;
 const g=[{valor:250,descricao:'polimento',cobrar:true}];MER_gastos={A:g,B:g,C:g,D:[]};
 const bt=()=>[...document.querySelectorAll('#mer-baixa-overlay button')].map(x=>x.textContent).join('|');
 for(const id of ['B','C','D']){MER_baixaSheet(id);o[id]=bt();}
 MER_baixaSheet('A');o.A=bt();o.val=document.getElementById('mer-baixa-cv')&&document.getElementById('mer-baixa-cv').value;o.hoje=document.getElementById('mer-baixa-cd')&&document.getElementById('mer-baixa-cd').value===REN_hojeISO();
 if(o.val){document.getElementById('mer-baixa-cd').value='2027-01-10';const x=[...document.querySelectorAll('#mer-baixa-overlay button')][0];x.click();x.click();await W(80);o.grav=JSON.parse(JSON.stringify(wr));
 await W(1600);wr.length=0;MER_baixaSheet('A');document.querySelectorAll('#mer-baixa-overlay button')[1].click();await W(80);o.sem=wr.map(q=>q[0]).join();
 await W(1600);MER_baixaSheet('A');}
 return o;}).catch(e=>({erro:String(e)}));
if(process.env.FOTO){await pg.waitForTimeout(2500);await pg.screenshot({path:process.env.FOTO});}
console.log(JSON.stringify(r,null,1),errs);await b.close();const V='DAR BAIXA|CANCELAR',g=r.grav||[],c=(g[1]||[])[1]||{};
const ok=!errs.length&&r.B===V&&r.C===V&&r.D===V&&r.A==='DAR BAIXA E COBRAR|DAR BAIXA SEM COBRAR|CANCELAR'&&r.val==='250,00'&&r.hoje&&g.length===2&&g[0][0]==='baixa'&&c.devedor==='FULANO'&&c.valor===250&&c.venc==='2027-01-10'&&c.descricao==='POLIMENTO · MARCA MODELO 2018'&&!!c.lote&&r.sem==='baixa';
console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
