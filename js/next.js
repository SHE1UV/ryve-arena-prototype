/* RYVE ARENA v81: итоги картинкой, путь новичка, напоминание о матче, клановые войны.
   Состояние: S.nb путь новичка, S.mr показанные напоминания, S.mrd пример для показа, S.clan клан игрока, S.cw вклад в войну.
   Счёт войны и соперник в прототипе разыграны, вклад игрока считается по его настоящим матчам на сайте. */
'use strict';

/* ---------- время матча ---------- */
const cupAt=c=>{const d=dayAt(c.off),[h,m]=c.at.split(':').map(Number);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),h-3,m)};
const cdT=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),d=s/86400|0,h=(s%86400)/3600|0,m=(s%3600)/60|0,z=n=>String(n).padStart(2,'0');return d?pl(d,'день','дня','дней')+(h?' '+h+' ч':''):h?h+' ч '+z(m)+' мин':z(m)+':'+z(s%60)};
const cdUI=t=>`<b class="num" data-cd="${t}">${cdT(t-Date.now())}</b>`;
const cdRow=c=>{const t=cupSt(c);return c.off<0||t<Date.now()?'':`<p class="cdr">${ic('clock')}<span>До старта</span>${cdUI(t)}</p>`};

/* ---------- 1. итоги картинкой ---------- */
const RCF={sq:['Квадрат',1080,1080],st:['Сторис',1080,1920],wd:['Широкая',1280,720]};
let RC=null;
/* места в призовом фонде: одинаково на странице турнира, в результате и на картинке */
const przSplit=c=>{const p=money(c.prize),u=c.prize.replace(/[\d\s\u00a0]/g,''),q=p>=3000?100:50,a=Math.round(p*.5/q)*q,b=Math.round(p*.3/q)*q;return[a,b,p-a-b].map(x=>nf(x)+' '+u)};
const podOf=c=>[c.win,...['Kite','Moss','Lumen','Drax'].filter(x=>!c.win.includes(x))].slice(0,5).map((n,i)=>[n,[38,33,29,24,21][i]]);
/* что рисуем: result моё место, cup итоги турнира, duel счёт матча, war клановая война */
function rcData(v){const[k,id,x]=v.split('|');
 if(k==='card')return pcData(x,id);
 if(k==='month'){const m=moData();if(!m)return null;return{img:MOI[m.g][0],g:m.ti,big:pl(m.n,'матч','матча','матчей'),t:'Напарник месяца: '+m.mate,who:me(),row:[['Лучший матч',moBest(m.best)],m.hd?['Устранений',nf(m.k)]:['Рейтинг',(m.dr>=0?'+':'−')+Math.abs(m.dr)],['Дней в игре',m.days+'']],say:`${m.ti}: ${pl(m.n,'матч','матча','матчей')} на RYVE ARENA`,to:'#/profile'}}
 if(k==='me'){const c=CUPS.find(c=>c.id===id);if(!c)return null;const tm=perTeam(c.f)>1;return{img:c.img,g:gmO(c.g).n,big:(resOf(id)||{p:3}).p+'-е место',t:c.n,who:tm?MINE.n:me(),cr:tm?MINE:0,row:[resPrz(c,resOf(id)||{p:3})?['Приз',resPrz(c,resOf(id)||{p:3})]:['Устранений',resOf(id).k+''],['Участников',c.max+''],['Дата',dm(c.off)]],say:`${(resOf(id)||{p:3}).p}-е место в турнире «${c.n}»`,to:'#/cups/'+id}}
 if(k==='cup'){const c=CUPS.find(c=>c.id===id&&c.off<0);if(!c)return null;const br=isBR(c.g),p=przSplit(c);return{img:c.img,g:gmO(c.g).n,big:c.win,kick:'Победа',t:c.n,pod:br?podOf(c).slice(0,3).map((x,i)=>[x[0],x[1]+' очков',p[i]]):0,row:br?[]:[['Приз',p[0]],['Участников',c.max+''],['Дата',dm(c.off)]],say:`Итоги турнира «${c.n}»: победа ${c.win}`,to:'#/cups/'+id}}
 if(k==='duel'){const X=matchCtx(id),m=X&&S.mt[id];if(!m||m.s<4)return null;const w=m.a>m.b;if(X.tb)return{img:X.c.img,g:'Бой команд',big:m.a+':'+m.b,kick:w?'Победа':'Матч сыгран',t:MINE.n+' против '+X.op,vs:[MINE,X.t],row:[['Формат',X.c.len],['Дата',dm(X.c.off)]],say:`${w?'Победа':'Матч'} ${m.a}:${m.b}, ${MINE.n} против ${X.op}`,to:'#/teams/'+X.t.id};return{img:X.c.img||(X.ld&&X.ld.img)||(X.c.g==='cs2'?'cups/cs-squad.webp':X.c.g==='dota'?'cups/dota-drow.webp':'cups/studio.webp'),g:gmO(X.c.g).n,big:m.a+':'+m.b,kick:w?'Победа':'Матч сыгран',t:me()+' против '+X.op,row:[['Турнир',X.c.n]],say:`${w?'Победа':'Матч'} ${m.a}:${m.b} против ${X.op}`,to:'#/player/'+encodeURIComponent(me())}}
 if(k==='war'){const h=x==null?null:cwH(id)[+x],a=cwC(id),o=cwC(h?h[0]:cwOp(id)),s=h?[h[1],h[2]]:[cwSum(id),cwOpSum(id)];return{img:'cups/squad.webp',g:'Клановая война',big:s[0]+':'+s[1],kick:h?s[0]>s[1]?'Победа':'Война завершена':'Счёт сейчас',t:a.n+' против '+o.n,vs:[a,o],row:h?[['Когда',h[3]]]:[['До конца',cdT(cwEnd()-Date.now())],['Мой вклад',cwMe()+' очков']],say:`Клановая война: ${a.n} ${s[0]}:${s[1]} ${o.n}`,to:'#/clans'}}
 return null}
