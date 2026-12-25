/* RYVE ARENA, прототип. Без сборки и библиотек: открывается двойным кликом по index.html.
   Состояние S -> строки HTML -> morph() обновляет только изменившиеся узлы (фокус, прокрутка и сцена не сбрасываются). */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)'), phone=matchMedia('(max-width:860px)');

/* ---------- иконки и мелочи ---------- */
const P={trash:'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5',home:'M3 11l9-7 9 7v9h-6v-6H9v6H3z',cup:'M7 4h10v6a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 15v3M8 21h8M10 18h4',team:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5a6.5 6.5 0 0 1 3.5 5.5',chat:'M4 5h16v11H10l-5 4v-4H4z',cal:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',shop:'M5 8h14l1 12H4zM9 10V7a3 3 0 0 1 6 0v3',cart:'M3 4h3l2.4 11h10L21 7H7M10 20h.01M17 20h.01',bell:'M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20.5h4',x:'M6 6l12 12M18 6L6 18',r:'M9 5l7 7-7 7',l:'M15 5l-7 7 7 7',d:'M5 9l7 7 7-7',plus:'M12 5v14M5 12h14',minus:'M5 12h14',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.5',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.5 4.5',ok:'M5 12.5l4.5 4.5L19 7.5',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',box:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2',pad:'M7 7h10a5 5 0 0 1 4.5 7.5c-1 3-3.500 3-5 .5H7.500c-1.500 2.500-4 2.500-5-.5A5 5 0 0 1 7 7zM8 10v3M6.500 11.500h3M16 11.500h.01',aim:'M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 2v5M12 17v5M2 12h5M17 12h5',swords:'M4 4l11 11M20 4L9 15M4 4v3M4 4h3M20 4v3M20 4h-3M13 17l4-4M7 13l4 4M16 16l4 4M8 16l-4 4',copy:'M9 9h11v11H9zM5 15H4V4h11v1',send:'M4 12l16-8-5 16-3.500-6.500z',smile:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 14a4.500 4.500 0 0 0 7 0M9 9.500v.01M15 9.500v.01',calc:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',out:'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',tg:'M21 4L3 11l6 2.500L18 7l-7 8 7 5z',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',wrench:'M14 7a4 4 0 0 1 5-3l-2.500 2.500 1 1L20 5a4 4 0 0 1-5.500 5L7 17.500 4.500 15z'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const pic=(src,alt='',c='')=>`<img src="${IMG}${src}" alt="${esc(alt)}"${c?` class="${c}"`:''} draggable="false">`;
const rub=n=>{const r=Math.round(n*100)/100;return (r%1?r.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}):nf(r)).replace(/[\u00a0\u202f]/g,' ')+'\u00a0₽'};
const pl=(n,a,b,c)=>{const m=n%100,k=n%10;return n+' '+(m>10&&m<20?c:k===1?a:k>1&&k<5?b:c)};
const ini=(n,c)=>`<span class="in" style="background:${c||'#334155'}">${esc(n[0])}</span>`;
const SHAPES=['M50 6l36 12v30c0 24-16 38-36 46C30 86 14 72 14 48V18z','M50 5l39 22v46L50 95 11 73V27z','M14 12h72v44L50 94 14 56z','M50 6c12 9 24 12 38 12-2 38-12 62-38 76C24 80 14 56 12 18 26 18 38 15 50 6z'];
const MARKS=['M50 24l7.500 15.500 17 2.500-12.300 12 2.900 17L50 63l-15.100 8 2.900-17-12.300-12 17-2.500z','M30 34l20 12 20-12-6 20 8 14H56l-6 10-6-10H28l8-14z','M50 22c14 17 20 25 20 35a20 20 0 0 1-40 0c0-5 2-9 5-13 2 5 4 7 7 8-1-11 2-21 8-30z','M28 30l12 12h20l12-12v26L50 78 28 56zM40 52h6v6h-6zM54 52h6v6h-6z'];
const crest=(t,c='')=>`<svg class="crest ${c}" viewBox="0 0 100 100" aria-hidden="true"><path d="${SHAPES[t.k]}" fill="${t.c[1]}"/><path d="${SHAPES[t.k]}" fill="none" stroke="${t.c[0]}" stroke-width="4" opacity=".85" transform="translate(5 5) scale(.9)"/><path d="${MARKS[t.k]}" fill="${t.c[0]}" fill-rule="evenodd"/></svg>`;

/* ---------- состояние ---------- */
const KEY='ryve-proto-1';
const BASE={scn:13,role:'solo',cups:true,rec:true,x:'',game:'pubg',join:{},applied:{},remind:{},notif:false,open:false,full:false,cart:{},pid:{},sent:{},orders:[],read:false,pay:'sbp',games:true};
let S=Object.assign({},BASE);
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
if(S.tn)MINE.n=S.tn;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* временное состояние экрана */
const U={day:null,wk:0,pi:0,cf:'all',cat:{},mode:{},flt:{},sel:{},qv:{},hit:0,ev:0,q:'',dir:'r',err:{},pend:null,mon:0};

const now=new Date(); const dayAt=o=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+o);
const MG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const dm=o=>{const d=dayAt(o);return d.getDate()+' '+MG[d.getMonth()]};
const wd=o=>WD[(dayAt(o).getDay()+6)%7];
const dl=o=>o===0?'Сегодня':o===1?'Завтра':wd(o)+', '+dm(o);
const tz=-now.getTimezoneOffset()-180;
const mine=at=>{if(!tz)return'';const[h,m]=at.split(':').map(Number),t=((h*60+m+tz)%1440+1440)%1440;return String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const guest=()=>S.role==='guest', me=()=>S.role==='member'?'Osk':'Vektor';
const inTeam=()=>S.role==='member'||S.role==='captain';
const roster=()=>S.full?MINE.m.concat([['Kite','Штурмовик','#B45309']]):MINE.m;
const hRole=()=>inTeam()&&S.game!=='pubg'?'solo':S.role;
const games=()=>S.x==='more'?Object.assign({},GAMES,MORE):GAMES;
const cupsOf=g=>S.cups?CUPS.filter(c=>c.g===g):[];
const recs=g=>S.rec?TEAMS.filter(t=>t.g===g):[];

/* ---------- корзина ---------- */
const catOf=(g,c)=>SHOP[g]&&SHOP[g].cats.find(x=>x.id===c);
const all=c=>c.items||c.modes.flatMap(m=>m[1]);
const itemOf=k=>{const[a,v]=k.split('@'),[g,c,i]=a.split('/'),C=catOf(g,c);if(!C)return null;
  if(i==='battle'){const b=BATTLE[v];return b&&{g,C,k,name:'ПП к окончанию битвы',sub:b[0]+' до конца, к '+(S.bt||'21:00')+' МСК',p:b[1],img:'shop/pp-50k.webp'}}
  const it=all(C).find(x=>x.id===i);if(!it)return null;const q=it.qv&&it.qv[v||0];
  return{g,C,k,name:it.full||it.n,sub:q?q[0]:C.n,p:q?q[1]:it.p,img:it.img}};
const cart=()=>Object.keys(S.cart).map(itemOf).filter(Boolean).map(i=>Object.assign(i,{q:S.cart[i.k]}));
const total=()=>cart().reduce((s,i)=>s+i.p*i.q,0), count=()=>cart().reduce((s,i)=>s+i.q,0);
const setQ=(k,q)=>{q=Math.max(0,Math.min(99,q));if(q)S.cart[k]=q;else delete S.cart[k]};
const qtyUI=(q,k,a='q')=>`<div class="qty"><button data-a="${a}" data-v="${k}|-1" aria-label="Меньше">${ic('minus')}</button><b class="num" aria-live="polite">${q}</b><button data-a="${a}" data-v="${k}|1" aria-label="Больше">${ic('plus')}</button></div>`;

/* ---------- каркас ---------- */
const NAV=[['home','Главная','home'],['cups','Турниры','cup'],['teams','Команды','team'],['chat','Общение','chat'],['events','События','cal'],['shop','Магазин','shop']];
const route=()=>{const r=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);return r.length?r:['home']};
const top_=r=>{const n=count(),cur=r[0]==='checkout'||r[0]==='order'?'shop':r[0];return`<div><a class="logo" href="#/home" aria-label="RYVE ARENA, главная">${pic('brand/logo.svg','RYVE ARENA')}</a>
<nav class="nav" aria-label="Разделы">${NAV.map(([k,n,i])=>`<a href="#/${k}"${k===cur?' aria-current="page"':''}>${ic(i)}${n}</a>`).join('')}</nav>
<div class="acts"><a class="ib" href="#/checkout" aria-label="Корзина${n?', товаров: '+n:''}">${ic('cart')}${n?`<b class="num">${n}</b>`:''}</a>${guest()?'<button class="b go s" data-a="login">Войти</button>':`<button class="ib" data-a="bell" aria-label="Уведомления">${ic('bell')}${S.read?'':'<i class="dot"></i>'}</button><a class="ava" href="#/profile" aria-label="Профиль">${pic('brand/player.webp')}</a>`}</div></div>`};
const tabs_=r=>{const cur=r[0]==='checkout'||r[0]==='order'?'shop':r[0];return NAV.map(([k,n,i])=>`<a href="#/${k}"${k===cur?' aria-current="page"':''}>${ic(i)}<span>${n}</span></a>`).join('')};
const foot_=()=>`<button data-a="scn">${ic('gear')}Сценарии</button>`;
const empty=(img,h,p,b='')=>`<div class="card empty">${img?pic(img):''}<h2>${h}</h2><p>${p}</p>${b?`<div class="row">${b}</div>`:''}</div>`;
const gchips=(a='game')=>`<div class="chips" role="group" aria-label="Игра">${Object.entries(games()).map(([k,g])=>`<button class="chip" data-a="${a}" data-v="${k}" aria-pressed="${S.game===k}">${g.n}</button>`).join('')}</div>`;

