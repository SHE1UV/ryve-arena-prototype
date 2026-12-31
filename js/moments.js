/* RYVE ARENA: стартовые матчи, клипы лучших моментов, конструктор виджета и подписка на игрока.
   Кадры клипов тестовые: сцена собирается из данных матча. Есть настоящая запись, значит укажи её адрес в поле src, и вместо сцены пойдёт видео. */
'use strict';
/* ---------- стартовые матчи ----------
   Первые десять матчей в каждой игре рейтинг скрыт. S.pm: сколько сыграно, null у игры значит «рейтинг уже есть» */
const PM=10;
const pmMe=()=>S.pm=S.pm||{dota:4};
function pmN(n,g){if(n===me()&&!guest()){const p=pmMe()[g];return p==null?null:p+pReal(g).length}
 return PLAYERS.some(p=>p.n===n&&p.g===g&&p.lv==='Новички')?6:null}
const pmOn=(n,g)=>{const c=pmN(n,g);return c!=null&&c<PM};
const pmRing=c=>`<span class="psr" style="--p:${c*10}%"><b class="num">${c}</b></span>`;
function pmPane(n,g,mi,h,k){const c=h.length,l=[...h].reverse();
 return`<section class="card pane pmp0"><div class="pfr"><div><h2>Стартовые матчи</h2><strong class="num">${c}<i> из ${PM}</i></strong></div><p>${mi?`${szOf(n,g)?'Новый сезон. ':''}Рейтинг скрыт до десятого матча, осталось ${PM-c}. Очки сейчас весят вдвое.${szOf(n,g)?' В прошлом сезоне был уровень '+lvOf(szOf(n,g).mx).n+'.':''}`:'Рейтинг откроется после десятого матча.'}</p></div>
 <ol class="pmd" aria-label="Сыграно ${c} из ${PM}">${Array.from({length:PM},(_,i)=>{const x=l[i];return x?`<li class="${x.ok?'w':'l'}"><b class="num">${x.p?'#'+x.p:x.w?'В':'П'}</b></li>`:`<li class="${i===c?'n':''} ${i===PM-1?'e':''}">${i===PM-1?ic('crown'):`<b class="num">${i+1}</b>`}</li>`}).join('')}</ol>
 ${k.length?`<dl class="pkp">${k.map(x=>`<div><dt>${x[0]}</dt><dd class="num">${kv(x)}</dd></div>`).join('')}</dl>`:''}
 ${mi?`<div class="pmb"><button class="b go" data-a="pmgo" data-v="${g}">${ic('swords')}Найти соперника</button><button class="lnk" data-a="pmx" data-v="${g}">Сыграть матч (пример)</button></div>`:''}</section>`}
