/* Общение: список чатов, переписка, ответы, реакции, фото, голосовые, опросы.
   Состояние S.cx и S.sent хранится в браузере, файлы лежат в IndexedDB. Ответы собеседников в прототипе разыграны. */
const CH=(()=>{
const SEED={
 clan:[{by:'Лидер',t:'Решающий бой войны в 20:00. Отметьтесь, кто играет',at:'13:10',day:-1,pin:1},{by:'Лидер',poll:{q:'Кто играет в решающем бою?',o:['Играю','В запас','Не могу'],n:[14,3,5]},at:'13:11',day:-1},{by:'Kite',t:'Наш сквад в деле, берём Erangel',at:'16:05',rx:{'🔥':7}},{by:'Лидер',t:'Топ клана за неделю: RYVE Wolves. Так держать!',at:'16:30',rx:{'👏':18,'❤️':6}}],
 team:[{by:'Mirra',t:'Разобрала вчерашний матч: теряем круг на ротациях, выходим поздно',at:'22:14',day:-1,rx:{'👍':2}},{by:'Osk',t:'Согласен. Давайте дальше выходить на второй зоне',at:'22:16',day:-1},
  {by:'Vektor',t:'В 19:00 разминка, потом кастомки. Все будут?',at:'17:05'},{by:'Mirra',t:'Буду к 19:10',at:'17:22',re:2},{by:'Osk',t:'Я на месте. Кто берёт снайперку?',at:'17:40',rx:{'🔥':1}},
  {by:'Mirra',poll:{q:'Во сколько играем завтра?',o:['18:00','19:30','21:00'],n:[1,1,0]},at:'17:48'},
  {by:'Vektor',t:'Найдём четвёртого и подаём заявку',cup:'winter',at:'18:02',rx:{'🔥':2,'❤️':1}}],
 cup:[{by:'Судья',t:'Добро пожаловать! Правила закреплены, вопросы пишите сюда',at:'17:50',pin:1},{by:'Судья',t:'Комната откроется за 15 минут до старта',at:'18:05',rx:{'👍':14}},{by:'Kite',t:'А карты те же?',at:'18:12'},{by:'Судья',t:'Да, Erangel и Miramar',at:'18:14',re:2,rx:{'👍':6}},{by:'Rune',t:'Первый раз играю, волнуюсь',at:'18:18'},{by:'Nova',t:'Всем удачи',at:'18:21',rx:{'❤️':9,'🔥':4}}],
 lfg:[{by:'Moss',t:'Ищу спокойный сквад на выходные, могу подменить капитана',at:'18:02'},{by:'Tenzo',t:'Собираем дуо на «Вечерний дуэт», нужен штурмовик',cup:'duo',at:'18:30'},{by:'Drax',t:'Могу после девяти',at:'18:33',re:1}],
 news:[{by:'RYVE ARENA',t:'В магазине появились костюмы «Миравикс» и машины Bentley',at:'12:00',day:-1,rx:{'🔥':48,'❤️':21}},{by:'RYVE ARENA',t:'Открыли регистрацию на «Зимнюю битву». 16 сквадов, старт в 18:00 МСК',cup:'winter',at:'17:45',rx:{'🔥':112,'👍':64,'❤️':30}}],
 pubg:[{by:'Drax',t:'Кто пробовал новый режим?',at:'15:20'},{by:'Moss',t:'Вчера играли, весело',at:'15:22',rx:{'👍':3}},{by:'Moss',stk:'again',at:'15:23'}],
 'gr-eve':[{by:'Kite',t:'Сегодня собираемся в 20:30, нужны ещё двое',at:'16:10',pin:1},{by:'Moss',t:'Я буду, могу подсадить новичка',at:'16:24',rx:{'👍':2}},{by:'Lumen',t:'Опоздаю минут на десять',at:'16:31'}],
 'gr-duo':[{by:'Mirra',t:'Добро пожаловать! Пиши, с кем и во сколько играешь',at:'12:00',pin:1}],
 dm:[{by:'Kite',t:'Привет! Видел, ты ищешь сквад. Сыграем вечером?',at:'16:40'}],
 'dm-Nova':[{by:'Nova',t:'Скинула точки высадки на Miramar, посмотри до завтра',at:'14:05',day:-1},{own:1,t:'Спасибо, вечером разберу',at:'14:20',day:-1,rx:{'👍':1}},{by:'Nova',t:'Проверим на деле?',iv:['duel','pubg'],at:'17:30'}],
 'dm-Genesis':[{by:'Genesis',t:'Привет! Осталось два места на завтрашний сквад, приходи с командой',iv:['cup','gn1'],at:'15:10'}],
 'dm-Tenzo':[{by:'Tenzo',t:'Привет! Нужен четвёртый в лобби, играем спокойно',iv:['lobby','pubg'],at:'18:20'}]};
const REPLY={clan:['Принято, записал','Ждём в субботу','Отлично!'],team:['Принято','Я за','Ок, буду в лобби','Поддерживаю. Микрофон проверю заранее'],cup:['Удачи!','Судья сейчас ответит','Увидимся в комнате'],lfg:['Напиши в личку','А какая роль нужна?','Могу сегодня'],pubg:['Согласен','Попробую вечером'],dm:['Отлично, тогда в 20:00?','Кину приглашение в лобби','Договорились','А какая у тебя роль?']};
const QUICK=['👍','❤️','🔥','😂','😮','😢','👏'];
const EMO='😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 😘 😎 🤩 🥳 😏 😒 😔 😢 😭 😤 😡 🤯 😳 🥶 😱 🤔 🤫 🙄 😴 🤝 👍 👎 👏 🙏 💪 👌 ✌️ 🤞 👊 👋 🔥 ⭐ ⚡ 💥 💯 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 🎮 🕹️ 🎯 🏆 🥇 🥈 🥉 🎁 🎉 🚀 🚗 ✈️ 🪂 🔫 💣 🛡️ ⚔️ 🗺️ ⏰ ✅ ❌ ❓ ❗ 🍗 ☕ 🍕'.split(' ');
/* наборы стикеров: вкладки и последние отправленные */
const stkK=()=>{const r=(X().rs||[]).length;return V.pk&&(V.pk!=='rs'||r)?V.pk:r?'rs':STK.PACK[0].id};
const stkT=()=>{const k=stkK(),r=(X().rs||[]).length;return`<div class="pks" role="group" aria-label="Наборы стикеров">${r?`<button data-a="cstp" data-v="rs" aria-pressed="${k==='rs'}">${ic('clock')}<span>Недавние</span></button>`:''}${STK.PACK.map(p=>`<button data-a="cstp" data-v="${p.id}" aria-pressed="${k===p.id}">${STK.draw(p.l[0][0])}<span>${p.n}</span></button>`).join('')}</div>`};
const stkP=()=>{const k=stkK(),l=k==='rs'?X().rs:STK.PACK.find(p=>p.id===k).l.map(x=>x[0]);return l.map(s=>`<button data-a="cstk" data-v="${s}" aria-label="${STK.name(s)}">${STK.draw(s)}</button>`).join('')};
const ON=['Лидер','Mirra','Vektor','Osk','Kite','Nova','Drax','Судья'];
const X=()=>{const x=S.cx||(S.cx={});for(const k of['pin','mute','top','rd','nw','rx','del','ed','dr','vt'])x[k]=x[k]||{};return x};
const V={cid:'',re:'',ed:'',sep:'',bot:1,fresh:0,emo:'',find:null,q:'',fd:'all',ty:{},wt:{},fl:''};
const URLS={};let R=null,au=null,auId='',rate=1,uid=0;

/* ---- файлы ---- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('ryve-chat',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=no});
const put=async(k,b)=>{URLS[k]=URL.createObjectURL(b);try{(await db()).transaction('f','readwrite').objectStore('f').put(b,k)}catch(e){}};
const load=async k=>{if(k in URLS)return;URLS[k]='';try{const r=(await db()).transaction('f').objectStore('f').get(k);r.onsuccess=()=>{if(r.result){URLS[k]=URL.createObjectURL(r.result);render()}}}catch(e){}};
const src=k=>{if(NET&&k.length>19&&!URLS[k])return CFG.api+'/files/'+k;if(!URLS[k])load(k);return URLS[k]||''};

/* ---- данные ---- */
const PAL=['#7C3AED','#0E7490','#B45309','#9F1239','#1D4ED8','#4D7C0F'];
const col=n=>{const m=MINE.m.find(m=>m[0]===n)||[],p=PLAYERS.find(p=>p.n===n);return m[2]||p&&p.c||(n==='RYVE ARENA'||n==='Судья'?'#4D7C0F':PAL[[...n].reduce((s,c)=>s+c.charCodeAt(0),0)%PAL.length])};
const dmO=id=>({id,n:id.slice(3),dm:1,un:0,c:col(id.slice(3))});
const isCh=c=>c.id==='news'||!!c.org, orgBy=n=>n&&Object.keys(ORGS).find(k=>ORGS[k].n===n);
/* первое сообщение от незнакомого игрока: сначала запрос */
const RQS=['Tenzo'], rqW=c=>NET?!!c.dm&&NT.rq(c.n):c.dm&&RQS.includes(c.n)&&!(S.rq||{})[c.n]&&!(S.sent['dm-'+c.n]||[]).length;
const cuO=id=>{const k=id.slice(4),u=CUPS.find(x=>x.id===k),l=k.startsWith('l-');return u||l?{id,cu:k,n:u?u.n:'Чат матча',un:0,c:'#8A4B0F'}:null}, cuN=c=>{const u=CUPS.find(x=>x.id===c.cu);return u?u.c*perTeam(u.f):2};
const chats=cur=>{const l=CHATS.filter(c=>!(c.own&&!(c.clan?myClan():inTeam()))&&!(c.dm&&guest())),ids=new Set(l.map(c=>c.id)),add=id=>{if(!id||ids.has(id))return;const o=/^dm-./.test(id)&&!guest()?dmO(id):/^cup-./.test(id)?cuO(id):/^org-./.test(id)&&ORGS[id.slice(4)]?{id,org:id.slice(4),n:ORGS[id.slice(4)].n,un:0}:null;if(o){ids.add(id);l.push(o)}};
  if(!NET)add('dm-Nova'),add('dm-Genesis');if(!NET&&(S.rq||{}).Tenzo!=='n'&&pvMy('msg')==='all')add('dm-Tenzo');if(!guest()&&secOn('orgs'))Object.keys(S.of||{}).forEach(k=>add('org-'+k));Object.keys(S.join).forEach(k=>['joined','ready'].includes(S.join[k])&&k!=='open'&&add('cup-'+k));Object.keys(S.sent).forEach(k=>S.sent[k].length&&add(k));if(!guest()&&secOn('groups'))grL().forEach(g=>{if(!ids.has(g.id)){ids.add(g.id);l.unshift({id:g.id,n:g.n,gr:g,un:0})}});add(cur);const cl=myClan();return l.map(c=>c.clan&&cl?Object.assign({},c,{n:cwC(cl).n,cid:cl,un:cl==='c-ryve'?c.un:0}):c)};
const chat=id=>chats(id).find(c=>c.id===id);
const msgs=c=>{const x=X(),seed=NET?[]:(c.clan&&c.cid&&c.cid!=='c-ryve'?[{by:'RYVE ARENA',t:'Чат клана «'+c.n+'» открыт. Здесь удобно договариваться об играх',at:'12:00',pin:1}]:SEED[c.id]||(c.org?[...orgPosts(c.org)].reverse().map(p=>({by:c.n,t:p.t+'\n'+p.d,go:p.go,at:p.at,day:p.off,rx:{'🔥':Math.round((p.l||0)/9)||1}})):c.cu?[{by:'Судья',t:'Добро пожаловать! Комнату откроем за 15 минут до старта, вопросы пишите сюда',at:'12:00',pin:1},{by:'Nova',t:'Всем удачи',at:'12:40',rx:{'❤️':3}}]:[])).map((m,i)=>Object.assign({},m,{id:c.id+'-'+i,re:m.re===undefined?'':c.id+'-'+m.re}));
  return seedDay(seed).concat((S.sent[c.id]||[]).map((m,i)=>Array.isArray(m)?{id:'l'+c.id+i,by:m[0],t:m[1],at:m[2],stk:m[3],own:1}:m)).filter(m=>!x.del[m.id]).map(m=>x.ed[m.id]?Object.assign({},m,{t:x.ed[m.id],e:1}):m)};
/* в примерах есть вечерние сообщения: если это время ещё не наступило, весь разговор сдвигаем на вчера */
const seedDay=l=>{const t=mskHM();return l.some(m=>!m.day&&m.at>t)?l.map(m=>Object.assign({},m,{day:(m.day||0)-1})):l};
const isMe=(m,c)=>!guest()&&(m.own&&(!c.team||!m.by||m.by===me())||c.team&&m.by===me());
const unr=c=>{const x=X();if(rqW(c)&&!x.rd[c.id])return 1;return(x.rd[c.id]?0:c.un||0)+(x.nw[c.id]||0)};
const total_=()=>guest()?0:chats().filter(c=>!X().mute[c.id]).reduce((s,c)=>s+unr(c),0);
const kind=c=>c.gr?'gr':c.dm?'dm':c.team?'team':c.clan?'clan':'';
const FE={dm:['Личных сообщений пока нет','<button class="b s" data-a="cnew">Написать игроку</button>'],team:['Ты пока не в команде','<a class="b s" href="#/teams">Найти команду</a>'],gr:['Собери группу для своих игр','<button class="b s" data-a="grnew">Создать группу</button>'],clan:['Ты пока не в клане','<a class="b s" href="#/clans/all">Выбрать клан</a>']};
const brief=m=>m.iv?'Приглашение: '+(ivI(m.iv[0],m.iv[1])||{t:'турнир'}).t:m.stk?'Стикер «'+STK.name(m.stk)+'»':m.voc?'Голосовое сообщение':m.img?(m.t||'Фото'):m.poll?'Опрос: '+m.poll.q:m.t||'';
const canW=c=>!guest()&&!isCh(c)&&!rqW(c)&&!(c.dm&&S.block[c.n])&&!(c.gr&&c.gr.wr==='adm'&&!grRole(c.gr))&&!pvShut(c);
/* игрок открыл личные сообщения только друзьям. Начатый разговор остаётся */
const pvShut=c=>c.dm&&!pvOk(c.n,'msg')&&!(SEED[c.id]||[]).length&&!(S.sent[c.id]||[]).length;
const read_=m=>NET?NT.read(V.cid,m):!m.ts||Date.now()-m.ts>1500;
const lbl=d=>{const o=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(new Date().setHours(0,0,0,0)))/864e5);return o===0?'Сегодня':o===-1?'Вчера':d.getDate()+' '+MG[d.getMonth()]};
const seen=c=>{if(V.ty[c.id])return`<span class="typ">${c.dm?'печатает':V.ty[c.id]+' печатает'}<i></i><i></i><i></i></span>`;if(c.gr)return pl(c.gr.m.length,'участник','участника','участников')+(l=>l?', '+l+' в сети':'')(c.gr.m.filter(m=>ON.includes(m[0])).length);if(c.dm)return S.block[c.n]?'Заблокирован':ON.includes(c.n)?'<span class="onl">в сети</span>':'недавно в сети';if(c.team){const r=roster();return pl(r.length,'участник','участника','участников')+', '+r.filter(m=>ON.includes(m[0])).length+' в сети'}return c.clan?(k=>k.mm?pl(k.mm.length,'участник','участника','участников'):pl(k.m,'участник','участника','участников')+', 12 в сети')(cwC(c.cid||'c-ryve')):c.org?nf(orgFo(c.org))+' следят':c.cu?'Чат участников, '+pl(cuN(c),'игрок','игрока','игроков'):c.id==='news'?'Канал, 12 480 подписчиков':c.id==='cup'?'56 участников, 31 в сети':c.id==='lfg'?'1 204 участника, 86 в сети':'3 910 участников, 214 в сети'};

