/* Общение между игроками: приватность профиля, свои группы, создание и страницы кланов, скидки кланам. */
'use strict';

/* ---------- 1. приватность ---------- */
/* all: все, fr: друзья, команда и клан, no: никто */
const PVL={all:'Все',fr:'Друзья и команда',no:'Никто'};
const PVK=[['prof','eye','Кто видит профиль','Ник, фото и команда'],['st','lad','Кто видит статистику','Рейтинг и история матчей'],['on','clock','Кто видит, что я в сети','И время последнего входа'],['msg','chat','Кто может писать','Незнакомые пишут через запрос'],['inv','swords','Кто зовёт играть','В лобби, на дуэль, в команду и турнир'],['grp','team','Кто добавляет в группы','И приглашает в кланы']];
const PVP={open:['Открытый',{}],own:['Для своих',{prof:'all',st:'fr',on:'fr',msg:'fr',inv:'fr',grp:'fr'}],shut:['Закрытый',{prof:'no',st:'no',on:'no',msg:'no',inv:'no',grp:'no'}]};
const pvMy=k=>(S.pv||{})[k]||(k==='prof'&&S.hid?'no':'all');
const pvPre=()=>Object.keys(PVP).find(p=>PVK.every(([k])=>pvMy(k)===(PVP[p][1][k]||'all')))||'';
/* настройки других игроков присылает сервер, здесь примеры */
const PVX={Lumen:{st:'fr',msg:'fr'},Drax:{inv:'fr',grp:'fr'},Rune:{on:'no',msg:'fr'}};
const pvOwn=n=>frOn(n)==='y'||inTeam()&&MINE.m.some(m=>m[0]===n);
const pvOk=(n,k)=>{const v=(PVX[n]||{})[k]||'all';return v==='all'||v==='fr'&&!guest()&&pvOwn(n)};
const PVW={msg:'Личные сообщения',inv:'Приглашения',grp:'Приглашения в группы и кланы',st:'Статистика'};
const pvWhy=(n,k)=>{const o=(PVX[n]||{})[k]==='no',a=k==='st'?'а':'ы';return`${PVW[k]} ${o?'закрыт'+a:'открыт'+a+' друзьям и команде'}`};
const pvFrB=n=>{const f=frOn(n);return`<button class="b ${f?'on':'go'}" data-a="frd" data-v="${esc(n)}">${ic(f==='y'?'ok':f?'clock':'user')}${f==='y'?'Друзья':f?'Заявка отправлена':'В друзья'}</button>`};
const pvNo=(n,k)=>open_(n,`<div class="pvn">${ic('lock')}<p>${pvWhy(n,k)}.</p></div><div class="row"><button class="b" data-a="close">Понятно</button>${pvFrB(n)}</div>`);
const pvSel=k=>`<span class="pvs"><select class="inp" data-pv="${k}" aria-label="${PVK.find(x=>x[0]===k)[2]}">${Object.keys(PVL).map(v=>`<option value="${v}"${pvMy(k)===v?' selected':''}>${PVL[v]}</option>`).join('')}</select></span>`;
const blL=()=>Object.keys(S.block||{}).filter(n=>S.block[n]);
const pvCard=()=>{const p=pvPre(),n=blL().length;return`<section class="card pane pvc" id="priv" data-key="pvc"><div class="phd"><h2>Приватность</h2><button type="button" class="lnk" data-a="pvsee">${ic('eye')}Как меня видят</button></div>
 <div class="seg pvp" role="group" aria-label="Готовые настройки">${Object.keys(PVP).map(k=>`<button type="button" data-a="pvpre" data-v="${k}" aria-pressed="${k===p}">${PVP[k][0]}</button>`).join('')}</div>
 <ul class="list pvl">${PVK.map(([k,i,t,d])=>`<li data-key="pv-${k}">${ic(i)}<span class="g">${t}<small>${d}</small></span>${pvSel(k)}</li>`).join('')}</ul>
 <button type="button" class="pvb" data-a="blist">${ic('mute')}<span class="g">Чёрный список<small>${n?pl(n,'игрок','игрока','игроков'):'Пока пусто'}</small></span>${ic('r')}</button>
 <p class="note">Судья и организатор твоего турнира смогут написать при любых настройках. Ник остаётся в таблицах турниров, где ты играл.</p></section>`};
