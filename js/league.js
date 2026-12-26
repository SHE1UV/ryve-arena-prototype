/* RYVE ARENA: лиги (швейцарка, круг, серия карт) и выбор карт перед матчем.
   Результаты чужих матчей считаются от имени лиги, поэтому таблица одинакова при каждом открытии. */
'use strict';

/* ---------- данные ---------- */
const LGT={
 five:['Night Shift','Smoke Line','Cold Site','Retake','Crosshair','Last Bullet','Hard Push','Blind Spot','Anchor','Long A','Dry Peek','Rush Hour','Half Buy','Silent Step','Pixel Walk','Eco Round'],
 duel:['Kite','Drax','Nova','Lumen','Zed','Oris','Pike','Mara','','Tenzo','Tomo','Vik','Lex','Yuna','Moss','Bran'],
 squad:['North Stars','Midnight Four','Last Circle','Blackout','Hot Drop','Sandstorm','Level Three','Flare Gun','Red Drop','Ghillie','Blue Zone','Pan Squad','Airdrop','Bridge Camp','Frostbite','School Run'],
 ward:['Roshan Club','High Ground','Deep Ward','Fifth Seat','Buyback','Black King','Smoke Gank','Tower Dive']};
const LG=[
 {id:'duel',g:'cs2',k:'swiss',n:'Лига дуэлей',f:'1×1',sys:'Швейцарка и плей-офф',len:'BO1, решающие BO3',prize:'15 000 ₽',tier:'Любой уровень',img:'cups/cs-map.webp',at:'20:00',solo:1},
 {id:'five',g:'cs2',k:'swiss',n:'Лига пятёрок',f:'5×5',sys:'Швейцарка и плей-офф',len:'BO1, решающие BO3',prize:'60 000 ₽',tier:'Уровень 1 и 2',img:'cups/cs-squad.webp',at:'20:00',stop:3},
 {id:'squad',g:'pubg',k:'pts',n:'Сквад-лига',f:'Сквад',sys:'Серия карт',len:'6 туров по 3 карты',prize:'90 000 UC',tier:'Уровень 1 и 2',img:'cups/squad.webp',at:'19:00',stop:3,of:6},
 {id:'ward',g:'dota',k:'rr',n:'Лига Dota',f:'5×5',sys:'Каждый с каждым',len:'7 туров, BO1',prize:'40 000 ₽',tier:'Уровень 2 и 3',img:'cups/dota-heroes.webp',at:'18:00',stop:4,of:7}];
const lgRn=n=>n<6?'Тур '+n:['Четвертьфинал','Полуфинал','Финал'][n-6];

/* ---------- расчёт ---------- */
const lgH=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return h>>>0};
const lgR=s=>lgH(s)/4294967296;
function lgSim(id,a,b,bo,r){const k=[id,r,a.n,b.n].join('|'),win=lgR(k)<.5+(b.i-a.i)*.02,l=bo===3?(lgR(k+'x')<.45?1:0):3+Math.floor(lgR(k+'x')*9),w=bo===3?2:13;return win?[w,l]:[l,w]}
const lgBuch=x=>x.op.reduce((s,o)=>s+o.w-o.l,0);
/* пары внутри группы: сильный со слабым, прошлые соперники не повторяются */
function lgPair(g,strict){if(!g.length)return[];const a=g[0];for(let i=g.length-1;i>0;i--){const b=g[i];if(strict&&a.op.includes(b))continue;const rest=lgPair(g.filter(x=>x!==a&&x!==b),strict);if(rest)return[[a,b],...rest]}return null}
function lgSwiss(L,my){const me_=my&&my.me,t=LGT[L.id].map((n,i)=>({n:n||me_||'',i,w:0,l:0,op:[]})).filter(x=>x.n),rs=[],mm={};let cur=0;
 const one=(a,b,bo,r,rec)=>{const mi=me_&&(a.n===me_||b.n===me_);let s=null;if(mi){const v=my.r[r];if(v)s=a.n===me_?v:[v[1],v[0]];mm[r]={op:(a.n===me_?b:a).n,bo,s:v||null,rec}}else if(!cur)s=lgSim(L.id,a,b,bo,r);return{a,b,bo,s,rec,mi}};
 for(let r=1;r<=5&&!cur;r++){const gs={};t.filter(x=>x.w<3&&x.l<3).forEach(x=>(gs[x.w+':'+x.l]=gs[x.w+':'+x.l]||[]).push(x));const ms=[];if(L.stop&&r>L.stop)cur=r;
  for(const k of Object.keys(gs).sort((a,b)=>parseInt(b)-parseInt(a))){const g=gs[k].sort((a,b)=>lgBuch(b)-lgBuch(a)||a.i-b.i),bo=g[0].w===2||g[0].l===2?3:1;
   const ps=r===1?g.slice(0,8).map((x,i)=>[x,g[i+8]]):lgPair(g,true)||lgPair(g,false);ps.forEach(p=>ms.push(one(p[0],p[1],bo,r,k)))}
  if(ms.some(m=>!m.s))cur=r;rs.push(ms);
  if(!cur)ms.forEach(m=>{const w=m.s[0]>m.s[1];m.a.w+=w;m.a.l+=!w;m.b.w+=!w;m.b.l+=w;m.a.op.push(m.b);m.b.op.push(m.a)})}
 const po=[];let champ='';
 if(!cur){let q=t.filter(x=>x.w===3).sort((a,b)=>a.l-b.l||lgBuch(b)-lgBuch(a)||a.i-b.i);q=[q[0],q[7],q[3],q[4],q[1],q[6],q[2],q[5]];
  for(let r=6;r<9&&!cur;r++){const ms=[];for(let i=0;i<q.length;i+=2)ms.push(one(q[i],q[i+1],3,r,''));if(ms.some(m=>!m.s))cur=r;po.push(ms);if(!cur){q=ms.map(m=>m.s[0]>m.s[1]?m.a:m.b);if(r===8)champ=q[0].n}}}
 const tb=[...t].sort((a,b)=>b.w-b.l-(a.w-a.l)||b.w-a.w||lgBuch(b)-lgBuch(a)||a.i-b.i),x=me_&&t.find(y=>y.n===me_),poN=me_?Object.keys(mm).filter(r=>r>5).map(Number):[],lost=poN.some(r=>mm[r].s&&mm[r].s[0]<mm[r].s[1]);
 return{rs,po,t:tb,mm,cur,champ,mine:x?{w:x.w,l:x.l,st:champ===me_?'champ':x.l>2||lost?'out':x.w>2?'po':'on'}:null}}
