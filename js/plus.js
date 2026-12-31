/* RYVE ARENA v82: карточка игрока, страница команды и бои, прогнозы на клановые войны, итоги месяца, напоминание в Telegram.
   Состояние: S.tb назначенный бой, S.tbh сыгранные бои, S.tbi входящий вызов, S.cp прогнозы, S.cpr награда за прошлые прогнозы. */
'use strict';

/* ---------- карточка игрока ---------- */
/* уровень карточки растёт вместе с рейтингом */
const PCT=[[1650,'Элита','#CEFF43','#31450B'],[1450,'Золото','#FFD66B','#4A3208'],[1250,'Серебро','#D5DEEA','#2B3442'],[0,'Бронза','#F0A877','#46240F']];
const pcTier=r=>PCT.find(t=>r>=t[0]);
/* кадр: точка, вокруг которой стоит герой, и доля высоты картинки, которую берём */
const PCI={pubg:['hero/pubg.webp',.862,.5,1],cs2:['cups/cs-gaz.webp',.6,.5,1],dota:['cups/dota-legion.webp',.625,.5,1]};
const PCS={'В тройке':'В тройке','Устранений за матч':'Устранения','Урон за матч':'Урон','Среднее место':'Место','Победы':'Победы','В голову':'В голову','Убийств за матч':'Убийства','Смертей за матч':'Смерти'};
const tmTag=n=>{const t=tmOf(n);return t||null};
function pcData(n,g){if(!GAMES[g]||!gmOn(g))return null;const h=pHist(n,g);if(!h.length)return null;const on=pmOn(n,g),r=pRate(n,g),t=on?PCT[3]:pcTier(r);
 return{card:1,n,g:g,ti:'Карточка игрока',big:on?h.length+'/'+PM:nf(r),lab:on?'стартовые':'рейтинг',tier:on?'Новый игрок':'Уровень '+lvOf(r).n,c:t[2],c2:t[3],tm:tmTag(n),st:pKpi(n,g).map(k=>[PCS[k[0]]||k[0],kv(k)]),aw:pAw(n).filter(a=>a.on).slice(0,3),fm:h.slice(0,8).reverse().map(x=>[x.p||(x.w?'В':'П'),x.ok]),img:PCI[g][0],
 say:`${n}, ${gmO(g).n}: ${on?'стартовые матчи':'рейтинг '+nf(r)} на RYVE ARENA`,to:'#/player/'+encodeURIComponent(n)+'/'+g,gl:n===me()?myG().filter(k=>GAMES[k]):[]}}
const pcPath=(x,X,Y,w,h)=>{const c=w*.13,r=w*.055;x.beginPath();x.moveTo(X+r,Y);x.lineTo(X+w-r,Y);x.quadraticCurveTo(X+w,Y,X+w,Y+r);x.lineTo(X+w,Y+h-c);x.lineTo(X+w-c,Y+h);x.lineTo(X+c,Y+h);x.lineTo(X,Y+h-c);x.lineTo(X,Y+r);x.quadraticCurveTo(X,Y,X+r,Y);x.closePath()};
const pcF=w=>n=>`${w} ${n}px Onest, system-ui, sans-serif`;
const pcGl=(x,g,X,Y,z,c)=>{if(!GLG[g])return;x.save();x.translate(X,Y);x.scale(z/24,z/24);x.fillStyle=c;x.fill(new Path2D(GLG[g]));x.restore()};
/* сама карточка: ширина w, высота w*1.45 */
function pcCard(x,d,a,X,Y,w){const h=w*1.45,u=w/620,F=pcF,ah=h*.6;x.save();pcPath(x,X,Y,w,h);x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=60*u;x.shadowOffsetY=24*u;x.fillStyle='#0B0D10';x.fill();x.restore();x.save();pcPath(x,X,Y,w,h);x.clip();
 const bg=x.createLinearGradient(X,Y,X+w,Y+h);bg.addColorStop(0,d.c2);bg.addColorStop(.75,'#0B0D10');x.fillStyle=bg;x.fillRect(X,Y,w,h);
 if(a.art){const p=PCI[d.g],sh=a.art.height*p[3],sw=sh*w/ah,sx=Math.max(0,Math.min(a.art.width-sw,a.art.width*p[1]-sw*.62)),sy=(a.art.height-sh)*p[2];x.drawImage(a.art,sx,sy,sw,sh,X,Y,w,ah)}
 const L=x.createLinearGradient(X,0,X+w*.62,0);L.addColorStop(0,'rgba(8,10,13,.86)');L.addColorStop(1,'rgba(8,10,13,0)');x.fillStyle=L;x.fillRect(X,Y,w,ah);
 const D=x.createLinearGradient(0,Y+ah*.5,0,Y+ah);D.addColorStop(0,'rgba(11,13,16,0)');D.addColorStop(1,'rgba(11,13,16,1)');x.fillStyle=D;x.fillRect(X,Y+ah*.5,w,ah*.5+1);
 x.fillStyle='#0B0D10';x.fillRect(X,Y+ah,w,h-ah);const T=x.createLinearGradient(0,Y+ah,0,Y+h);T.addColorStop(0,'rgba(0,0,0,0)');T.addColorStop(1,d.c2);x.globalAlpha=.75;x.fillStyle=T;x.fillRect(X,Y+ah,w,h-ah);x.globalAlpha=1;
 const P=X+44*u;x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle=d.c;const b=rcFit(x,d.big,w*.4,96*u,40*u,F(800));x.font=F(800)(b[1]);x.fillText(b[0],P-4*u,Y+128*u);x.fillStyle='rgba(255,255,255,.82)';x.font=F(500)(27*u);x.fillText(d.lab,P,Y+166*u);
 pcGl(x,d.g,P,Y+196*u,58*u,'#fff');if(d.tm)rcCrest(x,d.tm,P-4*u,Y+280*u,72*u);
 x.textAlign='center';const cx=X+w/2,N=rcFit(x,d.n,w-88*u,74*u,30*u,F(800));x.font=F(800)(N[1]);x.fillStyle='#fff';x.fillText(N[0],cx,Y+ah+18*u);
 x.font=F(600)(27*u);x.fillStyle=d.c;x.fillText(d.tm?d.tm.n+', '+d.tier.toLowerCase():d.tier,cx,Y+ah+60*u);
 x.fillStyle='rgba(255,255,255,.16)';x.fillRect(X+44*u,Y+ah+88*u,w-88*u,2*u);
 const cw_=(w-60*u)/d.st.length;d.st.forEach((s,i)=>{const q=X+30*u+cw_*(i+.5);x.fillStyle='#fff';const v=rcFit(x,s[1],cw_-14*u,42*u,18*u,F(700));x.font=F(700)(v[1]);x.fillText(v[0],q,Y+ah+146*u);x.fillStyle='rgba(255,255,255,.72)';const l=rcFit(x,s[0],cw_-8*u,23*u,13*u,F(500));x.font=F(500)(l[1]);x.fillText(l[0],q,Y+ah+182*u)});
 const mz=66*u,mg=18*u,mw=d.aw.length*mz+(d.aw.length-1)*mg;d.aw.forEach((m,i)=>pcMed(x,m,cx-mw/2+i*(mz+mg),Y+ah+206*u,mz));
 if(!d.aw.length&&d.fm){const z=50*u,q=10*u,fw=d.fm.length*(z+q)-q;d.fm.forEach((m,i)=>{const a=cx-fw/2+i*(z+q),b=Y+ah+216*u;x.beginPath();x.roundRect(a,b,z,z,14*u);x.fillStyle=m[1]?d.c:'rgba(255,255,255,.1)';x.fill();x.font=F(700)(24*u);x.fillStyle=m[1]?'#0B0D10':'rgba(255,255,255,.8)';x.fillText(m[0],a+z/2,b+z/2+8.500*u)})}
 if(a.lg){const lh=13*u,lw=lh*14.209;x.globalAlpha=.9;x.drawImage(a.lg,cx-lw/2,Y+h-38*u,lw,lh);x.globalAlpha=1}
 x.restore();pcPath(x,X+3*u,Y+3*u,w-6*u,h-6*u);const E=x.createLinearGradient(X,Y,X+w,Y+h);E.addColorStop(0,d.c);E.addColorStop(.45,d.c+'55');E.addColorStop(1,d.c);x.strokeStyle=E;x.lineWidth=6*u;x.stroke()}
