/* RYVE ARENA: создание турнира по шагам (#/create).
   Черновик хранится в S.nc, готовый турнир в S.org. На сервере это POST /cups (docs/03-server.md).
   Выключатель: sections.create */
'use strict';
const NCT=[
 {id:'fast',img:'cups/night.webp',n:'Быстрый на вечер',d:'Один на один, 32 места, около трёх часов',o:{f:'1×1',sys:'Сетка на вылет',max:32,at:'20:00',in:0}},
 {id:'team',img:'cups/c-gorod.webp',n:'Командный на выходных',d:'Сетка на вылет, 16 команд',o:{f:'T',sys:'Сетка на вылет',max:16,at:'17:00',in:6}},
 {id:'maps',img:'cups/miramar.webp',n:'Серия карт',d:'Одно лобби, три карты, очки за каждую',o:{g:'pubg',f:'Сквад',sys:'Серия карт',max:16,at:'19:00',in:3,maps:3}},
 {id:'prak',img:'cups/c-poligon.webp',n:'Праки',d:'Тренировочные карты без приза, очки как в турнире',o:{g:'pubg',n:'Вечерние праки',f:'Сквад',sys:'Серия карт',max:16,at:'20:00',in:1,maps:3}},
 {id:'new',ic:'plus',n:'С чистого листа',d:'Выберешь всё сам',o:{}}];