const rcImg=s=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
/* длинное имя уменьшаем, пока не войдёт, и только потом сокращаем */
function rcFit(x,s,w,z,min,f){let n=z;for(;n>min;n-=2){x.font=f(n);if(x.measureText(s).width<=w)return[s,n]}x.font=f(min);while(s.length>3&&x.measureText(s+'…').width>w)s=s.slice(0,-1).trim();return[x.measureText(s).width<=w?s:s+'…',min]}
function rcCrest(x,t,X,Y,z){x.save();x.translate(X,Y);x.scale(z/100,z/100);const s=new Path2D(SHAPES[t.sh==null?t.k:t.sh]),m=new Path2D(MARKS[t.mk==null?t.k:t.mk]),at=(k,f)=>{x.save();x.translate(50-50*k,50-50*k);x.scale(k,k);x.fillStyle=f;x.fill(s);x.restore()},gr=(q)=>{const g=x.createLinearGradient(0,0,q?0:70,100);q.forEach?q.forEach(([o,c])=>g.addColorStop(o,c)):[[0,'rgba(255,255,255,.62)'],[.45,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.42)']].forEach(([o,c])=>g.addColorStop(o,c));return g};
 at(1,t.c[0]);at(1,gr(0));at(.9,'#07090a');at(.85,t.c[1]);at(.85,gr([[0,'rgba(255,255,255,.16)'],[.5,'rgba(0,0,0,.12)'],[1,'rgba(0,0,0,.55)']]));
 const mk=(dy,f,o)=>{x.save();x.globalAlpha=o;x.translate(13,12+dy);x.scale(.74,.74);x.fillStyle=f;x.fill(m,'evenodd');x.restore()};mk(3,'#000',.45);mk(0,t.c[0],1);x.beginPath();x.rect(50,0,50,100);x.clip();mk(0,t.c[1],.42);x.restore()}
async function rcDraw(d,f){if(d.card)return pcDraw(d,f);const[,W,H]=RCF[f],c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),F=(w)=>(n=>`${w} ${n}px Onest, system-ui, sans-serif`),P=f==='wd'?56:72;
 try{await Promise.all([700,800,500].map(w=>document.fonts.load(w+' 60px Onest','Ая1')))}catch(e){}
 const[bg,lg]=await Promise.all([rcImg(IMG+d.img),rcImg(IMG+'brand/logo-3.svg')]);
 x.fillStyle='#07080A';x.fillRect(0,0,W,H);
 if(bg){const fc=(FC[d.img]||'50% 40%').split(' ').map(parseFloat),bh=f==='st'?H*.62:H,k=Math.max(W/bg.width,bh/bg.height),w=bg.width*k,h=bg.height*k;x.drawImage(bg,(W-w)*fc[0]/100,(bh-h)*fc[1]/100,w,h);if(f==='st'){x.fillStyle='#07080A';x.fillRect(0,bh,W,H-bh)}}
 const G=(a,b,s)=>{const g=x.createLinearGradient(...a,...b);s.forEach(q=>g.addColorStop(q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,W,H)};
 G([0,0],[0,H*.26],[[0,'rgba(7,8,10,.82)'],[1,'rgba(7,8,10,0)']]);
 if(f==='wd')G([0,0],[W,0],[[0,'rgba(7,8,10,.94)'],[.5,'rgba(7,8,10,.62)'],[1,'rgba(7,8,10,.1)']]);
 G([0,H*(f==='st'?.26:.2)],[0,H*(f==='st'?.6:.8)],[[0,'rgba(7,8,10,0)'],[1,f==='wd'?'rgba(7,8,10,.7)':'rgba(7,8,10,.95)']]);
 if(lg){const h=f==='wd'?26:34;x.drawImage(lg,P,P,h*14.209,h)}
 x.textBaseline='alphabetic';x.textAlign='right';x.fillStyle='#F7F9FF';const gt_=rcFit(x,d.g,W-P*2-(f==='wd'?410:520),f==='wd'?24:32,18,F(500));x.fillText(gt_[0],W-P,P+(f==='wd'?23:31));x.textAlign='left';
 /* снизу вверх: полоса с цифрами, название, крупный итог */
 let y=H-P-(f==='st'?120:0);const mw=f==='wd'?W*.66:W-P*2,u=f==='wd'?.72:1;
 if(d.pod){const rh=84*u;y-=rh*d.pod.length;d.pod.forEach((r,i)=>{const Y=y+i*rh;x.fillStyle=i?'rgba(255,255,255,.07)':'#CEFF43';x.beginPath();x.roundRect(P,Y,mw,rh-10*u,18*u);x.fill();x.fillStyle=i?'#F7F9FF':'#11180A';const b=Y+(rh-10*u)/2+12*u;x.font=F(800)(34*u);x.fillText(i+1,P+26*u,b);x.textAlign='right';x.font=F(700)(30*u);x.fillText(r[2],P+mw-26*u,b);const pw=x.measureText(r[2]).width;x.font=F(500)(26*u);x.globalAlpha=.75;x.fillText(r[1],P+mw-52*u-pw,b);x.globalAlpha=1;const ow=x.measureText(r[1]).width;x.textAlign='left';const q=rcFit(x,r[0],mw-150*u-pw-ow,34*u,20,F(700));x.fillText(q[0],P+82*u,b)});y-=34*u}
 else if(d.row.length){const cw=mw/d.row.length;x.fillStyle='rgba(255,255,255,.16)';x.fillRect(P,y-104*u,mw,2);d.row.forEach((r,i)=>{x.fillStyle='#ADB1B9';x.font=F(500)(26*u);x.fillText(r[0],P+cw*i,y-58*u);x.fillStyle='#F7F9FF';const q=rcFit(x,r[1],cw-24,40*u,20,F(700));x.fillText(q[0],P+cw*i,y-8*u)});y-=142*u}
 const T=rcFit(x,d.t,mw,50*u,26,F(700));x.fillStyle='#F7F9FF';x.font=F(700)(T[1]);x.fillText(T[0],P,y);y-=74*u;
 const B=rcFit(x,d.big,mw,(f==='st'?210:176)*u,64*u,F(800));x.font=F(800)(B[1]);x.fillStyle='#CEFF43';x.fillText(B[0],P-B[1]*.04,y);y-=B[1]*.72+34*u;
 if(d.vs){rcCrest(x,d.vs[0],P,y-120*u,120*u);rcCrest(x,d.vs[1],P+146*u,y-120*u,120*u);x.fillStyle='#ADB1B9';x.font=F(500)(32*u);x.fillText(d.kick,P+292*u,y-48*u)}
 else if(d.who){const z=76*u;if(d.cr)rcCrest(x,d.cr,P,y-z,z);else{x.fillStyle='#3F6212';x.beginPath();x.roundRect(P,y-z,z,z,20*u);x.fill();x.fillStyle='#fff';x.font=F(700)(36*u);x.textAlign='center';x.fillText(d.who[0],P+z/2,y-z/2+13*u);x.textAlign='left'}x.fillStyle='#F7F9FF';const q=rcFit(x,d.who,mw-z-24,46*u,24,F(700));x.fillText(q[0],P+z+22*u,y-z/2+16*u)}
 else if(d.kick){x.font=F(700)(32*u);const w=x.measureText(d.kick).width;x.fillStyle='rgba(206,255,67,.16)';x.beginPath();x.roundRect(P,y-58*u,w+48*u,58*u,29*u);x.fill();x.fillStyle='#CEFF43';x.fillText(d.kick,P+24*u,y-18*u)}
 return c}
const rcB=(v,n='Картинка с итогом',c='')=>`<button class="b ${c}" data-a="rc" data-v="${esc(v)}">${ic('img')}${n}</button>`;
const rcUrl=()=>location.href.split('#')[0]+(RC?RC.d.to:'');
const rcCan=()=>{try{return!!(RC.blob&&navigator.canShare&&navigator.canShare({files:[new File([RC.blob],'ryve-arena.png',{type:'image/png'})]}))}catch(e){return false}};
function rcUI(){const r=RC,ok=!!r.url;open_(r.d.ti||'Поделиться итогом',`${r.d.gl&&r.d.gl.length>1?`<div class="chips rcg">${r.d.gl.map(k=>`<button class="chip" data-a="rcg" data-v="${k}" aria-pressed="${k===r.d.g}">${gi(k)}${gmO(k).s}</button>`).join('')}</div>`:''}<div class="seg rcs" role="group" aria-label="Размер">${Object.entries(RCF).map(([k,v])=>`<button data-a="rcf" data-v="${k}" aria-pressed="${k===r.f}">${v[0]}</button>`).join('')}</div>
 <div class="rcp" data-f="${r.f}">${ok?`<img src="${r.url}" alt="${esc(r.d.say)}">`:`<div class="sk" style="aspect-ratio:${RCF[r.f][1]}/${RCF[r.f][2]}"></div>`}</div>
 <div class="rca">${ok&&rcCan()?`<button class="b go" data-a="rcs">${ic('send')}Поделиться</button><button class="b" data-a="rcd">${ic('dl')}Сохранить</button>`:`<button class="b go" data-a="rcd"${ok?'':' disabled'}>${ic('dl')}Сохранить</button>`}${window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write?`<button class="b" data-a="rcc"${ok?'':' disabled'}>${ic('copy')}Скопировать</button>`:''}<a class="b" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(rcUrl())}&text=${encodeURIComponent(r.d.say)}">${ic('chat')}В Telegram</a></div><p class="note rcn">В Telegram уйдёт ссылка с текстом. Чтобы добавить картинку, сначала скопируй её и вставь в сообщение.</p>`,1)}
async function rcMake(){const r=RC,f=r.f;if(!r.c[f]){r.url='';rcUI();try{const c=await rcDraw(r.d,f),b=await new Promise((o,n)=>c.toBlob(b=>b?o(b):n(),'image/png'));r.c[f]=[b,URL.createObjectURL(b)]}catch(e){if(RC===r){closeSheet();toast('Не получилось собрать картинку, попробуй ещё раз',{ic:'info'})}return}}
 if(RC!==r||r.f!==f||!sheet.open)return;[r.blob,r.url]=r.c[f];rcUI()}

/* ---------- 2. путь новичка ---------- */
const NBR=[50,1]; /* бонусы и попытки в колесе */
const nb=()=>S.nb=S.nb||{};
const nbG=()=>myG()[0];
/* что спросить по игре: ID, Steam или имя в игре */
const nbId=g=>g==='pubg'?{t:'PUBG ID',d:'По нему пускаем в комнату и выдаём UC',p:'[0-9]{5,12}',h:'От 5 до 12 цифр',num:1}:g==='ml'?{t:'User ID',d:'Он в профиле игры, под именем',p:'[0-9]{5,12}',h:'От 5 до 12 цифр',num:1}:g==='cs2'||g==='dota'?{steam:1,t:'Steam',d:'По нему найдём твои матчи'}:{t:'Имя в игре',d:'Так тебя узнает судья',p:'.{3,24}',h:'От 3 до 24 знаков'};
/* без игрового ID не записываем: спрашиваем один раз и продолжаем начатое */
const askId=(g,go)=>{const q=nbId(g);U.idGo=go;open_('Укажи '+q.t,`<form data-f="askid" data-v="${g}"><p class="note" style="margin-bottom:14px">${q.d}. Сохраним в профиле, второй раз не спросим.</p><label class="f">${q.t}<input class="inp${q.num?' num':''}" name="i" required pattern="${q.p}" title="${q.h}"${q.num?' inputmode="numeric"':''} maxlength="24" autocomplete="off"></label><button class="b go w">Сохранить и записаться</button></form>`)};
const nbHas=g=>{const i=nbId(g);return i.steam?!!S.ln.steam:i.num?/^\d{5,12}$/.test(S.pid[g]||''):!!(nb().id||{})[g]};
const nbJ=()=>!guest()&&Object.values(S.join).some(v=>v==='joined'||v==='ready');
/* с одной игрой выбирать нечего: остаются два шага */
const nbSt=()=>[...(g1()?[]:[!!(S.mg&&S.mg.length)]),!guest()&&nbHas(nbG()),nbJ()];
const nbOn=()=>!S.x&&!nb().done&&!nb().old&&(guest()||!!nb().on)&&S.cups&&S.games;
const nbCup=()=>nextOf(nbG()).find(c=>perTeam(c.f)===1&&c.c<c.max&&ownCup(c)&&sdFit(c)&&!joined(c.id));
function nbUI(){if(guest())nb().on=1;if(!nbOn())return'';const s=nbSt(),n=s.filter(Boolean).length,g=nbG(),q=nbId(g),cur=s.indexOf(false),N=s.length,o1=3-N,c=nbCup(),J=CUPS.find(c=>['joined','ready'].includes(S.join[c.id]));
 const b1=`<span class="nbg">${myG().slice(0,4).map(k=>gt(k)).join('')}</span><button class="lnk" data-a="mgo">Изменить</button>`;
 const b2=s[1-o1]?`<span class="nbok">${q.steam?esc(S.ln.steam.n||'Steam'):q.num?esc(idNick(g,S.pid[g])||'ID '+maskId(S.pid[g])):esc(nb().id[g])}</span>`:guest()?`<button class="b ${cur===1-o1?'go':''}" data-a="login">Войти</button>`:q.steam?`<a class="b ${cur===1-o1?'go':''}" href="#/links">Привязать Steam</a>`:`<form data-f="nbid" data-v="${g}" class="nbf"><input class="inp${q.num?' num':''}" name="i" required pattern="${q.p}" title="${q.h}"${q.num?' inputmode="numeric"':''} placeholder="${q.t}" aria-label="${q.t}" autocomplete="off" maxlength="24"><button class="b ${cur===1-o1?'go':''}" aria-label="Сохранить">${ic('ok')}</button></form>`;
 const b3=s[2-o1]&&J?`<a class="lnk" href="#/cups/${J.id}">Открыть</a>`:c?`<button class="b ${cur===2-o1?'go':''}" data-a="nbj" data-v="${c.id}">Участвовать</button>`:'<a class="b" href="#/cups">Все турниры</a>';
 const S3=[['Выбери игры','Покажем турниры и команды только по ним',b1],[guest()?'Войди и укажи '+q.t:q.steam?'Привяжи Steam':'Укажи '+q.t,q.d,b2],[s[2-o1]&&J?J.n:c?c.n:'Первый турнир',s[2-o1]&&J?`Ты записан. ${dl(J.off)}, ${J.at} МСК`:c?`${dl(c.off)}, ${c.at} МСК, ${c.f.toLowerCase()}`:'Выбери любой, вход бесплатный',b3]].slice(o1);
 return`<section class="card nbp n${N} ${n===N?'all':''}" data-key="nbp"><header><div class="g"><h2>${n===N?'Готово, ты в игре':'Первые шаги'}</h2><p>${bnOn()?n===N?'Все шаги пройдены, награда ждёт':`Пройди ${N===3?'три':'два'} шага и получи ${bonW(NBR[0])}${secOn('wheel')?' и прокрутку колеса':''}`:n===N?'Всё готово к первому матчу':N===3?'Три шага до первого матча':'Два шага до первого матча'}</p></div>${n===N?`<button class="b go" data-a="nbget">${bnOn()?ic('gift')+'Забрать':'Понятно'}</button>`:`<span class="nbn num" role="img" aria-label="Пройдено ${n} из ${N}">${n}<i>/${N}</i></span><button class="ib" data-a="nbx" aria-label="Скрыть первые шаги">${ic('x')}</button>`}</header>
 <ol>${S3.map((x,i)=>`<li class="${s[i]?'d':i===cur?'c':''}" data-key="nb${i}"><i class="nbi num">${s[i]?ic('ok'):i+1}</i><div class="g"><b>${esc(x[0])}</b><small>${x[1]}</small></div><div class="nba">${x[2]}</div></li>`).join('')}</ol></section>`}

/* ---------- 3. напоминание о матче ---------- */
/* ближайшие матчи: турниры с заявкой и решающий бой клана */
const mrL=()=>{if(guest())return[];const l=CUPS.filter(c=>c.off>=0&&['joined','check','ready'].includes(joined(c.id))).map(c=>({id:c.id,t:cupSt(c),n:c.n,img:c.img,tm:perTeam(c.f)>1&&c.g==='pubg'&&inTeam(),ok:joined(c.id)==='ready',to:'#/match/'+c.id}));
 const tb=inTeam()&&tbNow();if(tb&&tb.s==='ok')l.push({id:'t-'+tb.op,t:tbAt(tb),n:'Бой с '+tmBy(tb.op).n,img:'cups/squad.webp',tm:1,ok:((S.mt['t-'+tb.op]||{}).s||0)>0,to:'#/match/t-'+tb.op});
 const tn=inTeam()&&trNow();if(tn)l.push({id:'trn',t:tbAt({d:tn.d,at:avH(tn.h)}),n:'Тренировка команды',img:'cups/squad.webp',tm:1,ok:!!tn.ok,to:'#/teams/my',w:trWhen(tn)});
 if(cw().go&&myClan())l.push({id:'war',t:cwFin(),n:'Решающий бой клана',img:'cups/squad.webp',ok:cw().rdy,to:'#/clans',war:1});
 if(S.mrd){const e=l.find(x=>x.id===S.mrd.id)||(c=>c&&{id:c.id,n:c.n,img:c.img,to:'#/cups/'+c.id,demo:1})(CUPS.find(c=>c.id===S.mrd.id));if(e){e.t=S.mrd.t;if(S.mrd.demo){e.demo=1;e.ok=!!S.mrd.ok}if(!l.includes(e))l.push(e)}}
 return l};
const mrNow=()=>{const n=Date.now(),h=S.mr||{};let r=null;for(const x of mrL()){const d=x.t-n;if(d>18e5||d<-6e5)continue;const s=d<=3e5?5:30;if(!x.demo&&!S.sub['m'+s])continue;if(h[x.id+s]||s===30&&x.ok)continue;if(!r||x.t<r.t)r=Object.assign(x,{s})}return r};
/* состав на матче: кто уже отметился */
const mrTeam=(id,ok)=>{const l=(S.line&&S.line[id]||roster().map(m=>m[0])).map(n=>{const m=roster().find(r=>r[0]===n)||[n,pInfo(n).role||'',pInfo(n).c];return[n,m[2],sbOut(id)[n]?false:n===me()?!!ok:(S.sbk||{})[id+'|'+n]?true:lgR(n+id)>.35,m[1],!!(S.sbk||{})[id+'|'+n]]});return l};
const mrTm=l=>`<span class="mrt">${l.map(p=>`<span class="${p[2]?'ok':''}" data-tip="${esc(p[0])}: ${p[2]?'готов':'ещё не отметился'}">${ini(p[0],p[1])}</span>`).join('')}<small>Готовы ${l.filter(p=>p[2]).length} из ${l.length}</small></span>`;
let mrE=null,mrK='';
function mrUI(){const r=route(),x=sheet.open||WEL||document.documentElement.classList.contains('intro-on')||document.documentElement.classList.contains('tvo')?null:mrNow(),/* на главной и на странице турнира о подтверждении уже говорит сама страница */ck=x&&x.s===30&&!x.demo&&joined(x.id)==='check'&&(r[0]==='home'||r[0]==='cups'&&r[1]===x.id),hid=ck||x&&(r[0]==='match'&&r[1]===x.id);
 if(ck&&document.hidden&&U.ckp!==x.id){U.ckp=x.id;mrPush(x,false)}
 if(!x||hid){if(mrE&&mrK){mrK='';mrE.classList.remove('on')}return}
 const k=x.id+x.s+(x.demo?'d':'')+(x.tm?mrTeam(x.id,x.ok).map(p=>+p[2]).join(''):'');if(k===mrK)return;if(!mrE){mrE=document.createElement('section');mrE.className='mrc';mrE.setAttribute('role','alert');document.body.append(mrE)}
 const five=x.s===5,first=!mrK;mrK=k;mrE.style.setProperty('--d',Math.max(0,Math.min(1,(x.t-Date.now())/(five?3e5:18e5))));
 mrE.innerHTML=`<div class="mr-i">${pic(x.img)}<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="21" pathLength="100"/></svg></div><div class="mr-b"><small>${five?x.war?'Бой начинается':'Комната открыта':'Скоро матч'}${x.demo?', пример':''}</small><b>${esc(x.n)}</b><p>${five?'Старт':'Начало'} через <span class="num" data-cd="${x.t}">${cdT(x.t-Date.now())}</span></p>${x.tm&&!five?mrTm(mrTeam(x.id,x.ok)):''}</div><button class="ib" data-a="mrx" data-v="${x.id}|${x.s}" aria-label="Скрыть">${ic('x')}</button><div class="mr-a">${five?`<button class="b go" data-a="mrgo" data-v="${x.id}">${x.war?'К войне':'К матчу'}</button>`:`<button class="b go" data-a="mrok" data-v="${x.id}">Я готов</button><button class="b" data-a="mrno" data-v="${x.id}">Не смогу</button>`}</div>`;
 requestAnimationFrame(()=>mrK===k&&mrE.classList.add('on'));
 if(first||document.hidden)mrPush(x,five)}
/* уведомление браузера: только если человек сам разрешил и вкладка не на экране */
const mrCan=()=>'Notification'in window;
function mrPush(x,five){if(!S.push||!mrCan()||Notification.permission!=='granted'||!document.hidden)return;try{const n=new Notification(five?'Комната открыта':'Матч через '+Math.max(1,Math.round((x.t-Date.now())/6e4))+' мин',{body:x.n,icon:'assets/brand/icon-180.png',tag:x.id+x.s});n.onclick=()=>{focus();if(x.to)location.hash=x.to;n.close()}}catch(e){}}
let ckS='';
function mrTick(){/* подошло время подтвердить или оно вышло: страница меняется сама */const cs=S.join&&S.mt?CUPS.map(c=>joined(c.id)).join():'';if(cs!==ckS){const f=ckS;ckS=cs;if(f&&!sheet.open&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||''))render()}
 document.querySelectorAll('[data-cd]').forEach(e=>{const t=cdT(+e.dataset.cd-Date.now());if(e.textContent!==t)e.textContent=t});if(mrE&&mrK){const x=mrNow();if(x)mrE.style.setProperty('--d',Math.max(0,Math.min(1,(x.t-Date.now())/(x.s===5?3e5:18e5))))}mrUI()}
setInterval(mrTick,1000);
/* строки в настройках напоминаний */
const mrSet=()=>`${tgRow()}${mrCan()?`<li><span class="g">Уведомления браузера<small>${Notification.permission==='denied'?'Запрещены в настройках браузера':'Придут, пока сайт открыт в любой вкладке'}</small></span>${sw('mrpush','',S.push&&Notification.permission==='granted','Уведомления браузера')}</li>`:''}`;
/* готовность состава на странице матча */
const mtReady=(c,m)=>{if(!(perTeam(c.f)>1&&c.g==='pubg'&&inTeam())||m.s>1)return'';const l=mrTeam(c.id,m.s>0||S.join[c.id]==='ready'),n=l.filter(p=>p[2]).length,w=l.filter(p=>!p[2]&&p[0]!==me()&&!sbOut(c.id)[p[0]]);
 return`<section class="card pane"><div class="phd"><h2>Готовность состава</h2><b class="num ${n===l.length?'okc':''}">${n} из ${l.length}</b></div><ul class="list">${l.map(p=>`<li>${ini(p[0],p[1])}<span class="g">${pn(p[0],c.g)}<small class="${sbOut(c.id)[p[0]]?'sbn':''}">${sbOut(c.id)[p[0]]?'Не сможет сыграть':p[3]}</small></span>${!p[2]&&p[0]!==me()&&secOn('subs')&&sbCap()&&sbNext()&&mrL().some(x=>x.id===c.id)?sbOf(c.id,p[0])?`<span class="rdz">${ic('clock')}Ищем замену</span>`:`<button class="b s ${sbOut(c.id)[p[0]]?'go':''}" data-a="sbo" data-v="${c.id}|${esc(p[0])}">Заменить</button>`:`<span class="rdz ${p[2]?'ok':''}">${ic(p[2]?'ok':'clock')}${p[2]?'Готов':'Ждём'}</span>`}</li>`).join('')}</ul>${w.length&&S.role==='captain'?`<button class="b w" style="margin-top:14px" data-a="mrcall" data-v="${c.id}"${(S.mrc||{})[c.id]?' disabled':''}>${ic('bell')}${(S.mrc||{})[c.id]?'Напомнили':'Напомнить '+(w.length>1?'остальным':'игроку '+esc(w[0][0]))}</button>`:''}</section>`};

/* ---------- 4. клановые войны ---------- */
ORGS.ryve.clans[0].d='Играем вместе по вечерам, каждую неделю новая клановая война.';
const CLX=[{id:'c-polar',n:'Полярный отряд',m:42,max:50,lv:'Средний и выше',c:['#D9F2FF','#28566E'],k:1,d:'Играем снежные карты и сквады по выходным.'},{id:'c-volt',n:'Voltage',m:36,max:50,lv:'Опытные',c:['#FFC2F1','#7A1B66'],k:2,d:'Дуэли CS2 и быстрые сквады в PUBG Mobile.'},{id:'c-owl',n:'Ночные совы',m:29,max:40,lv:'Любой уровень',c:['#E3D5FF','#4A2E8F'],k:3,d:'Собираемся после 23:00, играем спокойно.'},{id:'c-ember',n:'Ember',m:33,max:50,lv:'Средний',c:['#FFC7A8','#8F2F12'],k:0,d:'Dota 2 и CS2, разбираем матчи после игры.'}];
const CLS=()=>[...(S.mcl||[]),...Object.keys(ORGS).flatMap(k=>ORGS[k].clans.map(c=>Object.assign(c,{org:k}))),...CLX];
const cwC=id=>CLS().find(c=>c.id===id)||CLS()[0];
/* в клане: участник команды или тот, кто вступил сам */
const myClan=()=>guest()||!secOn('clans')||S.clan===0?null:S.clan||(inTeam()?'c-ryve':null);
const cw=()=>S.cw=S.cw||{};
const CWD=4, CWL=7; /* сегодня пятый день войны, решающий бой в последний */
const CWP={'c-ryve':[104,128,92,141,126],'c-gen1':[118,97,121,124,109]};
const cwP=id=>CWP[id]||(CWP[id]=[0,1,2,3,4].map(i=>82+lgH(id+i)%52));
const cwDayF=()=>Math.max(.3,((Date.now()+108e5)%DAY)/DAY);
/* кто с кем воюет на этой неделе */
const CWPR=[['c-ryve','c-gen1'],['c-polar','c-volt'],['c-inv','c-owl'],['c-ember','c-gen2']];
const cwOp=id=>{const p=CWPR.find(p=>p.includes(id))||CWPR[0];return p[p[0]===id?1:0]};
/* очки игрока: 10 за победу, 4 за матч без победы. База: сыгранное до входа на сайт */
const cwBase=()=>inTeam()&&S.clan==null?64:0;
const cwMe=()=>{if(!myClan())return 0;const c=cw();if(c.n0==null){c.n0=pRealN();c.w0=pRealW()}const w=Math.max(0,pRealW()-c.w0),n=Math.max(0,pRealN()-c.n0);return cwBase()+w*10+Math.max(0,n-w)*4};
const cwDays=id=>cwP(id).map((v,i)=>i<CWD?v:Math.round(v*cwDayF())+(id===myClan()?cwNew():0)).concat([null,null]);
const cwNew=()=>myClan()?cwMe()-cwBase():0;
const cwId=()=>myClan()||'c-ryve', cwSum=id=>cwDays(id||cwId()).reduce((a,b)=>a+(b||0),0), cwOpSum=id=>cwSum(cwOp(id||cwId()));
const cwFin=()=>{const d=dayAt(CWL-1-CWD);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),17)}, cwEnd=()=>cwFin()+36e5*3;
/* прошлые войны считает рейтинг кланов */
const cwH=id=>clPast(id||cwId());
const CWR=[[300,'x',150,'150 опыта'],[600,'b',20,'20 бонусов'],[900,'s',1,'Прокрутка колеса'],['w','b',50,'50 бонусов за победу']], CWM=20;
/* опыт и прокрутки не показываем, пока выключены пропуск и колесо */
const cwRk=r=>r[1]==='x'?FEAT.pass&&secOn('pass'):r[1]==='s'?secOn('wheel'):true;
const cwOpen=()=>myClan()?CWR.filter((r,i)=>cwRk(r)&&r[0]!=='w'&&cwSum()>=r[0]&&!(cw().got||{})[i]):[];
const cwNames=()=>{const id=cwId(),l=(id!=='c-ryve'?[...LDN].sort((a,b)=>lgH(a+id)-lgH(b+id)).slice(0,7).map((n,i)=>[n,Math.round(126-i*14-lgR(n+id)*9),pInfo(n).c]):[['Lumen',132,'#1D4ED8'],['Mirra',118,'#7C3AED'],['Kite',96,'#B45309'],['Osk',88,'#0E7490'],['Moss',71,'#3F6212'],['Vik',57,'#B45309'],['Echo',41,'#9F1239']]).filter(x=>x[0]!==me());if(myClan())l.push([me(),cwMe(),'#3F6212',1]);return l.sort((a,b)=>b[1]-a[1]).map((x,i)=>[...x.slice(0,3),x[3]||0,i+1])};
const tmHead=on=>`<div class="ph lgh"><div class="lgt">${[['teams','Команды'],['clans','Кланы']].map(([k,n],i)=>i===on?`<h1>${n}</h1>`:secOn(k)?`<a class="h1b" href="#/${k}">${n}</a>`:'').join('')}</div></div>`;
/* счёт сверху: два клана и перетягивание */
function cwTop(id){const a=cwC(id),b=cwC(cwOp(id)),x=cwSum(id),y=cwOpSum(id),d=x-y,mi=myClan()===id,left=CWL-1-CWD;return`<section class="kwh" style="--a:${a.c[1]};--b:${b.c[1]}" data-key="kwh">${pic('cups/squad.webp')}<div class="kwh-t"><span>${clLine(id)}</span><span>До конца ${cdUI(cwEnd())}</span></div>
 <div class="cwv"><div>${crest(a)}<b>${a.n}</b></div><strong class="num" aria-label="Счёт ${x} на ${y}"><i class="${d>=0?'up':''}">${x}</i><u>:</u><i class="${d<0?'up':''}">${y}</i></strong><div>${crest(b)}<b>${b.n}</b></div></div>
 <div class="cwb" role="img" aria-label="Перевес ${Math.abs(d)}"><i style="width:${x/(x+y)*100}%"></i><i></i></div><p class="cwd">${d===0?'Поровну. Один матч решит':d>0?`${a.n} впереди на ${pl(d,'очко','очка','очков')}`:`До лидерства ${pl(1-d,'очко','очка','очков')}, это ${pl(Math.ceil((1-d)/10),'победа','победы','побед')}`}</p>
 <div class="row">${mi?`<button class="b go" data-a="cwplay">${ic('swords')}Сыграть за клан</button><a class="b" href="#/chat/clan">${ic('chat')}Чат клана</a>`:`<button class="b go" data-a="clj" data-v="${id}">${guest()?'Войти и вступить':'Вступить в клан'}</button>`}${mi?rcB('war|'+id,'Поделиться'):''}</div></section>`}
