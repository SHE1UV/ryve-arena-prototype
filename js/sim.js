/* RYVE ARENA: общее для сайта и виджета widget.html.
   Здесь эмблемы, мелкие помощники и ход матчей в эфире. Один и тот же счёт видят и на сайте, и на чужих страницах. */
'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pl=(n,a,b,c)=>{const m=n%100,k=n%10;return n+' '+(m>10&&m<20?c:k===1?a:k>1&&k<5?b:c)};
const lgH=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return h>>>0};
const lgR=s=>lgH(s)/4294967296;
const LGP=[10,6,5,4,3,2,1,1];
const LGC=[['#7DD3FC','#1D4ED8'],['#FCA5A5','#B91C1C'],['#FDE68A','#B45309'],['#6EE7B7','#047857'],['#C4B5FD','#5B21B6'],['#FDBA74','#C2410C'],['#E5E7EB','#4B5563'],['#A5F3FC','#155E75']];
const lgT=n=>n===MINE.n?MINE:TEAMS.find(t=>t.n===n)||{n,k:lgH(n)%4,c:LGC[lgH(n+'c')%8]};
const ini=(n,c)=>`<span class="in" style="background:${c||'#334155'}">${esc(n[0])}</span>`;
const SHAPES=['M50 6l36 12v30c0 24-16 38-36 46C30 86 14 72 14 48V18z','M50 5l39 22v46L50 95 11 73V27z','M14 12h72v44L50 94 14 56z','M50 6c12 9 24 12 38 12-2 38-12 62-38 76C24 80 14 56 12 18 26 18 38 15 50 6z'];
const MARKS=['M50 24l7.500 15.500 17 2.500-12.300 12 2.900 17L50 63l-15.100 8 2.900-17-12.300-12 17-2.500z','M30 34l20 12 20-12-6 20 8 14H56l-6 10-6-10H28l8-14z','M50 22c14 17 20 25 20 35a20 20 0 0 1-40 0c0-5 2-9 5-13 2 5 4 7 7 8-1-11 2-21 8-30z','M28 30l12 12h20l12-12v26L50 78 28 56zM40 52h6v6h-6zM54 52h6v6h-6z'];
const crest=(t,c='')=>`<svg class="crest ${c}" viewBox="0 0 100 100" aria-hidden="true"><path d="${SHAPES[t.k]}" fill="${t.c[1]}"/><path d="${SHAPES[t.k]}" fill="none" stroke="${t.c[0]}" stroke-width="4" opacity=".85" transform="translate(5 5) scale(.9)"/><path d="${MARKS[t.k]}" fill="${t.c[0]}" fill-rule="evenodd"/></svg>`;

/* ---------- прямой эфир ----------
   stream: ссылка на трансляцию (VK Видео, Twitch, YouTube). Пока пусто, кнопки «Смотреть» нет. */
const LV=[
 {id:'duel',g:'cs2',n:'Ночные дуэли',st:'Полуфинал, BO3',img:'cups/cs-map.webp',a:'Drax',b:'Nova',maps:[['Mirage',13,9],['Inferno',7,13],['Ancient']],prize:'5 000 ₽',v:412,stream:'',T:32},
 {id:'dota',g:'dota',n:'Вечер Dota',st:'Финал',img:'hero/dota.webp',a:'Roshan Club',b:'Fifth Seat',tm:1,prize:'12 000 ₽',v:638,stream:'',T:34},
 {id:'squad',g:'pubg',n:'Вечер сквадов',st:'Карта 2 из 3, Miramar',img:'hero/pubg.webp',prize:'9 000 UC',v:957,stream:'',T:30,l:['North Stars','Midnight Four','Last Circle','Blackout','Hot Drop','Sandstorm','Red Drop','Airdrop']}];
