/* Выключатели разделов, игр и товаров. Основа приходит в config.js с сервера.
   Правки со страницы #/admin лежат в браузере и видны только тому, кто их сделал. */
'use strict';
const CFG=window.RYVE_CONFIG||{};
/* рабочий режим: аккаунты и общение на своём сервере, см. js/net.js */
const NET=!!(CFG.api&&CFG.accounts);
/* эти разделы пока показывают пример без сервера. В рабочем режиме они закрыты, пока их не включат в config.js явно */
if(NET)CFG.sections={ladder:false,live:false,battles:false,plan:false,subs:false,picks:false,medals:false,recap:false,create:false,control:false,payouts:false,orgs:false,demo:false,...CFG.sections};
let CFL=(()=>{try{return JSON.parse(localStorage.getItem('ryve-cfg')||'{}')||{}}catch(e){return{}}})();
/* путь: 's.shop', 'g.cs2', 'g.cs2.cups', 'i.pubg/uc-id' */
const cfBase=p=>{const[k,a,b]=p.split('.');if(k==='s')return(CFG.sections||{})[a]!==false;if(k==='i')return(CFG.shop||{})[a]!==false;const g=(CFG.games||{})[a];return g===false?false:!g?true:b?g[b]!==false:g.on!==false};
const cfOn=p=>p in CFL?!!CFL[p]:cfBase(p);
const secOn=k=>!k||cfOn('s.'+k), gmOn=(g,b)=>!g||g==='ryve'||cfOn('g.'+g)&&(!b||cfOn('g.'+g+'.'+b));
/* киберспорт других игр в новостях */
const nwWide=()=>secOn('worldnews');
/* одна игра на весь сайт: выбор игр, переключатели и метки игр не нужны */
const g1=()=>Object.keys(AG).filter(k=>cfOn('g.'+k)).length===1;
/* название игры перед уточнением: с одной игрой остаётся только уточнение */
const gPre=(g,t,s)=>g1()?t[0].toUpperCase()+t.slice(1):`${gi(g)}${s?gmO(g).s:gname(g)}, ${t}`;
/* бонусы вместе с розыгрышами, отдельно приглашения друзей */
const bnOn=()=>secOn('bonus'), frndOn=()=>bnOn()&&secOn('friends');
const catOn=(g,c)=>gmOn(g,'shop')&&cfOn('i.'+g+'/'+c);
/* разделы по группам: ключ, название, иконка и пояснение, что входит или чего раздел ждёт */
const CFG_S=[['Соревнования',[['cups','Турниры','cup'],['create','Создание турниров','plus','Мастер по шагам и пульт организатора'],['ladder','Недельные дуэли 1×1','lad'],['league','Большие серии','crown','Включать, когда наберётся по 100 игроков на серию'],['live','Прямой эфир','eye'],['clips','Клипы','play','Нужны хранилище видео и проверка роликов'],['calendar','Календарь','cal'],['orgs','Организаторы','ok'],['payouts','Выплаты','cup'],['control','Место судьи','shield','Матчи дня, споры, жалобы и фото']]],
 ['Команды и игроки',[['teams','Команды','team'],['battles','Бои команд','swords'],['plan','Расписание команды','cal'],['subs','Замена перед матчем','user'],['clans','Кланы, войны и рейтинг кланов','swords','Рейтинг интересен от 8 живых кланов'],['picks','Прогнозы','eye','Работают вместе с кланами'],['players','Профили игроков','user'],['medals','Медали игроков','cup','Нужна настоящая история матчей'],['recap','Итоги месяца','spark','Нужен хотя бы месяц матчей']]],
 ['Общение и новости',[['chat','Общение','chat'],['groups','Свои группы','team'],['news','Новости','news'],['worldnews','Новости и мировые турниры других игр','news','Игра видна в новостях, даже если её турниры, команды и магазин закрыты'],['stories','Важное в сторис','spark'],['events','События','fire'],['promo','Баннеры на главной','img']]],
 ['Магазин и бонусы',[['shop','Магазин','shop'],['bonus','Бонусы и розыгрыши','gift'],['friends','Пригласи друга','team'],['wheel','Колесо и бонус дня','spark','Возвращает по привычке, полезно от 1 000 игроков'],['pass','Сезонный пропуск','crown','Нужны задания с сервера и свои награды'],['weekly','Недельные наборы в магазине','clock','Перед включением проверь цены и состав'],['services','Игровые услуги','wrench','Закрыты до решения по формату']]],
 ['Помощь и служебное',[['help','Помощь','help'],['support','Кнопка поддержки справа внизу','chat'],['rules','Правила турниров и возврат','info'],['demo','Кнопки «Сценарии» и «Управление»','gear','Выключить перед запуском']]]];
