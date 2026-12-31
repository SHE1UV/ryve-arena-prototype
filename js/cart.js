/* Корзина, промокоды, приглашения и быстрая поддержка. */
'use strict';
const prOn=()=>S.pr&&PRC[S.pr]?Object.assign({c:S.pr},PRC[S.pr]):null;
const dsc=()=>{const p=prOn();return p?Math.floor(total()*p.p)/100:frDsc()};
const DLV={code:['code','Код придёт в заказ'],hand:['user','Передаст оператор'],gift:['gift','Подарком в игре']}, dlv=C=>DLV[C.cond]||['pad','На игровой ID'];
/* что ещё берут в той же игре: другие разделы, которых нет в корзине */
const crRec=l=>{const cap=Math.min(1500,Math.max(350,total()*.6)),g=[...new Set(l.map(i=>i.g))],o=[];for(const k of g)for(const C of SHOP[k].cats){if(l.some(i=>i.C===C)||/uc-/.test(C.id)&&l.some(i=>/uc-/.test(i.C.id))||C.cond==='hand')continue;const x=all(C).filter(x=>x.p<=cap&&(C.id!=='pp'||/^p\d/.test(x.id))).sort((a,b)=>b.p-a.p)[0];const it=x&&itemOf(k+'/'+C.id+'/'+x.id+(x.qv?'@0':''));if(it&&(!regNm(k,C)||l.some(i=>i.g===k&&regNm(k,i.C)===regNm(k,C))))o.push(it)}return o.slice(0,3)};
const crId=g=>{const F_=g==='ml'?[['ml','User ID','123456789'],['mlz','Zone ID','1234']]:[[g,SHOP[g].idl,'5123456789']],ok=F_.every(([k])=>/^\d{4,12}$/.test(pidTo(k)||''));
 return`<div class="crt"><div class="crt-h"><b>Кому отправить</b>${ok&&!F_.some(([k])=>U.err[k])?'':'<span class="note">Профиль в игре, под ником</span>'}</div>${g==='pubg'?bkUI():''}<div class="${F_.length>1?'g2':''}"${g==='pubg'&&bkAt()?' hidden':''}>${F_.map(([k,n,ph])=>`<label class="f">${n}<input class="inp num" name="id_${k}" data-pid="${k}" inputmode="numeric" autocomplete="off" placeholder="${ph}" value="${esc(S.pid[k]||'')}"${U.err[k]?' aria-invalid="true"':''}>${U.err[k]?`<span class="err" role="alert">${U.err[k]}</span>`:''}</label>`).join('')}</div>${idLine(g,pidTo(g))}</div>`};