/* ---------- главная ---------- */
function promos(){if(S.x==='nobanner'||S.x==='nogames')return[];if(S.x==='one')return PROMO.slice(0,1);const f=S.x==='p-ice'?'ice':S.x==='p-cup'?'cup':0;const l=PROMO.filter(p=>p.id!=='cup'||S.cups||f==='cup');return f?[l.find(p=>p.id===f),...l.filter(p=>p.id!==f)]:l}
function promoUI(){const l=promos();if(!l.length)return'';const n=U.pi%l.length;
  return`<section class="promo" data-key="promo" aria-label="Предложения">${l.map((p,i)=>`<div class="pr ${i===n?'on':''}" data-key="${p.id}"${i===n?'':' inert'}><div class="pr-bg" style="background-image:url(${IMG+p.bg});background-position:${p.pos}"></div><img class="pr-obj" src="${IMG+p.ob}" alt="" style="${p.st}"><a ${p.to?`href="${p.to}"`:`href="#/home" data-a="event" data-v="${p.ev}"`}><div><h2>${p.n}</h2><p>${p.d}</p></div><span class="cta">${p.cta}${ic('r')}</span></a></div>`).join('')}
  ${l.length>1?`<button class="pr-nav l" data-a="pr" data-v="-1" aria-label="Предыдущее">${ic('l')}</button><button class="pr-nav r" data-a="pr" data-v="1" aria-label="Следующее">${ic('r')}</button><div class="dots">${l.map((p,i)=>`<button data-a="prto" data-v="${i}" aria-label="${p.n}"${i===n?' aria-current="true"':''}><i></i></button>`).join('')}</div>`:''}</section>`}
function strip(){const open=CUPS[0],w=CUPS[2],j=Object.entries(S.join).filter(([,v])=>v==='joined'||v==='ready')[0];
  const s=(c,i,t,d,b,to)=>`<section class="card strip ${c}">${ic(i)}<div><b>${t}</b><span>${d}</span></div><a class="b ${c?'go':''}" href="${to}">${b}</a><a class="open" href="${to}" aria-label="${b}"></a></section>`;
  if(S.x==='check')return[s('hot','clock','Подтверди участие в «Зимней серии»','Осталось 12 минут, иначе место уйдёт резерву','Подтвердить','#/cups/winter'),1];
  if(S.x==='live')return[s('live','aim','«Зимняя серия», идёт карта 2 из 4','Данные комнаты на странице матча','К матчу','#/cups/winter'),1];
  if(S.x==='result')return[s('','cup','«Открытый кубок»: 3-е место','Приз 800 UC, выбери аккаунт для выдачи','Результат','#/cups/open'),0];
  if(S.x==='pending')return[s('','team','Заявка в North Stars отправлена','Капитан ответит в чате или уведомлением','К командам','#/teams'),0];
  if(j){const c=CUPS.find(c=>c.id===j[0]);if(c)return[s('','ok',`${j[1]==='ready'?'Участие подтверждено':'Ты записан'}: ${c.n}`,`${dl(c.off)} в ${c.at} МСК`,'Открыть','#/cups/'+c.id),0]}
  return['',0]}
function hero(){if(!games()[S.game])S.game='pubg';const g=games()[S.game],many=Object.keys(games()).length>3,r=hRole(),q=recs(S.game).length>0;let st,b,t=roster();
  if(!S.games){st='Добавь игру, и мы подберём турниры и команды';b=`<button class="b go" data-a="addgame">Выбрать игру</button>`}
  else if(r==='member'){st=`<span class="stack">${t.map(m=>ini(m[0],m[2])).join('')}</span>${MINE.n}`;b=`<a class="b go" href="#/teams/my">Моя команда</a><a class="b" href="#/chat/team">Чат команды</a>`}
  else if(r==='captain'){st=`<span class="stack">${t.map(m=>ini(m[0],m[2])).join('')}</span>${MINE.n}, ${t.length} из 4`;b=`<a class="b go" href="#/teams/my">Моя команда</a>`+(S.full?`<a class="b" href="#/chat/team">Чат команды</a>`:S.open?`<button class="b on" data-a="recruit">Набор открыт</button>`:`<button class="b" data-a="recruit">Открыть набор</button>`)}
  else if(q){st=`Игроков ищут ${pl(recs(S.game).length,'команда','команды','команд')}`;b=`<a class="b go" href="#/teams">Найти команду</a><button class="b" data-a="newteam">Создать команду</button>`}
  else{st='Собери состав или войди по коду от капитана';b=`<button class="b go" data-a="newteam">Создать команду</button><button class="b" data-a="code">Ввести код</button>`}
  return`<section class="hw${many?" many":""}" aria-label="Команда"><div class="gw"><div class="games" role="group" aria-label="Игра">${Object.entries(games()).map(([k,x])=>`<button data-a="game" data-v="${k}" aria-pressed="${k===S.game}">${ic(x.ic)}${x.s}</button>`).join('')}</div>${many?`<button class="gm" data-a="gs" aria-label="Другие игры">${ic('r')}</button>`:''}</div><div class="hero anim" data-key="${S.game+S.games}"><div class="hero-bg">${pic(g.bg)}</div>${g.ch?`<div class="hero-ch"><img src="${IMG+g.ch}" alt="" style="${g.st}"></div>`:""}<div class="hero-in"><h1>${g.t}</h1><div class="st">${st}</div><div class="row">${b}</div></div></div></section>`}
function calendar(){if(S.x==='calerr')return`<section class="card cal"><div class="cal-h"><h2>Календарь</h2></div><div class="empty" style="margin:auto;padding:10px"><p>Не получилось загрузить расписание</p><button class="b s" data-a="retry">Повторить</button></div></section>`;
  const l=cupsOf(S.game),ws=-((now.getDay()+6)%7)+U.wk*7,near=l.map(c=>c.off).filter(o=>o<ws+7).sort((a,b)=>a-b)[0],sel=U.day==null?near||0:U.day,on=l.filter(c=>c.off===sel),mid=dayAt(ws+3);
  const f=!l.length?[S.notif?'Сообщим, когда появится турнир':'Турниров пока нет',`<button class="b ${S.notif?'on':''}" data-a="notif">${S.notif?ic('ok')+'Включено':'Уведомить меня'}</button>`]
   :on.length?[`<b>${on[0].n}</b>${on[0].f}, ${on[0].at} МСК`,`<a class="b" href="#/cups/${on[0].id}">Открыть</a>`]:[`${dl(sel)} турниров нет`,`<a class="b" href="#/cups">Найти турнир</a>`];
  return`<section class="card cal"><div class="cal-h"><h2>Календарь</h2><button class="cal-m" data-a="month">${MN[mid.getMonth()]}${ic('d')}</button><button class="ib box" data-a="wk" data-v="-1" aria-label="Прошлая неделя">${ic('l')}</button><button class="ib box" data-a="wk" data-v="1" aria-label="Следующая неделя">${ic('r')}</button></div>
  <div class="week">${WD.map((w,i)=>dayBtn(ws+i,sel,l,w)).join('')}</div><div class="cal-f"><span>${f[0]}</span>${f[1]}</div></section>`}
const dayBtn=(o,sel,l,w)=>{const n=l.filter(c=>c.off===o).length;return`<button class="day ${o===0?'now':''} ${o<0?'past':''}" data-a="day" data-v="${o}" aria-pressed="${o===sel}" aria-label="${dm(o)}${n?', турниров: '+n:''}">${w?`<small>${w}</small>`:''}<b class="num">${dayAt(o).getDate()}</b>${n?`<i>${'<u></u>'.repeat(Math.min(n,3))}</i>`:''}</button>`};
const when=c=>`${dl(c.off)}, ${c.at} МСК`;
const cupCard=c=>`<a class="cup" href="#/cups/${c.id}">${pic(c.img)}<span class="tag">${c.f}</span><span class="tag r">${c.prize}</span><h3>${c.n}</h3><div class="meta"><span>${ic('clock')}${when(c)}</span><span class="num ${c.max-c.c<=8?'few':''}">${ic('team')}${c.max-c.c<=8?`Осталось ${c.max-c.c}`:c.c+' из '+c.max}</span></div><div class="bar"><i style="width:${c.c/c.max*100}%"></i></div></a>`;
const teamCard=t=>`<article class="card team">${crest(t)}<div><h3>${t.n}</h3><p>Нужен ${t.need.toLowerCase()==='поддержка'||t.need.toLowerCase()==='пятая позиция'?'игрок: '+t.need.toLowerCase():t.need.toLowerCase().replace('awp','AWP')}</p><p>${pl(t.seats,'место','места','мест')}, играют с ${t.at}</p></div><button class="open" data-a="team" data-v="${t.id}" aria-label="${t.n}"></button>${S.applied[t.id]?`<span class="b s on">Отправлено</span>`:`<button class="b s" data-a="apply" data-v="${t.id}">Заявка</button>`}</article>`;
function home(){
  if(S.x==='loading')return`<div class="sk" style="height:112px;margin-top:38px"></div><div class="duo"><div class="sk" style="height:300px"></div><div class="sk" style="height:300px"></div></div><div class="g3" style="margin-top:28px">${'<div class="sk" style="height:200px"></div>'.repeat(3)}</div>`;
  if(S.x==='error')return`<div style="margin-top:38px">${empty('','Не получилось загрузить главную','Проверь интернет и попробуй ещё раз','<button class="b go" data-a="retry">Повторить</button><a class="b" href="#/shop">В магазин</a>')}</div>`;
  const[s,hot]=strip(),l=cupsOf(S.game),r=hRole()==='solo'||guest()?recs(S.game):[];
  return promoUI()+(hot?s:'')+`<div class="duo">${hero()}${calendar()}</div>`+(hot?'':s)
  +(l.length&&S.games?`<div class="sec"><h2>Ближайшие турниры</h2>${S.x==='org'?`<button class="b s" data-a="newcup">Создать турнир</button>`:`<a class="lnk" href="#/cups">Все${ic('r')}</a>`}</div><div class="g3">${l.slice(0,3).map(cupCard).join('')}</div>`:'')
  +(r.length&&S.games?`<div class="sec"><h2>Команды ищут игроков</h2><a class="lnk" href="#/teams">Все${ic('r')}</a></div><div class="g3">${r.slice(0,3).map(teamCard).join('')}</div>`:'')}

