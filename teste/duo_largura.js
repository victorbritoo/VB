/* 1.424.8 / 1.424.10 (--mx sempre em px; 1.430.1: 951 = 475,5 + faixa do relogio de 84, nunca "50%" que vira metade da metade): a divisao do Duo (--mx 475,5) so vale com janela, documento e visualViewport em 860..875. Janela grande (1148) com innerWidth
   velho de 867 (volta do multitarefas): metade e metade. Uso: node teste/duo_largura.js [arquivo.html] */
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright-core')}catch(e){pw=require('/opt/node-tools/node_modules/playwright-core')}
const FAKE=fs.readFileSync(path.join(__dirname,'fake.js'),'utf8');
const ARQ=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await pw.chromium.launch();const out={};
for(const [nome,w,h,falso] of [['duo',867,669,null],['grande',1148,807,null],['grande_iw_velho',1148,807,867],['janela951',951,669,null]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:false});
 const pg=await ctx.newPage();
 await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('supabase-js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.startsWith('file:'))return r.continue();return r.abort();});
 await pg.addInitScript((f)=>{ try{ Object.defineProperty(navigator,'standalone',{get:()=>true}); const mm=window.matchMedia.bind(window); window.matchMedia=q=>{ if(/pointer:coarse/.test(q)) return {matches:true,addListener(){},addEventListener(){}}; return mm(q); }; if(f) Object.defineProperty(window,'innerWidth',{get:()=>f}); }catch(e){} }, falso);
 await pg.goto('file://'+ARQ);await pg.waitForTimeout(1800);
 out[nome]=await pg.evaluate(()=>{ try{ MESA_dobra(); }catch(e){} return getComputedStyle(document.documentElement).getPropertyValue('--mx').trim()||'(50%)'; });
 await ctx.close(); }
await b.close();
const ok=/475/.test(out.duo)&&out.grande==='574px'&&out.grande_iw_velho==='574px'&&out.janela951==='475.5px';
console.log(JSON.stringify(out)); console.log(ok?'OK':'FALHOU'); process.exit(ok?0:1);})();
