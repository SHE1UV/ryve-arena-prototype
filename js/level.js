/* RYVE ARENA: рейтинг и десять уровней. Уровень виден рядом с ником, прогноз очков до матча и точное изменение после него.
   Границы ровные, по 100 очков, поэтому легко запомнить, сколько осталось до следующего. На сервере считать так же: функции rtE и rtD. */
'use strict';
const LVT=[0,900,1000,1100,1200,1300,1400,1500,1600,1700], RTK=40;
const lvOf=r=>{let i=9;while(r<LVT[i])i--;const hi=LVT[i+1];return{n:i+1,lo:LVT[i],hi,k:hi?Math.max(0,(r-(i?LVT[i]:800))/(hi-(i?LVT[i]:800))):1,left:hi?hi-r:0}};
const rkC=n=>n>9?'#FF6A3D':n>7?'#FFC94A':n>5?'#CEFF43':n>3?'#5FD9A6':'#AEB6C4';
/* знак уровня: шестиугольник, рамка заполнена на столько десятых, какой уровень */
const rkB=(n,c='')=>`<span class="rkb ${c}" style="--lc:${rkC(n||1)}" role="img" aria-label="${n?'Уровень '+n:'Уровень откроется после стартовых матчей'}"><svg viewBox="0 0 40 44" aria-hidden="true"><path pathLength="10" d="M20 2.500l16.500 9.500v20L20 41.500 3.500 32V12z"/>${n?`<path class="f" pathLength="10" stroke-dasharray="${n} 11" d="M20 2.500l16.500 9.500v20L20 41.500 3.500 32V12z"/>`:''}</svg><b class="num">${n||'?'}</b></span>`;
const lvP=(n,g,c)=>GAMES[g]&&pKnown(n)?rkB(pmOn(n,g)?0:lvOf(pRate(n,g)).n,c):'';
/* шанс на победу по разнице рейтингов и очки за матч */
const rtE=(a,b)=>1/(1+Math.pow(10,(b-a)/400));
const rtD=(a,b,w)=>w?Math.max(1,Math.round(RTK*(1-rtE(a,b)))):-Math.max(1,Math.round(RTK*rtE(a,b)));
/* матч на много отрядов: очки зависят от места */
const rtPl=p=>p===1?25:p<=3?18:p<=10?6:-12;
const rBase=(n,g)=>Math.round(1040+pSk(n,g)*760);
const rtReal=(x,g)=>x.op?rtD(rBase(me(),g),rBase(x.op,g),x.w):rtPl(x.p);
/* все, кого видно в рейтинге игры */
const rtAll=g=>{const l=[...new Set([...PLAYERS.map(p=>p.n),...LDN,...NICKS,...MINE.m.map(m=>m[0]),...(guest()?[]:[me()])])].filter(n=>!pmOn(n,g)&&!(n===me()&&guest()));return l.map(n=>({n,r:pRate(n,g)})).sort((a,b)=>b.r-a.r||(a.n<b.n?-1:1))};
const rtPos=(n,g)=>rtAll(g).findIndex(x=>x.n===n)+1;
const sg=d=>(d>0?'+':'−')+Math.abs(d);
/* верх рейтинга в профиле */
const lvHead=(n,g,mi,d10)=>{const r=pRate(n,g),L=lvOf(r),p=rtPos(n,g);return`<div class="lvh" style="--lc:${rkC(L.n)}">${rkB(L.n,'xl')}<div class="lvh-n"><h2>Рейтинг</h2><strong class="num">${nf(r)}</strong><small class="num"><span class="${d10>0?'up':''}">${sg(d10)} за 10 матчей</span><button class="lnk" data-a="rtTop" data-v="${g}">${p}-е место</button></small></div>
 <div class="lvh-p"><div><span>Уровень ${L.n}</span><span>${L.hi?'Уровень '+(L.n+1):'Высший'}</span></div><i class="bar"><i style="width:${Math.round(L.k*100)}%"></i></i><p>${L.hi?(mi?'Осталось ':'До следующего ')+pl(L.left,'очко','очка','очков'):'Выше только места в таблице'}<button class="lnk" data-a="rtHow">Как считается</button></p></div></div>`};