/* очки по дням: два столбца на день */
function cwChart(id){const a=cwC(id),b=cwC(cwOp(id)),A=cwDays(id),B=cwDays(cwOp(id)),mx=Math.max(...A,...B,150);return`<section class="card pane"><div class="phd"><h2>Очки по дням</h2></div><div class="cwl"><span><i class="s0"></i>${a.n}</span><span><i class="s1"></i>${b.n}</span></div><div class="cwg" role="img" aria-label="${A.map((v,i)=>v==null?'':`${wd(i-CWD)}: ${v} и ${B[i]}`).filter(Boolean).join(', ')}">${A.map((v,i)=>`<div class="${i===CWD?'now':''}"${v==null?'':` data-tip="${a.n} ${v}, ${b.n} ${B[i]}"`}><span>${v==null?i===CWL-1?`<em>×2</em>`:'':`<i class="s0" style="height:${v/mx*100}%"></i><i class="s1" style="height:${B[i]/mx*100}%"></i>`}</span><small>${i===CWD?'Сегодня':wd(i-CWD)}</small></div>`).join('')}</div></section>`}
const cwBattle=()=>{const go=cw().go&&myClan(),n=9+(go?1:0),t=CWL-1-CWD;return`<section class="card pane cwf"><div class="cwf-t"><h2>Решающий бой</h2><span class="cwx">Очки ×2</span></div><p class="note">${dl(t)}, 20:00 МСК, Erangel, 12 на 12</p><div class="pl num"><span>В составе ${n} из 12</span><span>Свободно ${12-n}</span></div><div class="bar"><i style="width:${n/12*100}%"></i></div><button class="b w ${go?'on':''}" data-a="cwgo">${go?ic('ok')+'Ты в составе':'Записаться'}</button>${go?'<p class="note" style="margin-top:10px">Напомним за 30 и за 5 минут до старта.</p>':''}</section>`};
const cwRew=()=>{if(!bnOn())return clGoals(cwC(cwId()));const s=cwSum(),m=cwMe(),g=cw().got||{},c=myClan();return`<section class="card pane"><h2>Награды клана</h2><ol class="cwr">${CWR.map((r,i)=>{if(!cwRk(r))return'';const w=r[0]==='w',ok=!w&&s>=r[0],t=ok&&!g[i]&&c;return`<li class="${g[i]?'d':ok?'o':''}"><span class="cwi">${ic(g[i]?'ok':w?'crown':'gift')}</span><span class="g"><b>${r[3]}</b><small>${w?'Клан побеждает в войне':g[i]?'Получено':`Клан набирает ${r[0]}`}</small></span>${t?`<button class="b s go" data-a="cwget" data-v="${i}">Забрать</button>`:g[i]?'':w?'':`<span class="note num">${ok?'Открыто':Math.min(s,r[0])+' / '+r[0]}</span>`}</li>`}).join('')}</ol>${c?`<p class="note cwm">${m>=CWM?`Твой вклад ${m}, награды доступны.`:`Чтобы забирать награды, внеси ${CWM} очков. Сейчас ${m}.`}</p>`:'<p class="note cwm">Награды получают участники клана.</p>'}</section>`};
function cwWar(){if(clNew(myClan()))return`<div class="two"><div>${clStart(cwC(myClan()))}</div><aside>${clPerk(cwC(myClan()))}</aside></div>`;const m=myClan(),id=m||'c-ryve',l=cwNames(),i=l.findIndex(x=>x[3]),show=i>4?[...l.slice(0,4),l[i]]:l.slice(0,5);return cwTop(id)+`<div class="two cw2"><div>${secOn('picks')&&!m?cpCard(CWPR.find(p=>p.includes(id)),1):''}${cwChart(id)}
 <section class="card pane"><h2>Вклад игроков</h2><ul class="list cwp">${show.map(x=>`<li class="${x[3]?'me':''}"><b class="num pos">${x[4]}</b>${ini(x[0],x[2])}<span class="g">${x[3]?'Ты':pn(x[0])}</span><b class="num">${x[1]}</b></li>`).join('')}</ul></section>
 <section class="card pane"><h2>Как это работает</h2><ol class="lhow">${[['Играй любые матчи','Победа приносит клану 10 очков, матч без победы 4. Считаем дуэли и турниры.'],['Приди на решающий бой','В последний день очки за бой удваиваются.'],bnOn()?['Забирай награды','Их открывает общий счёт клана. Победа даёт ещё одну.']:['Открывайте рамки','Общий счёт меняет эмблему клана. Победа добавляет корону.']].map((x,i)=>`<li><b>${i+1}</b><div>${x[0]}<small>${x[1]}</small></div></li>`).join('')}</ol></section></div>
 <aside>${cwBattle()}${cwRew()}${secOn('picks')&&m?`<a class="card orgr" href="#/clans/pick">${ic('eye')}<span class="g"><b>Прогнозы на войны</b><small>Угадай победителей недели</small></span>${ic('r')}</a>`:''}</aside></div>`}
