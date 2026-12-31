/* Рабочий режим: аккаунты, команды, кланы, группы и чаты со своего сервера (server/soc.mjs).
   Включается сам, когда сервер прислал в config.js адрес api и accounts. Без сервера файл ничего не меняет.
   Снимок с сервера раскладывается в те же S, MINE, TEAMS и PLAYERS, с которыми работает весь сайт. */
'use strict';
const NTE={login:'Сначала войди',nick:'Ник: от 2 до 16 букв или цифр',name:'Такое название не подойдёт',tag:'Тег: от 2 до 5 букв или цифр',busy:'Уже занято, выбери другое',already:'Уже есть. Сначала выйди',full:'Свободных мест нет',many:'Больше пока нельзя',role:'Это может только владелец',closed:'Игрок закрыл это в настройках',wait:'Дождись ответа, потом можно писать дальше',write:'Здесь пишут владелец и помощники',ban:'Профиль заблокирован. Напиши в поддержку',nouser:'Игрока с таким ником нет',none:'Не нашли. Возможно, это уже удалили',slow:'Слишком часто. Подожди минуту',pid:'Игровой ID: от 5 до 12 цифр',pidbusy:'Этот игровой ID уже указан у другого игрока',taken:'Этот аккаунт уже привязан к другому игроку',last:'Это единственный способ входа',file:'Файл не подошёл: нужна картинка до 5 МБ',big:'Файл больше 5 МБ',empty:'Напиши что-нибудь',bot:'Сначала открой бота, он пришлёт код',old:'Код больше не действует',tries:'Попытки кончились. Запроси новый код',addr:'Проверь адрес почты',bad:'Код не подходит. Проверь цифры',tg:'Привяжи Telegram: туда придут ID и пароль комнаты',self:'Себя добавить нельзя',net:'Сервер не отвечает. Проверь интернет и повтори',cancel:'Вход отменён',fail:'Сервис не подтвердил аккаунт. Попробуй ещё раз'};
const NT=(()=>{if(!NET)return{};
const B=CFG.api,say=e=>toast(NTE[e&&e.er||e]||'Не получилось. Попробуй ещё раз',{ic:'info'});
const call=async(p,b,raw)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),raw?6e4:2e4);try{const r=await fetch(B+p,{method:b===undefined?'GET':'POST',credentials:'include',headers:raw?{'X-Ryve':'1'}:b===undefined?{}:{'Content-Type':'application/json'},body:b===undefined?undefined:raw?b:JSON.stringify(b),signal:c.signal}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.er||'server'),{er:j.er||'server',why:j.why});return j}catch(e){if(e.er)throw e;throw Object.assign(Error('net'),{er:'net'})}finally{clearTimeout(t)}};
/* сделать, сообщить и обновить снимок */
const act=async(p,b,ok,then)=>{try{const r=await call(p,b||{});await sync();then&&then(r);ok&&toast(typeof ok==='function'?ok(r):ok);return r}catch(e){if(e.er==='login')return A.login();e.why?toast(e.why,{ic:'info'}):say(e)}};
/* примеры из показа в рабочем режиме не нужны */
const demo=[CUPS,TEAMS,PLAYERS,PEOPLE,NICKS,LDN,CLX,GRD,LKS,CH.ON,EVENTS];for(const l of demo){const k=l===EVENTS?l.filter(e=>e.k!=='RYVE ARENA'):[];l.splice(0,l.length,...k)}
NEWS.splice(0,NEWS.length,...NEWS.filter(n=>n.g!=='ryve'));for(const k in ORGS)ORGS[k].clans=[];for(const o of[PVX,LKP,CLD0])for(const k in o)delete o[k];
CHATS.splice(0,CHATS.length,{id:'clan',n:'Клан',clan:1,own:1,un:0},{id:'team',n:'Команда',team:1,own:1,un:0},{id:'lfg',n:'Поиск тиммейтов',un:0,c:'#7C3AED'},{id:'pubg',n:'PUBG Mobile',un:0,c:'#0E7490'});
let me_=null,ways=null,room={},rev={},rdOf={},asks={},inv=[],pend={},more={},last={},cupsRaw=[];
const hhmm=t=>new Date(t).toTimeString().slice(0,5),mid=n=>'n'+n,un=id=>+String(id).slice(1);
const msgIn=(m,cid)=>{const x=S.cx=S.cx||{};for(const k of['rx','vt'])x[k]=x[k]||{};const id=mid(m.id);if(m.my)x.rx[id]=m.my;else delete x.rx[id];if(m.vt!==undefined)x.vt[id]=m.vt;else delete x.vt[id];const o={id,by:m.by,t:m.t,ts:m.ts,at:hhmm(m.ts),srv:m.id};for(const k of['img','voc','poll','stk','cup','iv','go','fw','rx','e'])if(m[k]!==undefined)o[k]=m[k];if(m.own)o.own=1;if(m.re)o.re=mid(m.re);return o};
const cidOf=c=>c.kind==='team'?'team':c.kind==='clan'?'clan':c.kind==='dm'?'dm-'+c.n:c.room;
const paint=(o,r)=>{const e=r.em||{s:0,m:0,c:0};Object.assign(o,{em:e,sh:e.s,mk:e.m,c:EMC[e.c]||EMC[0]});if(r.img)o.img=B+r.img;else delete o.img;return o};
const hs=s=>esc(String(s==null?'':s));
const team=r=>paint({id:r.id,lv:r.lv,mic:r.mic,g:'pubg',n:r.n,need:r.need,seats:Math.max(0,4-r.cnt),at:r.at,k:0,size:4,about:hs(r.d)||'Собираем состав.',ln:r.ln,mem:r.m},r);
const clan=r=>paint({id:r.id,n:r.n,tag:r.tag,d:hs(r.d)||'Недавно создан, набирает игроков.',lv:r.lv,jn:r.jn,max:r.max,m:r.cnt,k:0,lead:r.role==='own'||r.role==='adm'?1:0,rq:r.rq||[],mm:r.m.map(x=>[me_&&x[0]===me_.n?'@':x[0],x[1]])},r);
const grp=r=>paint({id:r.id,n:r.n,d:r.d,code:r.code,wr:r.wr,jn:r.jn,rq:r.rq||[],m:r.m.map(x=>[me_&&x[0]===me_.n?'@':x[0],x[1]])},r);
const fill=(l,a)=>l.splice(0,l.length,...a);
function put(d){me_=d.me;const m=me_,rs=d.rooms||[],tm=rs.find(r=>r.kind==='team'),cl=rs.find(r=>r.kind==='clan');
 fill(PLAYERS,(d.players||[]).map(p=>({...p,about:hs(p.about)||'Ищет команду.'})));for(const k in PVX)delete PVX[k];for(const p of d.players||[])PVX[p.n]=p.pv;fill(CH.ON,(d.players||[]).filter(p=>p.on).map(p=>p.n));
 S.mcl=(d.clans||[]).map(clan);if(cl){const c=clan(cl),i=S.mcl.findIndex(x=>x.id===c.id);i<0?S.mcl.unshift(c):S.mcl[i]=c}S.clan=cl?cl.id:0;
 fill(TEAMS,(d.teams||[]).filter(r=>!tm||r.id!==tm.id).map(team));
 S.applied={};S.cl={};for(const id of d.asks||[])(id[0]==='t'?S.applied:S.cl)[id]=1;S.grs=rs.filter(r=>r.kind==='group').map(grp);S.grx={};
 if(!m){S.role='guest';S.nk='';S.sent={};S.fr={};S.block={};inv=[];room={};rev={};return}
 S.nk=m.n;S.role=tm?tm.role==='own'?'captain':'member':'solo';S.pid=Object.assign({},S.pid,{pubg:m.pid});S.pv=m.pv;S.hid=(m.pv||{}).prof==='no';S.nt={tg:m.nt,mail:0};S.nb=Object.assign(S.nb||{},{on:1});
 S.ln={};for(const k in m.links)if(LK[k])S.ln[k]={n:m.links[k].n,id:m.links[k].id,in:1};
 S.fo={g:'pubg',r:m.role,l:m.lv,w:'после '+m.at,m:m.mic,d:m.about};S.form=m.look?m.role:'';S.block=Object.fromEntries((d.blocks||[]).map(n=>[n,true]));
 {const at=route()[0]==='help'&&route()[2];S.tk=(d.tickets||[]).map(t=>{if(t.un&&t.id===at){t.un=0;call('/tickets/'+t.id,{seen:1}).catch(()=>0)}return{...t,ms:t.ms.map(m=>[m[0],m[1],hhmm(m[2])])}})}
 S.fr=Object.fromEntries((d.friends||[]).filter(f=>f[1]!=='in').map(f=>[f[0],f[1]]));inv=[...(d.friends||[]).filter(f=>f[1]==='in').map(f=>({k:'fr',by:f[0]})),...(d.invites||[]).map(x=>({k:'room',by:x.by,r:x.room}))];
 for(const k of['kick','inv'])S[k]={};Object.assign(S,{gave:'',full:false,tnew:0,open:!!(tm&&tm.open),td:tm&&tm.d||'',tln:tm&&tm.ln||['ru'],tn:'',game:'pubg'});
 if(tm){S.em=tm.em;S.tl=tm.img?{id:'srv',src:B+tm.img,st:1}:tm.lg0!==undefined?{id:'srv',src:'',st:tm.lg0}:null;emUse();Object.assign(MINE,{id:tm.id,n:tm.n,code:tm.code,need:tm.need,at:tm.at,rq:tm.rq||[],iv:tm.iv||[],m:tm.m.map(x=>[x[0],x[2]||(x[1]==='own'?'Капитан':'Игрок'),x[3]])});for(const n of MINE.iv)S.inv[n]=true}else{MINE.m=[];MINE.n='Команда';MINE.rq=[]}
 const x=S.cx=S.cx||{};for(const k of['pin','mute','top','rd','nw','rx','del','ed','dr','vt'])x[k]=x[k]||{};x.rx={};x.vt={};x.nw={};x.mute={};x.pin={};S.sent={};room={};rev={};asks={};
 for(const c of d.chats||[]){const id=cidOf(c),wt=(pend[id]||[]);room[id]=c.room;rev[c.room]=id;rdOf[id]=c.rd;S.sent[id]=[...c.l.map(m=>msgIn(m,id)),...wt];x.rd[id]=1;if(c.un&&!(CH.V.cid===id&&route()[0]==='chat'))x.nw[id]=c.un;if(c.mute)x.mute[id]=1;x.pin[id]=c.pin?mid(c.pin):'';if(c.ask)asks[c.n]=1}}
