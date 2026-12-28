/* RYVE ARENA: рабочее место судьи (#/control).
   Матчи дня, споры, жалобы на игроков и фото на проверке. Матчи и споры здесь для примера,
   на сервере их отдаёт очередь судьи (docs/03-server.md). Выключатель: sections.control */
'use strict';
/* состояние матча: wait ждём игроков, late неявка, live идёт, score счёт на проверке, disp спор, done решён */
const JST={wait:'Ждём игроков',late:'Неявка',live:'Идёт',score:'Проверь счёт',disp:'Спор',done:'Завершён'};
const JGR={spor:['disp'],act:['late','score'],go:['live','wait'],done:['done']};
const JWHY=['Подтверждено снимком итогов','Подтверждено записью экрана','Соперник не ответил вовремя','Неявка','Техническая ошибка, матч повторяем','Нарушение правил'];
const jgSeed=()=>{const l=CUPS.filter(c=>c.off>=0&&/^\d×\d$/.test(c.f)),br=CUPS.find(c=>c.g==='pubg'&&c.off>=0),b=n=>{const d=new Date(Date.now()+n*6e4);return hmOf(d)},P=['Zed','Rune','Kite','Ghosty','Mara','Drax','Sable','Nova','Orbit','Tenzo','Yuna','Hexa'];
 const K=[['disp',-48,13,11,['Счёт 13:11, снимок приложил сразу после матча.','Последний раунд не засчитали, сервер упал.'],2],['late',-12],['score',-35,2,0],['disp',-70,2,1,['Соперник вышел в третьей игре, победа моя.','Пропал интернет, просил подождать пять минут.'],1],['live',-20],['wait',15],['wait',30],['score',-55,8,13]];
 /* счёт 13:11 бывает в CS2 и VALORANT, 2:1 в Dota 2 и Mobile Legends */
 const by=(k,i)=>{const s=k[2],q=l.filter(c=>s==null||(s>5||k[3]>5?['cs2','valorant']:['dota','ml']).includes(c.g)&&c.f==='1×1'),z=q.length?q:l;return z[i%z.length]};
 return K.map((k,i)=>{const c=l.length?by(k,i):br;return c?{id:'M-'+(418+i),c:c.id,r:k[0]==='wait'?'1/8 финала':'1/16 финала',a:P[i],b:P[(i+6)%12],at:b(k[1]),st:k[0],x:k[2],y:k[3],say:k[4],ph:k[5]||(k[0]==='score'?1:0)}:null}).filter(Boolean)};
const hmOf=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
const jgL=()=>{const d=new Date().toDateString();if(!S.jm||S.jmd!==d){S.jm=jgSeed();S.jmd=d}return S.jm};
/* споры, которые открыл сам игрок на этом сайте, встают в ту же очередь */
const jgMy=()=>guest()?[]:Object.entries(S.mt).filter(([id,m])=>m&&m.s===5&&cupBy(id)).map(([id,m])=>({id:'my|'+id,c:id,own:1,r:'Матч турнира',a:me(),b:(matchCtx(id)||{}).op||'Соперник',at:'сегодня',st:'disp',x:m.a,y:m.b,say:[m.d||'',''],ph:1}));
const jgAll=()=>[...jgMy(),...jgL().filter(x=>cupBy(x.c))];
const jgN=()=>{const l=jgAll();return{m:l.filter(x=>x.st==='late'||x.st==='score').length,s:l.filter(x=>x.st==='disp').length,f:acL().filter(x=>x.st<2).length,p:(S.mq||[]).filter(x=>!x.st).length}};
const jgSc=x=>x.x!=null&&x.x!==''?`<strong class="num">${x.x}:${x.y}</strong>`:`<strong class="num">${x.at}</strong>`;
const jgCol=n=>n===me()?'#3F6212':lgT(n).c[1];
function jgCard(x){const c=cupBy(x.c),b=(t,k,cl='')=>`<button class="b s ${cl}" data-a="jgo" data-v="${esc(x.id)}|${k}">${t}</button>`;
 const act=x.st==='late'?b('Дать 10 минут','more')+b(`Победа ${esc(x.a)}`,'a','go')+b('Снять обоих','none','bad')
  :x.st==='score'?b('Принять счёт','ok','go')+b('Переиграть','re')+b('Открыть спор','disp')
  :x.st==='disp'?(x.own?b('Оставить счёт','ok','go')+b('Переиграть','re'):b(`Победа ${esc(x.a)}`,'a')+b(`Победа ${esc(x.b)}`,'b')+b('Переиграть','re'))
  :x.st==='live'||x.st==='wait'?b('Написать игрокам','msg'):`<button class="lnk" data-a="jun" data-v="${x.id}">${ic('reply')}Пересмотреть</button>`;
 return`<article class="card jgc s-${x.st}" data-key="j-${esc(x.id)}"><header>${gt(c.g)}<span class="g"><b>${c.n}</b><small>${x.r}, ${x.own?'твой матч':x.at+', '+x.id}</small></span><em>${JST[x.st]}</em></header>
 <div class="jgv"><span>${ini(x.a,jgCol(x.a))}<b>${esc(x.a)}</b></span>${jgSc(x)}<span>${ini(x.b,jgCol(x.b))}<b>${esc(x.b)}</b></span></div>
 ${x.st==='late'?`<p class="jgt">${esc(x.b)} не отметился. Ждём 12 минут, по правилам хватает 10</p>`:''}${x.st==='disp'?`<div class="jgq">${x.say.map((s,i)=>s?`<p><b>${esc(i?x.b:x.a)}</b>${esc(s)}</p>`:'').join('')}</div>`:''}
 ${x.ph&&x.st!=='done'?`<p class="jgt">${ic('img')}${pl(x.ph,'снимок','снимка','снимков')} к матчу</p>`:''}${x.st==='done'?`<p class="jgt">${ic('ok')}${esc(x.d||'Решено')}</p>`:''}<div class="acb">${act}</div></article>`}
