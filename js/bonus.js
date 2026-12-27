/* RYVE ARENA: бонусы, розыгрыши, проверка контента и честная игра.
   Правила начисления те же, что на действующем сайте: 1 бонус = 1 ₽, кешбэк 3, 4, 5 и 7 процентов. */
'use strict';
const TIERS=[['Start',0,3],['Pro',5000,4],['Elite',15000,5],['Legend',50000,7]];
const SKINS=[['ame','Аметистовая арена',['#B56BFF','#5B21B6'],40],['ion','Ионный поток',['#5CC8FF','#1D4ED8'],35],['sun','Солнечный импульс',['#FFC15C','#D9480F'],25],
 ['lime','Лаймовая энергия',['#CEFF43','#4D7C0F'],0,'Открыто сразу'],['fire','Огненная серия',['#FF8A5C','#B91C1C'],0,'Семь дней подряд'],['one','Первый свет',['#F7F9FF','#64748B'],0,'Один турнир'],['duo','Вместе сильнее',['#7CF5C4','#0F766E'],0,'Командный турнир']];
const BO0=()=>({bal:64,paid:0,str:0,last:0,sp:1,got:['lime'],on:'',log:[['Друг Kite сделал первую покупку',64,'user']],code:{},gv:{}});
const bo=()=>S.bo=S.bo||BO0();
const tierOf=p=>TIERS.reduce((r,t,i)=>p>=t[1]?i:r,0);
const bon=n=>{const r=Math.round(n*100)/100;return(r%1?r.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}):nf(r)).replace(/[\u00a0\u202f]/g,' ')};
const bonW=n=>bon(n)+' '+(n%1?'бонуса':pl(n,'бонус','бонуса','бонусов').split(' ')[1]);
/* сколько бонусов спишем с заказа */
const bonUse=()=>!guest()&&S.bon?Math.min(bo().bal,total()-dsc()):0;
const toPay=()=>Math.round((total()-dsc()-bonUse())*100)/100;
const boLog=(t,n,i)=>{const b=bo();b.bal=Math.round((b.bal+n)*100)/100;b.log.unshift([t,n,i])};
/* кешбэк считается от части, оплаченной деньгами, по уровню до этой покупки */
const boPaid=o=>{if(o.cb!=null)return;const b=bo(),m=o.sum-(o.bon||0),t=TIERS[tierOf(b.paid)];o.cb=Math.floor(m*t[2])/100;b.paid=Math.round((b.paid+m)*100)/100;if(o.cb)boLog('Кешбэк '+t[2]+'% за заказ '+o.id,o.cb,'cart')};
const boPay=()=>{const b=guest()?0:bo().bal;if(!b)return`<p class="bcb">${ic('gift')}<span>Вернём <b class="num">${bonW(Math.floor((total()-dsc())*(guest()?3:TIERS[tierOf(bo().paid)][2]))/100)}</b> после оплаты</span></p>`;
 return`<div class="bsw"><span>${ic('gift')}</span><div><b>Списать бонусы</b><small>Есть ${bon(b)}, 1 бонус = 1 ₽</small></div>${sw('busebon','',!!S.bon,'Списать бонусы')}</div>${toPay()?`<p class="bcb"><span>Вернём <b class="num">${bonW(Math.floor(toPay()*TIERS[tierOf(bo().paid)][2])/100)}</b> после оплаты</span></p>`:''}`};
