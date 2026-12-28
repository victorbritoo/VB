/* 1.431.0: (1) app sobe com a biblioteca REAL (copia do site, CDN fora) sob a CSP, sem violacao; (2) destino estranho e bloqueado;
   (3) texto malicioso em todos os campos do banco nao executa em nenhuma tela. */
const path=require('path'),fs=require('fs'),http=require('http');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));const RAIZ=path.join(__dirname,'..');
(async()=>{const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0];const f=u==='/'?ARQ:path.join(RAIZ,path.basename(u));if(!fs.existsSync(f)){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':/\.js$/.test(f)?'text/javascript':(/png$/.test(f)?'image/png':'text/html')});s.end(fs.readFileSync(f));}).listen(0);
const base='http://127.0.0.1:'+srv.address().port+'/';const b=await pw.chromium.launch();const o={};
{const pg=await b.newPage();const v=[],er=[];pg.on('console',m=>{if(/Content Security|violates/i.test(m.text()))v.push(m.text().slice(0,160));});pg.on('pageerror',e=>er.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await pg.goto(base);await pg.waitForTimeout(2500);
 o.real=await pg.evaluate(()=>({lib:!!(window.supabase&&supabase.createClient),login:getComputedStyle(document.getElementById('login-overlay')).display}));
 o.dados=await pg.evaluate(async()=>{const c=document.createElement('canvas');c.width=c.height=2;const r=await fetch(c.toDataURL());const u=URL.createObjectURL(await r.blob());return (await fetch(u)).ok;}).catch(e=>String(e));
 o.viol=v.slice();o.erros=er;await pg.evaluate(()=>fetch('https://exemplo.invalid/x').catch(()=>{}));await pg.waitForTimeout(200);o.barrou=v.length>o.viol.length;await pg.close();}
for(const w of [373,1183]){const pg=await b.newPage({viewport:{width:w,height:700}});const er=[];pg.on('pageerror',e=>er.push(String(e).slice(0,160)));
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith(base))return r.continue();return r.abort();});
 await pg.addInitScript(()=>{window.__x=0;const M='ZE"\'><img src=x onerror="window.__x++">';const d='2026-12-05',c=d+'T12:00:00Z';window.__DB={
  clientes:[{id:1,nome:M,apelido:null,cpf:M,endereco:M}],
  vendas:[{id:1,cliente:M,cliente_id:1,descricao:M+' SN: 1',nota:M,notas:M,valor_total:30000,custo:20000,socio:M,valor_socio:10000,data_venda:d,created_at:c,parcelas:[{v:'30.000,00',d:'05/12/2027'}]}],
  antecipacoes:[{id:2,nome:M,cliente:M,cliente_id:1,valor_bruto:1000,valor_liquido:900,taxa:3,data_operacao:d,created_at:c,titulos:[{valor:'1.000,00',data:'05/12/2027'}]}],
  financiamentos_hist:[{id:3,nome:M,descricao:M,cliente:M,cliente_id:1,valor_financiado:1000,taxa:2,qtd_parcelas:2,valor_parcela:550,data_inicio:d,created_at:c}],
  pagamentos:[{id:4,nome:M,valor_total:1000,pagamentos:[{desc:M,valor:'10,00'}],created_at:c,encerrado_em:null}],
  mercadorias:[{id:5,descricao:M,marca:M,modelo:M,sn:M,infos:M,fornecedor:M,socio:M,custo:1000,valor_socio:500,status:'estoque',data_compra:d,created_at:c}],
  contas_receber:[{id:6,devedor:M,descricao:M,nota:M,valor:100,venc:'2027-01-05',created_at:c,ordem:0}],contas_pagar:[{id:7,credor:M,descricao:M,nota:M,valor:100,venc:'2027-01-05',created_at:c}],
  log:[{id:8,created_at:c,modulo:M,acao:M,registro:M,detalhe:M}]};});
 await pg.goto(base);await pg.waitForTimeout(1800);
 const telas=await pg.evaluate(async()=>{const M0=window.__DB.clientes[0].nome;const W=ms=>new Promise(f=>setTimeout(f,ms)),r={};const go=async(n,f)=>{const a=window.__x;try{await f();}catch(e){r[n+'!']=String(e).slice(0,80);}await W(650);if(window.__x>a)r[n]=window.__x-a;};
  for(const t of ['home','fin','ant','pag','ven','ren','mer','hist','ges','cli','con','soc']) await go(t,()=>showScreen(t));
  for(const t of ['fin','ant','pag','ven']) await go('hist-'+t,async()=>{showScreen('hist');await W(300);HIST_loadTab(t);await W(500);const e=document.querySelector('#hist-lista [data-idx="0"]');if(e)e.click();});
  await go('ven-ed',async()=>{showScreen('ven');await W(300);VEN_parcelas=[{id:1,valor:M0,data:M0,obs:M0,troca:{modelo:M0,sn:M0}},{id:2,valor:'1,00',data:'',obs:M0}];VEN_renderParcelas();});await go('clip',()=>CLIP_abrir(window.__DB.clientes[0].nome,1));await go('log',()=>LOG_abrir());
  await go('ficha',async()=>{showScreen('ren');await W(600);REN_ficha(REN_key(REN_cache.itens[0]));});await go('peca',async()=>{showScreen('mer');await W(500);const e=document.querySelector('#screen-mer [onclick*="MER_view"]');if(e)e.click();});
  await W(500);return {r,x:window.__x};});
 o['tela'+w]=telas;o['err'+w]=er;await pg.close();}
await b.close();srv.close();console.log(JSON.stringify(o,null,1));
const ok=o.real.lib&&o.real.login!=='none'&&o.dados===true&&!o.viol.length&&o.barrou&&o.tela373.x===0&&o.tela1183.x===0;console.log(ok?'OK':'FALHOU');process.exit(ok?0:1);})();
