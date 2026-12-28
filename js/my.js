/* Мои игры: первый экран с выбором, переключатель игры в разделах и настройка в профиле.
   S.mg хранит выбранные игры. Турниры, команды, новости, события и календарь сначала показывают только их. */
'use strict';
const mgAll=()=>Object.keys(AG).filter(k=>gmOn(k));
const myG=()=>{const a=mgAll(),l=a.filter(k=>(S.mg&&S.mg.length?S.mg:['pubg']).includes(k));return l.length?l:a.length?[a[0]]:['pubg']};
const isMy=g=>myG().includes(g);
/* выбранная в разделе игра: 'my' все мои, 'all' все игры, иначе одна */
const fgV=p=>{const g=fl(p).g,m=myG();return g&&(g==='all'||g==='my'&&m.length>1||AG[g]&&gmOn(g))?g:m.length>1?'my':m[0]};
/* сначала свои игры, остальные отдельно под заголовком */
const myL=l=>l.filter(x=>isMy(x.g));
const mySec=(l,f)=>{const m=myL(l),o=l.filter(x=>!isMy(x.g));return m.length?f(m)+(o.length?`<div class="sec"><h2>Другие игры</h2></div>${f(o)}`:''):f(o)};
const gOk=(p,g)=>{const v=fgV(p);return v==='all'||(v==='my'?isMy(g):v===g)};
/* сколько записей в игре: считаем тем же списком, который показывает раздел */
const cntAs=(p,k,f)=>{const o=fl(p).g;fl(p).g=k;const n=f();fl(p).g=o;return n};
const GN={serv:k=>cntAs('serv',k,()=>servList().length),cups:k=>cntAs('cups',k,()=>cupList().length),teams:k=>cntAs('teams',k,()=>teamList().length),cal:k=>calNum(k),news:k=>cntAs('news',k,()=>nwList().length)};
const GNW={serv:['услуга','услуги','услуг'],cups:['турнир','турнира','турниров'],teams:['анкета','анкеты','анкет'],cal:['событие','события','событий'],news:['новость','новости','новостей']};
const gsB=(p,k,v)=>{const n=GN[p](k);return`<button class="gsb" data-a="gpk" data-v="${p}|${k}" data-key="gs-${k}" aria-pressed="${v===k}">${k==='my'?'':gt(k)}<b>${k==='my'?'Все мои':gmO(k).s}</b><small class="num">${n}</small></button>`};
/* одна строка: мои игры и дверь ко всем остальным */
function gsw(p){if(g1())return'';const v=fgV(p),m=myG(),oth=v==='all'||v!=='my'&&!m.includes(v);
 return`<div class="gsw" data-key="gsw-${p}" role="group" aria-label="Игра"><div class="gsr chips">${m.length>1?gsB(p,'my',v):''}${m.map(k=>gsB(p,k,v)).join('')}</div><button class="gsb gsm ${oth?'on':''}" data-a="gsm" data-v="${p}" aria-haspopup="dialog"${oth?' aria-pressed="true"':''}>${oth?(v==='all'?ic('grid'):gt(v)):ic('grid')}<b>${oth?v==='all'?'Все игры':gmO(v).s:'Другие игры'}</b>${ic('d')}</button></div>`}
let GSQ='';
const gsRow=(p,k,v)=>{const n=GN[p](k),nm=k==='all'?'Все игры':gmO(k).n;return`<button class="gsl" data-a="gpk" data-v="${p}|${k}" aria-pressed="${v===k}">${k==='all'?`<span class="gmt" data-g="all">${ic('grid')}</span>`:gt(k)}<span class="g"><b>${nm}</b><small>${n?pl(n,...GNW[p]):'Пока пусто'}</small></span>${v===k?ic('ok'):''}</button>`};
const gsBody=p=>{const v=fgV(p),q=GSQ.trim().toLowerCase(),ok=k=>!q||(gmO(k).n+' '+gmO(k).s+' '+k).toLowerCase().includes(q),m=myG().filter(ok),r=mgAll().filter(k=>!isMy(k)&&ok(k)).sort((a,b)=>GN[p](b)-GN[p](a));
 return(q?'':`<div class="gsg">${gsRow(p,'all',v)}</div>`)+(m.length?`<div class="grp">Мои игры</div><div class="gsg">${m.map(k=>gsRow(p,k,v)).join('')}</div>`:'')+(r.length?`<div class="grp">Остальные</div><div class="gsg">${r.map(k=>gsRow(p,k,v)).join('')}</div>`:'')+(m.length+r.length?'':'<p class="cl-0">Такой игры пока нет</p>')};

