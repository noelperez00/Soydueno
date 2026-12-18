// Subida de videos por partes, con avance y reintentos. Lo usan el panel y la página del propietario.
{
const U='https://iupuqxexefuypcypdpil.supabase.co/storage/v1/upload/resumable',MB=1048576,PARTE=6*MB,MAX=200;
const b64=t=>btoa(unescape(encodeURIComponent(t))),espera=ms=>new Promise(r=>setTimeout(r,ms));
// El .mov del iPhone lleva el mismo contenido que un .mp4: con ese nombre abre en más equipos.
const tipo=f=>/webm/.test(f.type)||/\.webm$/i.test(f.name)?'video/webm':/^video\/(mp4|quicktime|x-m4v)$/.test(f.type)||/\.(mov|mp4|m4v)$/i.test(f.name)?'video/mp4':'';
const ext=t=>({'video/mp4':'mp4','video/quicktime':'mov','video/webm':'webm'})[t];
// Fotos en la mejor calidad que cabe: respeta la orientación, reduce por pasos para que no pierda nitidez y baja la compresión solo si hace falta.
const foto=async(f,{max=2048,tope=3.8*MB,min=600}={})=>{let im;try{im=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{im=await new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image;i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>no(Error('No se pudo leer la foto. Pruebe con otra.'));i.src=u})}
 const W=im.width,H=im.height;if(Math.max(W,H)<min)throw Error('La foto es muy pequeña. Envíe una de mejor calidad.');const k=Math.min(1,max/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k);
 let src=im,sw=W,sh=H;while(sw/2>=w*1.5){const c=document.createElement('canvas');c.width=Math.round(sw/2);c.height=Math.round(sh/2);const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);src=c;sw=c.width;sh=c.height}
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);im.close?.();
 for(const q of[.92,.88,.84,.8,.75]){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&(b.size<=tope||q===.75))return b}throw Error('No se pudo preparar la foto.')};
const datos=b=>new Promise(r=>{const l=new FileReader;l.onload=()=>r(l.result);l.readAsDataURL(b)});
window.SUBE={MAX,tipo,ext,foto,datos,esVideo:f=>/^video\//.test(f.type)||/\.(mov|mp4|m4v|webm)$/i.test(f.name),esPdf:f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name),
 // Portada del video, duración y si abre en este equipo.
 async portada(f){const u=URL.createObjectURL(f),v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=u;try{await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error('Este video no se puede abrir. Pruebe con otro.'));setTimeout(()=>no(Error('Este video no se puede abrir. Pruebe con otro.')),20000);v.load()});v.currentTime=Math.min(1,(v.duration||2)/3);await new Promise(r=>{v.onseeked=r;setTimeout(r,4000)});const k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',.82))}finally{URL.revokeObjectURL(u);v.removeAttribute('src')}},
 async video(f,{nombre,headers,firmada,avance}){if(f.size>MAX*MB)throw Error(`El video pesa más de ${MAX} MB. Envíe uno más corto.`);const t=tipo(f);if(!t)throw Error('Ese formato de video no se acepta.');
  const H={...headers,'Tus-Resumable':'1.0.0'},base=U+(firmada?'/sign':'');let r=await fetch(base,{method:'POST',headers:{...H,'Upload-Length':String(f.size),'Upload-Metadata':`bucketName ${b64('fotos')},objectName ${b64(nombre)},contentType ${b64(t)},cacheControl ${b64('31536000')}`}}).catch(()=>null);
  if(!r?.ok){const m=r?await r.text():'';throw Error(/size|large|413/i.test(m)||r?.status===413?'El video es demasiado pesado. Envíe uno más corto.':'No se pudo subir el video. Intente de nuevo.')}
  const w=new URL(r.headers.get('Location'),base).href;let o=0,mal=0;avance?.(0);
  while(o<f.size){const h=await fetch(w,{method:'PATCH',headers:{...H,'Upload-Offset':String(o),'Content-Type':'application/offset+octet-stream'},body:f.slice(o,o+PARTE)}).catch(()=>null);if(h?.ok){o=+h.headers.get('Upload-Offset')||Math.min(f.size,o+PARTE);mal=0;avance?.(Math.round(o/f.size*100));continue}
   if(++mal>5)throw Error('Se perdió la conexión. Intente de nuevo.');await espera(800*mal);const q=await fetch(w,{method:'HEAD',headers:H}).catch(()=>null);if(q?.ok)o=+q.headers.get('Upload-Offset')||0}}};
}