/* как профиль выглядит для незнакомого и для своего */
const pvSeen=k=>[['Незнакомый игрок',['all']],['Друг или команда',['all','fr']]].map(([,a])=>a.includes(pvMy(k)));
const pvSee=()=>open_('Как тебя видят',`<div class="pvt"><div class="pvt-h"><span></span><b>Незнакомые</b><b>Свои</b></div>${[['prof','Находят и открывают профиль'],['st','Видят статистику'],['on','Видят, что ты в сети'],['msg','Могут написать'],['inv','Зовут играть'],['grp','Добавляют в группы']].map(([k,t])=>{const s=pvSeen(k),pr=pvSeen('prof');return`<div><span>${t}</span>${s.map((x,i)=>{const on=x&&(!/st|on/.test(k)||pr[i]);return`<i class="${on?'y':''}" aria-label="${on?'Да':'Нет'}">${ic(on?'ok':'x')}</i>`}).join('')}</div>`}).join('')}</div><p class="note">Игроки из чёрного списка не могут писать, звать играть и открывать профиль.</p>`);
const blUI=()=>open_('Чёрный список',`<form data-f="bladd" class="byf blf"><input class="inp" name="n" required maxlength="24" placeholder="Ник игрока" aria-label="Ник игрока" autocomplete="off"><button class="b">Добавить</button></form>${blL().length?`<div class="cpk">${blL().map(n=>`<div class="uzr">${`<span class="cav">${ini(n,pInfo(n).c)}</span>`}<b>${esc(n)}</b><button class="b s" data-a="bldel" data-v="${esc(n)}">Убрать</button></div>`).join('')}</div>`:'<p class="note">Сюда попадают игроки, которых ты заблокировал. Они не узнают об этом.</p>'}`);
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.pv)return;S.pv=Object.assign({},S.pv,{[t.dataset.pv]:t.value});S.hid=pvMy('prof')==='no';render();toast('Сохранили')});

/* ---------- 2. свои группы ---------- */
const GRM=100, rndC=()=>Math.random().toString(36).slice(2,6).toUpperCase()+'-'+(1000+Math.floor(Math.random()*9000));
/* примеры: в первой ты участник, во вторую зовут по ссылке */
const GRD=[{id:'gr-eve',n:'Эрангель по вечерам',d:'Собираемся после восьми, играем спокойно',em:{s:4,m:10,c:8},m:[['Kite','own'],['Moss','adm'],['@',''],['Lumen',''],['Tenzo','']],code:'EVE-4821',wr:'all',jn:'link'},{id:'gr-duo',n:'Дуэты без спешки',d:'Ищем пару на вечер и разбираем матчи',em:{s:1,m:17,c:9},m:[['Mirra','own'],['Osk','adm'],['Vik',''],['Echo',''],['Zed',''],['Fox','']],code:'DUO-7730',wr:'all',jn:'link',out:1}];
const grAll=()=>[...(S.grs||[]),...GRD.map(g=>Object.assign({},g,(S.grx||{})[g.id]))];
const grL=()=>guest()||!secOn('groups')?[]:grAll().filter(g=>!g.out);
const grBy=id=>grAll().find(g=>g.id===id);
const grRole=g=>(g.m.find(m=>m[0]==='@')||[])[1];
const grSet=(id,o)=>{const i=(S.grs||[]).findIndex(g=>g.id===id);if(i>=0)Object.assign(S.grs[i],o);else{S.grx=S.grx||{};S.grx[id]=Object.assign({},S.grx[id],o)}};
const emOf=o=>{const e=o.em||{s:0,m:0,c:0},q=o.lg&&(S.mq||[]).find(x=>x.id===o.lg);return{sh:e.s,mk:e.m,c:EMC[e.c]||EMC[0],img:q&&q.st===1?q.src:''}};
const emTake=(o,label)=>{o.em=Object.assign({},U.em);if(U.eml){S.mq=S.mq||[];const id='M-'+(201+S.mq.length);S.mq.unshift({id,k:'logo',src:U.eml.src,n:label,by:me(),st:0});o.lg=id}else if(!U.emk)delete o.lg;return!!U.eml};
const grAva=g=>crest(emOf(g));
const grNm=n=>n==='@'?me():n;
const GRR={own:'Владелец',adm:'Помощник'};
const grLink=g=>location.href.split('#')[0]+'#/g/'+g.code;
/* форма одна: для новой группы и для настроек */
const grForm=(g,all)=>`<form data-f="grsave" data-v="${g?g.id:''}"><label class="f">Название<input class="inp" name="n" required minlength="2" maxlength="30" placeholder="Например, Вечерние сквады" value="${g?esc(g.n):''}"></label><label class="f">Описание<input class="inp" name="d" maxlength="100" placeholder="Необязательно" value="${g?esc(g.d||''):''}"></label>${emUI()}
 <fieldset class="pvf"><legend>Кто может писать</legend><div class="tpc one">${[['all','Все участники',''],['adm','Владелец и помощники','Как канал: остальные читают']].map(([v,n,d])=>`<label><input type="radio" name="wr" value="${v}"${((g||{}).wr||'all')===v?' checked':''}><span><b>${n}</b>${d?`<small>${d}</small>`:''}</span></label>`).join('')}</div></fieldset>
 <fieldset class="pvf"><legend>Кто может войти</legend><div class="tpc one">${[['link','Любой по ссылке',''],['ask','По заявке','Ты или помощник подтверждаете']].map(([v,n,d])=>`<label><input type="radio" name="jn" value="${v}"${((g||{}).jn||'link')===v?' checked':''}><span><b>${n}</b>${d?`<small>${d}</small>`:''}</span></label>`).join('')}</div></fieldset>
 <span class="err" role="alert"></span><button class="b go w">${g?'Сохранить':'Создать группу'}</button></form>`;