function checkout(){const l=cart();if(!l.length){const o=lastBuy();return`<div class="ph"><h1>Корзина</h1></div>${empty('brand/cart-empty.webp','В корзине пусто','Выбери UC, подписку или набор','<a class="b go" href="#/shop">В магазин</a>')}${o?repCard():''}${secOn('shop')?shQuick():''}`}
 const pay=[['sbp','СБП','Без комиссии'],['card','Карта','Мир, Visa, Mastercard'],['wal','Кошелёк RYVE ARENA','0 ₽']],nd=needs(),gs=[...new Set(l.map(i=>i.g))],p=prOn(),bn=bonUse(),rc=crRec(l),t=toPay();
 return`<div class="ph crh"><a class="ib box" href="#/shop" aria-label="В магазин">${ic('l')}</a><h1>Корзина</h1><span class="note num">${pl(count(),'товар','товара','товаров')}</span><span class="sp"></span>${mineL().length?`<button type="button" class="lnk" data-a="mine">${ic('hist')}Мои товары</button>`:''}<button type="button" class="lnk" data-a="crcl">${ic('trash')}Очистить</button></div>
 <form class="two crf" data-f="pay" novalidate><div>${gs.map(g=>{const m=l.filter(i=>i.g===g);return`<section class="card crg" data-key="cr-${g}"><header>${gt(g)}<div><h2>${SHOP[g].n}</h2><small>${[...new Set(m.map(i=>regNm(g,i.C)).filter(Boolean))].map(x=>'Регион: '+x).join(', ')||pl(m.reduce((s,i)=>s+i.q,0),'товар','товара','товаров')}</small></div><b class="num">${rub(m.reduce((s,i)=>s+i.p*i.q,0))}</b></header>
  ${m.map(i=>`<div class="cri" data-key="${i.k}"><span class="cri-i">${pic(i.img)}</span><div class="cri-n"><b>${i.name}</b><span>${i.sub}</span><em>${ic(dlv(i.C)[0])}${dlv(i.C)[1]}${dlvT(oKind({items:[i]}))?`, обычно ${inMin(dlvT(oKind({items:[i]})).m)}`:''}</em></div>${qtyUI(i.q,i.k)}<div class="cri-p"><b class="num">${rub(i.p*i.q)}</b>${i.q>1?`<small class="num">${rub(i.p)} за штуку</small>`:''}</div>${favB(i.k,'ib crf')}<button type="button" class="ib" data-a="crdel" data-v="${i.k}" aria-label="Убрать: ${esc(i.name)}">${ic('x')}</button></div>`).join('')}${g==='pubg'?dlUI():''}${nd.includes(g)?crId(g):''}${g==='pubg'?limCart():''}</section>`}).join('')}
 ${rc.length?`<div class="sec"><h2>Добавить к заказу</h2></div><div class="crr n${rc.length}">${rc.map(i=>`<article class="card" data-key="rc-${i.k}"><span>${pic(i.img)}</span><div><b>${i.name}</b><small>${i.sub}</small><em class="num">${rub(i.p)}</em></div><button type="button" class="ib box" data-a="cradd" data-v="${i.k}" aria-label="Добавить: ${esc(i.name)}">${ic('plus')}</button></article>`).join('')}</div>`:''}</div>
 <aside><section class="card pane"><h2>Оплата</h2><div class="pay">${pay.map(([k,n,d])=>`<label><input type="radio" name="pay" value="${k}"${S.pay===k?' checked':''}>${n}<span>${d}</span></label>`).join('')}</div>
 ${p?`<div class="prm-on">${orgAv(p.k)}<span class="g"><b>${p.c}</b><small>Скидка ${p.p}% от ${ORGS[p.k].n}</small></span><button type="button" class="ib" data-a="prdel" aria-label="Убрать промокод">${ic('x')}</button></div>`:`<div class="prm"><input class="inp" id="prc" maxlength="20" placeholder="Промокод" aria-label="Промокод" autocomplete="off" autocapitalize="characters" value="${esc(U.prv||'')}"><button type="button" class="b" data-a="prap">Применить</button></div>${U.pre?`<p class="err" role="alert">${U.pre}</p>`:''}`}
 ${boPay()}<dl class="crs"><div><dt>Товары</dt><dd class="num">${rub(total())}</dd></div>${p?`<div class="gr"><dt>Промокод</dt><dd class="num">−${rub(dsc())}</dd></div>`:frDsc()?`<div class="gr"><dt>Скидка за приглашение</dt><dd class="num">−${rub(frDsc())}</dd></div>`:''}${bn?`<div class="gr"><dt>Бонусы</dt><dd class="num">−${rub(bn)}</dd></div>`:''}</dl><div class="sum"><span>Итого</span><b class="num">${rub(t)}</b></div><div class="fixcta"><button class="b go w">${guest()?'Войти и оплатить':t?'Оплатить '+rub(t):'Оплатить бонусами'}</button></div><p class="note payn">Оплачивая, ты принимаешь <a href="#/doc/terms">соглашение</a>${secOn('rules')?' и <a href="#/doc/refund">условия возврата</a>':''}.${CFG.api?'':' В прототипе деньги не списываются.'}</p></section>
 <ul class="card crq"><li>${ic('eye')}Статус и коды видно в заказе</li><li>${ic('chat')}Поддержка ответит прямо по заказу</li><li>${ic('shield')}Пароль от игры не нужен</li></ul></aside></form>`}