/* ---- кусочки ---- */
const ava=c=>`<span class="cav">${c.gr?grAva(c.gr):c.team?crest(MINE):c.clan?crest(cwC(c.cid||'c-ryve')):c.org?orgAv(c.org):c.dm&&orgBy(c.n)?orgAv(orgBy(c.n)):c.id==='news'?`<span class="in nws">${ic('horn')}</span>`:c.id==='cup'||c.cu?`<span class="in" style="background:#8A4B0F">${ic('cup')}</span>`:c.id==='lfg'?`<span class="in" style="background:#5B2BB5">${ic('team')}</span>`:c.id==='pubg'?`<span class="in" style="background:#0E6577">${ic('pad')}</span>`:ini(c.n,c.c)}${c.dm&&ON.includes(c.n)?'<i class="ond"></i>':''}</span>`;
const mk=(s,q)=>{s=esc(s);if(!q)return s;const e=esc(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return s.replace(new RegExp('('+e+')','gi'),'<mark>$1</mark>')};
const fmt=(t,q)=>t.split(/(https?:\/\/[^\s]+|@[\p{L}\d_]+)/u).map((s,i)=>i%2?s[0]==='@'?`<b class="mn">${esc(s)}</b>`:`<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">${esc(s)}</a>`:mk(s,q)).join('');
const big=t=>t&&/^(\p{Extended_Pictographic}|\uFE0F|\u200d|\s){1,8}$/u.test(t);
const tick=m=>`<svg class="tk ${read_(m)?'rd':''}" viewBox="0 0 20 12" aria-label="${read_(m)?'Прочитано':'Отправлено'}"><path d="M1.500 6.500l3.500 3.500 7-8"/>${read_(m)?'<path d="M8 9l1.500 1 7.500-8"/>':''}</svg>`;
const mmss=s=>(s/60|0)+':'+String(Math.floor(s%60)).padStart(2,'0');

function row(c,cur){const x=X(),l=msgs(c),m=l.at(-1),n=unr(c),d=x.dr[c.id],on=c.id===cur,mu=x.mute[c.id];
  const p=V.ty[c.id]?`<span class="typ">${c.dm?'печатает':V.ty[c.id]+' печатает'}<i></i><i></i><i></i></span>`:d&&!on?`<em>Черновик:</em> ${esc(d)}`:m?(isMe(m,c)?'Ты: ':c.dm||isCh(c)?'':m.by+': ')+esc(brief(m)):'Начни разговор';
  return`<a class="ci" data-key="r-${esc(c.id)}" data-chat="${esc(c.id)}" href="#/chat/${esc(c.id)}"${on?' aria-current="page"':''}>${ava(c)}<div><b><span>${esc(c.n)}</span>${rqW(c)?'<i class="rqt">Запрос</i>':''}${mu?ic('mute'):''}</b><p>${p}</p></div><div class="ci-e"><time>${m&&isMe(m,c)?tick(m):''}${m?(m.day===-1?'вчера':m.day<-1?dm(m.day):m.at):''}</time>${n&&!on?`<u class="${mu?'mu':''}">${n}</u>`:x.top[c.id]||c.team&&x.top[c.id]===undefined?`<i class="pn">${ic('pin')}</i>`:''}</div></a>`}
function side(cur){const x=X(),q=V.q.trim().toLowerCase();let l=chats(cur);const F_=[['all','Все'],['dm','Личные'],...secOn('groups')?[['gr','Группы']]:[],['team','Команда'],...secOn('clans')?[['clan','Клан']]:[]];
  const isTop=c=>x.top[c.id]===undefined?!!c.team:x.top[c.id],ord=c=>Math.max(0,...(S.sent[c.id]||[]).map(m=>m.ts||0));
  l=l.map((c,i)=>[c,i]).sort((a,b)=>isTop(b[0])-isTop(a[0])||ord(b[0])-ord(a[0])||a[1]-b[1]).map(a=>a[0]);
  let body;
  if(q){const a=l.filter(c=>c.n.toLowerCase().includes(q)),h=l.flatMap(c=>msgs(c).filter(m=>(m.t||'').toLowerCase().includes(q)).map(m=>[c,m])).reverse().slice(0,20);
    body=(a.length?a.map(c=>row(c,cur)).join(''):'')+(h.length?`<p class="cl-h">Сообщения</p>`+h.map(([c,m])=>`<button class="ci" data-a="cgo" data-v="${esc(c.id)}|${m.id}">${ava(c)}<div><b>${esc(c.n)}</b><p>${isMe(m,c)?'Ты':m.by}: ${mk(m.t,V.q.trim())}</p></div><div class="ci-e"><time>${m.at}</time></div></button>`).join(''):'')||'<p class="cl-0">Ничего не нашлось</p>'}
  else body=(l.filter(c=>V.fd==='all'||kind(c)===V.fd).map(c=>row(c,cur)).join('')||`<div class="cl-0"><p>${guest()?'Войди, чтобы видеть свои чаты':FE[V.fd][0]}</p>${guest()?'<button class="b s" data-a="login">Войти</button>':FE[V.fd][1]}</div>`)+(V.fd==='all'?`<a class="ci" data-key="help" href="#/help"><span class="cav"><span class="in hlpi">${ic('help')}</span></span><div><b>Поддержка</b><p>Вопросы о заказах и турнирах</p></div>${unTk()?`<div class="ci-e"><u>${unTk()}</u></div>`:''}</a>`:'');
  return`<div class="clist"><div class="cl-t"><h1>Общение</h1><button class="ib" data-a="cnew" aria-label="Новое сообщение">${ic('pen')}</button></div><div class="cl-q">${ic('find')}<input class="inp" id="cq" type="search" placeholder="Поиск" aria-label="Поиск по чатам и сообщениям" autocomplete="off" value="${esc(V.q)}"></div>
  <div class="cfd" role="group" aria-label="Папки">${F_.map(([k,n])=>{const u=l.filter(c=>(k==='all'||kind(c)===k)&&unr(c)&&!x.mute[c.id]).length;return`<button data-a="cfd" data-v="${k}" aria-pressed="${V.fd===k}">${n}${u?`<small>${u}</small>`:''}</button>`}).join('')}</div><div class="cl-b">${NET?NT.invUI():''}${body}</div></div>`}

function body(m,c,q){let h='';
  if(m.img)h+=`<div class="phs n${m.img.length}">${m.img.map(k=>`<button data-a="cph" data-v="${k}" aria-label="Открыть фото">${src(k)?`<img src="${src(k)}" alt="Фото" draggable="false">`:''}</button>`).join('')}</div>`;
  if(m.stk)h+=STK.draw(m.stk,'sti');
  if(m.voc){const v=m.voc,on=auId===m.id;h+=`<div class="voc" id="v-${m.id}" style="--p:0"><button class="vpl" data-a="cpl" data-v="${m.id}" aria-label="${on&&au&&!au.paused?'Пауза':'Слушать'}">${ic(on&&au&&!au.paused?'pause':'play')}</button><div class="vw">${v.w.map((a,i)=>`<i style="height:${Math.max(12,a)}%;--i:${i/v.w.length}"></i>`).join('')}</div><span class="num">${mmss(v.d)}</span><button class="vr num" data-a="crate" aria-label="Скорость">${rate}×</button></div>`}
  if(m.poll){const p=m.poll,my=X().vt[m.id],n=p.n.map((a,i)=>a+(my===i?1:0)),s=n.reduce((a,b)=>a+b,0),d=my!==undefined;h+=`<div class="pol"><b>${mk(p.q,q)}</b><small>Опрос, ${pl(s,'голос','голоса','голосов')}</small>${p.o.map((o,i)=>`<button data-a="cvote" data-v="${m.id}|${i}" aria-pressed="${my===i}"><span>${esc(o)}</span>${d?`<em class="num">${s?Math.round(n[i]/s*100):0}%</em>`:''}<i style="width:${d&&s?n[i]/s*100:0}%"></i></button>`).join('')}</div>`}
  if(m.t)h+=`<div class="tx${big(m.t)&&!m.img?' bg':''}">${fmt(m.t,q)}</div>`;
  if(m.nw){const u=nwT(NEWS.find(u=>u.id===m.nw)||{});if(u.id)h+=`<a class="ccup" href="#/news/${u.id}">${pic(u.img)}<div><b>${u.n}</b><span>${ESP[u.g].n}</span></div>${ic('r')}</a>`}
  if(m.cup){const u=CUPS.find(u=>u.id===m.cup);if(u)h+=`<a class="ccup" href="#/cups/${u.id}">${pic(u.img)}<div><b>${u.n}</b><span>${when(u)}</span></div>${ic('r')}</a>`}
  if(m.iv)h+=ivCard(m,isMe(m,c));if(m.go)h+=`<a class="b s cgo" href="${m.go[1]}">${m.go[0]}</a>`;
  return h}
const reacts=m=>{const my=X().rx[m.id],r=Object.assign({},m.rx);if(my)r[my]=(r[my]||0)+1;const e=Object.entries(r);return e.length?`<div class="rxs">${e.map(([k,n])=>`<button data-a="crx" data-v="${m.id}|${k}" aria-pressed="${my===k}" aria-label="${k}, ${n}">${k}<span class="num">${n}</span></button>`).join('')}</div>`:''};
function thread(c){const l=msgs(c),x=X(),q=V.find?V.find.q.trim():'',grp=!c.dm&&!isCh(c),first=(S.sent[c.id]||[]).find(m=>m.ts),base=new Date(first?first.ts:Date.now());let day='';
  const hit=q?l.filter(m=>brief(m).toLowerCase().includes(q.toLowerCase())):[];if(V.find){V.find.n=hit.length;V.find.i=Math.min(V.find.i,Math.max(0,hit.length-1));V.find.id=hit.length?hit[hit.length-1-V.find.i].id:''}
  const pid=x.pin[c.id]===undefined?(l.find(m=>m.pin)||{}).id:x.pin[c.id],pm=pid&&l.find(m=>m.id===pid);
  const list=l.map((m,i)=>{const mi=isMe(m,c),p=l[i-1],n=l[i+1],who=m=>isMe(m,c)?'*':m.by,dd=lbl(m.ts?new Date(m.ts):new Date(base.getFullYear(),base.getMonth(),base.getDate()+(m.day||0))),nd=dd!==day;day=dd;const sep=V.sep===m.id;
    const f=!p||nd||sep||who(p)!==who(m),e=!n||who(n)!==who(m)||!m.day!==!n.day,r=m.re&&l.find(y=>y.id===m.re),bare=m.stk||big(m.t)&&!m.img&&!m.re;
    return(nd?`<div class="dsep" data-key="d-${m.id}"><span>${dd}</span></div>`:'')+(sep?`<div class="nsep" data-key="new" id="nsep">Новые сообщения</div>`:'')+
    `<div class="m ${mi?'me':''} ${f?'fst':''} ${e?'lst':''} ${grp&&!mi?'gr':''} ${V.fl===m.id?'fl':''}" data-key="${m.id}" data-m="${m.id}">${grp&&!mi?e?`<button class="mav" data-a="cwho" data-v="${esc(m.by)}" aria-label="${esc(m.by)}">${ini(m.by,col(m.by))}</button>`:'<span class="mav"></span>':''}<div class="bub ${bare?'bare':''} ${m.img?'med':''}">${f&&!mi&&!c.dm?`<b class="nm" style="--c:${col(m.by)}">${esc(m.by)}</b>`:''}${m.fw?`<span class="fwd">Переслано от ${esc(m.fw)}</span>`:''}${m.re?`<button class="quo" data-a="cjump" data-v="${m.re}"><b>${r?isMe(r,c)?'Ты':esc(r.by||c.n):'Сообщение'}</b><span>${r?esc(brief(r)):'удалено'}</span></button>`:''}${body(m,c,q)}<span class="mt">${m.e?'изм. ':''}${m.at}${mi?tick(m):''}</span>${reacts(m)}</div><button class="mo" data-a="cmenu" data-v="${m.id}" aria-label="Действия с сообщением">${ic('dots')}</button></div>`}).join('');
  const ty=V.ty[c.id]?`<div class="m gr lst fst" data-key="ty">${grp?`<span class="mav">${ini(V.ty[c.id],col(V.ty[c.id]))}</span>`:''}<div class="bub tyb"><i></i><i></i><i></i></div></div>`:'';
  const em=`<div class="c0">${ava(c)}<h2>${esc(c.n)}</h2><p>Здесь пока пусто. Поздоровайся первым</p>${canW(c)?`<button class="b" data-a="chi" data-v="${esc(c.id)}">👋 Отправить привет</button>`:''}</div>`;
  const rec=V.re&&l.find(m=>m.id===V.re),edm=V.ed&&l.find(m=>m.id===V.ed),d=x.dr[c.id]||'',id=esc(c.id);
  const comp=c.dm&&S.block[c.n]?`<div class="send"><button class="b w" data-a="block" data-v="${esc(c.n)}">Разблокировать, чтобы написать</button></div>`:pvShut(c)&&!guest()?`<div class="rqb"><p>${pvWhy(c.n,'msg')}</p><div class="row">${pvFrB(c.n)}</div></div>`:c.gr&&!canW(c)&&!guest()?`<div class="rqb"><p>Пишут владелец и помощники</p></div>`:rqW(c)?`<div class="rqb"><p><b>${esc(c.n)}</b> пишет впервые. Прими запрос, чтобы ответить</p><div class="row"><button class="b go" data-a="rqy" data-v="${esc(c.n)}">Принять</button><button class="b" data-a="rqn" data-v="${esc(c.n)}">Удалить</button><button class="b bad" data-a="block" data-v="${esc(c.n)}">Заблокировать</button></div></div>`:c.org?`<div class="send"><a class="b w" href="#/o/${c.org}">Открыть страницу ${esc(c.n)}</a></div>`:c.id==='news'?`<div class="send"><button class="b w ${S.notif?'on':''}" data-a="notif">${ic('bell')}${S.notif?'Уведомления включены':'Включить уведомления'}</button></div>`:guest()?`<div class="send"><button class="b go w" data-a="login">Войти, чтобы написать</button></div>`
   :`<div data-key="bars">${rec||edm?`<div class="cbar" data-key="bar">${ic(edm?'pen':'reply')}<div><b>${edm?'Изменить сообщение':'Ответ '+(isMe(rec,c)?'себе':'для '+esc(rec.by||c.n))}</b><span>${esc(brief(rec||edm))}</span></div><button class="ib" data-a="cx" aria-label="Отменить">${ic('x')}</button></div>`:''}
   ${V.emo?`<div class="epn" data-key="epn"><div class="eps" role="group" aria-label="Панель">${[['e','Эмодзи'],['s','Стикеры']].map(([k,n])=>`<button data-a="cemo" data-v="${k}" aria-pressed="${V.emo===k}">${n}</button>`).join('')}</div>${V.emo==='s'?stkT():''}<div class="${V.emo==='e'?'emj':'stks'}" data-key="${V.emo+(V.emo==='s'?stkK():'')}">${V.emo==='e'?EMO.map(e=>`<button data-a="cem" data-v="${e}">${e}</button>`).join(''):stkP()}</div></div>`:''}</div>
   ${R&&R.c===c.id?`<div class="send rec" data-key="rec"><button class="ib" data-a="crec" data-v="0" aria-label="Отменить запись">${ic('trash')}</button><i class="rdot"></i><b class="num" id="rt">0:00</b><div class="rw" id="rw" data-keep></div><button class="b go cs" data-a="crec" data-v="1" aria-label="Отправить голосовое">${ic('send')}</button></div>`
   :`<form class="send cmp ${d||V.ed?'has':''}" data-f="send" data-v="${id}" data-key="f-${id}"><button type="button" class="ib" data-a="catt" aria-label="Прикрепить">${ic('clip')}</button><div class="ta" data-keep><textarea name="t" rows="1" placeholder="Сообщение" aria-label="Сообщение" maxlength="4000">${esc(d)}</textarea></div><button type="button" class="ib ${V.emo?'on':''}" data-a="cemo" data-v="" aria-label="Эмодзи и стикеры" aria-pressed="${!!V.emo}">${ic('smile')}</button><button class="b go cs s1" aria-label="${V.ed?'Сохранить':'Отправить'}">${ic(V.ed?'ok':'send')}</button><button type="button" class="b go cs s2" data-a="cmic" aria-label="Записать голосовое">${ic('mic')}</button></form>`}`;
  return`<div class="th"><div class="th-h"><a class="ib bk" href="#/chat" aria-label="Все чаты">${ic('l')}</a><button class="th-i" data-a="cinfo" data-v="${id}">${ava(c)}<span><b>${esc(c.n)}</b><small>${seen(c)}</small></span></button><button class="ib" data-a="cfind" aria-label="Поиск в чате" aria-pressed="${!!V.find}">${ic('find')}</button><button class="ib" data-a="cinfo" data-v="${id}" aria-label="О чате">${ic('info')}</button></div>
  ${V.find?`<div class="cfb" data-key="cf"><input class="inp" id="cf" type="search" placeholder="Найти в чате" aria-label="Найти в чате" autocomplete="off" value="${esc(V.find.q)}"><span class="num">${q?V.find.n?V.find.i+1+' из '+V.find.n:'Нет':''}</span><button class="ib" data-a="cfn" data-v="1" aria-label="Предыдущее совпадение">${ic('u')}</button><button class="ib" data-a="cfn" data-v="-1" aria-label="Следующее совпадение">${ic('d')}</button><button class="ib" data-a="cfind" aria-label="Закрыть поиск">${ic('x')}</button></div>`:''}
  ${pm?`<div class="cpin" data-key="pin"><button data-a="cjump" data-v="${pm.id}"><b>Закреплено</b><span>${esc(brief(pm))}</span></button>${canW(c)?`<button class="ib" data-a="cpin" data-v="${pm.id}" aria-label="Открепить">${ic('x')}</button>`:''}</div>`:''}
  <div class="mw" data-key="mw"><div class="msgs" id="msgs" data-key="${id}" tabindex="-1">${l.length?list+ty:em}</div><button class="dn" id="dn" data-a="cdn" aria-label="К последним сообщениям">${ic('d')}</button></div>
  <div class="cmpw" data-key="cw">${comp}</div></div>`}

function page(id){try{id=id&&decodeURIComponent(id)}catch(e){}
  if(id==='team'&&!inTeam())return`<div style="margin-top:26px">${empty('brand/guest-chat.webp','Чат откроется вместе с командой','Создай команду или войди по коду','<button class="b go" data-a="newteam">Создать команду</button><button class="b" data-a="code">Ввести код</button>')}</div>`;
  if(!id&&!phone.matches)id=chats()[0].id;let c=id&&chat(id);if(!c&&id&&!phone.matches)c=chats()[0];
  if(!c){V.cid=''}else if(V.cid!==c.id){const n=unr(c),l=msgs(c),x=X();Object.assign(V,{cid:c.id,re:'',ed:'',emo:'',find:null,bot:!n,fresh:1,fl:'',sep:n&&l.length>=n?l[l.length-n].id:''});x.rd[c.id]=1;delete x.nw[c.id]}
  return`<section class="card chat cx ${c?'thr':''} ${c&&S.ci?'wi':''}">${side(c&&c.id)}${c?thread(c)+(S.ci?`<aside class="cnf" data-key="cnf-${esc(c.id)}"><button class="ib cnx" data-a="cinfo" data-v="${esc(c.id)}" aria-label="Закрыть">${ic('x')}</button>${infoH(c.id)}</aside>`:''):`<div class="th"><div class="cx0">${ic('chat')}<b>Выбери чат</b><p>Переписка откроется здесь</p></div></div>`}</section>`}

/* после отрисовки: прокрутка и высота поля */
const dnb=()=>{const m=$('#msgs'),d=$('#dn');if(!m||!d)return;V.bot=m.scrollHeight-m.scrollTop-m.clientHeight<70;d.classList.toggle('on',!V.bot)};
function after(){document.body.classList.toggle('inth',!!$('.cx.thr')&&!!route()[1]);const m=$('#msgs');if(!m){V.cid='';return}
  if(V.fresh){V.fresh=0;const n=$('#nsep');m.scrollTop=n?n.offsetTop-90:m.scrollHeight;const t=ta();t&&grow(t)}else if(V.bot)m.scrollTop=m.scrollHeight;dnb();if(R)wave()}
const ta=()=>$('.cx textarea');
const grow=t=>{t.style.height='auto';t.style.height=Math.min(150,t.scrollHeight)+'px'};
const jump=id=>{const e=$(`.cx [data-m="${id}"]`),m=$('#msgs');if(!e){toast('Сообщение удалено');return}V.bot=0;m.scrollTo({top:e.offsetTop-m.clientHeight/2+e.offsetHeight/2,behavior:calm.matches?'auto':'smooth'});V.fl=id;$$('.cx .fl').forEach(x=>x.classList.remove('fl'));e.classList.add('fl');setTimeout(()=>{if(V.fl===id){V.fl='';e.classList.remove('fl')}},1600)};
const setT=(v,f)=>{const t=ta();if(!t)return;t.value=v;grow(t);t.closest('form').classList.toggle('has',!!v.trim()||!!V.ed);if(f){t.focus();t.setSelectionRange(v.length,v.length)}};
const find_=id=>{const c=chat(V.cid);return c&&msgs(c).find(m=>m.id===id)};

/* ---- отправка и ответ собеседника ---- */
function push(cid,o){if(NET)return NT.push(cid,o);const m=Object.assign({id:'s'+Date.now().toString(36)+uid++,by:me(),own:1,at:hm(),ts:Date.now()},o);(S.sent[cid]=S.sent[cid]||[]).push(m);X().top;V.sep='';if(cid===V.cid)V.bot=1;render();setTimeout(()=>{if(V.cid===cid)render()},1600);answer(cid);return m}
function answer(cid){const c=chat(cid);if(!c||V.wt[cid]||isCh(c)||rqW(c)||c.clan&&c.cid!=='c-ryve')return;const L=REPLY[c.cu?'cup':cid]||REPLY.dm,by=c.gr?(c.gr.m.find(m=>m[0]!=='@')||[])[0]:c.dm?c.n:c.team?roster().map(m=>m[0]).filter(n=>n!==me())[0]:cid==='clan'?'Лидер':cid==='cup'||c.cu?'Nova':cid==='lfg'?'Tenzo':'Moss';if(!by)return;
  const n=(S.sent[cid]||[]).filter(m=>!m.own).length;if(!c.dm&&n>=L.length)return;
  V.wt[cid]=1;setTimeout(()=>{if(guest()||S.block[c.n]){delete V.wt[cid];return}V.ty[cid]=by;if(route()[0]==='chat')render();
    setTimeout(()=>{delete V.ty[cid];delete V.wt[cid];if(guest()||S.block[c.n]||!chat(cid)||!S.sent[cid])return;const t=L[n%L.length];S.sent[cid].push({id:'r'+Date.now().toString(36)+uid++,by,t,at:hm(),ts:Date.now()});
      const on=route()[0]==='chat'&&V.cid===cid;if(!on){X().nw[cid]=(X().nw[cid]||0)+1;if(!X().mute[cid]&&route()[0]!=='chat')toast(by+': '+t)}render()},1700)},1300)}

/* ---- меню ---- */
let cmBack;function menu(x,y,h){shut();cmBack=document.activeElement;const o=document.createElement('div');o.id='cm';o.innerHTML=`<div class="cm-b" role="menu">${h}</div>`;(sheet.open?sheet:document.body).append(o);const b=o.firstChild,w=b.offsetWidth,g=b.offsetHeight;b.style.left=Math.max(10,Math.min(innerWidth-w-10,x))+'px';b.style.top=Math.max(10,Math.min(innerHeight-g-10,y))+'px';o.addEventListener('pointerdown',e=>{if(e.target===o){e.preventDefault();shut()}});const f=$('button',b);f&&f.focus({preventScroll:true})}
const shut=()=>{const o=$('#cm');if(o){o.remove();cmBack&&cmBack.isConnected&&cmBack.focus({preventScroll:true})}};
const it=(a,v,i,n,c='')=>`<button role="menuitem" class="cmi ${c}" data-a="${a}" data-v="${v}">${ic(i)}${n}</button>`;
function msgMenu(id,x,y){const c=chat(V.cid),m=find_(id);if(!m)return;const mi=isMe(m,c),w=canW(c),my=X().rx[id],pid=X().pin[c.id];
  menu(x,y,(guest()?'':`<div class="cmr">${QUICK.map(e=>`<button data-a="crx" data-v="${id}|${e}" aria-pressed="${my===e}" aria-label="Реакция ${e}">${e}</button>`).join('')}</div>`)+(w?it('cre',id,'reply','Ответить'):'')+(m.t?it('ccopy',id,'copy','Скопировать'):'')+(w&&mi&&m.t&&!m.stk?it('ced',id,'pen','Изменить'):'')+(w?it('cpin',id,'pin',pid===id||pid===undefined&&m.pin?'Открепить':'Закрепить'):'')+(guest()?'':it('cfw',id,'fwd','Переслать'))+(mi?it('cdel',id,'trash','Удалить','bad'):''))}
function chatMenu(id,x,y){const c=chat(id),z=X(),t=z.top[id]===undefined?!!c.team:z.top[id];if(guest())return;
  menu(x,y,it('ctop',id,'pin',t?'Открепить':'Закрепить')+it('cmute',id,z.mute[id]?'bell':'mute',z.mute[id]?'Включить звук':'Без звука')+(unr(c)?it('cread',id,'ok','Прочитано'):it('cread',id,'chat','Отметить непрочитанным')))}

/* ---- фото и голос ---- */
let pend=[];
async function photos(fs){const c=chat(V.cid);if(!c||!canW(c))return;pend=[];let hl=0;for(const f of[...fs].filter(f=>f.type.startsWith('image/')).slice(0,4)){try{const b=await createImageBitmap(f),k=Math.min(1,1280/Math.max(b.width,b.height)),v=document.createElement('canvas');v.width=b.width*k;v.height=b.height*k;v.getContext('2d').drawImage(b,0,0,v.width,v.height);if(!Guard.img(v,'чат')){hl++;continue}const o=await new Promise(r=>v.toBlob(r,'image/jpeg',.85));pend.push([URL.createObjectURL(o),o])}catch(e){}}
  if(hl){render();toast(HELD)}if(!pend.length)return hl||toast('Не получилось открыть фото');open_(pend.length>1?'Отправить фото, '+pend.length:'Отправить фото',`<div class="phs n${pend.length} pv">${pend.map(p=>`<span><img src="${p[0]}" alt=""></span>`).join('')}</div><form data-f="cphs"><label class="f">Подпись<input class="inp" name="t" maxlength="400" placeholder="Можно без подписи" autocomplete="off"></label><button class="b go w">Отправить</button></form>`)}
const pick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=()=>photos(i.files);i.click()};
const wave=()=>{const w=$('#rw');if(w&&R)w.innerHTML=R.w.slice(-60).map(a=>`<i style="height:${Math.max(10,a)}%"></i>`).join('')};
async function mic(){const cid=V.cid;if(R)return;if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Этот браузер не умеет записывать голос');let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return toast('Разреши доступ к микрофону в настройках браузера')}
  if(V.cid!==cid){st.getTracks().forEach(t=>t.stop());return}
  const r=new MediaRecorder(st),ax=new AudioContext(),an=ax.createAnalyser(),bf=new Uint8Array(512);an.fftSize=512;ax.createMediaStreamSource(st).connect(an);
  R={c:cid,r,ch:[],w:[],t:Date.now(),ok:0};const me_=R;r.ondataavailable=e=>me_.ch.push(e.data);
  me_.iv=setInterval(()=>{an.getByteTimeDomainData(bf);let s=0;for(const v of bf)s+=(v-128)**2;me_.w.push(Math.min(100,Math.sqrt(s/512)*3.2));wave();const t=$('#rt');if(t)t.textContent=mmss((Date.now()-me_.t)/1000);if(Date.now()-me_.t>3e5)recEnd(1)},100);
  r.onstop=async()=>{clearInterval(me_.iv);st.getTracks().forEach(t=>t.stop());ax.close();const d=(Date.now()-me_.t)/1000;if(me_.ok&&d<1)toast('Слишком коротко, запиши ещё раз');else if(me_.ok){const k='v'+Date.now().toString(36);await put(k,new Blob(me_.ch,{type:r.mimeType}));const n=36,w=Array.from({length:n},(_,i)=>{const a=me_.w.slice(i*me_.w.length/n|0,Math.max(1,(i+1)*me_.w.length/n|0)||1);return Math.round(a.length?Math.max(...a):10)});push(me_.c,{voc:{k,d,w}});return}render()};
  r.start();V.emo='';render()}