const jgLog=()=>{const l=S.jl||[];return`<section class="card pane jgl"><h2>Последние решения</h2>${l.length?`<ul class="list">${l.slice(0,6).map(x=>`<li><span class="g">${esc(x.t)}<small>${x.at}, ${esc(x.w)}</small></span></li>`).join('')}</ul>`:'<p class="note">Здесь появится, что решено, кем и почему. Игроки видят решение вместе с причиной.</p>'}</section>
 <section class="card pane"><h2>Сроки</h2><ul class="list">${[['Неявка','10 минут, потом поражение'],['Счёт без ответа','Через 10 минут принимаем'],['Спор','Ответить до следующего раунда'],['Обжалование','Три дня, смотрит другой судья']].map(a=>`<li><span class="g">${a[0]}<small>${a[1]}</small></span></li>`).join('')}</ul></section>`};
function controlPage(r){if(guest())return`<div style="margin-top:26px">${empty('brand/guest-chat.webp','Место судьи','Войди, чтобы открыть матчи дня и споры','<button class="b go" data-a="login">Войти</button>')}</div>`;
 const t=['spor','igroki','photo'].includes(r[1])?r[1]:'',n=jgN(),q=S.mq||[],a=acL(),all=jgAll(),T=[['','Матчи',n.m],['spor','Споры',n.s],['igroki','Игроки',n.f],['photo','Фото',n.p]];
 const g=(h,k)=>{const l=all.filter(x=>JGR[k].includes(x.st));return l.length?`<div class="sec"><h2>${h}</h2><span class="note num">${l.length}</span></div><div class="jgg">${l.map(jgCard).join('')}</div>`:''};
 const free=(h,d)=>empty('brand/guest-matches.webp',h,d);
 return`<div class="ph"><a class="ib box" href="${U.jB||'#/profile/settings'}" aria-label="Назад">${ic('l')}</a><div><h1>Место судьи</h1><p class="note">Сегодня, ${pl(all.length,'матч','матча','матчей')}</p></div></div>
 <nav class="seg jgn" aria-label="Очереди">${T.map(x=>`<a href="#/control${x[0]?'/'+x[0]:''}"${x[0]===t?' aria-current="page"':''}>${x[1]}${x[2]?`<small class="num">${x[2]}</small>`:''}</a>`).join('')}</nav>
 ${t===''?`<div class="two jgw"><div>${g('Нужно решение','act')||''}${g('Идут и скоро начнутся','go')}${g('Завершены','done')}${all.some(x=>x.st!=='disp')?'':free('Матчей сегодня нет','Они появятся здесь в день турнира')}</div><aside>${jgLog()}</aside></div>`
 :t==='spor'?`<div class="two jgw"><div>${g('Открытые споры','spor')||free('Споров нет','Когда игроки не согласятся со счётом, спор придёт сюда')}</div><aside>${jgLog()}</aside></div>`
 :t==='igroki'?`<div class="tmg">${a.map(x=>`<article class="card acs" data-key="${x.id}"><div class="tm-h">${ini(x.who,'#475569')}<div><h3>${esc(x.who)}</h3><p>${x.why}</p></div></div><p class="ab3">${esc(x.d)}</p><ul class="fxs">${x.sig.map(s=>`<li>${s}</li>`).join('')}</ul><p class="acst s${x.st}">${ACST[x.st]}</p>${x.st<2?`<div class="acb">${x.st?'':`<button class="b s" data-a="acset" data-v="${x.id}|1">Запросить запись</button>`}<button class="b s" data-a="acset" data-v="${x.id}|3">Нарушения нет</button><button class="b s bad" data-a="acset" data-v="${x.id}|2">Снять с турнира</button></div>`:`<button class="lnk" data-a="acset" data-v="${x.id}|0">Пересмотреть</button>`}</article>`).join('')}</div>`
 :q.length?`<div class="tmg">${q.map(x=>`<article class="card acs" data-key="${x.id}">${x.src?`<button class="blr ${U.see===x.id?'see':''}" data-a="msee" data-v="${x.id}" aria-label="${U.see===x.id?'Скрыть':'Показать'} снимок"><img src="${x.src}" alt=""><span>${ic('eye')}Показать</span></button>`:''}<h3>${esc(x.n)}</h3><p class="ab3">${x.d?esc(x.d)+'. ':''}Автор ${esc(x.by)}, ${x.id}</p><p class="acst s${[0,3,2][x.st]}">${MST[x.st]}</p>${x.st?'':`<div class="acb"><button class="b s go" data-a="mset" data-v="${x.id}|1">Разрешить</button><button class="b s bad" data-a="mset" data-v="${x.id}|2">Отклонить</button></div>`}</article>`).join('')}</div>`:free('Очередь пуста','Сюда приходят спорные фото из чатов и обращений')}`}
