import {chromium} from 'playwright';import fs from 'fs';
fs.mkdirSync('cap/l',{recursive:true});
const C={JMMB:['jmmb.com.do','jmmb.com'],LAFISE:['lafise.com.do','lafise.com/blrd','lafise.com'],BANRESERVAS:['banreservas.com'],SCOTIABANK:['scotiabank.com.do'],CARIBE:['bancocaribe.com.do'],PROMERICA:['promerica.com.do'],BANESCO:['banesco.com.do'],BDI:['bdi.com.do'],'MOTOR CREDITO':['motorcredito.com.do','motorcredito.com'],BHD:['bhd.com.do'],BLH:['blh.com.do'],POPULAR:['popularenlinea.com'],VIMENCA:['bancovimenca.com','vimenca.com'],'SANTA CRUZ':['bsc.com.do'],ALAVER:['alaver.com.do'],PERAVIA:['asociacionperavia.com.do','aperavia.com.do','peravia.com.do'],MOCANA:['asomap.com.do','asociacionmocana.com.do'],ADEMI:['bancoademi.com.do'],BONAO:['abonap.com.do'],APAP:['apap.com.do'],MAGUANA:['amap.com.do','asociacionmaguana.com.do','amap.do'],CIBAO:['cibao.com.do'],'LA NACIONAL':['asociacionlanacional.com.do','alnap.com.do'],DUARTE:['adap.com.do','asociacionduarte.com.do'],ROMANA:['arap.com.do','asociacionromana.com.do'],UNION:['bancounion.com.do'],ATLANTICO:['bancoatlantico.com.do'],BANCOTUI:['bancotui.com.do','bancotui.com'],BANFONDESA:['banfondesa.com.do']};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800},userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',ignoreHTTPSErrors:true});
const slug=e=>e.replace(/\s/g,'_');
async function uno(ent){
 for(const d of C[ent]){const q=await ctx.newPage();try{
  await q.goto('https://www.'+d,{timeout:25000,waitUntil:'domcontentloaded'}).catch(()=>q.goto('https://'+d,{timeout:25000,waitUntil:'domcontentloaded'}));
  await q.waitForTimeout(3500);const t=await q.title();
  const c=await q.evaluate(()=>{const o=[],ab=u=>{try{return new URL(u,location.href).href}catch{return null}};
   document.querySelectorAll('link[rel*=icon]').forEach(l=>o.push({k:'icon',s:l.getAttribute('sizes')||'',u:ab(l.href)}));
   const og=document.querySelector('meta[property="og:image"]');if(og)o.push({k:'og',u:ab(og.content)});
   [...document.querySelectorAll('img')].filter(i=>/logo|marca|brand/i.test(i.src+' '+i.className+' '+i.alt+' '+(i.parentElement?.className||'')+' '+(i.closest('a')?.className||''))).slice(0,4).forEach(i=>{const r=i.getBoundingClientRect();o.push({k:'img',u:ab(i.currentSrc||i.src),w:Math.round(r.width),h:Math.round(r.height),y:Math.round(r.top)})});
   [...document.querySelectorAll('svg')].filter(s=>/logo|marca|brand/i.test((s.getAttribute('class')||'')+' '+(s.id||'')+' '+(s.parentElement?.className?.toString()||'')+' '+(s.closest('a')?.className?.toString()||'')+' '+(s.getAttribute('aria-label')||''))).slice(0,2).forEach(s=>{const r=s.getBoundingClientRect();o.push({k:'svg',html:s.outerHTML.slice(0,200000),w:Math.round(r.width),h:Math.round(r.height)})});
   return o});
  let n=0;const out=[];
  for(const x of c){n++;const f=`cap/l/${slug(ent)}__${x.k}${n}`;
   try{ if(x.k==='svg'){fs.writeFileSync(f+'.svg',x.html);out.push(`${x.k}${n} svg ${x.w}x${x.h}`);continue}
    if(!x.u)continue;let buf,ct='';
    if(x.u.startsWith('data:')){const m=x.u.match(/^data:([^;,]+)(;base64)?,(.*)$/s);ct=m[1];buf=m[2]?Buffer.from(m[3],'base64'):Buffer.from(decodeURIComponent(m[3]))}
    else{const r=await q.request.get(x.u,{timeout:15000});if(!r.ok())continue;ct=r.headers()['content-type']||'';buf=await r.body()}
    const ext=/svg/.test(ct)||/\.svg/i.test(x.u)?'svg':/png/.test(ct)?'png':/webp/.test(ct)?'webp':/icon|ico/.test(ct)||/\.ico/i.test(x.u)?'ico':/jpe?g/.test(ct)?'jpg':/gif/.test(ct)?'gif':'bin';
    fs.writeFileSync(`${f}.${ext}`,buf);out.push(`${x.k}${n} ${ext} ${buf.length}B ${x.s||''}${x.w?x.w+'x'+x.h+'@'+x.y:''} ${x.u.slice(0,90)}`)}catch(e){}}
  // recorte del encabezado
  await q.screenshot({path:`cap/l/${slug(ent)}__head.png`,clip:{x:0,y:0,width:1280,height:140}});
  console.log('R OK '+ent+' | '+d+' | '+t.slice(0,60)+' | '+out.join(' ; '));await q.close();return}
 catch(e){console.log('R FALLA '+ent+' '+d+' '+String(e).slice(0,80))}await q.close()}}
const L=Object.keys(C);const cola=[...L];await Promise.all(Array.from({length:7},async()=>{while(cola.length)await uno(cola.shift())}));
await b.close();