const recEnd=ok=>{if(!R)return;R.ok=ok;const r=R.r;R=null;try{r.stop()}catch(e){}render()};
const prog=()=>{const m=auId&&find_(auId),e=$('#v-'+auId);if(m&&e&&au){e.style.setProperty('--p',au.currentTime/m.voc.d);$('.num',e).textContent=mmss(au.paused&&!au.currentTime?m.voc.d:au.currentTime)}};
const pick_=(h,a,l)=>open_(h,`<div class="cpk">${l.map(([v,av,n,s])=>`<button data-a="${a}" data-v="${esc(v)}">${av}<span><b>${esc(n)}</b><small>${esc(s)}</small></span></button>`).join('')}</div>`);

const infoH=v=>{const c=chat(v);if(c.gr)return grInfo(c.gr,X().mute[v]);const l=msgs(c),im=l.flatMap(m=>m.img||[]),mu=X().mute[v],mem=c.team?roster().map(m=>[m[0],m[1]]):c.dm||isCh(c)?[]:[...new Set(l.map(m=>m.by))].map(n=>[n,n==='Судья'||n==='Лидер'?n==='Лидер'?'Глава клана':'Администратор':ON.includes(n)?'в сети':'недавно в сети']);
  return`<div class="cwh">${ava(c)}<h3>${esc(c.n)}</h3><p>${seen(c)}</p></div>${guest()?'':`<div class="cib"><button data-a="cmute" data-v="${esc(v)}">${ic(mu?'bell':'mute')}${mu?'Включить звук':'Без звука'}</button><button data-a="cif">${ic('find')}Поиск</button>${c.team?`<a href="#/teams/my">${ic('team')}Команда</a>`:c.org?`<a href="#/o/${c.org}">${ic('user')}Страница</a>`:c.id==='cup'||c.cu?`<a href="#/cups/${c.cu&&!c.cu.startsWith('l-')?c.cu:c.cu?'':'open'}">${ic('cup')}Турнир</a>`:c.dm?`<button data-a="block" data-v="${esc(c.n)}">${ic('shield')}${S.block[c.n]?'Разблокировать':'Заблокировать'}</button>`:c.clan?`<a href="#/clans/c/${c.cid||'c-ryve'}">${ic('crown')}Клан</a>`:`<a href="#/cups">${ic('cup')}Турниры</a>`}</div>`}
  ${im.length?`<h4>Фото</h4><div class="cim">${im.slice(-9).reverse().map(k=>`<button data-a="cph" data-v="${k}" aria-label="Открыть фото">${src(k)?`<img src="${src(k)}" alt="">`:''}</button>`).join('')}</div>`:''}
  ${mem.length?`<h4>Участники</h4><div class="cpk">${mem.map(([n,s])=>`<button data-a="cwho" data-v="${esc(n)}"><span class="cav">${ini(n,col(n))}${ON.includes(n)?'<i class="ond"></i>':''}</span><span><b>${esc(n)}</b><small>${s}</small></span></button>`).join('')}</div>`:''}${c.dm&&!orgBy(c.n)&&pKnown(c.n)?`<a class="b w" href="#/player/${encodeURIComponent(c.n)}">Профиль игрока</a>`:c.dm&&orgBy(c.n)?`<a class="b w" href="#/o/${orgBy(c.n)}">Страница организатора</a>`:''}${c.dm&&!guest()?`<button class="b w bad" data-a="report" data-v="${esc(c.n)}">Пожаловаться</button>`:''}`};