const CFS=CFG_S.flatMap(x=>x[1]);
const CFG_G=[['cups','Турниры'],['teams','Команды'],['news','Новости'],['ladder','Недельные дуэли'],['live','Эфир'],['shop','Магазин']];
/* какой раздел отвечает за страницу */
const SEC={payouts:'payouts',i:'friends',cups:'cups',match:'cups',org:'create',create:'create',control:'control',league:'league',ladder:'ladder',live:'live',widget:'live',clips:'clips',calendar:'calendar',orgs:'orgs',o:'orgs',invite:'orgs',teams:'teams',join:'teams',clans:'clans',player:'players',chat:'chat',g:'chat',news:'news',events:'events',shop:'shop',checkout:'shop',order:'shop',bonus:'bonus',services:'services',pass:'pass',help:'help'};
const rtOn=h=>{const r=h.replace(/^#\/?/,'').split('/');if(!secOn(SEC[r[0]]))return false;if(r[0]==='clans'&&r[1]==='pick'&&!secOn('picks')||r[0]==='bonus'&&r[1]==='friends'&&!secOn('friends'))return false;if(r[0]==='doc'&&(r[1]==='rules'||r[1]==='refund')&&!secOn('rules'))return false;if(r[0]==='create'&&!secOn('cups')||r[0]==='org'&&!secOn('cups'))return false;if(r[0]==='shop'&&r[1]&&SHOP[r[1]]){if(!gmOn(r[1],'shop')||!shOn(r[1]))return false;if(r[2]&&CFR.sh[r[1]].some(c=>c.id===r[2])&&!catOn(r[1],r[2]))return false}if(r[1]&&CFR.cups&&!cfHere(r[0]==='match'?'cups':r[0],r[1]))return false;return true};
/* запись есть в полном списке, но сейчас спрятана вместе с игрой или разделом */
const cfHere=(k,id)=>{const x={cups:['cups',CUPS],ladder:['ld',LD],events:['ev',EVENTS],news:['news',NEWS],teams:['teams',TEAMS],live:['lv',LV]}[k];return!x||!CFR[x[0]]||x[1].some(c=>c.id===id)||!CFR[x[0]].some(c=>c.id===id)};
/* списки сайта без выключенного. Полные копии остаются здесь, поэтому всё можно включить обратно */
const CFR={sh:{}};
const shOn=g=>CFR.sh[g].some(c=>catOn(g,c.id));
const cfSet=(l,k,f)=>{CFR[k]=CFR[k]||[...l];l.splice(0,l.length,...CFR[k].filter(f))};
function cfApply(){
 for(const g in SHOP){CFR.sh[g]=CFR.sh[g]||[...SHOP[g].cats];const l=CFR.sh[g].filter(c=>catOn(g,c.id));if(l.length)SHOP[g].cats.splice(0,SHOP[g].cats.length,...l)}
 /* недельные наборы лежат в каталоге отдельно и встают второй вкладкой */
 {const s=CFR.sh.pubg&&CFR.sh.pubg.find(x=>x.week);if(s){s.base=s.base||s.items;if(secOn('weekly')){s.modes=[['Обычные',s.base],['Недельные',s.week]];delete s.items}else{s.items=s.base;delete s.modes}}}
 cfSet(CUPS,'cups',c=>gmOn(c.g,'cups')&&(!c.org||secOn('orgs')));cfSet(TEAMS,'teams',t=>gmOn(t.g,'teams'));cfSet(PLAYERS,'pl',p=>gmOn(p.g,'teams'));
 cfSet(EVENTS,'ev',e=>gmOn(e.g||'pubg','news')&&(!e.org||secOn('orgs'))&&(e.ty!=='gift'||bnOn()));cfSet(NEWS,'news',n=>(gmOn(n.rg||n.g,'news')||n.g!=='ryve'&&nwWide())&&(n.id!=='give'||bnOn()));cfSet(SERV,'serv',s=>gmOn(s.g));cfSet(LV,'lv',x=>gmOn(x.g,'live'));cfSet(LD,'ld',x=>gmOn(x.g,'ladder'));cfSet(PROMO,'pr',p=>gmOn(p.g)&&(p.to?rtOn(p.to):!p.ev||EVENTS.some(e=>e.id===p.ev)));cfSet(FAQ,'faq',x=>!x[4]||x[4].some(g=>gmOn(g)));document.documentElement.classList.toggle('g1',g1())}
/* после отрисовки прячем ссылки, которые ведут в выключенные места */
function cfHide(){for(const a of document.querySelectorAll('#main a[href^="#/"],#foot a[href^="#/"],#top a[href^="#/"]'))if(!rtOn(a.getAttribute('href'))){const c=a.classList.contains('open')&&a.closest('article,.card,li')||a;c.hidden=true}}
const cfOff=()=>`<div style="margin-top:26px">${empty('brand/store-search-empty.webp','Раздел временно закрыт','Мы скоро его откроем. Остальное работает как обычно','<a class="b go" href="#/home">На главную</a>')}</div>`;

/* ---------- страница «Управление» ---------- */
const cfKeep=()=>{try{Object.keys(CFL).length?localStorage.setItem('ryve-cfg',JSON.stringify(CFL)):localStorage.removeItem('ryve-cfg')}catch(e){}cfApply();S.mg&&(S.game=myG().includes(S.game)?S.game:myG()[0])};
/* готовый файл для сервера: только то, что отличается от «всё включено» */
function cfOut(){const o={version:1,graphics:CFG.graphics||'auto',track:!!CFG.track,api:CFG.api||'',delivery:CFG.delivery||{},sections:{},games:{},shop:{}};CFS.forEach(([k])=>{if(!cfOn('s.'+k))o.sections[k]=false});
 Object.keys(AG).forEach(g=>{const x={};if(!cfOn('g.'+g))x.on=false;CFG_G.forEach(([b])=>{if(!cfOn('g.'+g+'.'+b))x[b]=false});if(Object.keys(x).length)o.games[g]=x});
 for(const g in CFR.sh)CFR.sh[g].forEach(c=>{if(!cfOn('i.'+g+'/'+c.id))o.shop[g+'/'+c.id]=false});return o}
function adminPage(){const n=CFS.filter(x=>cfOn('s.'+x[0])).length,G=Object.keys(AG),gn=G.filter(g=>cfOn('g.'+g)).length,ch=Object.keys(CFL).length,rows=(l,f)=>`<ul class="list cfl">${l.map(f).join('')}</ul>`,cn=(g,c)=>c.n+(regNm(g,c)?', '+regNm(g,c):'')+(c.way==='code'||/code/.test(c.id)?', кодом':c.way?', по ID':'');
 return adHead(0)+`<div class="ph"><p class="note">Что видят игроки на сайте. Включение и выключение действует сразу</p><span class="sp"></span><div class="seg cfm" role="group" aria-label="Набор"><button data-a="cfres" aria-pressed="${!ch}">Для запуска</button><button data-a="cfall" aria-pressed="${cfAllOn()}">Включить всё</button></div><button class="b go" data-a="cfdl">${ic('code')}Скачать config.js</button></div>
 <section class="card cfn">${ic('info')}<p>Здесь правки видишь только ты. Чтобы они появились у всех, сервер отдаёт такой же config.js, а эта страница работает через вход администратора.</p></section>
 <div class="cfg3"><section class="card pane"><h2>Разделы<small class="num">${n} из ${CFS.length}</small></h2>${CFG_S.map(([h,l])=>`<div class="grp">${h}</div>${rows(l,([k,nm,i,d])=>`<li>${ic(i)}<span class="g">${nm}${d?`<small>${d}</small>`:''}</span>${sw('cft','s.'+k,cfOn('s.'+k),nm)}</li>`)}`).join('')}</section>
 <section class="card pane"><h2>Игры<small class="num">${gn} из ${G.length}</small></h2><div class="cfg">${G.map(g=>{const on=cfOn('g.'+g);return`<details data-key="cg-${g}"><summary>${gt(g)}<span class="g"><b>${AG[g].n}</b><small>${on?CFG_G.filter(([b])=>cfHas(g,b)&&cfOn('g.'+g+'.'+b)).map(x=>x[1]).join(', ')||'Всё выключено':'Скрыта на всём сайте'}</small></span>${ic('d')}</summary><ul class="list cfl"><li><span class="g">Показывать игру</span>${sw('cft','g.'+g,on,AG[g].n)}</li>${CFG_G.filter(([b])=>cfHas(g,b)).map(([b,nm])=>`<li class="${on?'':'dim'}"><span class="g">${nm}</span>${sw('cft','g.'+g+'.'+b,cfOn('g.'+g+'.'+b),AG[g].n+': '+nm)}</li>`).join('')}</ul></details>`}).join('')}</div></section>
 <section class="card pane"><h2>Магазин</h2>${Object.keys(CFR.sh).map(g=>`<div class="grp">${gi(g)}${SHOP[g].n}</div>${rows(CFR.sh[g],c=>`<li class="${gmOn(g,'shop')?'':'dim'}"><span class="g">${cn(g,c)}<small>${pl(all(c).length,'товар','товара','товаров')}</small></span>${sw('cft','i.'+g+'/'+c.id,cfOn('i.'+g+'/'+c.id),c.n)}</li>`)}`).join('')}</section></div>`}
/* есть ли у игры такая часть, чтобы не показывать пустые выключатели */
const cfHas=(g,b)=>b==='shop'?!!SHOP[g]:b==='ladder'?(CFR.ld||LD).some(x=>x.g===g):b==='live'?(CFR.lv||LV).some(x=>x.g===g):true;
const cfAll=()=>[...CFS.map(x=>'s.'+x[0]),...Object.keys(AG).flatMap(g=>['g.'+g,...CFG_G.map(x=>'g.'+g+'.'+x[0])]),...Object.keys(CFR.sh).flatMap(g=>CFR.sh[g].map(c=>'i.'+g+'/'+c.id))];
const cfAllOn=()=>cfAll().every(cfOn);
const ACF={
 cfall(){const p=cfOn('s.pass')&&cfOn('s.weekly');CFL={};cfAll().forEach(k=>{if(!cfBase(k))CFL[k]=1});cfKeep();if(!p)return location.reload();render();toast('Включено всё, что есть на сайте')},
 cft(v){const on=!cfOn(v);if(on===cfBase(v))delete CFL[v];else CFL[v]=on?1:0;cfKeep();if(v==='s.pass'||v==='s.weekly')return location.reload();render()},
 cfres(){const p=cfOn('s.pass'),w=cfOn('s.weekly');CFL={};cfKeep();if(p!==cfOn('s.pass')||w!==cfOn('s.weekly'))return location.reload();render();toast('Стоит набор для запуска')},
 cfdl(){const t='/* RYVE ARENA: что включено на сайте. Чего здесь нет, то включено. */\nwindow.RYVE_CONFIG='+JSON.stringify(cfOut(),null,1)+';\n',a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/javascript'}));a.download='config.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}
};