/* круг: каждый играет с каждым один раз */
function lgRound(L){const t=LGT[L.id].map((n,i)=>({n,i,w:0,l:0,op:[]})),a=[...t],rs=[];for(let r=1;r<=L.of;r++){const ms=[];for(let i=0;i<4;i++){const x=a[i],y=a[7-i],s=r<=L.stop?lgSim(L.id,x,y,1,r):null;if(s){const w=s[0]>s[1];x.w+=w;x.l+=!w;y.w+=!w;y.l+=w;x.op.push(y);y.op.push(x)}ms.push({a:x,b:y,bo:1,s,rec:''})}rs.push(ms);a.splice(1,0,a.pop())}
 return{rs,cur:L.stop+1,t:t.sort((x,y)=>y.w-x.w||lgBuch(y)-lgBuch(x)||x.i-y.i)}}
/* серия карт: обычный счёт PUBG Mobile, место от 10 до 1 очка и очко за каждое устранение */
const LGP=[10,6,5,4,3,2,1,1];
function lgPts(L){const t=LGT[L.id].map((n,i)=>({n:n==='Flare Gun'&&inTeam()?MINE.n:n,key:n,i,p:[],k:0,win:0,sum:0}));
 for(let r=1;r<=L.stop;r++){t.forEach(x=>x.p.push(0));for(let m=0;m<3;m++)t.map(x=>[x,x.i*.045+lgR(L.id+r+'-'+m+x.key)]).sort((a,b)=>a[1]-b[1]).forEach(([x],i)=>{const k=Math.floor(lgR(x.key+r+m+'k')*(i<4?11:i<9?7:4)),s=(LGP[i]||0)+k;x.k+=k;x.win+=i===0;x.p[r-1]+=s;x.sum+=s})}
 return{t:t.sort((a,b)=>b.sum-a.sum||b.win-a.win||b.k-a.k),cur:L.stop+1}}
/* рейтинг команд: очки за последние турниры, место за неделю и уровень допуска */
const lgRate=g=>(g==='pubg'?LGT.squad.map(n=>n==='Flare Gun'&&inTeam()?MINE.n:n):g==='cs2'?LGT.five:LGT.ward).map((n,i)=>({n,p:+(186-i*9.4-lgR(n+'r')*7).toFixed(1),d:i&&Math.round(lgR(n+'d')*5-2)})).sort((a,b)=>b.p-a.p);
const lgMy=()=>!guest()&&S.lg&&S.lg.me===me()?S.lg:null;
const lgRun=L=>L.k==='pts'?lgPts(L):L.k==='rr'?lgRound(L):lgSwiss(L,L.solo?lgMy():null);