function clansPage(r){if(r[1]==='c')return clOne(r[2]);const m=myClan(),T=NET?[['all','Все']]:[['','Война'],...(secOn('picks')?[['pick','Прогнозы']]:[]),['top','Рейтинг'],['all','Все']],t=T.some(x=>x[0]===r[1])?r[1]:'',me_=m&&cwC(m);
 return tmHead(1)+`<div class="fl2 clt2"><nav class="seg" aria-label="Разделы кланов">${T.map(x=>`<a href="#/clans${x[0]?'/'+x[0]:''}"${x[0]===t?' aria-current="page"':''}>${x[1]}</a>`).join('')}</nav>${me_?`<a class="clm" href="#/clans/c/${m}">${clCr(me_)}<b>${me_.n}</b>${ic('r')}</a>`:t==='all'?'':`<button class="b s clnb" data-a="clnew">${ic('plus')}Создать клан</button>`}</div>`
 +(t===''?cwWar():t==='pick'&&secOn('picks')?(cpEnd(),cpPage()):t==='top'?clPage()
 :`${clEvery()}`)}
/* полоса на главной рядом с пропуском */
const cwHome=()=>{if(NET||S.x||!secOn('clans'))return'';const m=myClan(),id=m||'c-ryve',a=cwC(id),b=cwC(cwOp(id)),n=cwOpen().length&&cwMe()>=CWM;return`<section class="card hps cws" data-key="cws"><span class="cws-c">${crest(a)}${crest(b)}</span><div class="hps-t"><b>Клановая война<small>ещё ${pl(CWL-1-CWD,'день','дня','дней')}</small></b><p>${m?n?'Награда клана ждёт тебя':cwSum()>=cwOpSum()?'Твой клан впереди':'До лидерства '+pl(cwOpSum()-cwSum()+1,'очко','очка','очков'):secOn('picks')?S.cpr&&!guest()&&S.cpr.b?'Награда за прогнозы ждёт':cp()[id]?'Твой прогноз принят':'Угадай, кто победит':'Вступи в клан и играй на общий счёт'}</p></div><strong class="num cws-s">${cwSum()}:${cwOpSum()}</strong><span class="b ${n?'go':''}">${n?'Забрать':'Открыть'}</span><a class="open" href="#/clans${!m&&secOn('picks')?'/pick':''}" aria-label="Клановая война"></a></section>`};
const homeDuo=()=>{const a=psHome(),b=cwHome();return a&&b?`<div class="hp2">${a}${b}</div>`:a+b};