const NCF={pubg:['Соло','Дуо','Сквад','1×1'],cs2:['1×1','2×2','5×5'],dota:['1×1','5×5'],ml:['1×1','5×5'],valorant:['1×1','2×2','5×5']}, ncF=g=>NCF[g]||['Соло','1×1','Дуо','2×2','Трио','3×3','Сквад','5×5'];
const NCS=[['Сетка на вылет','Проиграл, значит выбыл'],['Швейцарка','Все играют поровну, места по очкам'],['Серия карт','Одно лобби, сумма очков за карты']];
const ncSys=o=>isBR(o.g)&&!/×/.test(o.f)?['Серия карт']:['Сетка на вылет','Швейцарка'];
const NCP=['Основа','Время и места','Приз и правила','Проверка'];
const NCA=[['14','С 14 лет','Нужно согласие родителей'],['16','С 16 лет','До 18 с согласием родителей'],['18','Только 18+','Проверим перед выдачей приза']];
/* обложки на выбор: у PUBG Mobile большой набор на разный формат, карту и время суток. Первой идёт подходящая формату */
const NCV=['drop','c-poligon','c-vysadka','night','sprint','c-snajper','duo','duo-2','duo-3','river','pyatnica','c-gorod','c-most','miramar','winter','c-pobeda'].map(x=>'cups/'+x+'.webp'), NCD={'Соло':'cups/night.webp','Дуо':'cups/duo.webp','Сквад':'cups/pyatnica.webp','1×1':'cups/c-snajper.webp'};
const ncImg=(g,f)=>g==='pubg'?[...new Set([NCD[f]||NCV[0],...NCV])]:[...new Set([...(CFR.cups||CUPS).filter(c=>c.g===g).map(c=>c.img),`cups/g-${g}.webp`].filter(x=>!/g-(pubg|cs2|dota)\./.test(x)))].slice(0,6);
const ncIso=n=>{const d=dayAt(n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const ncNew=o=>{const g=o.g||(gmOn(S.game,'cups')?S.game:Object.keys(AG).find(k=>gmOn(k,'cups'))),f=o.f==='T'?(g==='pubg'?'Сквад':'5×5'):o.f||ncF(g)[0],x=Object.assign({step:1,n:'',max:16,at:'19:00',maps:3,p:'',cur:g==='pubg'?'UC':'₽',age:'16',ow:'',sd:'По FACEIT',lv:'Любой',vw:'tpp',dv:'mob',sh:1,vid:0,vo:0},o,{g,f,iso:o.iso||ncIso(o.in==null?7:o.in)});if(!ncF(g).includes(f))x.f=ncF(g)[0];if(!ncSys(x).includes(x.sys))x.sys=ncSys(x)[0];x.img=x.img||ncImg(g,x.f)[0];return x};
/* сколько играть: раунды и примерное время */
function ncPlan(o){const n=Math.max(2,+o.max||2),t=perTeam(o.f),br=o.sys==='Серия карт',r=br?+o.maps||1:o.sys==='Швейцарка'?Math.ceil(Math.log2(n)):Math.ceil(Math.log2(n)),m=r*(br?40:o.f==='1×1'?25:50),h=Math.round(m/30)/2;
 return{who:n*t,t:`${n} ${t>1?plw(n,'команда','команды','команд'):plw(n,'игрок','игрока','игроков')}${t>1?', '+pl(n*t,'игрок','игрока','игроков'):''}`,r:br?pl(r,'карта','карты','карт'):pl(r,'раунд','раунда','раундов'),h:'около\u00a0'+String(h).replace('.',',')+'\u00a0ч',end:hmOf(new Date(new Date(o.iso+'T'+(o.at||'19:00')).getTime()+m*6e4))}}
const ncPr=o=>+o.p>0?nf(+o.p)+' '+o.cur:'';
const ncDay=o=>{const d=o.iso.split('-').map(Number);return d[2]+' '+MG[d[1]-1]};
/* свои турниры, которые можно провести ещё раз */
const ncPast=()=>[...(S.org||[]).map((o,i)=>({n:o.n,g:o.g,t:`${o.f}, ${o.max} ${plw(o.max,'место','места','мест')}`,v:'o'+i})),...(S.oc?CUPS.filter(c=>c.org===S.oc).map(c=>({n:c.n,g:c.g,t:`${c.f}, ${c.max} ${plw(c.max,'место','места','мест')}`,v:'c'+c.id})):[])].slice(0,6);
/* правила сторонних турниров PUBG MOBILE: в названии нельзя слова официальных турниров, бренды и знаки игры */
const NCBAN=/(?<![a-zа-яё])(?:global|championships?|champions?|seasons?|leagues?|split|pro|professional|divisions?|masters?|challengers?|icons?|cups?|open|series|official|pubg|krafton|tencent|глобальн[а-яё]*|чемпион[а-яё]*|сезон[а-яё]*|лиг(?:а|и|е|у|ой|ам|ах)?|сплит[а-яё]*|про|профессиональн[а-яё]*|дивизион[а-яё]*|мастерс|челленджер[а-яё]*|икон[а-яё]*|куб(?:ок|к[а-яё]+)|официальн[а-яё]*|пабг|пубг)(?![a-zа-яё])/i;
const ncBan=o=>{const m=o.g==='pubg'&&String(o.n||'').match(NCBAN);return m?`Слово «${m[0]}» нельзя в названии по правилам PUBG MOBILE`:''};
const ncErr=(o,s)=>s===1&&!(o.n||'').trim()?'Напиши название':s===1&&Guard.text(o.n)?Guard.text(o.n):s===1&&ncBan(o)?ncBan(o):s===2&&!(+o.max>=2&&+o.max<=128)?'Участников может быть от 2 до 128':s===2&&(!o.iso||!o.at)?'Укажи дату и время':s===2&&new Date(o.iso+'T'+o.at)<new Date()?'Это время уже прошло':'';
const ncRad=(k,l,o,c='')=>`<div class="tpc ${c}">${l.map(([v,n,d])=>`<label><input type="radio" name="${k}" data-nc="${k}" value="${v}"${String(o[k])===String(v)?' checked':''}><span>${d?`<b>${n}</b><small>${d}</small>`:n}</span></label>`).join('')}</div>`;
const ncChk=(k,n,d,o)=>`<li><span class="g">${n}<small>${d}</small></span>${sw('nct',k,!!o[k],n)}</li>`;
function ncStep(o){const s=o.step;
 if(s===1)return`<label class="f">Название<input class="inp" data-nc="n" maxlength="40" value="${esc(o.n||'')}" placeholder="Например, Ночная высадка">${o.g==='pubg'?'<small class="note">Без слов вроде «кубок», «лига» и «сезон» и без названий брендов: так требует PUBG MOBILE</small>':''}</label>
  ${g1()?'':`<fieldset><legend>Игра</legend><div class="ncg">${Object.keys(AG).filter(g=>gmOn(g,'cups')).sort((a,b)=>isMy(b)-isMy(a)).map(g=>`<button type="button" data-a="ncg" data-v="${g}" aria-pressed="${g===o.g}">${gt(g)}<span>${gmO(g).s}</span></button>`).join('')}</div></fieldset>`}
  <fieldset><legend>Формат</legend>${ncRad('f',ncF(o.g).map(x=>[x,x]),o,'ncf')}</fieldset>
  <fieldset><legend>Как проводим</legend>${ncRad('sys',NCS.filter(x=>ncSys(o).includes(x[0])).map(x=>[x[0],x[0],x[1]]),o,'one')}</fieldset>${prStep(o)}`;
 if(s===2)return`<div class="g2"><label class="f">Дата<input class="inp" type="date" data-nc="iso" min="${ncIso(0)}" value="${o.iso}"></label><label class="f">Начало, МСК<input class="inp" type="time" data-nc="at" value="${o.at}"></label></div>
  <fieldset><legend>${perTeam(o.f)>1?'Сколько команд':'Сколько игроков'}</legend>${ncRad('max',(o.sys==='Серия карт'?perTeam(o.f)===1?[32,48,64,100]:perTeam(o.f)===2?[16,24,32,50]:[8,12,16,25]:[8,16,32,64]).map(x=>[x,x]),o,'ncf')}<label class="f nco">Или своё число<input class="inp num" data-nc="max" inputmode="numeric" maxlength="3" value="${o.max}"></label></fieldset>
  ${o.sys==='Серия карт'?`<fieldset><legend>Сколько карт</legend>${ncRad('maps',[1,2,3,4,5].map(x=>[x,x]),o,'ncf')}</fieldset>`:''}
  ${S.oc?`<fieldset><legend>Кто может участвовать</legend>${ncRad('ow',[['','Все игроки','Запись открыта каждому'],['1','Только свои','Запишутся игроки, которых привёл ты']],o,'one')}</fieldset>`:''}
  ${o.g==='pubg'?`<fieldset><legend>Уровень игроков</legend>${ncRad('lv',LVG.map(([v,n,d])=>[v||'Любой',n,d]),o,'ncl')}</fieldset>`:''}
  ${o.g==='cs2'?`<div class="g2"><label class="f">Посев<select class="inp" data-nc="sd">${['По FACEIT','Случайный'].map(x=>`<option${o.sd===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="f">Уровень FACEIT<select class="inp" data-nc="lv">${['Любой','1–3','1–5','4–7','8–10'].map(x=>`<option${o.lv===x?' selected':''}>${x}</option>`).join('')}</select></label></div>`:''}`;
 if(s===3){const p=ncPr(o);return`<div class="g2 ncp"><label class="f">Призовой фонд<input class="inp num" data-nc="p" inputmode="numeric" maxlength="7" placeholder="Можно без приза" value="${esc(o.p||'')}"></label><label class="f">Чем платим<select class="inp" data-nc="cur">${['UC','₽'].map(x=>`<option${o.cur===x?' selected':''}>${x}</option>`).join('')}</select></label></div>
  ${p&&+o.p>=100?`<ul class="ncs">${przSplit({prize:p}).map((x,i)=>`<li><i class="num">${i+1}</i><span>место</span><b class="num">${x}</b></li>`).join('')}</ul>`:''}
  ${prStep(o)}<fieldset><legend>Возраст участников</legend>${ncRad('age',NCA,o,'one')}</fieldset>
  <fieldset><legend>Условия</legend><ul class="list">${ncChk('sh','Снимок итогов обязателен','Без снимка счёт не принимаем',o)}${ncChk('vid','Запись экрана по просьбе судьи','Для призовых матчей',o)}${ncChk('vo','Голосовая связь в команде','Канал создадим за час до старта',o)}</ul></fieldset>${secOn('rules')?`<a class="lnk" href="#/doc/rules" target="_blank" rel="noopener">Общие правила турниров${ic('r')}</a>`:''}`}
 const x=ncPlan(o);return`<dl class="kv ncv">${[['Турнир',o.n,1],['Игра',gmO(o.g).n+', '+o.f,1],['Система',o.sys,1],...(o.g==='pubg'?[['Вид',prN(VWS,o.vw),1],['Устройства',prN(DVS,o.dv),3]]:[]),['Старт',ncDay(o)+', '+o.at+' МСК',2],['Участники',x.t+(o.ow?', только свои':''),2],...(o.g==='pubg'?[['Уровень',(LVG.find(a=>a[0]===o.lv)||LVG[0])[1],2]]:[]),['Продлится',x.r+', '+x.h,2],['Приз',ncPr(o)||'Без приза',3],['Возраст',NCA.find(a=>a[0]===o.age)[1],3],['Условия',[o.sh?'снимок итогов':'',o.vid?'запись экрана':'',o.vo?'голосовая связь':''].filter(Boolean).join(', ').replace(/^./,c=>c.toUpperCase())||'Без дополнительных',3]].map(([a,b,s])=>`<div><dt>${a}</dt><b>${esc(b)}</b><button class="lnk" data-a="ncst" data-v="${s}" aria-label="Изменить: ${a}">Изменить</button></div>`).join('')}</dl><p class="note">Турнир сохранится черновиком. Игроки увидят его, когда ты откроешь заявки в пульте.</p>`}
const ncCard=o=>{const x=ncPlan(o);return`<article class="tc ncc"><div class="tc-i">${pic(o.img)}</div><div class="tc-b"><h3>${esc(o.n)||'Твой турнир'}</h3><p class="tcx"><span>${ncDay(o)}, ${o.at} МСК</span>${ncPr(o)?`<b class="num">${ic('cup')}${ncPr(o)}</b>`:''}</p><ul class="fxs">${g1()?'':`<li>${gi(o.g)}${gmO(o.g).s}</li>`}<li>${o.f}</li><li>${o.sys}</li></ul><div class="pl num"><span>${x.t}</span><span>${x.r}, ${x.h}</span></div></div></article>`};
function createPage(){if(guest())return`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Создай свой турнир','Войди, и мы проведём по шагам','<button class="b go" data-a="login">Войти</button>')}</div>`;
 const o=S.nc,head=(t,d)=>`<div class="ph"><button class="ib box" data-a="ncx" aria-label="Назад">${ic('l')}</button><div><h1>${t}</h1><p class="note">${d}</p></div>${o?`<span class="sp"></span><button class="b" data-a="ncdrop">${o.i!=null?'Не сохранять':'Начать заново'}</button>`:''}</div>`;
 if(!o){const l=ncPast();return head('Новый турнир','Выбери заготовку, её можно поменять на любом шаге')+`<div class="nct">${NCT.filter(t=>!t.o.g||gmOn(t.o.g,'cups')).map(t=>`<button class="card" data-a="nctp" data-v="${t.id}">${t.img?pic(t.img):`<span>${ic(t.ic)}</span>`}<b>${t.n}</b><small>${t.d}</small></button>`).join('')}</div>${l.length?`<div class="sec"><h2>Повторить прошлый</h2></div><div class="ncr">${l.map(x=>`<button class="card orgr" data-a="ncrep" data-v="${x.v}">${gt(x.g)}<span class="g"><b>${esc(x.n)}</b><small>${x.t}</small></span>${ic('reply')}</button>`).join('')}</div>`:''}`}
 const e=U.nce?ncErr(o,o.step):'';
 return head(o.i!=null?'Изменить турнир':'Новый турнир',`Шаг ${o.step} из 4: ${NCP[o.step-1].toLowerCase()}`)+`<ol class="steps eq ncst">${NCP.map((n,i)=>`<li class="${i+1<o.step?'d':i+1===o.step?'c':''}">${i+1<o.step?`<button data-a="ncst" data-v="${i+1}">${n}</button>`:n}</li>`).join('')}</ol>
 <div class="two ncw" style="margin-top:0"><section class="card pane" data-key="nc-${o.step}">${ncStep(o)}<span class="err" role="alert">${e}</span><div class="row ncn">${o.step>1?'<button class="b" data-a="ncgo" data-v="-1">Назад</button>':''}<button class="b go" data-a="ncgo" data-v="1">${o.step<4?'Дальше':o.i!=null?'Сохранить изменения':'Сохранить черновик'}</button></div></section>
 <aside><p class="grp">Так увидят игроки</p>${ncCard(o)}<p class="grp ncit">Обложка</p><div class="ncis${o.g==='pubg'?' all':''}" role="group" aria-label="Обложка">${ncImg(o.g).map(x=>`<button data-a="nci" data-v="${x}" aria-pressed="${x===o.img}" aria-label="Обложка">${pic(x)}</button>`).join('')}</div></aside></div>`}
/* поля пишутся в черновик сразу, поэтому обновление страницы ничего не теряет */
const ncSet=(t,go)=>{const o=S.nc,k=t.dataset.nc;if(!o||!k)return;let v=t.value;if(k==='max'||k==='p')v=t.value=v.replace(/\D/g,'');o[k]=v;if(k==='f'&&!ncSys(o).includes(o.sys))o.sys=ncSys(o)[0];go?render():save()};
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.nc)ncSet(t,1)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.nc)ncSet(t,1)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('input[data-nc]')){e.preventDefault();A.ncgo(1)}});
const ncOut=o=>({n:o.n.trim(),g:o.g,f:o.f,sys:o.sys,iso:o.iso,d:ncDay(o),at:o.at,max:+o.max,prize:ncPr(o),p:o.p,cur:o.cur,maps:+o.maps||3,age:o.age,sh:o.sh,vid:o.vid,vo:o.vo,img:o.img,st:0,...(o.g==='pubg'?{vw:o.vw,dv:o.dv,lv:o.lv}:{}),...(o.ow?{own:1}:{}),...(o.g==='cs2'?{sd:o.sd,lv:o.lv}:{})});
const ncFrom=x=>ncNew({n:x.n,g:x.g,f:x.f,sys:x.sys||(isBR(x.g)?'Серия карт':'Сетка на вылет'),max:x.max,at:x.at,p:String(money(x.prize||'')||''),cur:/₽/.test(x.prize||'')?'₽':x.prize?'UC':undefined,img:x.img,ow:x.own?'1':'',maps:x.maps||parseInt(x.len)||3,...(x.age?{age:x.age,sh:x.sh,vid:x.vid,vo:x.vo}:{}),...(x.sd?{sd:x.sd,lv:x.lv}:{}),...(Array.isArray(x.lv)&&x.g==='pubg'?{lv:x.lv.join('–')}:{}),...(x.vw?{vw:x.vw,dv:x.dv,lv:x.lv||'Любой'}:{})});
const ACR={
 newcup(){need(()=>{if(S.nc&&S.nc.i!=null)S.nc=null;U.ncB=location.hash;location.hash='#/create'})},
 nctp(v){S.nc=ncNew(Object.assign({},NCT.find(t=>t.id===v).o));render();scrollTo(0,0)},
 ncrep(v){const x=v[0]==='o'?S.org[+v.slice(1)]:CUPS.find(c=>c.id===v.slice(1)),n=x.n.match(/^(.*?), выпуск (\d+)$/);S.nc=ncFrom(x);S.nc.n=(n?`${n[1]}, выпуск ${+n[2]+1}`:x.n+', выпуск 2').slice(0,40);S.nc.step=2;if(route()[0]==='create')render();else{U.ncB=location.hash;location.hash='#/create'}toast('Всё перенесли, осталось выбрать дату')},
 editcup(v){S.nc=Object.assign(ncFrom(S.org[v]),{i:+v,iso:S.org[v].iso});U.ncB='#/org/'+v;location.hash='#/create'},
 ncg(v){const o=S.nc;Object.assign(o,{g:v,cur:v==='pubg'?'UC':'₽',img:ncImg(v)[0]});if(!ncF(v).includes(o.f))o.f=ncF(v)[0];if(!ncSys(o).includes(o.sys))o.sys=ncSys(o)[0];render()},
 nci(v){S.nc.img=v;render()}, nct(v){S.nc[v]=S.nc[v]?0:1;render()}, ncst(v){S.nc.step=+v;U.nce=0;render();scrollTo(0,0)},
 ncgo(v){const o=S.nc;if(+v<0){o.step--;U.nce=0;return render()}if(ncErr(o,o.step)){U.nce=1;render();const b=document.querySelector('.ncw .err');b&&b.scrollIntoView({block:'nearest'});return}U.nce=0;if(o.step<4){o.step++;render();return scrollTo(0,0)}
  for(const s of[1,2])if(ncErr(o,s)){o.step=s;U.nce=1;return render()}
  const x=ncOut(o);S.org=S.org||[];let i=o.i;if(i!=null){x.st=S.org[i].st;S.org[i]=x}else i=S.org.push(x)-1;S.nc=null;location.hash='#/org/'+i;toast(o.i!=null?'Изменения сохранены':'Черновик готов, открой заявки')},
 ncx(){const b=U.ncB&&U.ncB!=='#/create'?U.ncB:'#/cups';if(S.nc&&S.nc.i!=null)S.nc=null;location.hash=b},
 ncdrop(){const e=S.nc&&S.nc.i!=null;S.nc=null;U.nce=0;if(e)return A.ncx();render()}
};
{const b={r:'captain',cups:true,rec:true},d=()=>({n:'Турнир выходного дня',g:'pubg',f:'Сквад',sys:'Серия карт',max:16,at:'19:00',prize:'6 000 UC',maps:3,img:'cups/squad.webp',age:'16',sh:1,vid:0,vo:0,d:'14 декабря',iso:ncIso(-7),st:4});
SCN.push({n:'Новый турнир, заготовки',...b,go:'#/create',set(){S.nc=null;S.org=[d()]}},{n:'Новый турнир, приз и правила',...b,go:'#/create',set(){S.nc=Object.assign(ncFrom(d()),{step:3})}},{n:'Турнир завершён, повторить',...b,go:'#/org/0',set(){S.org=[d()]}})}
SCN.push({n:'Новый сезон, мягкий сброс',r:'solo',cups:true,rec:true,go:'#/profile/pubg',set(){szNew('pubg')}});SG.find(x=>x[0]==='Виджет, профиль, магазин')[1].push(SCN.length);
