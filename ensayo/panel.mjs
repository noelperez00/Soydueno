import {execSync} from 'child_process';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const sh=c=>{try{return execSync(c,{stdio:'pipe',encoding:'utf8',maxBuffer:1e8})}catch(e){return 'ERR '+(e.stdout||'')+(e.stderr||'').slice(-800)}};
console.log('R clon',sh('rm -rf /tmp/sd; git clone -q --depth 1 https://github.com/noelperez00/Soydueno.git /tmp/sd && echo ok').slice(-200));
console.log('R pip',sh('python3 -m pip install -q --break-system-packages playwright 2>&1 | tail -1; python3 -m playwright install chromium 2>&1 | tail -1').slice(-200));
for(const p of ['carrusel_propiedad']){
 const o=sh(`cd /tmp/sd && rm -rf /tmp/sd/redes/salida && pip install -q --break-system-packages opencv-python-headless numpy >/dev/null 2>&1; SOLO_ARMAR=1 python3 redes/campana.py ${p} 2>&1 | tail -5`);console.log('R',p,o.slice(-300).replace(/\n/g,' | '));
 const d=sh(`cd /tmp/sd && find . -newer redes/campana.py -name "*.png" -o -newer redes/campana.py -name "*.jpg" | grep -v node_modules | head -20`).trim().split('\n').filter(Boolean);
 d.forEach((f,i)=>{try{fs.copyFileSync('/tmp/sd/'+f,`cap/${p}_${i}.`+f.split('.').pop())}catch{}});console.log('R archivos',p,d.length);
}
