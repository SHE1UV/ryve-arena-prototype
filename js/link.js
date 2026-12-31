/* Вход и привязки сервисов.
   Здесь показ. Настоящие подключения в js/api.js: что указано в API, работает по-настоящему, остальное пример. */

/* ---------- сервисы ---------- */
const LKI={
 vk:'M13.162 18.994c.609 0 .858-.406.851-.915-.031-1.917.714-2.949 2.059-1.604 1.488 1.488 1.796 2.519 3.603 2.519h3.2c.808 0 1.126-.26 1.126-.668 0-.863-1.421-2.386-2.625-3.504-1.686-1.565-1.765-1.602-.313-3.486 1.801-2.339 4.157-5.336 2.073-5.336h-3.981c-.772 0-.828.435-1.103 1.083-.995 2.347-2.886 5.387-3.604 4.922-.751-.485-.407-2.406-.35-5.261.015-.754.011-1.271-1.141-1.539-.629-.145-1.241-.205-1.809-.205-2.273 0-3.841.953-2.95 1.119 1.571.293 1.42 3.692 1.054 5.16-.638 2.556-3.036-2.024-4.035-4.305-.241-.548-.315-.974-1.175-.974h-3.255c-.492 0-.787.16-.787.516 0 .602 2.96 6.72 5.786 9.77 2.756 2.975 5.48 2.708 7.376 2.708z',
 tg:'M21.900 3.600L1.700 11.400c-1 .4-1 1.300-.1 1.600l5 1.600 1.900 5.900c.3.700.9.800 1.400.4l2.800-2.500 5.200 3.800c.8.5 1.500.2 1.700-.8l3.300-16.200c.2-1.200-.4-1.900-1-1.600zM8.700 14.300l9.200-6.100-7.300 7.300-.4 3.500z',
 steam:'M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z',
 faceit:'M23.999 2.705a.167.167 0 0 0-.312-.1 1141.27 1141.27 0 0 0-6.053 9.375H.218c-.221 0-.301.282-.11.352 7.227 2.73 17.667 6.836 23.5 9.134.15.06.39-.08.39-.18z',
 twitch:'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z',
 yt:'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
 kick:'M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8z',
 dc:'M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z',
 mail:'M3.500 4.500h17A1.500 1.500 0 0 1 22 6v.7l-10 6.400L2 6.700V6a1.500 1.500 0 0 1 1.500-1.500zM2 9.100l10 6.300 10-6.300V18a1.500 1.500 0 0 1-1.500 1.500h-17A1.500 1.500 0 0 1 2 18z',
 vkl:'M4 3.500h16A2.500 2.500 0 0 1 22.500 6v12a2.500 2.500 0 0 1-2.500 2.500H4A2.500 2.500 0 0 1 1.500 18V6A2.500 2.500 0 0 1 4 3.500zM9.500 8v8l7-4z'};
