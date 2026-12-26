/* RYVE ARENA: профиль игрока, лента «Для тебя», сезонный пропуск, прямой эфир и повтор покупки.
   Сезонный пропуск выключается одной строкой: FEAT.pass=false в js/data.js, вместе с ним исчезают все ссылки и блоки.
   Статистика, соперники и ход матчей тестовые: считаются от имени игрока и текущего времени. */
'use strict';
const pn=(n,g)=>`<a class="pnm" href="#/player/${encodeURIComponent(n)}${g?'/'+g:''}">${esc(n)}</a>`;

/* ---------- кто этот игрок ---------- */
const PMAP={pubg:['Erangel','Miramar','Vikendi','Livik'],cs2:['Mirage','Inferno','Nuke','Ancient'],dota:['Captains Mode','Solo Mid','Turbo']};
const PCUP={pubg:['Открытый кубок RYVE','Вечерний дуэт','Ладдер PUBG','Снежный старт'],cs2:['Clutch Night','Ладдер CS2','Лига дуэлей'],dota:['Мид на мид','Ладдер Dota 2','Aegis Weekend']};
const pKnown=n=>n===me()||PLAYERS.some(p=>p.n===n)||LDN.includes(n)||NICKS.includes(n)||PEOPLE.some(p=>p[0]===n)||MINE.m.some(m=>m[0]===n)||LGT.duel.includes(n)||SDP.dust.some(p=>p[0]===n);
const pInfo=n=>PLAYERS.find(p=>p.n===n)||{n,g:'',role:(MINE.m.find(m=>m[0]===n)||[])[1]||'',lv:'',c:(MINE.m.find(m=>m[0]===n)||[])[2]||lgT(n).c[1]};
const pSk=(n,g)=>{const l={'Опытные':.72,'Средний':.45,'Новички':.18}[pInfo(n).lv];return l==null?.3+lgR(n+g+'sk')*.55:l+lgR(n+g+'sk')*.12};
/* матчи, сыгранные прямо в прототипе: ладдер, лига и турниры */
function pReal(g){const o=[];if(guest())return o;const m=ldMy(g);if(m)m.log.forEach(x=>o.push({op:x.op,a:x.a,b:x.b,w:x.w,cup:(LD.find(l=>l.id===g)||{}).n,s:x.s}));
 if(g==='cs2'&&lgMy()){const r=lgRun(LG[0]).mm;Object.keys(r).sort((a,b)=>b-a).forEach(k=>r[k].s&&o.push({op:r[k].op,a:r[k].s[0],b:r[k].s[1],w:r[k].s[0]>r[k].s[1],cup:'Лига дуэлей',s:'l'+k}))}
 if(g==='pubg'&&S.x==='result')o.push({p:3,k:7,cup:'Открытый кубок RYVE',s:'o'});
 Object.entries(S.mt).forEach(([id,x])=>{const c=x&&x.s===4&&CUPS.find(c=>c.id===id&&c.g===g);if(c)o.push(/^\d×\d$/.test(c.f)?{op:'Kite',a:+x.a,b:+x.b,w:+x.a>+x.b,cup:c.n,s:id}:{p:+x.a,k:+x.b,cup:c.n,s:id})});return o}
const pRealN=()=>['pubg','cs2','dota'].reduce((s,g)=>s+pReal(g).length,0), pRealW=()=>['pubg','cs2','dota'].reduce((s,g)=>s+pReal(g).filter(x=>x.w||x.p===1).length,0);
/* двадцать четыре последних матча, самый свежий первым */
function pHist(n,g){const sk=pSk(n,g),mx=n===me()?pReal(g):[],o=[];
 for(let i=0;i<24;i++){const re=mx[i],j=i-mx.length,k=n+g+(re?'r'+re.s:j),r=t=>lgR(k+t),x={i,map:PMAP[g][lgH(k+'m')%PMAP[g].length],cup:PCUP[g][lgH(k+'c')%PCUP[g].length],off:re?0:-Math.floor(1+j*1.35+r('d'))};
  if(g==='pubg'&&!(re&&re.op)){x.p=re&&re.p||1+Math.floor(Math.pow(r('p'),1.1+sk)*30);x.k=re&&re.p?re.k:Math.floor(r('k')*(4+sk*6))+(x.p<4?2:0);x.dmg=x.k*92+Math.floor(r('g')*190);x.w=x.p===1;x.ok=x.p<=3;x.d=x.p<=3?16+Math.floor(r('e')*9):x.p<=10?3+Math.floor(r('e')*6):-(7+Math.floor(r('e')*9))}
  else{x.op=re?re.op:LDN[lgH(k+'o')%LDN.length];if(x.op===n)x.op='Kite';x.w=re?!!re.w:r('w')<.3+sk*.42;const z=g==='dota'?2:13,l=g==='dota'?(r('l')<.5?1:0):3+Math.floor(r('l')*9);x.a=re?re.a:x.w?z:l;x.b=re?re.b:x.w?l:z;x.ok=x.w;
   x.k=g==='dota'?3+Math.floor(r('k')*9*(.7+sk)):8+Math.floor(r('k')*9+sk*5)+(x.w?4:0);x.de=g==='dota'?2+Math.floor(r('q')*6):8+Math.floor(r('q')*8)+(x.w?0:3);x.as=2+Math.floor(r('s')*9);x.hs=.34+sk*.2+r('h')*.12;x.d=x.w?15+Math.floor(r('e')*10):-(12+Math.floor(r('e')*10))}
  if(re){x.cup=re.cup||x.cup}o.push(x)}
 return o}
const avg=(l,f)=>l.reduce((s,x)=>s+f(x),0)/(l.length||1), dc=(n,k=1)=>n.toLocaleString('ru-RU',{minimumFractionDigits:k,maximumFractionDigits:k});
const pRate=(n,g)=>Math.round(1040+pSk(n,g)*760+(n===me()?pReal(g).reduce((s,x)=>s+(x.w||x.p<=3?18:-14),0):0));
/* четыре главных числа: у каждой игры свои */
function pKpi(n,g){const h=pHist(n,g),w=h.filter(x=>x.w).length;
 if(g==='pubg')return[['В тройке',Math.round(h.filter(x=>x.p<=3).length/h.length*100),'%'],['Устранений за матч',+avg(h,x=>x.k||0).toFixed(1),''],['Урон за матч',Math.round(avg(h,x=>x.dmg||0)),''],['Среднее место',+avg(h,x=>x.p||10).toFixed(1),'',1]];
 const k=h.reduce((s,x)=>s+x.k,0),d=h.reduce((s,x)=>s+x.de,0);
 return g==='cs2'?[['Победы',Math.round(w/h.length*100),'%'],['K/D',+(k/d).toFixed(2),'',0,2],['Устранений за матч',+avg(h,x=>x.k).toFixed(1),''],['В голову',Math.round(avg(h,x=>x.hs)*100),'%']]
 :[['Победы',Math.round(w/h.length*100),'%'],['KDA',+((k+h.reduce((s,x)=>s+x.as,0))/d).toFixed(2),'',0,2],['Убийств за матч',+avg(h,x=>x.k).toFixed(1),''],['Смертей за матч',+avg(h,x=>x.de).toFixed(1),'',1]]}
const kv=k=>(Number.isInteger(k[1])&&!k[4]?nf(k[1]):dc(k[1],k[4]||1))+(k[2]||'');

/* рейтинг линией: одна серия, подсказка под курсором и пальцем */
function pChart(n,g){const h=pHist(n,g).slice(0,20),now_=pRate(n,g),v=[now_];h.slice(0,-1).forEach(x=>v.unshift(v[0]-x.d));const lo=Math.floor((Math.min(...v)-15)/50)*50,hi=Math.ceil((Math.max(...v)+15)/50)*50,X=i=>i/(v.length-1)*100,Y=y=>(1-(y-lo)/(hi-lo))*100,pt=v.map((y,i)=>X(i).toFixed(2)+','+Y(y).toFixed(2)).join(' '),r=[...h].reverse(),mid=(lo+hi)/2;
 const d=v.map((y,i)=>[+X(i).toFixed(2),+Y(y).toFixed(2),y,r[i].off===0?'Сегодня':dm(r[i].off),r[i].op?`${r[i].w?'Победа':'Поражение'} ${r[i].a}:${r[i].b}`:r[i].p+'-е место',r[i].d]);
 return`<div class="rch" data-key="rc-${esc(n)}-${g}" data-p="${esc(JSON.stringify(d))}" role="img" aria-label="Рейтинг за последние 20 матчей: от ${v[0]} до ${now_}"><div class="rch-g">${[hi,mid,lo].map(y=>`<i style="top:${Y(y)}%"><span class="num">${nf(y)}</span></i>`).join('')}</div><div class="rch-p"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ${pt} 100,100"/><polyline points="${pt}"/></svg><u style="left:100%;top:${Y(now_)}%"></u><div class="rch-t" hidden data-keep></div></div></div>`}