/* ---------- действия ---------- */
const ANX={
 rc(v){const d=rcData(v);if(!d)return toast('Итог ещё не готов',{ic:'info'});RC={d,f:RC&&RC.f||'sq',c:{},url:'',blob:null};rcMake()},
 rcf(v){if(!RC||RC.f===v)return;RC.f=v;RC.url='';rcMake()},
 rcd(){if(!RC||!RC.url)return;const a=document.createElement('a');a.href=RC.url;a.download=`ryve-arena-${RC.f}.png`;document.body.append(a);a.click();a.remove();toast('Картинка сохранена')},
 rcs(){navigator.share({files:[new File([RC.blob],'ryve-arena.png',{type:'image/png'})],text:RC.d.say}).catch(e=>{if(e.name!=='AbortError')toast('Не получилось поделиться, сохрани картинку',{ic:'info'})})},
 rcc(){navigator.clipboard.write([new ClipboardItem({'image/png':RC.blob})]).then(()=>toast('Картинка скопирована'),()=>toast('Не получилось скопировать, сохрани картинку',{ic:'info'}))},
 nbx(){nb().done=1;render();toast('Первые шаги скрыты',{act:['Вернуть',()=>{delete nb().done;render()}]})},
 nbj(v){if(guest())return A.join(v);A.join(v)},
 nbget(){if(nbSt().includes(false)||nb().done)return;nb().done=1;if(!bnOn())return render();boLog('Первые шаги',NBR[0],'gift');if(secOn('wheel'))bo().sp+=NBR[1];render();toast(`${bonW(NBR[0])}${secOn('wheel')?' и прокрутка колеса':''} твои`,{ic:'gift',go:secOn('bonus')?['К бонусам','#/bonus']:null})},
 mrx(v){const[i,s]=v.split('|');S.mr=S.mr||{};S.mr[i+s]=1;if(S.mrd&&S.mrd.demo){S.mrd=null;S.mr={}}save();mrUI()},
 mrok(v){if(S.mrd&&S.mrd.demo){S.mrd={id:v,t:Date.now()+3e5,demo:1,ok:1};mrUI();return toast('А так за 5 минут до старта',{ic:'bell'})}if(v==='war')cw().rdy=1;else if(v==='trn')S.trn.ok=1;else if(/^t-/.test(v))S.mt[v]={s:1};else{S.join[v]='ready';if(S.x==='check')S.x=''}render();mrUI();toast('Отметили. Позовём, когда откроется комната')},
 mrno(v){if(S.mrd&&S.mrd.demo){S.mrd=null;S.mr={};mrUI();return toast('Здесь можно отказаться, и место получит другой',{ic:'info'})}if(v==='war')return A.cwgo();if(v==='trn'&&S.role==='captain')return A.trx();const tm=mrL().find(x=>x.id===v&&x.tm&&!x.demo);if(v==='trn')return toast('Капитан узнает, что тебя не будет',{ic:'info'});if(tm&&secOn('subs')){if(!sbCap())return A.sbme(v);return open_('Не сможешь сыграть?',`<p class="note" style="margin-bottom:16px">${esc(tm.n)}, ${sbWhen(tm)}</p><button class="b go w" data-a="sbo" data-v="${v}|${esc(me())}">Найти замену себе</button><button class="b w bad" style="margin-top:8px" data-a="sbno" data-v="${v}">${/^t-/.test(v)?'Отменить бой':'Снять команду с турнира'}</button>`)}if(/^t-/.test(v))return S.role==='captain'?A.tbq():toast('Капитан узнает и найдёт замену',{ic:'info'});A.leave(v)},
 mrgo(v){const x=mrL().find(x=>x.id===v);if(S.mrd&&S.mrd.demo){S.mrd=null;S.mr={};mrUI();return toast('Кнопка откроет страницу матча',{ic:'info'})}S.mr=S.mr||{};S.mr[v+5]=1;if(S.join[v])S.join[v]='ready';mrUI();if(x)location.hash=x.to},
 mrdemo(){const c=CUPS[0];S.mr={};S.mrd={id:c.id,t:Date.now()+1794e3,demo:1};closeSheet();mrK='';mrUI()},
 mrcall(v){S.mrc=S.mrc||{};S.mrc[v]=1;render();toast('Напомнили в чате команды',{ic:'bell'})},
 async mrpush(){if(S.push){S.push=0;render();if(sheet.open)A.subs();return toast('Уведомления браузера выключены')}let p=Notification.permission;if(p==='default')try{p=await Notification.requestPermission()}catch(e){}S.push=p==='granted'?1:0;render();if(sheet.open)A.subs();toast(S.push?'Уведомления браузера включены':'Нельзя включить: браузер запретил уведомления')},
 cwplay(){if(!LD.some(l=>l.id===S.game))S.game=(LD.find(l=>isMy(l.id))||LD[0]).id;A.qm()},
 cwgo(){need(()=>{if(!myClan())return toast('Сначала вступи в клан',{ic:'info'});const c=cw();c.go=c.go?0:1;c.rdy=0;for(const s of[5,30])if(S.mr)delete S.mr['war'+s];render();mrUI();toast(c.go?'Ты в составе, напомним перед боем':'Место в составе отдали',{ic:c.go?'swords':'minus'})})},
 cwget(v){const r=CWR[v],g=cw().got=cw().got||{};if(!r||g[v]||!cwOpen().includes(r))return;if(cwMe()<CWM)return toast(`Сначала внеси ${CWM} очков`,{ic:'info',go:null});g[v]=1;if(r[1]==='x')psXp(r[2],'Награда клана');else{if(r[1]==='b')boLog('Награда клана',r[2],'gift');else bo().sp+=r[2];toast('Твоё: '+r[3].toLowerCase(),{ic:'gift'})}render()},
 clq(){ask('Выйти из клана?','Твой вклад в эту войну останется клану, но наград за неё не будет.','Выйти','clq2')},
 clq2(){S.clan=0;S.cw=null;closeSheet();render();toast('Ты вышел из клана')},
 /* в открытый клан вступаем сразу, в остальные уходит заявка */
 clj(v){need(()=>{const c=cwC(v),m=myClan();if(m===v)return location.hash='#/clans';if(m)return toast('Ты уже в клане. Сначала выйди из него',{ic:'info'});S.cl=S.cl||{};if(clJn(c)==='open'){S.clan=v;S.cw=null;for(const k in S.cl)delete S.cl[k];render();return toast('Ты в клане «'+c.n+'»',{ic:'team',go:route()[0]==='clans'&&!route()[1]?null:['К войне','#/clans']})}S.cl[v]?delete S.cl[v]:S.cl[v]=1;render();toast(S.cl[v]?'Заявка в клан отправлена':'Заявка отозвана')})}
};
const FNX={askid(f,g){const v=f.i.value.trim(),go=U.idGo;if(nbId(g).num)S.pid[g]=v;else{nb().id=nb().id||{};nb().id[g]=v}U.idGo=null;closeSheet();go&&go()},nbid(f,g){const v=f.i.value.trim();if(nbId(g).num)S.pid[g]=v;else{nb().id=nb().id||{};nb().id[g]=v}render();toast('Сохранили')}};

