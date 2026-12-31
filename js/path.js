/* Турниры: подбор двумя вопросами, путь турнира по времени и строка ближайшего матча. */
'use strict';
/* ---------- подбор: с кем и когда ---------- */
const PTF={1:'Один',2:'Вдвоём',3:'Втроём',4:'Вчетвером',5:'Впятером'},PTD=[['','Неважно'],['0','Сегодня'],['1','Завтра'],['7','На неделе']];
const ptGo=c=>c.c<c.max&&cupAt(c)>Date.now()&&ownCup(c)&&sdFit(c)&&!joined(c.id);
/* только те составы, турниры для которых сейчас есть */
const ptFmt=()=>[['','Неважно'],...[...new Set(allCups().filter(c=>c.off>=0&&inG('cups',c.g)).map(c=>perTeam(c.f)))].filter(n=>PTF[n]).sort().map(n=>[String(n),PTF[n]])];
const ptAsk=(k,h,o)=>{const f=fl('cups');return`<div class="nq"><h3>${h}</h3><div class="seg" role="group" aria-label="${h}">${o.map(([v,n])=>`<button data-a="ff" data-v="cups|${k}|${v}" aria-pressed="${(f[k]||'')===v}">${n}</button>`).join('')}</div></div>`};
/* состав не повторяем, если он уже есть в названии турнира */
const ptF=c=>c.n.toLowerCase().includes(c.f.toLowerCase())?'':c.f+', ';
const ptPick=c=>{const solo=perTeam(c.f)===1;return`<section class="card nb" data-key="nb-${c.id}">${pic(c.img)}<div class="nb-b"><small>Подходит тебе</small><h2>${c.n}</h2><p>${when(c)}. ${g1()?"":gmO(c.g).n+", "}${(ptF(c)+c.len).replace(/^./,x=>x.toUpperCase())}</p>
 <dl><div><dt>Приз</dt><dd>${c.prize}</dd></div><div><dt>Свободно</dt><dd class="num">${c.max-c.c} из ${c.max}</dd></div><div><dt>До старта</dt><dd>${cdUI(cupSt(c))}</dd></div></dl></div>
 <a class="open" href="#/cups/${c.id}" aria-label="${esc(c.n)}, подробнее"></a><div class="nb-a">${solo?`<button class="b go" data-a="join" data-v="${c.id}">Участвовать</button>`:`<a class="b go" href="#/cups/${c.id}">Подать заявку</a>`}<span class="note">${solo?(guest()||!nbHas(c.g)?'Нужен только игровой ID':'В одно нажатие'):'Нужна команда'}</span></div></section>`};
function ptOpen(lg=''){const l=cupList(),b=l.find(ptGo),rest=l.filter(c=>c!==b),all=U.more&&U.more.pt;
 return`<section class="nqs">${ptAsk('fmt','С кем играешь?',ptFmt())}${ptAsk('day','Когда?',PTD)}</section>
 ${b?ptPick(b):none('cups','Подходящего турнира нет','Выбери другой день или состав','<a class="b" href="#/calendar">Календарь</a>')}
 ${lg}
 ${rest.length?`<div class="sec"><h2>${b?'Ещё варианты':'Уже заняты или идут'}</h2></div><div class="card curs">${rest.slice(0,all?99:6).map(c=>cupR(c,1)).join('')}</div>${rest.length>6&&!all?`<button class="b w mrb" data-a="more" data-v="pt">Показать ещё ${rest.length-6}</button>`:''}`:''}`}

/* ---------- путь турнира: кнопка только у текущего шага ---------- */
function ptWay(c,j,txt,btn){const t0=cupSt(c),res=c.c>=c.max&&j==='joined',i=j==='result'?5:j==='live'?3:j==='ready'?2:j==='check'?1:j?1:0,d=c.off===0?'':dl(c.off)+', ',pay=(ORGS[orgOf(c)]||{}).pay||'';
 const st=[['Запись',c.max>c.c?`Свободно ${c.max-c.c} из ${c.max}`:'Мест нет, есть резерв'],['Подтверждение',`${d}${ckHM(t0-18e5)}–${ckHM(ckEnd(c))}`],['Комната',`${d}${ckHM(ckEnd(c))}`],['Игра',`${d}${c.at}, ${c.len}`],['Результат','Счёт и снимок итогов'],['Приз',pay?'Выдадут '+pay:'После проверки']];
 return`<ol class="nwy" data-key="nwy">${st.map(([n,s],x)=>`<li class="${x<i?'d':x===i?'c':''}"${x===i?' aria-current="step"':''}><i>${x<i?ic('ok'):x+1}</i><div><b>${x===0&&j?(res?'Ты в резерве':'Ты записан'):n}</b><small class="num">${s}</small>${x===i?`<p>${txt}</p><div class="nwy-b">${btn}</div>`:''}</div></li>`).join('')}</ol>`}

