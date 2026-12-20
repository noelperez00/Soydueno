import {webkit,chromium,devices} from 'playwright';
for(const [n,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage();
await q.goto('https://soydueno.com/propiedad/terreno-la-ensenada-42811');await q.waitForTimeout(3000);
const r=await q.evaluate(async()=>{const v=document.querySelector('#ti video');v.muted=true;v.preload='auto';v.load();const t0=Date.now();try{await v.play()}catch(e){return 'play error '+e}while(Date.now()-t0<12000&&v.currentTime<1)await new Promise(r=>setTimeout(r,300));return `t=${v.currentTime.toFixed(1)} ready=${v.readyState} err=${v.error?.code||0} ${v.videoWidth}x${v.videoHeight}`});
console.log('R',n,r);await b.close()}
