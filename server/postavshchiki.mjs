/* Всё, что зависит от выбранных сервисов: оплата, проверка ID и выдача.
   Сменить сервис значит поменять функции здесь. Остальной сервер об этом не знает. */
const E=process.env, wait=ms=>new Promise(r=>setTimeout(r,ms));
const call=async(url,o={},ms=15e3)=>{const r=await fetch(url,{...o,signal:AbortSignal.timeout(ms)}),t=await r.text();let j=null;try{j=JSON.parse(t)}catch{}
 if(!r.ok){const e=new Error('HTTP '+r.status);e.status=r.status;throw e}return j};

/* ---------- оплата ----------
   create({id,sum,ret,mail,key}) → {pid,url}     sum в копейках
   check(pid) → {st:'wait'|'ok'|'no', sum, order}
   fromHook(body) → номер платежа. Самому уведомлению не верим, состояние всегда спрашиваем через check */
const testPays=new Map();
const payTest={
 name:'test',
 async create({id,sum}){const pid='test-'+crypto.randomUUID();testPays.set(pid,{st:'wait',sum,order:id});return{pid,url:(E.PUBLIC_URL||'http://localhost:'+(E.PORT||8790))+'/test-pay/'+pid}},
 async check(pid){return testPays.get(pid)||{st:'wait'}},
 fromHook:b=>b&&typeof b.pid==='string'?b.pid:'',
 set(pid,ok){const p=testPays.get(pid);if(p&&p.st==='wait')p.st=ok?'ok':'no';return p}};
/* ЮKassa: документация https://yookassa.ru/developers/api . Нужны YK_SHOP и YK_KEY.
   Если к магазину подключена онлайн-касса, нужен чек: для него сайт передаёт почту покупателя, ставка НДС в YK_VAT */
const ykH=()=>({Authorization:'Basic '+Buffer.from(E.YK_SHOP+':'+E.YK_KEY).toString('base64'),'Content-Type':'application/json'});
const rubs=k=>(k/100).toFixed(2);
const payYk={
 name:'yookassa',
 async create({id,sum,ret,mail,key}){
  const b={amount:{value:rubs(sum),currency:'RUB'},capture:true,confirmation:{type:'redirect',return_url:ret},description:'Заказ '+id,metadata:{order:id}};
  if(E.YK_VAT)b.receipt={customer:{email:mail},items:[{description:'Заказ '+id,quantity:'1.00',amount:b.amount,vat_code:+E.YK_VAT,payment_mode:'full_payment',payment_subject:'service'}]};
  const r=await call('https://api.yookassa.ru/v3/payments',{method:'POST',headers:{...ykH(),'Idempotence-Key':key},body:JSON.stringify(b)});
  return{pid:r.id,url:r.confirmation.confirmation_url}},
 async check(pid){const r=await call('https://api.yookassa.ru/v3/payments/'+encodeURIComponent(pid),{headers:ykH()});
  return{st:r.status==='succeeded'?'ok':r.status==='canceled'?'no':'wait',sum:r.amount.currency==='RUB'?Math.round(+r.amount.value*100):-1,order:r.metadata&&r.metadata.order}},
 fromHook:b=>b&&b.object&&typeof b.object.id==='string'?b.object.id:''};
export const pay=E.PAY==='yookassa'?payYk:payTest;

/* ---------- проверка ID и выдача ----------
   nick({game,id,zone}) → ник, null если игрока нет. Ошибка значит, что сервис не ответил
   send({ref,k,id,zone,q}) → {st:'ok'|'wait'|'er', er:'id'|'busy'|'hand', code}. Для кодов code это список, ровно q штук
   ref у товара один и тот же при каждом повторе: по нему поставщик обязан не выдать дважды
   activate({code,id}) → {ok:1} или {er:'used'|'bad'|'region'} */
const NICK=['Ravenoff','Mirexx','Tundra','Kolibri','Shade','Oktava','Bastion','Lynx'];
const sent=new Map();
const supTest={
 name:'test',
 async nick({id}){await wait(200);if(/999$/.test(id))throw new Error('off');return/000$/.test(id)?null:NICK[[...id].reduce((s,x)=>s*7+ +x,3)%NICK.length]+'_'+id.slice(-2)},
 async send({ref,k,id,q}){await wait(150);if(sent.has(ref))return sent.get(ref);if(/888$/.test(id||''))return{st:'er',er:'busy'};if(/000$/.test(id||''))return{st:'er',er:'id'};
  const r={st:'ok',...(k.includes('/uc-code/')?{code:Array.from({length:q},()=>'TEST-'+crypto.randomUUID().slice(9,18).toUpperCase())}:{})};sent.set(ref,r);return r},
 async activate({code}){await wait(200);return/USED/.test(code)?{er:'used'}:/^TEST/.test(code)?{ok:1}:{er:'bad'}}};
/* Свой переходник к поставщику: SUP_URL принимает POST /nick, /send и /activate в том же виде, что описан выше */
const sup=p=>b=>call(E.SUP_URL+p,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+E.SUP_KEY},body:JSON.stringify(b)},25e3);
const supHttp={name:'http',nick:async b=>{const r=await sup('/nick')(b);if(!r||!('nick'in r))throw new Error('off');return r.nick?String(r.nick).slice(0,32):null},send:sup('/send'),activate:sup('/activate')};
export const post=E.SUP==='http'?supHttp:supTest;
