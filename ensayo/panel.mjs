import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
const T=async s=>(await q.locator(s).count())?(await q.locator(s).first().innerText()).replace(/\n/g,' | '):'-';
for(const id of ['murena-residences','el-valle-apartamento']){
await q.goto('https://soydueno.com/propiedad/'+id);await q.waitForTimeout(4000);
console.log('R',id,'precio',await T('.pr'),'|| fcu',await T('#fcu'));
await q.locator('#cal').scrollIntoViewIfNeeded();await q.waitForTimeout(1500);
const cal=(await q.locator('#cal').innerText()).replace(/\n/g,' | ');for(let i=0;i<cal.length;i+=280)console.log('R',id,'cal',cal.slice(i,i+280));
const inp=await q.evaluate(()=>[...document.querySelectorAll('#cal input,#cal select')].map(e=>(e.id||e.name)+'='+e.value).join(' '));console.log('R',id,'inputs',inp);
for(const t of ['DOP','COOP']){const tb=q.locator(`#cb [data-a=tbM][data-x=${t}]`);if(await tb.count()){await tb.click();await q.waitForTimeout(1200);const x=(await q.locator('#cal').innerText()).replace(/\n/g,' | ');const k=x.indexOf('mejores');for(let i=0;i<Math.min(900,x.length);i+=280)console.log('R',id,t,x.slice(Math.max(0,k-40)+i,Math.max(0,k-40)+i+280))}}
await q.screenshot({path:`cap/c_${id}.png`,fullPage:true});
}
console.log('R errores',JSON.stringify(E));await b.close();
