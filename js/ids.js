/* Игровой ID, выдача на ID, активация кода, лимиты наборов и время выдачи.
   Это готовый каркас: экран и все состояния уже есть, настоящие ответы придут с сервера.
   Адрес сервера берётся из config.js, поле api. Запросы описаны в docs/03-server.md:
   POST /ids/check, POST /codes/activate, GET /orders/ID, POST /orders/ID/retry.
   Без сервера и с включёнными сценариями ответы примерные, и на экране это написано.
   Без сервера и без сценариев ник не выдумываем: просим игрока сверить ID самому. */
'use strict';
const idDemo=()=>!CFG.api&&secOn('demo');
const IDW={}; /* проверки, которые идут прямо сейчас */
const idK=(g,id)=>g+':'+id+(g==='ml'?':'+(S.pid.mlz||''):'');
const idFmt=(g,id)=>/^\d{5,12}$/.test(id||'')&&(g!=='ml'||/^\d{3,6}$/.test(S.pid.mlz||''));
/* '' не проверяли, busy, ok, none, off */
const idSt=(g,id)=>{const k=idK(g,id);return IDW[k]?'busy':(S.idn||{})[k]?'ok':(U.idr||{})[k]||''};
const idNick=(g,id)=>(S.idn||{})[idK(g,id)]||'';
const idSure=(g,id)=>(U.ids||{})[idK(g,id)]===1;
const idGood=(g,id)=>{const s=idSt(g,id);return s==='ok'||s==='off'&&idSure(g,id)};
const ids2=async(p,d)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);try{const r=await fetch(CFG.api+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d),signal:c.signal,credentials:'include'});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}};
const IDN=['Ravenoff','Mirexx','Tundra','Kolibri','Shade','Oktava','Bastion','Lynx'];
async function idAsk(g,id){
 if(CFG.api)try{const r=await ids2('/ids/check',{game:g,id,zone:g==='ml'?S.pid.mlz:undefined});return r.nick?{st:'ok',n:String(r.nick).slice(0,32)}:{st:'none'}}catch(e){return{st:'off'}}
 if(!idDemo())return{st:'off'};
 await new Promise(r=>setTimeout(r,650));
 /* пример: ID на 000 не находится, на 999 сервис не отвечает */
 return/000$/.test(id)?{st:'none'}:/999$/.test(id)?{st:'off'}:{st:'ok',n:IDN[[...id].reduce((s,x)=>s*7+ +x,3)%IDN.length]+'_'+id.slice(-2)}}
/* одна и та же проверка не запускается дважды */
function idRun(g,id){const k=idK(g,id);if(IDW[k])return IDW[k];if((S.idn||{})[k])return Promise.resolve('ok');
 return IDW[k]=idAsk(g,id).then(r=>{delete IDW[k];if(r.st==='ok'){(S.idn=S.idn||{})[k]=r.n;if(U.idr)delete U.idr[k]}else(U.idr=U.idr||{})[k]=r.st;return r.st})}
const idExm=()=>idDemo()?'<small>Ник для примера, проверка подключится позже</small>':'';
/* строка под полем: кому уйдёт заказ */
function idLine(g,id){if(!idFmt(g,id))return'';const s=idSt(g,id),k=g+'|'+id;
 if(!s){if(U.idq!==k){U.idq=k;setTimeout(()=>{const p=idRun(g,id);render();p.then(render)})}return'<div class="idc bz" role="status"><i class="spn"></i><span>Проверяем ID</span></div>'}
 return s==='busy'?'<div class="idc bz" role="status"><i class="spn"></i><span>Проверяем ID</span></div>'
 :s==='ok'?`<div class="idc ok" role="status">${ini(idNick(g,id),'#3F6212')}<span class="g"><b>${esc(idNick(g,id))}</b>${idExm()||'<small>Отправим этому игроку</small>'}</span>${ic('ok')}</div>`
 :s==='none'?`<div class="idc no" role="alert">${ic('info')}<span class="g"><b>Такого игрока нет</b><small>Сверь цифры: ID в профиле игры, под ником</small></span><button type="button" class="b s" data-a="idre" data-v="${k}">Проверить ещё раз</button></div>`
 :`<div class="idc of">${ic('info')}<span class="g"><b>Ник сейчас не проверить</b><small>Открой профиль в игре и сверь цифры сам</small></span><button type="button" class="b s ${idSure(g,id)?'on':''}" data-a="idok" data-v="${k}" aria-pressed="${idSure(g,id)}">${idSure(g,id)?ic('ok'):''}ID верный</button></div>`}