/* ---------- приглашения ---------- */
const dmId=n=>n==='Kite'?'dm':'dm-'+n, cupChat=id=>id==='open'?'cup':'cup-'+id;
const IVK=[['lobby','pad','В лобби','Сыграть прямо сейчас'],['duel','swords','На дуэль 1×1','Лучший покажет счёт'],['cup','cup','В турнир','Выбрать из открытых'],['team','team','В команду','Капитан увидит заявку'],['clan','crown','В клан','Играть вместе постоянно']];
const ivOk=k=>k==='team'?inTeam():k==='cup'?secOn('cups'):k==='clan'?secOn('clans'):true;
/* что написано на карточке приглашения */
const ivI=(k,v)=>{const g=AG[v]?v:myG()[0];return k==='cup'?(c=>c?{a:pic(c.img),t:c.n,d:when(c)+', '+c.f.toLowerCase(),go:['Открыть турнир','#/cups/'+c.id]}:null)(CUPS.find(c=>c.id===v)):
 k==='team'?{a:crest(MINE),t:esc(MINE.n),d:'Приглашение в команду',go:['К командам','#/teams']}:
 k==='clan'?{a:crest({c:['#F2B45A','#6B3E0A'],k:1}),t:'Клан RYVE ARENA',d:'38 из 50 участников',go:['Чат клана','#/chat/clan']}:
 k==='duel'?{i:'swords',a:ic('swords'),t:'Дуэль 1×1',d:gmO(g).s+', сегодня в 21:00 МСК',go:['К дуэлям','#/ladder']}:{i:'pad',a:ic('pad'),t:'Лобби',d:gmO(g).s+', занято 3 места из 4'}};
const IVS={y:['ok','Приглашение принято'],n:['x','Отклонено']};
const ivCard=(m,mine)=>{const x=ivI(m.iv[0],m.iv[1]);if(!x)return'';const s=(S.iv||{})[m.id];return`<div class="ivc"><div class="ivc-h"><span class="ivc-a${x.i?' ivk':''}">${x.a}</span><div><b>${x.t}</b><span>${x.d}</span></div></div>${s?`<p class="ivs ${s}">${ic(IVS[s][0])}${IVS[s][1]}</p>${s==='y'&&x.go?`<a class="b s" href="${x.go[1]}">${x.go[0]}</a>`:s==='y'?`<button class="b s" data-a="copy" data-v="RYVE-4817">${ic('copy')}Код лобби RYVE-4817</button>`:''}`:mine?`<p class="ivs">${ic('clock')}Ждём ответа</p>`:`<div class="row"><button class="b s go" data-a="ivy" data-v="${m.id}|${m.iv[0]}">Принять</button><button class="b s" data-a="ivn" data-v="${m.id}">Отклонить</button></div>`}</div>`};
const ivPick=(h,a,to)=>open_(h,`<div class="cpk">${IVK.filter(x=>ivOk(x[0])).map(x=>`<button data-a="${a}" data-v="${x[0]}|${esc(to)}"><span class="cav ivi">${ic(x[1])}</span><span><b>${x[2]}</b><small>${x[3]}</small></span></button>`).join('')}</div>`);
const ivSend=(cid,k,v)=>{const m=CH.push(cid,{iv:[k,v]});if(/^dm/.test(cid))setTimeout(()=>{if(guest()||!(S.sent[cid]||[]).includes(m))return;S.iv=S.iv||{};S.iv[m.id]='y';render()},4200)};
const frOn=n=>!guest()&&(S.fr||{})[n];
const frL=()=>[...new Set([...Object.keys(S.fr||{}),'Kite','Nova','Mirra','Osk','Moss','Tenzo','Drax'])].filter(n=>n!==me()&&!S.block[n]);