function chMove(e){const c=e.target.closest&&e.target.closest('.rch');$$('.rch.on').forEach(x=>{if(x!==c){x.classList.remove('on');$('.rch-t',x).hidden=true;const l=JSON.parse(x.dataset.p).at(-1),u=$('u',x);u.style.left=l[0]+'%';u.style.top=l[1]+'%'}});if(!c)return;
 const p=$('.rch-p',c),r=p.getBoundingClientRect(),d=JSON.parse(c.dataset.p),i=Math.max(0,Math.min(d.length-1,Math.round((e.clientX-r.left)/r.width*(d.length-1)))),q=d[i],t=$('.rch-t',c),u=$('u',c);c.classList.add('on');u.style.left=q[0]+'%';u.style.top=q[1]+'%';
 t.hidden=false;t.innerHTML=`<b class="num">${nf(q[2])}</b><span class="num">${q[5]>0?'+':'−'}${Math.abs(q[5])}</span><small>${q[4]}, ${q[3].toLowerCase()}</small>`;const w=t.offsetWidth/2,x=q[0]/100*r.width;t.style.left=Math.max(w-6,Math.min(r.width-w+6,x))+'px'}
document.addEventListener('pointermove',chMove);document.addEventListener('pointerdown',chMove);

/* ---------- награды ---------- */
const pStr=h=>{let m=0,c=0;for(const x of h){c=x.ok?c+1:0;m=Math.max(m,c)}return m};
const pTot=n=>96+lgH(n+'tot')%160+(n===me()?pRealN():0);
function pAw(n){const a=pHist(n,'pubg'),b=pHist(n,'cs2'),c=pHist(n,'dota'),q=[...a,...b,...c],mi=n===me()&&!guest(),best=Math.min(...LD.map(L=>{const i=ldOrd(L.id).indexOf(n);return i<0?99:i+1}));
 return[['cup','Чемпион','Победи в турнире',q.filter(x=>x.w&&!/Ладдер|Лига/.test(x.cup)).length,1,3],['fire','На ходу','Четыре победы подряд',Math.max(pStr(b),pStr(c)),4,2],['aim','Точный глаз','15 устранений за матч',Math.max(...q.map(x=>x.k||0)),15,2],['crown','Вершина ладдера','Войди в первую тройку',best<4?1:0,1,3],
 ['shield','Честная игра','50 матчей без нарушений',Math.min(50,pTot(n)),50,1],['swords','Ветеран','200 матчей на RYVE',pTot(n),200,3],['team','Командный игрок','10 матчей с командой',mi&&!inTeam()?4:3+lgH(n+'tm')%14,10,1],['spark','Провидец','Пять верных прогнозов',mi?S.pw||0:lgH(n+'pk')%8,5,2],
 ['pad','Универсал','Матчи в трёх играх',3-(lgH(n+'gm')%2),3,1],['clock','Ночная смена','15 матчей после полуночи',lgH(n+'nt')%24,15,1]]
 .map(x=>({ic:x[0],n:x[1],d:x[2],v:Math.min(x[3],x[4]),g:x[4],t:x[5],on:x[3]>=x[4]})).sort((x,y)=>y.on-x.on||(x.on?y.t-x.t:y.v/y.g-x.v/x.g))}
const med=(a,c='')=>`<span class="mdl t${a.t} ${a.on?'':'off'} ${c}"><svg viewBox="0 0 64 70" aria-hidden="true"><path d="M32 2l27 15.500v31L32 68 5 48.500v-31z"/><path class="b" d="M32 8l21.500 12.500v25L32 61 10.500 45.500v-25z"/></svg>${ic(a.ic)}</span>`;

/* ---------- страница игрока ---------- */
const pGame=()=>GAMES[U.pg]?U.pg:GAMES[S.game]?S.game:'pubg';
const pForm=(h,g)=>`<div class="pfm" role="img" aria-label="Последние десять матчей: ${h.slice(0,10).map(x=>x.p||(x.w?'победа':'поражение')).join(', ')}">${h.slice(0,10).reverse().map(x=>`<i class="num ${x.ok?'w':''}">${x.p||(x.w?'В':'П')}</i>`).join('')}</div>`;
const pRow=(x,g)=>`<li data-key="h${x.i}"><span class="pr0 num ${x.ok?'w':''}">${x.p?'#'+x.p:x.a+':'+x.b}</span><span class="g"><b>${x.op?`${x.w?'Победа над':'Поражение от'} ${pn(x.op,g)}`:x.p===1?'Победа':x.p+'-е место'}</b><small>${x.cup},<i class="d-only"> ${x.map},</i> ${x.off===0?'сегодня':dm(x.off)}</small></span><span class="pr1 num">${x.p?`${x.k}<small>устр.</small>`:`${x.k}/${x.de}<small>K/D</small>`}</span><span class="pr2 num ${x.d>0?'up':''}">${x.d>0?'+':'−'}${Math.abs(x.d)}</span></li>`;
function pView(n,g,mi){const h=pHist(n,g),k=pKpi(n,g),aw=pAw(n),got=aw.filter(a=>a.on).length,al=U.awA||0,mp=[...new Set(h.map(x=>x.map))].map(m=>{const l=h.filter(x=>x.map===m);return[m,l.length,Math.round(l.filter(x=>x.ok).length/l.length*100)]}).sort((a,b)=>b[2]-a[2]),L=U.hsA?h:h.slice(0,6),d10=h.slice(0,10).reduce((s,x)=>s+x.d,0),lp=ldOrd(g).indexOf(n)+1;
 return`<div class="two pfw"><div><section class="card pane"><div class="pfr"><div><h2>Рейтинг</h2><strong class="num">${nf(pRate(n,g))}</strong><small class="num ${d10>0?'up':''}">${d10>0?'+':'−'}${Math.abs(d10)} за 10 матчей</small></div><div class="pfr-f"><small>Последние матчи</small>${pForm(h,g)}</div></div>${pChart(n,g)}<dl class="pkp">${k.map(x=>`<div><dt>${x[0]}</dt><dd class="num">${kv(x)}</dd></div>`).join('')}</dl></section>
 <section class="card pane"><h2>История матчей</h2><ul class="list phl">${L.map(x=>pRow(x,g)).join('')}</ul><button class="b w" style="margin-top:14px" data-a="hsa">${U.hsA?'Свернуть':'Показать все 24'}</button></section></div>
 <aside>${mi?psCard():''}${mi?`<a class="card bpr" href="#/bonus"><span>${ic('gift')}</span><div><b>${bonW(bo().bal)}</b><small>${TIERS[tierOf(bo().paid)][0]}, кешбэк ${TIERS[tierOf(bo().paid)][2]}%</small></div>${ic('r')}</a>`:pCmp(n,g)}${lkPl(n,mi)}
 <section class="card pane"><div class="phd"><h2>Награды</h2><span class="note num">${got} из ${aw.length}</span></div><div class="awg">${(al?aw:aw.slice(0,6)).map(a=>`<div class="aw ${a.on?'':'off'}">${med(a)}<b>${a.n}</b><small>${a.d}</small>${a.on?'':`<div class="bar"><i style="width:${a.v/a.g*100}%"></i></div><em class="num">${a.v} из ${a.g}</em>`}</div>`).join('')}</div><button class="b w" style="margin-top:16px" data-a="awa">${al?'Свернуть':'Все награды'}</button></section>
 <section class="card pane"><h2>${g==='dota'?'Режимы':'Карты'}</h2><ul class="pmp">${mp.map(m=>`<li><span>${m[0]}<small class="num">${pl(m[1],'матч','матча','матчей')}</small></span><b class="num">${m[2]}%</b><div class="bar"><i style="width:${m[2]}%"></i></div></li>`).join('')}</ul><p class="note" style="margin-top:12px">${g==='pubg'?'Доля матчей с местом в тройке':'Доля побед'}</p></section>
 ${lp?`<a class="card orgr" href="#/ladder/${g}">${ic('lad')}<span class="g"><b>${lp}-е место в ладдере</b><small>${(LD.find(l=>l.id===g)||{}).n}, ещё ${ldLeft()}</small></span>${ic('r')}</a>`:''}</aside></div>`}