/* ---------- турниры ---------- */
function cupsPage(){let l=cupsOf(S.game);const has=l.length;if(U.cf==='solo')l=l.filter(c=>c.f==='Соло'||c.f==='1×1');if(U.cf==='team')l=l.filter(c=>c.f!=='Соло'&&c.f!=='1×1');l=[...l].sort((a,b)=>a.off-b.off);
  const d=[...new Set(l.map(c=>c.off))];
  return`<div class="ph"><h1>Турниры</h1><span class="sp"></span>${S.x==='org'?`<button class="b go" data-a="newcup">${ic('plus')}Создать турнир</button>`:''}</div><div class="fl2">${gchips()}<div class="seg">${[['all','Все'],['solo','Соло'],['team','Команды']].map(([k,n])=>`<button data-a="cf" data-v="${k}" aria-pressed="${U.cf===k}">${n}</button>`).join('')}</div></div>`
  +(l.length?d.map(o=>`<div class="grp">${dl(o)}${o<2?', '+dm(o):''}</div><div class="stackv">${l.filter(c=>c.off===o).map(c=>`<a class="card rowi" href="#/cups/${c.id}">${pic(c.img)}<div><h3>${c.n}</h3><p>${c.f}, ${c.at} МСК</p>${S.join[c.id]?`<p style="color:var(--lime)">Ты участвуешь</p>`:`<p class="m-only">${c.c} из ${c.max}, ${c.prize}</p>`}</div><div class="sl num"><b>${c.c}</b> из ${c.max}<div class="bar"><i style="width:${c.c/c.max*100}%"></i></div></div><span class="gold">${c.prize}</span>${ic('r')}</a>`).join('')}</div>`).join('')
  :empty('brand/guest-matches.webp',has?'Таких турниров нет':'Турниров пока нет',has?'Попробуй другой формат':'Сообщим, как только откроется регистрация',has?`<button class="b" data-a="cf" data-v="all">Показать все</button>`:`<button class="b ${S.notif?'on':'go'}" data-a="notif">${S.notif?'Уведомления включены':'Уведомить меня'}</button>`))}
const PEOPLE=[['Kite','#B45309'],['Nova','#7C3AED'],['Tenzo','#0E7490'],['Moss','#3F6212'],['Drax','#9F1239'],['Lumen','#1D4ED8']];
function cupPage(id){const c=CUPS.find(c=>c.id===id);if(!c)return empty('brand/guest-matches.webp','Турнир не найден','Возможно, он уже завершён','<a class="b go" href="#/cups">Все турниры</a>');
  let j=S.join[id]||'';if(id==='winter'&&['check','live','ready'].includes(S.x)&&!j)j=S.x;if(id==='open'&&S.x==='result')j='result';
  const size={'Соло':1,'1×1':1,'Дуо':2,'Сквад':4,'5×5':5}[c.f],tm=c.g==='pubg'&&inTeam(),step=j==='result'?3:j==='live'?2:j?1:0;let t='',b='';
  if(j==='check'){t='Осталось 12 минут. Без подтверждения место перейдёт резерву.';b=`<button class="b go w" data-a="confirm" data-v="${id}">Подтвердить участие</button>`}
  else if(j==='live'){t='Идёт карта 2 из 4. Не передавай данные комнаты другим.';b=`<div class="list"><li><span class="g"><small>ID комнаты</small><b class="num">4815162</b></span><button class="ib box" data-a="copy" data-v="4815162" aria-label="Скопировать ID">${ic('copy')}</button></li><li><span class="g"><small>Пароль</small><b>ryve26</b></span><button class="ib box" data-a="copy" data-v="ryve26" aria-label="Скопировать пароль">${ic('copy')}</button></li></div>`}
  else if(j==='result'){t='Ты занял 3-е место и выиграл 800 UC. Укажи PUBG ID для выдачи.';b=`<button class="b go w" data-a="prize">Получить приз</button>`}
  else if(j==='ready'){t=`Участие подтверждено. Комната откроется за 15 минут до старта.`;b=`<a class="b w" href="#/chat/cup">Чат турнира</a>`}
  else if(j){t='Место за тобой. Подтверди участие за 30 минут до старта, мы напомним.';b=`<button class="b w" data-a="leave" data-v="${id}">Отменить заявку</button>`}
  else if(size===1){t='Для участия нужен только твой игровой ID.';b=`<button class="b go w" data-a="join" data-v="${id}">Участвовать</button>`}
  else if(!tm){t=`Формат «${c.f}»: нужна команда от ${pl(size,'игрока','игроков','игроков')}.`;b=`<div class="row">${`<a class="b go" style="flex:1" href="#/teams">Найти команду</a><button class="b" style="flex:1" data-a="newteam">Создать</button>`}</div>`}
  else if(S.role==='member'){t='Заявку подаёт капитан.';b=`<a class="b go w" href="#/chat/team">Написать капитану</a>`}
  else if(roster().length<size){t=`В команде ${roster().length} из ${size}. Добери состав, чтобы подать заявку.`;b=`<button class="b go w" data-a="recruit">${S.open?'Набор открыт':'Открыть набор'}</button>`}
  else{t=`Заявка от команды ${MINE.n}.`;b=`<button class="b go w" data-a="join" data-v="${id}">Подать заявку</button>`}
  return`<section class="cupage">${pic(c.img)}<a class="ib" href="#/cups" aria-label="Назад к турнирам">${ic('l')}</a><h1>${c.n}</h1><div class="meta"><span>${ic('clock')}${when(c)}${tz?`, у тебя ${mine(c.at)}`:''}</span><span>${ic(GAMES[c.g].ic)}${GAMES[c.g].n}</span></div></section>
  <div class="two"><div><section class="card pane"><dl class="kv" style="margin:0">${[['Формат',c.f],['Матчи',c.len],['Карты',c.map],['Вход','Бесплатно']].map(([a,v])=>`<div><dt>${a}</dt><b>${v}</b></div>`).join('')}</dl></section>
  <section class="card pane prize"><h2>Призовой фонд</h2><strong>${c.prize}</strong><p class="note" style="margin-top:6px">Делится между тремя первыми местами</p>${pic('promo/trophy.webp')}</section>
  <section class="card pane"><h2>Участники, ${c.c} из ${c.max}</h2><ul class="list">${(j&&size===1?[[me(),'#3F6212']]:[]).concat(PEOPLE).slice(0,5).map(p=>`<li>${ini(p[0],p[1])}<span class="g">${p[0]}</span></li>`).join('')}</ul></section></div>
  <aside class="card pane side"><ol class="steps">${['Заявка','Подтверждение','Матч','Итог'].map((s,i)=>`<li class="${i<step?'d':i===step?'c':''}">${s}</li>`).join('')}</ol><p class="note" style="margin-bottom:16px">${t}</p><div class="fixcta">${b}</div><button class="lnk" data-a="rules" style="margin-top:14px">${ic('list')}Правила турнира</button></aside></div>`}

/* ---------- команды ---------- */
function teamsPage(){const l=recs(S.game),my=S.game==='pubg'&&inTeam();
  return`<div class="ph"><h1>Команды</h1><span class="sp"></span>${inTeam()?'':`<button class="b" data-a="code">Ввести код</button><button class="b go" data-a="newteam">${ic('plus')}Создать</button>`}</div>${gchips()}`
  +(my?`<div class="grp">Моя команда</div><article class="card team">${crest(MINE)}<div><h3>${MINE.n}</h3><p>${roster().length} из 4 игроков</p></div><a class="open" href="#/teams/my" aria-label="Открыть ${MINE.n}"></a><a class="b s" href="#/chat/team">Чат</a></article>`:'')
  +(l.length?`<div class="grp">Ищут игроков</div><div class="tg">${l.map(teamCard).join('')}</div>`:`<div style="margin-top:22px">${empty('brand/team-search-empty.webp','Сейчас никто не ищет игроков','Создай свою команду и открой набор',my?'':'<button class="b go" data-a="newteam">Создать команду</button>')}</div>`)}
function myTeam(){if(!inTeam())return`<div style="margin-top:26px">${empty('brand/squad.webp','У тебя пока нет команды','Создай свою или войди по коду от капитана','<button class="b go" data-a="newteam">Создать команду</button><button class="b" data-a="code">Ввести код</button>')}</div>`;
  const cap=S.role==='captain',r=roster();return`<div class="ph"><a class="ib box" href="#/teams" aria-label="Назад">${ic('l')}</a>${crest(MINE,'l')}<div><h1>${MINE.n}</h1><p class="note">PUBG Mobile, ${r.length} из 4</p></div><span class="sp"></span><a class="b go" href="#/chat/team">Чат команды</a></div>
  <div class="two"><section class="card pane"><h2>Состав</h2><ul class="list">${r.map(m=>`<li>${ini(m[0],m[2])}<span class="g">${m[0]}<small>${m[1]}</small></span>${m[0]===me()?'<span class="note">Это ты</span>':''}</li>`).join('')}${r.length<4?`<li><span class="in" style="background:var(--p3)">${ic('plus')}</span><span class="g">Свободное место<small>${S.open?'Набор открыт, команду видно в поиске':'Набор закрыт'}</small></span>${cap?`<button class="b s ${S.open?'on':''}" data-a="recruit">${S.open?'Закрыть набор':'Открыть набор'}</button>`:''}</li>`:''}</ul></section>
  <aside><section class="card pane"><h2>Код приглашения</h2><div style="display:flex;gap:8px"><input class="inp num" readonly value="${MINE.code}" aria-label="Код"><button class="ib box" data-a="copy" data-v="${MINE.code}" aria-label="Скопировать код">${ic('copy')}</button></div><p class="note" style="margin-top:12px">Друг вводит код и сразу попадает в состав</p></section><section class="card pane"><button class="b w bad" data-a="quit">${cap?'Распустить команду':'Выйти из команды'}</button></section></aside></div>`}