const ACT={
 crcl(){const o=S.cart;S.cart={};render();toast('Корзина пуста',{act:['Вернуть',()=>{S.cart=o;render()}]})},
 crdel(v){const q=S.cart[v];delete S.cart[v];render();toast('Товар убран',{act:['Вернуть',()=>{S.cart[v]=q;render()}]})},
 cradd(v){setQ(v,(S.cart[v]||0)+1);render()},
 prap(){const i=$('#prc'),c=i.value.trim().toUpperCase();U.prv=c;U.pre='';if(!c)U.pre='Введи код';else if(!PRC[c])U.pre='Такого кода нет или он закончился';else{S.pr=c;U.prv=''}render();if(S.pr)toast('Промокод применён')},
 prdel(){S.pr='';render()},
 invp(v){need(()=>ivPick('Пригласить '+v,'invk',v))},
 invk(v){const[k,n]=v.split('|');if(k==='cup')return ACT.ivcup(dmId(n));closeSheet();ivSend(dmId(n),k,myG()[0]);location.hash='#/chat/'+dmId(n)},
 ivcup(cid){open_('Выбери турнир',`<div class="cpk">${CUPS.filter(c=>c.off>=0&&c.c<c.max).sort((a,b)=>isMy(b.g)-isMy(a.g)||a.off-b.off).slice(0,14).map(c=>`<button data-a="ivc2" data-v="${esc(cid)}|${c.id}"><span class="cav cpi">${pic(c.img)}</span><span><b>${c.n}</b><small>${g1()?'':gmO(c.g).s+', '}${when(c)}</small></span></button>`).join('')}</div>`)},
 ivc2(v){const[c,i]=v.split('|');closeSheet();ivSend(c,'cup',i);if(route()[0]!=='chat')location.hash='#/chat/'+c},
 ivch(v){const[k,c]=v.split('|');if(k==='cup')return ACT.ivcup(c);closeSheet();ivSend(c,k,myG()[0])},
 cupinv(id){need(()=>{const c=CUPS.find(c=>c.id===id);open_('Позвать в «'+c.n+'»',`<div class="cpk">${frL().map(n=>{const s=(U.ci||{})[id+n];return`<button data-a="cupin2" data-v="${id}|${esc(n)}"${s?' disabled':''}><span class="cav">${ini(n,pInfo(n).c)}</span><span class="g"><b>${esc(n)}</b><small>${frOn(n)==='y'?'Друг':MINE.m.some(m=>m[0]===n)&&inTeam()?'Твоя команда':'Недавно играли'}</small></span><i class="ivb ${s?'on':''}">${s?ic('ok')+'Отправлено':'Позвать'}</i></button>`}).join('')}</div><button class="b w" style="margin-top:14px" data-a="share" data-v="#/cups/${id}">${ic('copy')}Скопировать ссылку</button>`)})},
 cupin2(v){const[id,n]=v.split('|');U.ci=U.ci||{};U.ci[id+n]=1;ivSend(dmId(n),'cup',id);ACT.cupinv(id)},
 ivy(v){const[id,k]=v.split('|');S.iv=S.iv||{};S.iv[id]='y';if(k==='clan'){S.cl=S.cl||{};S.cl['c-ryve']=1}render();toast('Приглашение принято')},
 ivn(v){S.iv=S.iv||{};S.iv[v]='n';render()},
 frd(v){need(()=>{S.fr=S.fr||{};if(S.fr[v]){delete S.fr[v];render();return toast(v+' больше не в друзьях')}S.fr[v]='s';render();toast('Заявка в друзья отправлена');setTimeout(()=>{if(S.fr[v]==='s'){S.fr[v]='y';render()}},3500)})},
 rqy(v){S.rq=S.rq||{};S.rq[v]='y';render()},
 rqn(v){S.rq=S.rq||{};S.rq[v]='n';location.hash='#/chat';render();toast('Запрос удалён')},
 sup(){SUP=!SUP;supUI(route())}
};
const FCT={};
document.addEventListener('keydown',e=>{if(e.target.id==='prc'&&e.key==='Enter'){e.preventDefault();ACT.prap()}});

/* ---------- кнопка поддержки: только большой экран, не поверх сцен и переписки ---------- */
let SUP=false;
function supUI(r){let e=document.getElementById('sup');const on=secOn('support')&&secOn('help')&&!['chat','help','admin','nf404'].includes(r[0])&&!document.body.classList.contains('shop');if(!e){e=document.createElement('div');e.id='sup';document.body.append(e)}e.hidden=!on;if(!on){SUP=false;e.innerHTML='';return}
 const n=unTk(),L=[['shop','Заказ и оплата','#/help/new/shop'],['cup','Турнир и матч','#/help/new/arena'],['find','Частые вопросы','#/help']];if(typeof S.tk==='object'&&n)L.unshift(['chat','Ответ в обращении','#/help']);
 const h=`${SUP?`<div class="sup-p" role="dialog" aria-label="Поддержка"><b>Чем помочь?</b>${L.map(x=>`<a href="${x[2]}">${ic(x[0])}<span>${x[1]}</span>${ic('r')}</a>`).join('')}</div>`:''}<button class="sup-b" data-a="sup" aria-label="Поддержка" aria-expanded="${SUP}">${ic(SUP?'x':'chat')}${n&&!SUP?`<i>${n}</i>`:''}</button>`;if(e._h!==h){e._h=h;e.innerHTML=h}}
addEventListener('hashchange',()=>{SUP=false});document.addEventListener('pointerdown',e=>{if(SUP&&!e.target.closest('#sup')){SUP=false;supUI(route())}});
