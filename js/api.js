/* Настоящие данные игр и сервисов, без своего сервера.
   Dota 2: открытые данные OpenDota, ключ не нужен.
   Steam: вход на стороне Steam, ключ не нужен.
   Twitch, Discord, Google: нужен только открытый Client ID. Пусто: привязка остаётся примером.
   Секретные коды сюда не вписывать: этот файл видят все.
   FACEIT, VK ID, Kick, Telegram и почте нужен сервер, здесь это пример.
   PUBG Mobile: открытого API нет, результат подтверждает судья по снимку. */
const API={twitch:'iw6qgpxi0o5s0tbuo3nq2w6iiv176z',dc:'1586348349035118695',google:'927250594585-oiouhfa0kbrsdpf80dp18pv1uvr9113p.apps.googleusercontent.com'};

async function apGet(u,h){const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);let r;
 try{r=await fetch(u,{headers:h||{},signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok)return await r.json()}catch(e){throw Error('net')}finally{clearTimeout(t)}
 throw Error(r.status===404?'none':r.status===429?'many':'net')}
const apErr=(e,none,src)=>e.message==='none'?none:e.message==='many'?'Слишком много запросов. Попробуй через минуту':src+' сейчас не отвечает. Попробуй позже';
const OD='https://api.opendota.com/api/';
const DR=['','Рекрут','Страж','Рыцарь','Герой','Легенда','Властелин','Божество','Титан'];
const dtRank=(r,l)=>!r?'Ранг не открыт':DR[r/10|0]+(r>=80?l?', место '+l:'':' '+r%10);

