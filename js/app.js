/* RYVE ARENA, прототип. Без сборки и библиотек: открывается двойным кликом по index.html.
   Состояние S -> строки HTML -> morph() обновляет только изменившиеся узлы (фокус, прокрутка и сцена не сбрасываются). */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)'), phone=matchMedia('(max-width:860px)');

/* ---------- иконки и мелочи ---------- */
const P={globe:'M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',heart:'M12 20.300l-7.600-7.400a4.700 4.700 0 0 1 0-6.700 4.800 4.800 0 0 1 6.800 0l.8.800.8-.800a4.800 4.800 0 0 1 6.800 0 4.700 4.700 0 0 1 0 6.700z',code:'M8.500 7.500L4 12l4.500 4.500M15.500 7.500L20 12l-4.500 4.500M13.300 5.500l-2.600 13',film:'M4 5h16v14H4zM8 5v14M16 5v14M4 9.700h4M4 14.300h4M16 9.700h4M16 14.300h4',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',gift:'M4 11.500h16v9H4zM3 7.500h18v4H3zM12 7.500v13M12 7.500C9.500 7.500 7 6.800 7 4.900 7 3.500 8 3 9 3c2 0 3 2.500 3 4.500zM12 7.500c2.500 0 5-.7 5-2.600C17 3.500 16 3 15 3c-2 0-3 2.500-3 4.500z',eye:'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',vol:'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11',voff:'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM16 9.500l5 5M21 9.500l-5 5',reply:'M9.500 5L3.500 11l6 6M4 11h9.500a7 7 0 0 1 7 7v1',fwd:'M14.500 5l6 6-6 6M20 11h-9.500a7 7 0 0 0-7 7v1',pin:'M9 3.500h6l-.8 6.500 3.300 3.500v1.500H6.500V13.500L9.800 10zM12 15v5.500',pen:'M4 20l1-4.500L16.300 4.200a1.800 1.800 0 0 1 2.500 0l1 1a1.800 1.800 0 0 1 0 2.500L8.500 19zM14 6.500l3.500 3.500',mute:'M8.200 5.200A6 6 0 0 1 18 9.500c0 2.300.3 3.900.8 5M15.500 16.500H3.700c.8-.7 2.300-2 2.300-7M10 19.500a2.200 2.200 0 0 0 4 0M4 3.500l16.500 17',img:'M5.500 4h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4 17l5-5 4 4 2.500-2.500 4.500 4.500M15.500 9h.01',poll:'M5 20.500v-8M12 20.500v-17M19 20.500v-12',play:'M8 5.500v13l10.500-6.500z',pause:'M8.500 6v12M15.500 6v12',horn:'M4 10v4h3l9 4.500v-13L7 10zM8 14.500l1.200 5h2.300L10.300 15M19 9.500a4 4 0 0 1 0 5',u:'M6 15l6-6 6 6',mic:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7',shield:'M12 3l7.500 2.800v5.700c0 4.600-3 7.700-7.500 9.500-4.500-1.800-7.500-4.900-7.500-9.500V5.800zM8.800 12l2.200 2.200 4.200-4.400',trash:'M4.500 6.500h15M9 6.500v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6.500 6.500l.8 12.600a1.500 1.500 0 0 0 1.500 1.400h6.400a1.500 1.500 0 0 0 1.500-1.400l.8-12.600M10.200 11v5M13.800 11v5',home:'M3.5 10.8L12 3.8l8.500 7V19a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 19zM9.500 20.500V14h5v6.500',cup:'M7.500 3.500h9V10a4.500 4.500 0 0 1-9 0zM7.500 5.500h-4V7a4 4 0 0 0 4.200 4M16.500 5.500h4V7a4 4 0 0 1-4.200 4M12 14.500V18M8 20.500h8M9.500 20.500c0-1.500 1-2.500 2.500-2.500s2.500 1 2.500 2.500',team:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5a6.5 6.5 0 0 1 3.5 5.5',chat:'M20.500 14.500a2 2 0 0 1-2 2H9l-4.500 4v-15a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2zM8.500 8.500h7M8.500 12h4.500',cal:'M5.500 5h13a2 2 0 0 1 2 2v11.500a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3.500 10h17M8 3v4M16 3v4',shop:'M5.600 8h12.800l1.100 10.800a1.600 1.600 0 0 1-1.600 1.700H6.100a1.600 1.600 0 0 1-1.600-1.700zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500',cart:'M2.500 3.500h2.300l2.500 11.200A1.700 1.700 0 0 0 9 16h8.600a1.700 1.700 0 0 0 1.700-1.300l1.500-7.200H5.800M9 19.200a.9.900 0 1 1 0 1.800.9.900 0 0 1 0-1.800zM17.500 19.200a.9.900 0 1 1 0 1.800.9.900 0 0 1 0-1.800z',bell:'M6 9.500a6 6 0 0 1 12 0c0 5 1.500 6.300 2.300 7H3.700c.8-.7 2.300-2 2.300-7zM10 19.500a2.200 2.200 0 0 0 4 0',x:'M6 6l12 12M18 6L6 18',r:'M9 5l7 7-7 7',l:'M15 5l-7 7 7 7',d:'M5 9l7 7 7-7',plus:'M12 5v14M5 12h14',minus:'M5 12h14',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.5',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.5 4.5',ok:'M5 12.5l4.5 4.5L19 7.5',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',box:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',hist:'M4 12a8 8 0 1 0 2.600-5.900M4 4.500v4.200h4.200M12 7.800V12l3 2',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2',pad:'M7.500 6.500h9a5 5 0 0 1 4.900 4l.9 4.700a2.700 2.700 0 0 1-4.700 2.300L15.500 15h-7l-2.100 2.500a2.700 2.700 0 0 1-4.700-2.300l.9-4.700a5 5 0 0 1 4.900-4zM8.500 9v3M7 10.500h3M15 10.500h.01M17.500 10.500h.01',aim:'M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 2v5M12 17v5M2 12h5M17 12h5',swords:'M14.500 17.500L3 6V3h3l11.500 11.500M13 19l6-6M16 16l4 4M19 21l2-2M14.500 6.500L18 3h3v3l-3.500 3.500M5 14l4 4M7 17l-3 3M3 19l2 2',copy:'M10.500 8.500h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM5.500 15.500a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2',send:'M21 3l-6.700 18-4-8.300L2 8.700zM21 3L10.300 12.700',smile:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 14a4.500 4.500 0 0 0 7 0M9 9.500v.01M15 9.500v.01',calc:'M7 3h10a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 17 21H7a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 7 3zM9 7.500h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',out:'M9.500 20.500h-4a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h4M16 16.500l4.500-4.500L16 7.500M20.500 12h-11',tg:'M21 4.500L3 11.300l5.500 2.200L18 7.500 11 15l6.500 4.800zM8.500 13.500V19l2.500-4',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 16.800v.01',dots:'M5 12h.01M12 12h.01M19 12h.01',clip:'M21.400 11l-9.200 9.200a6 6 0 0 1-8.500-8.500l8.600-8.600a4 4 0 0 1 5.600 5.700l-8.600 8.600a2 2 0 0 1-2.800-2.900l8.500-8.400',wal:'M18.500 8.500V6A1.500 1.500 0 0 0 17 4.500H5.500a2 2 0 0 0 0 4H19a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500H5.500a2 2 0 0 1-2-2v-11M16.500 14h.01',ne:'M7 17L17 7M8 7h9v9',wrench:'M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.800-3.800a6 6 0 0 1-7.900 7.900l-6.900 6.900a2.100 2.100 0 0 1-3-3l6.900-6.900a6 6 0 0 1 7.900-7.900z'};
Object.assign(P,P2);
const ic=n=>GLG[n]||GLT[n]?gi(n):`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
/* точка кадра: что должно остаться видно, когда картинку режет карточка */
const FC={'cups/g-ml.webp':'56% 6%','cups/g-valorant.webp':'50% 6%','cups/g-so2.webp':'50% 12%','cups/g-lol.webp':'66% 14%','cups/g-apex.webp':'56% 8%','cups/g-codm.webp':'40% 14%','cups/g-ff.webp':'60% 26%','cups/g-ow2.webp':'50% 45%','cups/g-fortnite.webp':'72% 8%','cups/g-brawl.webp':'50% 45%','cups/g-clash.webp':'50% 45%','cups/cs-gaz.webp':'65% 18%','cups/cs-pyat.webp':'60% 42%','cups/cs-dvoe.webp':'60% 12%','cups/cs-zavod.webp':'70% 30%','cups/dota-drow.webp':'62% 12%','cups/dota-axe.webp':'62% 14%','cups/dota-legion.webp':'62% 18%','cups/cs-squad.webp':'65% 18%','events/uc3.webp':'94% 50%','events/fenrir.webp':'36% 50%','events/sqd.webp':'36% 50%','cups/duo.webp':'40% 4%','cups/dota-heroes.webp':'62% 12%','cups/dota-jug.webp':'62% 12%','cups/squad.webp':'60% 22%','cups/studio.webp':'50% 20%','cups/arctic.webp':'50% 62%','cups/drop.webp':'50% 72%','cups/winter.webp':'50% 48%','cups/snow.webp':'30% 50%','cups/cs-map.webp':'50% 45%'};
Object.assign(FC,NPOS);EVENTS.forEach(e=>{if(e.pos&&!FC[e.img])FC[e.img]=e.pos});
// обложки турниров и событий ниже экрана грузятся по мере прокрутки; уже загруженные рисуются сразу, без мигания при перерисовке
const seenPic=new Set();document.addEventListener('load',e=>{const t=e.target;if(t.tagName!=='IMG')return;seenPic.add(t.getAttribute('src'));
  const row=t.loading==='lazy'&&t.closest(ROWS);if(row)row.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')},true); // строка на экране: грузим её целиком, чтобы при листании не было пустых мест
const lazy=src=>/^(cups|events|news|clips)\//.test(src)&&!seenPic.has(IMG+src)&&(/^#\/(cups|events|news|home)?$/.test(location.hash)||!location.hash)?' loading="lazy" decoding="async"':'';
/* своя картинка из редактора хранится целиком, остальные лежат в папке сайта */
const imU=s=>/^data:/.test(s)?s:IMG+s;
/* кадр героя и слой со шлемом над рамкой показываются только вместе: разбираем их сразу и держим в памяти, иначе при возврате на главную верх шлема может отстать */
const HK={},hpic=s=>{if(!HK[s]){const i=HK[s]=new Image();i.src=imU(s);i.decode().catch(()=>0)}return pic(s).replace('<img','<img decoding="sync"')};
const pic=(src,alt='',c='')=>`<img${lazy(src)}${FC[src]?` style="object-position:${FC[src]}"`:''} src="${imU(src)}" alt="${esc(alt)}"${c?` class="${c}"`:''} draggable="false">`;
const rub=n=>{const r=Math.round(n*100)/100;return (r%1?r.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}):nf(r)).replace(/[\u00a0\u202f]/g,' ')+'\u00a0₽'};

/* ---------- состояние ---------- */
const KEY=NET?'ryve-site-1':'ryve-proto-1';
const BASE={scn:13,role:'solo',cups:true,rec:true,x:'',game:'pubg',join:{},applied:{},remind:{},notif:false,open:false,full:false,cart:{},pid:{},sent:{},orders:[],read:false,pay:'sbp',games:true,tk:[],mt:{},org:[],inv:{},svc:{},block:{},rd:{},kick:{},sub:{m30:1,m5:1,ord:1},sb:1,ci:0,gave:'',form:'',td:'',cx:{},bo:null,bon:false,snd:1,vol:60,mq:[],ac:null,lg:null,ld:null,vt:{},nr:{},ng:{pubg:1,cs2:1,dota:1},sts:{},ln:{vk:{n:'Vektor'}},nt:{tg:0,mail:0},rg:'',en:0,lx:''};
if(NET)Object.assign(BASE,{role:'guest',ln:{},cups:false,nk:''});
let S=JSON.parse(JSON.stringify(BASE));
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
/* новый визит: в сборке UC ничего не выбрано, пока человек сам не нажал. Остальная корзина остаётся */
try{delete S.uc;if(!sessionStorage.getItem('uv')){sessionStorage.setItem('uv',1);for(const k in S.cart)if(/\/uc-(id|code)\//.test(k))delete S.cart[k]}}catch(e){}
if(S.tn)MINE.n=S.tn;
emUse();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* временное состояние экрана */
const U={day:null,wk:0,pi:0,f:{},cat:{},mode:{},flt:{},sel:{},qv:{},ct:null,lv:'',lr:0,hit:0,ev:0,q:'',dir:'r',err:{},pend:null,mon:0};

/* дни считаем по Москве, как и время турниров: иначе ночью и в других поясах «сегодня» съезжает */
const now=(d=>new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes()))(new Date(Date.now()+108e5)); const mskHM=()=>new Date(Date.now()+108e5).toISOString().slice(11,16);
const dayAt=o=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+o);
const MG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const dm=o=>{const d=dayAt(o);return d.getDate()+' '+MG[d.getMonth()]};
const wd=o=>WD[(dayAt(o).getDay()+6)%7];
const dl=o=>o===0?'Сегодня':o===1?'Завтра':wd(o)+', '+dm(o);
const tz=-now.getTimezoneOffset()-180;
const mine=at=>{if(!tz)return'';const[h,m]=at.split(':').map(Number),t=((h*60+m+tz)%1440+1440)%1440;const r=h*60+m+tz;return String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+(r>=1440?' (+1 день)':r<0?' (−1 день)':'')};
const guest=()=>S.role==='guest', me=()=>NET?S.nk||'Игрок':S.role==='member'?'Osk':'Vektor';
const inTeam=()=>S.role==='member'||S.role==='captain';
const roster=()=>NET?MINE.m:(l=>S.full?l.concat([['Kite','Штурмовик','#B45309']]):l)(S.tnew?MINE.m.slice(0,1):MINE.m).filter(m=>!S.kick[m[0]]).map(m=>S.gave?[m[0],m[0]===S.gave?'Капитан':m[1]==='Капитан'?'Штурмовик':m[1],m[2]]:m);
const hRole=()=>inTeam()&&S.game!=='pubg'?'solo':S.role;
const games=()=>Object.fromEntries(myG().map(k=>[k,AG[k]]));
const cupsOf=g=>S.cups?CUPS.filter(c=>c.g===g):[];
const nextOf=g=>cupsOf(g).filter(c=>c.off>=0).sort((a,b)=>a.off-b.off||a.at.localeCompare(b.at));
/* ежедневный турнир уже начался: показываем завтрашний. У кого он в работе, тот видит сегодняшний */
function cupRoll(){for(const c of CFR.cups||CUPS){if(c.o0===undefined){if(c.wkd){const d=(c.wkd-dayAt(0).getDay()+7)%7;c.off=d<4?d+7:d}c.o0=c.off}if(c.o0===0){c.off=0;const at=cupAt(c),jo=S.jo=S.jo||{};
  /* запомнили, на какой день записан: завтра этот же турнир не покажется «сегодняшним» */
  if(S.join[c.id]){if(!jo[c.id])jo[c.id]=at>Date.now()?at:at+864e5;if(jo[c.id]<Date.now()-108e5&&!S.mt[c.id]){delete S.join[c.id];delete jo[c.id]}}else delete jo[c.id];
  if(S.join[c.id])c.off=Math.round((jo[c.id]-at)/864e5);else if(!joined(c.id)&&at<=Date.now())c.off=1;c.off=Math.max(0,c.off)}}}
/* вкладку оставили на ночь: при возврате в новый день открываем страницу заново, чтобы «сегодня» было верным */
const dayKey=()=>new Date(Date.now()+108e5).toISOString().slice(0,10),day0=dayKey();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dayKey()!==day0&&!document.querySelector('dialog[open]'))location.reload()});
/* подтверждение участия: открыто с 30-й по 15-ю минуту до старта. Кто записался в это время, уже подтвердил */
const cupSt=c=>S.mrd&&S.mrd.id===c.id&&!S.mrd.demo&&S.mrd.t>Date.now()-6e5?S.mrd.t:S.x==='check'&&c.id==='winter'?(U.xck>Date.now()+9e5?U.xck:U.xck=Date.now()+162e4):cupAt(c);
const ckEnd=c=>cupSt(c)-9e5, ckHM=ms=>new Date(ms+108e5).toISOString().slice(11,16);
const ckNow=c=>c.c<c.max&&cupSt(c)-Date.now()<=18e5?'ready':'joined';
const ckCup=()=>guest()?null:CUPS.find(c=>joined(c.id)==='check');
const ckN=()=>ckCup()?'<i class="nbd ckn" aria-label="Нужно подтвердить участие">!</i>':'';
/* записан на другой турнир с разницей меньше двух часов */
const cupClash=c=>CUPS.find(x=>x!==c&&['joined','check','ready','live'].includes(joined(x.id))&&Math.abs(cupAt(x)-cupAt(c))<72e5);
const recs=g=>S.rec?TEAMS.filter(t=>t.g===g):[];

/* ---------- корзина ---------- */
const catOf=(g,c)=>SHOP[g]&&SHOP[g].cats.find(x=>x.id===c);
const all=c=>c.items||c.modes.flatMap(m=>m[1]);
/* раунды Битвы популярности закрываются в 9:00 UTC, это 12:00 по Москве. Если игрок видит в игре другое время, он его меняет */
const BTE='12:00';
/* конец битвы (S.bt, время по Москве) минус выбранный запас: столько остаётся сопернику на ответ */
const BLS=[[300,'5 минут'],[180,'3 минуты'],[60,'1 минуту']];
const bat=()=>{const i=BLS[S.bl]?S.bl:2,e=S.bt||BTE,[h,m]=e.split(':').map(Number),q=Math.floor(((h*3600+m*60-BLS[i][0])%86400+86400)%86400/60),p=n=>String(n).padStart(2,'0');return{i,e,q,t:p(q/60|0)+':'+p(q%60),l:BLS[i][1]}};
/* сегодня это время уже прошло, значит речь о завтрашнем дне */
const batD=()=>dm((Date.now()/6e4+180)%1440>=bat().q?1:0);
const itemOf=k=>{const[a,v]=k.split('@'),[g,c,i]=a.split('/'),C=catOf(g,c);if(!C)return null;
  if(i==='battle'){const b=BATTLE[v];return b&&{g,C,k,name:'ПП к окончанию битвы',sub:b[0]+' до конца, к '+(S.bt||BTE)+' МСК, '+batD(),p:b[1],img:'shop/pp-50k.webp'}}
  const it=all(C).find(x=>x.id===i);if(!it)return null;const q=it.qv&&it.qv[v||0];
  return{g,C,k,name:it.full||it.n,sub:(it.in?it.in:it.last?'Придут в '+bat().t+' МСК, '+batD():q?q[0]:C.n)+(regNm(g,C)?', '+regNm(g,C):''),p:q?q[1]:it.p,img:it.img}};
const cart=()=>Object.keys(S.cart).filter(k=>rtOn('#/shop/'+k.split('/').slice(0,2).join('/'))).map(itemOf).filter(Boolean).map(i=>Object.assign(i,{q:S.cart[i.k]}));
const total=()=>cart().reduce((s,i)=>s+i.p*i.q,0), count=()=>cart().reduce((s,i)=>s+i.q,0);
const setQ=(k,q)=>{q=Math.max(0,Math.min(99,q));if(q)S.cart[k]=q;else delete S.cart[k]};
const qtyUI=(q,k,a='q')=>`<div class="qty"><button data-a="${a}" data-v="${k}|-1" aria-label="Меньше">${ic('minus')}</button><b class="num" aria-live="polite">${q}</b><button data-a="${a}" data-v="${k}|1" aria-label="Больше">${ic('plus')}</button></div>`;

/* ---------- каркас ---------- */
const NAV=[['home','Главная','home'],['cups','Турниры','cup'],['teams','Команды','team'],['chat','Общение','chat'],['news','Новости','news'],['shop','Магазин','shop']];
const route=()=>{const r=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);if(r[0]==='tournaments')r.splice(0,2,'cups',...(r[1]&&!/^(pubg|cs2|dota|ml|valorant)$/.test(r[1])?[r[1]]:[]));/* старый адрес, его шлёт Telegram-бот */return r.length?r:['home']};
const chN=()=>{const n=CH.un();return n?`<i class="nbd num" aria-label="Непрочитанных: ${n}">${n>99?'99+':n}</i>`:''};
const avr=()=>S.bo&&S.bo.on?'fr-'+S.bo.on:'';
/* розыгрыш относится к «Бонусам», турнир к «Турнирам», остальные события к «Новостям» */
const parOf=r=>{const e=r[0]==='events'&&r[1]&&EVENTS.find(e=>e.id===r[1]);return e&&e.gf?PAR.bonus:e&&e.ty==='cup'?'cups':PAR[r[0]]||r[0]};
const top_=r=>{const n=count(),cur=parOf(r);return`<div><a class="logo" href="#/home" aria-label="RYVE ARENA, главная">${pic('brand/logo-3.svg','RYVE ARENA')}</a>
<nav class="nav" aria-label="Разделы" data-fx>${NAV.filter(x=>secOn(x[0])).map(([k,n,i])=>`<a href="#/${k}"${k===cur?' aria-current="page"':''}>${ic(i)}<span>${n}</span>${k==='chat'?chN():k==='cups'?ckN():''}</a>`).join('')}</nav>
<div class="acts"><a class="ib" href="#/help" aria-label="Помощь${unTk()?', есть ответ':''}"${r[0]==='help'?' aria-current="page"':''}>${ic('help')}${unTk()?'<i class="dot"></i>':''}</a><a class="ib" href="#/checkout" aria-label="Корзина${n?', товаров: '+n:''}">${ic('cart')}${n?`<b class="num">${n}</b>`:''}</a>${guest()?'<button class="b go s" data-a="login">Войти</button>':`${FEAT.pass&&secOn('pass')?`<a class="ptop" href="#/pass" aria-label="RYVE Pass, уровень ${psL()}" data-tip="RYVE Pass, уровень ${psL()}"${r[0]==='pass'?' aria-current="page"':''}>${psRing()}${psOpen().length?'<i class="dot"></i>':''}</a>`:''}<button class="ib" data-a="bell" aria-label="Уведомления">${ic('bell')}${unN()?`<b class="num">${unN()}</b>`:''}</button><a class="ava ${avr()}" href="#/profile" aria-label="Профиль">${pic('brand/player.webp')}</a>`}</div></div>`};
const tabs_=r=>{const cur=parOf(r);return NAV.filter(x=>secOn(x[0])).map(([k,n,i])=>`<a href="#/${k}"${k===cur?' aria-current="page"':''}>${ic(i)}<span>${n}</span>${k==='chat'?chN():k==='cups'?ckN():''}</a>`).join('')};
/* этого требуют правила сторонних турниров PUBG MOBILE: видно, кто проводит турнир */
const foot_=()=>`<div class="fdocs">${docsL().map(d=>`<a href="${d[1]}">${d[0]}</a>`).join('')}${secOn('payouts')?'<a href="#/payouts">Выплаты призов</a>':''}<a href="#/help">Помощь</a></div><div class="fy"><span>© ${now.getFullYear()} RYVE ARENA</span><button class="lnb" data-a="lang" data-key="lnb" aria-label="Язык сайта: ${lnName()}">${ic('globe')}<span data-notr>${lnName()}</span></button>${secOn('demo')?`<span class="fyb2"><button data-a="scn">${ic('gear')}Сценарии</button><a href="#/admin">${ic('grid')}Управление</a>${secOn('control')?`<a href="#/control">${ic('eye')}Место судьи</a>`:''}</span>`:''}</div>`;
const empty=(img,h,p,b='')=>`<div class="card empty">${img?img[0]==='<'?img:pic(img):''}<h2>${h}</h2><p>${p}</p>${b?`<div class="row">${b}</div>`:''}</div>`;
const gchips=(a='game')=>g1()?'':`<div class="chips" role="group" aria-label="Игра">${Object.entries(games()).map(([k,g])=>`<button class="chip" data-a="${a}" data-v="${k}" aria-pressed="${S.game===k}">${g.n}</button>`).join('')}</div>`;

/* ---------- главная ---------- */
function promos(){if(!secOn('promo')||S.x==='nobanner'||S.x==='nogames')return[];if(S.x==='one')return PROMO.slice(0,1);const f=S.x==='p-ice'?'ice':S.x==='p-cup'?'cup':0;const l=PROMO.filter(p=>(p.id!=='cup'||S.cups&&!joined('open')||f==='cup')&&(!p.g||isMy(p.g)||p.id===f));return f&&l.some(p=>p.id===f)?[l.find(p=>p.id===f),...l.filter(p=>p.id!==f)]:l}
/* картинки баннеров: сразу только текущая, следующая после загрузки страницы, остальные перед показом */
const prBg=(i,n,m,id)=>{const s=U.prs||(U.prs=new Set);if(i===n||U.prl&&i===(n+1)%m)s.add(id);return s.has(id)};addEventListener('load',()=>setTimeout(()=>{U.prl=1;if($('.promo'))render()},1500));
function promoUI(){const l=promos();if(!l.length)return'';const n=U.pi%l.length,to=p=>p.to?`href="${p.to}"`:`href="#/home" data-a="event" data-v="${p.ev}"`;
  return`<section class="promo" data-key="promo" aria-label="Предложения">${l.map((p,i)=>`<div class="pr ${i===n?'on':''}" data-key="${p.id}" style="--c:${p.c};--c2:${p.c2}"${i===n?'':' inert'}><div class="pr-bg" style="--im:'/${p.bg}';${prBg(i,n,l.length,p.id)?`background-image:url(${IMG+p.bg});`:''}--pp:${p.pos||'100% 50%'};--pm:${p.pm||p.pos||'100% 50%'};--pb:${p.pb||'100% 50%'}"></div>${p.fg?`<i class="prf">${pic(p.fg)}</i>`:''}<a ${to(p)}><div><h2>${p.n}</h2><p>${p.d}</p></div><span class="cta">${p.cta}${ic('r')}</span></a></div>`).join('')}
  ${l.length>1?`<div class="pr-c"><button class="pr-nav" data-a="pr" data-v="-1" aria-label="Предыдущее">${ic('l')}</button><div class="dots">${l.map((p,i)=>`<button data-a="prto" data-v="${i}" aria-label="${p.n}"${i===n?' aria-current="true"':''}><i><u></u></i></button>`).join('')}</div><button class="pr-nav" data-a="pr" data-v="1" aria-label="Следующее">${ic('r')}</button></div>`:''}</section>`}
function strip(){const open=CUPS[0],w=CUPS[2],j=Object.entries(S.join).filter(([k,v])=>(v==='joined'||v==='ready')&&joined(k)!=='missed')[0];
  const s=(c,i,t,d,b,to)=>`<section class="card strip ${c}">${ic(i)}<div><b>${t}</b><span>${d}</span></div><a class="b ${c?'go':''}" href="${to}">${b}</a><a class="open" href="${to}" aria-label="${b}"></a></section>`;
  const ck=ckCup();if(ck)return[`<section class="card strip hot ckst">${ic('clock')}<div><b>Подтверди участие: ${esc(ck.n)}</b><span>Осталось ${cdUI(ckEnd(ck))}, потом место уйдёт резерву</span></div><button class="b go" data-a="confirm" data-v="${ck.id}">Подтвердить</button><a class="open" href="#/cups/${ck.id}" aria-label="Открыть турнир"></a></section>`,1];
  if(S.x==='live')return[s('live','aim','«Зимняя битва», идёт карта 2 из 4','Данные комнаты на странице матча','К матчу','#/cups/winter'),1];
  if(S.x==='result')return[s('','cup','«Большое соло»: 3-е место',`Приз ${przSplit(open)[2]}, выбери аккаунт для выдачи`,'Результат','#/result/open'),0];
  if(S.x==='pending')return[s('','team','Заявка в North Stars отправлена','Капитан ответит в чате или уведомлением','К командам','#/teams'),0];
  if(j){const c=CUPS.find(c=>c.id===j[0]);if(c)return[s('','ok',`${j[1]==='ready'?'Участие подтверждено':'Ты записан'}: ${c.n}`,`${dl(c.off)} в ${c.at} МСК`,'Открыть','#/cups/'+c.id),0]}
  return['',0]}
function hero(){if(!games()[S.game])S.game=myG()[0];const g=games()[S.game],r=hRole(),q=recs(S.game).length>0,c=S.games&&S.cups?gNext(S.game):null;let st='',b,t=roster();
  const tm=r==='member'||r==='captain'?`<a class="b tmb" href="#/teams/my"><span class="stack">${t.slice(0,3).map(m=>ini(m[0],m[2])).join('')}</span>Моя команда</a>`:'<button class="b" data-a="newteam">Создать команду</button>';
  if(!S.games){st='Добавь игру, и мы подберём турниры и команды';b=`<button class="b go" data-a="addgame">Выбрать игру</button>`}
  else if(c)b=`<a class="b go" href="#/cups/${c.id}">${c.off===0?'Играть сегодня':c.off===1?'Играть завтра':'Участвовать'}</a>`+tm;
  else if(r==='member')b=tm.replace('"b tmb"','"b go tmb"')+`<a class="b" href="#/chat/team">Чат команды</a>`;
  else if(r==='captain')b=tm.replace('"b tmb"','"b go tmb"')+(S.full?`<a class="b" href="#/chat/team">Чат команды</a>`:S.open?`<button class="b on" data-a="recruit">Набор открыт</button>`:`<button class="b" data-a="recruit">Открыть набор</button>`);
  else if(q)b=`<a class="b go" href="#/teams">Найти команду</a><button class="b" data-a="newteam">Создать команду</button>`;
  else b=`<button class="b go" data-a="newteam">Создать команду</button><button class="b" data-a="code">Ввести код</button>`;
  const fx=S.games?gFacts(S.game):'';
  return`<section class="hw many" aria-label="${g.n}">${g1()&&S.games?'':`<div class="gw"><div class="games" role="group" aria-label="Игра">${Object.entries(games()).map(([k,x])=>`<button data-a="game" data-v="${k}" aria-pressed="${k===S.game}" aria-label="${x.n}">${ic(x.ic)}<span>${x.s}</span></button>`).join('')}</div>${myG().length>3?`<button class="gm" data-a="gs" aria-label="Листать игры">${ic('r')}</button>`:''}<button class="gm gad" data-a="mgo" aria-label="Изменить мои игры" data-tip="Мои игры">${ic('plus')}</button></div>`}<div class="hero anim ${g.ch?'out':''}" data-g="${S.game}" data-key="${S.game+S.games}"${g.hc?` style="--c:${g.hc}"`:''}><div class="hero-bg"${HP[S.game]?` style="--hp:${HP[S.game][0]};--hq:${HP[S.game][1]}"`:''}>${hpic(g.bg)}</div>${g.ch?`<div class="hero-ch">${hpic(g.ch)}</div>`:""}<div class="hero-in"><h1>${g.t}</h1><div class="st">${st||GH[S.game]}</div>${fx}<div class="row">${b}</div></div></div>${fx}</section>`}
const when=c=>`${dl(c.off)}, ${c.at} МСК`;
function home(){
  if(S.x==='loading')return`<div class="sk" style="height:164px;margin-top:20px"></div><div class="duo"><div class="sk" style="height:300px"></div><div class="sk" style="height:300px"></div></div><div class="g3" style="margin-top:28px">${'<div class="sk" style="height:200px"></div>'.repeat(3)}</div>`;
  if(S.x==='error')return`<div style="margin-top:38px">${empty('','Не получилось загрузить главную','Проверь интернет и попробуй ещё раз','<button class="b go" data-a="retry">Повторить</button><a class="b" href="#/shop">В магазин</a>')}</div>`;
  const[s0,hot]=strip(),s=hot?s0:'',l=nextOf(S.game),r=hRole()==='solo'||guest()?recs(S.game):[];
  const cs=calSet(),in3=new Set(cs.on.concat(cs.rest)),l3=l.filter(c=>!in3.has(c)&&!joined(c.id)),r3=r;
  return promoUI()+(hot?s:'')+(phone.matches&&!guest()?nbUI():'')+`<div class="duo">${hero()}${calendar()}</div>`+(phone.matches&&!guest()?'':nbUI())+feed()+homeDuo()
  +(l3.length&&S.games?`<div class="sec"><h2>Ближайшие турниры</h2>${S.x==='org'&&secOn('create')?`<button class="b s" data-a="newcup">Создать турнир</button>`:`<a class="lnk" href="#/cups">Все${ic('r')}</a>`}</div><div class="g3">${l3.slice(0,3).map(cupC).join('')}</div>`:'')
  +(r3.length&&S.games?`<div class="sec"><h2>Команды ищут игроков</h2><a class="lnk" href="#/teams">Все${ic('r')}</a></div><div class="tmq">${r3.slice(0,3).map(teamQ).join('')}</div>`:'')+newsHome()}

const teamInfo=(t,mem)=>`<div style="display:flex;gap:18px;align-items:center;margin-bottom:16px">${crest(t,'l')}<div><p>${t.about}</p></div></div><dl class="kv" style="margin:0"><div><dt>Нужен</dt><b>${t.need}</b></div><div><dt>Свободно</dt><b>${pl(t.seats,'место','места','мест')} из ${t.size}</b></div><div><dt>Играют</dt><b>с ${t.at} МСК</b></div></dl>`;

/* ---------- события ---------- */
const dayOff=t=>{const[y,m,d]=t.split('-').map(Number);return Math.round((new Date(y,m-1,d)-dayAt(0))/864e5)};
const evInfo=e=>{const sun=(7-dayAt(0).getDay())%7,s=e.wk?sun-6:e.from?dayOff(e.from):e.off,f=e.wk?sun:e.to?dayOff(e.to):e.at?s:null,mh=(new Date().getUTCHours()+3)%24,day=s===f;
  return Object.assign({},e,{s,f,soon:s>0,over:f!==null&&(f<0||f===0&&e.till&&mh>=e.till),
    when:day&&e.at?`${dl(s)}, ${e.at} МСК`:f===null?'С '+dm(s):`${dm(s)} – ${dm(f)}`,
    left:s>0?(s===1?'Завтра':'Через '+pl(s,'день','дня','дней')):f===null?'Идёт':f===0?(e.at?'Сегодня в '+e.at:'Последний день'):'Ещё '+pl(f,'день','дня','дней')})};
const evAct=(e,c='')=>{const on=S.remind[e.id];return e.gf?`<a class="b ${c} ${on?'on':'go'}" href="#/events/${e.id}">${on?ic('ok')+'Ты участвуешь':'Участвовать'}</a>`:e.go?`<a class="b ${c} ${c?'':'go'}" href="${e.go[1]}">${e.go[0]}</a>`:''};
const evBell=(e,c='')=>{const on=!!S.remind[e.id];return`<button class="b ${c} ${on?'on':''}" data-a="remind" data-v="${e.id}" aria-pressed="${on}">${ic(on?'ok':'bell')}${on?'Напомним':'Напомнить'}</button>`};
/* ---------- магазин ---------- */
let arenaBox=null,arena=null,arenaWide=null,loading3d=false;
/* живая 3D-плитка UC: одна для всех номиналов; старая картинка пака остаётся только запасной */
let tile=null,tileOn=false,tileBad=false;
const soloTile=()=>!calm.matches&&!LIT.fail&&!tileBad;
function addTile(){tile=null;tileOn=false;try{tile=window.UCDrop.mount(arena,{mode:'hover',start:false,size:tileSize()})}catch(e){}if(!tile){tileBad=true;render();return}try{box=window.UCBox.mount(arena);boxN=-1}catch(e){box=null}syncTile()}
/* на сцене либо одна плитка, либо ящик: он выходит только на своём количестве */
let box=null,boxN=-1;
const boxV=()=>{if(route()[0]!=='shop'||!route()[1])return -1;const c=ctx();return!c.build?-1:U.own?ownN(c):-1};
const boxOn=()=>!!(box&&boxN>=0);
let rdyT=0,swapN=0;
function syncTile(){if(!tile)return;if(arena&&!arena.ready){clearTimeout(rdyT);rdyT=setTimeout(syncTile,120);return}const st=!!$('.stg.solo'),v=st&&box&&!box.bad?boxV():-1,on=st&&v<0;
  const sw=swapN;swapN=0;
  if(box&&(v!==boxN||sw)){if(v>=0)sw&&boxN>=0?box.swap(v):box.set(v);else if(boxN>=0)st?box.hide():box.clear();boxN=v}
  /* плитка выходит из туннеля, когда ящик уже ушёл и сцена свободна */
  if(on&&!tileOn&&box&&box.left()>0){clearTimeout(rdyT);rdyT=setTimeout(syncTile,box.left()*1000+40);return}
  if(on&&tileOn&&sw)return tile.again();if(on===tileOn)return;tileOn=on;if(on)tile.again();else if(st)tile.leave();else tile.reset()}
/* выбран другой номинал: прежняя плитка уходит в туннель, новая выходит из него. Последний номинал запоминаем */
const pickUC=(c,id)=>{if(c.it.id!==id&&!boxOn())swapN=1;U.sel[c.k+c.m]=id};
const tileSize=()=>arenaWide?470:620; /* ширина плитки в точках сцены: компьютер, телефон */
const ctx=()=>{const r=route(),g=SHOP[r[1]]?r[1]:'pubg',G=shopG(g,r[2]),C=G.cats.find(c=>c.id===r[2])||G.cats[0],k=g+'/'+C.id,m=U.mode[k]||0;
  const base=C.modes?C.modes[m][1]:C.items,fl=C.modes?C.modes[m][2]:C.flt,fi=U.flt[k+m]??0,l=fl?base.filter(fl[fi][1]):base;
  let s=U.sel[k+m];if(!l.some(i=>i.id===s))s=l[0].id;const n=l.findIndex(i=>i.id===s),it=l[n],v=it.qv?(U.qv[it.id]||0):0;
  return{g,G,C,k,m,fl,fi,l,n,it,v,build:!!C.build,key:`${k}/${it.id}${it.qv?'@'+v:''}`,price:it.qv?it.qv[v][1]:it.p}};
/* товар на сцене: крупная картинка, если есть, и точная середина предмета */
const hd=(img,alt)=>{const f=FIT[img]||[30,50,50];return`<img src="${IMG}${HD.has(img)?img.replace('shop/','shop/hd/'):img}" alt="${esc(alt)}" style="--ih:${f[0]/100};--cx:-${f[1]}%;--cm:-${f[2]}%" draggable="false">`};
const scene=(st,key,img,alt,wide)=>`<div class="sc ${st&&!LIT.on?'off':''}">${pic(`stage/${st||'base'}-pc.webp`,'','bgp pc')}${pic(`stage/${st||'base'}-ph.webp`,'','bgp mob')}${st?'<div class="live3d" data-keep></div>':''}</div>${st?'':'<i class="tint"></i>'}<i class="pool ${st&&!LIT.on?'wait':''}"></i><div class="itm in-${U.dir} ${st&&!LIT.on?'wait':''}" data-key="${key}">${hd(img,alt)}</div>`;
function shopPage(){const c=ctx(),{G,C,l,it,k}=c,q=S.cart[c.key]||0,many=G.cats.length>4;
  const found=U.q.trim()?G.cats.flatMap(x=>all(x).map(i=>({i,x}))).filter(({i,x})=>{const h=(i.n+' '+(i.full||'')+' '+(i.sub||'')+' '+x.n+' '+(x.al||'')).toLowerCase().replace(/\s/g,''),s=U.q.toLowerCase().replace(/\s/g,'');return h.includes(s)}).slice(0,8):null;
  const modes=C.modes?C.modes.map(m=>m[0]):0;
  const opt=(a,l,on,lb,w='')=>`<div class="og ${w}" role="group" aria-label="${lb}">${l.map((m,i)=>`<button data-a="${a}" data-v="${i}" aria-pressed="${i===on}">${m}</button>`).join('')}</div>`;
  /* способ или вид переключается в нижней панели, на телефоне в строке над товарами */
  const way=C.way?`<nav class="og sw" aria-label="Как получить UC">${G.cats.filter(x=>x.way).map(x=>`<a href="#/shop/${c.g}/${x.id}"${x===C?' aria-current="page"':''}>${x.way}</a>`).join('')}</nav>`:modes?opt('mode',modes,c.m,'Вид','sw'):'';
  const flt=(it.last?opt('bl',BLS.map(x=>'За '+x[1]),bat().i,'За сколько до конца битвы','sw blq'):'')+(it.qv?opt('qv',it.qv.map(x=>x[0]),c.v,'Количество в наборе','sw'):'')+(c.fl?opt('flt',c.fl.map(f=>f[0]),c.build&&U.own?-1:c.fi,'Фильтр','fx').replace(/<\/div>$/,rwNext()+'</div>').replace(/^(<div[^>]*>)/,(m,x)=>x+rwPrev()):'')
    +(C.extra&&!it.last?`<div class="og tools">${`<button data-a="bscore" aria-label="Сравнить с соперником">${ic('swords')}<span>Мой счёт</span></button><button data-a="calc" aria-label="Рассчитать очки за победу в битве">${ic('calc')}<span>Расчёт</span></button>`}</div>`:'');
  const gk=it.in?'week':C.as||C.id,steps=flt?'':`<div class="gx stp">${GUIDE[gk][2].map(x=>`<button data-a="cond" data-v="${gk}">${ic(x[0])}<span>${x[1]}</span></button>`).join('')}</div>`;
  const side=`<div class="dh ${flt||way?'':'solo'}" data-key="dh-${C.way?'uc':C.id}">${way?`<div class="dw">${way}</div>`:''}${flt?`<div class="gx">${flt}</div>`:steps}</div>`;
  const head=side+(!c.build||!calm.matches?sndUI():'')+`<button class="infb" data-a="cond" data-v="${it.in?'week|'+it.id:C.as||C.id}" aria-label="Сводка о товаре" data-tip="Как получить">${ic('info')}</button>${mineB()}<div class="dock ${way?'hasw':''}">${way?`<div class="dsw">${way}</div>`:''}`;
  const main=c.build?builder(c,head):`<section class="sx"><div class="stg ${C.stage||(Sceny.has(C.as||C.id)?'sv':'')}" id="stage" tabindex="0" role="group" aria-label="${esc(it.full||it.n)}. Листай стрелками">${Sceny.has(C.as||C.id)?'<div class="svb" data-key="svb" data-keep></div>':scene(C.stage,c.key.split('@')[0],it.img,it.full||it.n)}
  ${swHint(c)}</div>
  ${head}<div class="mid"><div class="tl">${rwPrev()}${l.map(i=>{const iq=i.qv?i.qv.reduce((s,_,x)=>s+(S.cart[`${k}/${i.id}@${x}`]||0),0):S.cart[`${k}/${i.id}`];return`<button class="ti" data-a="sel" data-v="${i.id}" aria-pressed="${i.id===it.id}"${/ ПП$/.test(i.n)?` aria-label="${i.n}, ${rub(i.p)}"`:''}><b>${i.n.replace(/ ПП$/,'')}</b><small class="num">${i.sub?i.sub+', ':''}${rub(i.p)}</small>${iq?`<u>${iq}</u>`:''}</button>`}).join('')}${rwNext()}</div></div>
  <div class="buy"><div class="nm"><b><span>${C.id==='bentley'||it.last?it.n:it.full||it.n}</span>${it.in?'':favB(c.key,'fvn')}</b><span class="cnd">${it.qv?it.qv[c.v][0]+' в наборе':it.last?'Придут в '+bat().t+' МСК':it.in?it.in+', раз в 7 дней':C.cond==='hand'?(C.id==='bentley'?it.sub.length>15?it.sub:it.sub+', передаёт оператор':'Передаёт оператор'):C.cond==='code'?'Код придёт в заказ':'На игровой ID'}${dlTag(c.key)}</span><div class="pc num">${rub(c.price)}</div></div><div class="act">${q?qtyUI(q,c.key)+`<a class="b go" href="#/checkout">В корзину</a>`:`<button class="b go" data-a="add" data-v="${c.key}"><span>Добавить</span><b class="num">${rub(c.price)}</b></button>`}</div></div></div></section>`;
  return`<div class="shead ${many?'many':''}"><a class="ib" href="#/shop" aria-label="Все игры">${ic('l')}</a><div class="gt"><h1>${G.n}</h1></div>${G.rg?regChip(c.g,G.rg):''}
  ${G.cats.length>1?`<nav class="cats" aria-label="Категории">${rwPrev()}${G.cats.filter(x=>!x.way||x===G.cats[0]).map(x=>`<a href="#/shop/${c.g}/${x.id}"${x===C||x.way&&C.way?' aria-current="page"':''}>${pic(gcI(c.g,x,1))}<span>${x.way?'UC':x.n}</span></a>`).join('')}${rwNext()}</nav>`:''}
  <div class="srch"><input class="inp" id="q" type="search" placeholder="Найти товар" value="${esc(U.q)}" aria-label="Найти товар" autocomplete="off">${ic('find')}${found?`<div class="card res">${found.length?found.map(({i,x})=>`<button data-a="found" data-v="${x.id}|${i.id}">${pic(i.img)}<span>${i.full||i.n}<br><small class="note">${x.n}</small></span><b class="num">${rub(i.p)}</b></button>`).join(''):'<p class="note" style="padding:14px">Ничего не нашли. Попробуй число или название</p>'}</div>`:''}</div></div>${main}`}
/* UC: набираешь паки прямо в плитках, UC и цена складываются, по ID и кодом вместе */
/* своё количество: из номиналов собирается самый дешёвый набор ровно на это число или на ближайшее большее */
const OWN={},ownT=C=>{if(OWN[C.id])return OWN[C.id];const M=20000,l=all(C).filter(i=>i.v%5===0).map(i=>[i.v/5,i.p,i.id]),c=new Float64Array(M+1).fill(1e12),f=new Int16Array(M+1).fill(-1);c[0]=0;for(let x=1;x<=M;x++)for(let j=0;j<l.length;j++){const y=x-l[j][0];if(y>=0&&c[y]+l[j][1]+.001<c[x]){c[x]=c[y]+l[j][1]+.001;f[x]=j}}return OWN[C.id]={l,c,f,M}};
const ownN=({C,k})=>all(C).reduce((s,i)=>s+i.v*(S.cart[k+'/'+i.id]||0),0);
const ownFit=(C,n,d=1)=>{const t=ownT(C);let x=Math.max(0,Math.min(t.M,d>0?Math.ceil(n/5):Math.floor(n/5)));while(x>0&&x<=t.M&&t.c[x]>=1e12)x+=d;return x>t.M?ownFit(C,1e5,-1):x*5};
function ownSet(n){const{C,k}=ctx(),t=ownT(C);let x=ownFit(C,n)/5;const v=x*5;all(C).forEach(i=>setQ(k+'/'+i.id,0));while(x>0){const[w,,id]=t.l[t.f[x]];setQ(k+'/'+id,(S.cart[k+'/'+id]||0)+1);x-=w}return v}
const ownParts=({C,k})=>all(C).filter(i=>S.cart[k+'/'+i.id]).sort((a,b)=>b.v-a.v).map(i=>(S.cart[k+'/'+i.id]>1?S.cart[k+'/'+i.id]+'\u00a0×\u00a0':'')+nf(i.v)).join(' + ');
/* сколько UC выйдет на сумму: берём самый большой набор, который в неё укладывается */
const ownRub=(C,r)=>{const t=ownT(C);for(let x=t.M;x>0;x--)if(t.c[x]<=r+.5)return x*5;return 0};
const ownPick=(C,v)=>rub(Math.round(ownT(C).c[v/5]));
/* помощь с выбором: набор чуть меньше, чуть больше и тот, где UC выходит дешевле. На каждом видно разницу и цену */
const ownCard=(v,on,tag,pr,al,c='')=>`<button type="button" class="ti near${on?' on':''}${c}" data-key="near${c?'x':''}${v}" data-a="owns" data-v="${v}" aria-pressed="${on}" aria-label="${al}"><b>${nf(v)} UC<em>${tag}</em></b><i class="num">${on?ic('ok'):''}${pr}</i></button>`;
const ownNear=(C,n)=>{const w=U.ownR?0:U.ownW||0,t=ownT(C),h=[],has=v=>v%5===0&&t.c[v/5]<1e12;if(w&&n&&!has(w))for(const v of new Set([ownFit(C,w,-1),ownFit(C,w)]))if(v>0)h.push(ownCard(v,v===n,v<w?'−'+nf(w-v):'+'+nf(v-w),ownPick(C,v),`${nf(v)} UC, ${v<w?'меньше':'больше'} на ${nf(Math.abs(v-w))}, ${ownPick(C,v)}`));
  const u=ownUp(C,n);if(u)h.push(ownCard(u.v,false,u.d<=0?'дешевле':'выгоднее',u.d<=0?ownPick(C,u.v):`ещё ${rub(u.d)}`,`${nf(u.v)} UC выгоднее: ${ownPick(C,u.v)}`,' up'));return h.length?h.join('')+'<s></s>':''};
/* номинал побольше, в котором каждая UC заметно дешевле */
const ownUp=(C,n)=>{if(!n||U.ownR)return null;const c=ownT(C).c,p=c[n/5];let r=null;for(const i of all(C)){if(i.v<=n||i.v>n*1.75||i.v%5)continue;const d=Math.round(c[i.v/5]-p),k=d/(i.v-n);if(c[i.v/5]/i.v<p/n*.985&&(!r||k<r.k))r={v:i.v,d,k}}return r};
const ownUI=(c,n)=>{const R=!!U.ownR,val=R?n?U.ownB||0:0:n;return`<div class="own${R?' rub':''}"><button type="button" class="own-x" data-a="ownx" aria-label="Вернуться к номиналам">${ic('l')}</button><div class="own-f"><button type="button" data-a="ownd" data-v="-1" aria-label="Меньше"${val?'':' disabled'}>${ic('minus')}</button><label><input id="ownq" inputmode="numeric" autocomplete="off" maxlength="7" value="${nf(val)}" aria-label="${R?'На какую сумму собрать UC':'Сколько UC нужно'}"></label><button type="button" class="own-u" data-a="ownr" aria-label="${R?'Считать в UC':'Считать в рублях'}"><b class="${R?'':'on'}">UC</b><b class="${R?'on':''}">₽</b></button><button type="button" data-a="ownd" data-v="1" aria-label="Больше">${ic('plus')}</button></div><div class="own-c">${rwPrev()}${ownNear(c.C,n)}${(R?[500,1000,2000,3000,5000,10000]:[60,325,660,1800,3850,8100]).map(v=>`<button type="button" class="ti" data-key="${R?'r':'u'}${v}" data-a="ownp" data-v="${v}" aria-label="${R?`Собрать на ${nf(v)} рублей`:`Добавить ${nf(v)} UC`}"><b>${R?rub(v):'+'+nf(v)}</b></button>`).join('')}${rwNext()}</div></div>`};
const ucCart=()=>cart().filter(i=>i.C.way).map(i=>Object.assign(i,{v:all(i.C).find(x=>x.id===i.k.split('/')[2]).v}));
/* своё число начинается с нуля. Если вышли, ничего не набрав, прежний выбор номиналов возвращается */
let LB=null;const ownEnd=({C,k})=>{const p=U.ownP;if(U.own&&p&&p.k===k&&!ownN({C,k}))p.l.forEach(x=>setQ(x[0],x[1]));U.own=U.ownW=0;U.ownP=null};
/* по ID и кодом: номинал сохраняется, прежнее уходит в туннель, новое выходит из него */
const wayGo=()=>{if(!LB)return;const p=LB,c=route()[0]==='shop'&&route()[1]?ctx():null;if(c&&c.k===p.k)return;ownEnd(p);LB=null;if(c&&c.build){const i=p.s&&all(c.C).find(x=>x.v===p.v);if(i){const m=c.k+c.m,fl=c.C.flt;U.sel[m]=i.id;if(fl&&!fl[U.flt[m]||0][1](i))U.flt[m]=fl.length-1}swapN=1}};
function builder({C,k,l,it,m},head){const sl=U.sel[k+m]!=null;/* человек уже сам выбрал номинал */LB={C,k,v:it.v,s:sl};const b=ucCart(),n=b.reduce((s,i)=>s+i.v*i.q,0),sum=b.reduce((s,i)=>s+i.p*i.q,0),packs=b.reduce((s,i)=>s+i.q,0),pk=uc(it.v),two=new Set(b.map(i=>i.C.id)).size>1,fx=k+'/'+it.id,own=ownN({C,k});
  return`<section class="sx bld"><div class="stg uc${soloTile()?' solo':''}" id="stage" tabindex="0" role="group" aria-label="${it.n}. Листай стрелками">${scene('uc',U.own?uc(own):pk,'shop/'+(U.own?uc(own):pk)+'.webp',U.own?nf(own)+' UC':it.n)}${U.own?'':swHint({l,n:l.indexOf(it),box:boxV()>=0})}</div>
  ${head}<div class="mid">${U.own?ownUI({C,k},own):`<div class="tl">${rwPrev()}<button type="button" class="ti bi ownc" data-key="ownc" data-a="own" aria-label="Набрать своё количество UC"><b>Своё число</b><i><em></em>вписать</i></button>${l.map(i=>{const x=k+'/'+i.id,q=S.cart[x]||0,h=sl&&i===it?' foc':'';return q?`<div class="ti bi on${h}"><b>${i.n}</b>${qtyUI(q,x,'uq')}</div>`:`<button class="ti bi${h}" data-a="uq" data-v="${x}|1" aria-label="Добавить ${i.n}, ${rub(i.p)}"><b>${i.n}</b><i class="num">${rub(i.p)}</i></button>`}).join('')}${rwNext()}</div>`}</div>
  <div class="buy"><div class="nm"><b><span>${n?nf(n)+' UC':U.own?'Своё количество':sl?it.n:'Сколько UC?'}</span>${n?favB(b.map(i=>i.k).join(),'fvn'):sl&&!U.own?favB(fx,'fvn'):''}</b><span class="cnd">${U.own&&!two&&packs!==1?own?ownParts({C,k}):U.ownR?'Впиши сумму в рублях':'Впиши, сколько UC нужно':two?'По ID и кодом':!n&&!sl?'Выбери номинал':(n?b[0].C:C).noid?'Код в заказе':'На игровой ID'}${two||U.own?'':n?(x=>x?`<i class="dlt">выгода ${x}%</i>`:'')(dlPct(sum,n,b[0].C)):sl?dlTag(fx):''}</span><div class="pc num">${n?U.own&&U.ownW&&n>U.ownW&&!U.ownR?`+${n-U.ownW} сверху`:pl(packs,'пак','пака','паков'):''}</div></div><div class="act">${n?`<button class="ib" data-key="clr" data-a="uclr" aria-label="Убрать все UC">${ic('trash')}</button><a class="b go get" data-key="get" href="#/checkout"><span>Получить ${nf(n)} UC</span><b class="num">за ${rub(sum)}</b></a>`:U.own?`<button class="b go" data-key="own" data-a="ownp" data-v="${U.ownR?1000:60}"><span>${U.ownR?'Собрать на 1 000 ₽':'Начать с 60 UC'}</span></button>`:!sl?`<button class="b go idle" data-key="new" disabled><span>Получить UC</span></button>`:`<button class="b go" data-key="add" data-a="uq" data-v="${fx}|1"><span>Добавить</span><b class="num">${rub(it.p)}</b></button>`}</div></div></div></section>`}
/* первый заход: сцена в темноте, загорается подиум, и только с ударом луча (3,25 с) появляется товар */
const LIT={on:calm.matches,t0:0}; /* ангар включается заново при каждой загрузке сайта, между страницами продолжает работать */
const soundSet=()=>arena&&arena.sound&&arena.sound(!!S.snd);
function lightUp(){if(LIT.on||LIT.iv||!$('.live3d'))return;LIT.t0=Date.now();LIT.iv=setInterval(()=>{if(!$('.live3d')){clearInterval(LIT.iv);LIT.iv=0;return}
  if(arena?arena.age>=3.3||!arena.ready&&Date.now()-LIT.t0>7e3||Date.now()-LIT.t0>14e3:LIT.fail||Date.now()-LIT.t0>8e3){clearInterval(LIT.iv);LIT.iv=0;LIT.on=true;U.dir='up';render()}},80)}
/* файлы ангара идут все сразу, а не по очереди. Свет включаем, как только готов сам ангар, плитки и ящик подключаются следом */
function load3d(){if(load3d.p)return load3d.p;
  const VQ='?'+((document.querySelector('script[src*="js/site.js"],script[src*="js/app.js"]')||{src:''}).src.split('?')[1]||'');/* версия сайта, чтобы не смешались старые и новые файлы сцены */
  const add=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.async=false;/* качаются вместе, выполняются по порядку */e.src=s+(/assets\.js$/.test(s)?'':VQ);e.onload=ok;e.onerror=no;document.head.append(e)});
  const st=IMG+'stage/',base=Promise.all([add(st+'arena-assets.js'),add(st+'arena.js')]),rest=['plitka.js','uc-sloj.js','box-sim.js','box.js'].map(f=>add(st+f));
  load3d.rest=Promise.allSettled(rest);return load3d.p=base.catch(e=>{load3d.p=null;throw e})}
/* ангар весит больше всего сайта, поэтому заранее грузим его только в магазине или когда человек туда идёт */
const pre3d=()=>{if(load3d.p||!location.hash.startsWith('#/shop'))return;const n=navigator.connection||{};if(calm.matches||n.saveData||/2g/.test(n.effectiveType||''))return;const f=()=>load3d().catch(()=>0);window.requestIdleCallback?requestIdleCallback(f,{timeout:3000}):f()};
addEventListener('load',()=>setTimeout(pre3d,900));addEventListener('hashchange',()=>setTimeout(pre3d,400));
/* живая арена: один экземпляр на всё время, между перерисовками не создаётся заново */
function mountArena(){const slot=$('.live3d');if(!slot){syncTile();arena&&arena.pause&&arena.pause();return}
  if(calm.matches)return;const wide=!matchMedia('(max-width:600px)').matches;
  if(arena&&arenaWide!==wide){tile&&tile.destroy();tile=null;box&&box.destroy();box=null;boxN=-1;arena.destroy();arena=null;arenaBox=null}
  if(arenaBox){if(arenaBox.parentNode!==slot)slot.append(arenaBox);arena&&arena.play&&arena.play();syncTile();return}
  if(loading3d)return;loading3d=true;
  load3d().then(()=>{loading3d=false;const sl=$('.live3d');if(!sl)return;
    const hid=!LIT.on&&document.documentElement.classList.contains('intro-on');/* под заставкой свет не включаем, ждём, пока сцену увидят */const box=document.createElement('div');box.style.cssText='position:absolute;inset:0';sl.append(box);arenaWide=wide;arena=window.Arena.mount(box,{assets:window.ARENA_ASSETS,sound:!!S.snd,intro:!LIT.on,wait:hid});if(arena&&hid){const a=arena;addEventListener('ryve-shown',()=>{if(arena===a)a.restart()},{once:true})}if(arena){arenaBox=box;volSet();const a=arena;load3d.rest.then(()=>{if(arena===a)addTile()})}else{box.remove();LIT.fail=1;render()}}).catch(()=>{loading3d=false;LIT.fail=1})}

/* ---------- корзина, заказ, профиль ---------- */
const needs=()=>[...new Set(cart().filter(i=>!i.C.noid).map(i=>i.g))];
const OST=['Ждёт оплаты','Оплачен','Выдаётся','Выполнен'];
function orderPage(id){const o=S.orders.find(o=>o.id===id);if(!o)return empty('brand/cart-empty.webp','Заказ не найден','','<a class="b go" href="#/shop">В магазин</a>');
  const t=o.x&&o.st?'Деньги возвращены. Срок зачисления зависит от банка.':o.x?'Причина: '+o.x+'. Деньги не списывались.':['Заказ создан, но ещё не оплачен. Товар придёт только после оплаты.','Оплата получена, готовим выдачу.','Товар отправлен на указанный ID.','Готово. Проверь зачисление в игре.'][o.st];
  return`<div class="ph"><a class="ib box" href="#/profile/orders" aria-label="К заказам">${ic('l')}</a><h1>Заказ ${o.id}</h1></div><div class="two" style="margin-top:0"><div><section class="card pane">${o.items.map(i=>`<div class="ord">${pic(i.img)}<div><b>${i.name}</b><span>${i.sub}</span></div><span>${i.q} шт.</span><b class="sm num">${rub(i.p*i.q)}</b></div>`).join('')}${o.pr?`<p class="bcb"><span>${/ /.test(o.pr[0])?o.pr[0]:'Промокод '+o.pr[0]}</span><b class="num">−${rub(o.pr[1])}</b></p>`:''}${o.bon?`<p class="bcb"><span>Списано бонусами</span><b class="num">${bon(o.bon)}</b></p>`:''}<div class="sum" style="margin-bottom:0"><span>Итого</span><b class="num">${rub(o.sum-(o.bon||0))}</b></div>${o.cb?`<p class="bcb">${ic('gift')}<span>Вернули ${bonW(o.cb)}</span></p>`:''}${o.to?`<p class="bcb"><span>Получатель</span><b class="num">${o.ton?esc(o.ton)+', ':''}ID ${esc(o.to)}</b></p>`:''}</section>${actUI(o)}${limOrd(o)}</div>
  <aside class="card pane">${o.x||o.st?'':`<ol class="steps eq">${['Оплата','Получена','Выдача','Готово'].map((s,i)=>`<li class="${i<o.st||o.st===3?'d':i===o.st?'c':''}">${s}</li>`).join('')}</ol>`}<h2 class="${o.st===0&&!o.x?'wrn':''}">${o.x?'Отменён':actEr(o)?'Выдача ждёт':o.st?OST[o.st]:payEr(o)?payEr(o)[0]:'Заказ не оплачен'}</h2><p class="note" style="margin-bottom:16px">${payEr(o)?payEr(o)[1]:!o.x&&!o.st&&o.tm?`Счёт действует до ${ohm(payEnd(o))}. Товар придёт только после оплаты.`:actEr(o)?actEr(o)[0]+'. Товар и деньги в сохранности.':o.st>2&&oKind(o)==='code'?'Код в заказе. Он хранится здесь всегда.':t}</p>${o.x?`<button class="b go w" data-a="again" data-v="${o.id}">Повторить заказ</button>`:payEr(o)?payBtn(o):o.srv&&o.st&&o.st<3?`<p class="note">${o.tm.due>Date.now()?'Придёт '+dm(dayOff(new Date(o.tm.due+108e5).toISOString().slice(0,10)))+' в '+new Date(o.tm.due+108e5).toISOString().slice(11,16)+' МСК. Страницу можно закрыть.':'Страница обновится сама.'}</p>`:o.st<3?`<button class="b go w" data-a="onext" data-v="${o.id}">${o.srv?'Оплатить '+rub(o.sum):o.st?'Следующий статус':'Оплатить (пример)'}</button>`:repOk(o)?`<button class="b go w" data-a="rep" data-v="${o.id}">Повторить за ${rub(repInf(o).sum)}</button>`:`<a class="b go w" href="#/shop">В магазин</a>`}<div class="alinks"><a class="lnk" href="#/help/new/${o.id}">${ic('help')}Вопрос по заказу</a>${svTg(o)}${!o.st&&!o.x?`<button class="lnk" data-a="ocancel" data-v="${o.id}">${ic('x')}Отменить заказ</button>`:''}</div></aside></div>`}

/* ---------- документы ---------- */
const docPage=k=>{const d=LEGAL[k];if(!d)return PAGES.nf404();return`<div class="dseg" role="group" aria-label="Документы">${docsL().map(x=>`<a class="chip" href="${x[1]}" title="${x[0]}"${x[1]==='#/doc/'+k?' aria-current="page"':''}>${DOCN[x[1].split('/')[2]]}</a>`).join('')}</div>${lnNote('Документ действует на русском языке')}<article class="card doc"><h1>${d[0]}</h1>${d[1].map(([t,s])=>t==='h'?`<h2>${s}</h2>`:`<p>${s}</p>`).join('')}</article>`};

/* ---------- отрисовка ---------- */
function kids(a,b){const A=[...a.childNodes],B=[...b.childNodes];B.forEach((y,i)=>{const x=A[i];if(!x)return a.append(y);if(x.nodeName!==y.nodeName||(x.dataset&&x.dataset.key)!==(y.dataset&&y.dataset.key))return x.replaceWith(y);if(x.nodeType!==1){if(x.data!==y.data)x.data=y.data;return}
  const was=x.getAttribute('value');for(const t of[...x.attributes])if(!y.hasAttribute(t.name)&&!('fx'in x.dataset&&(t.name==='style'||t.name==='data-fx'))&&!(t.name==='open'&&x.nodeName==='DETAILS'&&!x.classList.contains('dd')))x.removeAttribute(t.name);for(const t of y.attributes)if(x.getAttribute(t.name)!==t.value&&!(t.name==='class'&&'fx'in x.dataset))x.setAttribute(t.name,t.value);
  if(x.nodeName==='INPUT'){if(x.type==='radio'||x.type==='checkbox')x.checked=y.hasAttribute('checked');else if(was!==y.getAttribute('value')&&document.activeElement!==x)x.value=y.getAttribute('value')||'';return}
  if(!('keep'in x.dataset))kids(x,y)});A.slice(B.length).forEach(n=>n.remove())}
const paint=(el,h)=>{const t=document.createElement('template');t.innerHTML=h;Lang.fix(t.content);kids(el,t.content)};
const PAGES={home,create:()=>createPage(),payouts:()=>payPage(),i:r=>secOn('friends')?frPage(r[1]):home(),cups:r=>r[1]?cupPage(r[1]):cupsPage(),teams:r=>r[1]==='my'?myTeam(r[2]):r[1]?teamPage(r[1]):teamsPage(),clans:r=>clansPage(r),g:r=>grPage(r[1]),match:r=>matchPage(r[1]),result:r=>resPage(r[1]),league:r=>leaguePage(r[1]),ladder:r=>ladderPage(r[1]),org:r=>orgPage(r[1]),join:r=>joinPage(r[1]),calendar:calPage,services:servPage,help:helpPage,admin:r=>adminRoute(r),orgs:r=>orgsPage(r),o:r=>orgPub(r[1],r[2]),invite:r=>invPage(r[1]),chat:r=>CH.page(r[1]),events:r=>r[1]?eventPage(r[1]):newsPage(),news:r=>r[1]==='live'?newsLive():r[1]?newsOne(r[1]):newsPage(),bonus:bonusPage,fair:fairPage,control:controlPage,shop:r=>regAsk(r)?regPage(r[1]):r[1]?shopPage():shopRoot(),checkout,order:r=>orderPage(r[1]),profile,links:linksPage,player:playerPage,pass:r=>FEAT.pass?passPage():PAGES.nf404(),live:livePage,clips:clipsPage,widget:widgetPage,doc:r=>docPage(r[1]),
 nf404:()=>`<div style="margin-top:26px">${empty('brand/store-search-empty.webp','Такой страницы нет','Ссылка устарела или в адресе опечатка','<a class="b go" href="#/home">На главную</a><a class="b" href="#/help">Помощь</a>')}</div>`};
const PAR={g:'chat',create:'cups',result:'cups',payouts:'cups',i:'home',clans:'teams',orgs:'cups',o:'cups',invite:'home',admin:'home',checkout:'shop',order:'shop',services:'shop',match:'cups',league:'cups',ladder:'cups',org:'cups',calendar:'cups',events:'news',join:'teams',bonus:'shop',fair:'cups',control:'cups',player:'teams',pass:'profile',live:'cups',clips:'cups',widget:'cups'};
const TITLE={g:'Приглашение в группу',create:'Новый турнир',result:'Итог турнира',payouts:'Выплаты',i:'Приглашение',clans:'Кланы',admin:'Управление',orgs:'Организаторы',o:'Организатор',invite:'Приглашение',home:'Главная',cups:'Турниры',teams:'Команды',chat:'Общение',events:'Новости',news:'Новости',shop:'Магазин',checkout:'Корзина',order:'Заказ',profile:'Профиль',links:'Привязки',match:'Матч',league:'Дуэли',ladder:'Дуэли',org:'Пульт организатора',join:'Приглашение',calendar:'Календарь',services:'Игровые услуги',help:'Помощь',nf404:'Страница не найдена',bonus:'Бонусы',fair:'Честная игра',control:'Место судьи',player:'Игрок',pass:'RYVE Pass',live:'Прямой эфир',clips:'Клипы',widget:'Виджет'};
const ttl=r=>{const c=r[1]&&r[0]!=='o'&&CUPS.find(c=>c.id===r[1]);return r[0]==='o'&&ORGS[r[1]]?ORGS[r[1]].n:r[0]==='doc'?(LEGAL[r[1]]||['Документы'])[0]:c?c.n:r[0]==='league'&&LG.some(l=>l.id===r[1])?LG.find(l=>l.id===r[1]).n:r[0]==='ladder'&&LD.some(l=>l.id===r[1])?LD.find(l=>l.id===r[1]).n:r[0]==='events'&&EVENTS.some(e=>e.id===r[1])?EVENTS.find(e=>e.id===r[1]).n:r[0]==='news'&&r[1]?(r[1]==='live'?'Трансляции':nwT(NEWS.find(n=>n.id===r[1])||{n:'Новость'}).n):r[0]==='teams'&&r[1]?(r[1]==='my'?'Моя команда':(TEAMS.find(t=>t.id===r[1])||{n:'Команда'}).n):r[0]==='player'&&r[1]?decodeURIComponent(r[1]):r[0]==='live'&&LV.some(x=>x.id===r[1])?LV.find(x=>x.id===r[1]).n:r[0]==='clips'&&r[1]?(clGet(r[1])||{t:'Клип'}).t:r[0]==='shop'&&SHOP[r[1]]?SHOP[r[1]].n:TITLE[r[0]]};
let pageKey='';
const pkey=r=>r[0]==='bonus'?'bonus':r[0]==='events'&&!r[1]?'news':regAsk(r)?'shop/'+r[1]+'/region':r[0]==='shop'&&r[1]?'shop/'+r[1]:r[0]==='help'&&(!r[1]||HELP.some(h=>h[0]===r[1]))?'help':r.join('/');
function render(){cupRoll();const r=route();if(r[0]==='league'&&!r[1]&&!secOn('league')&&secOn('ladder'))r[0]='ladder';if(!PAGES[r[0]])r[0]='nf404';const off=!rtOn('#/'+r.join('/'));const sk=!off&&r[0]==='shop'&&r[1]&&!regAsk(r),bar=sk;document.body.classList.toggle('shop',!!bar);Amb.set(sk&&S.snd&&!ctx().build?ctx().C.as||ctx().C.id:'');if(sk){const c=ctx(),f=FIT[c.it.img];document.body.style.setProperty('--ac',c.build||!f?'#FFB648':f[3])}document.body.classList.toggle('inchat',r[0]==='chat');
  const k=pkey(r);if(k!==pageKey){$('#main').replaceChildren();pageKey=k}
  paint($('#scb'),scBar());paint($('#top'),top_(r));paint($('#tabs'),tabs_(r));paint($('#foot'),foot_());paint($('#main'),off?cfOff():PAGES[r[0]](r));cfHide();supUI(r);document.title=ttl(r)+' | RYVE ARENA';mineUp();
  const th=$('.tl .foc,.tl [aria-pressed=true]');if(th){const c=ctx(),rk=c.k+c.m+'|'+c.fi;toMid(th,rk+'/'+c.it.id,rk===midR);midR=rk}else midR='';
  for(const ca of[$('.cats [aria-current]'),$('.fx [aria-pressed=true]')])if(ca){const b=ca.parentNode,x=ca.getBoundingClientRect(),y=b.getBoundingClientRect();if(x.left<y.left||x.right>y.right-20)b.scrollLeft+=x.left-y.left-(y.width-x.width)/2}
  navDrop();rowsFx();window.NavFx&&NavFx();
  mountArena();lightUp();Sceny.sync(sk?ctx():null);gmRow();const m=$('#msgs');if(m&&!m.closest('.cx'))m.scrollTop=m.scrollHeight;CH.after();lgAfter();ldAfter();plAfter();momAfter();mrUI();ptStrip();save()}
/* откуда пришли: стрелка «назад» возвращает туда же, а не всегда в один раздел */
function came(r){const h=location.hash||'#/home',w=U.last||'',[,p,s]=w.split('/');U.last=h;if(!w||h===w)return;
  if(r[0]==='calendar'&&['home','cups','events','news'].includes(p)&&(!s||s==='live'))U.cFrom=w;if(r[0]==='events'&&r[1]&&!(p==='events'&&s))U.eFrom=w;if(r[0]==='news'&&r[1]&&r[1]!=='live'){(S.nr=S.nr||{})[r[1]]=1;if(!(p==='news'&&s&&s!=='live'))U.nFrom=w}if(r[0]==='control'&&p!=='control')U.jB=w;if(r[0]==='bonus'&&['home','shop','profile','checkout'].includes(p))U.bFrom=w;if(r[0]==='player'&&p!=='player')U.pBack=w;if(r[0]==='teams'&&r[1]&&r[1]!=='my'&&!(p==='teams'&&s&&s!=='my')&&p!=='match'&&p!=='player')U.tBack=w;if(r[0]==='clips'&&r[1]&&!(p==='clips'&&s))U.clB=w;if(r[0]!=='player'&&r[0]!=='profile'||r[0]!==p)U.pg='';if(r[0]==='fair'&&p!=='fair'&&p!=='control')U.fFrom=w}
/* куда сдвигается страница при переходе: по порядку разделов в меню */
const place=h=>{const p=(h||'home').split('/')[0],i=NAV.findIndex(n=>n[0]===(PAR[p]||p));return i<0?9:i};
function onRoute(){/* старый адрес событий открывает новости с этим отбором */if(/^#\/events\/?$/.test(location.hash)){fl('news').t='ev';history.replaceState(history.state,'','#/news')}wayGo();const r=route(),k=pkey(r),fresh=k!==pageKey;document.documentElement.dataset.dir=pageKey&&place(k)<place(pageKey)?'b':'f';U.snp=0;came(r);track('page');U.err={};if(fresh)U.q='';closeSheet();
  const go=()=>{render();if(fresh)scrollTo(0,0);const c=$('.cat[aria-pressed=true]');if(c&&c.parentNode.scrollWidth>c.parentNode.clientWidth)c.parentNode.scrollTo({left:c.offsetLeft-c.parentNode.clientWidth/2+c.clientWidth/2,behavior:fresh?'auto':'smooth'})};
  if(fresh&&pageKey&&document.startViewTransition&&!calm.matches&&!document.hidden){let ran=0;const run=()=>{if(!ran){ran=1;go()}},t=document.startViewTransition(run);t.ready.catch(()=>{});t.finished.catch(()=>{});
    /* браузер не начал анимацию: открываем страницу без неё */
    setTimeout(()=>{if(!ran){run();t.skipTransition()}},350)}else go()}

/* ---------- окна ---------- */
const sheet=$('#sheet');
function open_(h,body,wide){sheet.className='sheet'+(wide?' wide':'');sheet.innerHTML=`<div class="sh-h"><h2>${h}</h2><button class="ib" data-a="close" aria-label="Закрыть">${ic('x')}</button></div><div class="sh-b">${body}</div>`;sheet.setAttribute('aria-label',h.replace(/<[^>]+>/g,''));if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const closeSheet=()=>sheet.open&&sheet.close();
const need=(f,why)=>{if(!guest())return f();U.pend=f;U.why=why||'Войди, и мы вернём тебя к этому действию';A.login()};
const bsFix=()=>{const b=S.bs,l=catOf('pubg','pp').modes[0][1];return b?l.find(i=>b[0]+i.v*1e3>b[1]):null};
const calcPts=(t,v)=>{let r=0;for(const[a,p]of PTS[t])if(v>=a)r=p;return r};
const calcOut=()=>{const f=$('#calc');if(!f)return;const t=f.t.value,n=x=>+x.replace(/\D/g,'')||0,a=n(f.a.value),b=n(f.b.value),A_=calcPts(t,a),B=calcPts(t,b),w=a===b?0:a>b?1:2;$('#cres').innerHTML=[['Ты',A_+(w===1?B/2:0),w===1],['Соперник',B+(w===2?A_/2:0),w===2]].map(([x,p,z])=>`<div><dt>${x}${z?', победа':w?'':', ничья'}</dt><b style="font-size:28px">${p}</b></div>`).join('')};

/* ---------- действия ---------- */
const A={ordall(){U.ordAll=!U.ordAll;render()},
 close:closeSheet,
 logout(){S.role='guest';S.nb=Object.assign(S.nb||{},{old:1});render();toast('Ты вышел из профиля')},
 game(v){if(S.game===v)return;S.game=v;U.day=null;render()},
 gs(){const g=$('.games'),end=g.scrollLeft+g.clientWidth>=g.scrollWidth-4;g.scrollTo({left:end?0:g.scrollLeft+g.clientWidth,behavior:calm.matches?'auto':'smooth'})},
 pr(v){U.pi=(U.pi+ +v+promos().length)%promos().length;render()}, prto(v){U.pi=+v;render()},
 hwk(v){U.hw=Math.max(0,(U.hw||0)+ +v);U.day=null;render()}, day(v){U.day=+v;const m=(dayAt(0).getDay()+6)%7;U.wk=Math.floor((+v+m)/7);render()},
 notif(){need(()=>{S.notif=!S.notif;S.sub.reg=S.notif;render();toast(S.notif?'Сообщим о новых турнирах':'Уведомления выключены')})},
 retry(){S.x='';render()}, addgame(){S.games=true;S.x='';render();toast('Игра добавлена')},
 join(v){need(()=>{const c=CUPS.find(c=>c.id===v);if(!ownCup(c)){render();return toast('Турнир только для своих',{ic:'lock'})}if(!sdFit(c)){render();return toast(sdWhy(c),{ic:'info'})}if(cupAt(c)<=Date.now()){render();return toast('Запись закрыта, турнир уже начался',{ic:'clock'})}if(perTeam(c.f)===1&&!nbHas(c.g)&&!nbId(c.g).steam)return askId(c.g,()=>A.join(v));S.join[v]=ckNow(c);closeSheet();render();toast(c.c>=c.max?'Ты в резерве. Освободится место, напишем':'Ты записан на турнир')})},
 confirm(v){S.join[v]='ready';if(S.x==='check')S.x='';render();toast('Участие подтверждено')},
 rules(){open_('Правила турнира',`<ul class="list">${['Подтверди участие в последние 30 минут, но не позже 15 минут до старта','Комната открывается за 15 минут до матча','Один игрок, один аккаунт','Читы и помощь соперникам ведут к снятию с турнира','Спорные моменты решает судья в чате турнира'].map(x=>`<li>${ic('ok')}<span class="g">${x}</span></li>`).join('')}</ul><a class="b w" style="margin-top:16px" href="#/fair">Как следим за честной игрой</a>`)},

 unapply(v){delete S.applied[v];closeSheet();render();toast('Заявка отозвана')},
 newteam(){need(()=>(emOpen(0),open_('Новая команда',`<form data-f="team"><label class="f">Название<input class="inp" name="n" required minlength="2" maxlength="20" placeholder="Например, RYVE Wolves"></label>${emUI()}<button class="b go w">Создать</button></form>`,1)))},
 code(){need(()=>open_('Войти по коду',`<form data-f="code"><label class="f">Код от капитана<input class="inp" name="c" required placeholder="WOLF-26" autocapitalize="characters" autocomplete="off"></label><button class="b go w">Войти в команду</button></form>`))},
 recruit(){S.open=!S.open;if(S.x==='open')S.x='';render();toast(S.open?'Команда появилась в поиске':'Набор закрыт')},
 quit(){open_(S.role==='captain'?'Распустить команду?':'Выйти из команды?',`<p class="note">${S.role==='captain'?'Состав и код приглашения исчезнут.':'Вернуться можно по коду от капитана.'}</p><div class="row"><button class="b" data-a="close">Остаться</button><button class="b bad" data-a="quit2">${S.role==='captain'?'Распустить':'Выйти'}</button></div>`)},
 quit2(){S.role='solo';S.tnew=0;S.tb=null;S.tbh=[];S.open=false;S.full=false;S.gave='';S.kick={};closeSheet();location.hash='#/teams';render()},
 copy(v){const ok=()=>toast('Скопировано');navigator.clipboard?navigator.clipboard.writeText(v).then(ok,()=>toast(v)):toast(v)},
 event(v){location.hash='#/events/'+v},
 story(v){stOpen(v)},nwall(){S.nr=S.nr||{};NEWS.forEach(n=>S.nr[n.id]=1);render();toast('Все новости прочитаны')},nwreset(){U.f.news={t:'',q:'',g:''};const i=$('[data-fq=news]');if(i)i.value='';render()},nwsub(v){S.ng=S.ng||{};S.ng[v]=!S.ng[v];render();toast(S.ng[v]?'Подписка на '+ESP[v].n+' включена':'Подписка на '+ESP[v].n+' выключена')},
 remind(v){need(()=>{S.remind[v]=!S.remind[v];render();toast(S.remind[v]?'Напомним за 30 минут':'Напоминание убрано')})},
 st(v){const c=ctx();Amb.tap();U.dir=v>0?'r':'l';U.sel[c.k+c.m]=c.l[Math.max(0,Math.min(c.l.length-1,c.n+ +v))].id;render()},
 flp(v){flip(+v)},
 own(){const{C,k}=ctx();U.own=1;U.ownW=U.ownB=0;U.ownP={k,l:all(C).map(i=>[k+'/'+i.id,S.cart[k+'/'+i.id]||0]).filter(x=>x[1])};U.ownP.l.forEach(x=>setQ(x[0],0));Amb.tap();render();if(matchMedia('(hover:hover) and (pointer:fine)').matches){const q=$('#ownq');if(q){q.focus({preventScroll:true});q.select()}}},
 ownp(v){Amb.tap(1);if(U.ownR)ownBud(+v);else{U.ownW=0;ownSet(ownN(ctx())+ +v)}render()},
 ownd(v){const c=ctx(),n=ownN(c);Amb.tap();if(U.ownR)ownBud((U.ownB||0)+v*100);else{U.ownW=0;if(v>0)ownSet(n+60);else ownSet(ownFit(c.C,Math.max(0,n-60),-1))}render()},
 ownx(){ownEnd(ctx());Amb.tap();render()},
 owns(v){Amb.tap();ownSet(+v);render()},
 ownr(){Amb.tap();const c=ctx(),n=ownN(c);U.ownR=!U.ownR;U.ownW=0;U.ownB=U.ownR&&n?Math.round(ownT(c.C).c[n/5]):0;render()},
 /* следующий номинал UC: выбор только показывает его, в корзину он попадает по плюсу */
 uf(v){const c=ctx();Amb.tap();pickUC(c,c.l[Math.max(0,Math.min(c.l.length-1,c.n+ +v))].id);render()},
 sel(v){Amb.tap();const c=ctx(),i=c.l.findIndex(x=>x.id===v);U.dir=i>=c.n?'r':'l';U.sel[c.k+c.m]=v;render();const s=$('#stage'),y=s.getBoundingClientRect();if(y.top<0||y.top>innerHeight*.5)scrollTo({top:scrollY+y.top-80,behavior:calm.matches?'auto':'smooth'})},
 qv(v){U.qv[ctx().it.id]=+v;render()}, flt(v){const c=ctx();if(c.build)ownEnd(c);U.flt[c.k+c.m]=+v;render()}, mode(v){U.mode[ctx().k]=+v;render()},
 add(v){Amb.tap(1);setQ(v,1);render();toast('Добавлено в корзину')},
 q(v){const[k,d]=v.split('|');setQ(k,(S.cart[k]||0)+ +d);render()},
 uq(v,b){const[k,d]=v.split('|'),c=ctx(),w=b&&b.closest('.act')?'.act':'.tl';const id=k.split('/')[2];setQ(k,(S.cart[k]||0)+ +d);pickUC(c,id);render();if(document.activeElement===document.body){const e=$(`${w} [data-v="${v}"]`)||$(`${w} [data-v="${k}|1"]`);e&&e.focus({preventScroll:true})}},
 uclr(){const o=ucCart().map(i=>[i.k,i.q]),sl={...U.sel};for(const k in U.sel)if(/\/uc-(id|code)\d*$/.test(k))delete U.sel[k];o.forEach(i=>setQ(i[0],0));U.ownW=0;U.ownP=null;render();toast('Выбор очищен',{act:['Вернуть',()=>{U.sel=sl;o.forEach(i=>setQ(i[0],i[1]));render()}]})},
 found(v){if(LB)ownEnd(LB);LB=null;const p=v.split('|'),r=route();if(p.length>2)r[1]=p.shift();const[c,i]=p;const C=catOf(r[1],c);const m=C.modes?C.modes.findIndex(x=>x[1].some(y=>y.id===i)):0;U.q='';U.mode[r[1]+'/'+c]=m;const fl=C.modes?C.modes[m][2]:C.flt;if(fl){const y=(C.modes?C.modes[m][1]:C.items).find(y=>y.id===i),F=r[1]+'/'+c+m;if(!y||!fl[U.flt[F]||0][1](y))U.flt[F]=Math.max(0,fl.findIndex(f=>y&&f[1](y)))}U.sel[r[1]+'/'+c+m]=i;document.activeElement.blur();$('#q').value='';const h=`#/shop/${r[1]}/${c}`;if(location.hash===h)render();else location.hash=h},
 cond(v){const[a,w]=v.split('|'),g=GUIDE[a],i=w&&itemOf('pubg/sets/'+w);open_(i?i.name:g[0],`<p class="gl">${g[1]}</p>${i?`<ul class="wls">${all(i.C).find(x=>x.id===w).wl.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<ol class="gd">${g[2].map(x=>`<li>${ic(x[0])}<div><b>${x[2]}</b><p>${x[3]}</p></div></li>`).join('')}</ol><p class="gn">${g[3]}</p><button class="b go w" data-a="close">Понятно</button>`,1)},
 bl(v){Amb.tap();S.bl=+v;render()},
 btime(){open_('Когда заканчивается битва',`<form data-f="battle"><label class="f">Время в игре, по Москве<input class="inp" type="time" name="t" required value="${S.bt||BTE}"></label><p class="note" style="margin:-4px 0 16px">Доставим незадолго до конца, чтобы соперник не успел ответить.</p><button class="b go w">Готово</button></form>`)},
 /* наименьшее пополнение, с которым игрок обгоняет соперника */
 bsfix(){const i=bsFix();if(!i)return;const k='pubg/pp';U.mode[k]=0;U.flt[k+0]=i.v<100?0:1;U.sel[k+0]=i.id;U.dir='r';render()},
 bscore(){const b=S.bs;open_('Счёт битвы',`<p class="note" style="margin-bottom:14px">Впиши счёт из игры: покажем, сколько не хватает, и подберём пополнение</p><form data-f="bscore"><label class="f">Твоя популярность<input class="inp num" name="a" inputmode="numeric" required maxlength="10" placeholder="80 000" value="${b?nf(b[0]):''}"></label><label class="f">Популярность соперника<input class="inp num" name="b" inputmode="numeric" required maxlength="10" placeholder="120 000" value="${b?nf(b[1]):''}"></label><button class="b go w">Сравнить</button></form>${b?'<button class="b w" style="margin-top:8px" data-a="bscorex">Убрать счёт</button>':''}`)},
 bscorex(){delete S.bs;closeSheet();render()},
 calc(){open_('Рассчитать очки',`<form id="calc" data-f="none"><div class="seg" style="display:grid;margin-bottom:16px">${[['solo','Соло'],['team','Команда']].map(([k,n],i)=>`<label class="sg"><input type="radio" name="t" value="${k}"${i?'':' checked'}><span>${n}</span></label>`).join('')}</div><label class="f">Твоя популярность<input class="inp num" name="a" inputmode="numeric" value="130 000"></label><label class="f">Популярность соперника<input class="inp num" name="b" inputmode="numeric" value="20 000"></label></form><dl class="kv card" id="cres" style="margin:0;padding:16px;background:var(--p2);grid-template-columns:1fr 1fr"></dl><p class="note" style="margin-top:12px">Победитель получает свою базу и половину базы соперника</p>`);calcOut()},
 onext(v){const o=S.orders.find(o=>o.id===v);o.st++;o.pe='';o.tm=o.tm||{};if(o.st===1)o.tm.p=Date.now();if(o.st>2)o.tm.d=Date.now();if(o.act)delete o.act.er;if(o.st===1)boPaid(o);S.read=false;render()},
 setscn(v){const n=+v,s=SCN[n-1];Object.assign(S,{scn:n,role:s.r,cups:s.cups||['p-cup'].includes(s.x),rec:s.rec,x:s.x||'',game:(S.mg&&!S.mg.includes('pubg')&&(S.mg=['pubg',...S.mg]),S.mg||(S.mg=['pubg']),'pubg'),oc:'',pr:'',by:'',dly:{},iv:{},rq:{},join:s.x==='joined'?{open:'joined'}:s.x==='ready'?{winter:'ready'}:{},applied:s.x==='pending'?{north:1}:{},notif:s.x==='notify',open:s.x==='open',full:s.x==='full',read:false,games:s.x!=='nogames'});S.jo={};U.xck=0;S.byx=S.rfx=S.pay=0;S.out=S.sbs=S.pcf=S.sbk=null;S.line=null;S.fby='';S.rf=S.cle=S.trn=null;S.av={};U.cld=null;S.nb=S.cw=S.mrd=S.tb=S.cp=S.cpr=null;S.tbh=[];S.tbi='';S.tnew=0;S.mr={};S.mrc={};delete S.clan;S.pv=S.grs=S.grx=S.grq=S.mcl=S.cd=null;S.hid=0;U.gi={};U.day=s.x==='noday'?4:null;if(s.x==='noday'){A.day(4)}else U.wk=0;U.hw=0;U.pi=0;S.pm=S.pmd=null;U.own=0;S.sz=null;S.mt=s.mt?JSON.parse(JSON.stringify(s.mt)):{};if(s.set)s.set();S.lg=s.lg?JSON.parse(JSON.stringify(s.lg)):null;S.ld=s.ld?s.ld():null;U.ldv='';U.ldA=0;S.vt={};if(s.ln){S.ln=JSON.parse(JSON.stringify(s.ln));S.nt=Object.assign({tg:0,mail:0},s.nt)}S.rg=s.rg||'';S.lx=s.lx||'';S.dm={};U.ct=null;U.lv='';U.lr=0;U.br=undefined;S.gave='';S.kick={};S.rd={};U.f={};closeSheet();if(s.go){if(location.hash!==s.go)return location.hash=s.go;pageKey='';render();return scrollTo(0,0)}const stay=!s.x&&['cups','teams','events','calendar','profile'].includes(route()[0])&&!route()[1];if(!stay&&route()[0]!=='home')location.hash='#/home';pageKey='';render();if(!stay)scrollTo(0,0)}
};

const hm=()=>new Date().toTimeString().slice(0,5);
const F={
 none(){},
 team(f){MINE.n=S.tn=esc(f.n.value.trim())||MINE.n;S.role='captain';S.tnew=1;S.full=false;S.tb=null;S.tbh=[];S.kick={};S.gave='';S.game='pubg';const lg=emSave();closeSheet();location.hash='#/teams/my';render();toast(lg?'Команда создана, логотип на проверке':'Команда создана')},
 bscore(f){const n=x=>Math.min(99999999,+x.value.replace(/\D/g,'')||0);S.bs=[n(f.a),n(f.b)];closeSheet();render()},
 battle(f){S.bt=f.t.value;closeSheet();render()},
 pay(){U.err={};for(const g of needs()){if(!/^\d{5,12}$/.test(pidTo(g)||''))U.err[g]=S.pid[g]?'Проверь ID: от 5 до 12 цифр':'Укажи ID, чтобы мы знали, куда отправить';if(g==='ml'&&!/^\d{3,6}$/.test(S.pid.mlz||''))U.err.mlz='Укажи Zone ID, он в скобках рядом с User ID'}
  if(Object.keys(U.err).length){render();const e=$('[aria-invalid]');e&&e.focus();return}
  if(limBad().length){render();const e=$('.crg>.idc.no');e&&e.scrollIntoView({block:'center'});return}if(!idPay(()=>F.pay()))return;
  need(()=>{if(srvOn())return svNew(cart(),Object.fromEntries(needs().flatMap(g=>g==='ml'?[['ml',pidTo(g)],['mlz',S.pid.mlz]]:[[g,pidTo(g)]])),prOn()&&prOn().c,()=>{S.pr='';S.bkc=null;S.cart={}});const ds=dsc(),bn=bonUse(),o={id:'R-'+(1042+S.orders.length),sum:Math.round((total()-ds)*100)/100,pr:ds?[prOn()?'Промокод '+prOn().c:'Скидка за приглашение',ds]:0,to:needs().map(pidTo).join(', '),...(bkAt()&&needs().includes('pubg')?{ton:bkAt().n}:{}),bon:bn,st:bn&&!toPay()?1:0,tm:{n:Date.now(),...(bn&&!toPay()?{p:Date.now()}:{})},items:cart().map(({k,name,sub,q,p,img})=>({k,name,sub,q,p,img}))};S.orders.unshift(o);if(bn)boLog('Списали за заказ '+o.id,-bn,'cart');S.bon=false;S.pr='';S.bkc=null;S.cart={};location.hash='#/order/'+o.id})}
};

Object.assign(A,ADL,AWT,A2,A3,A4,A5,CH.A,ACF,AMY,AORG,ACT,ANX,AJG,ACR,AEM,ATB,APR,AID,ARS,ANR,AFV,ALN,ASO);cfApply();lnAsk();Object.assign(F,F2,F3,FP,FM,CH.F,FORG,FCT,FNX,FJG,FTB,FPR,FID,FRS,FNR,FSO);

/* ---------- события ---------- */
/* действия, о которых узнаёт статистика (js/lite.js, включается в config.js) */
const TRK={login:'login_open',add:'cart_add',join:'cup_join',leave2:'cup_leave',ldj:'league_join',apply:'team_apply',newcup:'cup_create',dispute:'dispute_open',gvin:'giveaway_join'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){if(b.tagName==='A')e.preventDefault();const f=A[b.dataset.a];if(TRK[b.dataset.a])track(TRK[b.dataset.a],{id:b.dataset.v||''});f&&f(b.dataset.v,b);return}
  if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeSheet()}
  if(U.q&&!e.target.closest('.srch')){U.q='';const q=$('#q');if(q)q.value='';render()}
  if(e.target.closest('.sheet a[href^="#"]'))closeSheet()});
sheet.addEventListener('close',()=>{if(guest())U.pend=null});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset.f)return;e.preventDefault();if(f.dataset.f==='pay')track('pay_click');F[f.dataset.f](f,f.dataset.v)});
/* своё количество: пока печатают, ящик уже наполняется, а точное число встаёт после ввода */
let ownT_=0;const ownRead=t=>+t.value.replace(/\D/g,'')||0;
const ownBud=b=>{U.ownB=Math.max(0,Math.min(2e5,b));ownSet(ownRub(ctx().C,U.ownB))};
const ownDone=t=>{clearTimeout(ownT_);if(U.ownR){const b=ownRead(t);ownBud(b);const v=ownN(ctx());render();if(b&&!v)toast(`Самый маленький набор стоит ${ownPick(ctx().C,ownFit(ctx().C,5))}`,{ic:'info'});return}const n=Math.min(1e5,ownRead(t)),v=ownSet(n);U.ownW=n;t.value=nf(v);render();if(ownRead(t)&&v<n)toast(`Можно не больше ${nf(v)} UC`,{ic:'info'})};
document.addEventListener('change',e=>{if(e.target.id==='ownq')ownDone(e.target)});
/* ноль выделен сразу: первая же цифра встаёт на его место */
document.addEventListener('focusin',e=>{if(e.target.id==='ownq'&&!ownRead(e.target))e.target.select()});
/* любая кнопка сначала отпускает поле, иначе в нём осталось бы старое число (Safari сам этого не делает) */
addEventListener('click',e=>{const f=document.activeElement;if(f&&f.id==='ownq'&&e.target.closest('[data-a]'))f.blur()},true);
addEventListener('pagehide',()=>{if(U.own&&LB&&U.ownP&&U.ownP.l.length){ownEnd(LB);save()}});
document.addEventListener('keydown',e=>{if(e.target.id==='ownq'&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='ownq'){clearTimeout(ownT_);ownT_=setTimeout(()=>{if(t.isConnected&&document.activeElement===t){const n=ownRead(t);if(U.ownR)ownBud(n);else{U.ownW=n;ownSet(n)}render()}},600)}else if(t.id==='q'){U.q=t.value;render()}else if(t.dataset.pid){S.pid[t.dataset.pid]=t.value=t.value.replace(/\D/g,'');save()}else if(t.name==='pay'){S.pay=t.value;save()}else if(t.closest('[data-f=bscore]'))t.value=t.value&&nf(+t.value.replace(/\D/g,'')||0);else if(t.closest('#calc')){if(t.name!=='t'&&t.value)t.value=nf(+t.value.replace(/\D/g,'')||0);calcOut()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&U.q){U.q='';$('#q').value='';render()}
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!sheet.open&&$('#stage')&&!(e.target.closest&&e.target.closest('input'))){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}});
/* колесо мыши листает строки вбок */
document.addEventListener('wheel',e=>{const t=e.target.closest('.tl');if(t&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&t.scrollWidth>t.clientWidth+2){t.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
/* полоска таймера заполнилась, показываем следующий баннер: пауза, пока курсор на баннере, задана в стилях */
document.addEventListener('animationend',e=>{if(e.animationName==='prt'&&promos().length>1&&!sheet.open&&!G_)A.pr(1)});
addEventListener('hashchange',onRoute);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(render,200)});

Amb.vol(volG());if(!NET)onRoute();net();setTimeout(welTry,300);
/* раскрыли раскладушку или повернули экран: чат и списки собираются заново под новую ширину */
phone.addEventListener('change',()=>{typeof render==='function'&&render()});
