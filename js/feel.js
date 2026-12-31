/* RYVE ARENA: как сайт ощущается. Оповещения, подсказки, листание пальцем и мышкой, громкость, запасной вид картинок, верхняя навигация. */
'use strict';
/* значки, которых не хватало в общем наборе */
const P2={dl:'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 19.500h14',lock:'M6.500 10.500h11a1.500 1.500 0 0 1 1.500 1.500v7a1.500 1.500 0 0 1-1.500 1.500h-11A1.500 1.500 0 0 1 5 19v-7a1.500 1.500 0 0 1 1.500-1.500zM8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2',news:'M4 5h12.500v13.500a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM16.500 9H20v9.500a2 2 0 0 1-3.500 1.300M7.500 9h5.500M7.500 12.500h5.500M7.500 16h3.500',flt:'M4 6h16M7 12h10M10 18h4',lad:'M9 20V5.500a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 5.500V20M9 10.500H4.500A1.500 1.500 0 0 0 3 12v6.500A1.500 1.500 0 0 0 4.500 20h15a1.500 1.500 0 0 0 1.500-1.500V15a1.500 1.500 0 0 0-1.500-1.500H15',crown:'M4 18.500h16M4.500 15.500L3 7l5 3.500L12 5l4 5.500L21 7l-1.500 8.500z',fire:'M12 21a6.500 6.500 0 0 0 6.500-6.500c0-4-3-5.500-3.500-9-2 1-3 2.800-3 4.700-1-.6-1.700-1.600-1.800-2.900C7.500 9 5.500 11.300 5.500 14.500A6.500 6.500 0 0 0 12 21z',grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',rows:'M4 5h16v5H4zM4 14h16v5H4z',spark:'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8z'};
const seen=k=>{try{return!!localStorage.getItem('ryve-hint-'+k)}catch(e){return true}}, mark=k=>{try{localStorage.setItem('ryve-hint-'+k,1)}catch(e){}};

/* ---------- оповещения ---------- */
const TI=[[/^(Нельзя|Не больше|Не получ|Такого|Такой|Этот|Уже|Ты уже|Время вышло|Файл слишком|Микрофон)/,'info','w'],[/^Звук вкл/,'vol'],[/^Звук выкл/,'voff','m'],[/корзин/i,'cart'],[/скопир/i,'copy'],[/(удал|убран|отозв|отмен|отклон|очищ|скрыт|вышел|снято|больше не|закрыт|выключ)/i,'minus','m'],[/(напомн|сообщим|уведомл)/i,'bell'],[/(билет|бонус|промокод|оформлен|Открыто:)/i,'gift'],[/(заявк|команд|капитан|приглаш)/i,'team'],[/(турнир|дуэл|сери|счёт|результат|участ|приз)/i,'cup']];
let tt,tx=0,tAct=null;
function toast(s,o={}){const t=$('#toast'),r=TI.find(x=>x[0].test(s))||[0,'ok'],i=o.ic||r[1],c=o.ic?o.c||'':r[2]||'';tAct=o.act?o.act[1]:null;clearTimeout(tt);clearTimeout(tx);
 if(t.showPopover){t.popover='manual';try{if(t.matches(':popover-open'))t.hidePopover();t.showPopover()}catch(e){}}
 const ms=o.go||o.act?5600:2800;t.innerHTML=`<div class="tst ${c}" style="--ms:${ms}ms"><span class="tst-i">${ic(i)}</span><b>${esc(s)}</b>${o.go?`<a class="tst-b" href="${o.go[1]}">${o.go[0]}</a>`:o.act?`<button class="tst-b" type="button">${o.act[0]}</button>`:''}<i class="tst-t"></i></div>`;t.classList.add('on');
 tt=setTimeout(toastOff,ms)}
function toastOff(){const t=$('#toast'),c=t.firstElementChild;clearTimeout(tt);t.classList.remove('on');if(c)c.classList.add('out');tx=setTimeout(()=>{try{t.hidePopover()}catch(e){}t.replaceChildren()},260)}
document.addEventListener('click',e=>{const b=e.target.closest('#toast .tst-b');if(b){const f=tAct;toastOff();if(f){tAct=null;f()}}else if(e.target.closest('#toast .tst'))toastOff()});
addEventListener('hashchange',()=>{const a=$('#toast a.tst-b');if(a&&a.getAttribute('href')===location.hash)toastOff()});

/* ---------- подпись к значку: вместо серой системной ---------- */
let tp=null,tpT=0,tpE=null;
const tipOff=()=>{clearTimeout(tpT);tpE=null;if(tp){try{tp.hidePopover()}catch(e){}tp.classList.remove('on')}};
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('[data-tip],.ib[aria-label],.sndb,.infb');if(b===tpE)return;tipOff();if(!b||b.disabled)return;tpE=b;tpT=setTimeout(()=>{if(!b.isConnected)return;
 if(!tp){tp=document.createElement('div');tp.className='tipb';tp.setAttribute('aria-hidden','true');tp.popover='manual';document.body.append(tp)}
 tp.textContent=b.dataset.tip||b.getAttribute('aria-label');try{tp.showPopover()}catch(x){}const r=b.getBoundingClientRect(),w=tp.offsetWidth,h=tp.offsetHeight,up=r.bottom+h+12>innerHeight;tp.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tp.style.top=(up?r.top-h-8:r.bottom+8)+'px';tp.classList.add('on')},380)});