const DAY=864e5, dayLeft=()=>Math.max(0,bo().last+DAY-Date.now());
const hms=t=>{const s=Math.ceil(t/1000);return[s/3600|0,(s/60|0)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
const wheelL=()=>SKINS.filter(s=>s[3]&&!bo().got.includes(s[0]));
const wheelBg=l=>{const n=l.reduce((s,x)=>s+x[3],0);let a=0;return l.length?`conic-gradient(${l.map(x=>{const f=a;a+=x[3]/n*360;return`${x[2][1]} ${f}deg,${x[2][0]} ${(f+a)/2}deg,${x[2][1]} ${a}deg`}).join(',')})`:'var(--p3)'};
let spinA=0,spinning=false;
/* бонусы, розыгрыши и сезон живут рядом, между ними одна строка вкладок */
const gfL=()=>EVENTS.filter(e=>e.gf&&evSee(e)).map(evInfo).sort((a,b)=>(S.by&&b.org===S.by)-(S.by&&a.org===S.by)||a.f-b.f);
const bnHead=on=>{const n=gfL().filter(e=>!e.over).length;return`<div class="ph lgh bnh"><a class="ib box" href="${U.bFrom||'#/shop'}" aria-label="Назад">${ic('l')}</a><div class="lgt">${[['bonus','Бонусы'],['bonus/gifts','Розыгрыши',n],...(secOn('friends')?[['bonus/friends','Друзья',guest()?0:rfOpen().length]]:[])].map(([k,t,q],i)=>i===on?`<h1>${t}</h1>`:`<a class="h1b" href="#/${k}">${t}${q?`<sup class="num">${q}</sup>`:''}</a>`).join('')}</div></div>`};
/* главный розыгрыш крупно, остальные строкой под ним */
const gfTop=()=>{const l=gfL().filter(e=>!e.over),f=l[0];if(!f)return'';const n=guest()?0:tick(f.id).length;return`<section class="bzg" data-key="bzg-${f.id}">${pic(f.img)}<div class="bzg-t"><span class="bzk">${ic('gift')}${f.org?ORGS[f.org].n+', для своих':'Розыгрыш для всех'}</span><h2>${f.n}</h2><p>${f.left}, участие бесплатное</p><span class="b ${n?'on':'go'}">${n?ic('ok')+'Ты участвуешь':'Участвовать'}</span></div><a class="open" href="#/events/${f.id}" aria-label="${esc(f.n)}"></a></section>`};
/* розыгрыш строкой: на странице бонусов */
const gfRow=e=>{const n=guest()?0:tick(e.id).length;return`<article class="card gfr" data-key="gr-${e.id}">${pic(e.img)}<div><small>${e.org?ORGS[e.org].n+', для своих':'Для всех'}</small><b>${e.n}</b><span>${e.left}</span></div>${n?`<span class="b s on">${ic('ok')}${pl(n,'билет','билета','билетов')}</span>`:'<span class="b s go">Участвовать</span>'}<a class="open" href="#/events/${e.id}" aria-label="${esc(e.n)}"></a></article>`};
const gfStrip=()=>{const l=gfL().filter(e=>!e.over).slice(0,2);return l.length?`<div class="sec"><h2>Розыгрыши идут сейчас</h2><a class="lnk" href="#/bonus/gifts">Все${ic('r')}</a></div><div class="gfrs n${l.length}">${l.map(gfRow).join('')}</div>`:''};
/* оформление, которое сейчас можно получить */
const skL=()=>secOn('wheel')?SKINS:SKINS.filter(s=>bo().got.includes(s[0])||!s[3]&&s[0]!=='fire');
function bonusPage(r){
 if(r[1]==='gifts')return giftsPage();if(r[1]==='friends'&&secOn('friends'))return friendsPage();
 if(guest())return`${bnHead(0)}<div class="bz1"><section class="bzb"><div class="bzb-t"><small>Бонусы RYVE ARENA</small><h2>Возвращаем до 7% с покупок</h2><p>1 бонус = 1 ₽. Бонусами можно оплатить заказ целиком</p><button class="b go" data-a="login">Войти и копить</button></div></section>${gfTop()}</div><div class="tir">${TIERS.map(t=>`<div class="card"><small>${t[0]}</small><b class="num">${t[2]}%</b><span>${t[1]?'от '+rub(t[1]):'сразу'}</span></div>`).join('')}</div>`;
 const b=bo(),i=tierOf(b.paid),t=TIERS[i],nx=TIERS[i+1],w=wheelL(),left=dayLeft(),pr=nx?(b.paid-t[1])/(nx[1]-t[1])*100:100,won=Math.min(b.str%7||(b.str?7:0),7);
 const mo=gfL().filter(e=>!e.over).slice(1,3);
 return`${bnHead(0)}
 <div class="bz1"><section class="bzb"><div class="bzb-t"><small>На счёте</small><strong class="num">${bon(b.bal)}</strong><p>1 бонус = 1 ₽ в магазине</p><a class="b go" href="#/shop">Потратить</a></div>
 <div class="bzl"><p><b>${t[0]}</b><i>кешбэк ${t[2]}%</i>${nx?`<span>До ${nx[0]} ещё ${rub(nx[1]-b.paid)}</span>`:'<span>Высший уровень</span>'}</p><ol style="--f:${(i+pr/100)/(TIERS.length-1)}">${TIERS.map((x,k)=>`<li class="${k<i?'d':k===i?'c':''}"${k===i?' aria-current="step"':''}><b class="num">${x[2]}%</b><small>${x[0]}</small></li>`).join('')}</ol></div></section>${gfTop()}</div>
 ${mo.length?`<div class="gfrs n${mo.length}">${mo.map(gfRow).join('')}</div>`:''}
 ${secOn('wheel')?`<div class="bg2 bz2"><section class="card pane bzd"><h2>Бонус дня</h2><p class="note">Каждый день попытка в колесе. За семь дней подряд рамка «Огненная серия».</p>
 <ol class="stk" aria-label="Серия: ${won} из 7">${[1,2,3,4,5,6,7].map(k=>`<li class="${k<=won?'d':k===won+1&&!left?'c':''}">${k<=won?ic('ok'):k===7?ic('gift'):`<b class="num">${k}</b>`}<small>${k===7?'Рамка':k===won+1&&!left?'Сегодня':'День'}</small></li>`).join('')}</ol>
 ${left?`<button class="b w" disabled>Следующий через <span class="num" id="bleft">${hms(left)}</span></button><button class="lnk" data-a="bday">Прошёл день (пример)</button>`:`<button class="b go w" data-a="bget">Забрать попытку</button>`}</section>
 <section class="card pane whl"><h2>Колесо оформления</h2><div class="wh" data-keep data-key="wh${w.length}"><i id="wheel" style="background:${wheelBg(w)};rotate:${spinA}deg"></i><u></u><span>${ic(w.length?'gift':'ok')}</span></div>
 <ul class="whk">${SKINS.filter(s=>s[3]).map(s=>{const n=w.reduce((a,x)=>a+x[3],0),h=b.got.includes(s[0]);return`<li><i style="background:${s[2][0]}"></i>${s[1]}<span class="num">${h?'есть':Math.round(s[3]/n*100)+'%'}</span></li>`}).join('')}</ul>
 ${w.length?`<button class="b ${b.sp?'go':''} w" data-a="bspin"${b.sp?'':' disabled'}>${b.sp?'Крутить, '+pl(b.sp,'попытка','попытки','попыток'):'Попыток нет'}</button>`:'<p class="note">Все оформления колеса уже твои.</p>'}</section><div class="bzr">`:'<div class="bg2 bz3">'}${secOn('friends')?`<section class="card pane"><h2>Приглашай друзей</h2><p class="note">Другу скидка ${RFD}% на первую покупку, тебе бонусы и рамки.</p><a class="b w" href="#/bonus/friends">${ic('team')}Пригласить</a></section>`:''}<section class="card pane"><h2>Промокод</h2><p class="note">Открывает оформление. Для примера введи RYVE2026.</p><form class="pcf" data-f="promo"><input class="inp" name="c" required maxlength="20" placeholder="Промокод" aria-label="Промокод" autocomplete="off" autocapitalize="characters"><button class="b go">Применить</button></form></section>${secOn('wheel')?'</div>':''}</div>
 <section class="card pane"><div class="phd"><h2>Оформление профиля</h2><span class="note num">${b.got.length} из ${skL().length}</span></div><div class="skn">${[...skL()].sort((x,y)=>(b.on===y[0])-(b.on===x[0])||b.got.includes(y[0])-b.got.includes(x[0])).map(s=>{const h=b.got.includes(s[0]),on=b.on===s[0];return`<button class="${h?'':'lk'}" data-a="bskin" data-v="${s[0]}" aria-pressed="${on}"${h?'':' disabled'}><span class="rg" style="--a:${s[2][0]};--z:${s[2][1]}">${pic('brand/player.webp')}</span><b>${s[1]}</b><small>${on?'Надето':h?'Надеть':s[3]?'В колесе':s[4]}</small></button>`}).join('')}</div></section>
 <section class="card pane"><h2>История</h2>${b.log.length?`<ul class="list">${b.log.slice(0,U.bAll?999:6).map(x=>`<li>${ic(x[2])}<span class="g">${x[0]}</span><b class="num ${x[1]>0?'plus':''}">${x[1]>0?'+':'−'}${bon(Math.abs(x[1]))}</b></li>`).join('')}</ul>${b.log.length>6?`<button class="b w" style="margin-top:14px" data-a="ball">${U.bAll?'Свернуть':'Показать ещё'}</button>`:''}`:'<p class="note">Здесь появятся начисления и списания</p>'}</section>`}
setInterval(()=>{const e=document.getElementById('bleft');if(!e)return;const l=dayLeft();if(l)e.textContent=hms(l);else render()},1000);

/* ---------- розыгрыши ---------- */
const tick=id=>(bo().gv[id]||{t:[]}).t;
const mskDay=()=>Math.floor((Date.now()+108e5)/DAY);
const newT=()=>1000+Math.floor(Math.random()*9000);
const giftC=e=>{const n=guest()?0:tick(e.id).length;return`<article class="tc ec gf" data-key="g-${e.id}"><div class="tc-i">${pic(e.img)}</div><div class="tc-b"><h3>${e.n}</h3><p class="tm-w">${e.over?'Победители названы':e.left}</p><p class="ab2">${e.gf.tk?'Билет каждый день':'Один бесплатный билет'}</p></div><a class="open" href="#/events/${e.id}" aria-label="${esc(e.n)}"></a><div class="tc-f">${e.over?'<span class="b s">Кто выиграл</span>':!evSee(e)?`<span class="b s">${ic('lock')}Для своих</span>`:n?`<span class="b s on">${ic('ok')}${pl(n,'билет','билета','билетов')}</span>`:'<span class="b s go">Участвовать</span>'}</div></article>`};
/* общие розыгрыши проводит RYVE ARENA. Розыгрыши организатора здесь видят только те, кого он привёл */
function giftsPage(){const l=gfL(),on=l.filter(e=>!e.over),a=on.filter(e=>!e.org),m=on.filter(e=>e.org),p=l.filter(e=>e.over),f=a[0],o=S.by&&!guest()&&ORGS[S.by],n=f&&!guest()?tick(f.id).length:0;
 return bnHead(1)+(f?`<section class="gfh" data-key="gfh-${f.id}">${pic(f.img,'','cbl')}${pic(f.img,'','gfp')}<div><small>${f.left}</small><h2>${f.n}</h2><p>${pl(f.gf.w,'победитель','победителя','победителей')}, участие бесплатное, покупать ничего не нужно</p><span class="b ${n?'on':'go'}">${n?ic('ok')+'Ты участвуешь':'Участвовать'}</span></div><a class="open" href="#/events/${f.id}" aria-label="${esc(f.n)}"></a></section>`:'')
 +(a.length>1?`<div class="sec"><h2>Ещё розыгрыши</h2></div><div class="gfrs n${Math.min(2,a.length-1)}">${a.slice(1).map(gfRow).join('')}</div>`:'')
 +(!secOn('orgs')?'':o?`<div class="sec"><h2>От ${o.n}, для своих</h2><a class="lnk" href="#/o/${S.by}">Страница${ic('r')}</a></div>`+(m.length?`<div class="gfrs n${Math.min(2,m.length)}">${m.map(gfRow).join('')}</div>`:`<p class="note">Сейчас розыгрышей нет. Новый появится здесь и придёт в уведомления.</p>`)
 :canBy()?`<section class="card own1 owc">${ic('gift')}<div class="g"><b>Пришёл от организатора?</b><p class="note">Введи его код, и здесь появятся розыгрыши только для своих. Код вводится один раз: 14 дней после регистрации и до первой покупки.</p></div><form data-f="bycode" class="byf"><input class="inp" name="c" required maxlength="20" placeholder="Код организатора" aria-label="Код организатора" autocapitalize="characters" autocomplete="off"><button class="b go">Применить</button></form></section>`:'')
 +(p.length?`<div class="sec"><h2>Прошедшие</h2></div><div class="gfrs n${Math.min(2,p.length)}">${p.map(e=>`<article class="card gfr" data-key="gr-${e.id}">${pic(e.img)}<div><small>Завершён</small><b>${e.n}</b><span>Участников: ${nf(e.gf.n)}</span></div><span class="b s">Кто выиграл</span><a class="open" href="#/events/${e.id}" aria-label="${esc(e.n)}"></a></article>`).join('')}</div>`:'')}
const giftBox=e=>{const g=e.gf,t=guest()?[]:tick(e.id),max=g.tk||1,day=(bo().gv[e.id]||{}).d===mskDay();
 if(e.over)return`<h2>Победители</h2><ul class="list">${g.win.map(w=>`<li>${ini(w[0],w[1])}<span class="g">${w[0]}<small>Билет ${w[2]}</small></span><span class="note">${w[3]?'Приз выдан':'Выдаём'}</span></li>`).join('')}</ul><p class="note" style="margin-top:14px">Участников: ${nf(g.n)}. Итог сохранён, повторного выбора не будет.</p>`;
 if(!evSee(e)){const o=ORGS[e.org];return`<h2>Розыгрыш для своих</h2><p class="note" style="margin-bottom:14px">Участвуют игроки, которые пришли от ${o.n}. ${canBy()||guest()?'Прими приглашение, и билет откроется.':'Общие розыгрыши RYVE ARENA доступны всем.'}</p>${canBy()||guest()?`<a class="b go w" href="#/invite/${e.org}">Принять приглашение</a>`:'<a class="b go w" href="#/bonus/gifts">Общие розыгрыши</a>'}`}
 return`<h2>${t.length?'Ты участвуешь':'Бесплатный билет'}</h2><p class="note" style="margin-bottom:14px">${g.tk?`Билет за участие и ещё один каждый день, до ${g.tk}. Больше билетов, больше шансов.`:'Один билет на аккаунт, шансы у всех одинаковые.'}</p>${t.length?`<div class="tkn">${t.map(n=>`<span class="num">${n}</span>`).join('')}</div>`:''}
 ${!t.length||g.tk&&!day&&t.length<max?`<button class="b go w" data-a="gvin" data-v="${e.id}">${guest()?'Войти и участвовать':t.length?'Взять билет дня':'Участвовать'}</button>`:g.tk&&t.length<max?'<button class="b w" disabled>Следующий билет завтра</button>':''}
 ${t.length?`<button class="lnk" data-a="gvout" data-v="${e.id}">Отказаться от участия</button>`:''}`};

/* ---------- страница события ---------- */
function eventPage(id){const x=EVENTS.find(x=>x.id===id);if(!x)return`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Событие не найдено','Возможно, оно уже закончилось','<a class="b go" href="#/events">Все события</a>')}</div>`;
 const e=evInfo(x),st=e.gf?(e.gf.tk?['Нажми «Участвовать» и получи первый билет','Заходи каждый день за новым билетом',`${dm(e.f)} назовём ${pl(e.gf.w,'победителя','победителей','победителей')} на этой странице`]:['Нажми «Участвовать» и получи билет',`${dm(e.f)} назовём ${pl(e.gf.w,'победителя','победителей','победителей')} на этой странице`,'Напишем победителю на сайте и в Telegram, если он подключён'])
  :e.ty==='cup'?['Открой страницу турнира и подай заявку','Подтверди участие за 30 минут до старта','Зайди в комнату по коду из матча']
  :['Обнови PUBG Mobile и открой раздел событий','Выполни задания, пока событие идёт',e.go?'Нужные товары есть в магазине RYVE ARENA':'Забери награды в игре до окончания'];
 const more=EVENTS.filter(y=>y.id!==id&&evSee(y)).map(evInfo).filter(y=>!y.over).sort((a,b)=>(b.ty===e.ty)-(a.ty===e.ty)).slice(0,3);
 return`<section class="cupage evpg">${pic(e.img,"","cbl")}${pic(e.img)}<a class="ib" href="${U.eFrom||'#/events'}" aria-label="Назад">${ic('l')}</a><h1>${e.n}</h1><div class="meta">${e.k==='RYVE ARENA'&&!e.g?'':`<span>${gi(e.g||'pubg')}${gname(e.g||'pubg')}</span>`}<span>${ic('cal')}${e.when}</span><span>${ic('clock')}${e.over?'Завершено':e.left}</span></div></section>
 <div class="two"><div><section class="card pane"><h2>О событии</h2><p class="evtx">${e.d||(e.soon?'Подробности появятся к началу.':'Событие идёт в игре. Полный список заданий и наград смотри в разделе событий PUBG Mobile.')}</p></section>
 ${e.over?'':`<section class="card pane"><h2>Как участвовать</h2><ol class="how">${st.map((s,i)=>`<li><b class="num">${i+1}</b>${s}</li>`).join('')}</ol></section>`}
 ${e.gf?`<section class="card pane"><h2>Правила</h2><ul class="list">${['Участие бесплатное, покупка не нужна','Один человек, один аккаунт','Победителей выбирает случайный номер билета','Приз выдаём в течение трёх дней'].map(s=>`<li>${ic('ok')}<span class="g">${s}</span></li>`).join('')}</ul></section>`:''}</div>
 <aside class="card pane side">${e.gf?giftBox(e):`<dl class="kv evk" style="margin-top:0"><div><dt>Где</dt><dd>${e.k==='RYVE ARENA'?'RYVE ARENA':e.k}</dd></div><div><dt>${e.soon?'Начало':'Статус'}</dt><dd>${e.over?'Завершено':e.left}</dd></div></dl>${evAct(e)||e.soon?`<div class="row">${evAct(e)}${e.soon?evBell(e):''}</div>`:''}`}<div class="alinks"><button class="lnk" data-a="share" data-v="#/events/${id}">${ic('copy')}Скопировать ссылку</button><a class="lnk" href="#/help/new">${ic('help')}Вопрос по событию</a></div></aside></div>
 <div class="sec"><h2>Ещё события</h2><a class="lnk" href="#/events">Все${ic('r')}</a></div><div class="tcg">${more.map(evC).join('')}</div>`}

/* ---------- проверка контента ----------
   В прототипе работает упрощённая проверка прямо в браузере: слова в тексте и доля открытой кожи на снимке.
   На рабочем сервисе её место занимает модель на сервере, порядок шагов и экраны остаются такими же. */
const Guard={
 bad:/(порно|porn|(^|[^а-яё])(кибер)?секс(?!т)|(^|[^а-яё])интим|эскорт|escort|nude|нюдс|обнаж|голые|голая|onlyfans|18\s?\+|xxx|проститу|стриптиз|наркот|закладк)/i,
 out:/(t\.me\/|wa\.me|https?:\/\/|\+?\d[\d\s()-]{9,}\d|переведи на карту|мимо сайта)/i,
 text(s){return this.bad.test(s)?'Такое публиковать нельзя: в тексте есть сексуальный или запрещённый контент':this.out.test(s)?'Убери ссылки и телефоны: договариваться и платить можно только внутри RYVE ARENA':''},
 /* доля пикселей цвета кожи в центре кадра; спорный снимок уходит человеку, сам сайт за него не решает */
 skin(src){const n=64,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let k=0,a=0;
  for(let j=6;j<n-6;j++)for(let i=6;i<n-6;i++){const o=(j*n+i)*4,r=d[o],g=d[o+1],b=d[o+2],cb=128-.169*r-.331*g+.5*b,cr=128+.5*r-.419*g-.081*b;const q=(j*n+i+1)*4,v=((j+1)*n+i)*4,L=r+g+b,s=(r-Math.min(g,b))/(r||1);a++;/* ровная кожа, а не песок, дерево или металл: важны и оттенок, и гладкость */
   if(r>80&&s>.14&&s<.56&&cr>138&&cr<168&&cb>92&&cb<124&&g>=b*.98&&Math.abs(L-d[q]-d[q+1]-d[q+2])<24&&Math.abs(L-d[v]-d[v+1]-d[v+2])<24)k++}return k/a},
 thumb(src){const w=src.width||src.videoWidth,h=src.height||src.videoHeight,k=Math.min(1,240/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,w*k);c.height=Math.max(1,h*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)},
 hold(src,where){S.mq=S.mq||[];S.mq.unshift({id:'M-'+(201+S.mq.length),k:'photo',src:this.thumb(src),n:'Фото: '+where,by:me(),st:0});S.mq.length=Math.min(S.mq.length,12)},
 /* true: можно показывать, false: снимок ушёл на ручную проверку */
 img(src,where){let s=0;try{s=this.skin(src)}catch(e){return true}if(s<.42)return true;this.hold(src,where);return false},
 async file(f,where){if(!f.type.startsWith('image/'))return true;try{return this.img(await createImageBitmap(f),where)}catch(e){return null}}
};
const HELD='Фото отправили модератору. Покажем его после проверки';
const MST=['На проверке','Опубликовано','Отклонено'];

/* ---------- честная игра ---------- */
const FAIR=[['user','Один человек, один аккаунт','Аккаунт привязан к способу входа и игровому ID. Новый аккаунт с тем же ID или устройством увидит судья.'],['img','Результат со снимком','К счёту прикладывают снимок итогов. В призовых матчах судья может запросить запись экрана.'],['poll','Необычные результаты','Сравниваем игру с прошлой статистикой и показываем судье резкие отличия. Сами по себе они не наказание.'],['shield','Решает судья','Судья смотрит запись, снимки и жалобы, выслушивает игрока и только потом принимает решение.']];
const PEN=[['Помеха или спорная ситуация','Предупреждение'],['Второй аккаунт, чужой ID, договорной матч','Снятие с турнира, 30 дней без призовых матчей'],['Читы, макросы, изменённый клиент','Бессрочный запрет на турниры, приз уходит следующему']];
const CHEAT=['Помогает целиться','Видит сквозь стены','Второй аккаунт или чужой ID','Играют заодно','Другое'];
const ACST=['На рассмотрении','Ждём запись от игрока','Нарушение подтверждено','Нарушения нет'];
const trust=()=>[['Вход подтверждён',true],['PUBG ID указан',/^\d{5,12}$/.test(S.pid.pubg||'')],['Steam привязан',!!S.ln.steam],['Есть сыгранный турнир',Object.values(S.mt).some(m=>m.s>=4)||S.x==='result'],['Нет нарушений',true]];
const acL=()=>S.ac=S.ac||[{id:'A-101',who:'Drax',why:'Необычный результат',d:'19 фрагов на карте при среднем 6. К результату не приложен снимок.',cup:'Открытый кубок RYVE ARENA',sig:['Фрагов втрое больше обычного','Нет снимка итогов','Аккаунту 4 дня'],st:0},{id:'A-100',who:'Lumen',why:'Второй аккаунт',d:'PUBG ID совпал с аккаунтом Nox, который снят с прошлого турнира.',cup:'Дуэли RYVE ARENA',sig:['Совпал игровой ID','Вход с того же устройства'],st:0}];
function fairPage(){const t=guest()?[]:trust(),n=t.filter(x=>x[1]).length,my=guest()?[]:acL().filter(a=>a.by===me());
 return`<div class="ph"><a class="ib box" href="${U.fFrom||'#/cups'}" aria-label="Назад">${ic('l')}</a><h1>Честная игра</h1></div>
 <div class="two" style="margin-top:0"><div><section class="card pane"><div class="fg">${FAIR.map(f=>`<div><span>${ic(f[0])}</span><b>${f[1]}</b><p>${f[2]}</p></div>`).join('')}</div></section>
 <section class="card pane"><h2>Что бывает за нарушения</h2><ul class="list">${PEN.map(p=>`<li><span class="g">${p[0]}<small>${p[1]}</small></span></li>`).join('')}</ul><p class="note" style="margin-top:14px">Решение можно обжаловать за три дня. Жалобу смотрит другой судья.</p></section></div>
 <aside>${guest()?'':`<section class="card pane"><h2>Твой уровень доверия</h2><div class="trs" aria-label="Выполнено ${n} из ${t.length}">${t.map((x,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div><ul class="list">${t.map(x=>`<li>${ic(x[1]?'ok':'clock')}<span class="g">${x[0]}</span></li>`).join('')}</ul>${t[1][1]?'':'<a class="b w" style="margin-top:14px" href="#/profile/settings">Указать PUBG ID</a>'}</section>`}
 ${my.length?`<section class="card pane"><h2>Мои жалобы</h2><ul class="list">${my.map(a=>`<li><span class="g">${esc(a.who)}: ${a.why.toLowerCase()}<small>${a.id}, ${ACST[a.st].toLowerCase()}</small></span></li>`).join('')}</ul></section>`:''}
 <section class="card pane"><h2>Заметил нечестную игру?</h2><p class="note" style="margin-bottom:14px">Опиши момент и приложи запись. Имя заявителя игрок не увидит.</p><button class="b go w" data-a="cheat">Сообщить судье</button></section></aside></div>`}
/* рабочее место судьи и модератора */
function controlPage(r){if(guest())return`<div style="margin-top:26px">${empty('brand/guest-chat.webp','Раздел для судьи и модератора','Войди, чтобы открыть очередь','<button class="b go" data-a="login">Войти</button>')}</div>`;const t=r[1]==='photo'?'photo':'fair',q=S.mq||[],a=acL(),n1=a.filter(x=>x.st<2).length,n2=q.filter(x=>!x.st).length;
 return`<div class="ph"><a class="ib box" href="#/profile" aria-label="В профиль">${ic('l')}</a><h1>Проверка</h1></div><nav class="seg ctl" aria-label="Очереди"><a href="#/control"${t==='fair'?' aria-current="page"':''}>Честная игра<small>${n1}</small></a><a href="#/control/photo"${t==='photo'?' aria-current="page"':''}>Фото и объявления<small>${n2}</small></a></nav>
 ${t==='fair'?`<div class="tmg">${a.map(x=>`<article class="card acs" data-key="${x.id}"><div class="tm-h">${ini(x.who,'#475569')}<div><h3>${esc(x.who)}</h3><p>${x.why}</p></div></div><p class="ab3">${esc(x.d)}</p><ul class="fxs">${x.sig.map(s=>`<li>${s}</li>`).join('')}</ul><p class="acst s${x.st}">${ACST[x.st]}</p>${x.st<2?`<div class="acb">${x.st?'':`<button class="b s" data-a="acset" data-v="${x.id}|1">Запросить запись</button>`}<button class="b s" data-a="acset" data-v="${x.id}|3">Нарушения нет</button><button class="b s bad" data-a="acset" data-v="${x.id}|2">Снять с турнира</button></div>`:`<button class="lnk" data-a="acset" data-v="${x.id}|0">Пересмотреть</button>`}</article>`).join('')}</div>`
 :q.length?`<div class="tmg">${q.map(x=>`<article class="card acs" data-key="${x.id}">${x.src?`<button class="blr ${U.see===x.id?'see':''}" data-a="msee" data-v="${x.id}" aria-label="${U.see===x.id?'Скрыть':'Показать'} снимок"><img src="${x.src}" alt=""><span>${ic('eye')}Показать</span></button>`:''}<h3>${esc(x.n)}</h3><p class="ab3">${x.d?esc(x.d)+'. ':''}Автор ${esc(x.by)}, ${x.id}</p><p class="acst s${[0,3,2][x.st]}">${MST[x.st]}</p>${x.st?'':`<div class="acb"><button class="b s go" data-a="mset" data-v="${x.id}|1">Разрешить</button><button class="b s bad" data-a="mset" data-v="${x.id}|2">Отклонить</button></div>`}</article>`).join('')}</div>`:empty('brand/store-search-empty.webp','Очередь пуста','Сюда приходят спорные фото из чатов и обращений, а также новые объявления об услугах')}`}

const A3={
 busebon(){S.bon=!S.bon;render()}, ball(){U.bAll=!U.bAll;render()},
 bget(){const b=bo(),n=Date.now();if(dayLeft())return;b.str=b.last&&n-b.last<2*DAY?b.str+1:1;b.last=n;b.sp++;if(b.str>=7&&!b.got.includes('fire')){b.got.push('fire');toast('Серия собрана, рамка твоя')}else toast('Попытка добавлена');render()},
 bday(){bo().last-=DAY;render()},
 bspin(){const b=bo(),l=wheelL(),w=document.getElementById('wheel');if(!b.sp||!l.length||spinning||!w)return;const n=l.reduce((s,x)=>s+x[3],0);let r=Math.random()*n,a=0,p=l[0];for(const x of l){if(r<x[3]){p=x;break}r-=x[3];a+=x[3]}
  const mid=(a+p[3]*(.25+Math.random()*.5))/n*360,turn=(calm.matches?0:5)*360,to=spinA+turn+((360-mid-spinA%360)%360+360)%360;spinning=true;b.sp--;b.got.push(p[0]);save();w.style.rotate=to+'deg';
  setTimeout(()=>{spinning=false;spinA=0;render();open_('Новое оформление',`<div class="wonb"><span class="rg xl" style="--a:${p[2][0]};--z:${p[2][1]}">${pic('brand/player.webp')}</span><h3>${p[1]}</h3><button class="b go w" data-a="bskin" data-v="${p[0]}">Надеть</button></div>`)},calm.matches?50:4300)},
 bskin(v){const b=bo();b.on=b.on===v?'':v;closeSheet();render();toast(b.on?'Оформление надето':'Оформление снято')},
 gvin(v){need(()=>{if(!evSee(EVENTS.find(e=>e.id===v)))return render();const b=bo(),g=b.gv[v]=b.gv[v]||{t:[]};g.t.push(newT());g.d=mskDay();S.remind[v]=true;render();toast(g.t.length>1?'Билет дня твой':'Ты участвуешь')})},
 gvout(v){delete bo().gv[v];S.remind[v]=false;render();toast('Участие отменено')},
 snd(){U.snp=!U.snp;render()}, sndm(){S.snd=S.snd?0:1;volSet();render()},
 cheat(v){need(()=>open_('Сообщить о нарушении',`<form data-f="cheat" data-v="${v||''}"><label class="f">Ник игрока<input class="inp" name="w" required maxlength="24" autocomplete="off" placeholder="Например, Kite"></label><label class="f">Что случилось<select class="inp" name="r">${CHEAT.map(c=>`<option>${c}</option>`).join('')}</select></label><label class="f">Когда и как<textarea class="inp" name="d" rows="3" required maxlength="600" placeholder="Карта, минута, что заметил"></textarea></label>${attUI()}<button class="b go w">Отправить судье</button></form>`))},
 acset(v){const[i,s]=v.split('|'),a=acL().find(x=>x.id===i);a.st=+s;render();toast(ACST[a.st])},
 mset(v){const[i,s]=v.split('|');S.mq.find(x=>x.id===i).st=+s;render();toast(MST[s])}, msee(v){U.see=U.see===v?'':v;render()}
};
const F3={
 promo(f){const c=f.c.value.trim().toUpperCase(),b=bo();if(c!=='RYVE2026')return toast('Такого промокода нет');if(b.code[c])return toast('Этот промокод уже применён');b.code[c]=1;const p=wheelL()[0];if(p){b.got.push(p[0]);toast('Открыто: '+p[1])}else toast('Всё оформление уже открыто');f.reset();render()},
 cheat(f,v){const c=cupBy(v),n=FILES.length;acL().unshift({id:'A-'+(102+S.ac.filter(a=>a.by).length),who:f.w.value.trim(),why:f.r.value,d:f.d.value.trim(),cup:c?c.n:'',by:me(),sig:[c?c.n:'Без турнира',n?pl(n,'вложение','вложения','вложений'):'Без записи'],st:0});FILES.length=0;closeSheet();render();toast('Жалоба у судьи, ответим в уведомлениях')}
};