/* снимок: сразу несколько просьб подряд сливаются в одну */
let syb=null,sya=0;
const sync=()=>syb?(sya=1,syb):syb=(async()=>{try{do{sya=0;const d=await call('/sync');const had=me_&&me_.n;put(d);try{localStorage.setItem('ryve-snap',JSON.stringify(d))}catch(e){}if(me_&&!es)listen();if(me_&&had!==me_.n)orders();render()}while(sya)}catch(e){if(!me_)say(e)}finally{syb=null}})();
const orders=()=>call('/me/orders').then(r=>{const own=new Set(r.l.map(o=>o.id));for(const o of r.l)svPut(o,o.key);S.orders.sort((a,b)=>((b.tm||{}).n||0)-((a.tm||{}).n||0));if(own.size)render()}).catch(()=>0);
/* живые события */
let es=null,tyT={};
function listen(){if(es)es.close();es=new EventSource(B+'/live',{withCredentials:true});let first=1;const on=(k,f)=>es.addEventListener(k,e=>f(JSON.parse(e.data)));
 on('hi',()=>{if(!first)sync();first=0});on('sync',()=>sync());
 on('msg',({room:r,m})=>{const id=rev[r];if(!id)return sync();if(m.own&&(pend[id]||[]).length)return;const l=S.sent[id]=S.sent[id]||[],o=msgIn(m,id),i=l.findIndex(x=>x.id===o.id);if(i>=0)l[i]=o;else{l.push(o);delete CH.V.ty[id];if(!m.own){const here=route()[0]==='chat'&&CH.V.cid===id&&!document.hidden,x=S.cx;if(!here){x.nw[id]=(x.nw[id]||0)+1;if(!x.mute[id]&&!/^(lfg|pubg)$/.test(id)&&route()[0]!=='chat')toast(m.by+': '+(m.t||'новое сообщение').slice(0,80),{ic:'chat',go:['Открыть','#/chat/'+id]})}}}render()});
 on('gone',({room:r,id})=>{const c=rev[r];if(!c)return;S.sent[c]=(S.sent[c]||[]).filter(m=>m.id!==mid(id));render()});
 on('read',({room:r,id})=>{const c=rev[r];if(c){rdOf[c]=Math.max(rdOf[c]||0,id);render()}});
 on('typing',({room:r,n})=>{const c=rev[r];if(!c)return;CH.V.ty[c]=n;render();clearTimeout(tyT[c]);tyT[c]=setTimeout(()=>{delete CH.V.ty[c];render()},4500)});
 es.onerror=()=>{if(es&&es.readyState===2){es=null;setTimeout(()=>me_&&!es&&sync(),5e3)}}}