/* список, кого можно позвать: закрытые игроки получают ссылку в личку или видны как недоступные */
const grCan=(n,has)=>has?['в группе',0]:pvOk(n,'grp')?['Добавить','add']:pvOk(n,'msg')?['Послать ссылку','link']:['Закрыто',0];
const frAll=()=>[...new Set([...frL(),...PLAYERS.map(p=>p.n)])].filter(n=>!S.block[n]);
const grAdd=id=>{const g=grBy(id);if(!g)return;const h=new Set(g.m.map(m=>m[0]));open_('Позвать в «'+g.n+'»',`<div class="cpk">${frAll().map(n=>{const s=(U.gi||{})[id+n],[t,k]=grCan(n,h.has(n));return`<button data-a="gradd2" data-v="${id}|${esc(n)}"${!k||s?' disabled':''}><span class="cav">${ini(n,pInfo(n).c)}</span><span class="g"><b>${esc(n)}</b><small>${h.has(n)?'Уже в группе':!k?'Не принимает приглашения':k==='link'?'Добавлять могут только друзья':frOn(n)==='y'?'Друг':'Недавно играли'}</small></span>${h.has(n)?`<i class="ivb on">${ic('ok')}</i>`:k?`<i class="ivb ${s?'on':''}">${s?ic('ok')+'Отправлено':t}</i>`:''}</button>`}).join('')}</div><button class="b w" style="margin-top:14px" data-a="copy" data-v="${esc(grLink(g))}">${ic('copy')}Скопировать ссылку</button>`)};
/* правая колонка чата: участники, роли и настройки */
const grInfo=(g,mu)=>{const r=grRole(g),adm=r==='own'||r==='adm',rq=adm&&g.rq||[];return`<div class="cwh"><span class="cav">${grAva(g)}</span><h3>${esc(g.n)}</h3><p>${pl(g.m.length,'участник','участника','участников')}</p>${g.d?`<p class="note">${esc(g.d)}</p>`:''}</div>
 <div class="cib"><button data-a="cmute" data-v="${g.id}">${ic(mu?'bell':'mute')}${mu?'Включить звук':'Без звука'}</button><button data-a="cif">${ic('find')}Поиск</button><button data-a="${adm?'gradd':'copy'}" data-v="${adm?g.id:esc(grLink(g))}">${ic(adm?'plus':'copy')}${adm?'Позвать':'Ссылка'}</button></div>
 ${rq.length?`<h4>Заявки</h4>${rq.map(n=>`<div class="uzr"><span class="cav">${ini(n,pInfo(n).c)}</span><b>${esc(n)}</b><button class="b s go" data-a="grrq" data-v="${g.id}|${esc(n)}|1">Принять</button><button class="ib" data-a="grrq" data-v="${g.id}|${esc(n)}|" aria-label="Отклонить">${ic('x')}</button></div>`).join('')}`:''}
 <h4>Участники</h4><div class="cpk">${g.m.map(([n,x])=>`<button data-a="${n==='@'?'':'grm'}" data-v="${g.id}|${esc(n)}"${n==='@'?' disabled':''}><span class="cav">${ini(grNm(n),pInfo(grNm(n)).c)}</span><span class="g"><b>${esc(grNm(n))}${n==='@'?' (ты)':''}</b><small>${GRR[x]||'Участник'}</small></span></button>`).join('')}</div>
 ${r==='own'?`<button class="b w" data-a="gred" data-v="${g.id}">${ic('gear')}Настройки группы</button><button class="b w bad" style="margin-top:8px" data-a="grdel" data-v="${g.id}">Удалить группу</button>`:`<button class="b w bad" data-a="grout" data-v="${g.id}">Выйти из группы</button>`}`};
function grPage(c){const g=grAll().find(g=>g.code===String(c||'').toUpperCase());if(!g||!secOn('groups'))return`<div style="margin-top:26px">${empty('brand/guest-chat.webp','Ссылка больше не работает','Попроси прислать новую','<a class="b go" href="#/chat">К чатам</a>')}</div>`;
 const own=g.m.some(m=>m[0]==='@')&&!g.out,w=(S.grq||{})[g.id];return`<section class="card joinp grj">${grAva(g)}<p class="note">Приглашение в группу</p><h1>${esc(g.n)}</h1>${g.d?`<p>${esc(g.d)}</p>`:''}<div class="grj-m">${g.m.slice(0,5).map(m=>ini(grNm(m[0]),pInfo(grNm(m[0])).c)).join('')}<span>${pl(g.m.length,'участник','участника','участников')}</span></div>${own&&!guest()?`<a class="b go" href="#/chat/${g.id}">Открыть чат</a>`:`<button class="b ${w?'on':'go'}" data-a="grin" data-v="${g.id}">${w?ic('clock')+'Заявка отправлена':guest()?'Войти и вступить':g.jn==='ask'?'Подать заявку':'Вступить'}</button>`}</section>`}