/* ---------- первый экран ---------- */
let WEL=null,WS=null;
const wlFoot=()=>{const n=WS.size;return n?`Готово, ${pl(n,'игра','игры','игр')}`:'Выбери хотя бы одну'};
function welOpen(edit){if(WEL)return;WS=new Set(edit?myG():[]);const e=WEL=document.createElement('dialog');e.className='wel';e.setAttribute('aria-label','Мои игры');
 e.innerHTML=`<div class="wl-t">${pic('brand/logo-3.svg','RYVE ARENA')}<h1>${edit?'Твои игры':'Во что играешь?'}</h1><p>${edit?'Турниры, команды и новости покажем по этим играм':'Отметь одну или несколько. Турниры, команды и новости будут только по ним'}</p></div>
 <div class="wl-g" role="group" aria-label="Игры">${mgAll().map(k=>`<button data-w="${k}" aria-pressed="${WS.has(k)}">${pic('cups/t-'+k+'.webp')}<i>${ic('ok')}</i><b>${AG[k].n}</b></button>`).join('')}</div>
 <div class="wl-f"><button class="b" data-w="-">${edit?'Отмена':'Пропустить'}</button><button class="b go" data-w="+"${WS.size?'':' disabled'}>${wlFoot()}</button>${edit?'':`<p>Потом список меняется кнопкой <b>«+»</b> рядом с играми на главной или в профиле, раздел <b>Настройки</b>. Если пропустить, покажем PUBG Mobile</p>`}</div>`;
 document.body.append(e);e.showModal();document.documentElement.classList.add('welo');
 e.addEventListener('cancel',v=>{v.preventDefault();welEnd(0,edit)});
 e.addEventListener('click',v=>{const b=v.target.closest('[data-w]');if(!b)return;const k=b.dataset.w;if(k==='-')return welEnd(0,edit);if(k==='+')return welEnd(1,edit);
  WS.has(k)?WS.delete(k):WS.add(k);b.setAttribute('aria-pressed',WS.has(k));const g=e.querySelector('[data-w="+"]');g.disabled=!WS.size;g.textContent=wlFoot()})}
function welEnd(ok,edit){const l=mgAll().filter(k=>WS.has(k));if(ok)S.mg=l;else if(!edit)S.mg=['pubg'];if(!isMy(S.game)||ok&&!edit)S.game=myG()[0];['cups','teams','cal','news','serv'].forEach(p=>fl(p).g='');U.day=null;U.pg='';
 const e=WEL;WEL=null;document.documentElement.classList.remove('welo');e.classList.add('out');setTimeout(()=>{e.close();e.remove()},calm.matches?0:260);render();if(edit&&ok)toast('Теперь показываем: '+myG().map(k=>gmO(k).s).join(', '))}
/* спрашиваем один раз и только в общих разделах, чтобы не закрывать страницу, на которую пришли по ссылке */
const WLR={home:1,cups:1,teams:1,news:1,events:1,calendar:1,shop:1,chat:1};
const welTry=()=>{if(!S.mg&&g1()){S.mg=mgAll();return save()}if(S.mg||WEL||document.getElementById('intro')&&document.documentElement.classList.contains('intro-on'))return;const r=route();if(WLR[r[0]]&&!r[1]&&!sheet.open)welOpen()};
addEventListener('ryve-shown',()=>setTimeout(welTry,500));addEventListener('hashchange',()=>setTimeout(welTry,60));

const mgCard=()=>g1()?'':`<section class="card pane mgc"><div class="phd"><h2>Мои игры</h2><button class="lnk" data-a="mgo">Изменить</button></div><div class="mgl">${myG().map(k=>`<span>${gt(k)}${gmO(k).n}</span>`).join('')}</div><p class="note" style="margin-top:14px">По ним собираем главную, турниры, команды, новости и календарь.</p></section>`;
const AMY={
 gpgo(v){const[p,g]=v.split('|');fl(p).g=g;location.hash='#/'+p},
 mgo(){if(sheet.open)sheet.close();welOpen(1)},
 gsm(p){GSQ='';open_('Выбери игру',`<label class="fq gsq">${ic('find')}<input class="inp" id="gsq" type="search" placeholder="Найти игру" aria-label="Найти игру" autocomplete="off" data-p="${p}"></label><div id="gsl">${gsBody(p)}</div><button class="b w gse" data-a="mgo">${ic('gear')}Изменить мои игры</button>`,1)}
};
document.addEventListener('input',e=>{if(e.target.id==='gsq'){GSQ=e.target.value;$('#gsl').innerHTML=gsBody(e.target.dataset.p)}});
{const i=SCN.length;SCN.push({n:'Первый запуск, выбор игр',need:()=>!g1(),r:'guest',cups:true,rec:true,set(){delete S.mg;setTimeout(()=>{delete S.mg;welTry()},50)}},{n:'Играет в три игры',need:()=>gmOn('cs2')&&gmOn('valorant'),r:'solo',cups:true,rec:true,set(){S.mg=['pubg','cs2','valorant']}},{n:'Управление разделами',r:'solo',cups:true,rec:true,go:'#/admin'});SG.push(['Мои игры и управление',[i+1,i+2,i+3]])}