const A={
 cfd(v){V.fd=v;render()}, cdn(){const m=$('#msgs');V.sep='';m.scrollTo({top:m.scrollHeight,behavior:calm.matches?'auto':'smooth'})},
 cmenu(v,b){const r=b.getBoundingClientRect();msgMenu(v,r.left,r.bottom+4)},
 crx(v){const[id,e]=v.split('|');shut();need(()=>{const x=X().rx;if(x[id]===e)delete x[id];else x[id]=e;render()})},
 cre(v){shut();V.re=v;V.ed='';render();const t=ta();t&&t.focus()}, cx(){V.re='';if(V.ed){V.ed='';setT(X().dr[V.cid]||'')}render()},
 ced(v){shut();const m=find_(v);V.ed=v;V.re='';render();setT(m.t,1)}, ccopy(v){shut();window.A_copy(find_(v).t)},
 cpin(v){shut();const x=X().pin,c=chat(V.cid),m=find_(v),on=x[c.id]===v||x[c.id]===undefined&&m&&m.pin;x[c.id]=on?'':v;render();toast(on?'Сообщение откреплено':'Сообщение закреплено')},
 cdel(v){shut();V.del=v;open_('Удалить сообщение?',`<p class="note">Оно исчезнет из переписки, вернуть его нельзя.</p><div class="row"><button class="b" data-a="close">Оставить</button><button class="b bad" data-a="cdel2">Удалить</button></div>`)},
 cdel2(){const l=S.sent[V.cid]||[],i=l.findIndex(m=>m.id===V.del);if(i>=0)l.splice(i,1);else X().del[V.del]=1;if(V.re===V.del)V.re='';if(V.ed===V.del)V.ed='';closeSheet();render()},
 cfw(v){shut();V.fwm=find_(v);const c=chat(V.cid);V.fwb=isMe(V.fwm,c)?me():V.fwm.by||c.n;pick_('Переслать','cfw2',chats().filter(canW).map(c=>[c.id,ava(c),c.n,c.dm?'Личные сообщения':c.gr?'Моя группа':'Группа']))},
 cfw2(v){const{t,stk,img,voc,cup,iv}=V.fwm;closeSheet();push(v,JSON.parse(JSON.stringify({t:V.fwm.poll?brief(V.fwm):t,stk,img,voc,cup,iv,fw:V.fwm.fw||V.fwb})));if(v!==V.cid)location.hash='#/chat/'+v},
 cjump:jump, cgo(v){const[c,m]=v.split('|');V.q='';const go=()=>setTimeout(()=>jump(m),120);if(V.cid===c&&route()[1]){render();go()}else{location.hash='#/chat/'+c;setTimeout(go,60)}},
 cemo(v){V.emo=v?v:V.emo?'':V.eml||'e';if(V.emo)V.eml=V.emo;render()}, cstp(v){V.pk=v;render();const p=$('.epn .stks'),b=$('.pks [aria-pressed=true]');if(p)p.scrollTop=0;if(b)b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}, cem(v){const t=ta(),a=t.selectionStart,b=t.selectionEnd;t.value=t.value.slice(0,a)+v+t.value.slice(b);t.selectionStart=t.selectionEnd=a+v.length;type(t)},
 cstk(v){V.emo='';const x=X();x.rs=[v,...(x.rs||[]).filter(k=>k!==v)].slice(0,12);const re=V.re;V.re='';push(V.cid,{stk:v,re})}, chi(v){push(v,{t:'👋'})},
 catt(v,b){const r=b.getBoundingClientRect();menu(r.left,r.top-8-5*46,it('civ','','user','Пригласить')+it('cpho','','img','Фото')+it('cpol','','poll','Опрос')+it('ccp','','cup','Турнир')+it('cgid','','pad','Мой игровой ID'))},
 civ(){shut();ivPick('Пригласить','ivch',V.cid)}, cpho(){shut();pick()}, cpol(){shut();open_('Новый опрос',`<form data-f="cpoll"><label class="f">Вопрос<input class="inp" name="q" required maxlength="120" placeholder="Во сколько играем?" autocomplete="off"></label>${[1,2,3,4].map(i=>`<label class="f">Вариант ${i}<input class="inp" name="o${i}" ${i<3?'required ':''}maxlength="60" autocomplete="off"${i>2?' placeholder="Необязательно"':''}></label>`).join('')}<button class="b go w">Отправить</button></form>`)},
 ccp(){shut();pick_('Поделиться турниром','ccp2',CUPS.filter(c=>c.off>=0).sort((a,b)=>a.off-b.off).map(c=>[c.id,`<span class="cav cpi">${pic(c.img)}</span>`,c.n,when(c)]))}, ccp2(v){closeSheet();push(V.cid,{t:'Идём?',cup:v})},
 cgid(){shut();const g=S.pid.pubg;if(!g){toast('Сначала укажи игровой ID в профиле');return}const t=ta();setT((t.value?t.value+' ':'')+'Мой PUBG ID: '+g,1);type(t)},
 cvote(v){const[id,i]=v.split('|');need(()=>{const x=X().vt;if(x[id]===+i)delete x[id];else x[id]=+i;render()})},
 cph(v){const u=src(v);if(u)open_('Фото',`<img class="phb" src="${u}" alt="Фото">`,1)}, cmic(){mic()}, crec(v){recEnd(+v)},
 cpl(v){const m=find_(v);if(!m)return;if(auId===v&&au){au.paused?au.play():au.pause();return}if(au)au.pause();const u=src(m.voc.k);if(!u){toast('Запись загружается, нажми ещё раз');return}auId=v;au=new Audio(u);au.playbackRate=rate;au.ontimeupdate=prog;au.onplay=au.onpause=()=>{render();prog()};au.onended=()=>{au=null;auId='';render()};au.play().catch(()=>toast('Не получилось включить запись'))},
 crate(){rate=rate===1?1.5:rate===1.5?2:1;if(au)au.playbackRate=rate;render();prog()},
 cfind(){V.find=V.find?null:{q:'',i:0};render();const i=$('#cf');i&&i.focus()}, cfn(v){const f=V.find;if(!f.n)return;f.i=(f.i+ +v+f.n)%f.n;render();jump(f.id)},
 cnew(){need(()=>{pick_('Новое сообщение','dmto',PLAYERS.filter(p=>!S.block[p.n]).map(p=>[p.n,`<span class="cav">${ini(p.n,p.c)}${ON.includes(p.n)?'<i class="ond"></i>':''}</span>`,p.n,gmO(p.g).n+', '+p.role.toLowerCase()]));if(secOn('groups')){const b=$('.cpk',sheet);b&&b.insertAdjacentHTML('afterbegin',`<button data-a="grnew"><span class="cav ivi">${ic('team')}</span><span><b>Новая группа</b><small>Свой чат с картинкой и ссылкой</small></span></button>`)}})},
 cwho(v){if(guest()||v===me()||v==='Судья'||v==='RYVE ARENA'||v==='Лидер')return;const p=PLAYERS.find(p=>p.n===v),r=roster().find(m=>m[0]===v);open_(v,`<div class="cwh"><span class="cav">${ini(v,col(v))}</span><p>${r?r[1]+' в '+esc(MINE.n):p?p.role+', '+p.lv.toLowerCase():'Игрок'}</p>${p?`<p class="note">${p.about}</p>`:''}</div>${lkOf(v)}<div class="row"><button class="b go" data-a="cdm" data-v="${esc(v)}">Написать</button><button class="b" data-a="cat" data-v="${esc(v)}">Упомянуть</button></div>${pKnown(v)?`<a class="b w" style="margin-top:8px" href="#/player/${encodeURIComponent(v)}">Профиль игрока</a>`:''}`)},
 cdm(v){closeSheet();location.hash='#/chat/'+(v==='Kite'&&!NET?'dm':'dm-'+v)}, cat(v){closeSheet();const t=ta();if(t){setT(t.value+(t.value&&!/\s$/.test(t.value)?' ':'')+'@'+v+' ',1);type(t)}},
 ctop(v){shut();const x=X().top,c=chat(v),t=x[v]===undefined?!!c.team:x[v];x[v]=t?0:1;render()}, cmute(v){shut();const x=X().mute;x[v]?delete x[v]:x[v]=1;const o=sheet.open;render();if(o)A.cinfo(v);toast(x[v]?'Звук выключен':'Звук включён')},
 cread(v){shut();const x=X(),c=chat(v);if(unr(c)){x.rd[v]=1;delete x.nw[v]}else x.nw[v]=1;render()},
 cinfo(v){if(innerWidth>=1280){S.ci=S.ci?0:1;return render()}open_('О чате',infoH(v))},
 cif(){closeSheet();V.find={q:'',i:0};render();const i=$('#cf');i&&i.focus()}};