/* проверка перед сохранением ID в любой форме */
function idGate(f,g,then){const id=f.i.value.trim();if(!idFmt(g,id)||idSt(g,id)==='ok')return then();const b=f.querySelector('button.go,button:not([type=button])');b.disabled=true;b.classList.add('bsy');
 idRun(g,id).then(s=>{b.disabled=false;b.classList.remove('bsy');if(!f.isConnected)return;s==='none'?liErr(f.i,'Игрока с таким ID нет. Сверь цифры в профиле игры'):then()})}
{const a0=FNX.askid,n0=FNX.nbid,l0=F3.lkpid,b0=FPR.bkn;
 FNX.askid=(f,g)=>nbId(g).num?idGate(f,g,()=>a0(f,g)):a0(f,g);FNX.nbid=(f,g)=>nbId(g).num?idGate(f,g,()=>n0(f,g)):n0(f,g);
 F3.lkpid=f=>idGate(f,'pubg',()=>l0(f));FPR.bkn=f=>idGate(f,'pubg',()=>b0(f))}
/* перед оплатой: проверяем всех получателей, потом продолжаем то же действие */
function idPay(go){const l=needs().filter(g=>!idGood(g,pidTo(g)));if(!l.length)return true;
 const w=l.filter(g=>!['none','off'].includes(idSt(g,pidTo(g))));if(!w.length){render();const e=$('.idc.no,.idc.of');e&&e.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'});return false}
 if(U.idp)return false;U.idp=1;const p=Promise.all(w.map(g=>idRun(g,pidTo(g))));render();p.then(()=>{U.idp=0;render();if(route()[0]==='checkout'&&!l.some(g=>!idGood(g,pidTo(g))))go();else{const e=$('.idc.no,.idc.of');e&&e.scrollIntoView({block:'center'})}});return false}

/* ---------- оплата не прошла ----------
   Причину присылает платёжная система. Счёт живёт PYM минут: потом цена могла измениться, и заказ собираем заново */
const PYM=30,payEnd=o=>o.tm.n+PYM*6e4;
const PYE={bank:['Оплата не прошла','Банк отклонил платёж. Деньги не списаны, заказ сохранён.'],net:['Ждём ответ банка','Если деньги списались, заказ сам перейдёт в выдачу. Платить второй раз не нужно.'],old:['Счёт устарел','Он действовал '+PYM+' минут. Собери заказ заново по текущей цене, это одно нажатие.']};
const payEr=o=>o.x||o.st?null:PYE[o.pe]||(o.tm&&payEnd(o)<Date.now()?PYE.old:null);
const payBtn=o=>{const e=payEr(o);return e===PYE.old?`<button class="b go w" data-a="again" data-v="${o.id}">Собрать заново</button>`:e===PYE.net?`<button class="b w" data-a="payre" data-v="${o.id}">Проверить оплату</button>`:`<button class="b go w" data-a="payre" data-v="${o.id}">Попробовать ещё раз</button><button class="b w" style="margin-top:8px" data-a="payw" data-v="${o.id}">Другой способ</button>`};

/* ---------- выдача заказа ---------- */
const ohm=t=>new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
const oKind=o=>{const l=o.items.map(i=>i.k&&itemOf(i.k)).filter(Boolean);return l.length&&l.every(i=>i.C.cond==='code')?'code':l.some(i=>i.C.cond==='hand')?'hand':'id'};
const oMin=o=>o.tm&&o.tm.p&&o.tm.d?Math.max(0,Math.round((o.tm.d-o.tm.p)/6e4)):null;
const inMin=m=>m<1?'меньше чем за минуту':m<60?'за '+pl(m,'минуту','минуты','минут'):'за '+pl(Math.round(m/60),'час','часа','часов');
/* обычное время выдачи: середина по настоящим заказам за 7 дней. Меньше 20 заказов: ничего не обещаем */
const DLN=20;
function dlvCalc(l,k){const a=l.filter(o=>(o.kind||oKind(o))===k&&o.tm&&o.tm.d>Date.now()-6048e5).map(oMin).filter(x=>x!=null).sort((x,y)=>x-y);return a.length<DLN?null:{m:a[a.length>>1],n:a.length}}
const dlvT=k=>{const c=(CFG.delivery||{})[k];return c?c.n>=DLN?c:null:S.djr?dlvCalc(S.djr,k):null};
const dlvS=k=>{const t=dlvT(k);return t?`Обычно приходит ${inMin(t.m)}`:''};
const dlvUI=k=>{const t=dlvT(k);return t?`<p class="dlvt">${ic('clock')}<span class="g"><b>${dlvS(k)}</b><small>Посчитано по ${t.n} ${ordW(t.n,'заказу','заказам','заказам')} за 7 дней</small></span></p>`:''};
const ordW=(n,a,b,c)=>pl(n,a,b,c).replace(/^\S+\s/,'');
/* код для товаров, которые приходят кодом */
const oCode=o=>{if(o.codes&&o.codes.length)return o.codes[0];let h=7;for(const c of o.id)h=h*31+c.charCodeAt(0)>>>0;const A_='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<12;i++){h=Math.imul(h^h>>>13,1540483477)>>>0;s+=A_[h%32]+(i%4===3&&i<11?'-':'')}return s};
/* ошибки активатора: что случилось и что делать */
const ACE={id:['Игрок с этим ID не найден','Исправь ID, и мы сразу отправим ещё раз. Деньги никуда не делись.'],busy:['Игра сейчас не отвечает','Повторим сами каждые пять минут. Делать ничего не нужно.'],hand:['Проверяет оператор','Ответим в чате заказа. Если отправить не получится, вернём деньги.']};
const actEr=o=>!o.x&&o.st>0&&o.st<3&&o.act&&ACE[o.act.er]||null;
function actUI(o){if(o.x||!o.st)return'';const k=oKind(o),a=o.act||{},er=actEr(o),id=o.to&&o.to.split(', ')[0],nk=id&&idNick('pubg',id),m=oMin(o);
 /* в одном заказе могут быть и UC на ID, и коды: тогда видно и то и другое */
 const hc=o.items.some(x=>{const q=x.k&&itemOf(x.k);return q&&q.C.cond==='code'}),kc=!(hc&&o.st>2)?'':`<section class="card pane acu"><h2>${o.codes&&o.codes.length>1?'Твои коды':'Твой код'}</h2>${(o.codes&&o.codes.length?o.codes:[oCode(o)]).map(c=>`<div class="kod"><b class="num">${esc(c)}</b><button class="ib box" data-a="copy" data-v="${esc(c)}" aria-label="Скопировать код">${ic('copy')}</button></div>`).join('')}${o.cu?`<p class="idc ok">${ic('ok')}<span class="g"><b>Код активирован</b><small>UC зачислены на ID ${esc(maskId(o.cu))}</small></span></p>`:`<button class="b go w" data-a="kod" data-v="${o.id}">Активировать на мой ID</button><p class="note">Или введи код на официальном сайте Midasbuy. Никому не показывай его до активации.</p>`}</section>`;
 if(k==='code'&&kc)return kc;
 const s=[[k==='hand'?'Заказ у оператора':k==='code'?'Готовим код':a.er==='id'?'Оплата получена':nk?'Получатель: '+esc(nk):'ID проверен',o.tm&&o.tm.p?hm(o.tm.p):''],[er?er[0]:k==='hand'?'Передаём в игре':k==='code'?'Код почти готов':'Отправляем на ID'+(id?' '+maskId(id):''),er?er[1]:a.n>1?'Попытка '+a.n:''],[k==='code'?'Код в заказе':'Зачислено',o.st>2&&o.tm&&o.tm.d?hm(o.tm.d)+(m!=null?', '+inMin(m):''):'']],c=o.st>2?3:o.st>1||er?1:0;
 return kc+`<section class="card pane acu"><h2>Выдача</h2><ol class="acl">${s.map(([n,t],i)=>`<li class="${i<c?'d':i===c?er?'e':'c':''}"><i>${i<c?ic('ok'):er&&i===c?ic('info'):i===c?'<i class="spn"></i>':''}</i><span class="g"><b>${n}</b>${t?`<small>${t}</small>`:''}</span></li>`).join('')}</ol>
 ${er&&a.er==='id'?`<form data-f="acid" data-v="${o.id}" class="acf"><input class="inp num" name="i" required inputmode="numeric" pattern="[0-9]{5,12}" title="От 5 до 12 цифр" value="${esc(id||'')}" aria-label="Игровой ID"><button class="b go">Отправить ещё раз</button></form>`:er&&a.er==='busy'?`<button class="b w" data-a="acre" data-v="${o.id}">Повторить сейчас</button>`:er?`<a class="b w" href="#/help/new/${o.id}">Написать по заказу</a>`:o.st<3?dlvUI(k):''}</section>`}

/* ---------- лимиты: сколько можно взять на один ID ----------
   Сами лимиты в js/data.js, список LIMS */
const limK=k=>k.split('@')[0], limU=k=>{const i=itemOf(k),m=i&&i.sub.match(/^×([\d\s\u00a0]+)/);return m?+m[1].replace(/\D/g,''):1};
const limL=(p,id)=>{const L=LIMS[p],f=Date.now()-L.d*864e5;return S.orders.filter(o=>!o.x&&o.st>0&&o.tm&&o.tm.p>f&&(!id||(o.to||'').split(', ').includes(id))).map(o=>({t:o.tm.p,n:o.items.filter(i=>i.k&&limK(i.k)===p).reduce((s,i)=>s+limU(i.k)*i.q,0)})).filter(x=>x.n).sort((a,b)=>a.t-b.t)};
const limSt=(p,id)=>{const L=LIMS[p],l=limL(p,id),u=l.reduce((s,x)=>s+x.n,0);return{L,u,left:Math.max(0,L.n-u),at:l[0]?l[0].t+L.d*864e5:0}};
const limDay=t=>{const d=new Date(t);return d.getDate()+' '+MG[d.getMonth()]};
const limIn=p=>Object.keys(S.cart).filter(k=>limK(k)===p).reduce((s,k)=>s+limU(k)*S.cart[k],0);
/* в корзине: лишнее не даём оплатить и объясняем, сколько ещё можно */
const limBad=()=>Object.keys(LIMS).filter(p=>limIn(p)>limSt(p,pidTo('pubg')).left);
function limCart(){return Object.keys(LIMS).filter(limIn).map(p=>{const s=limSt(p,pidTo('pubg')),q=limIn(p),bad=q>s.left;if(!bad&&!s.u)return'';return`<div class="idc ${bad?'no':'of'}"${bad?' role="alert"':''}>${ic(bad?'info':'clock')}<span class="g"><b>${s.left?`${bad?'Можно ещё':'Останется'} ${pl(bad?s.left:s.left-q,...s.L.w)}`:'Лимит на неделю исчерпан'}</b><small>${s.L.t}: до ${nf(s.L.n)} на один ID за ${s.L.d} дней${s.at?`. Обновится ${limDay(s.at)}`:''}</small></span>${s.at&&bad?limBtn(p):''}</div>`}).join('')}
const limOn=p=>(S.lrm||{})[p]>Date.now()-6048e5;
const limBtn=p=>`<button type="button" class="b s ${limOn(p)?'on':''}" data-a="lrem" data-v="${p}" aria-pressed="${!!limOn(p)}">${ic(limOn(p)?'ok':'bell')}${limOn(p)?'Напомним':'Напомнить'}</button>`;
/* в готовом заказе: одно сообщение, когда набор снова можно взять */
function limOrd(o){if(o.x||o.st<3)return'';const p=o.items.map(i=>i.k&&limK(i.k)).find(k=>LIMS[k]);if(!p)return'';const s=limSt(p,(o.to||'').split(', ')[0]);if(!s.at)return'';
 return`<section class="card pane lmo"><div class="g"><h2>${s.left?'Осталось '+pl(s.left,...s.L.w):'Лимит на неделю исчерпан'}</h2><p class="note">${s.L.t}: до ${nf(s.L.n)} на один ID за ${s.L.d} дней. Обновится ${limDay(s.at)}, напишем один раз.</p></div>${limBtn(p)}</section>`}
/* пора: превращаем в одно уведомление */
const limDue=()=>Object.entries(S.lrm||{}).filter(([p,t])=>LIMS[p]&&t<=Date.now()&&t>Date.now()-6048e5);

const AID={
 payre(v){const o=S.orders.find(o=>o.id===v);o.pe='';A.onext(v);toast('Оплата прошла (пример)')},
 payw(v){open_('Способ оплаты',`<ul class="list pyw">${[['sbp','СБП','Без комиссии'],['card','Карта','Мир, Visa, Mastercard'],['wal','Кошелёк RYVE ARENA','']].map(([k,n,d])=>`<li><span class="g">${n}${d?`<small>${d}</small>`:''}</span><button class="b s ${S.pay===k?'':'go'}" data-a="paym" data-v="${v}|${k}">${S.pay===k?'Повторить':'Выбрать'}</button></li>`).join('')}</ul>`)},
 paym(v){const[o,k]=v.split('|');S.pay=k;closeSheet();AID.payre(o)},
 idre(v){const[g,id]=v.split('|');if(U.idr)delete U.idr[idK(g,id)];const p=idRun(g,id);render();p.then(render)},
 idok(v){const[g,id]=v.split('|'),k=idK(g,id);U.ids=U.ids||{};U.ids[k]=U.ids[k]?0:1;render()},
 acre(v){const o=S.orders.find(o=>o.id===v);o.act={n:((o.act||{}).n||1)+1};o.st=2;render();toast('Отправляем ещё раз')},
 kod(v){const o=v&&S.orders.find(o=>o.id===v);open_('Активировать код',`<form data-f="kod" data-v="${v||''}" novalidate>${o?`<div class="kod"><b class="num">${oCode(o)}</b></div>`:'<label class="f">Код<input class="inp num" name="c" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="XXXX-XXXX-XXXX"></label>'}<label class="f">${SHOP.pubg.idl}<input class="inp num" name="i" inputmode="numeric" maxlength="12" value="${esc(S.pid.pubg||'')}" placeholder="5123456789"></label><p class="note">Зачислим на этот ID. После активации код не вернуть и не перенести.</p><button class="b go w">Активировать</button></form>`)},
 lrem(p){need(()=>{S.lrm=S.lrm||{};if(limOn(p)){delete S.lrm[p];render();return toast('Напоминание убрано')}const o=S.orders.find(o=>o.items.some(i=>i.k&&limK(i.k)===p)&&o.st>0&&!o.x),s=limSt(p,o&&(o.to||'').split(', ')[0]);S.lrm[p]=s.at||Date.now()+6048e5;S.sub.lim=1;render();
  if(S.ln.tg&&S.nt.tg)toast('Напишем в Telegram '+limDay(S.lrm[p]));else open_('Напомним '+limDay(S.lrm[p]),`<p class="note" style="margin-bottom:16px">Уведомление появится на сайте. Чтобы не пропустить, получи его ещё и в Telegram: одно сообщение, без рассылок.</p><button class="b go w" data-a="ntch" data-v="tg">Подключить Telegram</button><button class="b w" style="margin-top:8px" data-a="close">Хватит уведомления на сайте</button>`)})}
};
const FID={
 acid(f,v){idGate(f,'pubg',()=>{const o=S.orders.find(o=>o.id===v),id=f.i.value.trim();o.to=id;o.act={n:((o.act||{}).n||1)+1};o.st=2;render();toast('ID исправлен, отправляем ещё раз')})},
 kod(f,v){const o=S.orders.find(o=>o.id===v),c=o?oCode(o):f.c.value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(.{4})(?=.)/g,'$1-'),id=f.i.value.trim();
  if(!o&&!/^[A-Z0-9-]{12,20}$/.test(c))return liErr(f.c,'Код состоит из букв и цифр, проверь его целиком');if(!idFmt('pubg',id))return liErr(f.i,'ID: от 5 до 12 цифр');
  idGate(f,'pubg',async()=>{const b=f.querySelector('.go');b.disabled=true;b.classList.add('bsy');let r;if(CFG.api)try{r=await ids2('/codes/activate',{code:c,id})}catch(e){r={er:'net'}}else{await new Promise(r=>setTimeout(r,900));r=idDemo()?{ok:1}:{er:'net'}}
   b.disabled=false;b.classList.remove('bsy');if(!f.isConnected)return;if(r.er)return liErr(f.i,{used:'Этот код уже активирован',bad:'Такого кода нет',region:'Код для другого региона'}[r.er]||'Сервис активации сейчас не отвечает. Код цел, попробуй позже');
   if(o)o.cu=id;S.pid.pubg=S.pid.pubg||id;closeSheet();render();toast(idDemo()?'Код активирован (пример)':'Код активирован, UC зачислены')})}
};
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.pid||!['checkout','profile'].includes(route()[0]))return;clearTimeout(U.idt);U.idq='';U.idt=setTimeout(()=>['checkout','profile'].includes(route()[0])&&render(),500)});