/* сравнение: видно только вошедшему игроку */
function pCmp(n,g){if(guest())return'';const a=[['Рейтинг',pRate(me(),g),''],...pKpi(me(),g)],b=[['',pRate(n,g),''],...pKpi(n,g)],m=pHist(me(),g).filter(x=>x.op===n),w=m.filter(x=>x.w).length;
 return`<section class="card pane pcm"><h2>Ты и ${esc(n)}</h2><div class="pcm-h">${ini(me(),'#3F6212')}<span>${m.length?`Личные встречи <b class="num">${w}:${m.length-w}</b>`:'Ещё не встречались'}</span>${ini(n,pInfo(n).c)}</div>${a.map((x,i)=>{const y=b[i],q=x[3]?-1:1,c=(x[1]-y[1])*q;return`<div class="pcm-r"><b class="num ${c>0?'w':''}">${kv(x)}</b><span>${x[0]}</span><b class="num ${c<0?'w':''}">${kv(y)}</b></div>`}).join('')}</section>`}
function pHead(n,g,mi){const p=pInfo(n),tm=mi?inTeam():MINE.m.some(m=>m[0]===n),aw=pAw(n).filter(a=>a.on).slice(0,3);
 return`<section class="pfh" data-key="pfh-${g}">${pic(GAMES[g].bg)}${mi?'':`<button class="ib" data-a="back" aria-label="Назад">${ic('l')}</button>`}<div class="pfh-in">${mi?`<span class="ava ${avr()}">${pic('brand/player.webp')}</span>`:`<span class="pfa">${ini(n,p.c)}</span>`}<div class="pfh-n"><h1>${esc(n)}</h1><p>${[tm?MINE.n:'Без команды',p.role&&p.role!=='Капитан'||!mi?p.role:'',{'Опытные':'опытный игрок','Средний':'средний уровень','Новички':'новичок'}[p.lv]].filter(Boolean).join(', ')}</p></div><div class="pfh-m">${aw.map(a=>`<span data-tip="${a.n}">${med(a)}</span>`).join('')}</div></div></section>`}
const pChips=g=>`<div class="chips" role="group" aria-label="Игра">${Object.entries(GAMES).map(([k,x])=>`<button class="chip" data-a="pfg" data-v="${k}" aria-pressed="${k===g}">${ic(x.ic)}${x.n}</button>`).join('')}</div>`;
function playerPage(r){let n='';try{n=decodeURIComponent(r[1]||'')}catch(e){}if(n===me()&&!guest())return profile(['profile']);
 if(!pKnown(n))return`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Игрок не найден','Возможно, он сменил ник или скрыл профиль','<a class="b go" href="#/ladder">К ладдерам</a>')}</div>`;
 const g=GAMES[U.pg]?U.pg:GAMES[r[2]]?r[2]:GAMES[pInfo(n).g]?pInfo(n).g:pGame(),cap=S.role==='captain'&&PLAYERS.some(p=>p.n===n&&p.g==='pubg'),on=S.inv[n];
 return pHead(n,g,0)+`<div class="pfb">${pChips(g)}<div class="row">${cap?`<button class="b ${on?'on':'go'}" data-a="invite" data-v="${esc(n)}">${on?ic('ok')+'Приглашён':'Пригласить'}</button>`:''}<button class="b ${cap?'':'go'}" data-a="dmto" data-v="${esc(n)}">${ic('chat')}Написать</button><button class="ib box" data-a="share" data-v="#/player/${encodeURIComponent(n)}" aria-label="Скопировать ссылку на профиль">${ic('copy')}</button><button class="ib box" data-a="report" data-v="${esc(n)}" aria-label="Пожаловаться">${ic('shield')}</button></div></div>`+pView(n,g,0)}

/* ---------- мой профиль ---------- */
const pOrders=()=>`<section class="card pane"><h2>Заказы</h2>${S.orders.length?`<ul class="list pfl">${(U.ordAll?S.orders:S.orders.slice(0,8)).map(o=>`<li>${o.items[0]?`<span class="oi">${pic(o.items[0].img)}</span>`:''}<span class="g"><a href="#/order/${o.id}">${o.items[0]?o.items[0].name:'Заказ'}${o.items.length>1?` и ещё ${o.items.length-1}`:''}</a><small>${o.id}, ${rub(o.sum)}</small><em class="${o.x?'bad':o.st===3?'ok':o.st?'':'wrn'}">${o.x?'Отменён: '+o.x.toLowerCase():o.st?OST[o.st]:'Не оплачен'}</em></span>${repOk(o)?`<button class="b s" data-a="rep" data-v="${o.id}">Повторить</button>`:`<a class="b s ${!o.st&&!o.x?'go':''}" href="#/order/${o.id}">${!o.st&&!o.x?'Оплатить':'Открыть'}</a>`}</li>`).join('')}</ul>${S.orders.length>8?`<button class="b w" style="margin-top:14px" data-a="ordall">${U.ordAll?'Свернуть':'Показать все, '+S.orders.length}</button>`:''}`:'<p class="note" style="margin-bottom:14px">Заказов пока нет</p><a class="b" href="#/shop">В магазин</a>'}</section>`;
const pSet=()=>`<div class="two"><div><section class="card pane"><h2>Напоминания</h2><p class="note" style="margin:-8px 0 14px">${ntTo()} <a class="lkm" href="#/links">Изменить</a></p><ul class="list">${SUBS.map(([k,n,d])=>`<li><span class="g">${n}<small>${d}</small></span>${sw('sub',k,S.sub[k],n)}</li>`).join('')}</ul></section></div>
 <aside><section class="card pane"><h2>Игровые ID</h2><label class="f" style="margin:0">PUBG ID<input class="inp num" data-pid="pubg" inputmode="numeric" placeholder="Не указан" value="${esc(S.pid.pubg||'')}"></label></section>${lkCard()}<section class="card pane"><h2>Аккаунт</h2><ul class="list"><li><span class="g">Профиль виден другим<small>${S.hid?'Сейчас видишь только ты':'Игроки могут найти тебя и написать'}</small></span>${sw('vis','',!S.hid,'Профиль виден другим')}</li><li><span class="g">Вход<small>${lkIns().map(k=>LK[k].n).join(', ')}</small></span><a class="b s" href="#/links">Изменить</a></li></ul><div class="alinks"><a class="lnk" href="#/bonus">${ic('spark')}Оформление профиля</a><a class="lnk" href="#/help">${ic('help')}Помощь и поддержка</a><a class="lnk" href="#/fair">${ic('shield')}Честная игра</a><a class="lnk" href="#/control">${ic('eye')}Проверка, для судьи и модератора</a><button class="lnk" data-a="logout">${ic('out')}Выйти</button><button class="lnk bad" data-a="delacc">${ic('trash')}Удалить аккаунт</button></div></section></aside></div>`;
function profile(r){if(guest())return`<div style="margin-top:26px">${empty('brand/player.webp','Войди в профиль','Здесь будут твоя статистика, награды, заказы и настройки','<button class="b go" data-a="login">Войти</button>')}</div>`;
 const t=['orders','settings'].includes(r&&r[1])?r[1]:'',g=pGame(),n=S.orders.filter(o=>!o.x&&o.st<3).length;
 return pHead(me(),g,1)+`<div class="pfb"><nav class="seg pft" aria-label="Разделы профиля">${[['','Обзор'],['orders','Заказы',n],['settings','Настройки']].map(x=>`<a href="#/profile${x[0]?'/'+x[0]:''}"${x[0]===t?' aria-current="page"':''}>${x[1]}${x[2]?`<small class="num">${x[2]}</small>`:''}</a>`).join('')}</nav>${t?'':pChips(g)}</div>`+(t==='orders'?`<div class="pfo">${pOrders()}</div>`:t==='settings'?pSet():pView(me(),g,1))}

