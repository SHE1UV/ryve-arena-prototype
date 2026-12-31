/* Итог турнира: место, приз, срок выплаты и следующий турнир. Плюс первый турнир сразу после входа. */
'use strict';
/* p место, k устранения, t когда результат утверждён, c когда игрок попросил приз, d когда приз пришёл */
const resOf=id=>{const r=(S.res||{})[id];return r||(joined(id)==='result'?{p:3,k:7}:null)};
const resPrz=(c,r)=>r.p<4?przSplit(c)[r.p-1]:'';
/* срок организатора: «до 24 часов» превращаем в точное время */
const resH=c=>+((((ORGS[orgOf(c)]||{}).pay||'').match(/\d+/))||[24])[0];
const resBy=t=>{const d=new Date(t),n=new Date,s=(a,b)=>a.toDateString()===b.toDateString();return hm(t)+(s(d,n)?' сегодня':s(d,new Date(+n+864e5))?' завтра':' '+d.getDate()+' '+MG[d.getMonth()])};
const resUC=c=>/UC/.test(c.prize);
const resNext=id=>{const c=CUPS.find(c=>c.id===id),l=nextOf(c.g).filter(x=>x.id!==id&&ptGo(x));return l.find(x=>perTeam(x.f)===perTeam(c.f))||l[0]};
function resPage(id){const c=CUPS.find(c=>c.id===id),r=c&&resOf(id);if(!r)return`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Итога пока нет','Он появится, когда судья утвердит результат',`<a class="b go" href="#/cups${c?'/'+id:''}">${c?'К турниру':'Все турниры'}</a>`)}</div>`;
 const z=resPrz(c,r),pid=S.pid.pubg,by=r.c&&r.c+resH(c)*36e5,n=resNext(id),pts=isBR(c.g)?rtPl(r.p):0,cur=r.d?4:r.c?2:1;
 const way=[['Результат утверждён',r.t?hm(r.t):''],[r.c?'ID подтверждён':'Подтверди игровой ID',r.c?hm(r.c):''],['Приз в пути',by&&!r.d?'Придёт до '+resBy(by):r.d?'':`Обычно ${(ORGS[orgOf(c)]||{}).pay||'до 24 часов'}`],['Приз получен',r.d?hm(r.d):'']];
 return`<div class="ph"><a class="ib box" href="#/cups/${id}" aria-label="К турниру">${ic('l')}</a><h1>Итог турнира</h1></div>
 <section class="card itg ${r.p<4?'itg-p':''}">${pic(c.img)}<div class="itg-b"><small>${c.n}, ${dm(c.off)}</small><strong class="num">${r.p}<i>место</i></strong><p>${r.p===1?'Победа! Ты лучший из '+c.max:r.p<4?'Ты в призах, среди '+c.max+' участников':r.p<=10?'Десятка лучших из '+c.max:'Из '+c.max+' участников'}</p></div>
  <dl><div><dt>Устранений</dt><dd class="num">${r.k}</dd></div>${pts&&!pmOn(me(),c.g)?`<div><dt>Рейтинг</dt><dd class="num ${pts>0?'up':''}">${sg(pts)}</dd></div>`:''}<div><dt>Приз</dt><dd class="num">${z||'Нет'}</dd></div></dl></section>
 <div class="two itg2">${z?`<section class="card pane"><h2>${r.d?'Приз получен':r.c?'Приз в пути':'Забери приз: '+z}</h2><ol class="acl">${way.map(([a,b],i)=>`<li class="${i<cur?'d':i===cur?'c':''}"><i>${i<cur?ic('ok'):''}</i><span class="g"><b>${a}</b>${b?`<small>${b}</small>`:''}</span></li>`).join('')}</ol>${r.c?r.d?'':`<p class="bcb"><span>Получатель</span><b class="num">${pid&&idNick('pubg',pid)?esc(idNick('pubg',pid))+', ':''}ID ${esc(maskId(r.i||pid||''))}</b></p>${secOn('demo')?`<button class="b w" data-a="resd" data-v="${id}">Приз пришёл (пример)</button>`:''}<a class="lnk itg-h" href="#/help/new/${id}">${ic('help')}Приз задерживается</a>`:`<button class="b go w" data-a="prize" data-v="${id}">Получить приз</button>`}</section>`
  :`<section class="card pane"><h2>До призов ${pl(r.p-3,'место','места','мест')}</h2><p class="note">Призы получают первые три места. ${pts>0?`Рейтинг вырос на ${pts}, и соперники в следующий раз будут ближе к тебе по силе.`:'Рейтинг скоро подберёт соперников ближе к тебе по силе.'}</p>${secOn('teams')&&perTeam(c.f)===1?'<a class="b w" href="#/teams">Найти команду</a>':''}</section>`}
 <aside class="card pane"><h2>Поделиться</h2><p class="note" style="margin-bottom:14px">Готовая картинка с местом и названием турнира</p>${rcB('me|'+id,'Картинка с итогом','w')}<a class="b w" style="margin-top:8px" href="#/cups/${id}">Страница турнира</a></aside></div>
 ${n?`<div class="sec"><h2>Сыграть ещё</h2></div>${ptPick(n)}`:''}`}