/* ---------- страницы ---------- */
const LGC=[['#7DD3FC','#1D4ED8'],['#FCA5A5','#B91C1C'],['#FDE68A','#B45309'],['#6EE7B7','#047857'],['#C4B5FD','#5B21B6'],['#FDBA74','#C2410C'],['#E5E7EB','#4B5563'],['#A5F3FC','#155E75']];
const lgT=n=>n===MINE.n?MINE:TEAMS.find(t=>t.n===n)||{n,k:lgH(n)%4,c:LGC[lgH(n+'c')%8]};
const lgIcon=(L,n)=>L.solo?ini(n,n===me()?'#3F6212':lgT(n).c[1]):crest(lgT(n));
const lgHead=on=>`<div class="ph lgh"><div class="lgt">${[['cups','Турниры'],['league','Лиги'],['ladder','Ладдеры'],['live','Эфир']].map(([k,n],i)=>i===on?`<h1>${n}</h1>`:`<a class="h1b" href="#/${k}">${n}</a>`).join('')}</div><span class="sp"></span><a class="b" href="#/calendar">${ic('cal')}Календарь</a>${on?'':`<button class="b ${S.x==='org'||(S.org||[]).length?'go':''}" data-a="newcup" aria-label="Создать турнир">${ic('plus')}<span>Создать</span></button>`}</div>`;
const lgCn=L=>L.solo&&!lgMy()?'Осталось одно место':L.k==='pts'||L.k==='rr'?`Идёт тур ${L.stop+1} из ${L.of}`:(x=>x.champ?'Завершена, победа: '+x.champ:'Идёт '+lgRn(x.cur).toLowerCase())(lgRun(L));
const lgProg=L=>{if(L.solo&&!lgMy())return[15,16,'15 из 16 игроков'];const x=lgRun(L),n=L.of||8,d=x.champ?n:x.cur-1;return[d,n,`Сыграно ${d} из ${n} ${L.of?'туров':'этапов'}`]};
const lgCard=L=>{const p=lgProg(L),my=L.solo&&lgMy()||L.k==='pts'&&inTeam();return`<article class="tc" data-key="l-${L.id}"><div class="tc-i">${pic(L.img)}<span class="pz num">${ic('cup')}${L.prize}</span></div><div class="tc-b"><h3>${L.n}</h3><p class="tm-w">${lgCn(L)}</p><ul class="fxs"><li>${L.f}</li><li>${L.sys}</li><li>${L.tier}</li></ul><div class="pl num"><span>${p[2]}</span></div><div class="bar"><i style="width:${p[0]/p[1]*100}%"></i></div></div><a class="open" href="#/league/${L.id}" aria-label="${L.n}"></a><div class="tc-f">${my?`<span class="b s on">${ic('ok')}Ты участвуешь</span>`:L.solo?'<span class="b s go">Участвовать</span>':'<span class="b s">Смотреть</span>'}<span class="gm-n">${GAMES[L.g].s}</span></div></article>`};
/* строка в «Моих турнирах» */
const lgRow=()=>{if(!lgMy())return'';const L=LG[0],x=lgRun(L);return`<div class="grp">Лига</div><a class="card orgr" href="#/league/duel">${ic('cup')}<span class="g"><b>${L.n}</b><small>${x.cur&&x.mm[x.cur]?lgRn(x.cur)+', соперник '+x.mm[x.cur].op:x.mine.st==='champ'?'Ты победил':'Ты закончил выступление'}</small></span>${ic('r')}</a>`};

const lgBm=(L,m,r,i)=>`<button class="bm ${m.mi?'my':''} ${m.s?'':'wait'}" data-a="lgm" data-v="${L.id}|${r}|${i}" aria-label="${esc(m.a.n)} и ${esc(m.b.n)}, подробнее"><span class="${m.s&&m.s[0]>m.s[1]?'w':''}"><em>${esc(m.a.n)}</em><b class="num">${m.s?m.s[0]:''}</b></span><span class="${m.s&&m.s[1]>m.s[0]?'w':''}"><em>${esc(m.b.n)}</em><b class="num">${m.s?m.s[1]:''}</b></span></button>`;
function lgTours(L,x){const n=L.of||5,sel=Math.min(U.lr||Math.min(x.cur||n,n),n),cols=[...Array(n)].map((_,k)=>{const ms=x.rs[k]||[],gs=[...new Set(ms.map(m=>m.rec))];return`<div class="bcol ${k+1===sel?'bnow':''}"><h3>Тур ${k+1}${k+1===x.cur?'<i>сейчас</i>':''}</h3>${ms.length?gs.map(g=>`<div class="lgp">${g?`<small>${g==='0:0'?'Старт':'Счёт '+g}</small>`:''}${ms.map((m,i)=>m.rec===g?lgBm(L,m,k+1,i):'').join('')}</div>`).join(''):`<div class="lgw">${ic('clock')}Пары появятся после тура ${k}</div>`}</div>`});
 return`<div class="seg lsg" role="group" aria-label="Тур">${[...Array(n)].map((_,k)=>`<button data-a="lgr" data-v="${k+1}" aria-pressed="${k+1===sel}" aria-label="Тур ${k+1}">${k+1}</button>`).join('')}</div><div class="lrd ${L.of?'one':''}">${cols.join('')}</div>`}
function lgPlay(L,x){const W={a:{n:'Ждём'},b:{n:'Ждём'},s:null},seed=[[1,8],[4,5],[2,7],[3,6]].map(p=>({a:{n:p[0]+'-е место'},b:{n:p[1]+'-е место'},s:null})),R=[x.po[0]||seed,x.po[1]||[W,W],x.po[2]||[W]],r=U.br??(x.cur>5?x.cur-6:x.champ?2:0);
 return`<div class="seg brs">${['Четвертьфинал','Полуфинал','Финал'].map((t,i)=>`<button data-a="br" data-v="${i}" aria-pressed="${i===r}">${t}</button>`).join('')}</div><div class="brk">${R.map((ms,k)=>`<div class="bcol ${k===r?'bnow':''}"><h3>${lgRn(k+6)}</h3><div class="bms">${ms.map((m,i)=>x.po[k]?`<div>${lgBm(L,m,k+6,i)}</div>`:`<div><div class="bm wait"><span><em>${m.a.n}</em></span><span><em>${m.b.n}</em></span></div></div>`).join('')}</div></div>`).join('')}</div>`}
