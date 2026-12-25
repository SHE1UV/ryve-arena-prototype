/* RYVE ARENA: стеклянная нижняя панель: положение «капли» и линза по краям */
(()=>{
const nav=document.getElementById('tabs');if(!nav)return;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
/* преломление фона умеет только Chromium, остальным остаётся размытие из css */
const chromium=!!(navigator.userAgentData&&navigator.userAgentData.brands||[]).some?.(b=>b.brand==='Chromium');
let last=null,lw=0;
function lens(w,h){
  const r=h/2,e=10,map=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="a"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="100%" height="100%" fill="#000"/><rect width="100%" height="100%" rx="${r}" fill="url(#a)"/><rect width="100%" height="100%" rx="${r}" fill="url(#b)" style="mix-blend-mode:screen"/><rect x="${e}" y="${e}" width="${w-2*e}" height="${h-2*e}" rx="${r-e}" fill="#800080" filter="url(#s)"/></svg>`;
  let s=document.getElementById('lens-svg');
  if(!s){s=document.createElement('div');s.id='lens-svg';s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0;overflow:hidden';document.body.append(s)}
  s.innerHTML=`<svg width="0" height="0"><filter id="lens" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feImage href="data:image/svg+xml,${encodeURIComponent(map)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="-46" xChannelSelector="R" yChannelSelector="B"/></filter></svg>`;
  nav.classList.add('lens')}
function sync(){
  const a=nav.querySelector('[aria-current]'),w=nav.offsetWidth;if(!w)return;
  if(chromium&&w!==lw)lens(w,nav.offsetHeight);
  const jump=w!==lw;lw=w;
  if(!a){nav.style.setProperty('--on',0);last=null;return}
  const x=a.offsetLeft;
  if(jump||last===null)nav.classList.remove('rdy');
  nav.style.setProperty('--x',x+'px');nav.style.setProperty('--w',a.offsetWidth+'px');nav.style.setProperty('--on',1);
  if(!nav.classList.contains('rdy')){nav.offsetWidth;nav.classList.add('rdy')}
  else if(last!==x&&!calm.matches)try{nav.animate([{scale:'1 1'},{scale:'1.16 .9',offset:.35},{scale:'.97 1.03',offset:.7},{scale:'1 1'}],{duration:480,easing:'ease-out',pseudoElement:'::before'})}catch(e){}
  last=x}
new MutationObserver(sync).observe(nav,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current']});
new ResizeObserver(sync).observe(nav);
document.fonts&&document.fonts.ready.then(sync);sync();
})();