window.A_copy=v=>{const ok=()=>toast('Скопировано');navigator.clipboard?navigator.clipboard.writeText(v).then(ok,()=>toast('Не получилось скопировать')):toast('Не получилось скопировать')};
const F={
 send(f,v){const t=f.t.value.trim();if(!t)return;const x=X();delete x.dr[v];
  if(V.ed&&NET){NT.edit(V.ed,t);V.ed='';setT('');return}if(V.ed){const m=(S.sent[v]||[]).find(m=>m.id===V.ed);if(m&&!Array.isArray(m)){m.t=t;m.e=1}else x.ed[V.ed]=t;V.ed='';setT('');render();return}
  const re=V.re;V.re='';V.emo='';setT('');need(()=>push(v,{t,re}));const n=ta();n&&n.focus()},
 cphs(f){const t=f.t.value.trim(),ks=pend.map((p,i)=>{const k='p'+Date.now().toString(36)+i;put(k,p[1]);return k});pend=[];closeSheet();const re=V.re;V.re='';push(V.cid,{img:ks,t,re})},
 cpoll(f){const o=[1,2,3,4].map(i=>f['o'+i].value.trim()).filter(Boolean),q=f.q.value.trim();if(!q||o.length<2)return;closeSheet();push(V.cid,{poll:{q,o,n:o.map(()=>0)}})}};