const PCM={1:['#C98A5B','#3A2214'],2:['#C9D3DF','#29313C'],3:['#F6D26B','#3F2E08']};
function pcMed(x,m,X,Y,z){const c=PCM[m.t]||PCM[1];x.save();x.translate(X,Y);x.scale(z/64,z/64);x.fillStyle=c[1];x.fill(new Path2D('M32 2l27 15.500v31L32 68 5 48.500v-31z'));x.strokeStyle=c[0];x.lineWidth=3;x.stroke(new Path2D('M32 4l25 14.500v29.500L32 65.500 7 48v-29.500z'));x.translate(18,21);x.scale(28/24,28/24);x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(P[m.ic]));x.restore()}
async function pcDraw(d,f){const only=f==='cd',[W,H]=only?[620,899]:RCF[f].slice(1),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');try{await Promise.all([500,600,700,800].map(w=>document.fonts.load(w+' 60px Onest','Ая1')))}catch(e){}
 const[art,lg]=await Promise.all([rcImg(IMG+d.img),rcImg(IMG+'brand/logo-3.svg')]),a={art,lg};if(only){pcCard(x,d,a,8,8,604);return c}
 x.fillStyle='#07080A';x.fillRect(0,0,W,H);if(art){const k=Math.max(W/art.width,H/art.height)*1.15,w=art.width*k,h=art.height*k,q=Math.max(W-w,Math.min(0,W/2-w*PCI[d.g][1]));x.save();x.filter='blur(34px)';x.globalAlpha=.55;x.drawImage(art,q,(H-h)/2,w,h);x.restore()}
 const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.6);g.addColorStop(0,d.c2+'AA');g.addColorStop(1,'rgba(7,8,10,.92)');x.fillStyle=g;x.fillRect(0,0,W,H);
 if(f==='wd'){pcCard(x,d,a,W-56-440,(H-638)/2,440);if(lg)x.drawImage(lg,56,56,26*14.209,26);x.textBaseline='alphabetic';let y=H-64;const F=pcF,m=W-56*3-440;d.st.slice(0,3).forEach((s,i)=>{x.fillStyle='#ADB1B9';x.font=F(500)(22);x.fillText(s[0],56+i*m/3,y-46);x.fillStyle='#fff';x.font=F(700)(36);x.fillText(s[1],56+i*m/3,y)});y-=116;x.fillStyle='rgba(255,255,255,.16)';x.fillRect(56,y+22,m,2);x.fillStyle=d.c;x.font=F(700)(32);x.fillText(d.tier+', '+gmO(d.g).n,56,y-14);const n=rcFit(x,d.n,m,120,40,F(800));x.fillStyle='#fff';x.font=F(800)(n[1]);x.fillText(n[0],52,y-66)}
 else if(f==='st'){const w=840;pcCard(x,d,a,(W-w)/2,300,w);if(lg)x.drawImage(lg,(W-34*14.209)/2,150,34*14.209,34);x.textAlign='center';x.fillStyle='rgba(255,255,255,.85)';x.font=pcF(600)(40);x.fillText('Моя карточка на RYVE ARENA'.replace(/^Моя карточка/,d.n===me()?'Моя карточка':'Карточка игрока'),W/2,1650)}
 else pcCard(x,d,a,(W-690)/2,(H-1000)/2,690);
 return c}
/* маленькая карточка в профиле: рисуем один раз и держим до изменения данных */
const PCU={};
function pcThumb(n,g){const d=pcData(n,g);if(!d)return'';const k=[n,g,d.big,d.tm&&d.tm.n,d.st.map(s=>s[1]).join()].join('|');if(!PCU[k]){PCU[k]='…';pcDraw(d,'cd').then(c=>c.toBlob(b=>{PCU[k]=b?URL.createObjectURL(b):'-';render()})).catch(()=>PCU[k]='-')}
 return PCU[k].length>1?`<img src="${PCU[k]}" alt="">`:'<span class="sk"></span>'}
/* две плитки в профиле: карточка и итоги месяца */
function pfExtra(g){const a=GAMES[g]&&pHist(me(),g).length?`<button class="card pxt" data-a="rc" data-v="card|${g}|${esc(me())}"><span class="pxt-i">${pcThumb(me(),g)}</span><span class="g"><b>Карточка игрока</b><small>Покажи её друзьям</small></span>${ic('r')}</button>`:'',m=moOn()&&moData(),b=m?`<button class="card pxt pmo" data-a="mo"><span class="pxt-i pmo"><b class="num">${m.n}</b><i>${plw(m.n,'матч','матча','матчей')}</i></span><span class="g"><b>${m.ti}</b><small>Лучший матч, рейтинг и напарник</small></span>${ic('r')}</button>`:'';return a||b?`<div class="pfx ${a&&b?'':'one'}">${a}${b}</div>`:''}