const teamInfo=(t,mem)=>`<div style="display:flex;gap:18px;align-items:center;margin-bottom:16px">${crest(t,'l')}<div><p>${t.about}</p></div></div><dl class="kv" style="margin:0"><div><dt>Нужен</dt><b>${t.need}</b></div><div><dt>Свободно</dt><b>${pl(t.seats,'место','места','мест')} из ${t.size}</b></div><div><dt>Играют</dt><b>с ${t.at} МСК</b></div></dl>`;

/* ---------- общение ---------- */
function chatPage(id){const l=CHATS.filter(c=>!c.own||inTeam());if(!id&&!phone.matches)id=l[0].id;const c=l.find(c=>c.id===id);
  if(!c&&id==='team')return`<div style="margin-top:26px">${empty('brand/guest-chat.webp','Чат откроется вместе с командой','Создай команду или войди по коду','<button class="b go" data-a="newteam">Создать команду</button><button class="b" data-a="code">Ввести код</button>')}</div>`;
  const av=c=>c.team?crest(MINE):ini(c.n,c.c),ms=c=>c.ms.concat(S.sent[c.id]||[]);
  const last=c=>{const m=ms(c).at(-1);return m[3]?m[0]+': стикер':m[0]+': '+m[1]};
  return`<section class="card chat ${c?'thr':''}"><div class="clist"><h1>Общение</h1>${l.map(x=>`<a class="ci" href="#/chat/${x.id}"${x===c?' aria-current="page"':''}>${av(x)}<div><b>${x.n}</b><p>${esc(last(x))}</p></div><div><time>${ms(x).at(-1)[2]}</time>${x.un&&x!==c?`<u>${x.un}</u>`:''}</div></a>`).join('')}</div>
  <div class="th">${c?`<div class="th-h"><a class="ib bk" href="#/chat" aria-label="Все чаты">${ic('l')}</a><span>${av(c)}</span><div><b>${c.n}</b><span>${c.team?pl(roster().length,'участник','участника','участников'):c.s}</span></div></div><div class="msgs" id="msgs" data-key="${c.id}">${ms(c).map(m=>{const i=m[0]===me()&&!guest()&&(c.team||m[4]);return`<div class="m ${i?'me':''}">${ini(m[0],'#334155')}<div class="bub">${i?'':`<b>${m[0]}</b>`}${m[3]?pic('stickers/'+m[3]+'.webp','Стикер','stk'):esc(m[1])}<time>${m[2]}</time></div></div>`}).join('')}</div>
  ${c.id==='news'?`<div class="send"><button class="b w ${S.notif?'on':''}" data-a="notif">${S.notif?'Уведомления включены':'Включить уведомления'}</button></div>`:guest()?`<div class="send"><button class="b go w" data-a="login">Войти, чтобы написать</button></div>`:`<form class="send" data-f="send" data-v="${c.id}"><button type="button" class="ib box" data-a="stickers" data-v="${c.id}" aria-label="Стикеры">${ic('smile')}</button><input class="inp" name="t" placeholder="Сообщение" autocomplete="off" aria-label="Сообщение"><button class="b go" style="width:44px;padding:0" aria-label="Отправить">${ic('send')}</button></form>`}`:''}</div></section>`}

/* ---------- события ---------- */
const dayOff=t=>{const[y,m,d]=t.split('-').map(Number);return Math.round((new Date(y,m-1,d)-dayAt(0))/864e5)};
const evInfo=e=>{const s=e.from?dayOff(e.from):e.off,f=e.to?dayOff(e.to):e.at?s:null,mh=(new Date().getUTCHours()+3)%24,day=s===f;
  return Object.assign({},e,{s,f,soon:s>0,over:f!==null&&(f<0||f===0&&e.till&&mh>=e.till),
    when:day&&e.at?`${dl(s)}, ${e.at} МСК`:f===null?'С '+dm(s):`${dm(s)} – ${dm(f)}`,
    left:s>0?(s===1?'Завтра':'Через '+pl(s,'день','дня','дней')):f===null?'Идёт':f===0?(e.at?'Сегодня в '+e.at:'Последний день'):'Ещё '+pl(f,'день','дня','дней')})};
const evAct=(e,c='')=>{const on=S.remind[e.id];return e.join?`<button class="b ${c} ${on?'on':'go'}" data-a="evjoin" data-v="${e.id}">${on?ic('ok')+'Участвуешь':'Участвовать'}</button>`:e.go?`<a class="b ${c} ${c?'':'go'}" href="${e.go[1]}">${e.go[0]}</a>`:''};
const evBell=(e,c='')=>{const on=!!S.remind[e.id];return`<button class="b ${c} ${on?'on':''}" data-a="remind" data-v="${e.id}" aria-pressed="${on}">${ic(on?'ok':'bell')}${on?'Напомним':'Напомнить'}</button>`};
const evCard=(e,big)=>`<article class="evc ${big?'big':''}" data-key="${e.id}">${pic(e.img)}<button class="hit" data-a="event" data-v="${e.id}" aria-label="${esc(e.n)}, подробнее"></button><div class="evt"><span>${e.k}</span><span class="${e.f===0?'hot':''}">${e.left}</span></div><div class="evb"><div><h3>${e.n}</h3><p>${e.when}</p>${big&&e.d?`<p class="dd">${e.d.replace(/(\d) (?=\d|UC|₽|игр|мест)/g,'$1\u00a0')}</p>`:''}</div>${e.soon?evBell(e,big?'':'s'):evAct(e,big?'':'s')}</div></article>`.replace('<img ',`<img style="object-position:${e.pos||'50% 50%'}" loading="lazy" `);
function eventsPage(){const a=EVENTS.map(evInfo).filter(e=>!e.over),L=[a.filter(e=>!e.soon).sort((x,y)=>(x.f??1e4)-(y.f??1e4)),a.filter(e=>e.soon).sort((x,y)=>x.s-y.s)],t=U.ev||0,l=L[t],top=l.find(e=>e.id===(t?'winter':'open'))||l[0];
  return`<div class="ph evh"><h1>События</h1><div class="seg" role="group" aria-label="Какие события показать">${['Идут сейчас','Скоро'].map((n,i)=>`<button data-a="evt" data-v="${i}" aria-pressed="${i===t}">${n}<small class="num">${L[i].length}</small></button>`).join('')}</div></div>
  ${l.length?`<div class="evg" data-key="t${t}">${evCard(top,1)}${l.filter(e=>e!==top).map(e=>evCard(e)).join('')}</div>`:empty('brand/cart-empty.webp','Пока пусто','Новые события появятся здесь','')}`}

/* ---------- магазин ---------- */
const shopRoot=()=>`<div class="ph" style="margin-bottom:0"><h1>Магазин</h1></div><div class="sgrid"><section class="sbig"><div class="hero-bg">${pic('hero/shop-bg.webp')}</div><div class="hero-ch">${pic('hero/shop-char.webp')}</div><div class="hero-in"><h2>PUBG MOBILE</h2><p>UC, популярность, наборы, подписки и машины</p><span class="b go">Открыть${ic('r')}</span></div><a class="open" href="#/shop/pubg" aria-label="PUBG Mobile"></a></section>
  ${[['valorant','hero/valorant.webp','VALORANT','VP, от 225 ₽'],['ml','hero/mobilelegends.webp','Mobile Legends','Алмазы и пропуски, от 85 ₽']].map(([k,i,n,d])=>`<a class="cup scard" href="#/shop/${k}">${pic(i)}<h3>${n}</h3><div class="meta"><span>${d}</span></div></a>`).join('')}</div>
  <button class="card strip" data-a="serv" style="width:100%">${ic('wrench')}<div><b>Игровые услуги</b><span>Купить услугу или предложить свою</span></div>${ic('r')}</button>`;
let arenaBox=null,arena=null,arenaWide=null,loading3d=false;
const ctx=()=>{const r=route(),g=SHOP[r[1]]?r[1]:'pubg',G=SHOP[g],C=G.cats.find(c=>c.id===r[2])||G.cats[0],k=g+'/'+C.id,m=U.mode[k]||0;
  const base=C.modes?C.modes[m][1]:C.items,fl=C.modes?C.modes[m][2]:C.flt,fi=U.flt[k+m]||0,l=fl?base.filter(fl[fi][1]):base;
  let s=U.sel[k+m];if(!l.some(i=>i.id===s))s=(l.find(i=>i.id==='i660')||l[0]).id;const n=l.findIndex(i=>i.id===s),it=l[n],v=it.qv?(U.qv[it.id]||0):0;
  return{g,G,C,k,m,fl,fi,l,n,it,v,build:!!C.build,key:`${k}/${it.id}${it.qv?'@'+v:''}`,price:it.qv?it.qv[v][1]:it.p}};