function lgTable(L,x){const mineN=L.solo?me():inTeam()?MINE.n:'',sw=L.k==='swiss',pts=L.k==='pts',cut=sw?8:3,st=t=>t.w>2?'<span class="ok">Плей-офф</span>':t.l>2?'<span class="no">Выбыл</span>':t.w===2?'<span>Одна победа</span>':t.l===2?'<span class="wr">На грани</span>':'<span>В игре</span>';
 return`<table class="ltb ${L.k}"><thead><tr><th>№</th><th>${L.solo?'Игрок':'Команда'}</th>${pts?x.t[0].p.map((_,i)=>`<th class="hm">Тур ${i+1}</th>`).join('')+'<th class="hs">Топ-1</th><th class="hs">Устранения</th><th>Очки</th>':sw?'<th>Счёт</th><th class="hs">Сила соперников</th><th>Статус</th>':'<th>Игры</th><th>Победы</th><th>Очки</th>'}</tr></thead><tbody>${x.t.map((t,i)=>`<tr class="${t.n===mineN&&(L.solo||pts)?'my':''} ${i===cut-1?'cut':''}"><td class="num ${i<cut?'rk3':''}">${i+1}</td><th scope="row">${lgIcon(L,t.n)}<span>${esc(t.n)}</span></th>${pts?t.p.map(v=>`<td class="num hm">${v}</td>`).join('')+`<td class="num hs">${t.win}</td><td class="num hs">${t.k}</td><td class="num"><b>${t.sum}</b></td>`:sw?`<td class="num"><b>${t.w}:${t.l}</b></td><td class="num hs">${(v=>v>0?'+'+v:v)(lgBuch(t))}</td><td>${st(t)}</td>`:`<td class="num">${t.w+t.l}</td><td class="num">${t.w}</td><td class="num"><b>${t.w*3}</b></td>`}</tr>`).join('')}</tbody></table><p class="note ltn">${sw?'Три победы дают место в плей-офф, три поражения завершают лигу.':pts?'Черта отделяет призовые места.':'Победа даёт 3 очка. Черта отделяет призовые места.'}</p>`}
const lgDays=L=>`<ul class="list">${[...Array(L.of)].map((_,i)=>{const o=(i-L.stop)*7+2;return`<li><b class="num pos">${i+1}</b><span class="g">${['Erangel, Miramar, Vikendi','Miramar, Sanhok, Erangel','Erangel, Livik, Miramar'][i%3]}<small>${dm(o)}, ${L.at} МСК</small></span><span class="note">${i<L.stop?'Сыгран':i===L.stop?'Следующий':'Ждём'}</span></li>`}).join('')}</ul>`;
const lgPips=m=>`<div class="pips" aria-label="Побед ${m.w}, поражений ${m.l}">${[0,1,2].map(i=>`<i class="${i<m.w?'w':''}"></i>`).join('')}<b class="num">${m.w}:${m.l}</b>${[2,1,0].map(i=>`<i class="${i<m.l?'l':''}"></i>`).join('')}</div>`;

/* рейтинг под списком лиг */
function lgRating(){const g=U.rg||(games()[S.game]&&GAMES[S.game]?S.game:'pubg'),l=lgRate(g),all=U.rAll?l:l.slice(0,8),tier=i=>i<4?1:i<10?2:3,my=inTeam()?MINE.n:'';return`<section class="card pane lrt"><div class="lrh"><h2>Рейтинг команд</h2><div class="chips" role="group" aria-label="Игра">${Object.entries(GAMES).map(([k,x])=>`<button class="chip" data-a="lgg" data-v="${k}" aria-pressed="${k===g}">${x.s}</button>`).join('')}</div></div>
 <table class="ltb rate"><thead><tr><th>№</th><th>Команда</th><th class="hs">За неделю</th><th>Уровень</th><th>Очки</th></tr></thead><tbody>${all.map((x,i)=>`<tr class="${x.n===my?'my':''}"><td class="num ${i<3?'rk3':''}">${i+1}</td><th scope="row">${crest(lgT(x.n))}<span>${esc(x.n)}</span></th><td class="num hs"><span class="${x.d>0?'ok':x.d<0?'rkd':''}">${x.d>0?'+'+x.d:x.d||'0'}</span></td><td class="num">${tier(i)}</td><td class="num"><b>${String(x.p).replace('.',',')}</b></td></tr>`).join('')}</tbody></table>
 <div class="lrf"><p class="note">Очки идут за последние 10 турниров. Уровень решает, в какие лиги можно подать заявку.</p>${l.length>8?`<button class="b s" data-a="lgra">${U.rAll?'Свернуть':'Все '+l.length}</button>`:''}</div></section>`}
