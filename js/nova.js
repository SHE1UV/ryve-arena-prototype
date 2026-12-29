/* Отдельная версия сервиса (nova.html). Основной сайт этот файл не подключает.
   1. Магазин: раздел, товары, получатель и оплата на одной странице.
   2. Турниры: два вопроса и один подходящий турнир вместо фильтров.
   3. Страница турнира: весь путь по времени, кнопка только у текущего шага.
   Состояние: S.who получатели [{n,id}], S.whoi кто выбран (-1 это я), U.ns раздел, U.nm вкладка, U.nf отбор. */
'use strict';
{
const G='pubg',SECS=['uc-id','pp','sets','miravix','bentley','metro','prime','home'];
const who=()=>S.who=S.who||[],wi=()=>{const i=S.whoi==null?-1:S.whoi;return who()[i]?i:-1},pal=()=>who()[wi()]||null;
const idOk=v=>/^\d{5,12}$/.test(v||'');
const secs=()=>SECS.filter(x=>catOf(G,x)&&rtOn('#/shop/'+G+'/'+x));
const cur=()=>secs().includes(U.ns)?U.ns:secs()[0];
const cat=()=>catOf(G,cur()==='uc-id'&&U.nm===1&&catOf(G,'uc-code')?'uc-code':cur());
/* кейсы продаются партиями: каждая партия отдельной карточкой */
const split=(C,l)=>l.flatMap(i=>i.qv?i.qv.map((q,x)=>({C,i,k:`${G}/${C.id}/${i.id}@${x}`,n:i.n,s:q[0],p:q[1],u:parseInt(q[0].replace(/\D/g,''))})):[{C,i,k:`${G}/${C.id}/${i.id}`,n:i.n,s:i.sub||'',p:i.p,u:i.v||0}]);
const rows=()=>{const C=cat(),m=C.modes?C.modes[Math.min(U.nm||0,C.modes.length-1)]:null,fl=m?m[2]:C.flt||(C.id==='uc-code'?UCF:null),src=m?m[1]:C.items;const f=fl?Math.min(U.nf==null?Math.max(0,fl.findIndex(f=>f[0]==='Все')):U.nf,fl.length-1):0;return{C,m,fl,f,l:split(C,fl?src.filter(fl[f][1]):src)}};
/* выгода считается честно: цена за единицу против самого маленького количества того же товара */
const save=(x,all_)=>{if(!x.u)return 0;const b=all_.filter(y=>y.u&&y.i.n===x.i.n||x.C.way&&y.u||/ ПП$/.test(x.i.n)&&y.u).sort((a,b)=>a.u-b.u)[0];if(!b||b.k===x.k)return 0;return Math.floor((1-x.p/x.u/(b.p/b.u))*100)};
const found=()=>{const q=U.q.trim().toLowerCase().replace(/\s/g,'');if(!q)return null;return SHOP[G].cats.filter(C=>rtOn('#/shop/'+G+'/'+C.id)).flatMap(C=>split(C,all(C)).filter(x=>(x.n+(x.i.full||'')+x.s+C.n+(C.al||'')).toLowerCase().replace(/\s/g,'').includes(q))).slice(0,24)};
const card=(x,a)=>{const q=S.cart[x.k]||0,s=a?save(x,a):0,big=x.C.wide||/miravix|home/.test(x.C.id);return`<article class="nc${q?' on':''}${big?' big':''}" data-key="n-${x.k}"><button class="nc-i" data-a="nsee" data-v="${G}|${x.C.id}|${x.i.id}" aria-label="Посмотреть на сцене: ${esc(x.i.full||x.n)}">${pic(x.i.img)}</button>
 <div class="nc-t"><b>${x.n}</b><small>${q?rub(x.p):x.s||''}${s>2&&!q?`<em>выгода ${s}%</em>`:''}</small></div>
 ${q?qtyUI(q,x.k):`<button class="b nc-b" data-a="nadd" data-v="${x.k}" aria-label="Добавить ${esc(x.i.full||x.n)}, ${rub(x.p)}"><span class="num">${rub(x.p)}</span>${ic('plus')}</button>`}</article>`};
/* одна подсказка: тот же объём дешевле другим набором или чуть больше UC за небольшую доплату */
const ucIn=C=>all(C).reduce((s,i)=>s+i.v*(S.cart[`${G}/${C.id}/${i.id}`]||0),0);
const hint=()=>{const C=catOf(G,'uc-id');if(!C)return'';const n=ucIn(C);if(!n||n>1e5)return'';const now=cart().filter(i=>i.C===C).reduce((s,i)=>s+i.p*i.q,0),best=Math.round(ownT(C).c[n/5]*100)/100;
 if(now-best>=1)return`<button type="button" class="nh" data-a="npack" data-v="${n}">${ic('spark')}<span><b>Те же ${nf(n)} UC дешевле на ${rub(Math.round(now-best))}</b><small>Соберём из других номиналов</small></span><i>Собрать</i></button>`;
 const u=ownUp(C,n);if(u&&u.d>0)return`<button type="button" class="nh" data-a="npack" data-v="${u.v}">${ic('spark')}<span><b>Ещё ${rub(u.d)}, и будет ${nf(u.v)} UC</b><small>Сейчас в заказе ${nf(n)} UC</small></span><i>Взять</i></button>`;return''};
const whoUI=()=>{const p=pal(),e=U.err&&U.err.pubg;return`<div class="nw"><h3>Кому отправить</h3><div class="nw-c">${[['Мне',-1],...who().map((x,i)=>[esc(x.n),i])].map(([n,i])=>`<button type="button" class="chip" data-a="nwho" data-v="${i}" aria-pressed="${wi()===i}">${n}</button>`).join('')}<button type="button" class="chip" data-a="nwadd">${ic('plus')}Другу</button></div>
 ${p?`<div class="nw-f"><span><b class="num">${p.id}</b><small>PUBG ID игрока ${esc(p.n)}</small></span><button type="button" class="ib" data-a="nwdel" data-v="${wi()}" aria-label="Удалить получателя ${esc(p.n)}">${ic('trash')}</button></div>`:`<label class="f"><span class="vh">PUBG ID</span><input class="inp num" data-pid="pubg" inputmode="numeric" autocomplete="off" placeholder="Твой PUBG ID" value="${esc(S.pid.pubg||'')}"${e?' aria-invalid="true"':''}></label>${e?`<p class="err" role="alert">${e}</p>`:'<p class="note">Цифры под ником в профиле игры</p>'}`}</div>`};
const PAY=[['sbp','СБП'],['card','Карта'],['wal','Кошелёк']];
const order=()=>{const l=cart(),o=lastBuy(),ds=dsc();if(!l.length)return`<aside class="card nvo nmt${o?" has":""}" id="nvo" data-key="nvo"><h2>Заказ</h2><p class="note">Добавь товары, и они появятся здесь. Оплата будет здесь же, без лишних страниц</p>${o?(x=>`<button class="b w nrep" data-a="rep" data-v="${o.id}"><span>Повторить: ${x.n}</span><b class="num">${rub(x.sum)}</b></button>`)(repInf(o)):''}</aside>`;
 const code=l.some(i=>i.C.noid),hand=l.some(i=>i.C.cond==='hand');
 return`<aside class="card nvo" id="nvo" data-key="nvo"><header><h2>Заказ</h2><button type="button" class="lnk" data-a="crcl">Очистить</button></header>
 <ul class="nl">${l.map(i=>`<li data-key="nl-${i.k}">${pic(i.img)}<span><b>${i.name}</b><small>${i.q>1?i.q+' × '+rub(i.p):i.sub}</small></span><b class="num">${rub(i.p*i.q)}</b><button type="button" class="ib" data-a="crdel" data-v="${i.k}" aria-label="Убрать: ${esc(i.name)}">${ic('x')}</button></li>`).join('')}</ul>${hint()}
 ${needs().length?whoUI():''}${code||hand?`<p class="note nnt">${code?'Код появится в заказе сразу после оплаты. ':''}${hand?'Предмет передаст оператор, договоритесь в чате заказа.':''}</p>`:''}
 <div class="nw"><h3>Чем оплатить</h3><div class="seg npy" role="group" aria-label="Способ оплаты">${PAY.map(([k,n])=>`<button type="button" data-a="npay" data-v="${k}" aria-pressed="${S.pay===k}">${n}</button>`).join('')}</div></div>
 ${ds?`<div class="nds"><span>Скидка</span><b class="num">−${rub(ds)}</b></div>`:''}<button type="button" class="b go w nbuy" data-a="nbuy"><span>${guest()?'Войти и оплатить':'Оплатить'}</span><b class="num">${rub(toPay())}</b></button>
 <a class="lnk npr" href="#/checkout">${prOn()?'Промокод '+prOn().c+' применён':'Есть промокод'}</a></aside>`};
/* турнир с призом в UC: играть бесплатно и потратить выигрыш здесь же */
const winRow=()=>{const c=secOn('cups')&&S.cups&&CUPS.filter(c=>c.g===G&&c.off>=0&&c.off<3&&/UC/.test(c.prize)&&c.c<c.max&&cupAt(c)>Date.now()&&ownCup(c)&&!joined(c.id)).sort((a,b)=>cupAt(a)-cupAt(b))[0];return c?`<a class="card nwin" href="#/cups/${c.id}">${pic(c.img)}<span><small>${when(c)}, вход бесплатный</small><b>Выиграй до ${przSplit(c)[0]} в турнире «${c.n}»</b></span>${ic('r')}</a>`:''};
function shop(){const s=cur(),R=rows(),F=found(),l=F||R.l,C=R.C,modes=C.way&&catOf(G,'uc-code')?['На ID','Кодом']:C.modes?C.modes.map(m=>m[0]):null,base=R.m?split(C,R.m[1]):split(C,C.items||[]),n=count();
 const o=guest()?null:S.orders.find(o=>!o.x&&o.st<3);
 return`<div class="ph shp"><h1>Магазин</h1><span class="sp"></span><div class="srch"><input class="inp" id="q" type="search" placeholder="Найти товар" value="${esc(U.q)}" aria-label="Поиск товаров" autocomplete="off">${ic('find')}</div></div>
 <section class="nhd"><picture><source media="(min-width:1001px)" srcset="assets/hero/magazin-pubg.webp">${pic('hero/card-pubg.webp')}</picture><div><h2>PUBG Mobile</h2><p>Выбери товары и оплати на одной странице</p></div></section>
 <nav class="nsc" aria-label="Разделы">${secs().map(k=>{const c=catOf(G,k);return`<button data-a="nsec" data-v="${k}" aria-pressed="${!F&&k===s}">${pic('shop/'+c.ic+(c.ic.includes('.')?'':'.webp'))}<span>${c.way?'UC':c.n}</span></button>`}).join('')}</nav>
 <div class="nv"><div class="nv-l">${F?`<p class="note nfd">${F.length?'Нашли '+pl(F.length,'товар','товара','товаров'):'Ничего не нашли. Попробуй число или название'}</p>`:`<div class="nfl">${!modes?`<h2>${C.n}</h2>`:""}${modes?`<div class="seg" role="group" aria-label="Вид товара">${modes.map((m,i)=>`<button data-a="nmode" data-v="${i}" aria-pressed="${i===(U.nm||0)}">${m}</button>`).join('')}</div>`:''}<a class="lnk nst" href="#/shop/${G}/${C.id}">${ic('eye')}На сцене</a>${R.fl?`<div class="chips">${R.fl.map((f,i)=>`<button class="chip" data-a="nflt" data-v="${i}" aria-pressed="${i===R.f}">${f[0]}</button>`).join('')}</div>`:''}</div>`}
 <div class="ng${!F&&/uc-|pp/.test(C.id)?' sm':''}" data-key="ng-${F?'f':C.id+(U.nm||0)}">${l.map(x=>card(x,F?null:base)).join('')}</div></div>${order()}</div>
 ${n?`<div class="nbar"><span><b class="num">${rub(toPay())}</b><small>${pl(n,'товар','товара','товаров')}</small></span><button class="b go" data-a="ngo">К оплате</button></div>`:''}
 <div class="nlast">${winRow()}<div class="sml">${[o?['#/order/'+o.id,'box','Заказ '+o.id,OST[o.st]]:['#/profile/orders','box','Мои заказы','Статусы, коды и чеки'],['#/help/shop','help','Помощь с покупкой','Выдача, коды, оплата и ID']].filter(x=>rtOn(x[0])).map(([to,i,n,d])=>`<a class="card sm-c" href="${to}"><span>${ic(i)}</span><div><b>${n}</b><small>${d}</small></div>${ic('r')}</a>`).join('')}</div></div>`}

/* ---------- турниры: два вопроса ---------- */
const FMT=[['','Неважно'],['1','Один'],['2','Вдвоём'],['4','Вчетвером']],DAY=[['','Неважно'],['0','Сегодня'],['1','Завтра'],['7','На неделе']];
const canGo=c=>c.c<c.max&&cupAt(c)>Date.now()&&ownCup(c)&&sdFit(c)&&!joined(c.id);
const ask=(k,h,o)=>{const f=fl('cups');return`<div class="nq"><h3>${h}</h3><div class="seg" role="group" aria-label="${h}">${o.map(([v,n])=>`<button data-a="ff" data-v="cups|${k}|${v}" aria-pressed="${(f[k]||'')===v}">${n}</button>`).join('')}</div></div>`};
const pick=c=>{const solo=perTeam(c.f)===1,left=c.max-c.c;return`<section class="card nb" data-key="nb-${c.id}">${pic(c.img)}<div class="nb-b"><small>Подходит тебе</small><h2>${c.n}</h2><p>${when(c)}. ${c.f}, ${c.len}</p>
 <dl><div><dt>Приз</dt><dd>${c.prize}</dd></div><div><dt>Свободно</dt><dd class="num">${left} из ${c.max}</dd></div><div><dt>До старта</dt><dd>${cdUI(cupSt(c))}</dd></div></dl>
 <div class="nb-a">${solo?`<button class="b go" data-a="join" data-v="${c.id}">Участвовать</button>`:`<a class="b go" href="#/cups/${c.id}">Подать заявку</a>`}<span class="note">${solo?(guest()||!nbHas(c.g)?'Нужен только PUBG ID':'Одно нажатие, ID уже есть'):'Нужна команда, соберём на странице турнира'}</span></div><a class="lnk" href="#/cups/${c.id}">Подробнее${ic('r')}</a></div></section>`};
function cups(){const f=fl('cups');f.q='';f.sort='';f.free='';const l=cupList(),mineN=allCups().filter(c=>joined(c.id)).length,b=l.find(canGo),rest=l.filter(c=>c!==b);
 return lgHead(0)+`<div class="fl2">${seg('cups',[['open','Играть'],['mine','Мои',mineN+(lgMy()?1:0)+ldAll().length],['past','Прошедшие']])}</div>
 <section class="nqs">${ask('fmt','С кем играешь?',FMT)}${ask('day','Когда?',DAY)}</section>
 ${b?pick(b):none('cups','Подходящего турнира нет','Выбери другой день или состав','<a class="b" href="#/calendar">Календарь</a>')}
 ${rest.length?`<div class="sec"><h2>${b?'Ещё варианты':'Уже заняты или идут'}</h2></div><div class="card curs">${rest.slice(0,U.more&&U.more.nova?99:6).map(c=>cupR(c,1)).join('')}</div>${rest.length>6&&!(U.more&&U.more.nova)?`<button class="b w mrb" data-a="more" data-v="nova">Показать ещё ${rest.length-6}</button>`:''}`:''}`}

/* ---------- страница турнира: путь по времени ---------- */
const HM=ms=>ckHM(ms);
function way(c,j,txt,btn){const t0=cupSt(c),past=c.off<0,res=c.c>=c.max&&j==='joined',i=past?5:j==='result'?5:j==='live'?3:j==='ready'?2:j==='check'?1:j?1:0,d=c.off===0?'':dl(c.off)+', ',pay=(ORGS[orgOf(c)]||{}).pay||'';
 const st=[['Запись',c.max>c.c?`Свободно ${c.max-c.c} из ${c.max}`:'Мест нет, есть резерв'],['Подтверждение',`${d}${HM(t0-18e5)}–${HM(ckEnd(c))}`],['Комната',`${d}${HM(ckEnd(c))}`],['Игра',`${d}${c.at}, ${c.len}`],['Результат','Счёт и снимок итогов'],['Приз',pay?'Выдадут '+pay:'После проверки']];
 return`<ol class="nwy" data-key="nwy">${st.map(([n,s],x)=>`<li class="${x<i?'d':x===i?'c':''}"${x===i?' aria-current="step"':''}><i>${x<i?ic('ok'):x+1}</i><div><b>${x===0&&j?(res?'Ты в резерве':'Ты записан'):n}</b><small class="num">${s}</small>${x===i&&!past?`<p>${txt}</p><div class="nwy-b">${btn}</div>`:''}</div></li>`).join('')}</ol>`}
function cup(id){const h=PAGES0.cups(['cups',id]),c=CUPS.find(c=>c.id===id);if(!c||c.off<0)return h;const j=joined(id);if(j==='missed')return h;
 const m=h.match(/<ol class="steps">[\s\S]*?<\/ol><p class="note" style="margin-bottom:16px">([\s\S]*?)<\/p>/),b=h.match(/<div class="fixcta">([\s\S]*?)<\/div>(?=<div class="row cvi">|<div class="obx">|<div class="alinks">)/);if(!m||!b)return h;
 const v=h.match(/<div class="row cvi">([\s\S]*?)<\/div>/);return h.replace(b[0],'').replace(v?v[0]:'','').replace(m[0],way(c,j,m[1],b[1])).replace(/<div class="alinks">([\s\S]*?)<\/div><\/aside>/,(_,x)=>`<details class="nmo"><summary>Ещё${ic('d')}</summary>${v?v[0]:''}<div class="alinks">${x}</div></details></aside>`)}

/* ---------- строка ближайшего матча на всех страницах ---------- */
const soon=()=>guest()?null:CUPS.filter(c=>c.off>=0&&c.off<2&&joined(c.id)&&!['missed','result'].includes(joined(c.id))).sort((a,b)=>cupSt(a)-cupSt(b))[0];
function strip(){const r=route(),c=soon(),e=document.getElementById('nst'),off=!c||['home','cups','match','chat','admin'].includes(r[0])||r[0]==='shop'&&r[1];if(off){e&&e.remove();return}
 const j=joined(c.id),t=cupSt(c),x=j==='check'?['Подтверди участие',ckEnd(c),'Подтвердить',1]:j==='live'?['Матч идёт',0,'К матчу']:j==='ready'?['До старта',t,'К матчу']:['До старта',t,'Открыть'];
 const n=e||document.createElement('div');if(!e){n.id='nst';n.className='nst0';$('#top').after(n)}const h=`<div><span><b>${c.n}</b><small>${x[0]}${x[1]?' '+cdUI(x[1]):''}</small></span>${x[3]?`<button class="b s go" data-a="confirm" data-v="${c.id}">${x[2]}</button>`:`<a class="b s" href="#/${j==='joined'?'cups':'match'}/${c.id}">${x[2]}</a>`}</div>`;if(n._h!==h){n._h=h;n.innerHTML=h}}

/* корзина с промокодом: если покупаем другу, показываем его ID, а свой не трогаем */
const swap=f=>{const p=pal();if(!p||!needs().includes('pubg'))return f();const my=S.pid.pubg;S.pid.pubg=p.id;try{return f()}finally{S.pid.pubg=my}};
const PAGES0=Object.assign({},PAGES);
PAGES.shop=r=>r[1]?PAGES0.shop(r):shop();
PAGES.cups=r=>r[1]&&r[1]!=='mine'?cup(r[1]):r[1]||(fl('cups').t||'open')!=='open'||!S.cups?PAGES0.cups(r):cups();
PAGES.checkout=r=>swap(()=>{const h=PAGES0.checkout(r),p=pal();return p?h.replace(/data-pid="pubg"/,'readonly').replace('Кому отправить','Для игрока '+esc(p.n)):h});
const pay0=F.pay;F.pay=f=>need(()=>swap(()=>pay0(f)));

Object.assign(A,{
 nsec(v){U.ns=v;U.nm=0;U.nf=null;U.q='';const q=$('#q');if(q)q.value='';render();const n=$('.nsc'),b=$('.nsc [aria-pressed=true]');if(n&&b)n.scrollTo({left:b.offsetLeft-n.clientWidth/2+b.clientWidth/2,behavior:calm.matches?'auto':'smooth'});
  const y=n.getBoundingClientRect().top+scrollY-$('#top').offsetHeight;if(scrollY>y+4)scrollTo({top:y,behavior:'instant'})},
 nmode(v){U.nm=+v;U.nf=null;render()},nflt(v){U.nf=+v;render()},
 nadd(v){Amb.tap(1);setQ(v,1);render()},
 nsee(v){const h=v.split('|');A.found(v);if(route()[2]!==h[1])location.hash='#/shop/'+h[0]+'/'+h[1]},
 npay(v){S.pay=v;render()},
 npack(v){const C=catOf(G,'uc-id'),t=ownT(C);let x=+v/5;all(C).forEach(i=>setQ(`${G}/uc-id/${i.id}`,0));while(x>0){const[w,,id]=t.l[t.f[x]],k=`${G}/uc-id/${id}`;setQ(k,(S.cart[k]||0)+1);x-=w}render();toast(`Собрали ${nf(+v)} UC`)},
 nwho(v){S.whoi=+v;U.err={};render()},
 nwadd(){open_('Кому подарить',`<form data-f="nwho"><label class="f">Как подписать<input class="inp" name="n" required maxlength="16" placeholder="Например, Kite" autocomplete="off"></label><label class="f">PUBG ID<input class="inp num" name="i" required inputmode="numeric" pattern="[0-9]{5,12}" title="От 5 до 12 цифр" placeholder="5123456789" autocomplete="off"></label><button class="b go w">Сохранить</button></form>`)},
 nwdel(v){const x=who().splice(+v,1)[0];S.whoi=-1;render();toast('Получатель удалён',{act:['Вернуть',()=>{who().push(x);S.whoi=who().length-1;render()}]})},
 ngo(){const e=$('#nvo');e&&scrollTo({top:e.getBoundingClientRect().top+scrollY-$('#top').offsetHeight-12,behavior:calm.matches?'auto':'smooth'})},
 nbuy(){U.err={};if(needs().includes('pubg')&&!pal()&&!idOk(S.pid.pubg)){U.err.pubg=S.pid.pubg?'Проверь ID: от 5 до 12 цифр':'Укажи ID, чтобы мы знали, куда отправить';render();const e=$('.nvo [aria-invalid]');e&&e.focus();return}F.pay()}
});
F.nwho=f=>{who().push({n:f.n.value.trim().slice(0,16),id:f.i.value.trim()});S.whoi=who().length-1;closeSheet();render()};
/* высота шапки и нижнего меню нужна липким блокам. Нижняя строка прячется, когда заказ уже на экране */
let io;const fit=()=>{const t=$('#top'),b=$('#tabs'),r=document.documentElement.style,h=getComputedStyle(b).display==='none'?0:innerHeight-b.getBoundingClientRect().top;r.setProperty('--nt',t.offsetHeight+'px');r.setProperty('--nb',Math.max(0,h)+'px');const o=$('#nvo'),x=$('.nbar');if(io)io.disconnect();if(o&&x){io=new IntersectionObserver(e=>{const y=$('.nbar');y&&y.classList.toggle('hid',e[0].isIntersecting||e[0].boundingClientRect.top<0)},{rootMargin:'0px 0px -160px'});io.observe(o)}};
const render0=render;render=function(){render0();strip();fit()};
document.documentElement.dataset.nova='';
render();
}