/* товар на сцене: крупная картинка, если есть, и точная середина предмета */
const hd=(img,alt)=>{const f=FIT[img]||[30,50,50];return`<img src="${IMG}${HD.has(img)?img.replace('shop/','shop/hd/'):img}" alt="${esc(alt)}" style="--ih:${f[0]/100};--cx:-${f[1]}%;--cm:-${f[2]}%" draggable="false">`};
const scene=(st,key,img,alt,wide)=>`<div class="sc">${pic(`stage/${st||'base'}-pc.webp`,'','bgp pc')}${pic(`stage/${st||'base'}-ph.webp`,'','bgp mob')}${st?'<div class="live3d" data-keep></div>':''}</div>${st?'':'<i class="tint"></i>'}<i class="pool"></i><div class="itm in-${U.dir}" data-key="${key}">${hd(img,alt)}</div>`;
function shopPage(){const c=ctx(),{G,C,l,n,it,k}=c,q=S.cart[c.key]||0,at=i=>l[(i+l.length)%l.length],many=G.cats.length>4;
  const found=U.q.trim()?G.cats.flatMap(x=>all(x).map(i=>({i,x}))).filter(({i,x})=>{const h=(i.n+' '+(i.full||'')+' '+(i.sub||'')+' '+x.n).toLowerCase().replace(/ /g,''),s=U.q.toLowerCase().replace(/\s/g,'');return h.includes(s)}).slice(0,8):null;
  const modes=C.modes?C.modes.map(m=>m[0]):0;
  const opt=(a,l,on,lb,w='')=>`<div class="og ${w}" role="group" aria-label="${lb}">${l.map((m,i)=>`<button data-a="${a}" data-v="${i}" aria-pressed="${i===on}">${m}</button>`).join('')}</div>`;
  const parts=[C.way?`<nav class="og sw" aria-label="Как получить UC">${G.cats.filter(x=>x.way).map(x=>`<a href="#/shop/${c.g}/${x.id}"${x===C?' aria-current="page"':''}>${x.way}</a>`).join('')}</nav>`:'',modes?opt('mode',modes,c.m,'Вид','sw'):'',it.qv?opt('qv',it.qv.map(x=>x[0]),c.v,'Количество в наборе','sw'):'',c.fl?opt('flt',c.fl.map(f=>f[0]),c.fi,'Фильтр','fx'):'',
    C.extra?`<div class="og tools"><button data-a="battle" aria-label="К окончанию битвы: 50 000 ПП точно ко времени">${ic('clock')}<span>К битве</span></button><button data-a="calc" aria-label="Рассчитать очки за победу в битве">${ic('calc')}<span>Расчёт</span></button></div>`:''].filter(Boolean);
  /* где фильтров мало, столбик показывает шаги получения */
  const rows=(C.way?2:0)+(modes?modes.length:0)+(it.qv?it.qv.length:0)+(c.fl?c.fl.length:0)+(C.extra?2:0);
  const head=`<div class="dh ${parts.length?'':'solo'}" data-key="dh-${C.way?'uc':C.id}"><div class="og inf"><button data-a="cond" data-v="${C.id}">${ic('info')}<span>Сводка</span></button></div>${parts.join('')}${rows<5?`<div class="og stp">${GUIDE[C.id][2].map(x=>`<button data-a="cond" data-v="${C.id}">${ic(x[0])}<span>${x[1]}</span></button>`).join('')}</div>`:''}</div>`;
  const main=c.build?builder(c,head):`<section class="sx"><div class="stg ${C.stage||''}" id="stage" tabindex="0" role="group" aria-label="${esc(it.full||it.n)}. Листай стрелками">${scene(C.stage,c.key.split('@')[0],it.img,it.full||it.n)}
  ${l.length>2?`<button class="gh l" tabindex="-1" data-a="st" data-v="-1" aria-hidden="true">${pic(at(n-1).img)}</button><button class="gh r" tabindex="-1" data-a="st" data-v="1" aria-hidden="true">${pic(at(n+1).img)}</button>`:''}${l.length>1?`<button class="arr l" data-a="st" data-v="-1" aria-label="Предыдущий">${ic('l')}</button><button class="arr r" data-a="st" data-v="1" aria-label="Следующий">${ic('r')}</button>`:''}</div>
  ${head}<div class="dock"><div class="mid"><div class="tl">${l.map(i=>{const iq=i.qv?i.qv.reduce((s,_,x)=>s+(S.cart[`${k}/${i.id}@${x}`]||0),0):S.cart[`${k}/${i.id}`];return`<button class="ti" data-a="sel" data-v="${i.id}" aria-pressed="${i.id===it.id}">${pic(i.img)}<span><b>${i.n}</b><small class="num">${rub(i.p)}</small></span>${iq?`<u>${iq}</u>`:''}</button>`}).join('')}</div></div>
  <div class="buy"><div class="nm"><b>${it.full||it.n}</b><button class="cnd" data-a="cond" data-v="${C.id}">${it.qv?it.qv[c.v][0]+' в наборе':C.cond==='hand'?'Передаёт оператор':C.cond==='code'?'Код придёт в заказ':'На игровой ID'}${ic('info')}</button><div class="pc num">${rub(c.price)}</div></div><div class="act">${q?qtyUI(q,c.key)+`<a class="b go" href="#/checkout">В корзину</a>`:`<button class="b go" data-a="add" data-v="${c.key}"><span>Добавить</span><b class="num">${rub(c.price)}</b></button>`}</div></div></div></section>`;
  return`<div class="shead ${many?'many':''}"><a class="ib" href="#/shop" aria-label="Все игры">${ic('l')}</a><div class="gt"><h1>${G.n}</h1>${G.region?`<p>${G.region}</p>`:''}</div>
  ${G.cats.length>1?`<nav class="cats" aria-label="Категории">${G.cats.filter(x=>!x.way||x===G.cats[0]).map(x=>`<a href="#/shop/${c.g}/${x.id}"${x===C||x.way&&C.way?' aria-current="page"':''}>${pic(`shop/${x.ic}.webp`)}<span>${x.way?'UC':x.n}</span></a>`).join('')}</nav>`:''}
  <div class="srch"><input class="inp" id="q" type="search" placeholder="Найти товар" value="${esc(U.q)}" aria-label="Найти товар" autocomplete="off">${ic('find')}${found?`<div class="card res">${found.length?found.map(({i,x})=>`<button data-a="found" data-v="${x.id}|${i.id}">${pic(i.img)}<span>${i.full||i.n}<br><small class="note">${x.n}</small></span><b class="num">${rub(i.p)}</b></button>`).join(''):'<p class="note" style="padding:14px">Ничего не нашли. Попробуй число или название</p>'}</div>`:''}</div></div>${main}`}
/* UC: набираешь паки прямо в плитках, UC и цена складываются, по ID и кодом вместе */
const ucCart=()=>cart().filter(i=>i.C.way).map(i=>Object.assign(i,{v:all(i.C).find(x=>x.id===i.k.split('/')[2]).v}));
function builder({C,k,l},head){const b=ucCart(),n=b.reduce((s,i)=>s+i.v*i.q,0),sum=b.reduce((s,i)=>s+i.p*i.q,0),packs=b.reduce((s,i)=>s+i.q,0),pk=uc(n||660),two=new Set(b.map(i=>i.C.id)).size>1;
  return`<section class="sx bld"><div class="stg uc" id="stage">${scene('uc',pk,'shop/'+pk+'.webp',nf(n)+' UC')}</div>
  ${head}<div class="dock"><div class="mid"><div class="tl">${l.map(i=>{const x=k+'/'+i.id,q=S.cart[x]||0,h=U.hit===i.id?' hit':'';return q?`<div class="ti bi on${h}">${pic(i.img)}<span><b>${i.n}</b>${qtyUI(q,x,'uq')}</span></div>`:`<button class="ti bi${h}" data-a="uq" data-v="${x}|1" aria-label="Добавить ${i.n}, ${rub(i.p)}">${pic(i.img)}<span><b>${i.n}</b><i class="num">${rub(i.p)}</i></span></button>`}).join('')}</div></div>
  <div class="buy"><div class="nm"><b>${n?nf(n)+' UC':'Набери UC'}</b><button class="cnd" data-a="cond" data-v="${C.id}">${two?'По ID и кодом':(n?b[0].C:C).noid?'Код в заказе':'На игровой ID'}${ic('info')}</button><div class="pc num">${n?pl(packs,'пак','пака','паков'):''}</div></div><div class="act">${n?`<button class="ib" data-a="uclr" aria-label="Убрать все UC">${ic('trash')}</button><a class="b go get" href="#/checkout"><span>Получить ${nf(n)} UC</span><b class="num">за ${rub(sum)}</b></a>`:'<button class="b go get" disabled><span>Выбери номинал</span></button>'}</div></div></div></section>`}
/* живая арена: один экземпляр на всё время, между перерисовками не создаётся заново */
function mountArena(){const slot=$('.live3d');if(!slot){arena&&arena.pause&&arena.pause();return}
  if(calm.matches)return;const wide=!matchMedia('(max-width:600px)').matches;
  if(arena&&arenaWide!==wide){arena.destroy();arena=null;arenaBox=null}
  if(arenaBox){if(arenaBox.parentNode!==slot)slot.append(arenaBox);arena&&arena.play&&arena.play();return}
  if(loading3d)return;loading3d=true;
  const add=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)});
  (window.Arena?Promise.resolve():add(IMG+'stage/arena-assets.js').then(()=>add(IMG+'stage/arena.js'))).then(()=>{loading3d=false;const sl=$('.live3d');if(!sl)return;
    const box=document.createElement('div');box.style.cssText='position:absolute;inset:0';sl.append(box);arenaWide=wide;arena=window.Arena.mount(box,{assets:window.ARENA_ASSETS,sound:false});if(arena)arenaBox=box;else box.remove()}).catch(()=>{loading3d=false})}