for(const n of['pointerdown','scroll','keydown'])document.addEventListener(n,tipOff,true);

/* ---------- картинка не загрузилась: пробуем ещё, потом показываем аккуратную замену ---------- */
const NOIMG="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 160'%3E%3Cg fill='none' stroke='%23CEFF43' stroke-opacity='.55' stroke-width='3' stroke-linejoin='round'%3E%3Crect x='88' y='50' width='64' height='60' rx='12'/%3E%3Cpath d='M90 98l18-18 14 14 9-9 19 19M130 66h.1'/%3E%3C/g%3E%3C/svg%3E";
document.addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG')return;const u=i.getAttribute('src')||'';if(!u||/^(blob|data):/.test(u))return;const n=+i.dataset.r||0;i.dataset.s=i.dataset.s||u;if(n<2){i.dataset.r=n+1;setTimeout(()=>{if(i.isConnected&&i.dataset.s)i.src=i.dataset.s+'?r='+(n+1)},500*(n+1))}else{i.dataset.bad='';i.src=NOIMG}},true);
addEventListener('online',()=>$$('img[data-bad]').forEach(i=>{const s=i.dataset.s;delete i.dataset.r;delete i.dataset.bad;delete i.dataset.s;i.src=s}));

/* ---------- громкость ---------- */
const volG=()=>S.snd?Math.pow((S.vol==null?60:S.vol)/60,1.5):0;
const volSet=()=>{soundSet();if(arena&&arena.vol)arena.vol(volG());Amb.vol(volG())};
const sndUI=()=>{const v=S.snd?(S.vol==null?60:S.vol):0;return`<button class="sndb" data-a="snd" aria-pressed="${!!S.snd}" aria-expanded="${!!U.snp}" aria-label="Громкость" data-tip="Громкость">${ic(S.snd?'vol':'voff')}</button>${U.snp?`<div class="sndp" role="group" aria-label="Громкость" data-key="sndp"><button class="ib" data-a="sndm" aria-label="${S.snd?'Выключить звук':'Включить звук'}">${ic(S.snd?'vol':'voff')}</button><input type="range" min="0" max="100" step="5" value="${v}" data-vol aria-label="Громкость" style="--v:${v}%"><b class="num" id="volv">${v}</b></div>`:''}`};
document.addEventListener('input',e=>{const t=e.target;if(!t.matches('[data-vol]'))return;const v=+t.value,on=S.snd;S.vol=v||S.vol||60;S.snd=v?1:0;t.style.setProperty('--v',v+'%');$('#volv').textContent=v;volSet();if(!on!==!S.snd)render();else save()});
document.addEventListener('pointerdown',e=>{if(U.snp&&!e.target.closest('.sndp,.sndb')){U.snp=0;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&U.snp){U.snp=0;render()}});