/* ---------- повтор покупки ---------- */
const repIt=o=>o.items.filter(i=>i.k&&i.p).map(i=>{const x=itemOf(i.k);return x&&Object.assign(x,{q:i.q})}).filter(Boolean);
const repNeed=l=>[...new Set(l.filter(i=>!i.C.noid).map(i=>i.g))];
const repOk=o=>!!o&&!o.x&&o.st>0&&repIt(o).length>0;
const repIdOk=l=>repNeed(l).every(g=>/^\d{5,12}$/.test(S.pid[g]||'')&&(g!=='ml'||/^\d{3,6}$/.test(S.pid.mlz||'')));
const lastBuy=()=>guest()?null:S.orders.find(repOk)||null;
const maskId=v=>v.length>6?v.slice(0,3)+'•••'+v.slice(-3):v;
const repInf=o=>{const l=repIt(o),g=repNeed(l)[0];return{l,sum:l.reduce((s,i)=>s+i.p*i.q,0),n:l[0].name+(l[0].q>1?' × '+l[0].q:'')+(l.length>1?` и ещё ${l.length-1}`:''),to:g?S.pid[g]?'На ID '+maskId(S.pid[g]):'Укажи ID получателя':'Кодом в заказ',img:l[0].img}};
const repCard=()=>{const o=lastBuy();if(!o)return'';const x=repInf(o);return`<section class="card rep" data-key="rep">${pic(x.img)}<div><small>Прошлая покупка</small><b>${x.n}</b><span>${x.to}</span></div><button class="b go" data-a="rep" data-v="${o.id}">Повторить<i class="num">${rub(x.sum)}</i></button></section>`};

/* ---------- сезонный пропуск ---------- */
const PSS={n:'Зимний сезон',to:'2027-01-31',step:500,max:30,price:299,img:'cups/arctic.webp'};
/* награды: b бонусы, s попытки в колесе, u UC, f рамка. Первая строка всем, вторая с Plus */
const PSR=[{2:'b20',4:'s1',6:'b30',8:'s1',10:'fice',12:'b40',14:'s1',16:'u60',18:'b50',20:'s2',22:'b60',25:'faur',28:'b80',30:'u325'},{1:'fplus',3:'b20',5:'s1',7:'b20',9:'s1',11:'b30',13:'u60',15:'s2',17:'b30',19:'b40',21:'u60',23:'s2',26:'b50',29:'b60',30:'u660'}];
if(FEAT.pass)SKINS.push(['ice','Ледяной страж',['#BDF3FF','#0B6FA8'],0,'Сезон, уровень 10'],['aur','Северное сияние',['#7CF5C4','#6D28D9'],0,'Сезон, уровень 25'],['plus','RYVE Plus',['#FFE08A','#B45309'],0,'Пропуск Plus']);
const PS0=()=>({xp:3300,plus:0,got:{'f|2':1,'f|4':1},tk:{},ex:0,dm:null,pd:null});
const ps=()=>{const p=S.ps=S.ps||PS0(),d=mskDay();if(!p.dm||p.dm.d!==d)p.dm={d,n:p.dm?pRealN()+p.ex:0};return p};
const psL=()=>Math.min(PSS.max,Math.floor(ps().xp/PSS.step)), psN=()=>ps().xp%PSS.step;
const psRw=c=>{const k=c[0],v=c.slice(1);return k==='b'?{k,n:+v,t:bonW(+v),a:`<span class="ra b0"><b class="num">${v}</b></span>`}:k==='s'?{k,n:+v,t:pl(+v,'попытка','попытки','попыток')+' в колесе',a:`<span class="ra s0" style="background:${wheelBg(SKINS.slice(0,3).map(s=>[s[0],s[1],s[2],1]))}"></span>`}:k==='u'?{k,n:+v,t:v+' UC',a:pic('shop/'+uc(+v)+'.webp','','ra')}:(s=>({k,id:v,t:s?s[1]:'Рамка',a:s?`<span class="ra rg" style="--a:${s[2][0]};--z:${s[2][1]}">${pic('brand/player.webp')}</span>`:''}))(SKINS.find(s=>s[0]===v))};
const psOpen=()=>FEAT.pass&&!guest()?[0,1].flatMap(r=>r&&!ps().plus?[]:Object.keys(PSR[r]).filter(l=>+l<=psL()&&!ps().got['fp'[r]+'|'+l]).map(l=>'fp'[r]+'|'+l)):[];
const psDays=()=>Math.max(0,dayOff(PSS.to));
const PST=[['Сегодня','d',[['in','ok','Зайди на сайт',50,1,()=>1],['pk','eye','Сделай прогноз на матч',100,1,()=>{const p=ps().pd;return p&&p.d===mskDay()?p.n:0},'#/live'],['mt','swords','Сыграй матч',150,1,()=>pRealN()+ps().ex-ps().dm.n,'#/ladder']]],
 ['Эта неделя','w',[['m5','pad','Сыграй пять матчей',400,5,()=>2+pRealN()+ps().ex,'#/ladder'],['w3','cup','Победи три раза',500,3,()=>1+pRealW()+ps().ex,'#/ladder'],['tm','team','Вступи в команду',300,1,()=>inTeam()?1:0,'#/teams']]],
 ['Весь сезон','s',[['c1','crown','Займи призовое место',1000,1,()=>S.x==='result'?1:0,'#/cups'],['p5','spark','Угадай пять победителей',800,5,()=>S.pw||0,'#/live'],['l3','lad','Поднимись в тройку ладдера',800,1,()=>ldAll().some(L=>ldPos(L.id)<4)?1:0,'#/ladder']]]];
const psKey=(k,id)=>k+(k==='d'?mskDay():k==='w'?Math.floor((mskDay()+3)/7):'')+id;
const psDone=()=>PST.flatMap(([,k,l])=>l.filter(t=>t[5]()>=t[4]&&!ps().tk[psKey(k,t[0])]).map(t=>[k,t]));
function psXp(n,why){if(!FEAT.pass||guest())return;const a=psL();ps().xp+=n;const b=psL();toast(b>a?`Уровень ${b}. ${psOpen().length?'Награда ждёт в пропуске':'Ещё ближе к награде'}`:`${why||'Готово'}: +${n} опыта`,{ic:b>a?'crown':'spark',go:route()[0]==='pass'?null:['Открыть','#/pass']})}
const psRing=(c='')=>`<span class="psr ${c}" style="--p:${psN()/PSS.step*100}%"><b class="num">${psL()}</b></span>`;
const psCard=()=>{if(!FEAT.pass)return'';const n=psOpen().length+psDone().length;return`<a class="card pscr" href="#/pass">${psRing()}<div><b>${PSS.n}</b><small>${psOpen().length?pl(psOpen().length,'награда ждёт','награды ждут','наград ждут'):`${PSS.step-psN()} опыта до уровня ${psL()+1}`}</small></div>${n?`<i class="nbd num">${n}</i>`:''}${ic('r')}</a>`};
function passPage(){const p=guest()?PS0():ps(),L=guest()?0:psL(),o=psOpen(),gs=guest();
 const cell=(r,l)=>{const c=PSR[r][l];if(!c)return'<div class="psc nil"></div>';const w=psRw(c),k='fp'[r]+'|'+l,got=!gs&&p.got[k],can=o.includes(k),lk=r&&!p.plus;return`<div class="psc ${got?'got':can?'can':''} ${r?'pp':''}">${w.a}<small>${w.t}</small>${can?`<button class="open" data-a="psg" data-v="${k}" aria-label="Забрать: ${w.t}, уровень ${l}"></button>`:''}${got?`<em>${ic('ok')}</em>`:lk?`<em>${ic('crown')}</em>`:''}</div>`};
 return`<section class="psh">${pic(PSS.img)}<div class="psh-l">${psRing('xl')}<div><small>Ещё ${pl(psDays(),'день','дня','дней')}</small><h1>${PSS.n}</h1><p>${gs?'Играй, выполняй задания и забирай награды':L>=PSS.max?'Все уровни пройдены':`<b class="num">${psN()} из ${PSS.step}</b> опыта до уровня ${L+1}`}</p>${gs?'<button class="b go" data-a="login">Войти и начать</button>':o.length?`<button class="b go" data-a="psall">${ic('gift')}Забрать ${pl(o.length,'награду','награды','наград')}</button>`:''}</div></div>
 <div class="psh-r">${p.plus?`<span class="psb on">${ic('crown')}Plus открыт</span><p>Все награды второй строки твои до конца сезона.</p>`:`<span class="psb">${ic('crown')}Пропуск Plus</span><p>Вторая строка наград на все 30 уровней. То, что уже пройдено, откроется сразу.</p><button class="b" data-a="psplus">Открыть за ${rub(PSS.price)}</button>`}</div></section>
 <div class="psw"><div class="psn" aria-hidden="true"><span>Всем</span><i></i><span>Plus</span></div><div class="pst" tabindex="-1" aria-label="Награды по уровням">${Array.from({length:PSS.max},(_,i)=>i+1).map(l=>`<div class="psl ${l<=L?'d':l===L+1?'n':''}" data-l="${l}">${cell(0,l)}<div class="psd"${l===L+1?` style="--w:${psN()/PSS.step*50}%"`:''}><b class="num">${l}</b></div>${cell(1,l)}</div>`).join('')}</div></div>
 <div class="sec"><h2>Задания</h2>${gs?'':`<button class="lnk" data-a="psex">Сыграть матч (пример)</button>`}</div><div class="psq">${PST.map(([h,k,l])=>`<section class="card pane"><h2>${h}</h2><ul>${l.map(t=>{const v=gs?0:Math.min(t[4],Math.max(0,t[5]())),dn=!gs&&p.tk[psKey(k,t[0])],ok=v>=t[4]&&!dn;return`<li class="${dn?'tdn':ok?'ok':''}"><span class="lds-i">${ic(t[1])}</span><div><b>${t[2]}</b><div class="bar"><i style="width:${(dn?1:v/t[4])*100}%"></i></div><small class="num">${dn?'Выполнено':v+' из '+t[4]}</small></div>${dn?ic('ok'):ok?`<button class="b s go" data-a="pst" data-v="${k}|${t[0]}">+${t[3]}</button>`:t[6]&&!gs?`<a class="b s" href="${t[6]}" aria-label="${t[2]}, +${t[3]} опыта">+${t[3]}</a>`:`<span class="b s mut">+${t[3]}</span>`}</li>`}).join('')}</ul></section>`).join('')}</div>`}