/* страница матча до начала: сначала запись, потом подтверждение, потом комната */
const ptWait=(c,j)=>{const d=c.off===0?'':dl(c.off).toLowerCase()+' ',room=ckHM(ckEnd(c));return cdRow(c)+(j==='joined'?`<h2>${c.c>=c.max?'Ты в резерве':'Ты записан'}</h2><p class="note">${c.c>=c.max?'Если место освободится, напишем и попросим подтвердить участие.':`Подтвердить участие нужно ${d}с ${ckHM(cupSt(c)-18e5)} до ${room} МСК. Кнопка появится здесь.`}</p>`
 :j==='check'?`<h2>Подтверди участие</h2><p class="note">До ${room} МСК, иначе место перейдёт резерву.</p><button class="b go w" data-a="confirm" data-v="${c.id}">Подтвердить участие</button>`
 :`<h2>Участие подтверждено</h2><p class="note">Комната откроется ${d}в ${room} МСК. ID и пароль появятся здесь.</p><button class="b w" data-a="mst" data-v="${c.id}|1">Открыть комнату (пример)</button>`)+tgLn()};
/* «Мои»: ближайший турнир крупно и с нужной кнопкой, остальные карточками */
const ptDo=c=>{const j=joined(c.id);return j==='check'?['Подтверди участие',ckEnd(c),'Подтвердить',1]:j==='live'?['Матч идёт',0,'К матчу']:j==='ready'?['До старта',cupSt(c),'К матчу']:['До старта',cupSt(c),'Открыть']};
function ptMine(l){l=l.filter(c=>!resOf(c.id));if(!l.length)return'';const c=l.find(c=>c.off>=0&&!['missed','result'].includes(joined(c.id))),rest=l.filter(x=>x!==c);if(!c)return`<div class="tcg">${l.map(cupC).join('')}</div>`;const j=joined(c.id),x=ptDo(c);
 return`<section class="card nb" data-key="nm-${c.id}">${pic(c.img)}<div class="nb-b"><small>${j==='live'?'Идёт сейчас':'Ближайший турнир'}</small><h2>${c.n}</h2><p>${when(c)}. ${g1()?'':gmO(c.g).n+', '}${c.f}, ${c.len}</p><dl><div><dt>${x[0]}</dt><dd>${x[1]?cdUI(x[1]):'Карта '+(cupMaps(c)[1]?2:1)}</dd></div><div><dt>Приз</dt><dd>${c.prize}</dd></div><div><dt>Участие</dt><dd>${j==='ready'||j==='live'?'Подтверждено':j==='check'?'Ждёт тебя':c.c>=c.max?'В резерве':'Записан'}</dd></div></dl></div>
 <a class="open" href="#/cups/${c.id}" aria-label="${esc(c.n)}, подробнее"></a><div class="nb-a">${x[3]?`<button class="b go" data-a="confirm" data-v="${c.id}">Подтвердить участие</button>`:`<a class="b go" href="#/${j==='joined'?'cups':'match'}/${c.id}">${j==='joined'?'К турниру':'К матчу'}</a>`}<a class="b" href="#/chat/${cupChat(c.id)}">${ic('chat')}Чат</a></div></section>${rest.length?`<div class="sec"><h2>Дальше</h2></div><div class="card curs">${rest.map(c=>cupR(c,1)).join('')}</div>`:''}`}

/* ---------- строка ближайшего матча на остальных страницах ---------- */
const ptNext=()=>guest()?null:CUPS.filter(c=>c.off>=0&&c.off<2&&joined(c.id)&&!['missed','result'].includes(joined(c.id))).sort((a,b)=>cupSt(a)-cupSt(b))[0];
function ptStrip(){const r=route(),c=ptNext(),e=document.getElementById('nst');if(!c||!rtOn('#/cups')||['home','cups','match','chat','admin','checkout','order','create','org','control'].includes(r[0])||r[0]==='shop'&&r[1]){e&&e.remove();return}
 const j=joined(c.id),x=ptDo(c);
 const n=e||document.createElement('div');if(!e){n.id='nst';n.className='nst0';$('#top').after(n)}const h=`<div><span><b>${c.n}</b><small>${x[0]}${x[1]?' '+cdUI(x[1]):''}</small></span>${x[3]?`<button class="b s go" data-a="confirm" data-v="${c.id}">${x[2]}</button>`:`<a class="b s" href="#/${j==='joined'?'cups':'match'}/${c.id}">${x[2]}</a>`}</div>`;if(n._h!==h){n._h=h;n.innerHTML=h}}
