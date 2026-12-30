/* RYVE ARENA v84: игроки партнёра и их друзья, соперник по свободному времени, замена перед матчем, выплаты.
   S.out кто не сможет в матче, S.sbs кого позвали на замену, S.pay свой приз для примера, S.pcf подтверждённые выплаты. */
'use strict';

/* ---------- чей это игрок ----------
   Друг, которого позвал игрок партнёра, закрепляется за тем же партнёром. На сервере это поле из журнала приглашений */
const PBY={Mirra:'genesis',Osk:'genesis',Fox:'invisible'};
const pBy=n=>{const k=n===me()&&!guest()?S.by:PBY[n];return k&&ORGS[k]&&secOn('orgs')?k:''};

/* ---------- соперник по свободному времени ---------- */
const opFree=(t,d,h)=>{const s=+t.at.slice(0,2);return h>=s&&h<=Math.min(23,s+3)&&lgR(t.id+'fr'+d)<.7};
const opAll=()=>tmTop('pubg').filter(t=>t!==MINE);
const opAt=t=>U.tbp?+opFree(t,(dayAt(U.tbp.o).getDay()+6)%7,+U.tbp.at.slice(0,2)):0;
/* одно ближайшее общее время на команду: сначала там, где наших больше, потом ближе по рейтингу */
function opSug(){const o=[],my=tmRate(MINE);for(const t of opAll()){let b=null;for(const w of avWin())for(let h=Math.max(18,w.h);h<w.e&&h<23;h++)if(opFree(t,w.d,h)){const x={t,off:w.off,h,k:w.k,no:w.no};if(!b||x.k>b.k||x.k===b.k&&x.off<b.off)b=x;break}if(b)o.push(b)}
 return o.sort((a,b)=>b.k-a.k||Math.abs(tmRate(a.t)-my)-Math.abs(tmRate(b.t)-my)).slice(0,3)}
function opPane(){if(!secOn('battles')||tbNow())return'';const l=opSug();return l.length?`<section class="card pane"><h2>Соперники на это время</h2><ul class="list avw opl">${l.map(x=>`<li>${crest(x.t)}<span class="g"><b>${x.t.n}</b><small>${wd(x.off)}, ${avH(x.h)}, рейтинг ${nf(tmRate(x.t))}</small></span><button class="b s" data-a="opc" data-v="${x.t.id}|${x.off}|${x.h}">${S.role==='captain'&&!S.gave?'Вызвать':'Предложить'}</button></li>`).join('')}</ul></section>`:''}