/* запись решения: что, кто, почему */
const jgPut=(t,w)=>{(S.jl=S.jl||[]).unshift({t,w,at:hm()});S.jl.length>20&&(S.jl.length=20)};
const JT={a:x=>`Победа ${x.a}`,b:x=>`Победа ${x.b}`,ok:x=>x.x!=null&&x.x!==''?`Счёт ${x.x}:${x.y} принят`:'Счёт принят',re:()=>'Матч сыграют заново',none:()=>'Сняты оба игрока'};
const AJG={
 jgo(v){const i=v.lastIndexOf('|'),id=v.slice(0,i),k=v.slice(i+1),x=jgAll().find(x=>x.id===id);if(!x)return;
  if(k==='more'){x.st='wait';x.at=hmOf(new Date(Date.now()+6e5));jgPut(`${x.a} и ${x.b}: ждём ещё 10 минут`,'Соперник предупредил');render();return toast('Начало перенесено на 10 минут')}
  if(k==='disp'){x.st='disp';x.say=['Счёт внесён, снимок приложен.','С результатом не согласен.'];render();return toast('Матч перешёл в споры')}
  if(k==='msg')return open_('Сообщение игрокам',`<form data-f="jmsg" data-v="${esc(id)}"><label class="f">Для ${esc(x.a)} и ${esc(x.b)}<textarea class="inp" name="m" rows="3" required maxlength="400" placeholder="Например: комната открыта, старт через 5 минут"></textarea></label><button class="b go w">Отправить обоим</button></form>`);
  open_(JT[k](x),`<form data-f="jres" data-v="${esc(v)}"><p class="note" style="margin-bottom:14px">${esc(x.a)} и ${esc(x.b)} увидят решение и причину.</p><label class="f">Причина<select class="inp" name="w">${JWHY.map((w,i)=>`<option${i===(x.st==='late'?3:k==='re'?4:0)?' selected':''}>${w}</option>`).join('')}</select></label><label class="f">Комментарий, если нужен<textarea class="inp" name="d" rows="2" maxlength="300"></textarea></label><button class="b go w">Подтвердить решение</button></form>`)},
 jun(v){const x=jgL().find(x=>x.id===v);x.st='disp';x.say=x.say||['Прошу пересмотреть результат.',''];jgPut(`${x.a} и ${x.b}: пересмотр`,'Решение открыто снова');render();toast('Матч снова в спорах')}
};
const FJG={
 jres(f,v){const i=v.lastIndexOf('|'),id=v.slice(0,i),k=v.slice(i+1),x=jgAll().find(x=>x.id===id),t=JT[k](x),w=f.w.value+(f.d.value.trim()?'. '+f.d.value.trim():'');
  if(x.own){const m=S.mt[x.c],X=matchCtx(x.c)||{};if(k==='re')S.mt[x.c]={s:1};else{Object.assign(m,X.lg||X.ld||X.tb?{s:4}:{s:7,jd:[t,w]});delete m.d}}
  else if(k==='re'){x.st='wait';x.x=x.y=null;x.at=hmOf(new Date(Date.now()+15*6e4))}
  else{x.st='done';x.d=t+'. '+w;if(k==='a'&&x.x==null){x.x=1;x.y=0}if((k==='a'&&x.x<x.y)||(k==='b'&&x.x>x.y))[x.x,x.y]=[x.y,x.x]}
  jgPut(`${x.a} и ${x.b}: ${t[0].toLowerCase()+t.slice(1)}`,w);closeSheet();render();toast('Решение отправлено игрокам',{ic:'ok'})},
 jmsg(f){closeSheet();toast('Сообщение отправлено обоим',{ic:'chat'})}
};
/* сценарии */
{const i=SCN.length,b={r:'captain',cups:true,rec:true};SCN.push({n:'Место судьи, матчи дня',...b,go:'#/control',set(){delete S.jm;S.jl=[]}},{n:'Место судьи, споры',...b,go:'#/control/spor',set(){delete S.jm;S.jl=[]}});SG.push(['Судья и создание турнира',[1,2,3,4,5].map(x=>i+x)])}
