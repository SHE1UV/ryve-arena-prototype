/* RYVE ARENA v83: приглашения друзей, лига кланов, расписание команды.
   Состояние: S.fby кто из друзей пригласил, S.rf награды за друзей, S.cle итог прошлого сезона лиги,
   S.av мои часы («день-час», понедельник это 0), S.trn назначенная тренировка. */
'use strict';

/* ---------- пригласи друга ----------
   У игрока один пригласивший: друг или организатор. За саму регистрацию ничего не даём, только за игру и первую покупку. */
SKINS.push(['sqd','Свой отряд',['#7DD3FC','#0369A1'],0,'Приведи трёх друзей'],['led','Душа компании',['#FFD66B','#B45309'],0,'Приведи десять друзей']);
const RFD=3, RFX=300, RFB=1; /* скидка другу в процентах, её предел в рублях, возврат пригласившему в процентах */
const RFM=[[1,'s',1,'Прокрутка колеса'],[3,'f','sqd','Рамка «Свой отряд»'],[10,'f','led','Рамка «Душа компании»']];
const rf=()=>S.rf=S.rf||{got:{}};
const rfL=()=>[['Kite','b',12,64],['Moss','p',4],['Nova',S.rfx?'p':'r',S.rfx?1:0]];
const rfN=()=>rfL().filter(x=>x[1]!=='r').length;
const rfLink=()=>location.href.split('#')[0]+'#/i/'+encodeURIComponent(me());
/* без колеса прокрутка за друга не выдаётся */
const rfOk=m=>m[1]!=='s'||secOn('wheel');
const rfOpen=()=>RFM.map((m,i)=>i).filter(i=>rfOk(RFM[i])).filter(i=>rfN()>=RFM[i][0]&&!rf().got[i]);
/* скидка на первую покупку. С промокодом не складывается */
const frDsc=()=>S.fby&&!guest()&&!S.orders.some(o=>o.st>0)?Math.min(RFX,Math.floor(total()*RFD)/100):0;
const RFS={r:['Зарегистрировался','clock'],p:['Играет','ok'],b:['Сделал первую покупку','gift']};
function friendsPage(){const g=guest(),l=g?[]:rfL(),n=g?0:rfN(),nx=RFM.find(m=>rfOk(m)&&m[0]>n)||RFM.at(-1),link=rfLink(),msg='Играю на RYVE ARENA, присоединяйся';
 return`${bnHead(2)}<section class="rfh"><div class="rfh-t"><h2>Зови друзей играть вместе</h2><p>Другу скидка ${RFD}% на первую покупку, до ${rub(RFX)}. Тебе ${RFB}% от неё бонусами и награды за каждого, кто начал играть.</p>${g?'<button class="b go" data-a="login">Войти и получить ссылку</button>':`<div class="rfk"><span>${link.replace(/^https?:\/\//,'')}</span><button class="b go" data-a="copy" data-v="${esc(link)}">${ic('copy')}Скопировать</button></div><div class="row"><a class="b" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(msg)}">${ic('tg')}В Telegram</a><a class="b" href="#/i/${encodeURIComponent(me())}">${ic('eye')}Что увидит друг</a></div>`}</div></section>
 <div class="two rf2"><div>${g?'':`<section class="card pane"><div class="phd"><h2>Твои друзья</h2><span class="note num">играют ${n} из ${l.length}</span></div><ul class="list">${l.map(x=>`<li>${ini(x[0],pInfo(x[0]).c)}<span class="g">${pn(x[0])}<small>${x[1]==='r'?'Ещё не сыграл первый матч':pl(x[2],'матч','матча','матчей')+(x[1]==='b'?', сделал первую покупку':'')}</small></span>${x[1]==='r'?`<a class="b s" href="#/chat/dm-${x[0]}">Позвать</a>`:x[3]?`<b class="num plus">+${bonW(x[3])}</b>`:`<span class="rdz ok">${ic('ok')}Играет</span>`}</li>`).join('')}</ul></section>`}
 <section class="card pane"><h2>Как это работает</h2><ol class="lhow">${[['Отправь ссылку','Друг увидит, кто его зовёт, и сам примет приглашение.'],['Сыграйте вместе','Награды открываются, когда друг сыграет первый матч.'],['Получи бонусы','После первой покупки друга вернём '+RFB+'% от её суммы.']].map((x,i)=>`<li><b>${i+1}</b><div>${x[0]}<small>${x[1]}</small></div></li>`).join('')}</ol><p class="note" style="margin-top:14px">Один игрок считается один раз. Второй аккаунт или тот же игровой ID наград не даёт.${!g&&pBy(me())?` Ты играешь от ${ORGS[S.by].n}, поэтому и друзья станут игроками ${ORGS[S.by].n}.`:''}</p></section></div>
 <aside><section class="card pane"><h2>Награды за друзей</h2>${g?'':`<div class="bar" style="margin:4px 0 16px"><i style="width:${Math.min(100,n/nx[0]*100)}%"></i></div>`}<ol class="cwr">${RFM.map((m,i)=>{if(!rfOk(m))return'';const d=!g&&rf().got[i],o=n>=m[0];return`<li class="${d?'d':o?'o':''}"><span class="cwi">${ic(d?'ok':m[1]==='s'?'gift':'crown')}</span><span class="g"><b>${m[3]}</b><small>${d?'Получено':'Когда '+plw(m[0],'сыграет','сыграют','сыграют')+' '+pl(m[0],'друг','друга','друзей')}</small></span>${d?'':o?`<button class="b s go" data-a="rfget" data-v="${i}">Забрать</button>`:`<span class="note num">${n} / ${m[0]}</span>`}</li>`}).join('')}</ol></section>${g?'':byCard()}
 ${secOn('orgs')?`<a class="card orgr" href="#/orgs/new">${ic('team')}<span class="g"><b>Ведёшь турниры или канал?</b><small>Для организаторов есть своя ссылка и кабинет</small></span>${ic('r')}</a>`:''}</aside></div>`}
/* страница, которую видит друг */
function frPage(k){let n='';try{n=decodeURIComponent(k||'')}catch(e){}const none_=(t,d)=>`<div style="margin-top:26px">${empty('brand/team-search-empty.webp',t,d,'<a class="b go" href="#/home">На главную</a>')}</div>`;if(!n||n!==me()&&!pKnown(n))return none_('Приглашение не найдено','Проверь ссылку или попроси друга прислать новую');
 const mi=!guest()&&n===me(),p=pInfo(n),g=GAMES[p.g]?p.g:'pubg',t=tmOf(n),k_=pKpi(n,g).slice(0,3),on=S.fby===n&&!guest(),who=S.fby||S.by&&ORGS[S.by].n,po=pBy(n);
 return`<section class="card invo frv">${mi?`<span class="ava">${pic('brand/player.webp')}</span>`:ini(n,p.c)}<p class="note">Тебя зовёт играть</p><h1>${esc(n)}</h1><p>${gmO(g).n}${pmOn(n,g)?'':', рейтинг '+nf(pRate(n,g))}${t?', '+t.n:''}</p><dl class="frk">${k_.map(x=>`<div><dt>${x[0]}</dt><dd class="num">${kv(x)}</dd></div>`).join('')}</dl><ul class="ivl"><li>${ic('gift')}Скидка ${RFD}% на первую покупку, до ${rub(RFX)}</li><li>${ic('team')}Сразу будете в друзьях, можно играть вместе</li>${po?`<li>${orgAv(po)}Турниры и розыгрыши ${ORGS[po].n} для своих</li>`:''}<li>${ic('cup')}Турниры и лиги бесплатные</li></ul>
 ${mi?`<p class="note">Это твоя ссылка, так её увидит друг.</p><button class="b go" data-a="copy" data-v="${esc(rfLink())}">${ic('copy')}Скопировать ссылку</button><a class="b" href="#/bonus/friends">Назад</a>`:on?`<p class="oky">${ic('ok')}Приглашение принято</p><a class="b go" href="#/cups">Выбрать первый турнир</a><a class="b" href="#/chat/dm-${encodeURIComponent(n)}">Написать ${esc(n)}</a>`:!guest()&&!canBy()?`<p class="note">${who?`Ты уже пришёл по приглашению ${esc(who)}, второе принять нельзя.`:'Приглашение можно принять только до первой покупки.'} Но добавить ${esc(n)} в друзья можно.</p>${frOn(n)?`<a class="b go" href="#/chat/dm-${encodeURIComponent(n)}">Написать</a>`:`<button class="b go" data-a="frd" data-v="${esc(n)}">Добавить в друзья</button>`}`:`<button class="b go" data-a="fracc" data-v="${esc(n)}">${guest()?'Войти и принять':'Принять приглашение'}</button>${po?`<p class="note">${esc(n)} играет от ${ORGS[po].n}. Приняв приглашение, ты тоже станешь игроком ${ORGS[po].n}.</p>`:''}<a class="b" href="#/home">Сначала посмотреть сайт</a>`}</section>`}

/* ---------- приглашения в кабинете организатора ----------
   Доли и ставки сюда не выносим, они в договоре */
const OIJ=[['Ro***n','Ссылка',0,'p'],['Da***a','Код',-1,'b'],['Me***k','Позвал Mirra',-1,'r'],['Fi***x','Ссылка',-2,'p'],['Al***y','Код',-3,'b']];
const OIF=[['Открыли ссылку',1240],['Приняли приглашение',412],['Сыграли матч',268],['Сделали покупку',71]];
const orgInv=k=>`<section class="card pane"><div class="phd"><h2>Откуда приходят игроки</h2><button class="lnk" data-a="ojx" data-v="${k}">${ic('dl')}Скачать журнал</button></div><ul class="ojf">${OIF.map((x,i)=>`<li><span>${x[0]}</span><b class="num">${nf(x[1])}</b><i style="width:${Math.max(3,x[1]/OIF[0][1]*100)}%"></i></li>`).join('')}</ul><h3 class="ojh">Журнал приглашений</h3><ul class="list">${OIJ.map(x=>`<li><span class="g">${x[0]}<small>${x[1]}, ${x[2]===0?'сегодня':x[2]===-1?'вчера':dm(x[2])}</small></span><span class="rdz ${x[3]==='r'?'':'ok'}">${ic(RFS[x[3]][1])}${x[3]==='r'?'Принял':x[3]==='p'?'Играет':'Купил'}</span></li>`).join('')}</ul><p class="note" style="margin-top:14px">Игрок закрепляется за тем, чьё приглашение подтвердил первым. Друзья, которых зовут твои игроки, тоже закрепляются за тобой. Код можно ввести 14 дней после регистрации и до первой покупки. Если игрок полгода ничего не покупал, закрепление снимается.</p></section>`;

/* ---------- лига кланов ----------
   Три лиги по восемь кланов, за сезон каждый играет с каждым. Тур это неделя войны. */
CLX.push(...[['c-aur','Aurora',50,50,'Опытные',['#C7F9FF','#0E5A73'],2,'Чемпионы прошлого сезона, набор закрыт до весны.'],['c-tit','Titan Forge',48,50,'Опытные',['#E5E7EB','#3F4754'],0,'Сквады каждый вечер, разбор каждого поражения.'],['c-dawn','Красный рассвет',47,50,'Опытные',['#FFB3B3','#8E1B1B'],1,'Играем рано утром и по выходным.'],['c-nf','Nightfall',45,50,'Опытные',['#C4B5FD','#3B2476'],3,'CS2 и PUBG Mobile, два состава.'],['c-ver','Vertex',46,50,'Средний и выше',['#A7F3D0','#0B5B45'],1,'Спокойная дисциплина и голосовой чат.'],['c-pack','Стая',44,50,'Средний и выше',['#FDE68A','#7C4A0A'],3,'Держимся вместе с первого сезона.'],['c-zen','Zenith',43,50,'Опытные',['#BFDBFE','#1E3A8A'],2,'Dota 2 и CS2, свои тренировки по средам.'],['c-tide','Black Tide',41,50,'Средний и выше',['#9CC9D8','#12303D'],0,'Недавно поднялись в Высшую лигу.'],
 ['c-wave','Новая волна',31,50,'Средний',['#99F6E4','#115E59'],2,'Идём за повышением уже в этом сезоне.'],['c-rook','Rookie Hub',38,50,'Любой уровень',['#D9F99D','#3F6212'],0,'Клан для первого сезона, поможем разобраться.'],['c-pix','Pixel Crew',26,40,'Любой уровень',['#F5D0FE','#86198F'],1,'Играем во всё понемногу.'],['c-hush','Тихий час',22,30,'Любой уровень',['#CBD5E1','#334155'],3,'Без крика в голосе и без спешки.'],['c-luck','Lucky Shot',28,50,'Новички',['#FECACA','#7F1D1D'],1,'Сквады по вечерам, новичкам рады.'],['c-yard','Дворовая лига',35,50,'Любой уровень',['#FED7AA','#7C2D12'],0,'Собрались двором, растём вместе.'],['c-fox','Foxtrot',24,40,'Средний',['#FDBA74','#9A3412'],3,'Быстрые матчи после работы.'],['c-step','Степной ветер',19,30,'Любой уровень',['#FEF08A','#6B5A0C'],2,'Играем по времени Алматы и Астаны.']]
 .map(([id,n,m,max,lv,c,k,d])=>({id,n,m,max,lv,c,k,d})));
const CLD=[['Высшая лига',['c-aur','c-tit','c-dawn','c-nf','c-ver','c-pack','c-zen','c-tide']],['Первая лига',['c-ryve','c-inv','c-owl','c-volt','c-polar','c-gen1','c-ember','c-gen2']],['Вторая лига',['c-wave','c-rook','c-pix','c-hush','c-luck','c-yard','c-fox','c-step']]];
const CLT=4, CLN=7, CLU=2; /* сыграно туров, всего туров, сколько кланов поднимаются и вылетают */
const clDiv=id=>Math.max(0,CLD.findIndex(d=>d[1].includes(id)));
/* пары тура: первый клан стоит на месте, остальные идут по кругу */
const clPair=(d,r)=>{const[f,...o]=CLD[d][1];return[[f,o[r%7]],...[1,2,3].map(i=>[o[(r+7-i)%7],o[(r+i)%7]])]};
CWPR.splice(0,CWPR.length,...[1,0,2].flatMap(d=>clPair(d,CLT)));
/* счёт прошедших туров: у обеих сторон он один и тот же */
const CLF={'c-ryve0':781,'c-inv0':702,'c-ryve1':854,'c-owl1':690,'c-ryve2':698,'c-volt2':731,'c-ryve3':812,'c-polar3':745};
const CLB={'c-aur':90,'c-tit':60,'c-dawn':30,'c-gen1':70,'c-polar':40,'c-wave':80,'c-rook':-20,'c-step':-40,'c-gen2':-50,'c-tide':-50};
const clSc=(id,r)=>CLF[id+r]||640+lgH(id+'r'+r)%190+(CLB[id]||0);
/* прошлые войны клана, свежие сверху */
const clPast=id=>Array.from({length:CLT},(_,i)=>CLT-1-i).map(r=>{const p=clPair(clDiv(id),r).find(p=>p.includes(id)),o=p[p[0]===id?1:0];return[o,clSc(id,r),clSc(o,r),dm(-4-7*(CLT-1-r)),r]});
const clTab=d=>{const t=Object.fromEntries(CLD[d][1].map(id=>[id,{id,w:0,l:0,x:0,p:0,df:0,f:[]}]));for(let r=0;r<CLT;r++)for(const[a,b]of clPair(d,r)){const x=clSc(a,r),y=clSc(b,r);for(const[i,s,q]of[[a,x,y],[b,y,x]]){const m=t[i];m.df+=s-q;if(s>q){m.w++;m.p+=3}else if(s<q)m.l++;else{m.x++;m.p++}m.f.push(s>q?'В':s<q?'П':'Н')}}return Object.values(t).sort((a,b)=>b.p-a.p||b.df-a.df)};
const clPos=id=>clTab(clDiv(id)).findIndex(x=>x.id===id)+1;
const clLine=id=>`${CLD[clDiv(id)][0]}, тур ${CLT+1} из ${CLN}`;
const clEnd=()=>7*(CLN-CLT-1)+CWL-1-CWD;
const CLW=[['Повышение или титул',100],['Середина таблицы',30]], CLWM=100;
/* что нужно своему клану */
function clNeed(id){const d=clDiv(id),t=clTab(d),i=t.findIndex(x=>x.id===id),me_=t[i];if(d&&i<CLU)return['up','Идёте на повышение',`Осталось удержать место: ещё ${pl(CLN-CLT,'тур','тура','туров')}`];if(!d&&!i)return['up','Идёте за титулом','Первое место Высшей лиги'];if(d<2&&i>=8-CLU){const k=t[7-CLU].p-me_.p;return['cdn','Зона вылета',k?`До спасения ${pl(k,'очко','очка','очков')}`:'До спасения не хватает разницы']}
 const k=(d?t[CLU-1].p:t[0].p)-me_.p;return['',`${i+1}-е место`,`${d?'До повышения':'До лидера'} ${k?pl(k,'очко','очка','очков'):'не хватает разницы'}`]}
function clPage(){const m=myClan(),d=U.cld==null?clDiv(m||'c-ryve'):U.cld,t=clTab(d),id=m||'c-ryve',nd=m&&clNeed(m),e=S.cle&&m&&S.cle,nx=[CLT,CLT+1,CLT+2].map(r=>[r,clPair(clDiv(id),r).find(p=>p.includes(id))]);
 return`${e?`<section class="card cpr">${ic('crown')}<div class="g"><b>Прошлый сезон: ${e.p}-е место и повышение</b><small>Клан перешёл из Второй лиги в Первую</small></div><button class="b go" data-a="cleget">Забрать ${bonW(CLW[0][1])}</button></section>`:''}
 <div class="clhd"><div class="seg" role="group" aria-label="Лига">${CLD.map((x,i)=>`<button data-a="cld" data-v="${i}" aria-pressed="${i===d}">${x[0].split(' ')[0]}</button>`).join('')}</div><p class="note">Тур ${CLT+1} из ${CLN}, сезон закончится ${dm(clEnd())}</p></div>
 <div class="two cl2"><div><section class="card clt3" aria-label="${CLD[d][0]}"><div class="clt3-h"><b>${CLD[d][0]}</b><span>Последние</span><span>Разница</span><span>Очки</span></div><ol>${t.map((x,i)=>{const c=cwC(x.id),up=d?i<CLU:!i,dn=d<2&&i>=8-CLU;return`<li class="${x.id===m?'me':''} ${up?'up':dn?'cdn':''}" data-key="cl-${x.id}"><b class="num pos">${i+1}</b>${crest(c)}<span class="g"><b>${c.n}</b><small>${x.w?pl(x.w,'победа','победы','побед'):'Без побед'} из ${CLT}</small></span><span class="clf" role="img" aria-label="${x.f.join(', ')}">${x.f.map(q=>`<i class="${q==='В'?'w':''}">${q}</i>`).join('')}</span><span class="num clx">${x.df>0?'+':x.df<0?'−':''}${Math.abs(x.df)}</span><b class="num kwp">${x.p}</b></li>`}).join('')}</ol><p class="clzn">${d?`<span class="up"><i></i>${pl(CLU,'клан поднимается','клана поднимаются','кланов поднимаются')}</span>`:'<span class="up"><i></i>Титул сезона</span>'}${d<2?`<span class="cdn"><i></i>${pl(CLU,'клан вылетает','клана вылетают','кланов вылетают')}</span>`:'<span>Отсюда начинают новые кланы</span>'}</p></section>
 <div class="sec"><h2>${m?'Прошлые туры твоего клана':'Прошлые туры, '+cwC(id).n}</h2></div><div class="cwo">${clPast(id).map((h,i)=>{const o=cwC(h[0]),w=h[1]>h[2];return`<article class="card" data-key="cw${i}"><div>${crest(cwC(id))}${crest(o)}</div><span class="g"><b class="num">${h[1]}:${h[2]}</b><small>${w?'Победа над':'Поражение от'} «${o.n}», ${h[3]}</small></span><button class="ib" data-a="rc" data-v="war|${id}|${i}" aria-label="Картинка с итогом">${ic('img')}</button></article>`}).join('')}</div></div>
 <aside><section class="card pane clm2 ${nd?nd[0]:''}"><div class="clm2-h">${crest(cwC(id))}<div><b>${cwC(id).n}</b><small>${CLD[clDiv(id)][0]}</small></div></div>${nd?`<strong>${nd[1]}</strong><p class="note">${nd[2]}</p><a class="b go w" href="#/clans">К войне недели</a>`:`<p class="note">Вступи в клан, чтобы играть за него в лиге.</p><a class="b go w" href="#/clans/all">Выбрать клан</a>`}</section>
 <section class="card pane"><h2>Кто следующий</h2><ul class="list">${nx.map(([r,p])=>{const o=cwC(p[p[0]===id?1:0]);return`<li>${crest(o)}<span class="g">${o.n}<small>${r===CLT?'Идёт сейчас':'С '+dm(7*(r-CLT)-CWD)}</small></span><span class="note num">${clPos(o.id)}-е место</span></li>`}).join('')}</ul></section>
 <section class="card pane"><h2>Награды сезона</h2><ul class="list">${CLW.map(x=>`<li>${ic('gift')}<span class="g">${x[0]}</span><b class="num">${bonW(x[1])}</b></li>`).join('')}</ul><p class="note" style="margin-top:12px">Их получают игроки, которые внесли от ${CLWM} очков за сезон. Победа в туре даёт клану 3 очка, ничья одно.</p></section></aside></div>`}
/* все кланы: сначала своя лига, остальные по кнопке */
function clEvery(){const f=clDiv(cwId()),l=[f,...[0,1,2].filter(x=>x!==f)].flatMap(d=>CLD[d][1]).map(cwC),A=U.clA;return`<div class="tmg" style="margin-top:18px">${(A?l:l.slice(0,8)).map(orgClan).join('')}</div><button class="b" style="margin:18px auto 0;display:flex" data-a="cla">${A?'Свернуть':'Показать все '+l.length}</button>`}

/* ---------- расписание команды ---------- */
const AVH=[17,18,19,20,21,22,23], AVW=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const avH=h=>(h>23?'00':h)+':00', avMy=()=>S.av||{}, avSet=()=>Object.keys(avMy()).length>0;
/* часы товарищей по команде, для примера */
const avOk=(n,d,h)=>{if(n===me())return!!avMy()[d+'-'+h];if(lgR(n+'av'+d)<(d>4?.12:.3))return false;const s=18+lgH(n+'as'+d)%2,e=s+2+lgH(n+'al'+d)%4;return h>=s&&h<=Math.min(23,e)};
const avWho=(d,h)=>roster().map(m=>m[0]).filter(n=>avOk(n,d,h));
/* ближайшая дата этого дня недели, если час ещё не прошёл */
const avOff=(d,h)=>{const o=(d-(dayAt(0).getDay()+6)%7+7)%7;return tbAt({d:dayK(o),at:avH(h)})>Date.now()+36e5?o:o+7};
/* окна от двух часов подряд: сначала там, где могут все, потом где не хватает одного */
function avWin(){const n=roster().length,o=[];for(const k of[n,n-1]){if(k<2)continue;for(let d=0;d<7;d++){let r=null;for(const h of[...AVH,24]){const w=h<24?avWho(d,h):[],key=w.join();if(r&&(w.length!==k||key!==r.key)){if(h-r.h>1)o.push({d,h:r.h,e:h,k,no:roster().map(m=>m[0]).filter(x=>!r.w.includes(x)),off:avOff(d,r.h)});r=null}if(!r&&w.length===k)r={h,w,key}}}}
 return o.sort((a,b)=>b.k-a.k||a.off-b.off||b.e-b.h-a.e+a.h).slice(0,3)}
const trNow=()=>{const t=S.trn;if(t&&tbAt({d:t.d,at:avH(t.h)})+(t.e-t.h)*36e5<Date.now())S.trn=null;return S.trn||null};
const trWhen=t=>`${dl(dayOff(t.d))}, ${avH(t.h)}–${avH(t.e)} МСК`;
const trPane=()=>{const t=trNow();return t?`<section class="card pane tbp" data-key="trn"><div class="tbv"><span class="tbi">${ic('cal')}</span><div><small>Тренировка</small><b>${trWhen(t)}</b><p>${mrTm(mrTeam('trn',1))}</p></div></div><div class="row"><a class="b" href="#/chat/team">${ic('chat')}Чат команды</a>${S.role==='captain'&&!S.gave?'<button class="b" data-a="trx">Отменить</button>':''}</div></section>`:''};
/* вкладки своей команды и короткая дорожка к расписанию */
const TMT=[['','Состав'],['plan','Когда играем'],['res','Результаты']];
const tmTabs=t=>`<nav class="seg pft tmtb" aria-label="Разделы команды">${TMT.filter(x=>x[0]!=='plan'||secOn('plan')).map(x=>`<a href="#/teams/my${x[0]?'/'+x[0]:''}"${x[0]===t?' aria-current="page"':''}>${x[1]}</a>`).join('')}</nav>`;
const avLink=()=>{if(!secOn('plan')||roster().length<2)return'';const x=avSet()&&avWin()[0];return`<a class="card orgr avk" href="#/teams/my/plan">${ic('cal')}<span class="g"><b>${x?`${wd(x.off)}, ${avH(x.h)}–${avH(x.e)}`:'Когда играем?'}</b><small>${x?x.no.length?'Лучшее время, без '+x.no.map(esc).join(', '):'Лучшее время, могут все':'Отметь свои часы, найдём общее время'}</small></span>${ic('r')}</a>`};
function avPane(){if(!secOn('plan'))return'';const r=roster(),n=r.length,td=(dayAt(0).getDay()+6)%7,my=avMy(),set=avSet(),w=set&&n>1?avWin():[],cap=S.role==='captain'&&!S.gave;
 return`<div class="two pfw avz"><div><section class="card pane avp" data-key="avp"><div class="phd"><h2>Когда играем</h2>${set?`<button class="lnk" data-a="avc">Очистить</button>`:''}</div><p class="note">Нажми на часы, когда обычно свободен. Неделя повторяется, время московское.</p>
 <div class="chips avq">${[['wd','Вечера будней'],['we','Выходные']].map(x=>`<button class="chip" data-a="avq" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="avg" role="group" aria-label="Свободные часы"><span></span>${WD.map((x,d)=>`<button class="avd ${d===td?'now':''}" data-a="avd" data-v="${d}" aria-label="${AVW[d]}, весь вечер">${x}</button>`).join('')}${AVH.map(h=>`<span class="avh num">${h}</span>${WD.map((_,d)=>{const q=avWho(d,h),m=!!my[d+'-'+h];return`<button class="avc ${m?'my':''} ${n>1&&q.length===n?'all':''}" style="--o:${q.length/n}" data-a="avt" data-v="${d}-${h}" aria-pressed="${m}" aria-label="${AVW[d]}, ${avH(h)}, могут ${q.length} из ${n}" data-tip="${q.length?q.join(', '):'Никто не отметил'}">${q.length?`<span class="num">${q.length}</span>`:''}</button>`}).join('')}`).join('')}</div>
 <div class="avl"><span><i class="my"></i>Твои часы</span><span><i class="all"></i>Могут все</span><span>Число: сколько игроков свободно</span></div>
 </section></div><aside><section class="card pane" data-key="avw"><h2>Лучшее время</h2>${!set?'<p class="note">Отметь свои часы, и мы найдём время, когда может вся команда.</p>':n<2?'<p class="note">Позови игроков в команду, и здесь появится общее время.</p>':w.length?`<ul class="list avw">${w.map(x=>`<li><span class="g"><b>${wd(x.off)}, ${dm(x.off)}, ${avH(x.h)}–${avH(x.e)}</b><small class="${x.no.length?'':'okc'}">${x.no.length?'Без '+x.no.map(esc).join(', '):'Могут все'}</small></span>${cap?`${secOn('battles')?`<button class="b s" data-a="avb" data-v="${x.off}|${x.h}">Бой</button>`:''}<button class="b s ${x===w[0]?'go':''}" data-a="avs" data-v="${x.off}|${x.h}|${x.e}">Тренировка</button>`:`<button class="b s" data-a="avs" data-v="${x.off}|${x.h}|${x.e}">Предложить</button>`}</li>`).join('')}</ul>`:'<p class="note">Пока нет двух часов подряд, когда вы свободны вместе. Отметь ещё время или спроси команду в чате.</p>'}</section>${w.length?opPane():''}</aside></div>`}

/* ---------- действия ---------- */
Object.assign(ANX,{
 rfget(v){need(()=>{const i=+v,m=RFM[i];if(!m||!rfOpen().includes(i))return;rf().got[i]=1;if(m[1]==='s')bo().sp+=m[2];else if(!bo().got.includes(m[2]))bo().got.push(m[2]);render();toast('Твоё: '+m[3],{ic:'gift',go:['К бонусам','#/bonus']})})},
 fracc(v){need(()=>{if(v===me())return render();if(!canBy())return render();S.fby=v;const po=pBy(v);if(po)S.by=po;S.fr=S.fr||{};S.fr[v]='y';render();toast(po?`Вы в друзьях, и ты в игре от ${ORGS[po].n}`:'Приглашение принято, вы в друзьях')},'Войди, и мы сразу примем приглашение')},
 ojx(k){const t='\ufeffИгрок;Источник;Дата;Статус\n'+OIJ.map(x=>[x[0],x[1],dm(x[2]),RFS[x[3]][0]].join(';')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='ryve-arena-'+k+'.csv';document.body.append(a);a.click();a.remove();toast('Журнал сохранён')},
 cld(v){U.cld=+v;render()}, cla(){U.clA=!U.clA;render()},
 cleget(){if(!S.cle)return;S.cle=null;boLog('Награда лиги кланов',CLW[0][1],'gift');render();toast(bonW(CLW[0][1])+' твои',{ic:'gift'})},
 avt(v){const a=S.av=avMy();a[v]?delete a[v]:a[v]=1;render()},
 avd(d){const a=S.av=avMy(),all=AVH.every(h=>a[d+'-'+h]);for(const h of AVH)all?delete a[d+'-'+h]:a[d+'-'+h]=1;render()},
 avq(v){const a=S.av=avMy(),D=v==='wd'?[0,1,2,3,4]:[5,6],all=D.every(d=>[19,20,21,22].every(h=>a[d+'-'+h]));for(const d of D)for(const h of[19,20,21,22])all?delete a[d+'-'+h]:a[d+'-'+h]=1;render()},
 avc(){const o=S.av;S.av={};render();toast('Часы очищены',{act:['Вернуть',()=>{S.av=o;render()}]})},
 avb(v){const[o,h]=v.split('|').map(Number);U.tbp={o,at:avH(Math.max(18,Math.min(22,h)))};A.tbl('av')},
 avs(v){const[o,h,e]=v.split('|').map(Number),t={d:dayK(o),h,e};if(S.role!=='captain'||S.gave){CH.push('team',{t:`Давайте потренируемся: ${trWhen(t)}`});return toast('Предложили в чате команды',{ic:'chat',go:['В чат','#/chat/team']})}if(S.mr)for(const s of[5,30])delete S.mr['trn'+s];S.trn=t;CH.push('team',{t:`Тренировка: ${trWhen(t)}`});render();toast('Тренировка назначена, команда узнает из чата',{ic:'cal'})},
 trx(){const o=S.trn;S.trn=null;render();toast('Тренировка отменена',{act:['Вернуть',()=>{S.trn=o;render()}]})}
});

/* ---------- сценарии ---------- */
{const i=SCN.length,b={cups:true,rec:true},ev=()=>{S.av={};for(const d of[0,1,2,3,4])for(const h of[19,20,21,22])S.av[d+'-'+h]=1;for(const h of[18,19,20,21])S.av['5-'+h]=1};SCN.push(
 {n:'Пригласи друга',r:'captain',...b,go:'#/bonus/friends'},
 {n:'Друг открыл приглашение',r:'solo',...b,go:'#/i/Mirra',set(){S.by='';S.byx=1}},
 {n:'Лига кланов',r:'captain',...b,go:'#/clans/top'},
 {n:'Лига кланов, итог сезона',r:'captain',...b,go:'#/clans/top',set(){S.cle={p:2}}},
 {n:'Расписание, ещё пусто',r:'captain',...b,go:'#/teams/my/plan',set(){S.tbi='no'}},
 {n:'Расписание, общее время найдено',r:'captain',...b,go:'#/teams/my/plan',set(){S.tbi='no';ev()}},
 {n:'Тренировка назначена',r:'captain',...b,go:'#/teams/my',set(){S.tbi='no';ev();S.trn={d:dayK(1),h:19,e:21}}});
SG.push(['Друзья, лига кланов, расписание',[1,2,3,4,5,6,7].map(x=>i+x)])}