/* ---------- замена перед матчем ---------- */
const sbOut=id=>((S.out||{})[id]||{}), sbOf=(id,n)=>((S.sbs||{})[id]||{})[n];
const sbLine=id=>S.line&&S.line[id]||roster().map(m=>m[0]);
const sbCap=()=>S.role==='captain'&&!S.gave;
const sbNext=()=>inTeam()?mrL().filter(x=>x.tm&&x.id!=='trn'&&!x.demo&&x.t>Date.now()).sort((a,b)=>a.t-b.t)[0]:null;
const sbAt=x=>new Date(x.t+108e5).toISOString().slice(11,16);
const sbWhen=x=>`${dl(Math.floor((x.t+108e5)/DAY)-Math.floor((Date.now()+108e5)/DAY))}, ${sbAt(x)} МСК`;
/* состав и готовность к ближайшему матчу в одном списке */
function sbPane(){const x=sbNext();if(!x||!secOn('subs'))return'';const cap=sbCap(),l=mrTeam(x.id,x.ok),free=/^t-/.test(x.id)&&l.length<4,w=sbOf(x.id,''),re=roster().filter(m=>!l.some(p=>p[0]===m[0])),dots=n=>cap&&n!==me()&&roster().some(m=>m[0]===n)?`<button class="ib" data-a="mem" data-v="${esc(n)}" aria-label="Действия: ${esc(n)}">${ic('dots')}</button>`:'';
 return`<section class="card pane sbp" data-key="sbp"><h2>Состав</h2><p class="note"><a href="${/^t-/.test(x.id)?x.to:'#/cups/'+x.id}">${esc(x.n)}</a>, ${sbWhen(x).replace(/^(Сегодня|Завтра)/,m=>m.toLowerCase())}</p><ul class="list">${l.map(p=>{const n=p[0],o=sbOut(x.id)[n],s=sbOf(x.id,n),mi=n===me();return`<li data-key="sb-${esc(n)}">${ini(n,p[1])}<span class="g">${mi?'Ты':pn(n)}<small class="${o&&!s?'sbn':p[2]?'okc':''}">${s?`Ждём ответа от ${esc(s)}`:o?'Не сможет сыграть':p[4]?'Готов, на замене':p[2]?'Готов':'Ещё не ответил'}</small></span>${s?`<button class="b s" data-a="sbx" data-v="${x.id}|${esc(n)}">Отменить</button>`:cap&&!mi&&(o||!p[2])?`<button class="b s ${o?'go':''}" data-a="sbo" data-v="${x.id}|${esc(n)}">Заменить</button>`:mi&&!o?`<span class="sbb">${p[2]?'':`<button class="b s go" data-a="sbok" data-v="${x.id}">Готов</button>`}<button class="b s" data-a="mrno" data-v="${x.id}">Не смогу</button></span>`:mi&&cap?`<button class="b s go" data-a="sbo" data-v="${x.id}|${esc(n)}">Заменить</button>`:mi?`<button class="b s" data-a="sbback" data-v="${x.id}">Смогу</button>`:''}${dots(n)}</li>`}).join('')}${re.map(m=>`<li data-key="sr-${esc(m[0])}">${ini(m[0],m[2])}<span class="g">${pn(m[0])}<small>В запасе</small></span>${dots(m[0])}</li>`).join('')}${free?`<li data-key="sb-free"><span class="in fr">${ic('plus')}</span><span class="g">Свободное место<small>${w?`Ждём ответа от ${esc(w)}`:'Можно позвать на один матч'}</small></span>${w?`<button class="b s" data-a="sbx" data-v="${x.id}|">Отменить</button>`:cap?`<button class="b s" data-a="sbo" data-v="${x.id}|">Позвать</button>`:''}</li>`:''}</ul>${cap&&roster().length<4?`<button class="lnk sbr" data-a="recruit">${ic(S.open?'ok':'plus')}${S.open?'Набор открыт, закрыть':'Найти постоянного игрока'}</button>`:''}</section>`}
/* кого позвать: сначала свои из запаса, потом та же роль и подходящее время */
function sbCand(x,out){const l=sbLine(x.id),role=(roster().find(m=>m[0]===out)||[])[1]||'',at=sbAt(x),busy=new Set(Object.values((S.sbs||{})[x.id]||{}));
 const own=roster().filter(m=>!l.includes(m[0])&&!sbOut(x.id)[m[0]]).map(m=>({n:m[0],role:m[1],c:m[2],own:1,ok:1}));
 const ot=[...PLAYERS.filter(p=>p.g==='pubg').map(p=>({n:p.n,role:p.role,at:p.at,c:p.c})),...['Vik','Echo','Fox'].map((n,i)=>({n,role:['Снайпер','Штурмовик','Поддержка'][i],at:['19:00','18:00','20:00'][i],c:pInfo(n).c}))].filter(p=>!l.includes(p.n)&&!own.some(o=>o.n===p.n)&&!roster().some(m=>m[0]===p.n)).map(p=>Object.assign(p,{ok:p.at<=at}));
 return[...own,...ot].filter(p=>!busy.has(p.n)&&p.ok).map(p=>Object.assign(p,{r:pRate(p.n,'pubg'),same:!!role&&p.role===role})).sort((a,b)=>(b.own||0)-(a.own||0)||b.same-a.same||b.r-a.r).slice(0,5)}