/* ---------- 3. кланы: создание, страница, скидка ---------- */
/* описания без выключенных игр */
CLX.forEach(c=>{const d={'c-volt':'Быстрые сквады и дуэли по будням, турниры в субботу.','c-ember':'Играем каждый вечер и разбираем матчи после игры.'}[c.id];if(d)c.d=d});
const CLMIN=5, CLMAX=50;
const clNew=id=>/^m-/.test(id||'');
const clMine=id=>(S.mcl||[]).find(c=>c.id===id);
const clNow=c=>c.mm?c.mm.length:c.m;
const clLead=id=>{const c=clMine(id);return!!c&&c.lead};
/* скидка клана: ставит организатор, до 5%. С промокодом не складывается, действует большая */
const CLD0={'c-gen1':3,'c-inv':3};
const clDp=c=>c&&c.org&&c.org!=='ryve'?(S.cd||{})[c.id]??c.d0??CLD0[c.id]??0:0;
const clOff=()=>{const id=secOn('clans')&&(!CFG.api||CFG.clanDiscount)&&myClan(),c=id&&cwC(id);return c?{c,p:clDp(c)}:null};
/* какая скидка сработает: одна на заказ, самая выгодная */
const dsBest=()=>{const p=prOn(),c=clOff(),f=n=>Math.floor(total()*n)/100;return[p?{n:'Промокод',v:f(p.p),k:'pr'}:{v:0},c&&c.p?{n:'Скидка клана',v:f(c.p),k:'cl',c:c.c,p:c.p}:{v:0},{n:'Скидка за приглашение',v:p?0:frDsc(),k:'fr'}].reduce((a,b)=>b.v>a.v?b:a)};
const clCart=()=>{const c=clOff();if(!c||!c.p||!total())return'';const b=dsBest();return`<div class="prm-on clo">${crest(c.c)}<span class="g"><b>${c.c.n}</b><small>${b.k==='cl'?`Скидка клана ${c.p}%`:'Промокод выгоднее, действует он'}</small></span>${ic(b.k==='cl'?'ok':'info')}</div>`};
/* рамка эмблемы: награда клана, когда бонусы выключены */
const clFr=id=>{if(!id||clNew(id))return'';const s=cwSum(id);return s>=600?'f2':s>=300?'f1':''};
const clCr=c=>`<span class="ccr ${clFr(c.id)}">${crest(c)}</span>`;
const CLROLE={own:'Глава клана',adm:'Помощник','':'Участник'};
const CLJ={open:['Открытый','Вступают сразу'],ask:['По заявке','Глава или помощник подтверждают']};
const clJn=c=>c.jn||(c.lv==='Любой уровень'?'open':'ask');
/* состав: у своего настоящий, у остальных пример */
const clMem=c=>{if(c.mm)return c.mm.map(([n,r])=>({n:grNm(n),r,me:n==='@',v:n==='@'?cwMe():0}));const mi=myClan()===c.id,l=(c.id==='c-ryve'?['Lumen','Mirra','Kite','Osk','Moss','Vik','Echo']:[...LDN].sort((a,b)=>lgH(a+c.id)-lgH(b+c.id)).slice(0,7)).filter(n=>n!==me()).map((n,i)=>({n,r:i?i<3?'adm':'':'own',v:Math.round(126-i*14-lgR(n+c.id)*9)}));if(mi)l.push({n:me(),r:'',me:1,v:cwMe()});return l};
const clGoals=c=>{const s=cwSum(c.id);return`<section class="card pane"><h2>Цели недели</h2><ul class="kgo">${[[300,'Серебряная рамка эмблемы'],[600,'Золотая рамка эмблемы']].map(([n,t])=>`<li class="${s>=n?'o':''}"><div><b>${t}</b><span class="num">${s>=n?ic('ok')+'Открыта':nf(s)+' из '+n}</span></div><div class="bar"><i style="width:${Math.min(100,s/n*100)}%"></i></div></li>`).join('')}<li><div><b>Корона на эмблеме</b><span>За победу в войне</span></div></li></ul><p class="note">Очки приносят все матчи участников. Рамку видят другие игроки до конца следующей недели.</p></section>`};
const clPerk=c=>{const d=clDp(c),o=c.org&&c.org!=='ryve'&&ORGS[c.org],l=[...(d?[['shop',`Скидка ${d}% в магазине`,'Применяется в корзине сама']]:[]),...(o?[['cup','Закрытые турниры',`Проводит ${o.n}`]]:[]),['chat','Свой чат','Объявления, опросы и сбор на игру'],...(NET?[['team','Свои игроки','До '+(c.max||CLMAX)+' участников']]:[['swords','Война каждую неделю','И решающий бой 12 на 12']])];return`<section class="card pane"><h2>Что даёт клан</h2><ul class="list kpk">${l.map(x=>`<li>${ic(x[0])}<span class="g">${x[1]}<small>${x[2]}</small></span></li>`).join('')}</ul>${o?`<a class="b w" style="margin-top:14px" href="#/o/${c.org}">${orgAv(c.org)}${o.n}</a>`:''}</section>`};
const clBtn=c=>{const m=myClan(),on=(S.cl||{})[c.id];return m===c.id?`<a class="b go" href="#/chat/clan">${ic('chat')}Чат клана</a>${clLead(c.id)?`<button class="b" data-a="clinv" data-v="${c.id}">${ic('plus')}Позвать</button><button class="ib box" data-a="cled" data-v="${c.id}" aria-label="Настройки клана">${ic('gear')}</button>`:`<button class="ib box" data-a="share" data-v="#/clans/c/${c.id}" aria-label="Скопировать ссылку">${ic('copy')}</button>`}`:`<button class="b ${on?'on':'go'}" data-a="clj" data-v="${c.id}">${on?ic('ok')+'Заявка отправлена':guest()?'Войти и вступить':clJn(c)==='open'?'Вступить':'Подать заявку'}</button><button class="ib box" data-a="share" data-v="#/clans/c/${c.id}" aria-label="Скопировать ссылку">${ic('copy')}</button>`};
function clOne(id){const c=CLS().find(c=>c.id===id);if(!c)return`<div style="margin-top:26px">${empty('brand/team-search-empty.webp','Клан не найден','Возможно, его распустили','<a class="b go" href="#/clans/all">Все кланы</a>')}</div>`;
 const nw=clNew(id),l=clMem(c),ld=clLead(id),A=U.clm,cups=c.org&&c.org!=='ryve'?orgCups(c.org).filter(x=>x.off>=0).slice(0,2):[],n=c.mm?c.mm.length:c.m;
 return`<section class="khd" style="--a:${c.c[0]};--b:${c.c[1]}"><a class="ib" href="${U.clB||'#/clans/all'}" aria-label="Назад">${ic('l')}</a>${clCr(c)}<div class="khd-n"><h1>${esc(c.n)}${c.tag?`<i>${esc(c.tag)}</i>`:''}</h1><p>${esc(c.d)}</p><ul class="fxs"><li>${n} из ${c.max}</li><li>${c.lv}</li><li>${CLJ[clJn(c)][0]}</li><li>${nw?'Новый клан':CLD[clDiv(id)][0]}</li></ul></div><div class="khd-a">${clBtn(c)}</div></section>
 ${ld&&(c.rq||[]).length?`<section class="card pane krq"><h2>Заявки</h2><div class="cpk">${c.rq.map(n=>`<div class="uzr"><span class="cav">${ini(n,pInfo(n).c)}</span><span class="g"><b>${pn(n)}</b><small>${pInfo(n).role||'Игрок'}</small></span><button class="b s go" data-a="clrq" data-v="${id}|${esc(n)}|1">Принять</button><button class="ib" data-a="clrq" data-v="${id}|${esc(n)}|" aria-label="Отклонить">${ic('x')}</button></div>`).join('')}</div></section>`:''}
 <div class="two"><div>${nw?clStart(c):clGoals(c)}<section class="card pane"><div class="phd"><h2>Участники</h2><span class="note num">${n} из ${c.max}</span></div><ul class="list cwp clu">${(A?l:l.slice(0,8)).map(x=>`<li class="${x.me?'me':''}" data-key="cm-${esc(x.n)}">${ini(x.n,pInfo(x.n).c)}<span class="g">${x.me?'Ты':pn(x.n)}<small>${CLROLE[x.r]}</small></span>${x.v?`<b class="num">${x.v}</b>`:''}${ld&&!x.me?`<button class="ib" data-a="clmm" data-v="${id}|${esc(x.n)}" aria-label="Действия: ${esc(x.n)}">${ic('dots')}</button>`:''}</li>`).join('')}</ul>${n>l.length?`<p class="note" style="margin-top:12px">Показаны самые активные за неделю.</p>`:''}</section></div>
 <aside>${clPerk(c)}${cups.length?`<section class="card pane"><h2>Ближайшие турниры</h2><ul class="list">${cups.map(x=>`<li>${gt(x.g)}<span class="g"><a href="#/cups/${x.id}">${x.n}</a><small>${when(x)}</small></span>${ic('r')}</li>`).join('')}</ul></section>`:''}${myClan()===id?`<button class="b w bad" data-a="${ld?'cldis':'clq'}" data-v="${id}">${ld?'Распустить клан':'Выйти из клана'}</button>`:''}</aside></div>`}
