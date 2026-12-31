/* Связь магазина со своим сервером (папка server). Включается сама, когда в config.js заполнен адрес api.
   Без него магазин работает как пример. Заказ опознаётся по ключу, который знает только этот браузер. */
'use strict';
const srvOn=()=>!!CFG.api;
const SVM={item:'Этого товара сейчас нет. Собери корзину заново',id:'Проверь игровой ID',zone:'Проверь Zone ID',promo:'Такого промокода нет',limit:'Лимит на этот ID исчерпан',battle:'Проверь время конца битвы',old:'Счёт устарел, собери заказ заново',state:'Заказ уже изменился, обновили его',slow:'Слишком часто. Подожди минуту',noid:'Игрока с таким ID нет. Сверь цифры в профиле игры',mail:'Проверь почту'};
const svCall=async(p,o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),2e4);try{const r=await fetch(CFG.api+p,{method:o.b?'POST':'GET',headers:{...(o.b?{'Content-Type':'application/json'}:{}),...(o.key?{Authorization:'Bearer '+o.key}:{})},body:o.b?JSON.stringify(o.b):undefined,signal:c.signal}),j=await r.json().catch(()=>({}));if(!r.ok)throw j.er||'server';return j}catch(e){throw typeof e==='string'?e:'net'}finally{clearTimeout(t)}};
const svSay=e=>toast(SVM[e]||'Сервер не отвечает. Заказ и деньги в сохранности, попробуй ещё раз');
/* ключи заказов лежат отдельно от остальных данных сайта: вторая открытая вкладка их не затрёт */
const SVK='ryve-orders',svKeys=()=>{try{return JSON.parse(localStorage.getItem(SVK)||'{}')||{}}catch(e){return{}}},svKeep=(id,k)=>{try{const o=svKeys();if(o[id]!==k){o[id]=k;localStorage.setItem(SVK,JSON.stringify(o))}}catch(e){}};
async function svBack(){const l=Object.entries(svKeys()).filter(([id])=>!S.orders.some(o=>o.id===id));if(!l.length)return;const r=await Promise.allSettled(l.slice(-30).map(([id,k])=>svCall('/orders/'+id,{key:k}).then(r=>svPut(r,k))));if(r.some(x=>x.status==='fulfilled')){S.orders.sort((a,b)=>((b.tm||{}).n||0)-((a.tm||{}).n||0));render()}}
/* ответ сервера кладём в тот же вид заказа, с которым работает весь сайт */
function svPut(r,key){let o=S.orders.find(o=>o.id===r.id);if(!o){o={id:r.id,bon:0};S.orders.unshift(o)}
 Object.assign(o,{sum:r.sum,st:r.st,x:r.x,pe:r.pe==='old'?'old':r.pe,tm:r.tm,act:r.act,to:r.to,codes:r.codes,tg:r.tg?1:0,pr:r.off?[r.promo,r.off]:0,items:r.items.map(({k,name,sub,q,p,img})=>({k,name,sub,q,p,img})),srv:key||o.srv});if(o.srv)svKeep(o.id,o.srv);return o}
const svReq=()=>crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
/* новый заказ. Номер нажатия хранится, пока сервер не ответит: повтор после обрыва не создаст второй заказ */
async function svNew(l,to,promo,then){if(U.svb)return;U.svb=1;const b={items:l.map(i=>({k:i.k,q:i.q})),to,promo:promo||undefined};if(l.some(i=>/\/k\d+$/.test(i.k))){const t=bat();b.end=t.e;b.min=BLS[t.i][0]/60}
 const s=JSON.stringify(b);if(!S.svq||S.svq.s!==s)S.svq={s,id:svReq()};render();
 try{const r=await svCall('/orders',{b:{...b,req:S.svq.id}});delete S.svq;const o=svPut(r,r.key);then&&then();U.svb=0;location.hash='#/order/'+o.id;await svPay(o)}
 catch(e){U.svb=0;if(e!=='net'&&e!=='server')delete S.svq;render();svSay(e)}}
async function svPay(o){if(U.svp)return;U.svp=1;try{const r=await svCall(`/orders/${o.id}/pay`,{b:{},key:o.srv});if(r.url){save();location.href=r.url;return}await svGet(o)}catch(e){if(e==='old'){o.pe='old'}svSay(e);render()}finally{U.svp=0}}
async function svGet(o){const was=[o.st,o.x,o.pe,(o.act||{}).er,(o.act||{}).n].join();svPut(await svCall('/orders/'+o.id,{key:o.srv}));if([o.st,o.x,o.pe,(o.act||{}).er,(o.act||{}).n].join()!==was)render()}
async function svDo(o,p,b,ok){try{svPut(await svCall(`/orders/${o.id}/${p}`,{b,key:o.srv}));render();ok&&toast(ok)}catch(e){svSay(e);if(e==='state')svGet(o).catch(()=>0)}}
const svO=v=>{const o=S.orders.find(o=>o.id===v);return o&&o.srv&&srvOn()?o:null};
/* бот пришлёт оплату, выдачу и отмену. Ссылка личная, поэтому берём её у сервера в момент нажатия */
const svTg=o=>o.srv&&o.tg&&srvOn()&&!o.x&&o.st<3?`<button class="lnk" data-a="otg" data-v="${o.id}">${ic('bell')}Сообщать в Telegram</button>`:'';
A.otg=async v=>{const o=svO(v);if(!o)return;try{const r=await svCall(`/orders/${o.id}/tg`,{b:{},key:o.srv});if(!/^https:\/\/t\.me\//.test(r.url))throw'server';location.href=r.url}catch(e){toast('Telegram сейчас не отвечает. Попробуй позже')}};
/* открытый заказ обновляется сам, пока не выдан */
let svT=0;async function svLoop(){clearTimeout(svT);if(!srvOn())return;const[a,b]=route();if(a==='order'||a==='profile')await svBack();const o=a==='order'&&svO(b);if(!o)return;if(!document.hidden&&!o.x&&o.st<3&&o.pe!=='old')await svGet(o).catch(()=>0);svT=setTimeout(svLoop,o.tm&&o.tm.due>Date.now()+6e4?3e4:4e3)}
addEventListener('hashchange',()=>setTimeout(svLoop,0));document.addEventListener('visibilitychange',()=>document.hidden||svLoop());setTimeout(svLoop,600);
/* те же кнопки, что и в примере, только решает сервер */
{const wrap=(T,k,f)=>{const old=T[k];T[k]=function(...a){const o=svO(T===A?a[0].split('|')[0]:a[1]);return o?f(o,...a):old.apply(this,a)}};
 wrap(A,'onext',o=>o.st?svGet(o).catch(svSay):svPay(o));wrap(A,'payre',o=>o.pe==='net'?svGet(o).catch(svSay):svPay(o));wrap(A,'paym',(o,v)=>{S.pay=v.split('|')[1];closeSheet();svPay(o)});
 wrap(A,'acre',o=>svDo(o,'retry',{},'Отправляем ещё раз'));
 wrap(F,'acid',(o,f)=>svDo(o,'retry',{id:f.i.value.trim()},'ID исправлен, отправляем ещё раз'));
 wrap(F,'ocancel',(o,f)=>{const why=f.r.value;closeSheet();svDo(o,'cancel',{why},'Заказ отменён')})}