/* прочитано, пока чат открыт на экране */
setInterval(()=>{if(!me_||document.hidden||route()[0]!=='chat')return;const id=CH.V.cid,r=room[id];if(!r)return;const m=(S.sent[id]||[]).filter(m=>m.srv).at(-1);if(m&&last[id]!==m.srv){last[id]=m.srv;delete S.cx.nw[id];call('/rooms/'+r+'/read',{id:m.srv}).catch(()=>0)}},900);
/* прокрутили вверх: догружаем прежние сообщения */
document.addEventListener('scroll',e=>{const el=e.target;if(el.id!=='msgs'||el.scrollTop>60||!me_)return;const id=CH.V.cid,r=room[id],l=S.sent[id]||[],f=l.find(m=>m.srv);if(!r||!f||l.length<50||more[id]===f.srv)return;more[id]=f.srv;call(`/rooms/${r}/msgs?before=${f.srv}`).then(d=>{if(!d.l.length||S.sent[id][0]!==l[0]&&S.sent[id].find(m=>m.srv)!==f)return;const h=el.scrollHeight;S.sent[id]=[...d.l.map(m=>msgIn(m,id)),...S.sent[id]];render();const n=$('#msgs');if(n)n.scrollTop+=n.scrollHeight-h}).catch(()=>{more[id]=0})},true);
let tyL=0;document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('.cx textarea')&&Date.now()-tyL>3e3&&room[CH.V.cid]&&!/^(lfg|pubg)$/.test(CH.V.cid)){tyL=Date.now();call('/rooms/'+room[CH.V.cid]+'/typing',{}).catch(()=>0)}});
const roomOf=async cid=>{if(room[cid])return room[cid];if(!cid.startsWith('dm-'))throw{er:'none'};const r=await call('/dm',{n:cid.slice(3)});room[cid]=r.room;rev[r.room]=cid;return r.room};
const upl=async k=>{if(k.length>19)return k;const r=await fetch(CH.URLS[k]),b=await r.blob(),x=await call('/files',b,1);CH.URLS[x.id]=CH.URLS[k];return x.id};
/* сообщение видно сразу, а если не ушло, текст вернётся в поле */
async function push(cid,o){const tmp=Object.assign({id:'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),by:me(),own:1,at:hhmm(Date.now()),ts:Date.now(),wait:1},o);if(tmp.poll)tmp.poll={...tmp.poll,n:tmp.poll.o.map(()=>0)};(pend[cid]=pend[cid]||[]).push(tmp);(S.sent[cid]=S.sent[cid]||[]).push(tmp);CH.V.sep='';if(cid===CH.V.cid)CH.V.bot=1;render();let er;
 try{const r=await roomOf(cid),b={...o};delete b.id;if(b.re)b.re=un(b.re);if(b.img)b.img=await Promise.all(b.img.map(upl));if(b.voc)b.voc={...b.voc,k:await upl(b.voc.k)};const m=await call(`/rooms/${r}/msg`,b);pend[cid]=pend[cid].filter(x=>x!==tmp);const l=S.sent[cid]=(S.sent[cid]||[]).filter(x=>x.id!==tmp.id),n=msgIn(m,cid);if(!l.some(x=>x.id===n.id))l.push(n);l.sort((a,b)=>(a.srv||9e15)-(b.srv||9e15))}
 catch(e){er=e;pend[cid]=pend[cid].filter(x=>x!==tmp);S.sent[cid]=(S.sent[cid]||[]).filter(x=>x.id!==tmp.id);if(o.t&&!o.go){const t=$('.cx textarea');if(cid===CH.V.cid&&t&&!t.value){t.value=o.t;t.form.classList.add('has')}else S.cx.dr[cid]=o.t}}
 render();if(er)er.er==='login'?A.login():say(er)}

/* ---------- вход ---------- */
const load=async()=>{if(!ways)try{ways=await call('/auth/ways')}catch(e){ways=null}return ways};
const waysUI=()=>{const w=ways||{svc:[]},l=w.svc.filter(k=>LK[k]);return`${l.map(k=>lbig(k,T_().w(LK[k].n),k==='google'?'ggl':'')).join('')}${w.tg?lbig('tg',T_().w('Telegram'),'out'):''}`};
const go=(k,link)=>{location.href=B+'/auth/go/'+k+'?'+new URLSearchParams({at:location.hash||'#/home',...(link?{link:1}:{})})};
const codeStep=(m,r)=>{LI.m=m;LI.st='code';LI.tk=r.t;LI.code=r.code||'';LI.url=r.url||'';LI.dm='';LI.end=Date.now()+6e5;liDraw();liTick();const i=$('.otp');i&&!r.url&&i.focus()};
async function send(m){try{codeStep(m,m==='mail'?await call('/auth/mail',{to:LI.to,link:LI.link}):await call('/auth/tg',{link:LI.link}))}catch(e){const f=$('form[data-f="limail"]');f&&m==='mail'?liErr(f.e,NTE[e.er]||(MLE.ru[e.er]||NTE.net)):say(e)}}
/* имя спрашиваем один раз, сразу после первого входа */
const nickAsk=()=>open_('Как тебя называть?',`<form data-f="ntnick"><label class="f">Ник<input class="inp" name="n" required minlength="2" maxlength="16" autocomplete="nickname" autocapitalize="off" spellcheck="false" value="${me_.fresh&&/^Игрок/.test(me_.n)?'':esc(me_.n)}"></label><p class="note" style="margin:-4px 0 14px">Его увидят другие игроки. Лучше такой же, как в PUBG Mobile.</p><span class="err" role="alert"></span><button class="b go w">Готово</button></form>`);
async function done(){const p=U.pend,link=LI.link,m=LI.m;liStop();U.pend=null;LI.st='pick';LI.link=0;LI.tk=LI.code='';closeSheet();await sync();if(!me_)return;if(link){if(LI.nt){LI.nt=0;await act('/me',{nt:1})}return toast(LK[m].n+' подключён')}
 if(me_.fresh){U.ntp=p;return nickAsk()}toast('С возвращением, '+me_.n);p&&p()}
const nm=v=>v.split('|');
Object.assign(A,{
 async login(){liStop();Object.assign(LI,{link:0,nt:0,st:'pick',m:'',code:'',tk:'',dm:'',to:''});if(!U.pend)U.why='';if(!await load())return say('net');liDraw()},
 lim(v){v==='tg'?send('tg'):go(v,LI.link)},liag(){send(LI.m)},
 async lkadd(v){if(guest())return A.login();if(!await load())return say('net');if(v==='tg'){if(!ways.tg)return say('Бот пока не подключён');Object.assign(LI,{link:1});return send('tg')}if(v==='mail'){Object.assign(LI,{link:1,nt:0,m:'mail',st:'pick',to:''});return liDraw()}ways.svc.includes(v)?go(v,1):toast('Эта привязка пока не подключена',{ic:'info'})},
 lkoff2(v){closeSheet();act('/me/link',{svc:v},LK[v].n+' отключён')},
 ntch(v){if(v==='mail')return toast('Письма с уведомлениями пока не подключены',{ic:'info'});if(!S.ln.tg){LI.nt=1;return A.lkadd('tg')}act('/me',{nt:S.nt.tg?0:1},'Сохранили')},
 async logout(){try{await call('/auth/logout',{})}catch(e){return say(e)}if(es){es.close();es=null}for(const k of['ryve-snap','ryve-orders',KEY])localStorage.removeItem(k);const c=S.cart;S=JSON.parse(JSON.stringify(BASE));S.cart=c;me_=null;pend={};location.hash='#/home';await sync();toast('Ты вышел из профиля')},
 nick0(){nickAsk()},
 /* приватность, друзья, чёрный список */
 pvpre(v){act('/me',{pv:PVP[v][1]},'Профиль: '+PVP[v][0].toLowerCase())},vis(){act('/me',{pv:{...S.pv,prof:pvMy('prof')==='no'?'all':'no'}},'Сохранили')},
 bldel(v){act('/blocks',{n:v},0,blUI)},block(v){closeSheet();const on=!S.block[v];act('/blocks',{n:v,on},on?v+' больше не сможет тебе писать':v+' снова может писать')},
 frd(v){need(()=>act('/friends',{n:v,do:S.fr[v]?'del':'add'},()=>S.fr[v]==='y'?'Теперь вы друзья':S.fr[v]?'Заявка в друзья отправлена':v+' больше не в друзьях'))},
 ntfr(v){const[n,y]=nm(v);act('/friends',{n,do:y?'yes':'del'},y?'Теперь вы друзья':'Заявка отклонена')},
 ntinv(v){const[id,y]=nm(v);act(`/rooms/${id}/${y?'join':'unask'}`,{},y?'Приглашение принято':'Приглашение отклонено',()=>{if(y)location.hash=id[0]==='t'?'#/teams/my':id[0]==='m'?'#/clans/c/'+id:'#/chat/'+id})},
 /* команда */
 apply(v){need(()=>{closeSheet();act(`/rooms/${v}/join`,{},'Заявка отправлена капитану')})},unapply(v){closeSheet();act(`/rooms/${v}/unask`,{},'Заявка отозвана')},
 invite(v){if(S.role!=='captain')return;act(`/rooms/${MINE.id}/invite`,{n:v},'Приглашение отправлено')},recruit(){act(`/rooms/${MINE.id}/set`,{open:!S.open},()=>S.open?'Команда появилась в поиске':'Набор закрыт')},
 recode2(){closeSheet();act(`/rooms/${MINE.id}/set`,{code:1},'Новый код готов')},give2(v){closeSheet();act(`/rooms/${MINE.id}/role`,{n:v,role:'own'},v+' теперь капитан')},kick2(v){closeSheet();act(`/rooms/${MINE.id}/kick`,{n:v},v+' больше не в команде')},
 quit2(){closeSheet();act(`/rooms/${MINE.id}/${S.role==='captain'?'drop':'leave'}`,{},0,()=>{location.hash='#/teams'})},appok(v){act(`/rooms/${MINE.id}/req`,{n:v,ok:1},v+' в команде')},appno(v){act(`/rooms/${MINE.id}/req`,{n:v},'Заявка отклонена')},
 form(){need(()=>open_('Моя анкета',ankNet()))},formoff(){closeSheet();act('/me',{look:0},'Анкета скрыта')},
 ntjoin(v){need(()=>act('/rooms/code/'+v,{},r=>r.st==='in'?'Готово, ты в составе':'Заявка отправлена',r=>{if(r.st==='in')location.hash=r.id[0]==='t'?'#/teams/my':r.id[0]==='m'?'#/clans/c/'+r.id:'#/chat/'+r.id}))},
 /* группы */
 gradd2(v){const[id,n]=nm(v);if(pvOk(n,'grp'))act(`/rooms/${id}/invite`,{n},'Приглашение отправлено',()=>{U.gi=U.gi||{};U.gi[id+n]=1;grAdd(id)});else{const g=grBy(id);U.gi=U.gi||{};U.gi[id+n]=1;push('dm-'+n,{t:`Заходи в группу «${g.n}»`,go:['Открыть','#/g/'+g.code]});grAdd(id)}},
 grro(v){const[id,n]=nm(v),r=(grBy(id).m.find(m=>m[0]===n)||[])[1];closeSheet();act(`/rooms/${id}/role`,{n,role:r==='adm'?'':'adm'})},grgive(v){const[id,n]=nm(v);closeSheet();act(`/rooms/${id}/role`,{n,role:'own'},'Теперь владелец группы '+n)},grkick(v){const[id,n]=nm(v);closeSheet();act(`/rooms/${id}/kick`,{n},n+' больше не в группе')},
 grrq(v){const[id,n,y]=nm(v);closeSheet();act(`/rooms/${id}/req`,{n,ok:y?1:0},y?n+' теперь в группе':'Заявка отклонена')},grdel2(v){closeSheet();act(`/rooms/${v}/drop`,{},'Группа удалена',()=>{location.hash='#/chat'})},grout2(v){closeSheet();act(`/rooms/${v}/leave`,{},'Ты вышел из группы',()=>{location.hash='#/chat'})},
 /* кланы */
 clj(v){need(()=>{const c=cwC(v),m=myClan();if(m===v)return location.hash='#/clans/c/'+v;if(m)return toast('Ты уже в клане. Сначала выйди из него',{ic:'info'});(S.cl||{})[v]?act(`/rooms/${v}/unask`,{},'Заявка отозвана'):act(`/rooms/${v}/join`,{},r=>r.st==='in'?'Ты в клане «'+c.n+'»':'Заявка в клан отправлена')})},
 clq2(){const id=S.clan;closeSheet();act(`/rooms/${id}/leave`,{},'Ты вышел из клана')},cldis2(v){closeSheet();act(`/rooms/${v}/drop`,{},'Клан распущен',()=>{location.hash='#/clans/all'})},
 clinv2(v){const[id,n]=nm(v);act(`/rooms/${id}/invite`,{n},'Приглашение отправлено',()=>{U.gi=U.gi||{};U.gi[id+n]=1;clInv(id)})},clrq(v){const[id,n,y]=nm(v);act(`/rooms/${id}/req`,{n,ok:y?1:0},y?n+' теперь в клане':'Заявка отклонена')},
 clro(v){const[id,n]=nm(v),r=(clMine(id).mm.find(m=>m[0]===n)||[])[1];closeSheet();act(`/rooms/${id}/role`,{n,role:r==='adm'?'':'adm'})},clkick(v){const[id,n]=nm(v);closeSheet();act(`/rooms/${id}/kick`,{n},n+' больше не в клане')},
 /* запросы в личные сообщения */
 rqy(v){act(`/rooms/${room['dm-'+v]}/accept`)},rqn(v){act(`/rooms/${room['dm-'+v]}/hide`,{},'Запрос удалён',()=>{location.hash='#/chat'})},
 dmto(v){need(()=>{closeSheet();if(S.block[v])return A.dmi(v);location.hash='#/chat/dm-'+v})},
 cnew(){need(()=>{const l=frL();open_('Новое сообщение',`<form data-f="ntdm" class="byf blf"><input class="inp" name="n" required maxlength="16" placeholder="Ник игрока" aria-label="Ник игрока" autocomplete="off"><button class="b go">Написать</button></form>${secOn('groups')?`<div class="cpk"><button data-a="grnew"><span class="cav ivi">${ic('team')}</span><span><b>Новая группа</b><small>Свой чат с картинкой и ссылкой</small></span></button>${l.map(n=>`<button data-a="dmto" data-v="${esc(n)}"><span class="cav">${ini(n,pInfo(n).c)}</span><span><b>${esc(n)}</b><small>${S.fr[n]==='y'?'Друг':'Игрок'}</small></span></button>`).join('')}</div>`:''}`)})},
 /* турниры ведёт Telegram-бот: сюда приходит список, туда уходит запись */
 join(v){need(()=>{if(!S.pid.pubg)return askId('pubg',()=>A.join(v));if(!S.ln.tg)return open_('Привяжи Telegram',`<p class="note">Туда бот пришлёт ID и пароль комнаты, напомнит о старте и пришлёт итог.</p><div class="row"><button class="b" data-a="close">Позже</button><button class="b go" data-a="lkadd" data-v="tg">Привязать</button></div>`);const c=CUPS.find(c=>c.id===v);if(perTeam(c.f)>1&&!inTeam())return toast('Сначала собери команду или вступи в неё',{ic:'team',go:['К командам','#/teams']});closeSheet();ntCup(v,'join',r=>r.reserve?'Ты в резерве. Освободится место, бот напишет':'Ты записан. Бот напомнит о старте')})},
 confirm(v){ntCup(v,'ready','Участие подтверждено')},leave2(v){closeSheet();ntCup(v,'leave','Заявка отозвана')}
});
/* отметка о своей записи: сервер бота её не хранит на сайте, поэтому помним в профиле браузера */
async function ntCup(id,d,ok){try{const r=await call(`/cups/${id}/${d}`,{});d==='leave'?delete S.join[id]:S.join[id]=d==='ready'?'ready':'joined';await cups();render();toast(typeof ok==='function'?ok(r):ok)}catch(e){e.why?toast(e.why,{ic:'info'}):say(e)}}
const cupIm={solo:'cups/sprint.webp',duo:'cups/duo.webp',squad:'cups/winter.webp',duel:'cups/arctic.webp'};
async function cups(){try{const r=await call('/cups'),day=t=>Math.floor((t+108e5)/864e5);cupsRaw=r.cups||[];const l=cupsRaw.filter(c=>c.state!=='cancelled').map(c=>{const per={solo:1,duo:2,squad:4}[c.mode]||1,x=new Date(c.starts+108e5);return{id:c.id,g:'pubg',n:hs(c.name),f:{solo:'Соло',duo:'Дуо',squad:'Сквад',duel:'1×1'}[c.mode],off:day(c.starts)-day(Date.now()),o0:null,at:x.toISOString().slice(11,16),c:c.taken,max:c.size,per,prize:hs(c.prize)||'Без приза',img:cupIm[c.mode]||cupIm.solo,map:(c.maps||[]).map(hs).join(', ')||'По правилам',len:pl((c.maps||[]).length||1,'карта','карты','карт'),...(c.starts<Date.now()-6*36e5||c.state==='done'?{off:Math.min(-1,day(c.starts)-day(Date.now()))}:{})}});CFR.cups=l;fill(CUPS,l);S.cups=!!l.length;render()}catch(e){CFR.cups=[];fill(CUPS,[]);S.cups=false}}
const ankNet=()=>{const m=me_;return`<form data-f="ntank"><div class="g2"><label class="f">Роль<select class="inp" name="role">${['Любая роль','Капитан','Штурмовик','Снайпер','Поддержка'].map(x=>`<option${m.role===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="f">Уровень<select class="inp" name="lv">${['Новички','Средний','Опытные'].map(x=>`<option${m.lv===x?' selected':''}>${x}</option>`).join('')}</select></label></div><label class="f">Во сколько играешь, по Москве<input class="inp" type="time" name="at" required value="${m.at}"></label><label class="f">О себе<textarea class="inp" name="about" rows="3" maxlength="160" placeholder="Как играешь и кого ищешь">${esc(m.about)}</textarea></label><label class="chk"><input type="checkbox" name="mic"${m.mic?' checked':''}> <span>Играю с микрофоном</span></label><span class="err" role="alert"></span><button class="b go w" style="margin-top:14px">${m.look?'Сохранить':'Показать капитанам'}</button>${m.look?'<button type="button" class="b w bad" style="margin-top:8px" data-a="formoff">Скрыть анкету</button>':''}</form>`};
const fe=(f,t)=>{const e=f.querySelector('.err');if(e)e.textContent=t;else toast(t,{ic:'info'})};
const post=async(f,p,b,ok,then)=>{const bt=f.querySelector('button.go');if(bt)bt.disabled=true;try{const r=await call(p,b);closeSheet();await sync();ok&&toast(ok);then&&then(r)}catch(e){fe(f,NTE[e.er]||NTE.net)}finally{if(bt)bt.disabled=false}};
const emb=async f=>{const o={em:{...U.em}};if(U.eml){const b=await(await fetch(U.eml.src)).blob();o.lg=(await call('/files?k=logo',b,1)).id}else if(!U.emo&&!U.emk)o.lg='';return o};
const withEm=async(f,go)=>{const lg=!!U.eml;try{const o=await emb(f);U.emk=0;await go(o,lg)}catch(e){fe(f,NTE[e.er]||NTE.net)}};
Object.assign(F,{
 limail(f){const v=f.e.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v))return liErr(f.e,T_().badm);LI.to=v;send('mail')},
 async licode(f){if(!liLeft())return liDraw();const b=f.querySelector('button');if(b.disabled)return;b.disabled=true;try{await call('/auth/code',{t:LI.tk,c:f.c.value,link:LI.link});done()}catch(e){b.disabled=false;if(e.er==='old'||e.er==='tries'){LI.end=0;LI.dm=NTE[e.er];return liDraw()}liErr(f.c,NTE[e.er]||NTE.net)}},
 ntnick(f){post(f,'/me',{nick:f.n.value.trim()},'Готово, '+f.n.value.trim(),()=>{const p=U.ntp;U.ntp=null;p&&p()})},
 async ntdm(f){const n=f.n.value.trim();if(n.toLowerCase()===me_.n.toLowerCase())return toast(NTE.self,{ic:'info'});try{const p=await call('/players/'+encodeURIComponent(n));PVX[p.n]=p.pv;if(!PLAYERS.some(x=>x.n===p.n))PLAYERS.push({...p,look:0,about:hs(p.about)});closeSheet();location.hash='#/chat/dm-'+p.n}catch(e){say(e)}},
 ntank(f){const e=Guard.text(f.about.value);if(e)return fe(f,e);post(f,'/me',{role:f.role.value,lv:f.lv.value,at:f.at.value,mic:f.mic.checked,about:f.about.value,look:1},'Капитаны видят твою анкету')},
 bladd(f){const n=f.n.value.trim();n&&act('/blocks',{n,on:1},0,blUI)},
 team(f){const n=f.n.value.trim();withEm(f,(o,lg)=>post(f,'/rooms',{kind:'team',n,...o},lg?'Команда создана, логотип на проверке':'Команда создана',()=>{location.hash='#/teams/my'}))},
 tset(f){const n=f.n.value.trim(),l=[...f.querySelectorAll('[name=ln]:checked')].map(x=>x.value);withEm(f,(o,lg)=>post(f,`/rooms/${MINE.id}/set`,{n,d:f.d.value,ln:l,need:f.need.value,at:f.at.value,...o},lg?'Сохранено, логотип на проверке':'Сохранено'))},
 code(f){const c=f.c.value.trim().toUpperCase();call('/rooms/code/'+encodeURIComponent(c)).then(()=>{closeSheet();location.hash='#/join/'+c}).catch(e=>liErr(f.c,e.er==='none'?'Такого кода нет. Проверь буквы и цифры':NTE[e.er]||NTE.net))},
 grsave(f,v){const n=f.n.value.trim(),d=f.d.value.trim(),e=Guard.text(n+' '+d);if(e)return fe(f,e);withEm(f,(o,lg)=>post(f,v?`/rooms/${v}/set`:'/rooms',{kind:'group',n,d,wr:f.wr.value,jn:f.jn.value,...o},v?lg?'Сохранили, картинка на проверке':'Сохранили':'',r=>{if(!v){location.hash='#/chat/'+r.id;setTimeout(()=>grAdd(r.id),350)}}))},
 clsave(f,v){const id=v.split('|')[0],n=f.n.value.trim(),tag=f.t.value.trim().toUpperCase(),d=f.d.value.trim(),e=Guard.text(n+' '+tag+' '+d);if(e)return fe(f,e);withEm(f,(o,lg)=>post(f,id?`/rooms/${id}/set`:'/rooms',{kind:'clan',n,tag,d,lv:f.lv.value,jn:f.jn.value,...o},id?'Сохранили':lg?'Клан создан, логотип на проверке':'Клан создан',r=>{location.hash='#/clans/c/'+r.id}))},
 report(f,v){const why=f.r.value;closeSheet();act('/report',{n:v,why,...(U.rpm?{mid:un(U.rpm)}:{})},'Жалоба отправлена, спасибо');U.rpm=''},
 delacc(f){if(f.w.value.trim().toUpperCase()!=='УДАЛИТЬ')return toast('Напиши слово УДАЛИТЬ');call('/me/delete',{nick:me_.n}).then(async()=>{for(const k of['ryve-snap',KEY])localStorage.removeItem(k);if(es){es.close();es=null}closeSheet();S=JSON.parse(JSON.stringify(BASE));me_=null;location.hash='#/home';await sync();toast('Профиль удалён')}).catch(say)}
});
/* сообщения: эти кнопки чат вызывает и сам, поэтому меняем оба набора */
const om=m=>/^n\d+$/.test(m||'');
const CA={
 crx(v){const[id,e]=v.split('|');CH.shut();if(!om(id))return;need(()=>{const x=S.cx.rx;if(x[id]===e)delete x[id];else x[id]=e;render();call(`/msgs/${un(id)}/rx`,{e:x[id]||''}).catch(say)})},
 cvote(v){const[id,i]=v.split('|');if(!om(id))return;need(()=>{const x=S.cx.vt;if(x[id]===+i)delete x[id];else x[id]=+i;render();call(`/msgs/${un(id)}/vote`,{i:x[id]===undefined?null:x[id]}).catch(say)})},
 cpin(v){CH.shut();const c=CH.V.cid,on=S.cx.pin[c]===v;act(`/rooms/${room[c]}/pin`,{id:on?0:un(v)},on?'Сообщение откреплено':'Сообщение закреплено')},
 cdel2(){const id=CH.V.del;closeSheet();if(!om(id))return;call(`/msgs/${un(id)}/del`,{}).then(()=>{const c=CH.V.cid;S.sent[c]=(S.sent[c]||[]).filter(m=>m.id!==id);render()}).catch(say)},
 cmute(v){CH.shut();const x=S.cx.mute,on=!x[v];on?x[v]=1:delete x[v];const o=sheet.open;render();if(o)A.cinfo(v);if(room[v])call(`/rooms/${room[v]}/mute`,{on}).catch(say);toast(on?'Звук выключен':'Звук включён')},
 cdm(v){closeSheet();location.hash='#/chat/dm-'+v}};
Object.assign(CH.A,CA);Object.assign(A,CA);
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset)return;if(t.dataset.pv)act('/me',{pv:{...S.pv,[t.dataset.pv]:t.value}},'Сохранили');else if(t.dataset.pid==='pubg'&&me_)act('/me',{pid:t.value.trim()},'Сохранили')});
{const nb=F.nbid,ak=F.askid,sv=v=>me_&&call('/me',{pid:v}).then(sync).catch(say);F.nbid=(f,g)=>{nb(f,g);if(g==='pubg')sv(S.pid.pubg)};F.askid=(f,g)=>{if(g==='pubg')sv(f.i.value.trim());ak(f,g)};const lp=F.lkpid;F.lkpid=f=>{const v=f.i.value.trim();lp(f);sv(v)}}
/* приглашения и заявки в друзья над списком чатов */
const invUI=()=>inv.length?`<div class="nti">${inv.map(x=>x.k==='fr'?`<div class="uzr"><span class="cav">${ini(x.by,pInfo(x.by).c)}</span><span class="g"><b>${esc(x.by)}</b><small>Хочет в друзья</small></span><button class="b s go" data-a="ntfr" data-v="${esc(x.by)}|1">Принять</button><button class="ib" data-a="ntfr" data-v="${esc(x.by)}|" aria-label="Отклонить">${ic('x')}</button></div>`:`<div class="uzr"><span class="cav">${crest(paint({},x.r))}</span><span class="g"><b>${esc(x.r.n)}</b><small>${esc(x.by)} зовёт в ${x.r.kind==='team'?'команду':x.r.kind==='clan'?'клан':'группу'}</small></span><button class="b s go" data-a="ntinv" data-v="${x.r.id}|1">Принять</button><button class="ib" data-a="ntinv" data-v="${x.r.id}|" aria-label="Отклонить">${ic('x')}</button></div>`).join('')}</div>`:'';
/* страница приглашения: одна для команды, клана и группы */
const cd={};
const codePage=c=>{c=String(c||'').toUpperCase();const r=cd[c];if(r===undefined){cd[c]=null;call('/rooms/code/'+encodeURIComponent(c)).then(x=>{cd[c]=x},()=>{cd[c]=0}).then(render)}
 if(r===0)return`<div style="margin-top:26px">${empty('brand/guest-chat.webp','Ссылка больше не работает','Попроси прислать новую','<a class="b go" href="#/home">На главную</a>')}</div>`;if(!r)return'<div class="note" style="padding:60px 0;text-align:center" role="status">Открываем приглашение…</div>';
 const inn=me_&&r.m.some(m=>m[0]===me_.n),k={team:'команду',clan:'клан',group:'группу'}[r.kind];return`<section class="card joinp grj">${crest(paint({},r))}<p class="note">Приглашение в ${k}</p><h1>${esc(r.n)}</h1>${r.d?`<p>${esc(r.d)}</p>`:''}<div class="grj-m">${r.m.slice(0,5).map(m=>ini(m[0],m[3])).join('')}<span>${pl(r.m.length,'участник','участника','участников')}</span></div>${inn?`<a class="b go" href="${r.kind==='team'?'#/teams/my':r.kind==='clan'?'#/clans/c/'+r.id:'#/chat/'+r.id}">Открыть</a>`:`<button class="b go" data-a="ntjoin" data-v="${esc(c)}">${guest()?'Войти и вступить':r.kind==='team'||r.jn==='link'||r.jn==='open'?'Вступить':'Подать заявку'}</button>`}</section>`};
/* страницы игрока и свой профиль без придуманной статистики */
const face=(p,mi)=>{const t=mi?inTeam()?MINE:null:inTeam()&&MINE.m.some(m=>m[0]===p.n)?MINE:TEAMS.find(t=>t.mem.some(m=>m[0]===p.n)),c=S.mcl.find(c=>c.mm.some(m=>grNm(m[0])===p.n));return`<section class="card pane ntp"><div class="ntp-h">${ini(p.n,p.c)}<div><h1>${esc(p.n)}</h1><p class="note">${mi?'Это ты':p.on?'<span class="onl">в сети</span>':'Игрок RYVE ARENA'}</p></div></div>${p.about?`<p class="ntp-a">${mi?esc(p.about):p.about}</p>`:''}<dl class="kv okv">${[['Роль',p.role],['Уровень',p.lv],['Играет','после '+p.at+' МСК'],['Микрофон',p.mic?'Есть':'Нет'],['Команда',t?`<a href="#/teams/${t===MINE?'my':t.id}">${t.n}</a>`:'Не видно в поиске'],['Клан',c?`<a href="#/clans/c/${c.id}">${c.n}</a>`:'Нет']].map(x=>`<div><dt>${x[0]}</dt><b>${x[1]}</b></div>`).join('')}</dl>${mi?`<div class="row"><button class="b go" data-a="form">${me_.look?'Изменить анкету':'Ищу команду'}</button><button class="b" data-a="nick0">Сменить ник</button></div>`:`<div class="row"><button class="b go" data-a="dmto" data-v="${esc(p.n)}">${ic('chat')}Написать</button>${pvFrB(p.n)}${S.role==='captain'?`<button class="b" data-a="invite" data-v="${esc(p.n)}"${S.inv[p.n]?' disabled':''}>${S.inv[p.n]?'Приглашён':'В команду'}</button>`:''}<button class="ib box" data-a="dmi" data-v="${esc(p.n)}" aria-label="Ещё">${ic('dots')}</button></div>`}</section>`};
const pls={};const player=n=>{try{n=decodeURIComponent(n||'')}catch(e){}if(me_&&n===me_.n)return profile(['profile']);const p=PLAYERS.find(p=>p.n===n)||pls[n];if(p===undefined){pls[n]=null;call('/players/'+encodeURIComponent(n)).then(x=>{x.about=hs(x.about);PVX[x.n]=x.pv;pls[n]=x},()=>{pls[n]=0}).then(render)}
 return p?`<div class="ntpw">${face(p)}</div>`:p===0?`<div style="margin-top:26px">${empty('brand/guest-matches.webp','Игрок не найден','Возможно, он сменил ник или закрыл профиль','<a class="b go" href="#/teams">К командам</a>')}</div>`:'<div class="note" style="padding:60px 0;text-align:center" role="status">Открываем профиль…</div>'};
PAGES.join=r=>codePage(r[1]);PAGES.g=r=>codePage(r[1]);PAGES.player=r=>player(r[1]);
{const z=PAGES.clans;PAGES.clans=r=>z(r[1]==='c'?r:['clans','all'])}
/* старт: сначала прошлый снимок, чтобы ничего не мигало, потом свежий */
try{const d=JSON.parse(localStorage.getItem('ryve-snap'));if(d)put(d);else put({me:null})}catch(e){put({me:null})}
queueMicrotask(()=>onRoute());
{const q=new URLSearchParams(location.search).get('vhod');if(q)history.replaceState(null,'',location.pathname+location.hash);
 addEventListener('load',async()=>{load();cups();setInterval(cups,6e4);await sync();if(q==='ok'&&me_)me_.fresh?nickAsk():toast('С возвращением, '+me_.n);else if(q==='link')toast('Аккаунт привязан');else if(q)say(q)})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me_&&(!es||es.readyState===2))sync()});
/* колокольчик: заявки и приглашения, ответы поддержки добавит сайт */
const notes=()=>[...inv.map(x=>x.k==='fr'?['fr'+x.by,'user',x.by+' хочет в друзья','Ответь в «Общении»','#/chat','Общение']:['iv'+x.r.id,'team','Приглашение: '+x.r.n,x.by+' зовёт к себе','#/chat','Общение']),...(S.role==='captain'?MINE.rq.map(n=>['rq'+n,'team',n+' хочет в команду','Прими или отклони заявку','#/teams/my','Команды']):[]),...S.mcl.filter(c=>c.id===S.clan&&c.lead).flatMap(c=>(c.rq||[]).map(n=>['cq'+n,'swords',n+' хочет в клан',c.n,'#/clans/c/'+c.id,'Команды']))];
/* поддержка */
const tkOn=id=>S.tk.find(t=>t.id===id);
Object.assign(A,{tkst(v){const o=tkOn(v).st==='open';act('/tickets/'+v,{st:o?0:1},o?'Отметили как решённое':'Обращение снова открыто')}});
Object.assign(F,{ticket(f){const m=f.m.value.trim();if(!m)return;need(()=>post(f,'/tickets',{topic:f.t.value,o:f.o?f.o.value:'',m},'Обращение отправлено. Ответ придёт сюда',r=>{location.hash='#/help/t/'+r.id}),'Войди, чтобы получить ответ. Текст обращения сохранится')},tkr(f,v){const m=f.t.value.trim();if(m)act('/tickets/'+v,{m},0,()=>{const i=$('.snd [name=t]');if(i)i.value=''})}});
return{notes,push,call,sync,invUI,waysUI,me:()=>me_,rq:n=>!!asks[n],read:(c,m)=>m.srv?m.srv<=(rdOf[c]||0):false,edit(id,t){const c=CH.V.cid,m=(S.sent[c]||[]).find(m=>m.id===id);if(!m||!om(id))return;const was=m.t;m.t=t;m.e=1;render();call(`/msgs/${un(id)}/edit`,{t}).catch(e=>{m.t=was;render();say(e)})},prof:()=>`<div class="ntpw">${face({...me_,c:'#3F6212'},1)}</div>`}
})();