const GGL='<svg class="lk-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
/* g: раздел, how: win окно сервиса, code код, url адрес вручную; get: что получаем */
const LK={
 vk:{n:'VK ID',g:'in',how:'win',c:'#0077FF',d:'Вход в один клик',get:'имя, аватар и почту, если разрешишь'},
 mail:{n:'Почта',g:'in',how:'code',c:'#3A3E45',d:'Код на любую почту, пароль не нужен'},
 tg:{n:'Telegram',g:'in',how:'code',c:'#2AABEE',d:'Вход по коду и уведомления от бота'},
 google:{n:'Google',g:'in',how:'win',c:'#fff',d:'Вход для игроков не из России',get:'имя, аватар и почту'},
 steam:{n:'Steam',g:'game',how:'win',c:'#1B2838',d:'Подтверждает аккаунт в CS2 и Dota 2',get:'Steam ID, ник и аватар'},
 faceit:{n:'FACEIT',g:'game',how:'win',c:'#FF5500',d:'Уровень и Elo в CS2',get:'ник, уровень и Elo'},
 twitch:{n:'Twitch',g:'live',how:'win',c:'#9146FF',d:'Эфир появится на странице турнира',get:'название канала и статус эфира'},
 vkl:{n:'VK Видео Live',g:'live',how:'win',c:'#0077FF',d:'Эфир появится на странице турнира',get:'название канала и статус эфира'},
 kick:{n:'Kick',g:'live',how:'win',c:'#53FC18',k:'#0B1206',d:'Эфир появится на странице турнира',get:'название канала и статус эфира'},
 yt:{n:'YouTube',g:'live',how:'url',c:'#FF0000',d:'Ссылка на записи и нарезки',ph:'youtube.com/@канал',re:/^(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/(@[\p{L}\p{N}._-]{3,30})\/?$/u,er:'Нужен адрес вида youtube.com/@канал'},
 dc:{n:'Discord',g:'live',how:'url',c:'#5865F2',d:'Ник для связи с командой',ph:'vektor',re:/^@?([a-z0-9_.]{2,32})$/,er:'Ник: латиница, цифры, точка или _, от 2 символов'}};
const lki=k=>`<span class="lki" style="--c:${LK[k].c};--k:${LK[k].k||'#fff'}">${k==='google'?GGL:k==='dota'||k==='pubg'?gi(k):`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${LKI[k]}"/></svg>`}</span>`;
const LKG=[['in','Вход','Любой из них открывает один и тот же аккаунт'],['game','Игры','Судья видит, что игровой аккаунт твой'],['live','Стримы и связь','']];
const intl=()=>S.rg==='int';
/* способы входа: в России только свои, Google и Discord предлагаем игрокам из других стран */
const LKIN=()=>['vk','mail','tg','google','dc'].filter(k=>S.ln[k]&&(k!=='dc'||S.ln.dc.in)||(intl()?k!=='vk':['vk','mail','tg'].includes(k)));
/* игровые сервисы нужны, пока включена хотя бы одна их игра */
const lkFor=k=>{const g={steam:['cs2','dota'],faceit:['cs2'],dota:['dota']}[k];return!g||g.some(x=>gmOn(x))};
const lkIns=()=>LKIN().filter(k=>S.ln[k]);
const lkNew=k=>{const n=me(),l=n.toLowerCase();return{vk:{n},google:{n:l+'@gmail.com'},steam:{n},faceit:{n,lv:8,elo:1640},twitch:{n:l+'_play'},vkl:{n:l+'_play'},kick:{n:l+'_play'},dc:{n:l,in:1},tg:{n:'@'+l}}[k]||{n}};
const lkOk=k=>LK[k].how!=='url'||!!(S.ln[k]&&S.ln[k].in);
const elo=n=>nf(n).replace(/[\u00a0\u202f]/g,' ');

/* ---------- значки игрока ---------- */
const lkBadge=([k,l])=>`<li>${lki(k)}<span class="g"><b>${esc(l.n)}</b><small>${k==='faceit'?`Уровень ${l.lv}, Elo ${elo(l.elo)}`:l.t?esc(l.t):LK[k].n}</small></span></li>`;
const lkShown=()=>['steam','faceit','dota','twitch','vkl','kick','yt','dc'].filter(k=>lkFor(k)&&S.ln[k]&&!S.ln[k].hid).map(k=>[k,S.ln[k]]);
/* примеры для карточек других игроков */
const LKP={Mirra:[['twitch',{n:'mirra_live'}]],Nova:[['steam',{n:'Nova'}],['faceit',{n:'Nova',lv:7,elo:1480}]],Drax:[['steam',{n:'Drax'}],['faceit',{n:'Drax',lv:10,elo:2140}],['vkl',{n:'drax'}]],Kite:[['steam',{n:'Kite'}]]};
const lkPx=v=>(LKP[v]||[]).filter(x=>lkFor(x[0]));
const lkOf=v=>lkPx(v).length?`<ul class="lkb">${lkPx(v).map(lkBadge).join('')}</ul>`:'';

/* блок на странице игрока */
const lkPl=(n,mi)=>{const l=mi?lkShown():lkPx(n);return l.length?`<section class="card pane"><h2>Аккаунты</h2><ul class="lkb">${l.map(lkBadge).join('')}</ul></section>`:''};

/* ---------- страница «Привязки» ---------- */
const lkRow=k=>{const l=S.ln[k],dl=k==='dc'&&intl(),s=dl?{n:'Discord',g:'in',how:'win',d:'Вход в один клик'}:LK[k];return`<li data-key="lk-${k}">${lki(k)}<span class="g"><b>${s.n}</b><small>${l?(k==='faceit'?`${esc(l.n)}, уровень ${l.lv}`:esc(l.n)+(l.t?', '+esc(l.t):''))+(lkOk(k)?'':', указан вручную'):s.d}</small></span>${l?`<button class="b s lkon" data-a="lkset" data-v="${k}" aria-label="${s.n}: привязан, настроить">${ic('ok')}<span>${s.g==='in'?'Включён':'Привязан'}</span></button>`:`<button class="b s" data-a="lkadd" data-v="${k}" aria-label="${s.how==='url'?'Указать':'Привязать'} ${s.n}">${s.how==='url'?'Указать':'Привязать'}</button>`}</li>`};
function linksPage(){if(guest())return`<div style="margin-top:26px">${empty('brand/player.webp','Войди, чтобы привязать сервисы',lkFor('steam')?'Steam, FACEIT, Twitch и другие':'Twitch, VK Видео, YouTube и Discord','<button class="b go" data-a="login">Войти</button>')}</div>`;
 const ins=LKIN(),b=lkShown();
 return`<div class="ph"><a class="ib box" href="#/profile/settings" aria-label="В настройки профиля">${ic('l')}</a><h1>Привязки</h1></div><div class="two lks" style="margin-top:0"><div>${LKG.map(([g,n,d])=>`<section class="card pane"><h2>${n}</h2>${d?`<p class="note lkd">${d}</p>`:''}<ul class="list">${(g==='in'?ins:Object.keys(LK).filter(k=>LK[k].g===g&&lkFor(k)&&!ins.includes(k))).map(lkRow).join('')}${g==='game'?`<li data-key="lk-pubg"><span class="lki" style="--c:#F2A900;--k:#1A1200">${gi('pubg')}</span><span class="g"><b>PUBG Mobile</b><small>${S.pid.pubg?'ID '+esc(S.pid.pubg):'Игровой ID из профиля игры'}</small></span><button class="b s ${S.pid.pubg?'lkon':''}" data-a="lkpid">${S.pid.pubg?ic('ok')+'<span>Указан</span>':'Указать'}</button></li>`:''}</ul></section>`).join('')}</div>
 <aside><section class="card pane"><h2>Как тебя видят</h2><div class="lkme"><span class="ava ${avr()}">${pic('brand/player.webp')}</span><div><b>${me()}</b><small>${S.hid?'Профиль скрыт':inTeam()?MINE.n:'Без команды'}</small></div></div>${S.hid?`<p class="note">Сейчас профиль видишь только ты.</p>`:b.length?`<ul class="lkb">${b.map(lkBadge).join('')}</ul>`:'<p class="note">Привяжи '+(lkFor('steam')?'Steam или Twitch':'Twitch или YouTube')+', и они появятся здесь.</p>'}</section>
 <section class="card pane"><h2>Куда присылать уведомления</h2>${ntUI()}</section></aside></div>`}

/* ---------- куда присылать уведомления ---------- */
const ntUI=()=>`<ul class="list ntc"><li>${ic('bell')}<span class="g">На сайте<small>Колокольчик, всегда включён</small></span>${ic('ok')}</li>${[['tg','Telegram','Напишет бот RYVE ARENA'],['mail','Почта','Заказы и важные изменения']].map(([k,n,d])=>`<li>${lki(k)}<span class="g">${n}<small>${S.ln[k]?esc(S.ln[k].n):d}</small></span>${sw('ntch',k,S.ln[k]&&S.nt[k],'Уведомления: '+n)}</li>`).join('')}</ul>`;
const ntTo=()=>{const l=['tg','mail'].filter(k=>S.ln[k]&&S.nt[k]).map(k=>k==='tg'?'в Telegram':'на почту');return'Приходят на сайт'+(l.length>1?', '+l.join(' и '):l.length?' и '+l[0]:'')+'.'};

/* ---------- профиль: краткая карточка ---------- */
const lkCard=()=>{const l=Object.keys(LK).filter(k=>S.ln[k]);return`<section class="card pane"><h2>Привязки</h2><a class="lkc" href="#/links"><span class="lkcs">${l.slice(0,6).map(lki).join('')}</span><span class="g">${l.length>1?'Подключено: '+l.length:lkFor('steam')?'Steam, FACEIT, Twitch':'Twitch, YouTube, Discord'}</span>${ic('r')}</a></section>`};

/* ---------- страница турнира ---------- */
const lkCup=c=>!['cs2','dota'].includes(c.g)||c.off<0||guest()?'':`<div class="lkq">${lki('steam')}<span class="g">${S.ln.steam?`<b>${esc(S.ln.steam.n)}</b><small>Steam привязан</small>`:'<b>Привяжи Steam</b><small>Судья сверит аккаунт перед матчем</small>'}</span>${S.ln.steam?ic('ok'):'<button class="b s" data-a="lkadd" data-v="steam">Привязать</button>'}</div>`;
const LKS=[['Mirra','twitch','#7C3AED'],['Drax','vkl','#0E7490']];
/* наш канал: настоящий плеер Twitch. До нажатия с Twitch ничего не грузится */
const TWC='ryve_arena';
const twBox=c=>U.tw===c.id?`<div class="twp" data-key="tw-${c.id}" data-keep><iframe src="https://player.twitch.tv/?${new URLSearchParams({channel:TWC,parent:location.hostname,autoplay:'true'})}" title="Трансляция RYVE ARENA на Twitch" allow="autoplay; fullscreen" allowfullscreen></iframe></div>`
 :`<button class="twp" data-key="twb-${c.id}" data-a="twgo" data-v="${c.id}" aria-label="Смотреть канал RYVE ARENA на Twitch">${pic(c.img)}<span>${ic('play')}</span></button>`;
function lkStream(c){const on=joined(c.id)==='live';if(c.off!==0&&!on)return'';const my=['twitch','vkl','kick'].filter(k=>S.ln[k]&&!S.ln[k].hid);
 return`<section class="card pane"><h2>Трансляции</h2>${on?twBox(c):''}<ul class="list"><li data-key="st-ryve">${lki('twitch')}<span class="g">RYVE ARENA<small>Официальный канал</small></span><a class="b s" href="https://www.twitch.tv/${TWC}" target="_blank" rel="noopener">На Twitch</a></li>${LKS.map(([n,k,b])=>`<li data-key="st-${n}">${ini(n,b)}<span class="g">${n}<small>${LK[k].n}${on?'':', начнёт к старту'}</small></span>${on?`<button class="b s" data-a="lkwatch" data-v="${n}|${c.id}">${ic('play')}Смотреть</button>`:lki(k)}</li>`).join('')}<li>${ic('horn')}<span class="g">${my.length?`Твой канал: ${esc(S.ln[my[0]].n)}<small>Появится здесь, когда начнёшь эфир</small>`:'Ведёшь эфиры?<small>Привяжи канал, и он появится здесь</small>'}</span>${my.length?ic('ok'):'<button class="b s" data-a="lkgo">Привязать</button>'}</li></ul></section>`}

/* ---------- вход ---------- */
const TX={ru:{t:'Вход в RYVE ARENA',ru:'Россия',int:'Другая страна',w:n=>'Продолжить с '+n,or:'или по почте',em:'Почта',get:'Получить код',new:'Аккаунт создастся сам при первом входе.',ag:(a,b)=>`Продолжая, ты принимаешь ${a} и ${b}`,d1:'соглашение',d2:'политику конфиденциальности',back:'Другой способ',ex:{tg:'Пример сообщения бота',mail:'Пример письма'},cf:'Код для входа',cl:{tg:'Код из сообщения бота',mail:'Код из письма'},go:'Войти',left:'Код действует',again:'Получить новый код',old:'Код больше не действует',bad:'Код не подходит. Проверь цифры',badm:'Проверь адрес почты',to:'Отправили на',win:n=>'Открыли окно '+n,win2:'Подтверди вход там и возвращайся сюда',stop:'Отменить',ok:'Вход выполнен (пример)',why:''},
 en:{t:'Sign in to RYVE ARENA',ru:'Russia',int:'Other country',w:n=>'Continue with '+n,or:'or use email',em:'Email',get:'Send code',new:'We create your account on first sign-in.',ag:(a,b)=>`By continuing you accept the ${a} and ${b}`,d1:'terms',d2:'privacy policy',back:'Other options',ex:{tg:'Sample bot message',mail:'Sample email'},cf:'Your sign-in code',cl:{tg:'Code from the bot',mail:'Code from the email'},go:'Sign in',left:'Code expires in',again:'Send a new code',old:'This code has expired',bad:'Wrong code. Check the digits',badm:'Check the email address',to:'Sent to',win:n=>n+' window is open',win2:'Approve the sign-in there and come back',stop:'Cancel',ok:'Signed in (demo)',why:'Sign in and we will bring you back'}};
/* st: pick | code | wait; link: привязка из профиля; nt: сразу включить уведомления */
const LI={st:'pick',m:'',code:'',tk:'',dm:'',nc:'',mq:'',end:0,iv:0,to:'',link:0,nt:0,tm:0};
const T_=()=>TX[!LI.link&&S.en?'en':'ru'];
const clk=l=>String(l/60|0).padStart(2,'0')+':'+String(l%60).padStart(2,'0');
const liLeft=()=>Math.max(0,Math.ceil((LI.end-Date.now())/1000));
const mailF=(t,go)=>`<form data-f="limail" novalidate><label class="f">${t.em}<input class="inp" name="e" type="email" inputmode="email" autocomplete="email" maxlength="80" placeholder="name@mail.com" value="${esc(LI.to)}"></label><button class="b ${go?'go':''} w">${t.get}</button></form>`;
const lbig=(k,t,c='')=>`<button class="b w lib ${c}" style="--c:${LK[k].c}" data-a="lim" data-v="${k}">${k==='google'?GGL:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${LKI[k]}"/></svg>`}${t}</button>`;
function liDraw(){const t=T_(),m=LI.m,left=liLeft(),dead=(LI.code||LI.tk)&&!left;let h;
 if(LI.st==='pick')h=LI.link?`<div class="lkh">${lki('mail')}<p class="note">Пришлём код, чтобы убедиться, что адрес твой.</p></div>${mailF(t,1)}`
 :`<div class="lit">${NET?'<span></span>':`<div class="seg" role="group" aria-label="${S.en?'Country':'Страна'}">${['ru','int'].map(k=>`<button data-a="lirg" data-v="${k}" aria-pressed="${intl()===(k==='int')}">${t[k]}</button>`).join('')}</div>`}<button class="lnk" data-a="lien" lang="${S.en?'ru':'en'}">${S.en?'Русский':'English'}</button></div>
 ${U.pend&&U.why?`<p class="why">${ic('info')}${t.why||U.why}</p>`:''}
 <div class="lbs">${NET?NT.waysUI():intl()?lbig('google',t.w('Google'),'ggl')+`<div class="lb2">${lbig('dc','Discord')}${lbig('tg','Telegram')}</div>`:lbig('vk',t.w('VK ID'))+lbig('tg',t.w('Telegram'),'out')}</div>
 <p class="lor"><span>${t.or}</span></p>${mailF(t)}
 <p class="agr">${t.new} ${t.ag(`<a href="${DOCS[0][1]}" target="_blank" rel="noopener">${t.d1}</a>`,`<a href="${DOCS[1][1]}" target="_blank" rel="noopener">${t.d2}</a>`)}</p>`;
 else if(LI.st==='wait')h=`<div class="liw">${lki(m)}<h3>${t.win(LK[m].n)}</h3><p class="note">${t.win2}</p><i class="lil" role="status" aria-label="${S.en&&!LI.link?'Waiting':'Ждём ответ'}"></i>${LI.link&&LK[m].get?`<p class="note lig">${ic('shield')}Получим: ${LK[m].get}. Пароль не увидим.</p>`:''}<button class="b w" data-a="lib">${t.stop}</button></div>`;
 else h=`${m==='mail'?`<p class="note lto">${t.to} <b>${esc(LI.to)}</b></p>`:''}${NET&&LI.url&&!dead?`<a class="b go w lib" style="--c:${LK.tg.c}" href="${LI.url}" target="_blank" rel="noopener">Открыть бота</a><p class="note" style="margin:10px 0 14px;text-align:center">Нажми «Старт», бот пришлёт код</p>`:''}${LI.tk&&!LI.code?'':`<div class="tgm ${dead?'old':''}">${lki(m)}<div><b>RYVE ARENA</b><p>${LI.link?'Код подтверждения':t.cf}: <strong class="num">${LI.code.slice(0,3)} ${LI.code.slice(3)}</strong></p><small>${t.ex[m]}</small></div></div>`}
 ${dead?`<p class="err" role="alert" style="text-align:center">${LI.dm||t.old}</p><button class="b go w" style="margin-top:14px" data-a="liag">${t.again}</button>`:`<form data-f="licode"><label class="f">${t.cl[m]}<input class="inp num otp" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required placeholder="000000"></label><button class="b go w">${LI.link?'Подтвердить':t.go}</button></form><p class="tml">${t.left} <b class="num" id="tgl">${clk(left)}</b></p>`}
 <div class="lifo">${dead?'':`<button class="lnk" data-a="liag">${t.again}</button>`}${LI.link&&m==='tg'?'':`<button class="lnk" data-a="lib">${LI.link?'Другой адрес':t.back}</button>`}</div>`;
 open_(LI.link?(LI.nt?'Уведомления: ':'Привязать: ')+LK[m||'mail'].n:t.t,`<div class="lg li" lang="${S.en&&!LI.link?'en':'ru'}">${h}</div>`)}
const liStop=()=>{clearInterval(LI.iv);clearTimeout(LI.tm)};
function liTick(){clearInterval(LI.iv);LI.iv=setInterval(()=>{if(!sheet.open||LI.st!=='code')return clearInterval(LI.iv);const l=liLeft(),e=$('#tgl');if(!l){clearInterval(LI.iv);return liDraw()}if(e)e.textContent=clk(l)},500)}
function liCode(m){LI.tk=LI.dm='';LI.m=m;LI.st='code';LI.code=String(Math.floor(1e5+Math.random()*9e5));LI.end=Date.now()+3e5;liDraw();liTick();const i=$('.otp');i&&i.focus()}
function liWin(m){LI.m=m;LI.st='wait';liDraw();clearTimeout(LI.tm);LI.tm=setTimeout(()=>{if(!sheet.open||LI.st!=='wait'||LI.m!==m)return;liDone(m)},1600)}
function liDone(m,x){liStop();LI.st='pick';LI.code=LI.tk=LI.dm='';const link=LI.link,nt=LI.nt;
 if(link&&S.lx===m&&!x){S.lx='';return open_(LK[m].n+' уже занят',`<div class="liw">${lki(m)}<h3>Привязан к другому игроку</h3><p class="note">Один аккаунт ${LK[m].n} можно привязать только к одному профилю. Если он твой, напиши в поддержку, мы проверим и перенесём.</p><a class="b go w" href="#/help">Написать в поддержку</a><button class="b w" data-a="lkadd" data-v="${m}">Выбрать другой аккаунт</button></div>`)}
 if(!link)S.role=guest()?'solo':S.role;
 if(x&&!link)svReal();
 S.ln[m]=x||(m==='mail'?{n:LI.to}:lkNew(m));
 if(nt)S.nt[m]=1;LI.link=LI.nt=0;const p=U.pend;U.pend=null;closeSheet();render();
 if(!link&&!p)setTimeout(()=>{if(!sheet.open&&!guest())fcAsk()},450);toast(link?nt?(m==='tg'?'Уведомления придут в Telegram':'Уведомления придут на почту'):LK[m].n+(LK[m].g==='in'?' подключён':' привязан'):x?T_().ok.replace(/ \(.*/,''):T_().ok);if(!link&&p)p()}
const liLink=(m,nt)=>{liStop();Object.assign(LI,{link:1,nt:nt?1:0,m,st:'pick',code:'',tk:'',dm:'',mq:'',to:''});if(LK[m].how==='win'||m==='dc')return liWin(m);if(m==='mail')return liDraw();liCode(m)};

Object.assign(A4,{
 login(){liStop();Object.assign(LI,{link:0,nt:0,st:'pick',m:'',code:'',tk:'',dm:'',mq:'',to:''});if(!U.pend)U.why='';liDraw()},
 lirg(v){S.rg=v==='int'?'int':'';save();liDraw()},
 lien(){S.en=S.en?0:1;if(S.en)S.rg='int';save();liDraw()},
 lim(v){LK[v].how==='win'||v==='dc'?liWin(v):liCode(v)},
 lib(){const m=LI.m;liStop();if(LI.link&&LI.st==='wait')return closeSheet();LI.st='pick';LI.code=LI.tk=LI.dm=LI.mq='';if(!LI.link)LI.m='';liDraw()},
 liag(){liCode(LI.m)},
 lkadd(v){need(()=>{if(LK[v].how!=='url'||v==='dc'&&intl())return liLink(v);open_(LK[v].n,`<form data-f="lkurl" data-v="${v}" novalidate><label class="f">${v==='dc'?'Ник в Discord':'Адрес канала'}<input class="inp" name="u" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" placeholder="${LK[v].ph}" value="${esc(S.ln[v]?(v==='yt'?'youtube.com/':'')+S.ln[v].n:'')}"></label><button class="b go w">Сохранить</button></form>`)})},
 lkset(v){const l=S.ln[v],s=LK[v],inn=LKIN().includes(v),last=inn&&lkIns().length<2;open_(s.n,`<div class="lkh">${lki(v)}<div><b>${esc(l.n)}</b><small>${v==='faceit'?`Уровень ${l.lv}, Elo ${elo(l.elo)}`:l.t?esc(l.t):inn?'Способ входа':lkOk(v)?'Аккаунт подтверждён':'Указан вручную'}</small></div></div>
  ${inn?'':`<ul class="list"><li><span class="g">Показывать в профиле<small>Другие игроки увидят значок</small></span>${sw('lkhid',v,!l.hid,'Показывать в профиле')}</li></ul>`}
  ${last?`<p class="note lkl">${ic('info')}Это единственный способ входа. Чтобы отключить его, сначала добавь другой.</p>`:`<div class="row lkr">${s.how==='url'&&!l.in||v==='mail'?`<button class="b" data-a="lkadd" data-v="${v}">Изменить</button>`:''}<button class="b bad" data-a="lkoff" data-v="${v}">${inn?'Отключить':'Отвязать'}</button></div>`}`)},
 lkhid(v){S.ln[v].hid=!S.ln[v].hid;render();A.lkset(v)},
 lkoff(v){ask(`${LKIN().includes(v)?'Отключить':'Отвязать'} ${LK[v].n}?`,v==='faceit'?'В посеве встанешь после игроков с FACEIT. Участие в турнирах с ограничением по уровню отменится.':v==='steam'?'Перед турнирами по CS2 и Dota 2 судья попросит привязать его снова.':v==='tg'&&S.nt.tg?'Уведомления в Telegram тоже перестанут приходить.':v==='mail'&&S.nt.mail?'Письма от нас тоже перестанут приходить.':'Вернуть можно в любой момент.',LKIN().includes(v)?'Отключить':'Отвязать','lkoff2',v)},
 lkoff2(v){delete S.ln[v];if(v==='faceit')CUPS.forEach(c=>{if(c.lv)delete S.join[c.id]});if(v in S.nt)S.nt[v]=0;closeSheet();render();toast(LK[v].n+(LK[v].g==='in'?' отключён':' отвязан'))},
 lkgo(){need(()=>{location.hash='#/links'})},
 lkpid(){open_('PUBG Mobile',`<form data-f="lkpid"><label class="f">Игровой ID<input class="inp num" name="i" required inputmode="numeric" pattern="[0-9]{5,12}" title="От 5 до 12 цифр" value="${esc(S.pid.pubg||'')}" placeholder="Например, 5123456789"></label><button class="b go w">Сохранить</button></form>`)},
 ntch(v){const upd=()=>{const o=sheet.open;render();if(o)A.subs()};if(!S.ln[v])return liLink(v,1);S.nt[v]=S.nt[v]?0:1;upd()},
 twgo(v){U.tw=v;render();const f=$('.twp iframe');f&&f.focus()},
 lkwatch(v){const[n,id]=v.split('|'),c=CUPS.find(c=>c.id===id),s=LKS.find(x=>x[0]===n);open_(n,`<div class="lkv">${pic(c.img)}${lki(s[1])}<p>Здесь откроется плеер ${LK[s[1]].n}</p></div><div class="chips lkvs">${LKS.map(x=>`<button class="chip" data-a="lkwatch" data-v="${x[0]}|${id}" aria-pressed="${x[0]===n}">${x[0]}</button>`).join('')}</div>`,1)}
});
const liErr=(i,m)=>{let e=i.parentNode.querySelector('.err');if(!e){e=document.createElement('span');e.className='err';e.setAttribute('role','alert');i.after(e)}e.textContent=m;i.setAttribute('aria-invalid','true');i.focus();i.select&&i.select()};
Object.assign(F3,{
 limail(f){const v=f.e.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v))return liErr(f.e,T_().badm);LI.to=v;liCode('mail')},
 licode(f){if(!liLeft())return liDraw();if(f.c.value!==LI.code)return liErr(f.c,T_().bad);liDone(LI.m)},
 lkurl(f,v){const m=f.u.value.trim().match(LK[v].re);if(!m)return liErr(f.u,LK[v].er);S.ln[v]=Object.assign({},S.ln[v],{n:m[1]});closeSheet();render();toast(LK[v].n+' сохранён')},
 lkpid(f){S.pid.pubg=f.i.value;closeSheet();render();toast('PUBG ID сохранён')}
});
/* сценарии для показа */
{const all={vk:{n:'Vektor'},mail:{n:'vektor@example.com'},tg:{n:'@vektor'},steam:{n:'Vektor'},faceit:{n:'Vektor',lv:8,elo:1640},twitch:{n:'vektor_play'},vkl:{n:'vektor_play'},yt:{n:'@vektor'},dc:{n:'vektor'}};
const i=SCN.length;SCN.push({n:'Привязки, только вход',r:'solo',cups:true,rec:true,go:'#/links',ln:{vk:{n:'Vektor'}}},{n:'Привязки, всё подключено',r:'solo',cups:true,rec:true,go:'#/links',ln:all,nt:{tg:1,mail:1}},{n:'Steam занят другим игроком',need:()=>gmOn('cs2')||gmOn('dota'),r:'solo',cups:true,rec:true,go:'#/links',ln:{vk:{n:'Vektor'}},lx:'steam'},{n:'Игрок не из России',r:'solo',cups:true,rec:true,go:'#/links',ln:{google:{n:'vektor@gmail.com'}},rg:'int'});
SG.push(['Вход и привязки',[i+1,i+2,i+3,i+4]])}