/* ---------- составы команд ---------- */
const TMX=['Raze','Juno','Volk','Pixel','Wisp','Grim','Tasha','Knox','Onyx','Bolt','Zorn','Lynx','Skye','Rook','Arma','Sid','Faye','Cobalt','Umbra','Dart','Mint','Falk','Zephyr','Koda','Rizo','Atlas','Lyra','Bask','Toma','Vexa','Crow','Senna','Yuki','Milo','Haze','Karat','Brim','Sonny','Asta','Pavo','Dex','Runa','Gleb','Timo','Wren','Zara','Hawk','Nils','Opal','Jett','Kiro','Vesna','Orin','Blaze','Tuman','Nyx','Selim','Ruta','Ozzy','Fenn','Larsa','Gusto','Tikva','Polar','Marlo','Sever','Quinn','Drift','Elan','Bruno','Zlata','Cinder','Hugo','Rem'];
const TMR={valorant:['Капитан','Дуэлянт','Контроллер','Инициатор','Страж'],pubg:['Капитан','Штурмовик','Снайпер','Поддержка'],cs2:['Капитан','AWP','Энтри','Люркер','Поддержка'],dota:['Капитан','Керри','Мидер','Оффлейн','Пятая позиция'],ml:['Капитан','Лес','Мид','Верхняя линия','Поддержка'],lol:['Капитан','Лес','Мид','Верхняя линия','Поддержка'],ow2:['Капитан','Танк','Урон','Танк','Поддержка']};
const tmR=g=>TMR[g]||['Капитан','Штурмовик','Снайпер','Поддержка','Разведчик'];
let TMM=null;
/* каждый игрок состоит только в одной команде; те, кто ищет команду, сюда не попадают */
function tmMem(t){if(!TMM){const no=new Set([...PLAYERS.map(p=>p.n),...MINE.m.map(m=>m[0]),'Kite']),pool=[...new Set([...NICKS,...LDN,...TMX])].filter(n=>!no.has(n));const o={};let i=0;for(const x of TEAMS){const r=tmR(x.g).filter(q=>q==='Капитан'||q!==x.need);o[x.id]=Array.from({length:x.size-x.seats},(_,k)=>[pool[i++]||'Игрок '+i,x.need==='Капитан'?tmR(x.g)[k+1]:r[k]||tmR(x.g)[k],['#334155','#3F4A5E','#2F3B4D','#475569'][k%4]])}TMM=o}return TMM[t.id]||[]}
/* команда игрока: своя или из поиска */
const tmOf=n=>n===me()?inTeam()?MINE:null:(MINE.m.some(m=>m[0]===n)&&!S.kick[n]&&!S.tnew)||n==='Kite'&&S.full?MINE:TEAMS.find(t=>tmMem(t).some(m=>m[0]===n))||null;
const tmId=t=>t===MINE?'my':t.id, tmBy=id=>id==='my'?MINE:TEAMS.find(t=>t.id===id), tmG=t=>t===MINE?'pubg':t.g;
const tmA=(t,c='')=>`<a class="pnm ${c}" href="#/teams/${tmId(t)}">${t.n}</a>`;
const tmSk=t=>({'Опытные':.72,'Средний':.5,'Новички':.26}[t===MINE?'Средний':t.lv])+(lgR(tmId(t)+'q')-.5)*.14;

/* ---------- история команды ----------
   Бои считаются от пары команд, поэтому у обеих сторон счёт и дата совпадают */
const TBP=[['Склад','40'],['Руины','40'],['Библиотека','40']];
const TBM={valorant:['Bind','Haven','Ascent','Split'],ml:['Land of Dawn']},tb13=g=>g==='cs2'||g==='valorant',tbMap=(g,k)=>{const l=PMAP[g]||TBM[g]||['Матч команд'];return l[lgH(k+'m')%l.length]};
function tbPair(a,b){const s=[tmId(a),tmId(b)].sort(),g=tmG(a),o=[],n=g==='pubg'?1+lgH(s.join()+'n')%2:3;for(let i=0;i<n;i++){const k=s.join('|')+i,first=tmBy(s[0]),sec=tmBy(s[1]),w=lgR(k+'w')<.5+(tmSk(first)-tmSk(sec))*.9,hi=g==='pubg'?40:tb13(g)?13:2,lo=g==='pubg'?21+lgH(k+'l')%17:tb13(g)?4+lgH(k+'l')%8:lgH(k+'l')%2,off=-(3+i*17+lgH(k+'d')%15);o.push({t:'b',off,map:g==='pubg'?TBP[lgH(k+'m')%3][0]:tbMap(g,k),r:{[s[0]]:w?hi:lo,[s[1]]:w?lo:hi}})}return o.map(x=>({t:'b',off:x.off,map:x.map,op:b,a:x.r[tmId(a)],b:x.r[tmId(b)],w:x.r[tmId(a)]>x.r[tmId(b)]}))}
const TCN={pubg:['Вечер сквадов','Снежный старт','Ночной сквад','Турнир выходного дня'],cs2:['Турнир пятёрок','Clutch Night','Осенний турнир'],dota:['Aegis Weekend','Турнир пяти','Осенний турнир']};
const tcN=g=>TCN[g]||CUPS.filter(c=>c.g===g&&!/^1/.test(c.f)).map(c=>c.n).slice(0,3);
/* недавние бои на сайте идут первыми */
const tbDone=id=>(S.tbh||[]).filter(x=>id==='my'||x.op===id).map(x=>({t:'b',off:dayOff(x.d),map:x.map,op:id==='my'?tmBy(x.op):MINE,a:id==='my'?x.a:x.b,b:id==='my'?x.b:x.a,w:id==='my'?x.a>x.b:x.b>x.a,re:1}));
function tmHist(t){const id=tmId(t),g=tmG(t);if(id==='my'&&S.tnew)return tbDone(id);const o=[...TEAMS.filter(x=>x.g===g),...(g==='pubg'&&!S.tnew?[MINE]:[])].filter(x=>x!==t).flatMap(x=>tbPair(t,x));
 tcN(g).forEach((c,i)=>{const k=id+c;if(t.lv==='Новички'&&i>1)return;const mx=g==='pubg'?16:8,p=1+Math.floor(Math.pow(lgR(k),.75+tmSk(t)*1.7)*mx);o.push({t:'c',off:-(6+i*13+lgH(c)%6),cup:c,p,mx,k:g==='pubg'?4+lgH(k+'k')%19:0})});
 return[...tbDone(id),...o.sort((a,b)=>b.off-a.off)]}