{const i=SCN.length,b={r:'solo',cups:true,rec:true},ord=(x,k)=>{const it=itemOf(k),n=Date.now();S.pid.pubg='5123456789';S.idn={'pubg:5123456789':'Ravenoff_89'};S.orders=[Object.assign({id:'R-1042',sum:it.p,bon:0,st:1,to:it.C.cond==='code'?'':'5123456789',tm:{n:n-36e4,p:n-3e5},items:[{k,name:it.name,sub:it.sub,q:1,p:it.p,img:it.img}]},x)]};
 const jr=()=>{S.djr=Array.from({length:212},(_,k)=>{const d=Date.now()-k*27e5;return{kind:k%6?'id':'code',items:[],tm:{p:d-(k%6?[2,3,3,4,4,4,5,6,9][k%9]:1)*6e4,d}}})};
 SCN.push(
 {n:'Проверка ID в корзине',r:'solo',cups:true,rec:true,go:'#/checkout',set(){S.pid={pubg:'5123456789'};S.cart={'pubg/uc-id/i660':1}}},
 {n:'ID не найден',...b,go:'#/checkout',set(){S.pid={pubg:'5123456000'};S.cart={'pubg/uc-id/i660':1}}},
 {n:'Проверка ID недоступна',...b,go:'#/checkout',set(){S.pid={pubg:'5123456999'};S.cart={'pubg/uc-id/i660':1}}},
 {n:'Оплата не прошла',...b,go:'#/order/R-1042',set(){ord({st:0,pe:'bank',tm:{n:Date.now()-12e4}},'pubg/uc-id/i660')}},
 {n:'Счёт устарел',...b,go:'#/order/R-1042',set(){ord({st:0,tm:{n:Date.now()-36e5}},'pubg/uc-id/i660')}},
 {n:'Заказ выдаётся, время по заказам',...b,go:'#/order/R-1042',set(){ord({st:2},'pubg/uc-id/i660');jr()}},
 {n:'Выдача не прошла: ID',...b,go:'#/order/R-1042',set(){ord({st:2,act:{er:'id'}},'pubg/uc-id/i660')}},
 {n:'Выдача: игра не отвечает',...b,go:'#/order/R-1042',set(){ord({st:2,act:{er:'busy'}},'pubg/uc-id/i660')}},
 {n:'Код пришёл, активация по ID',...b,go:'#/order/R-1042',set(){ord({st:3},'pubg/uc-code/c660');S.orders[0].tm.d=Date.now()-24e4}},
 {n:'Лимит набора и напоминание',...b,go:'#/order/R-1042',set(){ord({st:3},'pubg/sets/ice@2');S.orders[0].tm.d=Date.now()-6e4}});
 SG.push(['Игровой ID и выдача',Array.from({length:SCN.length-i},(_,k)=>i+k+1)])}
