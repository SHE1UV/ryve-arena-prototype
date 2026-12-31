/* Проверка сервера: node server/test.mjs. Поднимает его на временной базе с пробной оплатой и поставщиком */
import {spawn} from 'node:child_process';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
const SRV=fileURLToPath(new URL('index.mjs',import.meta.url)),dir=fs.mkdtempSync(path.join(os.tmpdir(),'ryve-')),PORT=18790,B='http://127.0.0.1:'+PORT,KEY='proverka-proverka-proverka',w=m=>new Promise(r=>setTimeout(r,m));let ok=0,bad=0,p;
const t=(n,v)=>{v?ok++:bad++;if(!v)console.log('НЕТ',n)};
/* вместо бота: запоминает, что ему прислали */
const AL=[],BL=[],BS='telegram-telegram-1';let BOK=true;const bot=http.createServer(async(q,s)=>{let b='';for await(const c of q)b+=c;if(BOK)(q.url==='/site/alert'?AL:BL).push({...JSON.parse(b),h:q.headers['x-ryve-secret']});s.writeHead(BOK?200:503);s.end('{}')});await new Promise(r=>bot.listen(0,'127.0.0.1',r));
const env={...process.env,BOT_URL:'http://127.0.0.1:'+bot.address().port,BOT_NAME:'ryve_test_bot',BOT_SECRET:BS,PORT,HOST:'127.0.0.1',DB:dir+'/t.db',ADMIN_KEY:KEY,SITE:'http://localhost:8080',TICK:'60',LATE:'400',PAY:'test',SUP:'test',PUBLIC_URL:B,PROXY:'1',LIVE:''};
const run=(x={})=>spawn(process.execPath,['--no-warnings',SRV],{env:{...env,...x},stdio:['ignore','ignore',x.LIVE?'ignore':'inherit']});
const up=async()=>{p=run();for(let i=0;i<60;i++){await w(50);try{await fetch(B+'/health');return}catch{}}throw new Error('не запустился')};
const down=()=>new Promise(r=>{p.on('exit',r);p.kill('SIGKILL')});
let ip=0,n=0;
const q=async(u,b,k)=>{const r=await fetch(B+u,{method:b?'POST':'GET',redirect:'manual',headers:{...(b?{'Content-Type':'application/json'}:{}),...(k?{Authorization:'Bearer '+k}:{}),'X-Forwarded-For':'10.0.0.'+(ip++%250)},body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch{}return{c:r.status,...j}};
const mk=(items,to={pubg:'5123456789'},x={})=>q('/orders',{req:'proverka-zakaz-'+String(++n).padStart(4,'0'),items,to,...x});
const uc='pubg/uc-id/i660',num=u=>u.split('/').pop(),tap=(pid,how)=>fetch(`${B}/test-pay/${pid}/${how}`,{method:'POST',redirect:'manual'});
const payIt=async(o,how='ok')=>{const pid=num((await q(`/orders/${o.id}/pay`,{},o.key)).url);await tap(pid,how);return pid};
const get=o=>q('/orders/'+o.id,0,o.key),till=async(o,f)=>{let r;for(let i=0;i<80;i++){r=await get(o);if(f(r))return r;await w(50)}return r};
const msk=ms=>new Date(Date.now()+108e5+ms).toISOString().slice(11,16);
try{
 await up();
 let r=await q('/ids/check',{game:'pubg',id:'5123456789'});
 t('ник',r.nick);
 t('нет игрока',(await q('/ids/check',{game:'pubg',id:'5123456000'})).nick===null);
 t('сервис молчит',(await q('/ids/check',{game:'pubg',id:'5123456999'})).c===503);
 t('кривой ID',(await q('/ids/check',{game:'pubg',id:'12ab'})).c===400);

 let o=await mk([{k:uc,q:2}]);
 t('сумма с сервера',o.sum===1572&&o.st===0&&o.key);
 t('цена из браузера не действует',(await mk([{k:uc,q:1,p:1}])).sum===786);
 t('чужой заказ закрыт',(await q('/orders/'+o.id,0,'x')).c===404&&(await q('/orders/'+o.id)).c===404);
 for(const[nm,i]of[['ноль',{k:uc,q:0}],['минус',{k:uc,q:-3}],['дробь',{k:uc,q:1.5}],['нет товара',{k:'pubg/uc-id/zzz',q:1}],['странный товар',{k:'constructor/x/y',q:1}],['выключенная игра',{k:'ml/dia/d1',q:1}]])t(nm,(await mk([i])).c===400);
 t('без ID нельзя',(await mk([{k:uc,q:1}],{})).er==='id');
 t('коду ID не нужен',(await mk([{k:'pubg/uc-code/c660',q:1}],{})).sum===799);
 r=await mk([{k:uc,q:1}],undefined,{promo:'genesis'});
 t('промокод',r.sum===746.7&&r.off===39.3);
 t('нет промокода',(await mk([{k:uc,q:1}],undefined,{promo:'NET'})).er==='promo');
 const same={req:'odno-i-to-zhe-nazhatie',items:[{k:uc,q:1}],to:{pubg:'5123456789'}},[a,b]=await Promise.all([q('/orders',same),q('/orders',same)]);
 t('двойное нажатие, один заказ',a.id&&a.id===b.id);

 /* оплата */
 const pid=await payIt(o);await Promise.all([1,2,3].map(()=>q('/pay/hook',{pid})));
 r=await till(o,x=>x.st===3);
 t('выдан',r.st===3&&r.tm.p&&r.tm.d&&r.act.n===1);
 t('второй раз не оплатить',(await q(`/orders/${o.id}/pay`,{},o.key)).c===409);
 t('оплаченный не отменить',(await q(`/orders/${o.id}/cancel`,{why:'x'},o.key)).c===409);
 o=await mk([{k:uc,q:1}]);
 const u1=await q(`/orders/${o.id}/pay`,{},o.key),u2=await q(`/orders/${o.id}/pay`,{},o.key);
 t('второй счёт не создаётся',u1.url&&u1.url===u2.url);
 await q('/pay/hook',{pid:num(u1.url)});
 t('уведомлению без денег не верим',(await get(o)).st===0);
 await tap(num(u1.url),'no');r=await get(o);
 t('банк отказал',r.pe==='bank'&&r.st===0);
 await payIt(o);r=await till(o,x=>x.st===3);
 t('оплата со второго раза',r.st===3&&!r.pe);
 o=await mk([{k:uc,q:1}]);const lp=num((await q(`/orders/${o.id}/pay`,{},o.key)).url);
 await q(`/orders/${o.id}/cancel`,{why:'Передумал'},o.key);await tap(lp,'ok');await w(250);r=await get(o);
 t('деньги за отменённый у оператора',r.st===1&&r.act.er==='hand');

 /* выдача */
 o=await mk([{k:uc,q:1}],{pubg:'5123456000'});await payIt(o);r=await till(o,x=>x.act.er);
 t('ID не найден',r.act.er==='id'&&r.st===2);
 t('исправить на неверный нельзя',(await q(`/orders/${o.id}/retry`,{id:'7123456000'},o.key)).er==='noid');
 await q(`/orders/${o.id}/retry`,{id:'5123456781'},o.key);r=await till(o,x=>x.st===3);
 t('исправленный ID',r.st===3&&r.to==='5123456781');
 o=await mk([{k:uc,q:1}],{pubg:'5123456888'});await payIt(o);r=await till(o,x=>x.act.er);
 await w(900);t('поставщик молчит: сигнал',AL.filter(x=>x.text.includes(o.id)&&/не отвечает/.test(x.text)).length===1);
 t('игра не отвечает',r.act.er==='busy'&&r.st===2);
 o=await mk([{k:'pubg/uc-code/c660',q:3}],{});await payIt(o);r=await till(o,x=>x.st===3);
 t('кодов столько, сколько куплено',new Set(r.codes).size===3);
 t('активация',(await q('/codes/activate',{code:r.codes[0],id:'5123456789'})).ok===1);
 t('код использован',(await q('/codes/activate',{code:'USED-0000-0000',id:'5123456789'})).er==='used');
 o=await mk([{k:'pubg/metro/sw',q:1}]);await payIt(o);r=await till(o,x=>x.act.er);
 t('ручная выдача',r.act.er==='hand');await w(500);{const l=AL.filter(x=>x.text.includes(o.id));t('сигнал сотрудникам один раз',l.length===1&&l[0].h===BS&&/вручную/.test(l[0].text));t('в сигнале нет ID игрока и ключа',!/\d{9,}/.test(l[0].text)&&!l[0].text.includes(o.key))}
 t('оператору нужен ключ',(await q('/admin/orders',0,'net')).c===404);
 const j=(await q('/admin/orders',0,KEY)).wait.find(x=>x.oid===o.id);t('список оператора',!!j);
 await q('/admin/jobs/'+j.ref,{do:'done'},KEY);t('оператор закрыл',(await get(o)).st===3);

 /* лимит */
 const ice=(v,id)=>mk([{k:'pubg/sets/ice@'+v,q:1}],{pubg:id});
 o=await ice(2,'5123450001');await payIt(o);await till(o,x=>x.st===3);r=await ice(0,'5123450001');
 t('лимит на ID',r.er==='limit'&&r.left===0&&r.at>Date.now());
 t('другому ID можно',(await ice(0,'5123450002')).sum===137);
 t('сразу сверх лимита',(await mk([{k:'pubg/sets/ice@2',q:1},{k:'pubg/sets/ice@0',q:1}],{pubg:'5123450003'})).er==='limit');
 const L=[await ice(2,'5123450004'),await ice(2,'5123450004')],LP=await Promise.all(L.map(x=>q(`/orders/${x.id}/pay`,{},x.key)));
 t('два заказа, оплатить можно один',LP.filter(x=>x.url).length===1&&LP.some(x=>x.er==='limit'));

 /* к концу битвы */
 t('без времени битвы нельзя',(await mk([{k:'pubg/pp/k100',q:1}])).er==='battle');
 const end=msk(2*36e5);o=await mk([{k:'pubg/pp/k100',q:1}],undefined,{end,min:1});
 t('время прихода',new Date(o.tm.due+108e5+6e4).toISOString().slice(11,16)===end);
 await payIt(o);await w(300);t('раньше срока не уходит',(await get(o)).st===1);
 t('прошедшее время на завтра',(await mk([{k:'pubg/pp/k100',q:1}],undefined,{end:msk(-6e4),min:5})).tm.due>Date.now()+20*36e5);

 /* сообщения в Telegram: бот на время проверки не отвечает, потом оживает */
 const bget=e=>BL.filter(x=>x.event===e),bt=async f=>{for(let i=0;i<80&&!f();i++)await w(50);return f()};
 o=await mk([{k:uc,q:1}]);t('бот включён',o.tg===true);r=await q(`/orders/${o.id}/tg`,{},o.key);const tok=(/^https:\/\/t\.me\/ryve_test_bot\?start=ord_([\w-]{32})$/.exec(r.url)||[])[1];
 t('ссылка на бота',tok&&!o.key.includes(tok)&&BL.at(-1).tok===tok&&BL.at(-1).event==='new'&&BL.at(-1).h===BS);
 t('чужой ссылку не получит',(await q(`/orders/${o.id}/tg`,{},'x')).c===404);
 BL.length=0;BOK=false;await payIt(o);await till(o,x=>x.st===3);await w(200);BOK=true;t('бот молчал, итог дошёл',!!await bt(()=>bget('done').length));await w(300);t('без повторов',BL.filter(x=>x.id===o.id&&x.event==='done').length===1);
 t('лишнего боту не отдаём',BL.every(x=>Object.keys(x).sort().join()==='event,h,id,tok'));
 o=await mk([{k:'pubg/uc-code/c660',q:1}],{});await q(`/orders/${o.id}/tg`,{},o.key);await payIt(o);t('код: бот зовёт на сайт',!!await bt(()=>BL.some(x=>x.id===o.id&&x.event==='code')));
 o=await mk([{k:uc,q:1}],{pubg:'5123456888'});await q(`/orders/${o.id}/tg`,{},o.key);await q(`/orders/${o.id}/cancel`,{why:'x'},o.key);t('отмена',!!await bt(()=>BL.some(x=>x.id===o.id&&x.event==='cancel')));
 o=await mk([{k:'pubg/pp/k100',q:1}],undefined,{end:msk(2*36e5),min:1});await q(`/orders/${o.id}/tg`,{},o.key);t('неоплаченный не вернуть',(await q('/admin/orders/'+o.id,{do:'back'},KEY)).c===409);await payIt(o);
 t('вернули деньги',(await q('/admin/orders/'+o.id,{do:'back'},KEY)).ok===1&&(await get(o)).x==='Деньги возвращены'&&!!await bt(()=>BL.some(x=>x.id===o.id&&x.event==='back')));
 t('после возврата не выдаём',(await q(`/orders/${o.id}/retry`,{},o.key)).c===409&&(await q('/admin/orders/'+o.id,{do:'back'},KEY)).c===409);

 /* внезапная остановка */
 o=await mk([{k:uc,q:1}],{pubg:'5123450009'});await payIt(o);await w(80);await down();await up();r=await till(o,x=>x.st===3);
 t('после остановки довыдан',r.st===3);
 r=await(await fetch(B+'/config.js')).text();t('config.js',r.includes('RYVE_CONFIG.api')&&r.includes(B));
 r=await fetch(B+'/health',{headers:{Origin:'https://evil.example'}});t('чужой сайт не пускаем',!r.headers.get('access-control-allow-origin'));
 const s=[];for(let i=0;i<14;i++)s.push((await fetch(B+'/codes/activate',{method:'POST',headers:{'X-Forwarded-For':'9.9.9.9'},body:'{}'})).status);
 t('ограничение по частоте',s.includes(429));
 await down();const c=await new Promise(r=>{const z=run({LIVE:'1'});z.on('exit',r);setTimeout(()=>z.kill(),3e3)});
 t('с пробной оплатой в бой не запустить',c===1);
}catch(e){bad++;console.log(e)}finally{try{p.kill('SIGKILL')}catch{}fs.rmSync(dir,{recursive:true,force:true})}
console.log(bad?`Ошибок: ${bad}, прошло: ${ok}`:`Всё работает: ${ok}`);process.exit(bad?1:0);