/* ---------- прямой эфир ----------
   stream: ссылка на трансляцию (VK Видео, Twitch, YouTube). Пока пусто, кнопки «Смотреть» нет. */
const LV=[
 {id:'duel',g:'cs2',n:'Ночные дуэли',st:'Полуфинал, BO3',img:'cups/cs-map.webp',a:'Drax',b:'Nova',maps:[['Mirage',13,9],['Inferno',7,13],['Ancient']],prize:'5 000 ₽',v:412,stream:'',T:32},
 {id:'dota',g:'dota',n:'Вечер Dota',st:'Финал',img:'hero/dota.webp',a:'Roshan Club',b:'Fifth Seat',tm:1,prize:'12 000 ₽',v:638,stream:'',T:34},
 {id:'squad',g:'pubg',n:'Вечер сквадов',st:'Карта 2 из 3, Miramar',img:'hero/pubg.webp',prize:'9 000 UC',v:957,stream:'',T:30,l:['North Stars','Midnight Four','Last Circle','Blackout','Hot Drop','Sandstorm','Red Drop','Airdrop']}];
const LVD=6500, lvC=()=>Math.floor(Date.now()/LVD), lvAt=x=>{const c=lvC()+x.v;return{cy:Math.floor(c/x.T),t:c%x.T,c}};
/* ход матча: чистая функция от номера матча и шага, поэтому у всех зрителей один и тот же счёт */
function lvSim(x,cy,t){const R=k=>lgR(x.id+cy+'|'+k);
 if(x.g==='pubg'){const q=x.l.map((n,i)=>({n,b:14+Math.floor(lgR(x.id+cy+n)*16),o:R('o'+n),k:0,al:1,p:0})),ord=[...q].sort((a,b)=>a.o-b.o),out=Math.min(7,Math.floor(Math.max(0,t-3)/3)),ev=[];
  ord.slice(0,out).forEach((s,i)=>{s.al=0;s.p=8-i;ev.unshift([`${s.n} выбывает, место ${8-i}`,''])});q.forEach(s=>{for(let i=0;i<=Math.min(t,24);i++){const z=ord.indexOf(s),die=(z<7?3+(z+1)*3:99);if(i<die&&R(s.n+i)<.2+s.o*.12)s.k++}s.sum=s.b+s.k+(s.al?0:LGP[s.p-1]||0)});const end=out===7;if(end){const w=ord[7];w.p=1;w.sum+=10;ev.unshift([`${w.n} побеждает на карте`,'ta'])}
  return{l:q.sort((a,b)=>b.sum-a.sum||b.k-a.k),al:8-out,end,w:end?ord[7].n:'',ev,md:end}}
 let a=0,b=0;const r=[],ev=[];
 if(x.g==='cs2'){const W=i=>R(i)<.5+(R('bias')-.5)*.3;let N=0;for(let p=0,q=0;p<13&&q<13;N++)W(N)?p++:q++;const m=Math.min(N,5+Math.floor(t*(N-5)/(x.T-7)));for(let i=0;i<m;i++){const w=W(i);w?a++:b++;r.push(w?1:0);ev.unshift([`Раунд ${i+1}: ${w?x.a:x.b}, ${['чистая победа','бомба взорвана','бомба обезврежена','время вышло'][lgH(x.id+cy+i+'h')%4]}`,w?'ta':'tb'])}const end=a===13||b===13;return{a,b,r,ev,end,w:end?(a>b?x.a:x.b):'',md:Math.max(a,b)>9}}
 const n=Math.min(t,27),f=R('fin')<.5;for(let i=0;i<=n;i++){const w=R(i)<.5+(f?.08:-.08),k=1+(R(i+'k')<.35?1:0);if(i===n&&t>=27)continue;w?a+=k:b+=k;r.push(w?1:0);ev.unshift([`${6+i}-я минута: ${w?x.a:x.b}, ${k>1?'двойное убийство':['убийство','башня и убийство','Рошан и убийство','убийство на миде'][lgH(x.id+cy+i+'h')%4]}`,w?'ta':'tb'])}
 const end=t>=27;if(end)ev.unshift([`${f?x.a:x.b} сносит трон`,f?'ta':'tb']);return{a,b,r,ev,end,w:end?(f?x.a:x.b):'',min:6+n,md:t>18}}
const lvNow=x=>{const c=lvAt(x);return Object.assign(lvSim(x,c.cy,c.t),c)};
const lvL=()=>S.cups?LV:[], lvG=g=>lvL().find(x=>x.g===g)||lvL()[0];
const lvIc=(x,n)=>x.tm||x.g==='pubg'?crest(lgT(n)):ini(n,pInfo(n).c);
const lvV=x=>x.v+lgH(x.id+Math.floor(lvC()/2))%40;
const NB=(n,k)=>`<b class="num pop" data-key="${k}${n}">${n}</b>`;
const lvSc=(x,s)=>x.g==='pubg'?`<div class="lvp3">${s.l.slice(0,3).map((q,i)=>`<div class="${q.al?'':'out'}" data-key="${esc(q.n)}"><i class="num">${i+1}</i>${crest(lgT(q.n))}<b>${q.n}</b>${NB(q.sum,'s')}</div>`).join('')}</div>`
 :`<div class="lvq"><div class="${s.w===x.a?'win':''}">${lvIc(x,x.a)}<b>${x.a}</b></div><strong>${NB(s.a,'a')}<i>:</i>${NB(s.b,'b')}</strong><div class="${s.w===x.b?'win':''}">${lvIc(x,x.b)}<b>${x.b}</b></div></div>`;
