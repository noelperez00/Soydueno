import {execSync} from 'child_process';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const u='https://iupuqxexefuypcypdpil.supabase.co/storage/v1/object/public/redes/ig/prueba-2026-12-22-reel-presentadora-1797966960.mp4';
execSync('sudo apt-get install -y -q ffmpeg >/dev/null 2>&1');execSync(`curl -sL -o /tmp/r.mp4 "${u}"`);
for(const t of [2,9.5,13]){}const cf=['https://iupuqxexefuypcypdpil.supabase.co/storage/v1/object/public/redes/veo/cierre-1.mp4','https://iupuqxexefuypcypdpil.supabase.co/storage/v1/object/public/redes/veo/cierre-2.mp4'];cf.forEach((x,i)=>{execSync(`curl -sL -o /tmp/c${i}.mp4 "${x}"`);execSync(`ffmpeg -v error -y -ss 3 -i /tmp/c${i}.mp4 -frames:v 1 -vf scale=360:-2 cap/rv_9${i}.jpg`)});for(const t of [2,9.5,13])execSync(`ffmpeg -v error -y -ss ${t} -i /tmp/r.mp4 -frames:v 1 -vf scale=360:-2 cap/rv_${String(t).replace('.','_')}.jpg`);
console.log('R ok',execSync('ffprobe -v error -show_entries format=duration -of csv=p=0 /tmp/r.mp4').toString());