const tmRate=t=>Math.round(1000+tmSk(t)*820+tbDone(tmId(t)).reduce((s,x)=>s+(x.w?18:-14),0));
const tmTop=g=>[...TEAMS.filter(x=>x.g===g),...(g==='pubg'?[MINE]:[])].sort((a,b)=>tmRate(b)-tmRate(a));
const tmKpi=t=>{const h=tmHist(t),b=h.filter(x=>x.t==='b'),w=b.filter(x=>x.w).length;return[['Рейтинг',nf(tmRate(t))],b.length?['Победы в боях',Math.round(w/b.length*100)+'%']:['Лучшее место',Math.min(...h.map(x=>x.p||99))+''],['Сыграно',h.length+''],['Призовые места',h.filter(x=>x.t==='c'&&x.p<4).length+'']]};
const tmOk=x=>x.t==='c'?x.p<4:x.w;
const tmRow=(x,i)=>`<li data-key="th${i}"><span class="pr0 num ${tmOk(x)?'w':''}">${x.t==='c'?'#'+x.p:x.a+':'+x.b}</span><span class="g"><b>${x.t==='c'?x.p===1?'Победа в турнире':x.p+'-е место из '+x.mx:`${x.w?'Победа над':'Поражение от'} ${tmA(x.op)}`}</b><small>${x.t==='c'?x.cup:'Бой команд, '+x.map}, ${x.off===0?'сегодня':dm(x.off)}</small></span>${x.k?`<span class="pr1 num">${x.k}<small>устр.</small></span>`:''}</li>`;
const tmStat=t=>{if(NET)return'';const h=tmHist(t),A=U.thA;if(!h.length)return`<section class="card pane tmz"><h2>История матчей</h2><p class="note">Первый бой или турнир появится здесь.</p></section>`;return`<section class="card pane"><div class="phd"><h2>Результаты</h2><div class="pfm" role="img" aria-label="Последние матчи">${h.slice(0,8).reverse().map(x=>`<i class="num ${tmOk(x)?'w':''}">${x.t==='c'?x.p:x.w?'В':'П'}</i>`).join('')}</div></div><dl class="pkp">${tmKpi(t).map(k=>`<div><dt>${k[0]}</dt><dd class="num">${k[1]}</dd></div>`).join('')}</dl></section>
 <section class="card pane"><h2>История матчей</h2><ul class="list phl">${(A?h:h.slice(0,6)).map(tmRow).join('')}</ul>${h.length>6?`<button class="b w" style="margin-top:14px" data-a="tha">${A?'Свернуть':'Показать все '+h.length}</button>`:''}</section>`};
const tmTro=t=>{if(NET)return'';const l=tmHist(t).filter(x=>x.t==='c'&&x.p<4).sort((a,b)=>a.p-b.p||b.off-a.off);return`<section class="card pane"><h2>Трофеи</h2>${l.length?`<ul class="tro">${l.map(x=>`<li>${med({ic:x.p===1?'crown':'cup',t:4-x.p,on:1})}<span class="g"><b>${x.p}-е место</b><small>${x.cup}, ${dm(x.off)}</small></span></li>`).join('')}</ul>`:'<p class="note">Войдите в тройку турнира, и награда останется здесь.</p>'}</section>`};

/* ---------- страница чужой команды ---------- */
const tmCan=t=>secOn('battles')&&t.g==='pubg'&&inTeam();
function tmCta(t){const b=S.tb,my=b&&b.op===t.id;return`${tmCan(t)?my?`<a class="b go" href="${b.s==='ok'?'#/match/t-'+t.id:'#/teams/my'}">${ic(b.s==='ok'?'swords':'clock')}${b.s==='ok'?'К бою':'Ждём ответа'}</a>`:`<button class="b go" data-a="tbn" data-v="${t.id}">${ic('swords')}Вызвать на бой</button>`:''}${inTeam()?'':S.applied[t.id]?`<button class="b on" data-a="unapply" data-v="${t.id}">${ic('ok')}Заявка отправлена</button>`:`<button class="b go" data-a="apply" data-v="${t.id}">Подать заявку</button>`}<button class="ib box" data-a="share" data-v="#/teams/${t.id}" aria-label="Скопировать ссылку на команду">${ic('copy')}</button>`}
/* твоя команда рядом с соперником */
function tmVs(t){if(NET||!(t.g==='pubg'&&inTeam()))return'';const a=tmKpi(MINE),b=tmKpi(t),m=tmHist(MINE).filter(x=>x.op===t),w=m.filter(x=>x.w).length,N=s=>parseInt(s.replace(/\s/g,''));return`<section class="card pane pcm"><h2>Вы и ${t.n}</h2><div class="pcm-h">${crest(MINE)}<span>${m.length?`Личные встречи <b class="num">${w}:${m.length-w}</b>`:'Ещё не встречались'}</span>${crest(t)}</div>${a.map((x,i)=>{const c=N(x[1])-N(b[i][1]);return`<div class="pcm-r"><b class="num ${c>0?'w':''}">${x[1]}</b><span>${x[0]}</span><b class="num ${c<0?'w':''}">${b[i][1]}</b></div>`}).join('')}</section>`}
function teamPage(id){const t=TEAMS.find(t=>t.id===id);if(!t||!gmOn(t.g))return`<div style="margin-top:26px">${empty('brand/team-search-empty.webp','Команда не найдена','Возможно, её распустили или в ссылке опечатка','<a class="b go" href="#/teams">Все команды</a>')}</div>`;
 const m=tmMem(t),pl_=tmTop(t.g).indexOf(t)+1;return`<section class="card tph" style="--a:${t.c[0]};--z:${t.c[1]}"><a class="ib box" href="${U.tBack||'#/teams'}" aria-label="Назад">${ic('l')}</a>${crest(t,'l')}<div class="tph-n"><h1>${t.n}</h1><p>${gi(t.g)}${gname(t.g)}${!NET&&tmTop(t.g).length>1?`, ${pl_}-е из ${tmTop(t.g).length}`:''}</p></div><div class="row">${tmCta(t)}</div></section>
 <div class="two pfw"><div><section class="card pane"><div class="phd"><h2>Состав</h2><span class="note num">${m.length} из ${t.size}</span></div><ul class="list">${m.map(x=>`<li>${ini(x[0],x[2])}<span class="g">${pn(x[0],t.g)}<small>${x[1]}</small></span></li>`).join('')}<li><span class="in fr">${ic('plus')}</span><span class="g">${pl(t.seats,'свободное место','свободных места','свободных мест')}<small>Нужен ${needT(t.need)}</small></span></li></ul></section>${tmStat(t)}</div>
 <aside><section class="card pane"><h2>О команде</h2><p style="margin-bottom:14px">${t.about}</p><dl class="kv okv">${[['Играют','с '+t.at+' МСК'],['Уровень',t.lv],['Микрофон',t.mic?'Нужен':'Необязательно'],['Капитан',m[0][1]==='Капитан'?m[0][0]:'Ищут']].map(x=>`<div><dt>${x[0]}</dt><b>${x[1]}</b></div>`).join('')}</dl></section>${tmVs(t)}${tmTro(t)}</aside></div>`}