const lvSub=(x,s)=>s.end?`Победа: ${s.w}`:x.g==='pubg'?`В игре ${pl(s.al,'отряд','отряда','отрядов')}`:x.g==='cs2'?`Ancient, раунд ${Math.min(24,s.a+s.b+1)}`:`${s.min}-я минута`;
const lvTk=(x,s)=>x.g==='pubg'?`<div class="lva" role="img" aria-label="Живых отрядов ${s.al} из 8">${Array.from({length:8},(_,i)=>`<i class="${i<s.al?'on':''}"></i>`).join('')}</div>`:`<div class="lvr" role="img" aria-label="Ход матча, счёт ${s.a}:${s.b}">${s.r.map(w=>`<i class="${w?'ta':'tb'}"></i>`).join('')}${x.g==='cs2'?'<u></u>'.repeat(Math.max(0,25-s.r.length)):''}</div>`;
const LVP={
 stage(x){const s=lvNow(x);return lvSc(x,s)+`<p class="lvs-s">${lvSub(x,s)}</p>`+(x.maps?`<div class="lvm">${x.maps.map(m=>`<span class="${m[1]?'':'on'}">${m[0]}<b class="num">${m[1]?m[1]+':'+m[2]:s.a+':'+s.b}</b></span>`).join('')}</div>`:'')+lvTk(x,s)},
 tab(x){const s=lvNow(x);return x.g==='pubg'?lvTb(x,s):lvBr(x,s)},
 ev(x){return lvEv(lvNow(x))},
 pick(x){return lvPick(x,lvNow(x))},
 chat(x){return lvChat(x)},
 card(x){const s=lvNow(x);return lvSc(x,s)+`<p class="lvs-s">${lvSub(x,s)}</p>`},
 mini(x){const s=lvNow(x);return x.g==='pubg'?`${s.l[0].n} впереди, ${lvSub(x,s).toLowerCase()}`:`${x.a} <b class="num">${s.a}:${s.b}</b> ${x.b}`},
 view(x){return`${ic('eye')}${nf(lvV(x))}`}
};
const lv=(p,x,c='',t='div')=>`<${t} class="${c}" data-lv="${p}|${x.id}">${LVP[p](x)}</${t}>`;
const LVB='<span class="lvd"><i></i>В эфире</span>';
/* сетка с живым счётом */
function lvBr(x,s){const nm=n=>x.tm||/^Поб/.test(n)?esc(n):pn(n,x.g),m=(a,b,p,q,c)=>`<div class="bm ${c||''}"><span class="${p>q?'w':''}"><em>${nm(a)}</em><b class="num">${p??''}</b></span><span class="${q>p?'w':''}"><em>${nm(b)}</em><b class="num">${q??''}</b></span></div>`;
 let R;if(x.g==='cs2'){const w=s.w,L=w?m(x.a,x.b,w===x.a?2:1,w===x.b?2:1):m(x.a,x.b,1,1,'live');R=[['Четвертьфинал',[m('Drax','Zed',2,0),m('Nova','Pike',2,1),m('Kite','Mara',2,1),m('Lex','Yuna',0,2)]],['Полуфинал',[L,m('Kite','Yuna',2,0)]],['Финал',[m(w||'Победитель','Kite',undefined,undefined,'fin')]]]}
 else R=[['Четвертьфинал',[m('Roshan Club','Tower Dive',1,0),m('High Ground','Buyback',0,1),m('Fifth Seat','Deep Ward',1,0),m('Black King','Smoke Gank',1,0)]],['Полуфинал',[m('Roshan Club','Buyback',2,0),m('Fifth Seat','Black King',2,1)]],['Финал',[m(x.a,x.b,s.a,s.b,s.end?'fin':'fin live')]]];
 const r=U.lbr??(x.g==='cs2'?1:2);return`<div class="seg brs">${R.map((y,i)=>`<button data-a="lbr" data-v="${i}" aria-pressed="${i===r}">${y[0]}</button>`).join('')}</div><div class="brk">${R.map((y,i)=>`<div class="bcol ${i===r?'bnow':''}"><h3>${y[0]}</h3><div class="bms">${y[1].map(z=>`<div>${z}</div>`).join('')}</div></div>`).join('')}</div>`}
const lvTb=(x,s)=>`<ol class="lvt">${s.l.map((q,i)=>`<li class="${q.al?'':'out'}" data-key="${esc(q.n)}"><b class="num">${i+1}</b>${crest(lgT(q.n))}<span class="g">${q.n}<small>${q.al?'В игре':q.p+'-е место на карте'}</small></span><span class="num">${q.k}<small>устр.</small></span><strong class="num">${q.sum}</strong></li>`).join('')}</ol>`;
const lvEv=s=>`<ol class="lve">${s.ev.slice(0,7).map((e,i)=>`<li class="${e[1]}" data-key="${s.ev.length-i}">${esc(e[0])}</li>`).join('')||'<li>Матч начинается</li>'}</ol>`;
/* прогноз: бесплатно, до последней трети матча */
const lvOpt=(x,s)=>x.g==='pubg'?[...x.l].slice(0,4):[x.a,x.b];
function lvPick(x,s){const k=S.pk&&S.pk[x.id],my=!guest()&&k&&k.cy===s.cy?k.n:'',o=lvOpt(x,s),h=o.map(n=>30+lgH(x.id+s.cy+n+'v')%70+(n===my?1:0)),sm=h.reduce((a,b)=>a+b,0),shut=s.end||s.md,open=!my&&!shut;let rest=100;
 return`<h2>${x.g==='pubg'?'Кто победит на карте?':'Кто победит?'}</h2><div class="lpk ${o.length>2?'four':''}">${o.map((n,i)=>{const p=i===o.length-1?rest:Math.round(h[i]/sm*100);rest-=p;return`<button data-a="lvp" data-v="${x.id}|${esc(n)}" aria-pressed="${n===my}"${open?'':' disabled'} class="${s.end&&s.w===n?'win':''}"><i style="width:${open?0:p}%"></i><span>${n}</span>${open?'':`<b class="num">${p}%</b>`}</button>`}).join('')}</div><p class="note">${s.end?my?my===s.w?`Прогноз верный${FEAT.pass?', +150 опыта':''}`:'В этот раз не угадано':'Следующий матч совсем скоро':my?'Прогноз принят, ждём итог':shut?'Приём прогнозов закрыт':`Бесплатно. ${FEAT.pass?'Верный прогноз даёт 150 опыта сезона':'Верные прогнозы видны в профиле'}`}</p>`}
const LVM={cs2:['Вот это клатч','Drax сегодня в ударе','Экономку бы сыграли','Какая раскидка!','Nova держит B в одиночку','ну всё, камбэк','гг не за горами','Тайминг идеальный'],dota:['Рошан будет решающим','Какой ульт!','Выкуп есть?','Fifth Seat слишком далеко зашли','Мид просто летает','Вижн решает','Драка на миллион','Ждём байбэк'],pubg:['Зона ушла к горам','Blackout опять в центре','Кто взял аирдроп?','Дым, дым, дым!','Красиво перестреляли','Последние круги самые нервные','За North Stars!','Машину бы им']};
function lvChat(x){const c=lvAt(x).c,o=[];for(let i=c-15;i<=c;i++){const h=lgH(x.id+i+'c');if(h%5<4)o.push({at:i,n:LDN[(h>>>4)%LDN.length],t:LVM[x.g][(h>>>10)%8]})}((S.lc||{})[x.id]||[]).forEach(m=>o.push({at:Math.max(m.at,c-15),n:me(),t:m.t,my:1}));
 return o.map((m,i)=>[m,i]).sort((a,b)=>a[0].at-b[0].at||a[1]-b[1]).map(([m,i])=>`<li class="${m.my?'my':''}" data-key="${m.at}${esc(m.n)}${m.my?i:''}">${ini(m.n,m.my?'#3F6212':ldCol(m.n))}<p><b>${esc(m.n)}</b>${esc(m.t)}</p></li>`).slice(-16).join('')}