const LVD=6500, lvC=()=>Math.floor(Date.now()/LVD), lvAt=x=>{const c=lvC()+x.v;return{cy:Math.floor(c/x.T),t:c%x.T,c}};
/* ход матча: чистая функция от номера матча и шага, поэтому у всех зрителей один и тот же счёт */
function lvSim(x,cy,t){const R=k=>lgR(x.id+cy+'|'+k);
 if(x.g==='pubg'){const q=x.l.map((n,i)=>({n,b:14+Math.floor(lgR(x.id+cy+n)*16),o:R('o'+n),k:0,al:1,p:0})),ord=[...q].sort((a,b)=>a.o-b.o),out=Math.min(7,Math.floor(Math.max(0,t-3)/3)),ev=[];
  ord.slice(0,out).forEach((s,i)=>{s.al=0;s.p=8-i;ev.unshift([`${s.n} выбывает, место ${8-i}`,''])});q.forEach(s=>{for(let i=0;i<=Math.min(t,24);i++){const z=ord.indexOf(s),die=(z<7?3+(z+1)*3:99);if(i<die&&R(s.n+i)<.2+s.o*.12)s.k++}s.sum=s.b+s.k+(s.al?0:LGP[s.p-1]||0)});const end=out===7;if(end){const w=ord[7];w.p=1;w.sum+=10;ev.unshift([`${w.n} побеждает на карте`,'ta'])}
  return{l:q.sort((a,b)=>b.sum-a.sum||b.k-a.k),al:8-out,end,w:end?ord[7].n:'',ev,md:end}}
 let a=0,b=0;const r=[],ev=[];
 if(x.g==='cs2'){const W=i=>R(i)<.5+(R('bias')-.5)*.3;let N=0;for(let p=0,q=0;p<13&&q<13;N++)W(N)?p++:q++;const m=Math.min(N,5+Math.floor(t*(N-5)/(x.T-7)));for(let i=0;i<m;i++){const w=W(i);w?a++:b++;r.push(w?1:0);ev.unshift([`Раунд ${i+1}: ${w?x.a:x.b}, ${['чистая победа','бомба взорвана','бомба обезврежена','время вышло'][lgH(x.id+cy+i+'h')%4]}`,w?'ta':'tb'])}const end=a===13||b===13;return{a,b,r,ev,end,w:end?(a>b?x.a:x.b):'',md:Math.max(a,b)>9}}
 const n=Math.min(t,27),f=R('fin')<.5;for(let i=0;i<=n;i++){const w=R(i)<.5+(f?.08:-.08),k=1+(R(i+'k')<.35?1:0);if(i===n&&t>=27)continue;w?a+=k:b+=k;r.push(w?1:0);ev.unshift([`${6+i}-я минута: ${w?x.a:x.b}, ${k>1?'двойное убийство':['убийство','башня и убийство','Рошан и убийство','убийство на миде'][lgH(x.id+cy+i+'h')%4]}`,w?'ta':'tb'])}
 const end=t>=27;if(end)ev.unshift([`${f?x.a:x.b} сносит трон`,f?'ta':'tb']);return{a,b,r,ev,end,w:end?(f?x.a:x.b):'',min:6+n,md:t>18}}
const lvNow=x=>{const c=lvAt(x);return Object.assign(lvSim(x,c.cy,c.t),c)};
const lvSub=(x,s)=>s.end?`Победа: ${s.w}`:x.g==='pubg'?`В игре ${pl(s.al,'отряд','отряда','отрядов')}`:x.g==='cs2'?`Ancient, раунд ${Math.min(24,s.a+s.b+1)}`:`${s.min}-я минута`;
const lvTk=(x,s)=>x.g==='pubg'?`<div class="lva" role="img" aria-label="Живых отрядов ${s.al} из 8">${Array.from({length:8},(_,i)=>`<i class="${i<s.al?'on':''}"></i>`).join('')}</div>`:`<div class="lvr" role="img" aria-label="Ход матча, счёт ${s.a}:${s.b}">${s.r.map(w=>`<i class="${w?'ta':'tb'}"></i>`).join('')}${x.g==='cs2'?'<u></u>'.repeat(Math.max(0,25-s.r.length)):''}</div>`;
/* сетка: раунды со встречами [кто, с кем, счёт, счёт, вид] */
function lvRd(x,s){if(x.g==='pubg')return[];const w=s.w,n=undefined;
 return x.g==='cs2'?[['Четвертьфинал',[['Drax','Zed',2,0],['Nova','Pike',2,1],['Kite','Mara',2,1],['Lex','Yuna',0,2]]],['Полуфинал',[w?[x.a,x.b,w===x.a?2:1,w===x.b?2:1]:[x.a,x.b,1,1,'live'],['Kite','Yuna',2,0]]],['Финал',[[w||'Победитель','Kite',n,n,'fin']]]]
 :[['Четвертьфинал',[['Roshan Club','Tower Dive',1,0],['High Ground','Buyback',0,1],['Fifth Seat','Deep Ward',1,0],['Black King','Smoke Gank',1,0]]],['Полуфинал',[['Roshan Club','Buyback',2,0],['Fifth Seat','Black King',2,1]]],['Финал',[[x.a,x.b,s.a,s.b,s.end?'fin':'fin live']]]]}
const lvBm=(m,nm)=>{const[a,b,p,q,c]=m;return`<div class="bm ${c||''}"><span class="${p>q?'w':''}"><em>${nm(a)}</em><b class="num">${p??''}</b></span><span class="${q>p?'w':''}"><em>${nm(b)}</em><b class="num">${q??''}</b></span></div>`};