LK.dota={n:'Dota 2',g:'game',how:'url',c:'#A3281C',d:'Ранг и счёт матчей подтянутся сами'};
/* номер аккаунта из ссылки или цифр; длинный Steam ID переводим в короткий */
function dtId(s){s=s.trim();const m=s.match(/^(?:(?:https?:\/\/)?(?:www\.)?(?:steamcommunity\.com\/profiles|opendota\.com\/players|dotabuff\.com\/players|stratz\.com\/players)\/)?(\d{1,17})(?:[/?#].*)?$/);if(!m)return 0;
 let n=BigInt(m[1]);if(m[1].length===17)n-=76561197960265728n;return n>0n&&n<4294967296n?Number(n):0}
async function dtPl(id){const[p,w]=await Promise.all([apGet(OD+'players/'+id),apGet(OD+'players/'+id+'/wl')]);if(!p.profile||!p.profile.personaname)throw Error('none');
 const g=w.win+w.lose;return{n:p.profile.personaname,id,t:dtRank(p.rank_tier,p.leaderboard_rank),g,wr:g?Math.round(w.win/g*100):0}}

/* ---------- привязка: ввод, проверка, подтверждение ---------- */
let apQ=0,apP=null;
const APF={
 dota:{l:'Номер аккаунта или ссылка',ph:'Например, 123456789',nt:'Номер есть в профиле Dota 2 рядом с ником. Данные возьмём из открытой базы OpenDota.',bad:'Нужны цифры или ссылка на Steam, OpenDota либо Dotabuff',src:'OpenDota',no:'Такого игрока нет в открытой базе. Включи в Dota 2 показ истории матчей',
  go(v){const id=dtId(v);return id&&(()=>dtPl(id))},sub:x=>[x.t,x.g?`${nf(x.g)} матчей, побед ${x.wr}%`:'']}};
function apForm(v){const f=APF[v];apQ++;open_(LK[v].n,`<form data-f="apadd" data-v="${v}" novalidate><label class="f">${f.l}<input class="inp" name="u" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" placeholder="${f.ph}" value="${esc(S.ln[v]&&String(S.ln[v].id)||'')}"></label><p class="note apn">${f.nt}</p><button class="b go w">Найти</button></form>`)}
const apBusy=(f,on)=>{const b=f.querySelector('button');b.disabled=on;if(on){b._t=b.textContent;b.textContent='Ищем…'}else b.textContent=b._t};
{const old=A4.lkadd,lim0=A4.lim,real=v=>SV.includes(v)&&S.lx!==v;Object.assign(A4,{
 lkadd(v){v==='dota'?need(()=>apForm(v)):real(v)?need(()=>svGo(v,1)):old(v)},
 lim(v){real(v)?svGo(v,0):lim0(v)},
 apok(v){if(!apP)return;S.ln[v]=Object.assign({},S.ln[v],apP);apP=null;closeSheet();render();toast(LK[v].n+' привязан')},
 dtdel(v){const[k,id]=v.split('|');S.dm[k]=S.dm[k].filter(x=>x.id!==id);render();dtFill(k)}})}
Object.assign(F3,{
 async apadd(f,v){const c=APF[v],go=c.go(f.u.value);if(!go)return liErr(f.u,c.bad);const q=++apQ;apBusy(f,true);
  try{const x=await go();if(q!==apQ||!f.isConnected)return;apP=x;const s=c.sub(x).filter(Boolean);open_('Это твой аккаунт?',`<div class="lkh">${lki(v)}<div><b>${esc(x.n)}</b>${s.map(t=>`<small>${esc(t)}</small>`).join('')}</div></div><div class="row"><button class="b" data-a="lkadd" data-v="${v}">Другой</button><button class="b go" data-a="apok" data-v="${v}">Да, это я</button></div>`)}
  catch(e){if(q!==apQ||!f.isConnected)return;apBusy(f,false);liErr(f.u,apErr(e,c.no,c.src))}},
 async dtm(f,v){const id=f.m.value.trim().replace(/^.*\/matches\//,'').replace(/[/?#].*$/,''),l=(S.dm=S.dm||{})[v]||[];if(!/^\d{8,12}$/.test(id))return liErr(f.m,'Номер матча состоит из цифр');if(l.some(x=>x.id===id))return liErr(f.m,'Этот матч уже добавлен');if(l.length>4)return liErr(f.m,'Больше пяти матчей добавить нельзя');
  apBusy(f,true);try{const m=await apGet(OD+'matches/'+id),me_=S.ln.dota&&(m.players||[]).find(p=>p.account_id===S.ln.dota.id);if(!f.isConnected)return;apBusy(f,false);
   if(typeof m.radiant_win!=='boolean')return liErr(f.m,'Матч ещё не завершён');if(!me_)return liErr(f.m,'Тебя нет в этом матче, или у тебя скрыта история матчей');
   const r=me_.player_slot<128;S.dm[v]=l.concat({id,w:r===m.radiant_win,s:r?m.radiant_score+':'+m.dire_score:m.dire_score+':'+m.radiant_score,d:Math.max(1,Math.round(m.duration/60)),t:m.start_time});f.m.value='';render();dtFill(v);toast('Матч найден',{ic:'ok'})}
  catch(e){if(!f.isConnected)return;apBusy(f,false);liErr(f.m,apErr(e,'Матча с таким номером нет в открытой базе',APF.dota.src))}}});

/* ---------- вход и привязка на стороне сервиса ---------- */
const STM='https://steamcommunity.com/openid/',ONS='http://specs.openid.net/auth/2.0';
/* токен нужен на один запрос профиля и нигде не сохраняется */
const OA={
 twitch:{u:'https://id.twitch.tv/oauth2/authorize',s:'',x:{force_verify:'true'},async me(t){const u=((await apGet('https://api.twitch.tv/helix/users',{Authorization:'Bearer '+t,'Client-Id':API.twitch})).data||[])[0];return{n:u.login,id:u.id}},
  end:t=>fetch('https://id.twitch.tv/oauth2/revoke',{method:'POST',body:new URLSearchParams({client_id:API.twitch,token:t})}).catch(()=>{})},
 dc:{u:'https://discord.com/oauth2/authorize',s:'identify',async me(t){const u=await apGet('https://discord.com/api/v10/users/@me',{Authorization:'Bearer '+t});return Object.assign({n:u.username,id:u.id},intl()?{in:1}:{})}},
 google:{u:'https://accounts.google.com/o/oauth2/v2/auth',s:'openid email profile',x:{prompt:'select_account'},async me(t){const u=await apGet('https://openidconnect.googleapis.com/v1/userinfo',{Authorization:'Bearer '+t});return{n:u.email||u.name,id:u.sub}}}};
/* с Client ID ник подтверждает сам Discord. Входом он служит только в другой стране */
if(API.dc)Object.assign(LK.dc,{how:'win',d:'Подтвердит ник для связи с командой'});
const SV=['steam',...Object.keys(OA).filter(k=>API[k])],svSite=location.origin+location.pathname.replace(/index\.html$/,'');
function svGo(k,link){const st=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),o=OA[k];
 try{sessionStorage.setItem('lk',JSON.stringify({st,k,link,at:location.hash||'#/home'}))}catch(e){return toast('Браузер запретил хранить данные входа',{ic:'info'})}
 const sel=ONS+'/identifier_select';
 location.href=k==='steam'?STM+'login?'+new URLSearchParams({'openid.ns':ONS,'openid.mode':'checkid_setup','openid.return_to':svSite+'?lk='+st,'openid.realm':svSite,'openid.identity':sel,'openid.claimed_id':sel})
  :o.u+'?'+new URLSearchParams({response_type:'token',client_id:API[k],redirect_uri:svSite,scope:o.s,state:st,...o.x})}
const SVE={cancel:'Вход отменён',old:'Время вышло. Попробуй ещё раз',fail:'Сервис не подтвердил аккаунт. Попробуй ещё раз'};
/* возврат: Steam пишет ответ в ?openid…, остальные в #access_token. Адрес сразу очищаем */
const svB=(()=>{const q=new URLSearchParams(location.search),h=new URLSearchParams(/^#(?!\/)/.test(location.hash)?location.hash.slice(1):'');
 if(!q.has('openid.mode')&&!q.has('error')&&!h.has('access_token')&&!h.has('error'))return null;
 let w=null;try{w=JSON.parse(sessionStorage.getItem('lk'));sessionStorage.removeItem('lk')}catch(e){}
 history.replaceState(null,'',location.pathname+(w&&/^#\//.test(w.at)?w.at:'#/home'));return{q,h,w}})();
/* подпись Steam из браузера не проверить: в показе данные видит только сам игрок, на рабочем сайте её проверяет сервер */
function svSteam(q,w){const id=(/^https:\/\/steamcommunity\.com\/openid\/id\/(7656\d{13})$/.exec(q.get('openid.claimed_id')||'')||[])[1];
 return id&&q.get('openid.mode')==='id_res'&&q.get('openid.op_endpoint')===STM+'login'&&q.get('openid.return_to')===svSite+'?lk='+w.st&&id}
async function svBack(){const{q,h,w}=svB,no=c=>toast(SVE[c],{ic:'info'}),p=h.has('access_token')||h.has('error')?h:q;
 if(!w||(w.k==='steam'?q.get('lk'):p.get('state'))!==w.st)return no('old');
 if(p.get('error')==='access_denied'||q.get('openid.mode')==='cancel')return no('cancel');
 let x,d;
 if(w.k==='steam'){const id=svSteam(q,w);if(!id)return no('fail');
  /* Steam подтверждает и аккаунт Dota 2: номер у них общий. Оттуда же берём ник */
  try{d=await dtPl(dtId(id))}catch(e){}x={n:d?d.n:'ID '+id,id}}
 else{const t=h.get('access_token');try{x=await OA[w.k].me(t)}catch(e){}OA[w.k].end&&t&&OA[w.k].end(t);if(!x||!x.n)return no('fail')}
 const put=(k,x)=>{S.ln[k]=Object.assign(S.ln[k]&&S.ln[k].hid?{hid:1}:{},x)};
 if(!w.link){if(guest())S.role='solo';
  /* после настоящего входа примеры не нужны, остаются только подтверждённые аккаунты: у них есть id */
  for(const k in S.ln)if(!S.ln[k].id){delete S.ln[k];if(k in S.nt)S.nt[k]=0}}
 put(w.k,x);if(d)put('dota',Object.assign(d,{in:1}));render();
 toast(w.link?LK[w.k].n+' привязан':'Вход выполнен')}
if(svB)addEventListener('load',svBack);

/* ---------- страница матча Dota 2: счёт по номерам матчей ---------- */
const dtL=id=>(S.dm||{})[id]||[];
const dtRow=(id,x,del)=>{const d=new Date(x.t*1e3);return`<li data-key="dm-${x.id}"><span class="g"><span class="${x.w?'dtw':''}">${x.w?'Победа':'Поражение'}</span>, ${x.s}<small class="num">${x.id}, ${d.getDate()} ${MG[d.getMonth()]}, ${x.d} мин</small></span>${del?`<button class="ib" data-a="dtdel" data-v="${id}|${x.id}" aria-label="Убрать матч ${x.id}">${ic('x')}</button>`:''}</li>`};
const dtBlk=id=>`<div class="dtb">${!S.ln.dota?`<div class="lkq">${lki('dota')}<span class="g"><b>Счёт из Dota 2</b><small>Укажи аккаунт, и мы возьмём счёт по номеру матча</small></span><button class="b s" data-a="lkadd" data-v="dota">Указать</button></div>`:`${dtL(id).length?`<ul class="list">${dtL(id).map(x=>dtRow(id,x,1)).join('')}</ul>`:''}<form data-f="dtm" data-v="${id}" data-key="dtm" data-keep novalidate><label class="f">Номер матча Dota 2<input class="inp num" name="m" inputmode="numeric" autocomplete="off" maxlength="80" placeholder="Например, 1234567890"></label><button class="b w">Взять счёт из игры</button></form>`}</div>`;
const dtDone=id=>dtL(id).length?`<ul class="list dtb">${dtL(id).map(x=>dtRow(id,x)).join('')}</ul>`:'';
/* победы и поражения сами встают в поля счёта */
function dtFill(id){const f=$('form[data-f="score"]'),l=dtL(id);if(!f||!l.length)return;f.a.value=l.filter(x=>x.w).length;f.b.value=l.filter(x=>!x.w).length}
const dtSide=c=>{if(c.g!=='dota'||c.off<0||guest())return'';const l=S.ln.dota;return`<div class="lkq">${lki('dota')}<span class="g">${l?`<b>${esc(l.n)}</b><small>${esc(l.t)}</small>`:'<b>Укажи аккаунт Dota 2</b><small>Счёт матча возьмём из игры</small>'}</span>${l?ic('ok'):'<button class="b s" data-a="lkadd" data-v="dota">Указать</button>'}</div>`};

/* сценарий для показа */
SCN.push({n:'Dota 2: счёт по номеру матча',r:'solo',cups:true,rec:true,go:'#/match/mid',mt:{mid:{s:3}},set(){S.join={mid:'joined'}},ln:{vk:{n:'Vektor'},steam:{n:'Vektor'}}});
SG.push(['Данные из игр',[SCN.length]]);