/* ---------- сценарии ---------- */
{const i=SCN.length,b={cups:true,rec:true};SCN.push(
 {n:'Первые шаги, гость',r:'guest',...b,set(){S.nb={}}},
 {n:'Первые шаги, после входа',r:'solo',...b,set(){S.nb={on:1};S.pid={}}},
 {n:'Первые шаги, награда',r:'solo',...b,set(){S.nb={on:1};S.pid={pubg:'5123456789'};S.join={open:'joined'}}},
 {n:'Напоминание за 30 минут',r:'captain',...b,set(){S.full=true;S.join={winter:'joined'};S.line={winter:['Vektor','Mirra','Osk','Kite']};S.mrd={id:'winter',t:Date.now()+1794e3}}},
 {n:'Напоминание за 5 минут',r:'solo',...b,set(){S.join={open:'ready'};S.mrd={id:'open',t:Date.now()+297e3}}},
 {n:'Клановая война, участник',r:'member',...b,go:'#/clans'},
 {n:'Клановая война, без клана',r:'solo',...b,go:'#/clans',set(){S.clan=0}},
 {n:'Рейтинг кланов, участник',r:'member',...b,go:'#/clans/top'});
SG.push(['Первые шаги и напоминания',[1,2,3,4,5,6,7,8].map(x=>i+x)])}