function sbSheet(id,out){const x=mrL().find(x=>x.id===id);if(!x)return;const l=sbCand(x,out);open_(out?out===me()?'Кто сыграет за тебя':'Замена для '+esc(out):'Позвать на матч',`<p class="note" style="margin-bottom:12px">${esc(x.n)}, ${sbWhen(x)}. Все в списке свободны в это время.</p>${l.length?`<ul class="list">${l.map(p=>`<li>${ini(p.n,p.c)}<span class="g"><b>${pn(p.n)}</b><small>${p.role}${p.same?', та же роль':''}, рейтинг ${nf(p.r)}${p.own?', из твоей команды':''}</small></span><button class="b s go" data-a="sbgo" data-v="${id}|${esc(out)}|${esc(p.n)}">Позвать</button></li>`).join('')}</ul>`:'<p>Сейчас все заняты. Открой набор в команду, и заявки придут сюда.</p>'}`)}
let sbT=0;
function sbWait(){clearTimeout(sbT);if(!Object.values(S.sbs||{}).some(o=>Object.keys(o).length))return;sbT=setTimeout(()=>{for(const id in S.sbs)for(const out in S.sbs[id]){const n=S.sbs[id][out],l=[...sbLine(id)];delete S.sbs[id][out];if(!mrL().some(x=>x.id===id)||l.includes(n))continue;const i=l.indexOf(out);if(i<0)l.push(n);else l[i]=n;S.line=S.line||{};S.line[id]=l;S.sbk=S.sbk||{};S.sbk[id+'|'+n]=1;if(S.out&&S.out[id])delete S.out[id][out];CH.push('team',{t:out?`На матч вместо ${out} выйдет ${n}`:`${n} сыграет с нами этот матч`});render();toast(`${n} в составе на матч`,{ic:'ok',go:['К команде','#/teams/my']});return sbWait()}},3400)}
addEventListener('load',()=>sbWait());

/* ---------- выплаты ----------
   Показываем только ник, приз и время. ID, карты и телефоны сюда не попадают */
const PYK=[['','Все'],['cup','Турниры'],['lg','Дуэли'],['gf','Розыгрыши']];
/* первые места прошедшего турнира: то же видно на странице турнира */
function cupTop(c){const n=perTeam(c.f);if(!isBR(c.g)){const l=[c.win,'Oris','Moss','Vik','Nova','Tenzo','Lumen','Pike'].map((x,i)=>x===c.win&&i?'Zed':x);return[l[0],l[6],l[2],l[5],l[1]]}
 return[c.win,...(n>2?['North Stars','Blackout','Red Drop','Midnight Four','Frostbite']:n===2?['Kite и Lumen','Vik и Fox','Echo и Rio','Oris и Pike']:['Kite','Moss','Lumen','Drax','Echo']).filter(x=>x!==c.win)].slice(0,5)}
function payAll(){const o=[],add=(k,id,who,what,sum,off,h,to,tm,org)=>{const key=id+'|'+who,x=org&&org!=='ryve'?3+lgH(key+'t')%8:1+lgH(key+'t')%4,t=h+x,d=off+Math.floor(t/24),go=d>0||d===0&&t%24>(new Date().getUTCHours()+3)%24;o.push({k,key,who,what,sum,off:Math.min(0,d),x,to,tm,org,st:go?'go':(S.pcf||{})[key]||who!==me()&&lgR(key+'c')>.18?'ok':'sent'})};
 for(const c of CUPS.filter(c=>c.off<0&&c.win)){const s=przSplit(c);cupTop(c).slice(0,3).forEach((n,i)=>add('cup','c-'+c.id,!guest()&&S.pay&&c.id==='p-snow'&&i===2?me():n,`${c.n}, ${i+1}-е место`,s[i],c.off,+c.at.slice(0,2)+2,'#/cups/'+c.id,perTeam(c.f)>2,c.org))}
 if(secOn('ladder')){const wk=(dayAt(0).getDay()+6)%7+1;for(const L of LD)LDN.map((n,i)=>[n,lgR(L.id+n+'prev')+i*.02]).sort((a,b)=>a[1]-b[1]).slice(0,LDZ).forEach((x,i)=>add('lg','l-'+L.id,x[0],`${L.n}, ${i+1}-е место`,L.pr[Math.min(i,3)],-wk,24,'#/ladder/'+L.id))}
 for(const e of EVENTS.filter(e=>e.gf&&e.gf.win).map(evInfo).filter(e=>e.over))e.gf.win.forEach(w=>add('gf','g-'+e.id,w[0],e.n,'Приз',e.f==null?-1:e.f,20,'#/events/'+e.id));
 const mi=x=>!guest()&&x.who===me()?0:1;return o.sort((a,b)=>mi(a)-mi(b)||b.off-a.off||(a.st==='go'?0:1)-(b.st==='go'?0:1))}
