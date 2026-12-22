/* 1.429.0: panorama do cliente mostra os relogios comprados dele (nome, apelido unico, troca); consignado dele fica fora. */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
const DB=()=>{const m=(id,o)=>Object.assign({id,descricao:'MARCA MODELO '+id+' SN: '+id,custo:10000,data_compra:'2026-1'+(id%3)+'-05',status:'estoque'},o);window.__DB={
 clientes:[{id:1,nome:'FULANO DE TAL',apelido:'FULANO TAL'},{id:2,nome:'BELTRANO UM',apelido:'BEL'},{id:3,nome:'BELTRANO DOIS',apelido:'BEL'}],
 vendas:[{id:9,cliente:'FULANO DE TAL',cliente_id:1,descricao:'MARCA VENDIDA 2020',valor_total:30000,custo:20000,data_venda:'2026-11-05',created_at:'2026-11-05T12:00:00Z',parcelas:[]}],
 mercadorias:[m(1,{fornecedor:'FULANO DE TAL'}),m(2,{fornecedor:'Fulano Tal',status:'vendida',data_venda:'2026-12-10'}),m(3,{fornecedor:'TROCA \u2014 OUTRA \u00b7 FULANO',venda_troca_id:9}),
  m(4,{fornecedor:'FULANO DE TAL',socio:'FULANO DE TAL',valor_socio:10000}),m(5,{fornecedor:'BEL'}),m(6,{fornecedor:'TROCA \u2014 X \u00b7 FULANO DE TAL',venda_troca_id:77}),m(7,{}),m(8,{fornecedor:'BELTRANO UM'})]};};
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:373,height:900},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
await pg.addInitScript(DB);await pg.goto('file://'+ARQ);await pg.waitForTimeout(1500);
const le=async(n,id)=>{await pg.evaluate(([n,id])=>{CLIP_abrir(n,id);},[n,id]);await pg.waitForTimeout(700);return pg.evaluate(()=>{const s=[...document.querySelectorAll('#clip-overlay .vb-rot')].find(e=>/COMPRADOS/i.test(e.textContent));return s?s.closest('div').parentElement.innerText.replace(/\s+/g,' '):'';});};
const bel=await le('BELTRANO UM',2), a=await le('FULANO DE TAL',1);
if(process.env.FOTO){await pg.waitForTimeout(600);await pg.screenshot({path:process.env.FOTO});}
console.log(a+'\n'+bel,errs);await b.close();
const ok=!errs.length&&/COMPRADOS · 3 R\$ 30\.000,00/i.test(a)&&/TROCA · EM ESTOQUE/i.test(a)&&/VENDIDO 10\/12\/2026/i.test(a)&&!/MODELO 4|MODELO 6/i.test(a)&&/COMPRADOS · 1 /i.test(bel)&&/MODELO 8/i.test(bel);
console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