/* ---------- бой команд ---------- */
const tbF=b=>b.bo===3?'До двух побед':'Один бой до 40', tbAt=b=>{const[y,m,d]=b.d.split('-').map(Number),[h,i]=b.at.split(':').map(Number);return Date.UTC(y,m-1,d,h-3,i)};
const dayK=o=>{const d=dayAt(o),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const tbWhen=b=>`${dl(dayOff(b.d))}, ${b.at} МСК`;
/* прошедший бой, который никто не сыграл, снимаем */
const tbNow=()=>{const b=S.tb;if(b&&tbAt(b)<Date.now()-108e5&&!((S.mt['t-'+b.op]||{}).s>0)){S.tb=null;return null}return b||null};
/* входящий вызов: у капитана без назначенного боя */
const tbInc=()=>{if(S.role!=='captain'||S.gave||S.tnew||!secOn('battles')||tbNow()||S.tbi==='no')return null;return{op:'black',d:dayK(1),at:'21:00',bo:1}};
function tbCtx(id){const op=id.slice(2),t=TEAMS.find(t=>t.id===op);if(!t||!inTeam())return null;const b=S.tb&&S.tb.op===op&&S.tb.s==='ok'?S.tb:(S.tbh||[]).find(x=>x.op===op);if(!b)return null;const m=tmMem(t);
 return{tb:b,t,j:'ready',op:t.n,cp:(m.find(x=>x[1]==='Капитан')||m[0])[0],opc:t.c[1],bo:b.bo,back:'#/teams/my',c:{id,g:'pubg',n:'Бой с '+t.n,f:'4×4',at:b.at,off:dayOff(b.d),len:tbF(b),map:b.bo===3?'Склад, Руины, Библиотека':'Склад',img:'cups/squad.webp',c:8,max:8,prize:''}}}
function tbDoneNow(X,m){const w=m.a>m.b;S.tbh=S.tbh||[];S.tbh.unshift({op:X.t.id,a:m.a,b:m.b,d:dayOff(X.tb.d)>0?dayK(0):X.tb.d,at:X.tb.at,bo:X.tb.bo,map:X.bo===3?'до двух побед':'Склад'});S.tb=null;return w}
const tbRes=(X,m)=>{const w=m.a>m.b;return`<h2>${w?'Победа':'Поражение'} ${m.a}:${m.b}</h2><p class="note">Рейтинг команды ${w?'+18':'−14'}, сейчас ${nf(tmRate(MINE))}.</p><a class="b go w" href="#/teams/my">К команде</a>${S.role==='captain'?`<button class="b w" style="margin-top:8px" data-a="tbn" data-v="${X.t.id}">${ic('swords')}${w?'Сыграть ещё':'Предложить реванш'}</button>`:''}${rcB('duel|'+X.c.id,'Поделиться счётом','w rcw')}`};
const tbMaps=X=>(X.bo===3?TBP.map((x,i)=>[`Карта ${i+1}: ${x[0]}`,i===2?'если счёт 1:1':'до 40 устранений']):[['Склад','до 40 устранений']]);
const tbScore=(f,X)=>{const a=+f.a.value.replace(/\D/g,''),b=+f.b.value.replace(/\D/g,''),hi=Math.max(a,b),lo=Math.min(a,b),bad=X.bo===3?hi!==2||lo>1:hi!==40||lo>39;if(bad)$('.err',f).textContent=X.bo===3?'Бой идёт до двух побед: 2:0 или 2:1':'Бой идёт до 40 устранений, у победителя должно быть 40';return!bad};
/* полоса боя на странице своей команды */
function tbPane(){if(!secOn('battles'))return'';const b=tbNow(),i=tbInc(),cap=S.role==='captain'&&!S.gave;if(b){const t=tmBy(b.op),ok=b.s==='ok';return`<section class="card pane tbp" data-key="tbp"><div class="tbv">${crest(MINE)}<div><small>${ok?'Бой назначен':'Ждём ответа'}</small><b>${MINE.n} и ${t.n}</b><p>${tbWhen(b)}, ${tbF(b).toLowerCase()}</p></div>${crest(t)}</div><div class="row">${ok?`<a class="b go" href="#/match/t-${b.op}">К матчу</a>`:''}${cap?`<button class="b" data-a="tbq">${ok?'Отменить бой':'Отозвать вызов'}</button>`:''}</div></section>`}
 if(i){const t=tmBy(i.op);return`<section class="card pane tbp" data-key="tbp"><div class="tbv">${crest(t)}<div><small>Вас вызывают на бой</small><b>${tmA(t)}</b><p>${tbWhen(i)}, ${tbF(i).toLowerCase()}</p></div></div><div class="row"><button class="b go" data-a="tby">Принять</button><button class="b" data-a="tbn" data-v="${i.op}">Другое время</button><button class="b" data-a="tbx">Отказаться</button></div></section>`}
 return`<section class="card pane tbp no" data-key="tbp"><div class="tbv"><span class="tbi">${ic('swords')}</span><div><b>Проверьте себя в бою</b><p>${cap?'Выбери соперника, время и формат':'Соперника выбирает капитан'}</p></div></div>${cap?'<div class="row"><button class="b go" data-a="tbl">Найти соперника</button></div>':''}</section>`}
const TBT=['18:00','19:00','20:00','21:00','22:00'];
function tbDraw(){const v=U.tbn,t=tmBy(v.op),D=[0,1,2,3,4,5].filter(o=>TBT.some(at=>tbAt({d:dayK(o),at})>Date.now()+36e5)).slice(0,5);if(v.o>D.at(-1)&&v.o<8)D[4]=v.o;if(!D.includes(v.o))v.o=D[0];const T=TBT.filter(at=>tbAt({d:dayK(v.o),at})>Date.now()+36e5);if(!T.includes(v.at))v.at=T.includes(t.at)?t.at:T.at(-1);const y=sheet.open?sheet.scrollTop:0,B=(k,l)=>`<div class="tbo">${l.map(([x,n])=>`<button data-a="tbs" data-v="${k}|${x}" aria-pressed="${v[k]==x}">${n}</button>`).join('')}</div>`;
 open_('Вызвать на бой',`<div class="tbv">${crest(MINE)}<div><b>${MINE.n} и ${t.n}</b><p>4 на 4, PUBG Mobile</p></div>${crest(t)}</div><h3>День</h3>${B('o',D.map(o=>[o,o===0?'Сегодня':o===1?'Завтра':wd(o)+', '+dayAt(o).getDate()]))}<h3>Время, МСК</h3>${B('at',T.map(x=>[x,x]))}<h3>Формат</h3>${B('bo',[[1,'Один бой до 40'],[3,'До двух побед']])}<button class="b go w" style="margin-top:20px" data-a="tbgo">Отправить вызов</button><p class="note" style="margin-top:10px">Капитан ответит в течение дня. Бой бесплатный и меняет рейтинг обеих команд.</p>`);sheet.scrollTop=y}

/* ---------- прогнозы на войну кланов ---------- */
const CPB=10, CPM=5, CPL=[['0','До 25'],['1','26–75'],['2','Больше 75']]; /* бонусы за победителя и за перевес */
const cp=()=>S.cp=S.cp||{};
/* доля голосов: толпа смотрит на счёт */
const cpPc=(a,b)=>{const x=cwSum(a),y=cwSum(b),v=cp()[a],h=Math.round(140+lgR(a)*380),n=h+(v?1:0),q=Math.round(h*Math.max(.2,Math.min(.8,.5+(x-y)/170+(lgR(a+b)-.5)*.12)))+(v&&v.w===a?1:0);return[Math.round(q/n*100),n]};
const cpMine=a=>{const m=myClan();return m&&(m===a||m===cwOp(a))?m:null};
/* завершённые войны: через двое суток подводим итог и копим награду */
function cpEnd(){if(guest())return;const c=cp();for(const k in c){const v=c[k];if(!v.t||Date.now()-v.t<1728e5)continue;const o=cwOp(k),l=cwSum(k)>=cwSum(o)?k:o,w=lgR(k+v.t)<.72?l:l===k?o:k,m=lgH(k+'m'+v.t)%3,r=S.cpr=S.cpr||{n:0,k:0,b:0};r.k++;if(v.w===w){r.n++;r.b+=CPB+(v.m===String(m)?CPM:0)}delete c[k]}}
function cpCard(p,big){const[a,b]=p,A_=cwC(a),B_=cwC(b),v=cp()[a],[pc,n]=cpPc(a,b),m=cpMine(a),bt=(c,q)=>`<button data-a="cpv" data-v="${a}|${c.id}" aria-pressed="${!!v&&v.w===c.id}"${m&&m!==c.id?' disabled':''}>${v?`<i style="width:${q}%"></i>`:''}${crest(c)}<b>${c.n}</b>${v?`<span class="num">${q}%</span>`:''}</button>`;
 return`<section class="card ${big?'pane':''} cpc" data-key="cp-${a}"><div class="cpc-h"><h2>${big?'Кто победит?':`<b class="num">${cwSum(a)}:${cwSum(b)}</b>`}</h2><small class="num">${pl(n,'голос','голоса','голосов')}</small></div><div class="cpo">${bt(A_,pc)}${bt(B_,100-pc)}</div>${v?`<div class="cpm"><small>С каким перевесом? Ещё +${CPM}</small><div class="seg">${CPL.map(([k,t])=>`<button data-a="cpg" data-v="${a}|${k}" aria-pressed="${v.m===k}">${t}</button>`).join('')}</div></div>`:big||m?`<p class="note">${m?'Участники голосуют только за свой клан.':`Угадаешь, получишь ${bonW(CPB)}. Приём до начала решающего боя.`}</p>`:''}</section>`}
const cpRes=()=>{const r=S.cpr;return r&&!guest()?`<section class="card cpr">${ic(r.b?'gift':'eye')}<div class="g"><b>${r.n?`Угадано ${r.n} из ${r.k}`:'В этот раз не угадано'}</b><small>${r.b?'Награда за прошлые войны':'Новая неделя, новые войны'}</small></div><button class="b ${r.b?'go':''}" data-a="cpget">${r.b?'Забрать '+bonW(r.b):'Понятно'}</button></section>`:''};
const cpPage=()=>`${cpRes()}<div class="cpi"><p>Угадай победителя войны и получи ${bonW(CPB)}. Участвовать можно и без клана.</p><span class="note">Приём ещё ${cdUI(cwFin())}</span></div><div class="cpg">${CWPR.filter(p=>clDiv(p[0])===clDiv(cwId())).map(p=>cpCard(p)).join('')}</div><p class="note cpn">Голос бесплатный, ставок и покупок нет. Изменить выбор можно до начала решающего боя. Верные прогнозы идут в награду «Провидец».</p>`;

/* ---------- итоги месяца ---------- */
const MNP=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'], MNG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const moOn=()=>!guest()&&secOn('recap');
/* на главной итоги видны с 25 по 7 число */
const fyMo=()=>{const d=dayAt(0).getDate();return d>=25||d<=7};
/* с 25 числа показываем текущий месяц, раньше прошлый */
function moData(){const d=dayAt(0),cur=d.getDate()>=25,hi=cur?0:-d.getDate(),fst=new Date(d.getFullYear(),d.getMonth()-(cur?0:1),1),lo=-Math.round((d-fst)/864e5),M=fst.getMonth();
 const by=myG().filter(g=>GAMES[g]).map(g=>[g,pHist(me(),g).filter(x=>x.off<=hi&&x.off>=lo)]).filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length);if(!by.length)return null;
 const all=by.flatMap(([g,l])=>l.map(x=>Object.assign({g},x))),n=all.length,[g,l]=by[0],sc=x=>x.p?(20-x.p)*3+x.k:(x.w?40:0)+(x.a-x.b)+x.k/2,best=[...all].sort((a,b)=>sc(b)-sc(a))[0],mt=inTeam()?roster().map(m=>m[0]).filter(x=>x!==me()):Object.keys(S.fr||{}).filter(x=>S.fr[x]==='y').concat('Kite'),mate=mt[lgH(me()+M)%mt.length]||'Kite',tg=Math.max(1,Math.round(n*(.45+lgR(mate+M)*.25))),ok=all.filter(x=>x.ok).length,tw=Math.min(ok,Math.round(tg*ok/n+1)),hd=pmOn(me(),g),dr=l.reduce((s,x)=>s+x.d,0),days=new Set(all.map(x=>x.off)).size,maps={};l.forEach(x=>maps[x.map]=(maps[x.map]||0)+1);
 return{M,ti:'Итоги '+MNG[M],n,by,all,g,l,best,mate,tg,tw,ok,hd,dr,days,map:Object.entries(maps).sort((a,b)=>b[1]-a[1])[0],k:all.reduce((s,x)=>s+(x.k||0),0)}}