function leaguePage(id){if(!id)return lgHead(1)+(S.cups?`<div class="tcg">${LG.map(lgCard).join('')}</div>${lgRating()}`:empty('brand/guest-matches.webp','Лиг пока нет','Сообщим, как только откроется новый сезон',`<button class="b ${S.notif?'on':'go'}" data-a="notif">${S.notif?'Уведомления включены':'Уведомить меня'}</button>`));
 const L=LG.find(l=>l.id===id);if(!L)return`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Лига не найдена','Возможно, сезон уже завершён','<a class="b go" href="#/league">Все лиги</a>')}</div>`;
 const my=L.solo&&lgMy(),wait=L.solo&&!my,x=wait?{t:[],rs:[],po:[],mm:{},cur:0}:lgRun(L),vs=wait?[]:L.k==='swiss'?[['t','Туры'],['p','Плей-офф'],['s','Таблица']]:L.k==='pts'?[['s','Таблица'],['t','Туры']]:[['s','Таблица'],['t','Туры']],v=vs.some(a=>a[0]===U.lv)?U.lv:x.cur>5||x.champ?'p':vs[0]&&vs[0][0];
 let h='',t='',b='',top='';const nx=my&&x.cur&&x.mm[x.cur],m=my&&x.mine;
 if(wait){h='Осталось одно место';t='Сыграешь от трёх до пяти матчей: проиграть один раз не страшно. Соперника каждый тур подбираем с таким же счётом.';b=`<button class="b go w" data-a="lgin">Участвовать</button>`}
 else if(my){top=lgPips(m);if(nx){h=`${lgRn(x.cur)}: ${esc(nx.op)}`;t=x.cur>5?'Матч на вылет, до двух побед.':nx.rec==='0:0'?'Первый матч. Карту выберете вместе с соперником.':`У вас обоих счёт ${nx.rec}. ${nx.bo===3?'Матч решающий, до двух побед.':'Играете одну карту.'}`;b=`<a class="b go w" href="#/match/l-duel-${x.cur}">К матчу</a>`}
  else if(m.st==='champ'){h='Ты выиграл лигу';t=`Приз ${L.prize}. Укажи данные для выдачи в профиле.`;b='<button class="b go w" data-a="prize">Получить приз</button>'}
  else{h='Твоё выступление завершено';t=m.w>2?'Ты дошёл до плей-офф. Отличный результат.':`Итог ${m.w}:${m.l}. Новый сезон откроется через неделю.`;b=`<button class="b go w" data-a="lgin">Сыграть ещё раз</button>`}}
 else if(L.k==='pts'){const p=x.t.findIndex(a=>a.n===MINE.n);h=`Тур ${x.cur} из ${L.of}`;t=inTeam()?`${MINE.n} на ${p+1}-м месте, ${x.t[p].sum} ${plw(x.t[p].sum,'очко','очка','очков')}. Следующий тур ${dm(2)} в ${L.at} МСК.`:`Следующий тур ${dm(2)} в ${L.at} МСК. Заявки на новый сезон откроются после финала.`;b=inTeam()?'<a class="b go w" href="#/chat/team">Чат команды</a>':`<button class="b ${S.notif?'on':'go'} w" data-a="notif">${S.notif?'Напомним о новом сезоне':'Напомнить о новом сезоне'}</button>`}
 else{h=L.of?`Тур ${x.cur} из ${L.of}`:x.champ?'Лига завершена':lgRn(x.cur);t=`Матчи сегодня в ${L.at} МСК. Заявки на новый сезон откроются после финала.`;b=`<button class="b ${S.notif?'on':'go'} w" data-a="notif">${S.notif?'Напомним о новом сезоне':'Напомнить о новом сезоне'}</button>`}
 const cs=L.id==='five';
 return`<section class="cupage${cs?' csw':''}">${cs?`<picture><source media="(min-width:861px)" srcset="${IMG}hero/cs2.webp">${pic(L.img)}</picture>`:pic(L.img)}<a class="ib" href="#/league" aria-label="Назад к лигам">${ic('l')}</a><h1>${L.n}</h1><div class="meta"><span>${ic(GAMES[L.g].ic)}${GAMES[L.g].n}</span><span>${ic('cup')}${L.prize}</span></div></section>
 <div class="two lg2"><div><section class="card pane">${wait?`<h2>Как проходит лига</h2><ol class="lhow">${[['Туры','До пяти матчей. Соперник всегда с таким же счётом.'],['Три победы','Ты в плей-офф. Три поражения завершают лигу.'],['Плей-офф','Восемь игроков, матчи до двух побед.']].map((a,i)=>`<li><b>${i+1}</b><div>${a[0]}<small>${a[1]}</small></div></li>`).join('')}</ol><h2 style="margin-top:26px">Участники, 15 из 16</h2><ul class="list ppl">${LGT.duel.filter(Boolean).map(n=>`<li>${ini(n,lgT(n).c[1])}<span class="g">${n}</span></li>`).join('')}</ul>`
  :`<div class="seg lvw" role="group" aria-label="Что показать">${vs.map(a=>`<button data-a="lgv" data-v="${a[0]}" aria-pressed="${a[0]===v}">${a[1]}</button>`).join('')}</div>${v==='s'?lgTable(L,x):v==='p'?lgPlay(L,x):L.k==='pts'?lgDays(L):lgTours(L,x)}`}</section></div>
 <aside class="card pane side">${top}<h2>${h}</h2><p class="note" style="margin-bottom:16px">${t}</p><div class="fixcta">${b}</div><dl class="kv lkv">${[['Формат',L.f],['Уровень',L.tier],['Система',L.sys],['Матчи',L.len]].map(a=>`<div><dt>${a[0]}</dt><b>${a[1]}</b></div>`).join('')}</dl><div class="alinks"><button class="lnk" data-a="lgru" data-v="${L.id}">${ic('list')}Правила лиги</button><a class="lnk" href="#/fair">${ic('shield')}Честная игра</a><button class="lnk" data-a="share" data-v="#/league/${L.id}">${ic('copy')}Скопировать ссылку</button>${my?`<button class="lnk bad" data-a="lgout">${ic('x')}Покинуть лигу</button>`:''}</div></aside></div>`}
