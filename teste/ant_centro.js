/* 1.419.7: na Antecipacao, o que se ve em QUANTIDADE e TAXA (numero + unidade + rendimento) fica no centro do cartao. Uso: node teste/ant_centro.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();let ok=true;
for(const [w,h] of [[1148,807],[867,669],[373,678]]){
 const pg=await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(2000);
 await pg.evaluate(()=>showScreen('ant'));await pg.waitForTimeout(700);
 const med=()=>pg.evaluate(()=>{const f=id=>{const inp=document.getElementById(id),row=inp.parentNode,c=row.parentNode.getBoundingClientRect();
   const s=getComputedStyle(inp),cv=document.createElement('canvas').getContext('2d');cv.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
   const tw=cv.measureText(inp.value||inp.placeholder||'').width,ib=inp.getBoundingClientRect();
   const ks=[...row.children].filter(x=>x!==inp&&x.getBoundingClientRect().width>0);
   const l=ib.left+(ib.width-tw)/2, r=Math.max(...ks.map(x=>x.getBoundingClientRect().right));
   return Math.round(((l+r)/2-(c.left+c.width/2))*10)/10;};
   return {qtd:f('ant-qtd'),taxa:f('ant-taxa'),sw:document.documentElement.scrollWidth};});
 const v=await med();
 const set=async(id,x)=>{ await pg.click('#'+id); await pg.fill('#'+id,''); await pg.type('#'+id,x); };
 await set('ant-dataOperacao','04122026'); await set('ant-valorBruto','33000000'); await set('ant-qtd','6'); await set('ant-taxa','346'); await pg.waitForTimeout(900);
 const c=await med();
 const bom=[v.qtd,v.taxa,c.qtd,c.taxa].every(x=>Math.abs(x)<=1.5)&&c.sw<=w;
 console.log(w,'vazio',JSON.stringify(v),'cheio',JSON.stringify(c),bom?'OK':'FALHOU'); if(!bom) ok=false; await pg.close();}
await b.close(); console.log(ok?'OK':'FALHOU'); process.exit(ok?0:1);})();