const paySum=(l,u)=>l.filter(x=>x.sum.includes(u)).reduce((s,x)=>s+money(x.sum),0);
const PYS={go:['Отправляем','clock'],sent:['Отправлено','send'],ok:['Получено','ok']};
const payRow=x=>{const mi=x.who===me()&&!guest(),two=/ и /.test(x.who);return`<li class="${mi?'me':''}" data-key="py-${esc(x.key)}">${x.tm?crest(lgT(x.who)):ini(x.who,pInfo(x.who).c)}<span class="g"><b>${mi?'Ты':x.tm||two?esc(x.who):pn(x.who)}</b><small><a href="${x.to}">${esc(x.what)}</a></small></span><b class="num pys">${x.sum}</b><span class="pyt">${mi&&x.st==='sent'?`<button class="b s go" data-a="pyok" data-v="${esc(x.key)}">Приз пришёл</button>`:`<span class="rdz ${x.st==='ok'?'ok':''}">${ic(PYS[x.st][1])}${PYS[x.st][0]}</span>`}<small>${x.st==='go'?'Итог проверен':`${dl(x.off)==='Сегодня'?'Сегодня':x.off===-1?'Вчера':dm(x.off)}, за ${x.x} ч`}</small></span></li>`};
function payPage(){const a=payAll(),f=U.pyk||'',q=(U.pyq||'').trim().toLowerCase(),l=a.filter(x=>(!f||x.k===f)&&(!q||(x.who+' '+x.what).toLowerCase().includes(q))),n=U.pya?l.length:12,m=a.filter(x=>x.st!=='go'&&x.off>-31),T=m.map(x=>x.x).sort((x,y)=>x-y),w=a.filter(x=>x.st==='go').length,uc=paySum(m,'UC'),rb=paySum(m,'₽');
 return`<div class="ph"><a class="ib box" href="#/cups" aria-label="К турнирам">${ic('l')}</a><h1>Выплаты призов</h1></div><p class="note pyi">Кто и когда получил приз за турниры${bnOn()?', дуэли и розыгрыши':' и дуэли'}. Победитель сам отмечает, что приз пришёл. Пока это данные для примера.</p><div class="oks pyo"><div class="card"><small>За 30 дней</small><b class="num">${nf(uc)} UC</b><span>${rb?`и ${nf(rb)} ₽`:'призовых'}</span></div><div class="card"><small>Призов выдано</small><b class="num">${m.length}</b><span>за 30 дней</span></div><div class="card"><small>Обычно за</small><b class="num">${T.length?T[T.length>>1]:0} ч</b><span>после итога</span></div><div class="card"><small>Отправляем сейчас</small><b class="num">${w}</b><span>${w?'придут сегодня':'всё отправлено'}</span></div></div>
 <div class="fl2 pyf"><div class="seg" role="group" aria-label="Что показать">${PYK.filter(x=>x[0]==='lg'?secOn('ladder'):x[0]!=='gf'||bnOn()).map(x=>`<button data-a="pyk" data-v="${x[0]}" aria-pressed="${x[0]===f}">${x[1]}</button>`).join('')}</div><div class="srch pyq"><input class="inp" type="search" autocomplete="off" data-pyq placeholder="Найти ник или турнир" aria-label="Найти выплату" value="${esc(U.pyq||'')}">${ic('find')}</div></div>
 <div class="two pyw"><div><section class="card pane pyl"><ul class="list">${l.slice(0,n).map(payRow).join('')||'<li><span class="g">Ничего не нашли. Проверь ник.</span></li>'}</ul>${l.length>12?`<button class="b w" data-a="pya">${U.pya?'Свернуть':'Показать ещё '+(l.length-12)}</button>`:''}</section></div>
 <aside><section class="card pane"><h2>Как выдаём призы</h2><ol class="lhow">${[['Проверяем итог','Судья смотрит снимки и споры.'],['Отправляем приз','UC приходят на игровой ID, рубли переводом.'],['Ты подтверждаешь','После этого здесь появится «Получено».']].map((x,i)=>`<li><b>${i+1}</b><div>${x[0]}<small>${x[1]}</small></div></li>`).join('')}</ol></section><section class="card pane"><h2>Приз не пришёл?</h2><p class="note">Напиши, и мы проверим перевод.</p><a class="b w" href="#/help/new">${ic('help')}Написать</a></section><p class="note pyn">ID и реквизиты не показываем.</p></aside></div>`}
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-pyq]')){U.pyq=e.target.value;U.pya=0;render()}});