const plw=(n,a,b,c)=>pl(n,a,b,c).split(' ')[1];

/* ---------- выбор карт ---------- */
const POOL={five:[['Ancient','#5FA06B'],['Dust II','#E0AE62'],['Inferno','#E0713F'],['Mirage','#E6C08A'],['Nuke','#57A6D6'],['Overpass','#8FB36F'],['Train','#9A86D8']],duel:[['Redline','#EE5B5B'],['Texture','#E0AE62'],['Pool Day','#4FC3D9'],['Ice World','#9CC8F2'],['AWP Lego','#F2C94C'],['Deagle','#A98BE8'],['Dust Aim','#D98F5A']]};
/* схема карты: условный план вместо чужих снимков, у каждой карты свой */
const mapArt=(n,c)=>{const q=i=>lgR(n+i),X=[14,46,78,106],pts=X.map((x,i)=>[x+q(i)*8,14+q(i+9)*44]),b=pts.map((p,i)=>{const w=14+q(i+20)*12,h=11+q(i+30)*11;return`<rect x="${(p[0]-w/2).toFixed(1)}" y="${(p[1]-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3"/>`}).join(''),l=[[0,1],[1,2],[2,3],q(50)>.5?[0,2]:[1,3]].map(([i,j])=>`<path d="M${pts[i].map(v=>v.toFixed(1))}H${pts[j][0].toFixed(1)}V${pts[j][1].toFixed(1)}"/>`).join('');return`<svg class="mpa" viewBox="0 0 120 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="--m:${c}"><g class="mg">${l}</g><g class="mr">${b}</g></svg>`};
const vSeq=bo=>bo===3?['ban','ban','pick','pick','ban','ban']:Array(6).fill('ban');
const vWho=v=>(v.f+v.st.length)%2; /* 0 ты, 1 соперник */
const vPool=c=>POOL[c.f==='1×1'?'duel':'five'];
const vLeft=(v,c)=>vPool(c).filter(m=>!v.st.some(s=>s.m===m[0]));
const vEnd=v=>v.st.length>=6;
const vDone=v=>!!v&&vEnd(v)&&(v.bo===3||!!v.side);
const vMaps=(v,c)=>[...v.st.filter(s=>s.a==='pick').map(s=>[s.m,s.w]),[vLeft(v,c)[0][0],2]];
const SIDE=['Защита','Атака'];
/* матч турнира или матч лиги в одном виде */
function matchCtx(id){if(/^d-/.test(id||''))return ldCtx(id);if(!/^l-/.test(id||'')){const c=CUPS.find(c=>c.id===id),j=c&&joined(id);const so=j&&sdOp(c);return j?{c,j,op:so||'Kite',opc:so?ldCol(so):'#B45309',bo:/^BO3/.test(c.len)?3:1,back:'#/cups/'+id}:null}
 const[,lid,r]=id.split('-'),L=LG.find(l=>l.id===lid&&l.solo);if(!L||!lgMy())return null;const x=lgRun(L),n=+r||x.cur,m=x.mm[n];if(!m)return null;return{lg:L,x,n,c:{id:`l-${lid}-${n}`,g:L.g,n:L.n+', '+lgRn(n).toLowerCase(),f:L.f,at:L.at,off:0,len:m.bo===3?'BO3':'BO1',map:'Выбирают игроки',c:16,max:16},j:'ready',op:m.op,opc:lgT(m.op).c[1],bo:m.bo,back:'#/league/'+lid}}
const cupBy=id=>CUPS.find(c=>c.id===id)||(matchCtx(id)||{}).c;

function vBoard(M,v,m){const c=M.c,seq=vSeq(M.bo),go=v&&!vEnd(v)&&vWho(v)===0&&m.s===1,act=v&&!vEnd(v)?seq[v.st.length]:'',nm=w=>w?M.op:me();
 return`<section class="card pane vbd"><div class="vbh"><h2>${M.bo===3?'Матч до двух побед':'Матч на одной карте'}</h2><ol class="vsq" aria-label="Порядок ходов">${seq.map((s,i)=>{const d=v&&v.st[i];return`<li class="${s} ${d?'d':v&&i===v.st.length?'c':''}" title="${s==='ban'?'Убрать':'Выбрать'}">${ic(s==='ban'?'x':'ok')}</li>`}).join('')}<li class="last ${v&&vEnd(v)?'c':''}" title="Решающая карта">${ic('cup')}</li></ol></div>
 <div class="mps">${vPool(c).map(([n,col])=>{const s=v&&v.st.find(s=>s.m===n),pk=s&&s.a==='pick',dec=v&&vEnd(v)&&!s,num=pk?v.st.filter(x=>x.a==='pick').indexOf(s)+1:0;return`<button class="mp ${s?s.a:''} ${dec?'dec':''}" data-key="m-${n}" data-a="vact" data-v="${c.id}|${n}" ${go&&!s?'':'disabled'} aria-label="${n}${s?(pk?', выбрана':', убрана'):go?(act==='pick'?', выбрать':', убрать'):''}">${mapArt(n,col)}<b>${n}</b><small>${s?(pk?`Карта ${num}, выбор: `:'Убрал ')+nm(s.w):dec?(M.bo===3?'Решающая карта':'Играем здесь'):go?(act==='pick'?'Выбрать':'Убрать'):''}</small></button>`}).join('')}</div></section>`}
