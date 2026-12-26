/* RYVE ARENA: живая навигация. Нижнюю панель можно вести пальцем, разделы магазина крутятся барабаном,
   при первом заходе обе ленты сами коротко показывают, что их можно двигать. */
(()=>{
'use strict';
const nav=document.getElementById('tabs'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const once=k=>{try{if(localStorage.getItem('ryve-hint-'+k))return false;localStorage.setItem('ryve-hint-'+k,1)}catch(e){return false}return true};
const free=()=>!document.hidden&&!document.querySelector('dialog[open]')&&!document.getElementById('intro');

/* ---------- нижняя панель: капля идёт за пальцем и тянется от скорости ---------- */
let D=null,skip=0;
const items=()=>[...nav.children];
const near=x=>{let b=null,m=1e9;for(const a of items()){const d=Math.abs(a.offsetLeft+a.offsetWidth/2-x);if(d<m){m=d;b=a}}return b};
const mark=a=>{for(const i of items())i.classList.toggle('hot',i===a)};
function put(x,vx){const a=near(x),w=a.offsetWidth,k=Math.min(.34,Math.abs(vx)*.16),l=Math.max(items()[0].offsetLeft,Math.min(x-w/2,items().at(-1).offsetLeft));
  nav.style.setProperty('--x',l+'px');nav.style.setProperty('--w',w+'px');nav.style.setProperty('--on',1);nav.style.setProperty('--sx',1+k);nav.style.setProperty('--sy',1-k*.45);mark(a);return a}
nav.addEventListener('pointerdown',e=>{if(e.button>0||D)return;D={id:e.pointerId,x:e.clientX,y:e.clientY,l:e.clientX,t:e.timeStamp,v:0,go:false,a:null}});
nav.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;
  if(!D.go){if(Math.abs(e.clientX-D.x)<7)return;D.go=true;nav.classList.add('drag');tip(0);try{nav.setPointerCapture(D.id)}catch(x){}}
  const dt=Math.max(4,e.timeStamp-D.t);D.v+=((e.clientX-D.l)/dt-D.v)*.4;D.l=e.clientX;D.t=e.timeStamp;
  const a=put(e.clientX-nav.getBoundingClientRect().left-nav.clientLeft,D.v);if(a!==D.a){if(D.a&&navigator.vibrate)try{navigator.vibrate(6)}catch(x){}D.a=a}});
const back=()=>{const c=nav.querySelector('[aria-current]');nav.classList.remove('drag');nav.style.setProperty('--sx',1);nav.style.setProperty('--sy',1);mark(null);
  if(c){nav.style.setProperty('--x',c.offsetLeft+'px');nav.style.setProperty('--w',c.offsetWidth+'px')}else nav.style.setProperty('--on',0)};
const drop=(e,ok)=>{if(!D||e.pointerId!==D.id)return;const d=D;D=null;if(!d.go)return;skip=Date.now();back();if(!ok||!d.a)return;
  nav.style.setProperty('--x',d.a.offsetLeft+'px');nav.style.setProperty('--w',d.a.offsetWidth+'px');nav.style.setProperty('--on',1);const h=d.a.getAttribute('href');if(d.a.getAttribute('aria-current')&&location.hash===h)scrollTo({top:0,behavior:'smooth'});else location.hash=h};
nav.addEventListener('pointerup',e=>drop(e,true));nav.addEventListener('pointercancel',e=>drop(e,false));
nav.addEventListener('click',e=>{if(Date.now()-skip<350){e.preventDefault();e.stopPropagation()}},true);
nav.addEventListener('dragstart',e=>e.preventDefault());

/* подсказка над панелью, один раз на устройстве */
let te=null;
function tip(on){if(!on){if(te){const x=te;te=null;x.classList.remove('on');setTimeout(()=>x.remove(),300)}return}
  te=document.createElement('div');te.className='navtip';te.setAttribute('role','status');te.textContent='Веди пальцем по панели';document.body.append(te);te.offsetWidth;te.classList.add('on');setTimeout(()=>tip(0),4200)}
function hintTabs(){if(!nav.offsetWidth||!free()||!nav.querySelector('[aria-current]'))return setTimeout(hintTabs,1500);if(!once('tabs'))return;tip(1);if(calm.matches)return;
  const c=nav.querySelector('[aria-current]'),l=items(),i=l.indexOf(c),n=l[i+1]||l[i-1],a=c.offsetLeft,b=n.offsetLeft;
  [[500,a+(b-a)*.55,1.22],[950,a,1],[1500,a+(b-a)*.55,1.22],[1950,a,1]].forEach(([t,x,s])=>setTimeout(()=>{if(D||nav.querySelector('[aria-current]')!==c)return;nav.style.setProperty('--x',x+'px');nav.style.setProperty('--sx',s)},t))}
setTimeout(hintTabs,2600);

/* ---------- разделы магазина: барабан с каплей ---------- */
let bar=null,ro=null;
function drum(){if(!bar||!bar.isConnected)return;const row=bar.scrollWidth>bar.clientWidth+2,w=bar.clientWidth,L=bar.scrollLeft;
  bar.classList.toggle('more',row&&L+w<bar.scrollWidth-6);bar.classList.toggle('less',row&&L>6);
  for(const a of bar.querySelectorAll(':scope>a')){if(!row){a.style.removeProperty('--k');continue}const c=a.offsetLeft+a.offsetWidth/2-L,e=Math.min(c,w-c)/Math.min(64,w*.24);a.style.setProperty('--k',Math.max(0,Math.min(1,e)).toFixed(3))}
  const c=bar.querySelector('[aria-current]');if(!c)return;for(const[k,v]of[['--x',c.offsetLeft],['--y',c.offsetTop],['--w',c.offsetWidth],['--h',c.offsetHeight]])bar.style.setProperty(k,v+'px')}
let fr=0;const soon=()=>{if(!fr)fr=requestAnimationFrame(()=>{fr=0;drum()})};
function hintCats(b){if(!matchMedia('(pointer:coarse)').matches)return;setTimeout(()=>{if(b!==bar||!b.isConnected||!free()||b.scrollWidth<=b.clientWidth+8||b.dataset.used)return;if(!once('cats')||calm.matches)return;
  const s=b.scrollLeft,m=Math.min(110,b.scrollWidth-b.clientWidth-s)||-90;b.style.scrollSnapType='none';b.scrollTo({left:s+m,behavior:'smooth'});setTimeout(()=>{b.scrollTo({left:s,behavior:'smooth'});setTimeout(()=>b.style.scrollSnapType='',600)},650)},1400)}
/* мышкой ленту можно тянуть так же, как пальцем */
function grab(b){let g=null,was=0;b.addEventListener('pointerdown',e=>{b.dataset.used=1;if(e.pointerType==='mouse'&&!e.button)g={x:e.clientX,s:b.scrollLeft,m:0}});
  addEventListener('pointermove',e=>{if(!g)return;const d=e.clientX-g.x;if(Math.abs(d)>5)g.m=1;if(g.m)b.scrollLeft=g.s-d});
  addEventListener('pointerup',()=>{if(g&&g.m)was=Date.now();g=null});
  b.addEventListener('click',e=>{if(Date.now()-was<250){e.preventDefault();e.stopPropagation()}},true);b.addEventListener('dragstart',e=>e.preventDefault());
  b.addEventListener('wheel',e=>{if(b.scrollWidth>b.clientWidth+2&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){b.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
window.NavFx=()=>{const b=document.querySelector('.cats');if(b!==bar){bar=b;ro&&ro.disconnect();if(!b)return;b.dataset.fx='';b.addEventListener('scroll',soon,{passive:true});ro=new ResizeObserver(soon);ro.observe(b);grab(b);hintCats(b);drum();b.offsetWidth;requestAnimationFrame(()=>b.classList.add('rdy'))}else if(b)drum()};
window.NavFx();
})();