/* ---------- листание: товар идёт за пальцем, улетает, следующий прилетает ---------- */
let swiped=0,G_=null,busy=0;
const swN=()=>{const c=ctx();return c.l.length>1&&!(c.build&&(U.own||boxOn()))},swCan=d=>{const c=ctx();return swN()&&c.n+d>=0&&c.n+d<c.l.length};
const swBack=()=>{if(tile&&tile.view)tile.view.grab=0;if(box&&box.drop)box.drop();const i=$('.stg .itm');if(i&&i.style.translate&&i.animate){i.animate([{translate:i.style.translate,rotate:i.style.rotate||'0deg'},{translate:'0 0',rotate:'0deg'}],{duration:320,easing:'cubic-bezier(.3,1.4,.5,1)'});i.style.translate='';i.style.rotate='';i.style.animation='none'}};
const swStep=d=>{if(ctx().build)A.uf(d);else A.st(d)};
/* одна общая точка: пальцем, мышкой, стрелками и подсказкой */
function flip(d,from=0){if(busy||!swCan(d))return swBack();busy=1;flip.at=performance.now();flip.d=d;setTimeout(()=>busy=0,420);if(!seen('sw'))mark('sw');
 const solo=$('.stg.solo');if(solo&&boxOn()){box.drop();return}if(solo&&tile){tile.view.grab=0;return swStep(d)}
 const i=$('.stg .itm');if(calm.matches||!i||!i.animate)return swStep(d);const w=$('.stg').clientWidth;
 i.animate([{translate:from+'px 0',rotate:from/40+'deg',opacity:1},{translate:-d*w*.55+'px 0',rotate:-d*14+'deg',opacity:0}],{duration:190,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).onfinish=()=>swStep(d)}
document.addEventListener('pointerdown',e=>{G_=null;if(e.button>0||!e.isPrimary)return;const s=e.target.closest('.stg'),p=e.target.closest('.promo');if(!s&&!p)return;if(s&&(e.target.closest('.swh')||!$('#stage')||!swN()&&!boxOn()))return;if(p&&(promos().length<2||e.target.closest('.dots,.pr-nav')))return;
 G_={s,p,x:e.clientX,y:e.clientY,l:e.clientX,t0:e.timeStamp,t:e.timeStamp,v:0,go:0,id:e.pointerId,pad:!!(s&&tile&&tile.pad&&tile.pad===e.target)}});
document.addEventListener('pointermove',e=>{const g=G_;if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.go){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){G_=null;return}if(Math.abs(dx)<8)return;g.go=1;if(!g.pad&&e.pointerType==='mouse')try{(g.s||g.p).setPointerCapture(g.id)}catch(x){}if(g.p)g.p.classList.add('drag');document.documentElement.classList.add('swp')}
 const dt=Math.max(4,e.timeStamp-g.t);g.v+=((e.clientX-g.l)/dt-g.v)*.45;g.l=e.clientX;g.t=e.timeStamp;if(g.pad||calm.matches)return;
 if(g.p)return prDrag(g.p,dx);
 if($('.stg.solo')&&boxOn())box.drag(dx);else if($('.stg.solo')&&tile&&tile.drag)tile.drag(swCan(dx<0?1:-1)?dx:dx*.25);else{const i=$('.stg .itm');if(i){i.style.animation='none';i.style.translate=dx*.85+'px 0';i.style.rotate=dx/40+'deg'}}});
function swEnd(e,ok){const g=G_;if(!g||e.pointerId!==g.id)return;G_=null;document.documentElement.classList.remove('swp');if(!g.go)return;swiped=Date.now();
 const dx=e.clientX-g.x,w=(g.s||g.p).clientWidth,v=e.timeStamp-g.t>90?0:g.v,quick=e.timeStamp-g.t0<300;let hit=ok&&(g.pad?quick&&Math.abs(dx)>44&&Math.abs(v)>.4:Math.abs(dx)>Math.min(110,w*.2)||Math.abs(v)>.45&&Math.abs(dx)>22&&v*dx>0);const d=dx<0?1:-1;
 if(g.p)return prEnd(g.p,dx,hit?d:0);
 if(hit){if(tile&&tile.view)tile.view.grab=0;flip(d,dx*.85)}else if(!g.pad)swBack()}
document.addEventListener('pointerup',e=>swEnd(e,true));document.addEventListener('pointercancel',e=>swEnd(e,false));
/* баннеры: соседний едет следом за пальцем */
const prSet=(el,x,on)=>{if(el)el.style.cssText=on?`opacity:1;visibility:visible;transition:none;transform:translateX(${x}px)`:''};
function prDrag(p,dx){const l=$$('.pr',p),n=U.pi%l.length,w=p.clientWidth+12,d=dx<0?1:-1,a=l[(n+d+l.length)%l.length];l.forEach((x,i)=>{if(i!==n&&x!==a)x.style.cssText=''});prSet(l[n],dx,1);prSet(a,dx+d*w,1)}
function prEnd(p,dx,d){const l=$$('.pr',p),n=U.pi%l.length,w=p.clientWidth+12,s=dx<0?1:-1,a=l[(n+s+l.length)%l.length],o={duration:calm.matches?1:300,easing:'cubic-bezier(.2,.8,.2,1)'},x1=d?-s*w:0;if(calm.matches)prDrag(p,dx);
 const go=(el,x,y)=>el.animate([{transform:`translateX(${x}px)`},{transform:`translateX(${y}px)`}],o);go(l[n],dx,x1);prSet(l[n],x1,1);go(a,dx+s*w,x1+s*w).onfinish=()=>{p.classList.remove('drag');p.classList.add('cut');l.forEach(x=>x.style.cssText='');if(d)A.pr(d);p.offsetWidth;requestAnimationFrame(()=>p.classList.remove('cut'))};prSet(a,x1+s*w,1)}