/* ---------- корзина, заказ, профиль ---------- */
const needs=()=>[...new Set(cart().filter(i=>!i.C.noid).map(i=>i.g))];
function checkout(){const l=cart();if(!l.length)return`<div class="ph"><h1>Корзина</h1></div>${empty('brand/cart-empty.webp','В корзине пусто','Выбери UC, подписку или набор','<a class="b go" href="#/shop">В магазин</a>')}`;
  const pay=[['sbp','СБП','Без комиссии'],['card','Карта','Мир, Visa, Mastercard'],['wal','Кошелёк RYVE','0 ₽']];
  return`<div class="ph"><h1>Корзина</h1></div><form class="two" style="margin-top:0" data-f="pay" novalidate><div><section class="card pane">${l.map(i=>`<div class="ord">${pic(i.img)}<div><b>${i.name}</b><span>${new Set(l.map(x=>x.g)).size>1?SHOP[i.g].n+', ':''}${i.sub}</span><br class="m-only"><span class="m-only num" style="color:var(--tx);font-weight:600">${rub(i.p*i.q)}</span></div>${qtyUI(i.q,i.k)}<b class="sm num" style="min-width:96px;text-align:right">${rub(i.p*i.q)}</b></div>`).join('')}</section>
  ${needs().map(g=>`<section class="card pane"><h2>Кому: ${SHOP[g].n}</h2>${(g==='ml'?[['ml','User ID','123456789'],['mlz','Zone ID','1234']]:[[g,SHOP[g].idl,'5123456789']]).map(([k,n,ph])=>`<label class="f">${n}<input class="inp num" name="id_${k}" data-pid="${k}" inputmode="numeric" autocomplete="off" placeholder="${ph}" value="${esc(S.pid[k]||'')}"${U.err[k]?' aria-invalid="true"':''}>${U.err[k]?`<span class="err" role="alert">${U.err[k]}</span>`:''}</label>`).join('')}<p class="note">Запомним для следующих заказов. Где взять ID: профиль в игре, под ником</p></section>`).join('')}</div>
  <aside class="card pane"><h2>Оплата</h2><div class="pay">${pay.map(([k,n,d])=>`<label><input type="radio" name="pay" value="${k}"${S.pay===k?' checked':''}>${n}<span>${d}</span></label>`).join('')}</div><div class="sum"><span>Итого</span><b class="num">${rub(total())}</b></div><div class="fixcta"><button class="b go w">${guest()?'Войти и оплатить':'Оплатить '+rub(total())}</button></div><p class="note" style="margin-top:12px">В прототипе деньги не списываются</p></aside></form>`}
const OST=['Ждёт оплаты','Оплачен','Выдаётся','Выполнен'];
function orderPage(id){const o=S.orders.find(o=>o.id===id);if(!o)return empty('brand/cart-empty.webp','Заказ не найден','','<a class="b go" href="#/shop">В магазин</a>');
  const t=['Заказ создан, но ещё не оплачен.','Оплата получена, готовим выдачу.','Товар отправлен на указанный ID.','Готово. Проверь зачисление в игре.'][o.st];
  return`<div class="ph"><a class="ib box" href="#/profile" aria-label="К заказам">${ic('l')}</a><h1>Заказ ${o.id}</h1></div><div class="two" style="margin-top:0"><section class="card pane">${o.items.map(i=>`<div class="ord">${pic(i.img)}<div><b>${i.name}</b><span>${i.sub}</span></div><span>${i.q} шт.</span><b class="sm num">${rub(i.p*i.q)}</b></div>`).join('')}<div class="sum" style="margin-bottom:0"><span>Итого</span><b class="num">${rub(o.sum)}</b></div></section>
  <aside class="card pane"><ol class="steps eq">${['Оплата','Получена','Выдача','Готово'].map((s,i)=>`<li class="${i<o.st||o.st===3?'d':i===o.st?'c':''}">${s}</li>`).join('')}</ol><h2>${OST[o.st]}</h2><p class="note" style="margin-bottom:16px">${t}</p>${o.st<3?`<button class="b go w" data-a="onext" data-v="${o.id}">${o.st?'Следующий статус':'Оплатить (пример)'}</button>`:`<a class="b go w" href="#/shop">В магазин</a>`}<a class="lnk" style="margin-top:12px" href="#/chat/help">${ic('chat')}Написать в поддержку</a></aside></div>`}
function profile(){if(guest())return`<div style="margin-top:26px">${empty('brand/player.webp','Войди в профиль','Здесь будут заказы, игровые ID и заявки','<button class="b go" data-a="login">Войти через Telegram</button>')}</div>`;
  return`<div class="ph"><span class="ava" style="width:64px;height:64px">${pic('brand/player.webp')}</span><div><h1>${me()}</h1><p class="note">${inTeam()?MINE.n:'Без команды'}</p></div></div><div class="two" style="margin-top:0"><section class="card pane"><h2>Заказы</h2>${S.orders.length?`<ul class="list">${S.orders.map(o=>`<li><span class="g"><a href="#/order/${o.id}">Заказ ${o.id}</a><small>${rub(o.sum)}, ${OST[o.st].toLowerCase()}</small></span><a class="b s" href="#/order/${o.id}">Открыть</a></li>`).join('')}</ul>`:'<p class="note" style="margin-bottom:14px">Заказов пока нет</p><a class="b" href="#/shop">В магазин</a>'}</section>
  <aside><section class="card pane"><h2>Игровые ID</h2><label class="f" style="margin:0">PUBG ID<input class="inp num" data-pid="pubg" inputmode="numeric" placeholder="Не указан" value="${esc(S.pid.pubg||'')}"></label></section><section class="card pane"><ul class="list"><li><span class="g">Уведомления о турнирах<small>В Telegram</small></span><button class="b s ${S.notif?'on':''}" data-a="notif" aria-pressed="${S.notif}">${S.notif?'Включены':'Включить'}</button></li><li><button class="lnk" data-a="logout">${ic('out')}Выйти</button></li></ul></section></aside></div>`}

/* ---------- отрисовка ---------- */
function kids(a,b){const A=[...a.childNodes],B=[...b.childNodes];B.forEach((y,i)=>{const x=A[i];if(!x)return a.append(y);if(x.nodeName!==y.nodeName||(x.dataset&&x.dataset.key)!==(y.dataset&&y.dataset.key))return x.replaceWith(y);if(x.nodeType!==1){if(x.data!==y.data)x.data=y.data;return}
  const was=x.getAttribute('value');for(const t of[...x.attributes])if(!y.hasAttribute(t.name))x.removeAttribute(t.name);for(const t of y.attributes)if(x.getAttribute(t.name)!==t.value)x.setAttribute(t.name,t.value);
  if(x.nodeName==='INPUT'){if(x.type==='radio')x.checked=y.hasAttribute('checked');else if(was!==y.getAttribute('value')&&document.activeElement!==x)x.value=y.getAttribute('value')||'';return}
  if(!('keep'in x.dataset))kids(x,y)});A.slice(B.length).forEach(n=>n.remove())}
const paint=(el,h)=>{const t=document.createElement('template');t.innerHTML=h;kids(el,t.content)};
const PAGES={home,cups:r=>r[1]?cupPage(r[1]):cupsPage(),teams:r=>r[1]?myTeam():teamsPage(),chat:r=>chatPage(r[1]),events:eventsPage,shop:r=>r[1]?shopPage():shopRoot(),checkout,order:r=>orderPage(r[1]),profile};
const TITLE={home:'Главная',cups:'Турниры',teams:'Команды',chat:'Общение',events:'События',shop:'Магазин',checkout:'Корзина',order:'Заказ',profile:'Профиль'};
let pageKey='';
function render(){const r=route();if(!PAGES[r[0]])r[0]='home';const sk=r[0]==='shop'&&r[1],bar=sk;document.body.classList.toggle('shop',!!bar);if(sk){const c=ctx(),f=FIT[c.it.img];document.body.style.setProperty('--ac',c.build||!f?'#FFB648':f[3])}document.body.classList.toggle('inchat',r[0]==='chat');
  const k=sk?'shop/'+r[1]:r.join('/');if(k!==pageKey){$('#main').replaceChildren();pageKey=k}
  paint($('#top'),top_(r));paint($('#tabs'),tabs_(r));paint($('#foot'),foot_());paint($('#main'),PAGES[r[0]](r));document.title=TITLE[r[0]]+' | RYVE ARENA';
  const th=$('.tl .hit,.tl [aria-pressed=true]');if(th){const b=th.parentNode,x=th.offsetLeft-b.offsetLeft;if(x<b.scrollLeft||x+th.offsetWidth>b.scrollLeft+b.clientWidth)b.scrollLeft=x-(b.clientWidth-th.offsetWidth)/2}
  const ca=$('.cats [aria-current]');if(ca){const b=ca.parentNode,x=ca.getBoundingClientRect(),y=b.getBoundingClientRect();if(x.left<y.left||x.right>y.right-20)b.scrollLeft+=x.left-y.left-(y.width-x.width)/2}
  edge();
  mountArena();const gg=$('.many .games');if(gg){const c=gg.children;gg.style.setProperty('--three',c[2].offsetLeft+c[2].offsetWidth-c[0].offsetLeft+'px')}const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight;save()}
function onRoute(){const r=route(),k=r[0]==='shop'&&r[1]?'shop/'+r[1]:r.join('/'),fresh=k!==pageKey;U.err={};if(fresh)U.q='';closeSheet();
  const go=()=>{render();if(fresh)scrollTo(0,0);const c=$('.cat[aria-pressed=true]');if(c&&c.parentNode.scrollWidth>c.parentNode.clientWidth)c.parentNode.scrollTo({left:c.offsetLeft-c.parentNode.clientWidth/2+c.clientWidth/2,behavior:fresh?'auto':'smooth'})};
  if(fresh&&pageKey&&document.startViewTransition&&!calm.matches&&!document.hidden){const t=document.startViewTransition(go);t.ready.catch(()=>{});t.finished.catch(()=>{})}else go()}