const moBest=b=>b.p?b.p===1?'Победа':b.p+'-е место':b.a+':'+b.b;
const MOI={pubg:['cups/duo.webp','cups/squad.webp','cups/drop.webp','cups/arctic.webp'],cs2:['cups/cs-gaz.webp','cups/cs-pyat.webp','cups/cs-dvoe.webp','cups/cs-map.webp'],dota:['cups/dota-legion.webp','cups/dota-drow.webp','cups/dota-jug.webp','cups/dota-heroes.webp']};
function moSl(m){const I=MOI[m.g],mx=m.by[0][1].length,b=m.best;let s=0;const pts=[0,...[...m.l].reverse().map(x=>s+=x.d)],lo=Math.min(...pts),hi=Math.max(...pts),pt=pts.map((v,i)=>`${(i/(pts.length-1||1)*100).toFixed(1)},${(96-(v-lo)/((hi-lo)||1)*92).toFixed(1)}`).join(' ');
 return[[I[0],`<small>RYVE ARENA</small><h2 class="moh">${MNP[m.M]}</h2><p>${pl(m.n,'матч','матча','матчей')} за ${pl(m.days,'день','дня','дней')}. Посмотрим, как это было?</p>`],
 [I[1],`<small>Ты сыграл</small><h2 class="mbg num">${m.n}</h2><p>${plw(m.n,'матч','матча','матчей')} и ${pl(m.k,'устранение','устранения','устранений')}</p><ul class="mol">${m.by.map(([g,l])=>`<li>${gt(g)}<span><b>${gmO(g).n}</b><i style="width:${Math.max(8,l.length/mx*100)}%"></i></span><b class="num">${l.length}</b></li>`).join('')}</ul>`],
 [I[2],`<small>Лучший матч</small><h2 class="mbg num ${moBest(b).length>5?'lng':''}">${moBest(b)}</h2><p>${b.op?`${b.w?'Победа над':'Матч против'} ${esc(b.op)}, `:''}${b.map}, ${b.off===0?'сегодня':dm(b.off)}</p><dl><div><dt>Турнир</dt><dd>${b.cup}</dd></div><div><dt>${b.p?'Устранений':'Убийств'}</dt><dd class="num">${b.k}</dd></div>${b.dmg?`<div><dt>Урон</dt><dd class="num">${nf(b.dmg)}</dd></div>`:''}</dl>`],
 m.hd?[I[3],`<small>${gmO(m.g).n}</small><h2 class="mbg num">${m.l.length}<i>/${PM}</i></h2><p>Стартовые матчи. После десятого откроется рейтинг.</p>`]:[I[3],`<small>Рейтинг за месяц</small><h2 class="mbg num">${m.dr>=0?'+':'−'}${Math.abs(m.dr)}</h2><svg class="mog" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ${pt} 100,100"/><polyline points="${pt}"/></svg><p>${gmO(m.g).n}, сейчас ${nf(pRate(me(),m.g))}. Любимая карта: ${m.map[0]}</p>`],
 [I[1],`<div class="mom">${ini(me(),'#3F6212')}${ini(m.mate,pInfo(m.mate).c)}</div><small>Напарник месяца</small><h2 class="moh">${esc(m.mate)}</h2><p>${pl(m.tg,'матч','матча','матчей')} вместе, удачных ${m.tw}</p>`],
 [I[0],`<small>${m.ti}</small><h2>Вот такой ${MNP[m.M].toLowerCase()}</h2><dl><div><dt>Матчей</dt><dd class="num">${m.n}</dd></div><div><dt>Лучший результат</dt><dd>${moBest(b)}</dd></div>${m.hd?'':`<div><dt>Рейтинг</dt><dd class="num">${m.dr>=0?'+':'−'}${Math.abs(m.dr)}</dd></div>`}<div><dt>Напарник</dt><dd>${esc(m.mate)}</dd></div></dl><button class="b go w" data-a="rc" data-v="month">${ic('img')}Поделиться</button>`]]}
