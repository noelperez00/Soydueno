import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage();
await q.addInitScript("const _s=window.scrollTo;window.__l=[];window.scrollTo=function(...a){window.__l.push(JSON.stringify(a)+' alto='+document.documentElement.scrollHeight+' vista='+innerHeight+' y='+scrollY);return _s.apply(this,a)}");
await q.goto('https://soydueno.com/');await q.waitForSelector('.hca .pc');await q.waitForTimeout(1200);
await q.evaluate("scrollTo(0,document.querySelector('.hca').getBoundingClientRect().top+scrollY-150)");await q.waitForTimeout(800);
console.log('antes',await q.evaluate('scrollY+" alto="+document.documentElement.scrollHeight+" vista="+innerHeight'));
await q.evaluate("window.__l=[];(()=>{const b=document.querySelectorAll('.hca .pc .go')[0];b.click()})()");await q.waitForTimeout(2000);
console.log('ficha',await q.evaluate('window.__l'));await q.evaluate('window.__l=[]');
await q.goBack();await q.waitForTimeout(300);console.log('volver',await q.evaluate('window.__l'),await q.evaluate('scrollY+" alto="+document.documentElement.scrollHeight'));
await q.waitForTimeout(1500);console.log('luego',await q.evaluate('scrollY+" alto="+document.documentElement.scrollHeight'));await b.close()
