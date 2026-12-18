import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage();
await q.addInitScript(`window.__l=[];const T=()=>Math.round(performance.now());const _s=window.scrollTo;window.scrollTo=function(...a){__l.push(T()+' scrollTo '+JSON.stringify(a));return _s.apply(this,a)};
for(const k of ['focus','scrollIntoView','scrollBy'])if(HTMLElement.prototype[k]||Element.prototype[k]){const P=HTMLElement.prototype[k]?HTMLElement.prototype:Element.prototype,o=P[k];P[k]=function(...a){__l.push(T()+' '+k+' '+(this.id||this.className));return o.apply(this,a)}}
addEventListener('scroll',()=>__l.push(T()+' y='+scrollY));addEventListener('popstate',()=>__l.push(T()+' popstate y='+scrollY),true);addEventListener('focusin',e=>__l.push(T()+' focusin '+(e.target.id||e.target.className)));`);
await q.goto('https://soydueno.com/');await q.waitForSelector('.hca .pc');await q.waitForTimeout(1200);
await q.evaluate("scrollTo(0,document.querySelector('.hca').getBoundingClientRect().top+scrollY-150)");await q.waitForTimeout(800);
await q.evaluate("document.querySelectorAll('.hca .pc .go')[0].click()");await q.waitForTimeout(2000);await q.evaluate('window.__l=[]');
await q.goBack();await q.waitForTimeout(1500);console.log('R '+(await q.evaluate('__l')).join(' | '));
// prueba 2: volver con history.back desde la página
await q.evaluate("scrollTo(0,500)");await q.waitForTimeout(500);await q.evaluate("document.querySelectorAll('.hca .pc .go')[0].click()");await q.waitForTimeout(1500);await q.evaluate('window.__l=[]');
await q.evaluate('history.back()');await q.waitForTimeout(1500);console.log('R2 '+(await q.evaluate('__l')).join(' | '));await b.close()