/* ---------- окна ---------- */
const sheet=$('#sheet');
function open_(h,body,wide){sheet.className='sheet'+(wide?' wide':'');sheet.innerHTML=`<div class="sh-h"><h2>${h}</h2><button class="ib" data-a="close" aria-label="Закрыть">${ic('x')}</button></div><div class="sh-b">${body}</div>`;sheet.setAttribute('aria-label',h.replace(/<[^>]+>/g,''));if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const closeSheet=()=>sheet.open&&sheet.close();
let tt;const toast=s=>{const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)};
const need=f=>{if(!guest())return f();U.pend=f;A.login()};
const month=()=>{const m=new Date(now.getFullYear(),now.getMonth()+U.mon,1),lead=(m.getDay()+6)%7,n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),o0=Math.round((m-dayAt(0))/864e5),l=cupsOf(S.game);
  open_(MN[m.getMonth()]+' '+m.getFullYear(),`<div class="row" style="margin:0 0 10px"><button class="b s" data-a="mon" data-v="-1">${ic('l')}Раньше</button><button class="b s" data-a="mon" data-v="1">Позже${ic('r')}</button></div><div class="mgrid">${WD.map(w=>`<small>${w}</small>`).join('')}${'<span></span>'.repeat(lead)}${Array.from({length:n},(_,i)=>dayBtn(o0+i,U.day==null?0:U.day,l)).join('')}</div>`)};
const calcPts=(t,v)=>{let r=0;for(const[a,p]of PTS[t])if(v>=a)r=p;return r};
const calcOut=()=>{const f=$('#calc');if(!f)return;const t=f.t.value,n=x=>+x.replace(/\D/g,'')||0,a=n(f.a.value),b=n(f.b.value),A_=calcPts(t,a),B=calcPts(t,b),w=a===b?0:a>b?1:2;$('#cres').innerHTML=[['Ты',A_+(w===1?B/2:0),w===1],['Соперник',B+(w===2?A_/2:0),w===2]].map(([x,p,z])=>`<div><dt>${x}${z?', победа':w?'':', ничья'}</dt><b style="font-size:28px">${p}</b></div>`).join('')};

/* ---------- действия ---------- */
const A={
 close:closeSheet,
 login(){open_('Вход',`<p class="note" style="margin-bottom:18px">Войди через Telegram: бот пришлёт одноразовый код. Пароль не нужен.</p><button class="b go w" data-a="tg">${ic('tg')}Войти через Telegram</button>`)},
 tg(){S.role='solo';const f=U.pend;U.pend=null;closeSheet();render();toast('Вход выполнен (пример)');f&&f()},
 logout(){S.role='guest';render();toast('Ты вышел из профиля')},
 bell(){S.read=true;const l=[['clock','Открытый кубок RYVE сегодня в 19:00','Осталось 8 мест','#/cups/open'],['cup','Открыта регистрация на «Зимнюю серию»','16 сквадов, приз 60 000 UC','#/cups/winter'],['box','В магазине появился ящик «Ледник»','×10, ×100 и ×1 000','#/shop/pubg/sets']].slice(S.cups?0:2);
  render();open_('Уведомления',`<ul class="list">${l.map(([i,a,b,to])=>`<li>${ic(i)}<a class="g" href="${to}">${a}<small>${b}</small></a>${ic('r')}</li>`).join('')}</ul>`)},
 game(v){if(S.game===v)return;S.game=v;U.day=null;render()},
 gs(){const g=$('.games'),end=g.scrollLeft+g.clientWidth>=g.scrollWidth-4;g.scrollTo({left:end?0:g.scrollLeft+g.clientWidth,behavior:calm.matches?'auto':'smooth'})},
 pr(v){U.pi=(U.pi+ +v+promos().length)%promos().length;tick();render()}, prto(v){U.pi=+v;tick();render()},
 wk(v){U.wk+=+v;render()}, day(v){U.day=+v;const d=dayAt(+v),m=(dayAt(0).getDay()+6)%7;U.wk=Math.floor((+v+m)/7);closeSheet();render()},
 month(){U.mon=0;month()}, mon(v){U.mon+=+v;month()},
 notif(){need(()=>{S.notif=!S.notif;render();toast(S.notif?'Сообщим о новых турнирах':'Уведомления выключены')})},
 retry(){S.x='';render()}, addgame(){S.games=true;S.x='';render();toast('Игра добавлена')},
 cf(v){U.cf=v;render()},
 join(v){need(()=>{S.join[v]='joined';render();toast('Ты записан на турнир')})},
 leave(v){delete S.join[v];render();toast('Заявка отменена')},
 confirm(v){S.join[v]='ready';S.x='';render();toast('Участие подтверждено')},
 prize(){open_('Получить приз',`<form data-f="prize"><label class="f">PUBG ID<input class="inp num" name="i" required inputmode="numeric" pattern="[0-9]{5,12}" title="От 5 до 12 цифр" value="${esc(S.pid.pubg||'')}"></label><button class="b go w">Отправить</button></form>`)},
 rules(){open_('Правила турнира',`<ul class="list">${['Подтверди участие за 30 минут до старта','Комната открывается за 15 минут до матча','Один игрок, один аккаунт','Читы и помощь соперникам ведут к снятию с турнира','Спорные моменты решает судья в чате турнира'].map(x=>`<li>${ic('ok')}<span class="g">${x}</span></li>`).join('')}</ul>`)},
 newcup(){open_('Новый турнир',`<form data-f="cup"><label class="f">Название<input class="inp" name="n" required maxlength="40"></label><label class="f">Игроков<input class="inp" name="c" inputmode="numeric" required value="32"></label><button class="b go w">Создать черновик</button></form>`)},
 team(v){const t=TEAMS.find(t=>t.id===v);open_(t.n,teamInfo(t)+`<div class="row">${S.applied[v]?`<button class="b" data-a="unapply" data-v="${v}">Отозвать заявку</button>`:`<button class="b go" data-a="apply" data-v="${v}">Подать заявку</button>`}</div>`)},
 apply(v){need(()=>{const t=TEAMS.find(t=>t.id===v);if(inTeam()&&t.g==='pubg'){closeSheet();return toast('Ты уже в команде RYVE Wolves')}S.applied[v]=1;closeSheet();render();toast('Заявка отправлена капитану')})},
 unapply(v){delete S.applied[v];closeSheet();render();toast('Заявка отозвана')},
 newteam(){need(()=>open_('Новая команда',`<form data-f="team"><label class="f">Название<input class="inp" name="n" required minlength="2" maxlength="20" placeholder="Например, RYVE Wolves"></label><button class="b go w">Создать</button></form>`))},
 code(){need(()=>open_('Войти по коду',`<form data-f="code"><label class="f">Код от капитана<input class="inp" name="c" required placeholder="WOLF-26" autocapitalize="characters" autocomplete="off"></label><button class="b go w">Войти в команду</button></form>`))},
 recruit(){S.open=!S.open;if(S.x==='open')S.x='';render();toast(S.open?'Команда появилась в поиске':'Набор закрыт')},
 quit(){open_(S.role==='captain'?'Распустить команду?':'Выйти из команды?',`<p class="note">${S.role==='captain'?'Состав и код приглашения исчезнут.':'Вернуться можно по коду от капитана.'}</p><div class="row"><button class="b" data-a="close">Остаться</button><button class="b bad" data-a="quit2">${S.role==='captain'?'Распустить':'Выйти'}</button></div>`)},
 quit2(){S.role='solo';S.open=false;closeSheet();location.hash='#/teams';render()},
 copy(v){const ok=()=>toast('Скопировано');navigator.clipboard?navigator.clipboard.writeText(v).then(ok,()=>toast(v)):toast(v)},
 stickers(v){open_('Стикеры',`<div class="stks">${[['again','Ещё раз'],['carry','Затащу'],['lag','Лагает'],['laugh','Смешно'],['lobby','В лобби'],['nice','Красиво'],['oops','Упс'],['tilt','Тильт']].map(([s,n])=>`<button data-a="stk" data-v="${v}|${s}" aria-label="${n}">${pic('stickers/'+s+'.webp')}</button>`).join('')}</div>`)},
 stk(v){const[c,s]=v.split('|');say(c,'',s);closeSheet()},
 evt(v){U.ev=+v;render()},
 event(v){const e=evInfo(EVENTS.find(x=>x.id===v));
  open_(e.n,`<div class="evp">${pic(e.img)}</div><dl class="kv evk"><div><dt>Когда</dt><dd>${e.when}</dd></div><div><dt>${e.soon?'Начало':'Статус'}</dt><dd>${e.left}</dd></div></dl><p class="note">${e.d||(e.soon?'Подробности появятся к началу события.':'Событие идёт в игре. Задания и награды смотри в разделе событий PUBG Mobile.')}</p><div class="row evr">${evAct(e)}${e.soon?evBell(e):''}</div>`)},
 evjoin(v){need(()=>{const o=sheet.open;S.remind[v]=!S.remind[v];render();if(o)A.event(v);toast(S.remind[v]?'Ты участвуешь':'Участие отменено')})},
 remind(v){need(()=>{const o=sheet.open;S.remind[v]=!S.remind[v];render();if(o)A.event(v);toast(S.remind[v]?'Напомним за 30 минут':'Напоминание убрано')})},
 serv(){open_('Игровые услуги',`<p class="note">Тренировки, буст и помощь в игре от участников RYVE. Раздел готовится, в прототипе он показан как точка входа.</p><div class="row"><button class="b" data-a="notif">${S.notif?'Уведомления включены':'Сообщить о запуске'}</button></div>`)},
 st(v){const c=ctx();U.dir=v>0?'r':'l';U.sel[c.k+c.m]=c.l[(c.n+ +v+c.l.length)%c.l.length].id;render()},
 sel(v){const c=ctx(),i=c.l.findIndex(x=>x.id===v);U.dir=i>=c.n?'r':'l';U.sel[c.k+c.m]=v;render();const s=$('#stage'),y=s.getBoundingClientRect();if(y.top<0||y.top>innerHeight*.5)scrollTo({top:scrollY+y.top-80,behavior:calm.matches?'auto':'smooth'})},
 qv(v){U.qv[ctx().it.id]=+v;render()}, flt(v){const c=ctx();U.flt[c.k+c.m]=+v;render()}, mode(v){U.mode[ctx().k]=+v;render()},
 add(v){setQ(v,1);render();toast('Добавлено в корзину')},
 q(v){const[k,d]=v.split('|');setQ(k,(S.cart[k]||0)+ +d);render()},
 uq(v){const[k,d]=v.split('|');U.hit=0;setQ(k,(S.cart[k]||0)+ +d);render();if(document.activeElement===document.body){const e=$(`.tl [data-v="${v}"]`)||$(`.tl [data-v="${k}|1"]`);e&&e.focus({preventScroll:true})}},
 uclr(){ucCart().forEach(i=>setQ(i.k,0));render();toast('Выбор очищен')},
 found(v){const[c,i]=v.split('|'),r=route();const C=catOf(r[1],c);const m=C.modes?C.modes.findIndex(x=>x[1].some(y=>y.id===i)):0;U.q='';U.mode[r[1]+'/'+c]=m;const fl=C.modes?C.modes[m][2]:C.flt;if(fl)U.flt[r[1]+'/'+c+m]=fl.length-1;U.sel[r[1]+'/'+c+m]=i;U.hit=C.way?i:0;document.activeElement.blur();$('#q').value='';const h=`#/shop/${r[1]}/${c}`;if(location.hash===h)render();else location.hash=h},
 cond(v){const g=GUIDE[v];open_(g[0],`<p class="gl">${g[1]}</p><ol class="gd">${g[2].map(x=>`<li>${ic(x[0])}<div><b>${x[2]}</b><p>${x[3]}</p></div></li>`).join('')}</ol><p class="gn">${g[3]}</p><button class="b go w" data-a="close">Понятно</button>`,1)},
 battle(){open_('К окончанию битвы',`<p class="note" style="margin-bottom:14px">Отправим 50 000 ПП точно ко времени. Чем ближе к концу, тем выше цена.</p><form data-f="battle"><div class="pay">${BATTLE.map((b,i)=>`<label><input type="radio" name="b" value="${i}"${i?'':' checked'}>${b[0]}<span class="num" style="color:var(--tx);font-weight:600">${rub(b[1])}</span></label>`).join('')}</div><label class="f" style="margin-top:16px">Битва заканчивается, время МСК<input class="inp" type="time" name="t" required value="21:00"></label><button class="b go w">Добавить</button></form>`)},
 calc(){open_('Рассчитать очки',`<form id="calc" data-f="none"><div class="seg" style="display:grid;margin-bottom:16px">${[['solo','Соло'],['team','Команда']].map(([k,n],i)=>`<label class="sg"><input type="radio" name="t" value="${k}"${i?'':' checked'}><span>${n}</span></label>`).join('')}</div><label class="f">Твоя популярность<input class="inp num" name="a" inputmode="numeric" value="130 000"></label><label class="f">Популярность соперника<input class="inp num" name="b" inputmode="numeric" value="20 000"></label></form><dl class="kv card" id="cres" style="margin:0;padding:16px;background:var(--p2);grid-template-columns:1fr 1fr"></dl><p class="note" style="margin-top:12px">Победитель получает свою базу и половину базы соперника</p>`);calcOut()},
 onext(v){const o=S.orders.find(o=>o.id===v);o.st++;render()},
 scn(){open_('Сценарии',`<div class="scn">${SCN.map((s,i)=>`<button data-a="setscn" data-v="${i+1}" aria-pressed="${S.scn===i+1}"><b class="num">${i+1}</b>${s.n}</button>`).join('')}</div>`,1)},
 setscn(v){const n=+v,s=SCN[n-1];Object.assign(S,{scn:n,role:s.r,cups:s.cups||['p-cup'].includes(s.x),rec:s.rec,x:s.x||'',game:'pubg',join:s.x==='joined'?{open:'joined'}:s.x==='ready'?{winter:'ready'}:{},applied:s.x==='pending'?{north:1}:{},notif:s.x==='notify',open:s.x==='open',full:s.x==='full',read:false,games:s.x!=='nogames'});U.day=s.x==='noday'?4:null;if(s.x==='noday'){A.day(4)}else U.wk=0;U.pi=0;closeSheet();if(route()[0]!=='home')location.hash='#/home';render();scrollTo(0,0);toast(n+'. '+s.n)}
};