function vAct(M,v){const id=M.c.id;if(!v)return`<h2>Выбор карт</h2><p class="note">${M.bo===3?'Убираете по карте, затем каждый выбирает свою. Последняя станет решающей.':'По очереди убираете карты, пока не останется одна.'} На ход 30 секунд.</p><button class="b go w" data-a="vgo" data-v="${id}">Бросить жребий</button>`;
 if(!vEnd(v)){const w=vWho(v),a=vSeq(M.bo)[v.st.length];return`<h2>${w?'Ходит '+esc(M.op):a==='ban'?'Убери карту':'Выбери свою карту'}</h2><p class="note">${v.st.length?`Ход ${v.st.length+1} из 6.`:`Жребий: первым ходит ${v.f?esc(M.op):'твоя сторона'}.`} ${w?'Подожди пару секунд.':'Не успеешь, карта выпадет случайно.'}</p><div class="vtm ${w?'op':''}" data-key="vt${v.st.length}"><i></i><b class="num" id="vtm" data-keep></b></div>`}
 if(M.bo!==3&&!v.side)return v.f===0?`<h2>${vMaps(v,M.c)[0][0]}</h2><p class="note">Соперник сделал последний ход, поэтому сторону выбираешь ты.</p><div class="row">${SIDE.map((s,i)=>`<button class="b ${i?'':'go'}" style="flex:1" data-a="vside" data-v="${id}|${s}">${s}</button>`).join('')}</div>`:`<h2>${vMaps(v,M.c)[0][0]}</h2><p class="note">${esc(M.op)} выбирает сторону.</p>`;return''}
const vPicked=(M,v)=>{const mp=vMaps(v,M.c);return`<section class="card pane"><h2>${mp.length>1?'Карты матча':'Карта матча'}</h2><div class="mps mpk n${mp.length}">${mp.map(([n,w],i)=>`<div class="mp ${w===2?'dec':'pick'}">${mapArt(n,vPool(M.c).find(p=>p[0]===n)[1])}<b>${n}</b><small>${mp.length>1?`Карта ${i+1}, ${w===2?'решающая':'выбор: '+(w?esc(M.op):me())}`:`${me()} начинает: ${(v.f===0?v.side:SIDE[1-SIDE.indexOf(v.side)]).toLowerCase()}`}</small></div>`).join('')}</div>${mp.length>1?`<p class="note" style="margin-top:14px">Сторону на выбранной карте берёт соперник. На решающей её разыгрывают ножами.</p>`:''}</section>`};

/* ---------- ход времени: ответ соперника, таймер, подтверждение счёта ---------- */
const VT={iv:0,k:'',t:0};
function lgAfter(){const r=route(),M=r[0]==='match'&&matchCtx(r[1]);if(!M)return clearInterval(VT.iv),VT.iv=0,VT.k='';const need_=()=>{const m=S.mt[M.c.id]||{},v=S.vt&&S.vt[M.c.id];return m.s===1&&v&&!vDone(v)||(M.lg||M.ld)&&m.s===4};if(need_()){if(!VT.iv)VT.iv=setInterval(lgTick,200);lgTick(1)}else{clearInterval(VT.iv);VT.iv=0;VT.k=''}}
function lgTick(quiet){const r=route(),M=r[0]==='match'&&matchCtx(r[1]);if(!M)return lgAfter();const id=M.c.id,m=S.mt[id]||{},v=S.vt&&S.vt[id],k=id+'|'+m.s+'|'+(v?v.st.length+'|'+(v.side||''):'');if(k!==VT.k){VT.k=k;VT.t=Date.now()}const el=Date.now()-VT.t;
 if((M.lg||M.ld)&&m.s===4){if(!quiet&&el>1800){if(M.ld)ldDone(M,m);else S.lg.r[M.n]=[m.a,m.b];S.mt[id]=Object.assign({},m,{s:6});VT.k='';render();toast(M.op+' подтвердил счёт')}return}
 if(!v||m.s!==1||vDone(v))return;const e=$('#vtm');
 if(vEnd(v)){if(v.f===1&&!quiet&&el>1300){v.side=SIDE[lgH(id)%2];render()}else if(v.f===0&&!quiet&&el>30000){v.side=SIDE[0];render();toast('Время вышло, сторона: защита')}return}
 const w=vWho(v);if(e)e.textContent=w?'':Math.max(0,Math.ceil((3e4-el)/1000));if(quiet)return;
 if(w?el>1200:el>3e4){const l=vLeft(v,M.c);vPut(M,v,l[Math.floor(Math.random()*l.length)][0]);if(!w)toast('Время вышло, карта выпала случайно')}}
function vPut(M,v,n){v.st.push({w:vWho(v),a:vSeq(M.bo)[v.st.length],m:n});render()}

