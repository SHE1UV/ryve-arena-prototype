/* Глубина в магазине: карточки мягко отвечают на курсор. На телефоне и при «меньше движения» выключено.
   Скрипт только пишет числа в CSS (--mx, --my от -1 до 1), само движение описано в css/v96.css. */
'use strict';
{let el=null,x=0,y=0,tx=0,ty=0,run=0;const ok=matchMedia('(hover:hover) and (pointer:fine)');
const put=()=>{x+=(tx-x)*.09;y+=(ty-y)*.09;if(el&&el.isConnected){el.style.setProperty('--mx',x.toFixed(3));el.style.setProperty('--my',y.toFixed(3))}if(el&&el.isConnected&&Math.abs(tx-x)+Math.abs(ty-y)>.004)requestAnimationFrame(put);else run=0};
const go=()=>{if(!run){run=1;requestAnimationFrame(put)}};
document.addEventListener('pointermove',e=>{if(!ok.matches||calm.matches||e.pointerType==='touch')return;const b=e.target.closest&&e.target.closest('.wt-p');if(!b){if(tx||ty){tx=ty=0;go()}return}if(b!==el){el=b;x=y=0}const r=b.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;go()},{passive:true})}
/* ближайший турнир с призом в UC: игра и магазин на одной странице */
const wowCup=()=>{if(!secOn('cups')||!S.cups)return'';const c=CUPS.filter(c=>c.g==='pubg'&&c.off>=0&&c.off<4&&/UC/.test(c.prize)&&c.c<c.max&&cupAt(c)>Date.now()&&ownCup(c)&&!joined(c.id)).sort((a,b)=>cupAt(a)-cupAt(b))[0];return c?`<section class="wcp" data-key="wcp">${c.img==='cups/drop.webp'?`${pic('promo/drop-fon.webp')}<i class="wcd">${pic('promo/drop.webp')}</i>`:pic(c.img)}<div><small>${when(c)}, вход бесплатный</small><h2>Выиграй до ${przSplit(c)[0]}</h2><p>${c.n}. Свободно ${c.max-c.c} из ${c.max}</p></div><a class="b go" href="#/cups/${c.id}">Участвовать</a></section>`:''};