/* новый клан: сначала собрать людей */
const clStart=c=>{const n=c.mm.length,k=CLMIN-n;return`<section class="card pane cls1"><h2>${NET?'Состав клана':k>0?'Собери клан':'Клан готов к войне'}</h2><p class="note">${NET?'Зови игроков по нику или отправь ссылку.':k>0?`Война начинается с ${CLMIN} участников. Осталось позвать ${pl(k,'игрока','игроков','игроков')}.`:'Войдёте во Вторую группу в понедельник и получите первого соперника.'}</p><div class="cls1-p">${Array.from({length:CLMIN},(_,i)=>c.mm[i]?ini(grNm(c.mm[i][0]),pInfo(grNm(c.mm[i][0])).c):`<button type="button" data-a="clinv" data-v="${c.id}" aria-label="Позвать">${ic('plus')}</button>`).join('')}</div>${clLead(c.id)&&(NET||k>0)?`<div class="row"><button class="b go" data-a="clinv" data-v="${c.id}">Позвать игроков</button><button class="b" data-a="copy" data-v="${esc(location.href.split('#')[0]+'#/clans/c/'+c.id)}">${ic('copy')}Ссылка</button></div>`:''}</section>`};
const clForm=(c,org)=>`<form data-f="clsave" data-v="${(c?c.id:'')+'|'+(org||'')}"><div class="g2 clf2"><label class="f">Название<input class="inp" name="n" required minlength="2" maxlength="20" placeholder="Например, Северный ветер" value="${c?esc(c.n):''}"></label><label class="f">Тег<input class="inp" name="t" required minlength="2" maxlength="5" pattern="[A-Za-zА-Яа-яЁё0-9]{2,5}" placeholder="NORD" autocapitalize="characters" value="${c?esc(c.tag||''):''}"></label></div><label class="f">О клане<input class="inp" name="d" maxlength="120" placeholder="Когда играете и кого ищете" value="${c?esc(c.d):''}"></label>${emUI()}
 <div class="g2"><label class="f">Уровень игроков<select class="inp" name="lv">${['Любой уровень','Новички и средний','Средний и выше','Опытные'].map(x=>`<option${c&&c.lv===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="f">Как вступают<select class="inp" name="jn">${Object.keys(CLJ).map(k=>`<option value="${k}"${c&&c.jn===k?' selected':''}>${CLJ[k][0]}</option>`).join('')}</select></label></div>
 ${org?`<label class="f">Скидка участникам<select class="inp" name="dp">${[0,1,2,3,4,5].map(x=>`<option value="${x}"${(c?clDp(c):0)===x?' selected':''}>${x?x+'%':'Без скидки'}</option>`).join('')}</select></label>`:''}
 <span class="err" role="alert"></span><button class="b go w">${c?'Сохранить':'Создать клан'}</button></form>`;
/* приглашение в список кланов */
const clAd=()=>myClan()?'':`<section class="card clad"><div>${[{c:['#9BE4FF','#0B3FA8'],sh:0,mk:24},{c:['#E4FF94','#4D7C0F'],sh:3,mk:3},{c:['#FFB4A8','#A3160F'],sh:2,mk:25}].map(x=>crest(x)).join('')}</div><span class="g"><b>Собери свой клан</b><small>До ${CLMAX} игроков и несколько команд под одним знаком</small></span><button class="b go" data-a="clnew">Создать клан</button></section>`;
const orgClans=k=>ORGS[k].clans.concat((S.mcl||[]).filter(c=>c.org===k));
/* кабинет организатора: кланы и скидки */
const orgClCab=k=>!secOn('clans')?'':`<section class="card pane"><div class="phd"><h2>Кланы</h2><button class="b s" data-a="clnew" data-v="${k}">${ic('plus')}Новый</button></div><ul class="list occ">${orgClans(k).map(c=>`<li data-key="oc-${c.id}">${crest(c)}<span class="g"><a href="#/clans/c/${c.id}">${esc(c.n)}</a><small>${c.mm?c.mm.length:c.m} из ${c.max}</small></span><span class="pvs"><select class="inp" data-cdp="${c.id}" aria-label="Скидка: ${esc(c.n)}">${[0,1,2,3,4,5].map(x=>`<option value="${x}"${clDp(c)===x?' selected':''}>${x?'Скидка '+x+'%':'Без скидки'}</option>`).join('')}</select></span></li>`).join('')}</ul><p class="note" style="margin-top:12px">Скидка видна только участникам и действует, пока не закончится бюджет. С промокодом не складывается: сработает большая.</p></section>`;
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.cdp)return;S.cd=Object.assign({},S.cd,{[t.dataset.cdp]:+t.value});render();toast(+t.value?`Участники получат скидку ${t.value}%`:'Скидка выключена')});
const clInv=id=>{const c=cwC(id),h=new Set(clMem(c).map(m=>m.n));open_('Позвать в клан',`<div class="cpk">${frAll().map(n=>{const s=(U.gi||{})[id+n],ok=pvOk(n,'grp');return`<button data-a="clinv2" data-v="${id}|${esc(n)}"${h.has(n)||!ok||s?' disabled':''}><span class="cav">${ini(n,pInfo(n).c)}</span><span class="g"><b>${esc(n)}</b><small>${h.has(n)?'Уже в клане':ok?frOn(n)==='y'?'Друг':'Недавно играли':'Принимает приглашения от друзей'}</small></span>${ok&&!h.has(n)?`<i class="ivb ${s?'on':''}">${s?ic('ok')+'Отправлено':'Позвать'}</i>`:''}</button>`}).join('')}</div><button class="b w" style="margin-top:14px" data-a="copy" data-v="${esc(location.href.split('#')[0]+'#/clans/c/'+id)}">${ic('copy')}Скопировать ссылку</button>`)};

/* ---------- действия ---------- */
const invp0=ACT.invp, dmto0=v=>{closeSheet();if(v!=='Kite')S.dm=v;location.hash='#/chat/'+dmId(v)};
const ASO={
 pvpre(v){S.pv=Object.assign({},PVP[v][1]);S.hid=v==='shut';render();toast('Профиль: '+PVP[v][0].toLowerCase())},
 pvsee(){pvSee()}, blist(){blUI()}, bldel(v){delete S.block[v];render();blUI()},
 dmto(v){need(()=>S.block[v]?open_(v,`<p class="note">Игрок в твоём чёрном списке.</p><div class="row"><button class="b" data-a="close">Понятно</button><button class="b go" data-a="block" data-v="${esc(v)}">Разблокировать</button></div>`):pvOk(v,'msg')||(S.sent['dm-'+v]||[]).length?dmto0(v):pvNo(v,'msg'))},
 invp(v){need(()=>pvOk(v,'inv')?invp0(v):pvNo(v,'inv'))},
 vis(){S.pv=Object.assign({},S.pv,{prof:pvMy('prof')==='no'?'all':'no'});S.hid=pvMy('prof')==='no';render()},
 grnew(){need(()=>{emOpen(0);U.em={s:4,m:Math.floor(Math.random()*MARKS.length),c:Math.floor(Math.random()*EMC.length)};open_('Новая группа',grForm(),1)})},
 gred(v){const g=grBy(v);U.em=Object.assign({},g.em);U.eml=null;U.emo=0;U.emk=1;open_('Настройки группы',grForm(g),1)},
 gradd(v){grAdd(v)},
 gradd2(v){const[id,n]=v.split('|'),g=grBy(id);if(!g)return;if(g.m.length>=GRM)return toast('В группе уже '+GRM+' участников');if(pvOk(n,'grp'))grSet(id,{m:[...g.m,[n,'']]});else{U.gi=U.gi||{};U.gi[id+n]=1;CH.push(dmId(n),{t:`Заходи в группу «${g.n}»`,go:['Открыть','#/g/'+g.code]})}render();grAdd(id)},
 grm(v){const[id,n]=v.split('|'),g=grBy(id),r=grRole(g),x=(g.m.find(m=>m[0]===n)||[])[1],o=r==='own',can=o||r==='adm'&&!x;open_(n,`<div class="stackv"><button class="b w" data-a="dmto" data-v="${esc(n)}">Написать</button>${pKnown(n)?`<a class="b w" href="#/player/${encodeURIComponent(n)}">Профиль игрока</a>`:''}${o?`<button class="b w" data-a="grro" data-v="${v}">${x==='adm'?'Снять с помощников':'Сделать помощником'}</button><button class="b w" data-a="grgive" data-v="${v}">Передать группу</button>`:''}${can?`<button class="b w bad" data-a="grkick" data-v="${v}">Убрать из группы</button>`:''}</div>`)},
 grro(v){const[id,n]=v.split('|'),g=grBy(id);grSet(id,{m:g.m.map(m=>m[0]===n?[n,m[1]==='adm'?'':'adm']:m)});closeSheet();render()},
 grgive(v){const[id,n]=v.split('|'),g=grBy(id);grSet(id,{m:g.m.map(m=>m[0]===n?[n,'own']:m[0]==='@'?['@','adm']:m)});closeSheet();render();toast('Теперь владелец группы '+n)},
 grkick(v){const[id,n]=v.split('|'),g=grBy(id);grSet(id,{m:g.m.filter(m=>m[0]!==n)});closeSheet();render();toast(n+' больше не в группе')},
 grrq(v){const[id,n,y]=v.split('|'),g=grBy(id);grSet(id,{rq:(g.rq||[]).filter(x=>x!==n),m:y?[...g.m,[n,'']]:g.m});closeSheet();render();toast(y?n+' теперь в группе':'Заявка отклонена')},
 grdel(v){ask('Удалить группу?','Переписка исчезнет у всех участников. Вернуть её нельзя.','Удалить','grdel2',v)},
 grdel2(v){S.grs=(S.grs||[]).filter(g=>g.id!==v);if(GRD.some(g=>g.id===v))grSet(v,{out:1});delete S.sent[v];closeSheet();location.hash='#/chat';render();toast('Группа удалена')},
 grout(v){ask('Выйти из группы?','Вернуться можно по ссылке.','Выйти','grout2',v)},
 grout2(v){const g=grBy(v);grSet(v,{out:1,m:g.m.filter(m=>m[0]!=='@')});closeSheet();location.hash='#/chat';render();toast('Ты вышел из группы')},
 grin(v){need(()=>{const g=grBy(v);if(g.jn==='ask'){S.grq=S.grq||{};S.grq[v]=1;render();return toast('Заявка отправлена')}grSet(v,{out:0,m:[...g.m.filter(m=>m[0]!=='@'),['@','']]});location.hash='#/chat/'+v;render();toast('Ты в группе «'+g.n+'»')})},
 clnew(v){need(()=>{if(!v&&myClan())return toast('Ты уже в клане. Сначала выйди из него',{ic:'info'});emOpen(0);U.em={s:Math.floor(Math.random()*4),m:Math.floor(Math.random()*MARKS.length),c:Math.floor(Math.random()*EMC.length)};open_('Новый клан',clForm(null,v||''),1)})},
 cled(v){const c=clMine(v);U.em=Object.assign({},c.em);U.eml=null;U.emo=0;U.emk=1;open_('Настройки клана',clForm(c,c.org||''),1)},
 clinv(v){need(()=>clInv(v))},
 clinv2(v){const[id,n]=v.split('|'),c=cwC(id);U.gi=U.gi||{};U.gi[id+n]=1;CH.push(dmId(n),{t:`Зову в клан «${c.n}»`,go:['Открыть клан','#/clans/c/'+id]});const m=clMine(id);if(m)setTimeout(()=>{if(guest()||!clMine(id)||m.mm.some(x=>x[0]===n)||m.mm.length>=m.max)return;m.mm.push([n,'']);render();toast(n+' теперь в клане',{ic:'team'})},3500);clInv(id)},
 clrq(v){const[id,n,y]=v.split('|'),c=clMine(id);c.rq=c.rq.filter(x=>x!==n);if(y&&!c.mm.some(m=>m[0]===n))c.mm.push([n,'']);render();toast(y?n+' теперь в клане':'Заявка отклонена')},
 clmm(v){const[id,n]=v.split('|'),c=clMine(id),x=(c.mm.find(m=>m[0]===n)||[])[1];open_(n,`<div class="stackv"><button class="b w" data-a="dmto" data-v="${esc(n)}">Написать</button><button class="b w" data-a="clro" data-v="${v}">${x==='adm'?'Снять с помощников':'Сделать помощником'}</button><button class="b w bad" data-a="clkick" data-v="${v}">Убрать из клана</button></div>`)},
 clro(v){const[id,n]=v.split('|'),m=clMine(id).mm.find(m=>m[0]===n);m[1]=m[1]==='adm'?'':'adm';closeSheet();render()},
 clkick(v){const[id,n]=v.split('|'),c=clMine(id);c.mm=c.mm.filter(m=>m[0]!==n);closeSheet();render();toast(n+' больше не в клане')},
 cldis(v){ask('Распустить клан?','Чат и состав исчезнут у всех участников. Вернуть клан нельзя.','Распустить','cldis2',v)},
 cldis2(v){S.mcl=(S.mcl||[]).filter(c=>c.id!==v);if(S.clan===v)S.clan=0;delete S.sent.clan;closeSheet();location.hash='#/clans/all';render();toast('Клан распущен')}
};
const FSO={
 bladd(f){const n=f.n.value.trim();if(!n)return;if(n===me())return toast('Себя добавить нельзя',{ic:'info'});S.block[n]=true;render();blUI()},
 grsave(f,v){const n=f.n.value.trim(),d=f.d.value.trim(),e=Guard.text(n+' '+d);if(e){f.querySelector('.err').textContent=e;return}const o={n,d,wr:f.wr.value,jn:f.jn.value},lg=emTake(o,'Картинка группы '+n);U.emk=0;if(v){grSet(v,o);closeSheet();render();return toast(lg?'Сохранили, картинка на проверке':'Сохранили')}
  const id='gr-'+Date.now().toString(36);(S.grs=S.grs||[]).unshift(Object.assign({id,m:[['@','own']],code:rndC()},o));closeSheet();location.hash='#/chat/'+id;render();setTimeout(()=>grAdd(id),350)},
 clsave(f,v){const[id,org]=v.split('|'),n=f.n.value.trim(),tag=f.t.value.trim().toUpperCase(),d=f.d.value.trim(),er=t=>{f.querySelector('.err').textContent=t},e=Guard.text(n+' '+tag+' '+d);if(e)return er(e);if(CLS().some(c=>c.id!==id&&c.n.toLowerCase()===n.toLowerCase()))return er('Клан с таким названием уже есть');
  const o={n:esc(n),tag:esc(tag),d:esc(d||'Недавно создан, набирает игроков.'),lv:f.lv.value,jn:f.jn.value};let c=clMine(id);const nw=!c;if(nw){c={id:'m-'+Date.now().toString(36),max:CLMAX,lead:1,mm:[['@','own']],rq:['Tenzo','Nova'].filter(x=>pInfo(x)&&!S.block[x]),...(org?{org}:{})};(S.mcl=S.mcl||[]).unshift(c)}Object.assign(c,o);const lg=emTake(c,'Логотип клана '+n);U.emk=0;clPaint(c);if(org)S.cd=Object.assign({},S.cd,{[c.id]:+f.dp.value});if(nw&&!myClan()){S.clan=c.id;S.cw=null}closeSheet();location.hash='#/clans/c/'+c.id;render();toast(nw?lg?'Клан создан, логотип на проверке':'Клан создан':'Сохранили')}
};
/* цвет и знак берём из редактора эмблемы */
const clPaint=c=>{const e=emOf(c);c.c=e.c;c.sh=e.sh;c.mk=e.mk;c.m=c.mm.length;if(e.img)c.img=e.img;else delete c.img};
{const i=SCN.length,b={r:'solo',cups:true,rec:true};SCN.push({n:'Приватность профиля',...b,go:'#/profile/settings'},{n:'Закрытый профиль игрока',...b,go:'#/player/Lumen'},{n:'Группа в «Общении»',...b,go:'#/chat/gr-eve'},{n:'Приглашение в группу',...b,go:'#/g/DUO-7730'},{n:'Свой клан',...b,go:'#/clans/all',set(){S.clan=0}},{n:'Корзина со скидкой клана',...b,go:'#/checkout',set(){S.clan='c-gen1';S.cart={'pubg/uc-id/i660':1};S.pid.pubg='5123456789'}});SG.push(['Приватность, группы, кланы',[i+1,i+2,i+3,i+4,i+5,i+6]])}
