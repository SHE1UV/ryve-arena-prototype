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
/* формы и знаки для конструктора эмблем. Первые четыре пары старые, по ним живут готовые команды */
SHAPES.push('M50 5a45 45 0 1 1 0 90a45 45 0 1 1 0-90z','M50 4l46 46-46 46L4 50z','M26 8h48l20 20v44L74 92H26L6 72V28z','M12 10l38 10 38-10v44c0 20-16 32-38 40-22-8-38-20-38-40z');
MARKS.push(
 'M55 18L31 54h16l-4 28 26-38H52z',
 'M26 68V36l13 13 11-21 11 21 13-13v32zM26 73h48v7H26z',
 'M46 20h8v12h-8zM46 68h8v12h-8zM20 46h12v8H20zM68 46h12v8H68zM50 29a21 21 0 1 1 0 42a21 21 0 1 1 0-42zM50 37a13 13 0 1 0 0 26a13 13 0 1 0 0-26zM46 46h8v8h-8z',
 'M50 20c17 0 27 11 27 26 0 9-4 15-10 19v13h-8v-7h-5v7h-8v-7h-5v7h-8V65c-6-4-10-10-10-19 0-15 10-26 27-26zM39 42a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM61 42a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM50 55l-4 8h8z',
 'M50 16l7 9v31H43V25zM32 58h36v7H54v17h-8V65H32z',
 'M18 74l22-38 10 16 8-12 24 34zM40 36l-7 12 7 4 5-5z',
 'M60 20a31 31 0 1 0 20 43A25 25 0 0 1 60 20z',
 'M50 33a17 17 0 1 1 0 34a17 17 0 1 1 0-34zM46 14h8v13h-8zM46 73h8v13h-8zM14 46h13v8H14zM73 46h13v8H73zM22 27l5-5 9 9-5 5zM64 69l5-5 9 9-5 5zM73 22l5 5-9 9-5-5zM31 64l5 5-9 9-5-5z',
 'M30 24h40l14 17-34 39-34-39zM34 41h32L50 64z',
 'M30 20l9 26-6 34 12-28zM47 18l8 28-6 38 14-32zM66 22l6 24-6 30 14-24z',
 'M46 16h8v52h-8zM28 22l7 6v14c0 6 5 9 11 9v8c-12 0-19-6-19-17zM72 22l-7 6v14c0 6-5 9-11 9v8c12 0 19-6 19-17zM41 72h18v10H41z',
 'M50 18c18 0 29 12 29 29v13l-11 3v9H56V56h12v-7H32v7h12v16H32v-9l-11-3V47c0-17 11-29 29-29z',
 'M50 78C30 63 20 53 20 40c0-10 7-17 16-17 6 0 11 3 14 9 3-6 8-9 14-9 9 0 16 7 16 17 0 13-10 23-30 38z',
 'M50 20c10 14 26 22 26 36 0 8-6 13-13 13-4 0-7-1-9-4l5 16H41l5-16c-2 3-5 4-9 4-7 0-13-5-13-13 0-14 16-22 26-36z',
 'M14 34c16 0 28 6 36 18 8-12 20-18 36-18-4 7-9 11-15 13 3 0 5 0 8-1-4 7-10 11-17 12 2 1 4 1 6 1-5 5-11 7-18 17-7-10-13-12-18-17 2 0 4 0 6-1-7-1-13-5-17-12 3 1 5 1 8 1-6-2-11-6-15-13z',
 'M46 16h8v13l9-6 4 7-13 8v6l5-3 11-7 1-15 8 1-1 10 9 5-4 7-9-5-9 5 9 5 9-5 4 7-9 5 1 10-8 1-1-15-11-7-5-3v6l13 8-4 7-9-6v13h-8V71l-9 6-4-7 13-8v-6l-5 3-11 7-1 15-8-1 1-10-9-5 4-7 9 5 9-5-9-5-9 5-4-7 9-5-1-10 8-1 1 15 11 7 5 3v-6l-13-8 4-7 9 6z',
 'M50 22c12 0 22 7 30 24-8 17-18 24-30 24S28 63 20 46c8-17 18-24 30-24zM50 32c-4 6-6 10-6 14s2 8 6 14c4-6 6-10 6-14s-2-8-6-14z',
 'M50 18l28 16v32L50 82 22 66V34zM50 30L33 40v20l17 10 17-10V40zM50 40l9 5v10l-9 5-9-5V45z',
 'M24 26l15 7a32 32 0 0 1 22 0l15-7v26c0 16-11 27-26 27S24 68 24 52zM34 47l12 6v5H34zM66 47l-12 6v5h12zM46 64h8l-4 6z',
 'M20 60c10-4 16-14 18-32 6 8 10 12 12 20 2-8 6-12 12-20 2 18 8 28 18 32-10 2-14 4-18 14-4-4-8-6-12-6s-8 2-12 6c-4-10-8-12-18-14z');
const crest=(t,c='')=>{if(t.img)return`<svg class="crest ${c}" viewBox="0 0 100 100" aria-hidden="true"><image href="${t.img}" x="4" y="4" width="92" height="92" preserveAspectRatio="xMidYMid slice" style="clip-path:inset(0 round 22px)"/><rect x="5" y="5" width="90" height="90" rx="21" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/></svg>`;const s=SHAPES[t.sh==null?t.k:t.sh],m=MARKS[t.mk==null?t.k:t.mk];return`<svg class="crest ${c}" viewBox="0 0 100 100" aria-hidden="true"><path d="${s}" fill="${t.c[1]}"/><path d="${s}" fill="none" stroke="${t.c[0]}" stroke-width="4" opacity=".85" transform="translate(5 5) scale(.9)"/><path d="${m}" fill="${t.c[0]}" fill-rule="evenodd" transform="translate(5 5) scale(.9)"/></svg>`};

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