const lvCard=x=>`<article class="tc lvc" data-key="v-${x.id}"><div class="lvc-i">${pic(x.img)}${LVB}${lv('view',x,'lvv','span')}${lv('card',x,'lvc-s')}</div><div class="tc-b"><h3>${x.n}</h3><p class="tm-w">${gname(x.g)}, ${x.st}</p></div><a class="open" href="#/live/${x.id}" aria-label="Смотреть: ${x.n}"></a></article>`;
function livePage(r){const id=r[1];
 if(!id){const l=lvL(),nx=CUPS.filter(c=>S.cups&&c.off>=0&&c.off<2).sort((a,b)=>a.off-b.off||a.at.localeCompare(b.at));return lgHead(3)+(l.length?`<div class="tcg lvg">${l.map(lvCard).join('')}</div>${nx.length?`<div class="sec"><h2>Скоро в эфире</h2><a class="lnk" href="#/calendar">Календарь${ic('r')}</a></div><div class="card curs">${nx.map(c=>cupR(c,1)).join('')}</div>`:''}`:empty('brand/guest-matches.webp','Сейчас никто не играет','Сообщим, когда начнётся следующий турнир',`<button class="b ${S.notif?'on':'go'}" data-a="notif">${S.notif?'Уведомления включены':'Уведомить меня'}</button>`))}
 const x=LV.find(x=>x.id===id);if(!x)return`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Эфир не найден','Возможно, матч уже закончился','<a class="b go" href="#/live">Все эфиры</a>')}</div>`;
 if(r[2]==='tv')return`<div class="tv" role="region" aria-label="Экран для показа">${pic(x.img)}<header>${pic('brand/logo-3.svg','RYVE ARENA')}<span>${x.n}<small>${x.st}</small></span><button class="ib" data-a="tvx" data-v="${id}" aria-label="Закрыть экран показа">${ic('x')}</button></header>${lv('stage',x,'lvs-m')}<footer>${LVB}<div><span>Дальше</span>${CUPS.filter(c=>c.off===0||c.off===1).slice(0,3).map(c=>`<b>${c.n}<i class="num">${c.off?'завтра':'сегодня'}, ${c.at}</i></b>`).join('')}</div></footer></div>`;
 return`<section class="lvs" data-key="lvs">${pic(x.img)}<header><a class="ib" href="#/live" aria-label="Все эфиры">${ic('l')}</a><div><h1>${x.n}</h1><p>${gname(x.g)}, ${x.st}</p></div>${LVB}${lv('view',x,'lvv','span')}</header>${lv('stage',x,'lvs-m')}<footer>${x.stream?`<a class="b go s" href="${x.stream}" target="_blank" rel="noopener">${ic('play')}Смотреть</a>`:''}<button class="b s" data-a="tv" data-v="${id}">${ic('grid')}На большой экран</button><button class="b s" data-a="share" data-v="#/live/${id}">${ic('copy')}Поделиться</button></footer></section>
 <div class="two lvz"><div><section class="card pane l3"><h2>${x.g==='pubg'?'Таблица':'Сетка'}</h2>${lv('tab',x)}</section><section class="card pane l4"><h2>Ход матча</h2>${lv('ev',x)}</section></div>
 <aside><section class="card pane l1">${lv('pick',x)}</section><section class="card pane lch l2"><h2>Чат эфира</h2>${lv('chat',x,'lch-l','ul')}<form data-f="lvc" data-v="${id}"><input class="inp" name="t" maxlength="140" placeholder="${guest()?'Войди, чтобы писать':'Сообщение'}" aria-label="Сообщение в чат эфира" autocomplete="off"><button class="ib box" aria-label="Отправить">${ic('send')}</button></form></section></aside></div>
 <div class="sec"><h2>Ещё в эфире</h2></div><div class="tcg lvg n2">${LV.filter(y=>y!==x).map(lvCard).join('')}</div>`}
/* обновляем только живые места, страница и поля ввода не трогаются */
let lvK=0;
function lvFresh(){for(const e of $$('[data-lv]')){const[p,id]=e.dataset.lv.split('|'),x=LV.find(x=>x.id===id);if(x)paint(e,LVP[p](x))}lvDown()}
function lvDown(){const l=$('.lch-l');if(l&&(l._n!==l.dataset.lv||l.scrollHeight-l.scrollTop-l.clientHeight<90)){l._n=l.dataset.lv;l.scrollTop=l.scrollHeight}}
/* итог прогноза считается, даже если страницу закрыли */
function lvJudge(){if(guest()||!S.pk)return;for(const id in S.pk){const k=S.pk[id],x=LV.find(x=>x.id===id),n=x&&lvAt(x);if(!x||k.r)continue;const s=lvSim(x,k.cy,k.cy===n.cy?n.t:x.T-1);if(!s.end)continue;k.r=s.w===k.n?1:-1;if(k.r>0){S.pw=(S.pw||0)+1;FEAT.pass?psXp(150,'Прогноз верный'):toast('Прогноз верный: победа '+s.w,{ic:'spark'})}else toast(`${s.w} побеждает, прогноз не сошёлся`,{ic:'info'});save()}}
setInterval(()=>{const k=lvC();if(k===lvK||document.hidden)return;lvK=k;lvFresh();lvJudge()},500);

/* ---------- лента «Для тебя» ---------- */
const fyCup=()=>{if(!S.cups||!S.games)return null;const l=nextOf(S.game).filter(c=>!joined(c.id)&&c.c<c.max&&sdFit(c)),n=roster().length,f=c=>{const p=perTeam(c.f);return p===1||hRole()!=='solo'&&!guest()&&n>=p};return l.find(c=>c.off<2&&f(c))||l.find(f)||l[0]||null};
const fyTeam=()=>S.games&&(guest()||hRole()==='solo')?recs(S.game).find(t=>!S.applied[t.id])||null:null;
function fyItems(){const o=[],gs=guest(),add=(k,c,t,h,d,b,a,x)=>o.push({k,c,t,h,d,b,a,x});if(!S.games)return o;
 const[s]=strip();if(!gs){const j=Object.entries(S.join).find(([,v])=>v==='joined'||v==='ready'),c=j&&CUPS.find(c=>c.id===j[0]);
  if(S.x==='result')add('st','cup','Результат','3-е место в «Открытом кубке»','Приз 800 UC, выбери аккаунт',['Забрать приз','#/cups/open'],`<span class="fyn num">3</span>`,1);
  if(S.x==='pending')add('st','team','Заявка','North Stars рассматривают заявку','Капитан ответит в чате',['К командам','#/teams'],crest(TEAMS[0]));
  if(c)add('st','ok',j[1]==='ready'?'Участие подтверждено':'Ты записан',c.n,`${dl(c.off)} в ${c.at} МСК`,['Открыть','#/cups/'+c.id],pic(c.img),1)}
 ldAll().forEach(L=>{const m=ldMy(L.id);if(m.mt)add('ld'+L.id,'swords','Твой матч','Против '+m.mt.op,L.n+', соперник готов',['К матчу',`#/match/d-${L.id}-${m.mt.s}`],ini(m.mt.op,ldCol(m.mt.op)),1);else if(m.inc)add('ld'+L.id,'swords','Тебя вызвали',`${m.inc.n} ждёт ответ`,L.n+', ответь за 24 часа',['Ответить','#/ladder/'+L.id],ini(m.inc.n,ldCol(m.inc.n)),1)});
 const lm=lgMy()&&lgRun(LG[0]);if(lm&&lm.cur&&lm.mm[lm.cur])add('lg','swords','Твой матч','Против '+lm.mm[lm.cur].op,`${LG[0].n}, сегодня в ${LG[0].at}`,['К матчу','#/match/l-duel-'+lm.cur],ini(lm.mm[lm.cur].op,ldCol(lm.mm[lm.cur].op)),1);
 const un=!gs&&S.orders.find(x=>!x.st&&!x.x);if(un)add('un','box','Заказ не оплачен',un.items[0].name,`${un.id}, ${rub(un.sum)}`,['Оплатить','#/order/'+un.id],pic(un.items[0].img),1);
 if(FEAT.pass&&!gs&&psOpen().length)add('ps','gift',PSS.n,pl(psOpen().length,'награда ждёт','награды ждут','наград ждут'),`Уровень ${psL()}, ещё ${pl(psDays(),'день','дня','дней')}`,['Забрать','#/pass'],psRing(),1);
 const b=lastBuy();if(b){const x=repInf(b);add('rp','shop','Прошлая покупка',x.n,x.to,['Повторить, '+rub(x.sum),'rep',b.id],pic(x.img))}
 const L=lvG(S.game);if(L)add('lv','eye','В эфире',L.n,lv('mini',L,'','span'),['Смотреть','#/live/'+L.id],L.tm||L.g==='pubg'?crest(lgT(L.a||L.l[0])):ini(L.a,pInfo(L.a).c),2);
 const c=fyCup();if(c)add('cp','cup',c.off===0?'Успеешь сегодня':'Подходит тебе',c.n,`${c.off?dl(c.off)+' в ':''}${c.at} МСК, ${c.f.toLowerCase()}, ${c.prize}`,[perTeam(c.f)>1?'Подать заявку':'Участвовать','#/cups/'+c.id],pic(c.img));
 const t=fyTeam();if(t)add('tm','team','Команда для тебя',t.n,`Нужен ${needT(t.need)}, играют с ${t.at}`,['Посмотреть','team',t.id],crest(t));
 if(!gs&&LD.some(l=>l.id===S.game)&&!ldMy(S.game))add('qm','fire','Сыграй сейчас','Быстрая дуэль 1×1','Соперник найдётся за минуту',['Найти соперника','qm'],`<span class="fyi">${ic('swords')}</span>`);
 return o}