const hm=()=>new Date().toTimeString().slice(0,5);
function say(c,t,s){need(()=>{(S.sent[c]=S.sent[c]||[]).push([me(),t,hm(),s||'',1]);render()})}
const F={
 none(){}, send(f,v){const t=f.t.value.trim();if(!t)return;f.t.value='';say(v,t)},
 prize(f){S.pid.pubg=f.i.value;closeSheet();S.x='';render();toast('Заявка на приз отправлена')},
 cup(){closeSheet();toast('Черновик сохранён (пример)')},
 team(f){MINE.n=S.tn=esc(f.n.value.trim())||MINE.n;S.role='captain';S.game='pubg';closeSheet();location.hash='#/teams/my';render();toast('Команда создана')},
 code(f){if(f.c.value.trim().toUpperCase()!==MINE.code){let e=$('.err',f);if(!e){e=document.createElement('span');e.className='err';e.setAttribute('role','alert');f.c.after(e)}e.textContent='Такого кода нет. Для примера введи '+MINE.code;return}S.role='member';S.game='pubg';closeSheet();location.hash='#/teams/my';render();toast('Ты в команде')},
 battle(f){S.bt=f.t.value;setQ('pubg/pp/battle@'+f.b.value,1);closeSheet();render();toast('Добавлено, к '+f.t.value+' МСК')},
 pay(){U.err={};for(const g of needs()){if(!/^\d{5,12}$/.test(S.pid[g]||''))U.err[g]=S.pid[g]?'Проверь ID: от 5 до 12 цифр':'Укажи ID, чтобы мы знали, куда отправить';if(g==='ml'&&!/^\d{3,6}$/.test(S.pid.mlz||''))U.err.mlz='Укажи Zone ID, он в скобках рядом с User ID'}
  if(Object.keys(U.err).length){render();const e=$('[aria-invalid]');e&&e.focus();return}
  need(()=>{const o={id:'R-'+(1042+S.orders.length),sum:total(),st:0,items:cart().map(({name,sub,q,p,img})=>({name,sub,q,p,img}))};S.orders.unshift(o);S.cart={};location.hash='#/order/'+o.id})}
};

/* ---------- события ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){if(b.tagName==='A')e.preventDefault();const f=A[b.dataset.a];f&&f(b.dataset.v,b);return}
  if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeSheet()}
  if(U.q&&!e.target.closest('.srch')){U.q='';const q=$('#q');if(q)q.value='';render()}
  if(e.target.closest('.sheet a[href]'))closeSheet()});
sheet.addEventListener('close',()=>{if(guest())U.pend=null});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset.f)return;e.preventDefault();F[f.dataset.f](f,f.dataset.v)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){U.q=t.value;render()}else if(t.dataset.pid){S.pid[t.dataset.pid]=t.value=t.value.replace(/\D/g,'');save()}else if(t.name==='pay'){S.pay=t.value;save()}else if(t.closest('#calc')){if(t.name!=='t'&&t.value)t.value=nf(+t.value.replace(/\D/g,'')||0);calcOut()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&U.q){U.q='';$('#q').value='';render()}
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!sheet.open&&$('#stage')&&!(e.target.closest&&e.target.closest('input'))){e.preventDefault();if(!ctx().build&&ctx().l.length>1)A.st(e.key==='ArrowRight'?1:-1)}});
/* у прокручиваемой строки номиналов край тает, пока есть что листать */
function edge(){const t=$('.tl');t&&t.classList.toggle('ov',t.scrollLeft+t.clientWidth<t.scrollWidth-4)}
document.addEventListener('scroll',e=>{if(e.target.className&&String(e.target.className).startsWith('tl'))edge()},true);addEventListener('resize',edge);
/* колесо мыши листает номиналы вбок */
document.addEventListener('wheel',e=>{const t=e.target.closest('.tl');if(t&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&t.scrollWidth>t.clientWidth+2){t.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
let sx=null;document.addEventListener('pointerdown',e=>{sx=e.target.closest('.stg,.promo')?{x:e.clientX,y:e.clientY,p:!!e.target.closest('.promo')}:null});
let swiped=0;document.addEventListener('pointerup',e=>{if(!sx)return;const d=e.clientX-sx.x;if(Math.abs(d)>40&&Math.abs(d)>Math.abs(e.clientY-sx.y)*1.3){swiped=Date.now();if(sx.p){if(promos().length>1)A.pr(d<0?1:-1)}else if(!ctx().build&&ctx().l.length>1)A.st(d<0?1:-1)}sx=null});
document.addEventListener('click',e=>{if(Date.now()-swiped<250){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('dragstart',e=>{if(e.target.closest('.promo,.stg'))e.preventDefault()});
if(matchMedia('(hover:hover)').matches&&!calm.matches)document.addEventListener('pointermove',e=>{const h=e.target.closest&&e.target.closest('.hero,.sbig');if(!h)return;const r=h.getBoundingClientRect();h.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*-14+'px');h.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*-6+'px')});
let pt;function tick(){clearInterval(pt);if(calm.matches)return;pt=setInterval(()=>{const p=$('.promo');if(!p||document.hidden||sheet.open||p.matches(':hover,:focus-within')||promos().length<2)return;U.pi=(U.pi+1)%promos().length;render()},7000)}
addEventListener('hashchange',onRoute);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(render,200)});

/* ---------- заставка ---------- */
(function(){const el=$('#intro'),v=$('video',el);let seen=0;try{seen=sessionStorage.getItem('intro');sessionStorage.setItem('intro',1)}catch(e){}
  if(seen||calm.matches){el.remove();return}el.hidden=false;let t;const end=()=>{clearTimeout(t);el.classList.add('out');setTimeout(()=>el.remove(),400)};t=setTimeout(end,7000);v.onended=end;v.onerror=end;$('button',el).onclick=end;const p=v.play();p&&p.catch(end)})();
onRoute();tick();