/* ---------- действия ---------- */
const A4={
 lgv(v){U.lv=v;render()}, lgg(v){U.rg=v;render()}, lgra(){U.rAll=!U.rAll;render()}, lgr(v){U.lr=+v;render()},
 lgin(){need(()=>{S.lg={me:me(),r:{}};Object.keys(S.mt).concat(Object.keys(S.vt||{})).forEach(k=>{if(/^l-/.test(k)){delete S.mt[k];S.vt&&delete S.vt[k]}});U.lv='';U.lr=0;U.br=undefined;render();scrollTo(0,0);toast('Ты в лиге, первый соперник найден')})},
 lgout(){ask('Покинуть лигу?','Оставшиеся матчи засчитаем как поражения. Вернуться в этот сезон не получится.','Покинуть','lgout2')}, lgout2(){S.lg=null;closeSheet();U.lv='';render();toast('Ты вышел из лиги')},
 lgru(v){const L=LG.find(l=>l.id===v),t={swiss:['Каждый тур соперник с таким же счётом. Повторных встреч нет.','Три победы дают место в плей-офф, три поражения завершают лигу.','Обычный матч идёт на одной карте. Решающий матч до двух побед.','При равном счёте выше тот, чьи соперники сыграли сильнее.','В плей-офф первый посев играет с восьмым.'],pts:['Каждый тур состоит из трёх карт в одном лобби.','За место на карте: 10, 6, 5, 4, 3, 2, 1 и 1 очко. Дальше восьмого места очков нет.','Каждое устранение даёт 1 очко.','При равных очках выше тот, у кого больше первых мест, затем устранений.'],rr:['Каждая команда играет с каждой один раз.','Победа даёт 3 очка.','При равных очках выше тот, чьи соперники сыграли сильнее.']}[L.k];open_('Правила лиги',`<ol class="rul">${t.concat('На неявку даётся 10 минут, затем засчитываем поражение.','К счёту приложи снимок итогов.').map(x=>`<li>${x}</li>`).join('')}</ol>`)},
 lgm(v){const[id,r,i]=v.split('|'),L=LG.find(l=>l.id===id),x=lgRun(L),m=(r>5?x.po[r-6]:x.rs[r-1])[i];if(m.mi)return location.hash=`#/match/l-${id}-${r}`;const p=POOL[L.f==='1×1'?'duel':'five'],k=lgH(v)%7,n=m.s?m.s[0]+m.s[1]:0,mp=L.g!=='cs2'||!m.s?[]:m.bo===3?[0,1,2].slice(0,n).map(j=>p[(k+j*2)%7]):[p[k]];
  open_(lgRn(+r),`<div class="lms"><div>${lgIcon(L,m.a.n)}<b>${esc(m.a.n)}</b></div><strong class="num">${m.s?m.s.join(':'):L.at}</strong><div>${lgIcon(L,m.b.n)}<b>${esc(m.b.n)}</b></div></div><p class="note" style="text-align:center">${m.s?'Матч завершён':'Матч сегодня, '+L.at+' МСК'}${m.bo===3?', до двух побед':''}</p>${mp.length?`<div class="mps mpk n${mp.length}" style="margin-top:16px">${mp.map(a=>`<div class="mp">${mapArt(a[0],a[1])}<b>${a[0]}</b></div>`).join('')}</div>`:''}`)},
 vgo(v){S.vt=S.vt||{};S.vt[v]={bo:matchCtx(v).bo,f:Math.random()<.5?0:1,st:[],side:''};render()},
 vact(v){const i=v.lastIndexOf('|'),M=matchCtx(v.slice(0,i)),x=S.vt[v.slice(0,i)];if(!M||!x||vEnd(x)||vWho(x)!==0||x.st.some(s=>s.m===v.slice(i+1)))return;vPut(M,x,v.slice(i+1))},
 vside(v){const[i,s]=v.split('|');S.vt[i].side=s;render()}
};
/* счёт матча лиги: ничьих нет, победитель берёт 13 раундов (16 после овертайма) или 2 карты */
function lgScore(f,v){const M=matchCtx(v),a=+f.a.value.replace(/\D/g,''),b=+f.b.value.replace(/\D/g,''),hi=Math.max(a,b),lo=Math.min(a,b),e=$('.err',f);if(M.ld&&M.c.g!=='cs2'){const d=M.c.g==='dota';if(d?hi!==2||lo>1:hi!==20||lo>19){e.textContent=d?'Матч идёт до двух побед: 2:0 или 2:1':'Матч идёт до 20 устранений, у победителя должно быть 20';return false}return true}if(M.bo===3?hi!==2||lo>1:!(hi===13&&lo<12||hi===16&&lo>11&&lo<15)){e.textContent=M.bo===3?'Матч идёт до двух побед: 2:0 или 2:1':'Победа 13 раундов, при 12:12 овертайм до 16';return false}return true}

/* сценарии для показа */
SCN.push({n:'Выбор карт перед матчем',r:'solo',cups:true,rec:true,go:'#/match/l-duel-1',lg:{me:'Vektor',r:{}},mt:{'l-duel-1':{s:1}}},{n:'Лига, третий тур',r:'solo',cups:true,rec:true,go:'#/league/duel',lg:{me:'Vektor',r:{1:[13,9],2:[8,13]}}},{n:'Лига, плей-офф',r:'captain',cups:true,rec:true,go:'#/league/duel',lg:{me:'Vektor',r:{1:[13,7],2:[13,10],3:[2,1]}}});