/* после жеста щелчок не открывает то, что оказалось под пальцем */
document.addEventListener('click',e=>{if(Date.now()-swiped<250){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('dragstart',e=>{if(e.target.closest('.promo,.stg,.rwx'))e.preventDefault()});
/* стрелки на сцене: появляются, когда ничего не происходит, и гаснут. У первого товара нет левой, у последнего правой */
const swHint=c=>c.l.length<2||c.box?'':`<div class="swh" aria-hidden="true" data-key="swh"><i data-a="flp" data-v="-1"${c.n>0?'':' class="no"'}>${ic('l')}${ic('l')}</i><i data-a="flp" data-v="1"${c.n<c.l.length-1?'':' class="no"'}>${ic('r')}${ic('r')}</i></div>`;
let idT=0;const RT=document.documentElement;
function idle(ms){clearTimeout(idT);if(ms===undefined)RT.classList.remove('idle');idT=setTimeout(()=>{
  if(!$('.shop .sx')||document.hidden||$('dialog[open]')||$('#intro')||!LIT.on||document.activeElement&&document.activeElement.matches('input'))return idle(2500);
  RT.classList.add('idle');rowsGlow();
  idT=setTimeout(()=>{RT.classList.remove('idle');idle(9000)},4600)},ms===undefined?4500:ms)}
for(const n of['pointerdown','keydown','wheel','touchmove'])document.addEventListener(n,e=>{if(!(e.target.closest&&e.target.closest('.swh')))idle()},{passive:true,capture:true});
addEventListener('hashchange',()=>idle());idle(2500);
/* кнопки-стрелки у краёв строки: видны, пока с этой стороны есть что показать */
const rwPrev=()=>`<i class="rwn l" data-a="rwn" data-v="-1" data-key="rwp" aria-hidden="true">${ic('l')}</i>`;
const rwNext=()=>`<i class="rwn" data-a="rwn" data-key="rwn" aria-hidden="true">${ic('r')}</i>`;

/* ---------- строки, которые листаются вбок ---------- */
const A5={};
const ROWS='.tl,.own-c,.cats,.fx,.chips,.dseg,.cfd,.pks,.shelf,.games,.dh,.g3,.fgo,.fyl,.pst,.clrw,.lgt,.srow,.brs,.ctb,.gsl,.shq,.nwmo,.onw>div';
/* столбик (разделы и фильтры на компьютере) вбок не листается, стрелка ему не нужна */
const rowMark=t=>{const c=getComputedStyle(t),p=t.firstElementChild,z=[...t.children].filter(x=>!x.matches('.rwn')).pop();let m=c.flexDirection==='column'?0:t.scrollWidth-t.clientWidth;if(m>4&&z&&t.querySelector(':scope>.rwn'))m=Math.min(m,z.offsetLeft+z.offsetWidth-t.querySelector(':scope>:not(.rwn)').offsetLeft+(parseFloat(c.paddingLeft)||0)+(parseFloat(c.paddingRight)||0)-t.clientWidth);t.classList.toggle('rwx',m>4);if(m>4){t.style.setProperty('--rg',(parseFloat(c.columnGap)||0)+'px');if(!t.querySelector(':scope>.rwn'))t.style.setProperty('--rp',(parseFloat(c.paddingRight)||0)+'px')}if(m>4&&p&&p.matches('.rwn.l')){const o=t.querySelector(':scope>.ownc');p.style.marginRight=-p.offsetWidth-(parseFloat(c.columnGap)||0)+'px';if(o)p.style.left=o.offsetWidth+2+'px'};t.classList.toggle('mr',m>4&&t.scrollLeft<m-4);t.classList.toggle('ml',m>4&&t.scrollLeft>4);return m>4};
const WV={};
/* свет пробегает по строке слева направо и гаснет у стрелки: видно, что дальше есть ещё, при этом ничего не сдвигается */
function wave(t){if(!t.isConnected||document.hidden||$('dialog[open]')||$('#intro'))return;const b=t.getBoundingClientRect();if(b.bottom<60||b.top>innerHeight-20)return;[...t.children].filter(c=>!c.classList.contains('rwn')).slice(0,14).forEach((c,i)=>c.animate&&c.animate([{filter:'brightness(1)'},{filter:'brightness(1.5)',offset:.4},{filter:'brightness(1)'}],{duration:760,delay:i*85,easing:'ease-in-out'}))}
function rowsFx(){for(const t of $$(ROWS)){if(!rowMark(t)||calm.matches)continue;const k=t.classList[0];if(WV[k]||t.querySelector(':scope>.rwn'))continue;WV[k]=1;let n=0;try{n=+localStorage.getItem('ryve-wave-'+k)||0}catch(e){}if(n>2)continue;setTimeout(()=>{const x=t.isConnected?t:$('.'+k);if(x){wave(x);try{localStorage.setItem('ryve-wave-'+k,n+1)}catch(e){}}},1300)}}
document.addEventListener('scroll',e=>{const t=e.target;if(t.nodeType===1&&t.matches(ROWS))rowMark(t)},true);
/* пока строку ни разу не листали, во время бездействия по ней проходит свет */
/* стрелка у края любой строки: нажатие листает дальше */
document.addEventListener('click',e=>{const t=e.target;if(!t.matches||!t.matches('.rwx')||t.querySelector(':scope>.rwn'))return;const b=t.getBoundingClientRect(),d=t.classList.contains('mr')&&e.clientX>b.right-48?1:t.classList.contains('ml')&&e.clientX<b.left+48?-1:0;if(d){rowUsed(t,1);t.scrollBy({left:d*t.clientWidth*.7,behavior:calm.matches?'auto':'smooth'})}});
const rowUsed=(t,v)=>{const k='row-'+t.classList[0];if(v)mark(k);else return seen(k)};
function rowsGlow(){if(calm.matches)return;for(const t of $$('.shop .rwx.mr'))if(t.querySelector(':scope>.rwn')&&t.scrollLeft<=4&&!rowUsed(t))wave(t)}
A5.rwn=(v,b)=>{const t=b.parentNode;rowUsed(t,1);t.scrollBy({left:t.clientWidth*(v<0?-.7:.7),behavior:calm.matches?'auto':'smooth'})};
for(const n of['touchmove','wheel'])document.addEventListener(n,e=>{const t=e.target.closest&&e.target.closest('.rwx');if(t)setTimeout(()=>{if(t.scrollLeft>12)rowUsed(t,1)},300)},{passive:true});
/* мышкой строку тянут так же, как пальцем */
let RD=null;document.addEventListener('pointerdown',e=>{RD=null;if(e.pointerType!=='mouse'||e.button||e.target.closest('.cats,input'))return;const t=e.target.closest('.rwx');if(t)RD={t,x:e.clientX,s:t.scrollLeft,m:0}});
document.addEventListener('pointermove',e=>{if(!RD)return;const d=e.clientX-RD.x;if(!RD.m&&Math.abs(d)>6){RD.m=1;RD.t.style.scrollSnapType='none'}if(RD.m)RD.t.scrollLeft=RD.s-d});
document.addEventListener('pointerup',()=>{if(RD&&RD.m){swiped=Date.now();const t=RD.t;setTimeout(()=>t.style.scrollSnapType='',60)}RD=null});
/* выбранная плитка сама выезжает на середину строки */
let midK='',midR='';
function toMid(t,k,soft){const b=t.closest('.tl');if(!b)return;const x=t.offsetLeft-b.offsetLeft-(b.clientWidth-t.offsetWidth)/2,m=b.scrollWidth-b.clientWidth;if(m<4)return;if(k!==midK||!soft)b.scrollTo({left:Math.max(0,Math.min(m,x)),behavior:soft&&!calm.matches?'smooth':'auto'});midK=k}

/* ---------- верхняя навигация: капля тянется к новому разделу, передний край обгоняет задний ---------- */
let nvX=null;
function navDrop(){const n=$('.nav');if(!n||!n.offsetWidth)return;const a=$('[aria-current]',n);if(!a){n.classList.add('off');nvX=null;return}const x=a.offsetLeft,r=n.clientWidth-x-a.offsetWidth;n.classList.toggle('nr',nvX!==null&&x>nvX);n.classList.toggle('nl',nvX!==null&&x<nvX);if(nvX===null)n.classList.remove('rdy');n.classList.remove('off');n.style.setProperty('--l',x+'px');n.style.setProperty('--r',r+'px');if(nvX===null){n.offsetWidth;n.classList.add('rdy')}nvX=x}
document.fonts&&addEventListener('load',()=>document.fonts.ready.then(()=>{if(typeof $!=='function')return;nvX=null;navDrop()}));addEventListener('resize',()=>{if(typeof $!=='function')return;nvX=null;navDrop()});