/* ---- ввод, жесты, клавиши ---- */
const type=t=>{grow(t);t.closest('form').classList.toggle('has',!!t.value.trim()||!!V.ed);if(!V.ed){const x=X().dr;t.value.trim()?x[V.cid]=t.value:delete x[V.cid];save()}};
document.addEventListener('input',e=>{const t=e.target;if(t.matches('.cx textarea'))type(t);else if(t.id==='cq'){V.q=t.value;render()}else if(t.id==='cf'){V.find.q=t.value;V.find.i=0;render();if(V.find.id)jump(V.find.id)}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Escape'){if($('#cm')){e.preventDefault();e.stopPropagation();shut();return}if(!sheet.open&&$('.cx')){if(V.emo){V.emo='';render()}else if(V.re||V.ed)A.cx();else if(V.find)A.cfind()}return}
  if($('#cm')&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();const b=$$('#cm button'),i=b.indexOf(document.activeElement);b[(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length].focus();return}
  if(t.id==='cf'&&e.key==='Enter'){e.preventDefault();A.cfn(e.shiftKey?-1:1);return}
  if(!t.matches||!t.matches('.cx textarea'))return;
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();t.form.requestSubmit()}
  else if(e.key==='ArrowUp'&&!t.value){const l=msgs(chat(V.cid)),m=l.filter(m=>m.own&&m.t&&!m.stk).at(-1);if(m){e.preventDefault();A.ced(m.id)}}},true);