/* рисуется в том же окне, что и сторис новостей */
function moDraw(){const n=STO.l[0],s=n.sl,c=s[STO.p],e=STO.el,last=STO.p===s.length-1;e.innerHTML=`<div class="sbox mox" data-p="${STO.p}">${pic(c[0])}<div class="sbar">${s.map((_,i)=>`<i class="${i<STO.p||i===STO.p&&last?'d':i===STO.p?'on':''}"><u></u></i>`).join('')}</div><header>${gt(n.g,1)}<span><b>${esc(me())}</b><small>${n.ti}</small></span><button class="ib" data-st="x" aria-label="Закрыть">${ic('x')}</button></header><button class="szone l" data-st="-1" aria-label="Назад" tabindex="-1"></button>${last?'':'<button class="szone r" data-st="1" aria-label="Дальше" tabindex="-1"></button>'}<div class="stxt">${c[1]}</div></div>
 <button class="ib box sarr" data-st="-1" aria-label="Назад"${STO.p?'':' disabled'}>${ic('l')}</button><button class="ib box sarr r" data-st="1" aria-label="Дальше"${last?' disabled':''}>${ic('r')}</button>`;e.setAttribute('aria-label',n.ti);const nx=s[STO.p+1];if(nx)new Image().src=IMG+nx[0]}

/* ---------- напоминание в Telegram ---------- */
const tgOn=()=>!!(S.ln.tg&&S.nt.tg);
/* настоящий ближайший матч, а если его нет, пример */
const tgM=()=>{const x=mrL().filter(x=>!x.demo&&!x.war&&x.t>Date.now()).sort((a,b)=>a.t-b.t)[0];return x||{id:'winter',n:'Зимняя битва',tm:1,demo:1}};
const tgT=()=>{const u=U.tgd;return u.tm?(inTeam()?roster().map(m=>m[0]):[me(),'Mirra','Osk','Kite']).map((n,i)=>[n,n===me()?u.s:u.r>i?'y':'']):[]};
function tgDraw(){const u=U.tgd,l=tgT(),r=l.filter(x=>x[1]==='y').length,mk={y:'✓',n:'✕'},five=u.k===5,btn=(a,n)=>`<button data-a="tgp" data-v="${a}">${n}</button>`;
 open_('Напоминание в Telegram',`<div class="tgw"><header>${lki('tg')}<div><b>RYVE ARENA</b><small>бот</small></div></header><div class="tgc"><div class="tgbx"><p>${five?`Матч через 5 минут. ${u.s==='y'?'Комната открыта.':'Это последнее напоминание.'}`:'Матч через 30 минут. Ты готов?'}</p><p><b>«${esc(u.n)}»</b><br>${u.w}</p>${l.length?`<p>Готовы ${r} из ${l.length}<br>${l.map(x=>`<i class="${x[1]}">${mk[x[1]]||'…'}</i> ${esc(x[0])}`).join('<br>')}</p>`:''}${u.s==='y'?'<p>Ты отметился</p>':u.s==='n'?'<p>Ты не сможешь прийти</p>':''}<time>${hm()}</time></div><div class="tgk">${u.s==='y'?five?'':btn('n','Не смогу'):u.s==='n'?btn('y','Всё-таки буду'):btn('y','Я готов')+btn('n','Не смогу')}${btn('o',five?'К матчу':'Открыть матч')}</div></div></div>
 <div class="row tgr"><button class="b" data-a="tgk" data-v="${five?30:5}">${five?'За 30 минут':'За 5 минут'}</button>${tgOn()?`<span class="oky">${ic('ok')}Бот подключён</span>`:`<button class="b go" data-a="ntch" data-v="tg">Подключить бота</button>`}</div><p class="note" style="margin-top:12px">${u.demo?'Это пример, твои турниры он не меняет.':'Отметка здесь и на сайте одна и та же.'} Бот пишет, даже если сайт закрыт.</p>`)}
const tgRow=()=>`<li><span class="g">Напоминание в Telegram<small>${tgOn()?'Бот напишет, даже если сайт закрыт':'Отметишься прямо в чате с ботом'}</small></span><button class="b s" data-a="tg">Посмотреть</button></li>`;
const tgLn=()=>guest()?'':`<button class="lnk tgl" data-a="tg">${ic('bell')}${tgOn()?'Напомним в Telegram':'Напомнить в Telegram'}</button>`;