const FYN=4;
function feed(){const l=fyItems().slice(0,FYN);if(!l.length)return'';return`<div class="sec"><h2>${guest()?'Сейчас на RYVE':'Для тебя'}</h2></div><div class="fyl n${l.length}">${l.map(x=>`<article class="card fyc ${x.x===1?'hot':''}" data-key="fy-${x.k}"><div class="fyt ${x.x===2?'lvx':''}">${x.x===2?'<i></i>':ic(x.c)}${x.t}</div><div class="fyb"><div><h3>${esc(x.h)}</h3><p>${x.d}</p></div><span class="fya">${x.a}</span></div>${x.b[1][0]==='#'?`<a class="b s ${x.x===1?'go':''}" href="${x.b[1]}">${x.b[0]}</a>`:`<button class="b s" data-a="${x.b[1]}" data-v="${x.b[2]||''}">${x.b[0]}</button>`}</article>`).join('')}</div>`}
const fyShown=k=>fyItems().slice(0,FYN).some(x=>x.k===k);

function plAfter(){const t=$('.pst');if(t&&!t._s){t._s=1;const c=$('.psl.n',t)||$('.psl.d:last-of-type',t);if(c)t.scrollLeft=Math.max(0,c.offsetLeft-t.clientWidth/2+c.offsetWidth/2)}lvDown();lvJudge();const tv=!!$('.tv');document.documentElement.classList.toggle('tvo',tv);if(!tv&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&U.tvf){U.tvf=0;const r=route();if(r[2]==='tv')location.hash='#/live/'+r[1]}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&route()[2]==='tv')A.tvx(route()[1])});

/* выдача награды: бонусы, попытки и рамки сразу, UC отдельным заказом */
const psId=()=>/^\d{5,12}$/.test(S.pid.pubg||''), psAsk=()=>toast('Укажи PUBG ID, и отправим UC',{ic:'user',go:['Указать','#/profile/settings']});
function psTake(k){const p=ps(),r=k[0]==='f'?0:1,w=psRw(PSR[r][k.slice(2)]);if(!psOpen().includes(k)||w.k==='u'&&!psId())return null;p.got[k]=1;if(w.k==='b')boLog(PSS.n+', уровень '+k.slice(2),w.n,'gift');else if(w.k==='s')bo().sp+=w.n;else if(w.k==='f'){if(!bo().got.includes(w.id))bo().got.push(w.id)}else S.orders.unshift({id:'R-'+(1042+S.orders.length),sum:0,st:2,cb:0,to:S.pid.pubg||'',items:[{name:w.t,sub:'Награда сезона',q:1,p:0,img:'shop/'+uc(w.n)+'.webp'}]});return w}
Object.assign(A4,{
 pfg(v){U.pg=v;render()}, awa(){U.awA=!U.awA;render()}, hsa(){U.hsA=!U.hsA;render()},
 back(){U.pBack?location.hash=U.pBack:location.hash='#/ladder'},
 rep(v){need(()=>{const o=S.orders.find(o=>o.id===v);if(!repOk(o))return;const l=repIt(o);if(!repIdOk(l)){l.forEach(i=>setQ(i.k,i.q));location.hash='#/checkout';return toast('Укажи ID, и заказ готов',{ic:'user'})}
  const n={id:'R-'+(1042+S.orders.length),sum:l.reduce((s,i)=>s+i.p*i.q,0),bon:0,st:0,to:repNeed(l).map(g=>S.pid[g]).join(', '),items:l.map(({k,name,sub,q,p,img})=>({k,name,sub,q,p,img}))};S.orders.unshift(n);location.hash='#/order/'+n.id;toast('Заказ собран, осталось оплатить',{ic:'cart'})})},
 psg(v){const w=psTake(v);if(!w)return psOpen().includes(v)?psAsk():undefined;render();toast('Твоё: '+w.t,{ic:'gift',go:w.k==='f'?['Надеть','#/bonus']:w.k==='s'?['К колесу','#/bonus']:w.k==='u'?['Заказ','#/order/'+S.orders[0].id]:null})},
 psall(){const l=psOpen().map(psTake).filter(Boolean);render();if(psOpen().length&&!l.length)return psAsk();if(l.length)open_('Твои награды',`<div class="psgs">${l.map(w=>`<div>${w.a}<small>${w.t}</small></div>`).join('')}</div><button class="b go w" data-a="close">Отлично</button>`)},
 psplus(){need(()=>open_('Пропуск Plus',`<ul class="list">${['Пятнадцать наград: рамка, бонусы, попытки и UC','Награды за пройденные уровни откроются сразу','Действует до конца сезона, сам не продлевается'].map(x=>`<li>${ic('ok')}<span class="g">${x}</span></li>`).join('')}</ul><button class="b go w" style="margin-top:18px" data-a="psbuy">Оплатить ${rub(PSS.price)} (пример)</button><p class="note" style="margin-top:12px">В прототипе деньги не списываются</p>`))},
 psbuy(){ps().plus=1;closeSheet();render();toast('Plus открыт, награды ждут',{ic:'crown'})},
 pst(v){const[k,id]=v.split('|'),t=(PST.find(x=>x[1]===k)||[0,0,[]])[2].find(t=>t[0]===id);if(!t||t[5]()<t[4]||ps().tk[psKey(k,id)])return;ps().tk[psKey(k,id)]=1;psXp(t[3],'Задание выполнено');render()},
 psex(){ps().ex++;render();toast('Матч сыгран, задания обновились',{ic:'swords'})},
 lbr(v){U.lbr=+v;render()},
 lvp(v){need(()=>{const[id,n]=v.split('|'),x=LV.find(x=>x.id===id),s=lvNow(x);if(s.end||s.md){render();return toast('Приём прогнозов уже закрыт',{ic:'info'})}S.pk=S.pk||{};if(S.pk[id]&&S.pk[id].cy===s.cy)return render();S.pk[id]={cy:s.cy,n};if(FEAT.pass){const p=ps(),d=mskDay();p.pd={d,n:(p.pd&&p.pd.d===d?p.pd.n:0)+1}}render();toast('Прогноз принят: '+n,{ic:'ok'})})},
 tv(v){U.tvf=0;location.hash='#/live/'+v+'/tv';const d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen().then(()=>U.tvf=1,()=>{})}, tvx(v){U.tvf=0;location.hash='#/live/'+v},
 qm(){need(()=>{const g=S.game;location.hash='#/ladder/'+g;if(!ldMy(g))A.ldj(g);const m=ldMy(g);if(m&&!m.mt&&!m.ch&&!m.inc)A.ldf(g)})}
});
const FP={lvc(f,v){const t=f.t.value.trim();if(!t)return;need(()=>{const b=Guard.text(t);if(b)return toast(b,{ic:'info',c:'w'});S.lc=S.lc||{};const l=S.lc[v]=(S.lc[v]||[]).slice(-9);l.push({t,at:lvAt(LV.find(x=>x.id===v)).c});f.t.value='';render();const e=$('.lch-l');if(e)e.scrollTop=e.scrollHeight})}};
/* сценарии */
const seedBuy=()=>{S.pid.pubg=S.pid.pubg||'5123456789';if(!lastBuy())S.orders.unshift({id:'R-'+(1042+S.orders.length),sum:786,bon:0,st:3,cb:23.58,to:S.pid.pubg,items:[{k:'pubg/uc-id/i660',name:'660 UC',sub:'UC по ID',q:1,p:786,img:'shop/uc-pack-v1-03.webp'}]})};
SCN.push({n:'Профиль со статистикой',r:'captain',cups:true,rec:true,go:'#/profile'},{n:'Профиль другого игрока',r:'solo',cups:true,rec:true,go:'#/player/Drax/cs2'},{n:'Прямой эфир',r:'solo',cups:true,rec:true,go:'#/live/duel'},{n:'Повтор покупки UC',r:'solo',cups:true,rec:true,go:'#/shop',set:seedBuy});
if(FEAT.pass)SCN.push({n:'Сезонный пропуск',r:'solo',cups:true,rec:true,go:'#/pass',set(){S.ps=PS0()}},{n:'Сезонный пропуск, Plus',r:'solo',cups:true,rec:true,go:'#/pass',set(){S.ps=Object.assign(PS0(),{xp:6350,plus:1,got:{'f|2':1,'f|4':1,'f|6':1,'f|8':1,'p|1':1,'p|3':1,'p|5':1,'p|7':1}})}});
SG.unshift(['Новое',SCN.map((x,k)=>k+1).filter(k=>k>48)]);