document.addEventListener('scroll',e=>{if(e.target.id==='msgs')dnb()},true);
document.addEventListener('contextmenu',e=>{const m=e.target.closest('.cx .m[data-m]'),c=e.target.closest('.cx .ci[data-chat]');if(!m&&!c||e.target.closest('a:not(.ci),textarea,input'))return;e.preventDefault();if($('#cm'))return;m?msgMenu(m.dataset.m,e.clientX,e.clientY):chatMenu(c.dataset.chat,e.clientX,e.clientY)});
document.addEventListener('dblclick',e=>{const m=e.target.closest('.cx .m[data-m]');if(m&&!e.target.closest('button,a')){getSelection().removeAllRanges();A.crx(m.dataset.m+'|❤️')}});
document.addEventListener('paste',e=>{const f=[...(e.clipboardData||{}).files||[]];if(f.length&&e.target.closest&&e.target.closest('.cx')){e.preventDefault();photos(f)}});
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('.cx .th'))e.preventDefault()});document.addEventListener('drop',e=>{if(e.target.closest&&e.target.closest('.cx .th')){e.preventDefault();if(e.dataTransfer.files.length)photos(e.dataTransfer.files)}});
/* палец: долгое нажатие открывает меню, сдвиг влево отвечает */
let g=null,held=0;document.addEventListener('touchstart',e=>{const m=e.target.closest('.cx .m[data-m]'),c=e.target.closest('.cx .ci[data-chat]');if(!m&&!c||e.touches.length>1){g=null;return}const t=e.touches[0];g={m,c,x:t.clientX,y:t.clientY,d:0,h:setTimeout(()=>{if(!g||g.mv)return;held=Date.now();m?msgMenu(m.dataset.m,t.clientX-40,t.clientY-60):chatMenu(c.dataset.chat,t.clientX-40,t.clientY);g=null},430)}},{passive:true});
document.addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;if(Math.abs(dx)>8||Math.abs(dy)>8){clearTimeout(g.h);if(!g.mv)g.mv=Math.abs(dx)>Math.abs(dy)*1.4?'x':'y'}if(g.mv==='x'&&g.m&&dx<0&&canW(chat(V.cid))){g.d=Math.max(-76,dx);g.m.style.transform=`translateX(${g.d}px)`;g.m.classList.toggle('rp',g.d<-52)}},{passive:true});
const gEnd=()=>{if(!g)return;clearTimeout(g.h);if(g.m&&g.d){const m=g.m,d=g.d;m.style.transition='transform .2s';m.style.transform='';m.classList.remove('rp');setTimeout(()=>m.style.transition='',220);if(d<-52)A.cre(m.dataset.m)}g=null};document.addEventListener('touchend',gEnd);document.addEventListener('touchcancel',gEnd);
document.addEventListener('click',e=>{if(Date.now()-held<700&&!e.target.closest('#cm button')){e.preventDefault();e.stopPropagation()}},true);
addEventListener('hashchange',()=>{shut();if(R)recEnd(0);if(route()[0]!=='chat')V.cid=''});
return{page,after,av:ava,V,URLS,ON,shut,list:()=>chats().filter(canW),un:total_,A,F,push}})();