const pmLine=g=>pmOn(me(),g)?`<a class="pml" href="#/profile/${g}"><span>Стартовые матчи</span><b class="num">${pmN(me(),g)} из ${PM}</b><i class="bar"><i style="width:${pmN(me(),g)*10}%"></i></i></a>`:'';
/* десятый матч сыгран: показываем рейтинг один раз */
function pmShow(g){const r=pRate(me(),g),h=pHist(me(),g).slice(0,PM),w=h.filter(x=>x.ok).length,q=Math.max(4,Math.min(97,Math.round((r-1000)/9)));
 open_('Рейтинг открыт',`<div class="pmr"><span class="pmr-m"><svg viewBox="0 0 64 70" aria-hidden="true"><path d="M32 2l27 15.500v31L32 68 5 48.500v-31z"/></svg><b class="num" id="pmr" data-n="${r}">${nf(r)}</b><small>${gname(g)}</small></span><p>${rkB(lvOf(r).n)}Твой уровень ${lvOf(r).n}, сильнее ${q}% игроков</p><dl class="pkp"><div><dt>${g==='pubg'?'Мест в тройке':'Побед'}</dt><dd class="num">${w} из ${PM}</dd></div><div><dt>Соперники</dt><dd>${q>66?'Опытные':q>33?'Средний уровень':'Новички'}</dd></div></dl><button class="b go w" data-a="pmok" data-v="${g}">Отлично</button></div>`);
 const e=$('#pmr');if(!e||calm.matches||document.hidden)return;const t0=performance.now(),D=1100,f=t=>{const k=Math.min(1,(t-t0)/D);e.textContent=nf(Math.round(r*(1-Math.pow(1-k,3))));if(k<1&&e.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ---------- клипы ---------- */
const CT={pubg:[['Минус отряд',4],['Один против троих',3],['Последняя зона',3],['Выстрел через долину',1],['Отбил штурм дома',3]],cs2:[['Эйс за раунд',5],['Клатч один против троих',3],['Четверо подряд',4],['Тройка с AWP',3],['Дефьюз на последней секунде',1]],dota:[['Рампага',5],['Четверо в драке',4],['Кража Рошана',1],['Удержал трон',3],['Тройное убийство',3]],duel:[['Раунд за восемь секунд',1],['Перестрелял на развороте',1],['Выстрел с разворота',1],['Угадал угол',1]]};
const CW={pubg:['M416','AWM','Groza','Граната','Kar98k'],cs2:['AK-47','AWP','Deagle','M4A1-S'],dota:['Ульт','Удар','Dagon','Комбо']};
const CI={pubg:['cups/squad.webp','hero/pubg.webp','cups/studio.webp','cups/duo.webp','cups/arctic.webp','cups/winter.webp'],cs2:['cups/cs-map.webp','cups/cs-pyat.webp','cups/cs-gaz.webp','cups/cs-dvoe.webp','cups/cs-zavod.webp'],dota:['cups/dota-drow.webp','cups/dota-axe.webp','cups/dota-heroes.webp','cups/dota-jug.webp','cups/dota-legion.webp']};
const cid=(...a)=>a.map(x=>encodeURIComponent(x)).join('~');
function clMk(id,n,g,o={}){const r=s=>lgR(id+s),H=s=>lgH(id+s),[t,k]=o.t||CT[g][H('t')%CT[g].length],vs=o.vs||LDN.filter(x=>x!==n),p=CI[g],a=o.a??H('i'),ev=[];let s=1.6;
 for(let i=0;i<k;i++){ev.push([s,vs[(H('v')+i*7)%vs.length],CW[g][(H('w')+(i>1?1:0))%CW[g].length]]);s+=1.15+r('d'+i)*1.1}
 const w=H('l');return Object.assign({id,n,g,t,k,ev,len:Math.round((s+2.4)*10)/10,im:Array.from({length:k+1},(_,i)=>p[(a+i)%p.length]),map:PMAP[g][H('m')%PMAP[g].length],cup:PCUP[g][H('c')%PCUP[g].length],off:-(w%9),l:k>2?60+w%840:30+w%430,v:900+(w>>>7)%14000},o,{t})}
function clGet(id){const mine=(U.clv||[]).find(c=>c.id===id);if(mine)return mine;let a;try{a=String(id).split('~').map(decodeURIComponent)}catch(e){return null}
 if(a[0]==='lv'){const x=LV.find(x=>x.id===a[1]),cy=+a[2],i=+a[3];if(!x||!(cy>=0)||!(i>=0))return null;const now_=lvAt(x),s=lvSim(x,cy,x.T-1),dy=-Math.max(0,Math.floor((now_.c-cy*x.T-i)*LVD/864e5));
  if(x.g==='pubg'){const d=s.l.find(q=>q.p===8-i);if(!d||i>6)return null;const al=s.l.filter(q=>!q.p||q.p<8-i),w=al[lgH(id)%al.length];return clMk(id,w.n,x.g,{t:['Минус отряд',4],vs:[d.n],tm:1,cup:x.n,map:'Miramar',off:dy,l:20+lgH(id)%90,v:300+lgH(id+'v')%700})}
  if(s.r[i]==null)return null;const w=s.r[i];return clMk(id,w?x.a:x.b,x.g,{a:i,t:(x.g==='cs2'?CT.duel:CT.dota)[(i*3+cy)%(x.g==='cs2'?4:5)],vs:[w?x.b:x.a],tm:x.tm,cup:x.n,map:x.g==='cs2'?'Ancient':'Captains Mode',at:x.g==='cs2'?'раунд '+(i+1):6+i+'-я минута',off:dy,l:20+lgH(id)%90,v:300+lgH(id+'v')%700})}
 const[n,g,k]=a;return GAMES[g]&&pKnown(n)&&/^[0-3]$/.test(k||'')?clMk(id,n,g,{a:lgH(n+g+'im')%60+ +k}):null}
const clOf=(n,g,m=3)=>[...(n===me()?(U.clv||[]).filter(c=>c.g===g):[]),...Array.from({length:m},(_,k)=>clGet(cid(n,g,k)))];
const clAll=()=>Object.keys(GAMES).flatMap(g=>LDN.filter((n,i)=>lgH(g+n+'cl')%4===0).flatMap(n=>[clGet(cid(n,g,0))]).concat(guest()?[]:clOf(me(),g,1)));
const clL=c=>c.l+(!guest()&&S.clk&&S.clk[c.id]?1:0);
const clBest=()=>clAll().filter(c=>c.off>-7&&c.k>2&&c.n!==me()).sort((a,b)=>b.l-a.l)[0];
const fwOn=n=>!guest()&&S.fw&&S.fw[n];
const clT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const clBy=(c,a)=>c.tm||!a?esc(c.n):pn(c.n,c.g);
const clCard=(c,w)=>`<article class="clc" data-key="c-${esc(c.id)}"><div class="clc-i">${c.src?c.ps?`<img src="${c.ps}" alt="">`:'':pic(c.im[c.k>1?1:0])}<span class="clc-p">${ic('play')}</span><small class="num">${clT(c.len)}</small></div><div class="clc-b"><h3>${esc(c.t)}</h3><p>${clBy(c)}${w?'':', '+(c.at||GAMES[c.g].s)}</p><span class="num ${S.clk&&S.clk[c.id]&&!guest()?'on':''}">${ic('heart')}${nf(clL(c))}</span></div><a class="open" href="#/clips/${esc(c.id)}" aria-label="Смотреть клип: ${esc(c.t)}, ${esc(c.n)}"></a></article>`;
const clStrip=()=>!secOn('clips')?'':`<div class="sec"><h2>Лучшие моменты</h2><a class="lnk" href="#/clips">Все клипы${ic('r')}</a></div><div class="clrw">${clAll().filter(c=>c.off>-7&&!c.src).sort((a,b)=>b.l-a.l).slice(0,4).map(c=>clCard(c)).join('')}</div>`;
const clPane=(n,g,mi)=>!secOn('clips')?'':`<section class="card pane"><div class="phd"><h2>Клипы</h2>${mi?`<button class="lnk" data-a="clup">${ic('plus')}Добавить</button>`:''}</div><div class="clrw three">${clOf(n,g).slice(0,3).map(c=>clCard(c,1)).join('')}</div></section>`;
/* моменты идущего матча: появляются сразу после события */
function lvMm(x,s){const o=[];if(x.g==='pubg')s.l.filter(q=>q.p).forEach(q=>{const i=8-q.p;if(i<7&&lgR(x.id+s.cy+i+'mo')<.6)o.push([i,cid('lv',x.id,s.cy,i)])});else s.r.forEach((w,i)=>{if(lgR(x.id+s.cy+i+'mo')<.26)o.push([i,cid('lv',x.id,s.cy,i)])});return o.sort((a,b)=>b[0]-a[0]).map(a=>clGet(a[1])).filter(Boolean)}
const lvMom=(x,s)=>{const l=lvMm(x,s).slice(0,3);return l.length?`<div class="clrw three">${l.map(c=>clCard(c)).join('')}</div>`:'<p class="note">Лучшие эпизоды появятся здесь по ходу матча.</p>'};

/* проигрыватель: один на странице */
const clPl=(c,big)=>`<div class="clp ${big?'big':''}" data-key="cp-${esc(c.id)}" data-keep data-cl="${esc(c.id)}"><div class="clp-in">
 <div class="clp-v">${c.src?`<video src="${c.src}" playsinline preload="metadata"></video>`:[...new Set(c.im)].map(s=>pic(s)).join('')}</div>${c.src?'':`<div class="clp-k" aria-hidden="true"></div><div class="clp-n" aria-hidden="true"></div><div class="clp-e" aria-hidden="true"><small>${esc(c.cup)}, ${esc(c.map)}</small><b>${esc(c.t)}</b><span>${esc(c.n)}</span></div><i class="clp-f"></i>`}
 <button class="clp-t" data-a="clpl" aria-label="Смотреть"><span>${ic('play')}</span></button>
 <div class="clp-c"><button class="ib" data-a="clpl" aria-label="Пауза">${ic('pause')}</button><div class="clp-b" role="slider" tabindex="0" aria-label="Перемотка" aria-valuemin="0" aria-valuemax="${Math.round(c.len)}" aria-valuenow="0"><u><i></i>${c.ev.map(e=>`<s style="left:${e[0]/c.len*100}%"></s>`).join('')}</u></div><span class="num"><b>0:00</b> / ${clT(c.len)}</span><button class="ib" data-a="clfs" aria-label="На весь экран">${ic('full')}</button></div></div></div>`;
const CL={id:'',t:0,on:0,k:-1,el:null,last:0};
const clVid=()=>CL.el&&$('video',CL.el);
function clSet(on){CL.on=on;const e=CL.el;if(!e)return;const v=clVid();if(v)on?v.play().catch(()=>clSet(0)):v.pause();const i=$('.clp-in',e);i.classList.toggle('on',!!on);const b=$('.clp-c .ib',e);b.innerHTML=ic(on?'pause':'play');b.setAttribute('aria-label',on?'Пауза':'Смотреть');if(on){CL.last=performance.now();requestAnimationFrame(clTick)}}
function clTick(t){if(!CL.on||!CL.el||!CL.el.isConnected){CL.on=0;return}const c=CL.c,v=clVid();if(v)CL.t=v.currentTime;else CL.t+=Math.min(.1,(t-CL.last)/1000);CL.last=t;if(CL.t>=c.len||v&&v.ended){CL.t=c.len;clDraw();CL.el.classList.contains('big')||v?clSet(0):(CL.t=0,CL.k=-1);if(!CL.on){$('.clp-in',CL.el).classList.add('end');return}}clDraw();requestAnimationFrame(clTick)}
function clDraw(){const e=CL.el,c=CL.c,t=CL.t;if(!e)return;const p=Math.min(1,t/c.len);$('.clp-b i',e).style.width=p*100+'%';$('.clp-b',e).setAttribute('aria-valuenow',Math.round(t));$('.clp-c .num b',e).textContent=clT(t);if(c.src)return;
 const k=c.ev.filter(x=>x[0]<=t).length,last=c.ev[c.k-1][0],end=t>last+.9,sh=Math.min(c.k,c.ev.filter(x=>x[0]+.34<=t).length),from=sh?c.ev[sh-1][0]+.34:0,to=sh<c.k?c.ev[sh][0]+.34:c.len,q=(t-from)/(to-from),R=s=>lgR(c.id+sh+s),im=c.im[sh],
  near=k?Math.max(0,1-(t-c.ev[k-1][0])/.32):0,z=1.06+R('z')*.16+q*(sh===c.k-1?.2:.1)+near*.05,x=(R('x')-.5)*5+(R('q')-.5)*5*q+Math.sin(t*90)*near*.7,y=(R('y')-.5)*3+Math.cos(t*77)*near*.7;
 $$('.clp-v img',e).forEach(i=>{const on=i.getAttribute('src').endsWith(im);i.style.opacity=on?1:0;if(on)i.style.transform=`translate(${x.toFixed(2)}%,${y.toFixed(2)}%) scale(${z.toFixed(3)})`});
 $('.clp-f',e).style.opacity=(near*near*.5).toFixed(3);$('.clp-in',e).classList.toggle('fin',end);
 if(k!==CL.k){CL.k=k;$('.clp-k',e).innerHTML=c.ev.slice(0,k).map((x,i)=>`<p class="${i===k-1?'new':''}"><b>${esc(c.n)}</b><i>${x[2]}</i><span>${esc(x[1])}</span></p>`).slice(-4).join('');$('.clp-n',e).innerHTML=c.k>1&&k?`<b class="num">${k}</b>${k>1?`<small>${k===c.k&&k>3?'Все':'подряд'}</small>`:''}`:''}}
function clSeek(t){CL.t=Math.max(0,Math.min(CL.c.len-.05,t));CL.k=-1;const v=clVid();if(v)v.currentTime=CL.t;$('.clp-in',CL.el).classList.remove('end');clDraw()}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.clp-b');if(!b||!CL.el)return;const go=x=>{const r=$('u',b).getBoundingClientRect();clSeek((x-r.left)/r.width*CL.c.len)};go(e.clientX);const m=e=>go(e.clientX),u=()=>{removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u)};addEventListener('pointermove',m);addEventListener('pointerup',u);addEventListener('pointercancel',u)});
document.addEventListener('keydown',e=>{if(!CL.el||!CL.el.isConnected||sheet.open||route()[0]!=='clips'||e.target.closest('input,textarea,select'))return;const sl=e.target.closest('.clp-b'),ctl=e.target.closest('button,a');if(e.key===' '&&!ctl){e.preventDefault();A.clpl()}else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&(sl||!ctl)){e.preventDefault();clSeek(CL.t+(e.key==='ArrowRight'?2:-2))}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&CL.on)clSet(0)});

/* страница клипов и просмотр */
const CS=[['top','Лучшие'],['new','Новые'],['fw','Подписки'],['my','Мои']];
function clipsPage(r){if(r[1])return clipPage(r[1]);const f=U.clf||'top',g=U.clg||'all',b=clBest(),ok=c=>g==='all'||c.g===g;
 let l=f==='my'?guest()?[]:Object.keys(GAMES).flatMap(k=>clOf(me(),k,2)):f==='fw'?guest()?[]:Object.keys(S.fw||{}).filter(n=>S.fw[n]&&pKnown(n)).flatMap(n=>Object.keys(GAMES).flatMap(k=>k===(pInfo(n).g||k)?[0,1].map(i=>clGet(cid(n,k,i))):[])):[...(U.clv||[]),...clAll()];
 const wk=f==='top'&&g==='all';l=[...new Map(l.filter(c=>ok(c)&&!(wk&&c.id===b.id)).map(c=>[c.id,c])).values()].sort((x,y)=>f==='new'||f==='my'?y.off-x.off||y.l-x.l:y.l-x.l);
 return lgHead(4)+(wk?`<section class="clw card" data-key="clw">${clPl(b)}<div><small>${ic('crown')}Клип недели</small><h2>${esc(b.t)}</h2><p>${clBy(b,1)}, ${b.cup}, ${b.map}</p><div class="row">${clLike(b)}<a class="b" href="#/clips/${b.id}">Открыть</a></div></div></section>`:'')
 +`<div class="clt"><div class="seg" role="group" aria-label="Какие клипы">${CS.map(([k,n])=>`<button data-a="clf" data-v="${k}" aria-pressed="${f===k}">${n}</button>`).join('')}</div><div class="chips" role="group" aria-label="Игра">${[['all',{n:'Все игры'}],...Object.entries(GAMES)].map(([k,x])=>`<button class="chip" data-a="clg" data-v="${k}" aria-pressed="${k===g}">${x.ic?ic(x.ic):''}${x.n}</button>`).join('')}</div><button class="b" data-a="clup">${ic('plus')}Добавить клип</button></div>`
 +(l.length?`<div class="clg">${l.slice(0,U.clA?99:12).map(c=>clCard(c)).join('')}</div>${l.length>12&&!U.clA?`<button class="b w" style="margin-top:16px" data-a="cla">Показать все, ${l.length}</button>`:''}`:f==='fw'?empty('brand/guest-matches.webp','Пока пусто','Подпишись на игрока, и его клипы появятся здесь','<a class="b go" href="#/ladder">Найти игроков</a>'):empty('brand/guest-matches.webp',guest()?'Войди, чтобы увидеть свои клипы':'Клипов пока нет','Моменты из твоих матчей соберутся сами',guest()?'<button class="b go" data-a="login">Войти</button>':'<button class="b go" data-a="clup">Добавить клип</button>'))}
const clLike=c=>{const on=!guest()&&S.clk&&S.clk[c.id];return`<button class="b clk ${on?'on':''}" data-a="clk" data-v="${esc(c.id)}" aria-pressed="${!!on}" aria-label="Нравится, ${clL(c)}">${ic('heart')}<span class="num">${nf(clL(c))}</span></button>`};
function clipPage(id){const c=clGet(id);if(!c)return`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Клип не найден','Возможно, автор его удалил','<a class="b go" href="#/clips">Все клипы</a>')}</div>`;
 const m=/^lv~/.test(id)&&LV.find(x=>x.id===id.split('~')[1]),nx=[...new Map([...(m?lvMm(m,lvNow(m)):c.src?[]:clOf(c.n,c.g)),...clAll().filter(x=>x.g===c.g)].map(x=>[x.id,x])).values()].filter(x=>x.id!==id).slice(0,6);
 return`<div class="two clz"><div>${clPl(c,1)}<div class="clh"><button class="ib box" data-a="clb" aria-label="Назад">${ic('l')}</button><div><h1>${esc(c.t)}</h1><p>${clBy(c,1)}, ${c.src?gname(c.g):`${c.cup}, ${c.at?c.at:c.map}`}, ${c.off?dm(c.off):'сегодня'}</p></div><div class="row">${clLike(c)}${c.tm||c.n===me()?'':`<button class="b ${fwOn(c.n)?'on':''}" data-a="fw" data-v="${esc(c.n)}" aria-pressed="${!!fwOn(c.n)}">${ic(fwOn(c.n)?'ok':'bell')}${fwOn(c.n)?'Следишь':'Следить'}</button>`}${m?`<a class="b" href="#/live/${m.id}">${ic('eye')}К эфиру</a>`:''}${c.src?`<button class="ib box" data-a="cldel" data-v="${esc(id)}" aria-label="Удалить клип">${ic('trash')}</button>`:`<button class="ib box" data-a="share" data-v="#/clips/${esc(id)}" aria-label="Скопировать ссылку на клип">${ic('copy')}</button>`}</div></div><p class="note clz-n">${c.src?'Клип виден только в этом окне и до перезагрузки: прототип никуда его не отправляет.':'Сцена собрана для примера из данных матча. Когда появится запись, здесь будет настоящее видео.'}</p></div>
 <aside><section class="card pane"><h2>Дальше</h2><div class="cln">${nx.map(x=>clCard(x)).join('')}</div></section></aside></div>`}

/* ---------- конструктор виджета ---------- */
const WGV={score:['Счёт',420,236],line:['Строка',720,84],full:['Сетка',760,430]};
const wgV=(x,v)=>v==='full'&&x.g==='pubg'?['Таблица',420,470]:WGV[v];
const wgUrl=(x,v,t)=>location.href.split('#')[0].replace(/[^/]*$/,'')+`widget.html?m=${x.id}&v=${v}&t=${t}`;
const wgCode=(x,v,t)=>{const s=wgV(x,v);return`<iframe src="${wgUrl(x,v,t)}" width="${s[1]}" height="${s[2]}" style="border:0;max-width:100%" title="RYVE ARENA: ${x.n}" loading="lazy"></iframe>`};
function widgetPage(r){const x=LV.find(l=>l.id===r[1])||LV[0],v=WGV[U.wv]?U.wv:'score',o=U.wo==='obs',t=o?'clear':U.wt==='light'?'light':'dark',s=wgV(x,v),b=(a,k,n,on)=>`<button data-a="${a}" data-v="${k}" aria-pressed="${on}">${n}</button>`;
 return`<div class="ph"><a class="ib box" href="#/live/${x.id}" aria-label="К эфиру">${ic('l')}</a><div><h1>Виджет</h1><p class="note">Живой счёт и сетка на твоём сайте или стриме</p></div></div>
 <div class="two wgz"><div><section class="wgp ${o?'obs':t}" data-key="wgp">${o?pic(x.img):''}<div style="width:${s[1]}px;height:${s[2]}px"><iframe src="widget.html?m=${x.id}&v=${v}&t=${t}" title="Как выглядит виджет" tabindex="-1"></iframe></div></section>
 <section class="card pane"><h2>${o?'Ссылка для OBS':'Код для сайта'}</h2><code class="wgc">${esc(o?wgUrl(x,v,t):wgCode(x,v,t))}</code><button class="b go" data-a="wgc" data-v="${x.id}">${ic('copy')}Скопировать</button>
 <ol class="lhow wgh">${(o?[['Добавь источник «Браузер»','В OBS нажми плюс под списком источников.'],['Вставь ссылку',`Ширина ${s[1]}, высота ${s[2]}. Фон уже прозрачный.`],['Поставь на сцену','Счёт обновляется сам, даже когда меняется матч.']]:[['Скопируй код','Он подходит любому сайту и конструктору страниц.'],['Вставь его в страницу','Обычно это блок «HTML» или «Свой код».'],['Готово','Счёт обновляется сам, по нажатию откроется эфир на RYVE ARENA.']]).map((a,i)=>`<li><b>${i+1}</b><div>${a[0]}<small>${a[1]}</small></div></li>`).join('')}</ol></section></div>
 <aside class="card pane"><h2>Настройка</h2><div class="wgf"><span>Куда</span><div class="seg">${b('wgo','site','Сайт',!o)+b('wgo','obs','Стрим',o)}</div></div>
 <div class="wgf"><span>Матч</span><div class="wgm">${LV.map(l=>`<button data-a="wgm" data-v="${l.id}" aria-pressed="${l===x}">${ic(gmO(l.g).ic)}<span>${l.n}<small>${l.st}</small></span>${ic('ok')}</button>`).join('')}</div></div>
 <div class="wgf"><span>Вид</span><div class="seg">${Object.keys(WGV).map(k=>b('wgv',k,wgV(x,k)[0],k===v)).join('')}</div></div>
 ${o?'':`<div class="wgf"><span>Фон</span><div class="seg">${b('wgt','dark','Тёмный',t==='dark')+b('wgt','light','Светлый',t==='light')}</div></div>`}</aside></div>`}

/* ---------- действия ---------- */
function momAfter(){const lt=$('.lgt h1');if(lt){const b=lt.parentNode;if(b.scrollWidth>b.clientWidth&&!b._s){b._s=1;b.scrollLeft=lt.offsetLeft-b.offsetLeft-(b.clientWidth-lt.offsetWidth)/2}}const e=$('.clp');if(!e){CL.on=0;CL.el=null}else if(e!==CL.el||CL.id!==e.dataset.cl){CL.el=e;CL.id=e.dataset.cl;CL.c=clGet(CL.id);CL.t=0;CL.k=-1;if(calm.matches&&!CL.c.src)CL.t=CL.c.ev[CL.c.k-1][0]+.2;clDraw();CL.c.src?clSet(0):clSet(!calm.matches&&!document.hidden)}
 if(!guest()&&!sheet.open&&!$('.tv'))for(const g in pmMe())if(gmOn(g)&&pmN(me(),g)>=PM&&!(S.pmd&&S.pmd[g])){S.pmd=S.pmd||{};S.pmd[g]=1;setTimeout(()=>pmShow(g),350);break}}
/* новый сезон: мягкий сброс, дальше десять скрытых матчей. На сервере запускать по календарю */
function szNew(g){const n=me(),r=pRate(n,g),mx=rtMax(n,g),tot=pHist(n,g).length,fr=(S.sz&&S.sz[g]?S.sz[g].fr:0)+pReal(g).length;S.sz=S.sz||{};S.sz[g]={b:szSoft(r,tot),fr,mx};pmMe()[g]=0;if(S.pmd)delete S.pmd[g]}
Object.assign(A4,{
 pmgo(v){S.game=v;A.qm()}, pmok(v){closeSheet();if(route()[0]==='profile'){U.pg=v;render()}},
 pmx(v){const p=pmMe();if(p[v]==null||pmN(me(),v)>=PM)return;p[v]++;render();if(pmOn(me(),v))toast(`Матч сыгран, осталось ${PM-pmN(me(),v)}`,{ic:'swords'})},
 fw(v){need(()=>{S.fw=S.fw||{};S.fw[v]?delete S.fw[v]:S.fw[v]=1;render();toast(S.fw[v]?`Сообщим о матчах${secOn('clips')?' и клипах':''} ${v}`:'Больше не следишь за '+v,{ic:'bell'})})},
 clf(v){U.clf=v;U.clA=0;render()}, clg(v){U.clg=v;U.clA=0;render()}, cla(){U.clA=1;render()},
 clk(v){need(()=>{S.clk=S.clk||{};S.clk[v]?delete S.clk[v]:S.clk[v]=1;render()})},
 clb(){location.hash=U.clB||'#/clips'},
 clpl(){if(!CL.el)return;if(!CL.on&&CL.t>=CL.c.len-.06)clSeek(0);$('.clp-in',CL.el).classList.remove('end');clSet(!CL.on)},
 clfs(){const e=CL.el;if(!e)return;document.fullscreenElement?document.exitFullscreen().catch(()=>{}):e.requestFullscreen?e.requestFullscreen().catch(()=>{}):0},
 clup(){need(()=>{U.clf_=null;open_('Новый клип',`<form data-f="clip"><label class="f">Видео до минуты<input class="inp clfi" type="file" name="v" accept="video/*" required></label><label class="f">Название<input class="inp" name="t" maxlength="40" required placeholder="Например: клатч на Mirage"></label><div class="f">Игра<div class="seg clgs">${Object.entries(GAMES).map(([k,x],i)=>`<label><input type="radio" name="g" value="${k}"${i?'':' checked'}><span>${x.s}</span></label>`).join('')}</div></div><p class="err" role="alert"></p><button class="b go w">Добавить</button><p class="note" style="margin-top:12px">Видео останется на твоём устройстве: прототип ничего не отправляет.</p></form>`)})},
 cldel(v){const i=(U.clv||[]).findIndex(c=>c.id===v);if(i<0)return;URL.revokeObjectURL(U.clv[i].src);U.clv.splice(i,1);location.hash='#/clips';toast('Клип удалён',{ic:'trash'})},
 wgo(v){U.wo=v;render()}, wgv(v){U.wv=v;render()}, wgt(v){U.wt=v;render()}, wgm(v){location.replace('#/widget/'+v)},
 wgc(v){const x=LV.find(l=>l.id===v)||LV[0],k=WGV[U.wv]?U.wv:'score';A.copy(U.wo==='obs'?wgUrl(x,k,'clear'):wgCode(x,k,U.wt==='light'?'light':'dark'))}
});
/* свой клип: проверяем длину и кадр, показываем только на этом устройстве */
const FM={async clip(f){const e=f.querySelector('.err'),x=f.v.files[0],t=f.t.value.trim(),bad=Guard.text(t);e.textContent='';if(bad)return e.textContent=bad;if(!x||!x.type.startsWith('video/'))return e.textContent='Нужен файл с видео';if(x.size>2e8)return e.textContent='Файл больше 200 МБ';
 const u=URL.createObjectURL(x),v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=u;const no=s=>{URL.revokeObjectURL(u);e.textContent=s};
 const ev=n=>new Promise((r,j)=>{v.addEventListener(n,r,{once:true});v.addEventListener('error',j,{once:true});setTimeout(j,8000)});
 try{await ev('loadeddata');if(v.duration===Infinity){/* запись экрана без длины в заголовке */v.currentTime=1e7;await ev('seeked')}if(!(v.duration<=61))return no('Клип длиннее минуты, обрежь его и попробуй снова');v.currentTime=v.duration/2;await ev('seeked')}catch(_){return no('Не получилось открыть видео. Подойдёт MP4')}
 const c=document.createElement('canvas');c.width=640;c.height=Math.max(1,Math.round(640*v.videoHeight/v.videoWidth))||360;c.getContext('2d').drawImage(v,0,0,c.width,c.height);if(!Guard.img(c,'клип')){URL.revokeObjectURL(u);closeSheet();return toast('Клип отправили модератору. Покажем его после проверки',{ic:'shield'})}
 U.clv=U.clv||[];const id='my~'+(U.clv.length+1)+'~'+Date.now();U.clv.unshift({id,src:u,ps:c.toDataURL('image/jpeg',.8),n:me(),g:f.g.value,t,k:0,ev:[],im:[],len:v.duration,off:0,l:0,v:1,cup:'',map:''});closeSheet();location.hash='#/clips/'+id;toast('Клип добавлен',{ic:'ok'})}};
/* сценарии */
SCN.push({n:'Стартовые матчи, 4 из 10',r:'solo',cups:true,rec:true,go:'#/profile/dota',set(){S.pm={dota:4}}},{n:'Рейтинг открывается',r:'solo',cups:true,rec:true,go:'#/profile/dota',set(){S.pm={dota:10}}},{n:'Клипы лучших моментов',r:'solo',cups:true,rec:true,go:'#/clips'},{n:'Виджет для сайта и стрима',r:'solo',cups:true,rec:true,go:'#/widget/duel'},{n:'Своё число UC, ящик',r:'solo',cups:true,rec:true,go:'#/shop/pubg/uc-id',set(){S.cart={'pubg/uc-id/i1800':1,'pubg/uc-id/i660':1};U.own=1}},{n:'Большой номинал UC',r:'solo',cups:true,rec:true,go:'#/shop/pubg/uc-id',set(){U.flt['pubg/uc-id0']=3;U.sel['pubg/uc-id0']='i40500'}});
SG.unshift(['Виджет, профиль, магазин',SCN.map((x,k)=>k+1).filter(k=>k>48).sort((a,b)=>(b>54)-(a>54)||a-b)]);