/* шансы и очки до начала матча */
function rtFc(g,op,done){if(!GAMES[g]||guest()||!pKnown(op))return'';if(pmOn(me(),g))return`<section class="card rfc n">${rkB(0)}<p>Стартовый матч ${pmN(me(),g)+1} из ${PM}. Рейтинг откроется после десятого.</p></section>`;
 const a=pRate(me(),g),b=pRate(op,g),e=Math.round(rtE(a,b)*100),A=lvOf(a),B=lvOf(b);
 return`<section class="card rfc" data-key="rfc"><div class="rfc-s">${rkB(A.n)}<span><b class="num">${nf(a)}</b><small>Твой рейтинг</small></span></div><div class="rfc-m"><div class="rfc-b" role="img" aria-label="Твой шанс ${e}%"><i style="width:${e}%"></i></div><p><b class="num">${e}%</b><span>${e>55?'Ты сильнее':e<45?'Соперник сильнее':'Силы равны'}</span><b class="num">${100-e}%</b></p><p class="rfc-d num"><span class="up">Победа ${sg(rtD(a,b,1))}</span><span>Поражение ${sg(rtD(a,b,0))}</span></p></div><div class="rfc-s r"><span><b class="num">${nf(b)}</b><small>${esc(op)}</small></span>${rkB(B.n)}</div></section>`}
/* после матча: сколько очков и не открылся ли новый уровень */
function rtAfter(g,op,w){if(pmOn(me(),g))return'';const d=rtD(rBase(me(),g),rBase(op,g),w),r=pRate(me(),g),A=lvOf(r-d),B=lvOf(r);return`<div class="rta" style="--lc:${rkC(B.n)}" data-key="rta">${rkB(B.n)}<span class="g"><b class="num">${nf(r-d)} → ${nf(r)}</b><small>${B.n>A.n?`Новый уровень: ${B.n}`:B.n<A.n?`Уровень снижен до ${B.n}`:B.hi?`До уровня ${B.n+1}: ${pl(B.left,'очко','очка','очков')}`:'Высший уровень'}</small></span><strong class="num ${w?'up':''}">${sg(d)}</strong></div>`}
/* таблица игроков рядом с рейтингом команд */
function rtTable(g){const l=rtAll(g),i=l.findIndex(x=>x.n===me()),all=U.rAll?l:l.slice(0,8),row=(x,k)=>`<tr class="${x.n===me()?'my':''}"><td class="num ${k<3?'rk3':''}">${k+1}</td><th scope="row">${ini(x.n,ldCol(x.n))}<span>${pn(x.n,g)}</span></th><td>${rkB(lvOf(x.r).n)}</td><td class="num"><b>${nf(x.r)}</b></td></tr>`;
 return`<table class="ltb rate"><thead><tr><th>№</th><th>Игрок</th><th>Уровень</th><th>Рейтинг</th></tr></thead><tbody>${all.map(row).join('')}${!U.rAll&&i>=8?`<tr class="gap" aria-hidden="true"><td colspan="4"></td></tr>${row(l[i],i)}`:''}</tbody></table><div class="lrf"><button class="lnk" data-a="rtHow">Как считается рейтинг</button>${l.length>8?`<button class="b s" data-a="lgra">${U.rAll?'Свернуть':'Все '+l.length}</button>`:''}</div>`}
Object.assign(A4,{
 rtk(v){U.rk=v;U.rAll=0;render()},
 rtTop(g){const l=rtAll(g),i=l.findIndex(x=>x.n===me()),L=l.slice(0,10).map((x,k)=>[x,k]);if(i>9)L.push([l[i],i]);open_('Лучшие игроки',`<ol class="rtl">${L.map(([x,k])=>`<li class="${x.n===me()?'my':''}"><b class="num">${k+1}</b>${ini(x.n,ldCol(x.n))}<span class="g">${pn(x.n,g)}</span>${rkB(lvOf(x.r).n)}<b class="num">${nf(x.r)}</b></li>`).join('')}</ol>`)},
 rtHow(){open_('Как считается рейтинг',`<ol class="lvl10">${LVT.map((t,i)=>`<li>${rkB(i+1)}<small class="num">${i?nf(t):'до 900'}</small></li>`).join('')}</ol><ul class="ivl rtx"><li>${ic('spark')}Первые ${PM} матчей рейтинг скрыт. После них сразу откроется твой уровень.</li><li>${ic('swords')}В матче один на один очки зависят от соперника. Победа над сильным даёт больше, над слабым меньше.</li><li>${ic('cup')}В турнире считается место: победа ${sg(25)}, тройка ${sg(18)}, десятка ${sg(6)}, ниже ${sg(-12)}.</li><li>${ic('shield')}Если соперника накажут за нечестную игру, потерянные очки вернём.</li></ul>`)}
});