/* ---------- действия ---------- */
Object.assign(ANX,{
 opc(v){const[id,o,h]=v.split('|');U.tbp={o:+o,at:avH(+h),f:1};A.tbn(id)},
 sbo(v){const i=v.indexOf('|');if(!sbCap())return;sbSheet(v.slice(0,i),v.slice(i+1))},
 sbgo(v){const[id,out,n]=v.split('|');if(!sbCap())return;S.sbs=S.sbs||{};(S.sbs[id]=S.sbs[id]||{})[out]=n;if(out){S.out=S.out||{};(S.out[id]=S.out[id]||{})[out]=1}closeSheet();render();toast(`${n} получит приглашение`,{ic:'send'});sbWait()},
 sbx(v){const i=v.indexOf('|');if(S.sbs&&S.sbs[v.slice(0,i)])delete S.sbs[v.slice(0,i)][v.slice(i+1)];render();toast('Приглашение отозвано')},
 sbme(id){S.out=S.out||{};(S.out[id]=S.out[id]||{})[me()]=1;if(S.join[id]==='ready')S.join[id]='joined';if(/^t-/.test(id))delete S.mt[id];const x=mrL().find(x=>x.id===id);CH.push('team',{t:'Не смогу сыграть'+(x?': '+x.n+', '+sbWhen(x):'')});render();mrUI();toast('Капитан увидит и найдёт замену',{ic:'info'})},
 sbok(id){if(/^t-/.test(id))S.mt[id]={s:1};else S.join[id]='ready';render();mrUI();toast('Отметили, ждём на матче')},
 sbback(id){if(S.out&&S.out[id])delete S.out[id][me()];render();toast('Ты снова в составе')},
 sbno(id){const c=!/^t-/.test(id);closeSheet();c?A.leave(id):A.tbq()},
 pyk(v){U.pyk=v;U.pya=0;render()}, pya(){U.pya=!U.pya;render()},
 pyok(v){S.pcf=S.pcf||{};S.pcf[v]=1;render();toast('Спасибо, отметили «Получено»')}
});

/* ---------- сценарии ---------- */
{const i=SCN.length,b={cups:true,rec:true,r:'captain'},g=()=>{S.tbi='no';S.tb={i:Date.now(),op:'north',d:dayK(1),at:'20:00',bo:1,s:'ok'};S.mt={}};SCN.push(
 {n:'Замена перед матчем',...b,go:'#/teams/my',set(){g();S.out={'t-north':{Mirra:1}}}},
 {n:'Участник не сможет сыграть',...b,r:'member',go:'#/teams/my',set(){g()}},
 {n:'Выплаты',...b,go:'#/payouts'},
 {n:'Приз пришёл, подтверди',...b,go:'#/payouts',set(){S.pay=1}},
 {n:'Друг стал игроком Genesis',...b,r:'solo',go:'#/i/Mirra',set(){S.fby='Mirra';S.by='genesis';S.fr={Mirra:'y'}}});
SG.push(['Замена, выплаты, партнёры',[1,2,3,4,5].map(x=>i+x)])}