/* ---------- действия ---------- */
Object.assign(ANX,{
 rcg(v){if(!RC||!RC.d.card)return;const d=pcData(RC.d.n,v);if(!d)return;RC={d,f:RC.f,c:{},url:'',blob:null};rcMake()},
 mo(){need(()=>{const m=moData();if(!m)return toast('Сыграй первый матч, и итоги появятся',{ic:'info'});STO.l=[{id:'mo',draw:moDraw,sl:moSl(m),g:m.g,ti:m.ti}];STO.back='';stShow(0)})},
 tha(){U.thA=!U.thA;render()},
 team(v){closeSheet();location.hash='#/teams/'+v},
 tbl(v){if(v!=='av')U.tbp=null;U.f.teams=Object.assign(U.f.teams||{},{t:'find',q:'',role:''});open_('Выбери соперника',`<div class="cpk">${(v==='av'?opAll().sort((a,b)=>opAt(b)-opAt(a)):opAll()).map(t=>`<button data-a="tbn" data-v="${t.id}"><span class="cav tbc">${crest(t)}</span><span class="g"><b>${t.n}</b><small>Рейтинг ${nf(tmRate(t))}, ${v==='av'&&opAt(t)?'<em class="okc">свободны в это время</em>':'играют с '+t.at}</small></span></button>`).join('')}</div>`)},
 tbn(v){need(()=>{if(!inTeam())return toast('Сначала вступи в команду',{ic:'team',go:['Команды','#/teams']});if(S.role!=='captain'||S.gave){CH.push('team',{t:'Давайте вызовем '+tmBy(v).n+' на бой?'});return toast('Предложили капитану в чате команды',{ic:'chat',go:['В чат','#/chat/team']})}const b=tbNow();if(b)return toast(b.s==='ok'?'Бой уже назначен, сначала сыграйте его':'Уже ждём ответа от '+tmBy(b.op).n,{ic:'info',go:['К команде','#/teams/my']});const q=U.tbp&&(sheet.open||U.tbp.f)&&U.tbp;U.tbp=null;U.tbn={op:v,o:q?q.o:1,at:q?q.at:tmBy(v).at,bo:1};tbDraw()})},
 tbs(v){const[k,x]=v.split('|');U.tbn[k]=k==='at'?x:+x;tbDraw()},
 tbgo(){const v=U.tbn;if(!v)return;const id='t-'+v.op;delete S.mt[id];for(const s of[5,30])if(S.mr)delete S.mr[id+s];S.tb={op:v.op,d:dayK(v.o),at:v.at,bo:v.bo,s:'wait',i:Date.now()};S.tbi='no';closeSheet();render();toast('Вызов отправлен',{ic:'swords'});tbWait()},
 tby(){const i=tbInc();if(!i)return;delete S.mt['t-'+i.op];S.tb=Object.assign(i,{s:'ok'});S.tbi='no';render();toast('Бой назначен, напомним за 30 минут',{ic:'swords'})},
 tbx(){S.tbi='no';render();toast('Вызов отклонён',{act:['Вернуть',()=>{S.tbi='';render()}]})},
 tbq(){const b=S.tb;if(!b)return;if(b.s==='wait'){S.tb=null;render();return toast('Вызов отозван')}ask('Отменить бой?',`${tmBy(b.op).n} получат сообщение. Рейтинг не изменится.`,'Отменить бой','tbq2')},
 tbq2(){const b=S.tb;if(b)delete S.mt['t-'+b.op];S.tb=null;closeSheet();if(route()[0]==='match')location.hash='#/teams/my';render();toast('Бой отменён')},
 cpv(v){need(()=>{const[a,w]=v.split('|'),m=cpMine(a),c=cp();if(m&&m!==w)return toast('Участники голосуют только за свой клан',{ic:'info'});if(c[a]&&c[a].w===w){delete c[a];return render()}const old=c[a];c[a]={w,m:old?old.m:'',t:old?old.t:Date.now()};render();if(!old)toast('Прогноз принят: '+cwC(w).n,{ic:'ok'})})},
 cpg(v){const[a,m]=v.split('|'),c=cp()[a];if(!c)return;c.m=c.m===m?'':m;render()},
 cpget(){const r=S.cpr;if(!r)return;S.cpr=null;if(r.n)S.pw=(S.pw||0)+r.n;if(r.b){boLog('Прогнозы на войны',r.b,'gift');toast(bonW(r.b)+' твои',{ic:'gift'})}render()},
 tg(){need(()=>{const x=tgM(),c=CUPS.find(c=>c.id===x.id),X=!c&&matchCtx(x.id);U.tgd={id:x.id,n:x.n,k:30,tm:x.tm,demo:x.demo,to:x.to,s:!x.demo&&x.ok?'y':'',r:1,w:x.demo?'Сегодня, 18:00 МСК':c?when(c):X?when(X.c):x.w||''};tgDraw()})},
 tgk(v){U.tgd.k=+v;U.tgd.r=+v===5?3:Math.max(1,U.tgd.r);tgDraw()},
 tgp(v){const u=U.tgd;if(v==='o'){if(u.demo)return toast('Кнопка откроет страницу матча',{ic:'info'});closeSheet();return location.hash=u.to}
  if(!u.demo){if(v==='n'){closeSheet();return A.mrno(u.id)}mrSetOk(u.id)}u.s=v;tgDraw();toast(v==='y'?'Отметили, ждём на матче':'Поняли, капитан узнает',{ic:v==='y'?'ok':'info'});if(v==='y'&&u.tm)[900,2100].forEach((ms,i)=>setTimeout(()=>{if(sheet.open&&U.tgd===u&&$('.tgw')&&u.s==='y'){u.r=Math.max(u.r,i+2);tgDraw()}},ms))}
});
/* отметка «Я готов» одинакова для турнира и боя команд */
const mrSetOk=v=>{if(v==='trn')S.trn.ok=1;else if(/^t-/.test(v))S.mt[v]={s:1};else S.join[v]='ready';render();mrUI()};
/* соперник отвечает на вызов через несколько секунд */
function tbWait(){const b=S.tb;if(!b||b.s!=='wait')return;setTimeout(()=>{if(S.tb&&S.tb.i===b.i&&S.tb.s==='wait'){S.tb.s='ok';render();toast(tmBy(b.op).n+' приняли вызов',{ic:'swords',go:['К бою','#/match/t-'+b.op]})}},4200)}
addEventListener('load',()=>tbWait());

/* ---------- сценарии ---------- */
{const i=SCN.length,b={cups:true,rec:true};SCN.push(
 {n:'Профиль: карточка и итоги месяца',r:'captain',...b,go:'#/profile',set(){S.mg=['pubg','cs2','dota']}},
 {n:'Страница команды-соперника',r:'captain',...b,go:'#/teams/north'},
 {n:'Своя команда, входящий вызов',r:'captain',...b,go:'#/teams/my'},
 {n:'Бой команд назначен',r:'captain',...b,go:'#/match/t-north',set(){S.tb={op:'north',d:dayK(1),at:'20:00',bo:1,s:'ok'}}},
 {n:'Прогнозы на войны',r:'solo',...b,go:'#/clans/pick',set(){S.clan=0}},
 {n:'Прогнозы, награда',r:'solo',...b,go:'#/clans/pick',set(){S.clan=0;S.cpr={n:2,k:3,b:25};S.cp={'c-polar':{w:'c-polar',m:'1',t:Date.now()}}}});
SG.push(['Команды, прогнозы, итоги',[1,2,3,4,5,6].map(x=>i+x)])}