/* приз, который ещё не забрали: показываем в ленте, в уведомлениях и в «Моих» */
const resWait=()=>{for(const[id,r]of Object.entries(S.res||{})){const c=CUPS.find(c=>c.id===id);if(c&&r.p<4&&!r.c)return{c,r}}return null};
const resMy=()=>Object.keys(S.join).filter(id=>resOf(id)).map(id=>CUPS.find(c=>c.id===id)).filter(Boolean);
const resRow=()=>{const l=guest()?[]:resMy();return l.length?`<div class="sec"><h2>Сыграно</h2></div><div class="card rsl">${l.map(c=>{const r=resOf(c.id),z=resPrz(c,r);return`<a href="#/result/${c.id}">${pic(c.img)}<span class="g"><b>${c.n}</b><small>${dm(c.off)}, ${r.p}-е место</small></span><em class="${z&&!r.c?'go':''}">${z?r.d?'Приз получен':r.c?'Приз в пути':'Забрать '+z:'Итог'}</em>${ic('r')}</a>`}).join('')}</div>`:''};
SEC.result='cups';

/* первый турнир: один раз, сразу после первого входа */
const fcCup=()=>{const g=nbG(),l=nextOf(g).filter(c=>perTeam(c.f)===1&&ptGo(c));return l.find(c=>c.lv&&c.lv[0]===1&&c.off<3)||l[0]};
const fcOn=()=>secOn('cups')&&!nb().fc&&!nb().done&&!nb().old&&!nbJ()&&!S.orders.length;
function fcAsk(){if(!fcOn())return;const c=fcCup();if(!c)return;nb().fc=1;nb().on=1;save();
 open_('Первый турнир',`<div class="fct">${pic(c.img)}<div><b>${c.n}</b><small>${when(c)}</small></div></div><dl class="fcd"><div><dt>Приз</dt><dd>${c.prize}</dd></div><div><dt>Свободно</dt><dd class="num">${c.max-c.c} из ${c.max}</dd></div><div><dt>Вход</dt><dd>Бесплатно</dd></div></dl><p class="note">Играешь один, команда не нужна. ${nbHas(c.g)?'Записаться можно в одно нажатие.':'Спросим только '+nbId(c.g).t+'.'}</p><button class="b go w" data-a="join" data-v="${c.id}">Участвовать</button><button class="b w" style="margin-top:8px" data-a="close">Сначала осмотрюсь</button>`)}

const ARS={
 prize(id){id=id||'open';const c=CUPS.find(c=>c.id===id);open_('Получить приз',`<form data-f="prize" data-v="${id}"><p class="note" style="margin-bottom:14px">${resPrz(c,resOf(id)||{p:3})} за ${(resOf(id)||{p:3}).p}-е место. ${resUC(c)?'Отправим на игровой ID.':'Организатор напишет, куда перевести приз.'}</p><label class="f">PUBG ID<input class="inp num" name="i" required inputmode="numeric" pattern="[0-9]{5,12}" title="От 5 до 12 цифр" value="${esc(S.pid.pubg||'')}"></label><button class="b go w">Отправить</button></form>`)},
 resok(id){const m=S.mt[id],c=CUPS.find(c=>c.id===id);(S.res=S.res||{})[id]={p:Math.max(1,Math.min(c.max,m.a||1)),k:m.b,t:Date.now()};S.join[id]='result';location.hash='#/result/'+id;render()},
 resd(id){S.res[id].d=Date.now();render();toast('Приз получен')}
};
const FRS={prize(f,id){idGate(f,'pubg',()=>{const r=Object.assign({t:Date.now()-6e5},resOf(id)||{p:3,k:7},{c:Date.now(),i:f.i.value.trim()});S.pid.pubg=r.i;(S.res=S.res||{})[id]=r;S.join[id]='result';S.x='';closeSheet();location.hash='#/result/'+id;render();toast('Заявка на приз отправлена')})}};

{const i=SCN.length,b={r:'solo',cups:true,rec:true},T=()=>Date.now();SCN.push(
 {n:'Итог: призовое место',...b,go:'#/result/open',set(){S.join={open:'result'};S.res={open:{p:2,k:11,t:T()-9e5}}}},
 {n:'Итог: приз в пути',...b,go:'#/result/open',set(){S.pid.pubg='5123456789';S.idn={'pubg:5123456789':'Ravenoff_89'};S.join={open:'result'};S.res={open:{p:1,k:14,t:T()-72e5,c:T()-54e5,i:'5123456789'}}}},
 {n:'Итог: без приза',...b,go:'#/result/open',set(){S.join={open:'result'};S.res={open:{p:9,k:5,t:T()-9e5}}}});
 SG.push(['Итог турнира',Array.from({length:SCN.length-i},(_,k)=>i+k+1)])}
