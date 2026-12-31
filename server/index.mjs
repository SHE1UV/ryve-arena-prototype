/* Сервер RYVE ARENA. Здесь магазин: проверка ID, заказ, оплата, выдача, активация кода.
   Аккаунты, команды, кланы и чаты лежат в soc.mjs, вход в vhod.mjs.
   Нужен только Node.js 22.13 или новее, сторонних пакетов нет. Как запустить: server/README.md */
import http from 'node:http';
import crypto from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {CFG,configText,item,LIMS,PRC} from './katalog.mjs';
import {pay,post} from './postavshchiki.mjs';
import {social} from './soc.mjs';

const E=process.env,PORT=+(E.PORT||8790),DIR=E.SITE_DIR?path.resolve(E.SITE_DIR):'',SITE=(E.SITE||(DIR?'http://localhost:'+PORT:'http://localhost:8080')).replace(/\/$/,''),PAGE=E.SITE_PAGE||SITE+'/',ORIGIN=new URL(SITE).origin;
const SELF=(E.PUBLIC_URL||(DIR?SITE+'/api':'http://localhost:'+PORT)).replace(/\/$/,''),ACC=E.ACCOUNTS!=='0';
E.PUBLIC_URL=SELF;
const LIVE=E.LIVE==='1',OLD=30*6e4,DAY=864e5,TICK=+(E.TICK||2000),LATE=+(E.LATE||15*6e4);
if(LIVE&&(pay.name==='test'||post.name==='test'||!E.ADMIN_KEY||E.ADMIN_KEY.length<24)){console.error('LIVE=1: нужны настоящие PAY и SUP и ADMIN_KEY от 24 знаков');process.exit(1)}

const db=new DatabaseSync(E.DB||'ryve.db');
db.exec(`PRAGMA journal_mode=WAL;PRAGMA busy_timeout=4000;
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,key TEXT NOT NULL,req TEXT UNIQUE,sum INTEGER NOT NULL,off INTEGER NOT NULL DEFAULT 0,promo TEXT,st INTEGER NOT NULL DEFAULT 0,x TEXT,pe TEXT,mail TEXT,pid TEXT,purl TEXT,payn INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL,p INTEGER,d INTEGER);
CREATE TABLE IF NOT EXISTS pays(pid TEXT PRIMARY KEY,oid TEXT NOT NULL,sum INTEGER NOT NULL,st TEXT NOT NULL DEFAULT 'wait',c INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS jobs(ref TEXT PRIMARY KEY,oid TEXT NOT NULL,k TEXT NOT NULL,base TEXT NOT NULL,units INTEGER NOT NULL,name TEXT,sub TEXT,img TEXT,p INTEGER NOT NULL,q INTEGER NOT NULL,kind TEXT NOT NULL,game TEXT,gid TEXT,zone TEXT,due INTEGER NOT NULL DEFAULT 0,st TEXT NOT NULL DEFAULT 'new',er TEXT,tries INTEGER NOT NULL DEFAULT 0,next INTEGER NOT NULL DEFAULT 0,code TEXT);
CREATE TABLE IF NOT EXISTS tg(oid TEXT PRIMARY KEY,sent TEXT,tries INTEGER NOT NULL DEFAULT 0,next INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS alerts(id TEXT PRIMARY KEY,c INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS j1 ON jobs(oid);CREATE INDEX IF NOT EXISTS j2 ON jobs(st,next);CREATE INDEX IF NOT EXISTS j3 ON jobs(base,gid);`);
if(!db.prepare('PRAGMA table_info(orders)').all().some(c=>c.name==='uid'))db.exec('ALTER TABLE orders ADD COLUMN uid INTEGER');
const Q={},sql=s=>Q[s]||(Q[s]=db.prepare(s)),one=(s,...a)=>sql(s).get(...a),all=(s,...a)=>sql(s).all(...a),run=(s,...a)=>sql(s).run(...a);
const tx=f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};

class Er extends Error{constructor(code,er,x){super(er);this.code=code;this.er=er;this.x=x}}
const need=(ok,code,er,x)=>{if(!ok)throw new Er(code,er,x)};
const ID=/^\d{5,12}$/,ZONE=/^\d{3,6}$/;
const same=(a,b)=>{const h=s=>crypto.createHash('sha256').update(String(s)).digest();return crypto.timingSafeEqual(h(a),h(b))};
const rnd=n=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.randomBytes(n),b=>A[b&31]).join('')};

/* ---------- лимиты на игровой ID ----------
   Считаем оплаченное за срок и то, что прямо сейчас оплачивают */
function limit(base,gid,not=''){const L=LIMS[base];if(!L)return null;const n=Date.now(),
 l=all(`SELECT j.units*j.q n,COALESCE(o.p,o.c) t FROM jobs j JOIN orders o ON o.id=j.oid WHERE j.base=? AND j.gid=? AND o.id<>? AND o.x IS NULL AND (o.st>0 AND o.p>? OR o.st=0 AND o.payn>0 AND o.c>?) ORDER BY t`,base,gid,not,n-L.d*DAY,n-OLD),u=l.reduce((s,x)=>s+x.n,0);
 return{n:L.n,left:Math.max(0,L.n-u),at:l[0]?l[0].t+L.d*DAY:0}}
function limits(l,not){const by={};for(const j of l)if(LIMS[j.base])(by[j.base+'|'+j.gid]=by[j.base+'|'+j.gid]||{base:j.base,gid:j.gid,n:0}).n+=j.units*j.q;
 for(const x of Object.values(by)){const s=limit(x.base,x.gid,not);need(x.n<=s.left,409,'limit',{base:x.base,left:s.left,at:s.at})}}

/* ---------- заказ ---------- */
/* конец битвы по Москве: сегодня, а если прислать уже не успеть, то завтра */
function due(end,min){need(/^([01]\d|2[0-3]):[0-5]\d$/.test(end||'')&&[1,3,5].includes(min),400,'battle');const[h,m]=end.split(':').map(Number),n=Date.now(),z=Math.floor((n+108e5)/DAY)*DAY-108e5;let t=z+(h*60+m-min)*6e4;if(t<=n)t+=DAY;return t}
function make(b,uid=null){
 need(typeof b.req==='string'&&/^[\w-]{16,64}$/.test(b.req),400,'req');
 need(Array.isArray(b.items)&&b.items.length&&b.items.length<=30,400,'items');
 const to=b.to||{},l=b.items.map(x=>{const it=item(x&&x.k),q=x&&x.q;need(it,400,'item',{k:String(x&&x.k).slice(0,60)});need(Number.isInteger(q)&&q>0&&q<=99,400,'q');
  const gid=it.noid?null:String(to[it.g]||'');need(it.noid||ID.test(gid),400,'id',{g:it.g});need(it.g!=='ml'||ZONE.test(to.mlz||''),400,'zone');return{...it,q,gid,zone:it.g==='ml'?String(to.mlz):null}});
 need(new Set(l.map(x=>x.k)).size===l.length,400,'items');
 const mail=b.mail?String(b.mail).slice(0,120):null;need(!mail||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail),400,'mail');
 const pr=b.promo?String(b.promo).toUpperCase():'',P=pr&&Object.hasOwn(PRC,pr)?PRC[pr]:null;need(!pr||P,400,'promo');
 const full=l.reduce((s,x)=>s+x.p*x.q,0),off=P?Math.floor(full*P.p/100):0,when=l.some(x=>x.last)?due(b.end,b.min):0;
 return tx(()=>{const was=one('SELECT * FROM orders WHERE req=?',b.req);if(was)return was;/* то же нажатие ещё раз: прежний заказ */
  limits(l);const id='R-'+rnd(7),key=crypto.randomBytes(24).toString('base64url');
  run('INSERT INTO orders(id,key,req,sum,off,promo,mail,c,uid) VALUES(?,?,?,?,?,?,?,?,?)',id,key,b.req,full-off,off,pr||null,mail,Date.now(),uid);
  l.forEach((x,n)=>run('INSERT INTO jobs(ref,oid,k,base,units,name,sub,img,p,q,kind,game,gid,zone,due) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',id+'-'+(n+1),id,x.k,x.base,x.units,x.name,x.sub,x.img,x.p,x.q,x.kind,x.g,x.gid,x.zone,x.last?when:0));
  return one('SELECT * FROM orders WHERE id=?',id)})}
function view(o){const j=all('SELECT * FROM jobs WHERE oid=? ORDER BY ref',o.id),bad=j.find(x=>x.st==='er')||j.find(x=>x.er&&x.st!=='ok'),due=Math.max(0,...j.map(x=>x.due));
 return{id:o.id,sum:o.sum/100,off:o.off/100,promo:o.promo||'',st:o.st,x:o.x||'',pe:o.pe||(!o.st&&!o.x&&Date.now()-o.c>OLD?'old':''),test:pay.name==='test',tg:tgOn,
  tm:{n:o.c,...(o.p?{p:o.p}:{}),...(o.d?{d:o.d}:{}),...(due?{due}:{})},to:[...new Set(j.map(x=>x.gid).filter(Boolean))].join(', '),
  act:{n:Math.max(1,...j.map(x=>x.tries)),...(o.st&&o.st<3&&bad?{er:bad.er}:{})},
  items:j.map(x=>({k:x.k,name:x.name,sub:x.sub,q:x.q,p:x.p/100,img:x.img})),codes:o.st>2?j.flatMap(x=>x.code?x.code.split('\n'):[]):[]}}

/* ---------- сообщения в Telegram ----------
   Боту уходит только номер заказа, его состояние и ключ для ссылки. Ни кода, ни игрового ID, ни суммы.
   Ключ ссылки получен из ключа заказа, но открыть по нему заказ нельзя */
const BOT=(E.BOT_URL||'').replace(/\/$/,''),BNAME=E.BOT_NAME||'',tgOn=!!(BOT&&/^\w{4,32}$/.test(BNAME)&&(E.BOT_SECRET||'').length>=16);
if(BOT&&!tgOn){console.error('Для сообщений в Telegram нужны BOT_URL, BOT_NAME и BOT_SECRET от 16 знаков');process.exit(1)}
const tgTok=o=>crypto.createHash('sha256').update('tg:'+o.key).digest('base64url').slice(0,32);
function tgState(o){if(o.x)return o.st?'back':'cancel';if(!o.st)return'new';const j=all('SELECT st,er,kind FROM jobs WHERE oid=?',o.id);if(o.st>2)return j.some(x=>x.kind==='code')?'code':'done';const e=j.filter(x=>x.st==='er');return e.some(x=>x.er==='id')?'id':e.length?'hand':'paid'}
async function tgSend(o){const ev=tgState(o),r=await fetch(BOT+'/site/order',{method:'POST',headers:{'Content-Type':'application/json','x-ryve-secret':E.BOT_SECRET},body:JSON.stringify({tok:tgTok(o),id:o.id,event:ev}),signal:AbortSignal.timeout(8e3)});if(!r.ok)throw new Error('бот ответил '+r.status);run('UPDATE tg SET sent=?,tries=0,next=0 WHERE oid=?',ev,o.id)}
/* состояние сверяем с последним отправленным: после обрыва связи или остановки ничего не теряется */
let tgBusy=0;
async function tgTick(){if(!tgOn||tgBusy)return;tgBusy=1;try{const n=Date.now(),l=all(`SELECT o.*,t.sent,t.tries FROM tg t JOIN orders o ON o.id=t.oid WHERE t.next<=? AND o.c>? AND (t.sent IS NULL OR o.x IS NULL AND t.sent NOT IN('done','code') OR o.x IS NOT NULL AND t.sent NOT IN('back','cancel')) ORDER BY t.next`,n,n-60*DAY).filter(o=>o.sent!==tgState(o)).slice(0,20);
 for(const o of l)await tgSend(o).catch(e=>{run('UPDATE tg SET tries=tries+1,next=? WHERE oid=?',Date.now()+Math.min(36e5,TICK*2.5*2**Math.min(o.tries,10)),o.id);console.error('Telegram:',e.message)})}finally{tgBusy=0}}
setInterval(()=>tgTick().catch(e=>console.error('Telegram:',e.message)),TICK).unref();

/* сигнал сотрудникам: оплачено, но само не выдастся, поставщик молчит больше 15 минут, платёж задвоился. Каждый случай один раз */
let alBusy=0,alNext=0;
async function alTick(){const n=Date.now();if(!tgOn||alBusy||n<alNext)return;alBusy=1;try{const l=[
  ...all(`SELECT j.oid,MAX(j.tries) t,GROUP_CONCAT(j.name||' ×'||j.q,', ') g FROM jobs j JOIN orders o ON o.id=j.oid WHERE j.st='er' AND j.er='hand' AND o.st IN(1,2) AND o.x IS NULL GROUP BY j.oid`).map(x=>[`h-${x.oid}-${x.t}`,`Заказ ${x.oid} ждёт выдачи вручную.\n${x.g}`]),
  ...all(`SELECT DISTINCT j.oid FROM jobs j JOIN orders o ON o.id=j.oid WHERE j.st='new' AND j.er='busy' AND j.due<=? AND o.p<? AND o.st IN(1,2) AND o.x IS NULL`,n-LATE,n-LATE).map(x=>[`b-${x.oid}`,`Заказ ${x.oid} оплачен, но поставщик не отвечает. Повторяем сами, проверь поставщика.`]),
  ...all(`SELECT pid,oid,st FROM pays WHERE st IN('double','bad')`).map(x=>[`p-${crypto.createHash('sha256').update(x.pid).digest('hex').slice(0,24)}`,x.st==='double'?`Заказ ${x.oid} оплачен дважды. Второй платёж нужно вернуть.`:`Заказ ${x.oid}: сумма или номер платежа не совпали. Проверь в кабинете оплаты.`])
 ].filter(x=>!one('SELECT 1 FROM alerts WHERE id=?',x[0])).slice(0,20);
 for(const[id,text]of l){const r=await fetch(BOT+'/site/alert',{method:'POST',headers:{'Content-Type':'application/json','x-ryve-secret':E.BOT_SECRET},body:JSON.stringify({id,text}),signal:AbortSignal.timeout(8e3)});if(!r.ok)throw new Error('бот ответил '+r.status);run('INSERT OR IGNORE INTO alerts(id,c) VALUES(?,?)',id,n)}
 }catch(e){alNext=n+TICK*20;console.error('Сигнал сотрудникам:',e.message)}finally{alBusy=0}}
setInterval(alTick,TICK*2).unref();

/* ---------- оплата ---------- */
async function payStart(o,ret){
 need(!o.x&&!o.st,409,'state');need(Date.now()-o.c<OLD,409,'old');
 if(o.pid){const s=await settle(o.pid).catch(()=>null);const f=one('SELECT * FROM orders WHERE id=?',o.id);if(f.st)return{url:'',st:f.st};if(!s)throw new Er(503,'net');if(f.pid&&f.purl)return{url:f.purl}/* прежний счёт ещё живой: второй не создаём */}
 const l=all('SELECT * FROM jobs WHERE oid=?',o.id);let n;
 tx(()=>{limits(l,o.id);n=o.payn+1;need(run('UPDATE orders SET payn=? WHERE id=? AND payn=? AND st=0 AND x IS NULL',n,o.id,o.payn).changes,409,'busy')});
 let r;try{r=await pay.create({id:o.id,sum:o.sum,ret,mail:o.mail,key:o.id+'-'+n})}catch(e){throw new Er(503,'net')}
 tx(()=>{run('INSERT OR IGNORE INTO pays(pid,oid,sum,c) VALUES(?,?,?,?)',r.pid,o.id,o.sum,Date.now());run('UPDATE orders SET pid=?,purl=?,pe=NULL WHERE id=?',r.pid,r.url,o.id)});return{url:r.url}}
/* единственное место, где заказ становится оплаченным. Повторное уведомление ничего не меняет */
async function settle(pid){const p=one('SELECT * FROM pays WHERE pid=?',pid);if(!p||p.st!=='wait')return p;
 const r=await pay.check(pid);if(r.st==='wait')return p;
 if(r.st==='ok'&&(r.sum!==p.sum||r.order!==p.oid)){console.error('Сумма или номер платежа не совпали',p.oid);run(`UPDATE pays SET st='bad' WHERE pid=?`,pid);return p}
 tx(()=>{if(!run('UPDATE pays SET st=? WHERE pid=? AND st=?',r.st,pid,'wait').changes)return;const o=one('SELECT * FROM orders WHERE id=?',p.oid);
  if(r.st==='no'){if(!o.st)run(`UPDATE orders SET pe='bank',pid=NULL,purl=NULL WHERE id=? AND pid=?`,o.id,pid);return}
  if(o.st){console.error('Заказ оплачен дважды, нужен возврат',o.id);run(`UPDATE pays SET st='double' WHERE pid=?`,pid);return}
  const late=!!o.x;run('UPDATE orders SET st=1,p=?,x=NULL,pe=NULL WHERE id=?',Date.now(),o.id);
  /* деньги пришли за отменённый заказ: сам не выдаём, решает оператор */
  if(late)run(`UPDATE jobs SET st='er',er='hand' WHERE oid=?`,o.id);else run(`UPDATE jobs SET st='er',er='hand' WHERE oid=? AND kind='hand'`,o.id)});
 return one('SELECT * FROM pays WHERE pid=?',pid)}

/* ---------- выдача ---------- */
const PAUSE=[15e3,6e4,3e5];
function done(oid){const j=all('SELECT st FROM jobs WHERE oid=?',oid);if(j.every(x=>x.st==='ok'))run('UPDATE orders SET st=3,d=? WHERE id=? AND st<3',Date.now(),oid)}
async function give(j){
 let r;try{r=await post.send({ref:j.ref,k:j.k,game:j.game,id:j.gid,zone:j.zone,q:j.q})}catch{r={st:'er',er:'busy'}}
 if(!r||!['ok','wait','er'].includes(r.st))r={st:'er',er:'busy'};
 /* кодов должно быть ровно столько, сколько куплено. Если меньше, пришедшие сохраняем, остальное решает оператор */
 const cs=[].concat(r.code||[]).map(String);if(r.st==='ok'&&j.kind==='code'&&cs.length!==j.q){console.error('Пришло кодов',cs.length,'из',j.q,j.ref);r={st:'er',er:'hand'}}
 tx(()=>{const n=j.tries+1,at=Date.now()+PAUSE[Math.min(n-1,2)];
  if(r.st==='ok')run(`UPDATE jobs SET st='ok',er=NULL,tries=?,code=? WHERE ref=? AND st='go'`,n,cs.join('\n')||null,j.ref);
  else if(r.st==='wait')run(`UPDATE jobs SET st='new',next=? WHERE ref=? AND st='go'`,Date.now()+1e4,j.ref);
  else if(r.er==='busy'&&n<50)run(`UPDATE jobs SET st='new',er='busy',tries=?,next=? WHERE ref=? AND st='go'`,n,at,j.ref);
  else run(`UPDATE jobs SET st='er',er=?,tries=?,code=? WHERE ref=? AND st='go'`,r.er==='id'?'id':'hand',n,cs.join('\n')||null,j.ref);
  done(j.oid)})}
/* после внезапной остановки незаконченная выдача повторяется с тем же ref */
run(`UPDATE jobs SET st='new' WHERE st='go'`);
let busy=0;
async function tick(){if(busy)return;busy=1;try{
 for(const p of all(`SELECT pid FROM pays WHERE st='wait' AND c>? ORDER BY c LIMIT 20`,Date.now()-2*36e5))if((tick.n=(tick.n||0)+1)%5===0)await settle(p.pid).catch(()=>0);
 const t=Date.now(),l=tx(()=>{const l=all(`SELECT j.* FROM jobs j JOIN orders o ON o.id=j.oid WHERE j.st='new' AND j.next<=? AND j.due<=? AND o.st IN(1,2) AND o.x IS NULL ORDER BY j.due DESC,o.p LIMIT 10`,t,t);
  for(const j of l){run(`UPDATE jobs SET st='go' WHERE ref=?`,j.ref);run('UPDATE orders SET st=2 WHERE id=? AND st=1',j.oid)}return l});
 await Promise.all(l.map(give))}catch(e){console.error('Выдача:',e.message)}finally{busy=0}}
setInterval(tick,TICK).unref();

/* обычное время выдачи: середина по заказам за 7 дней. Заказы к концу битвы не считаем, они ждут нарочно */
function delivery(){const o={};for(const k of['id','code','hand']){const a=all(`SELECT o.d-o.p t FROM orders o WHERE o.st=3 AND o.d>? AND NOT EXISTS(SELECT 1 FROM jobs j WHERE j.oid=o.id AND (j.due>0 OR j.kind<>?)) ORDER BY t`,Date.now()-7*DAY,k);if(a.length>19)o[k]={m:Math.round(a[a.length>>1].t/6e4),n:a.length}}return o}

/* ---------- запросы ---------- */
const hits=new Map();setInterval(()=>hits.clear(),6e4).unref();
const ipOf=q=>E.PROXY==='1'?String(q.headers['x-forwarded-for']||'').split(',').pop().trim():q.socket.remoteAddress;
const slow=(q,n,max)=>{const k=n+'|'+ipOf(q),c=(hits.get(k)||0)+1;hits.set(k,c);need(c<=max,429,'slow')};
const body=async q=>{let s='',n=0;for await(const c of q){n+=c.length;need(n<2e4,413,'big');s+=c}if(!s)return{};try{const j=JSON.parse(s);need(j&&typeof j==='object'&&!Array.isArray(j),400,'json');return j}catch{throw new Er(400,'json')}};
const bearer=q=>(/^Bearer (.+)$/.exec(q.headers.authorization||'')||[])[1]||'';
const mine=(q,id)=>{const o=one('SELECT * FROM orders WHERE id=?',id);need(o&&same(o.key,bearer(q)),404,'none');return o};
const nicks=new Map();
const checkId=async b=>{const g=String(b.game||''),id=String(b.id||''),zone=b.zone?String(b.zone):'';need(/^[a-z0-9]{2,12}$/.test(g)&&ID.test(id)&&(g!=='ml'||ZONE.test(zone)),400,'id');
 const k=g+id+':'+zone,h=nicks.get(k);if(h&&h.t>Date.now()-36e5)return h.nick;let nick;try{nick=await post.nick({game:g,id,zone})}catch{throw new Er(503,'off')}if(nicks.size>5e3)nicks.clear();if(nick)nicks.set(k,{nick,t:Date.now()});return nick};

/* аккаунты и общение. ACCOUNTS=0 оставляет один магазин */
const botCall=tgOn?async(kind,o,full)=>{const r=await fetch(BOT+'/site/'+kind,{method:'POST',headers:{'Content-Type':'application/json','x-ryve-secret':E.BOT_SECRET},body:JSON.stringify(o),signal:AbortSignal.timeout(8e3)}),j=await r.json().catch(()=>({}));if(!r.ok&&!(full&&r.status===409))throw new Error('бот ответил '+r.status);return j}:null;
const alert=(id,text)=>{if(botCall)botCall('alert',{id:id.replace(/[^\w-]/g,''),text}).catch(e=>console.error('Сигнал сотрудникам:',e.message))};
const soc=ACC?social({db,one,all,run,tx,need,Er,slow,ipOf,same,bearer,body,E,LIVE,ORIGIN,PAGE,SELF,bot:botCall,alert}):null;
/* турниры ведёт Telegram-бот: сайт читает их через сервер, чтобы бот не торчал наружу */
const cupsOf=async id=>{need(BOT,503,'off');try{const r=await fetch(BOT+'/site/cups'+(id?'/'+id:''),{signal:AbortSignal.timeout(6e3)});need(r.ok||r.status===404,503,'net');need(r.ok,404,'none');return await r.json()}catch(e){if(e instanceof Er)throw e;throw new Er(503,'net')}};

async function route(q,s,u,h){const p=u.pathname.split('/').filter(Boolean),m=q.method;if(p[0]==='api')p.shift();const[a,b,c]=p;
 if(soc&&m==='GET'&&a==='me'&&b==='orders'){const me=soc.who(q);need(me,401,'login');return{l:all('SELECT * FROM orders WHERE uid=? ORDER BY c DESC LIMIT 50',me.id).map(o=>({...view(o),key:o.key}))}}
 if(a==='cups'&&(!b||/^[\w-]{1,64}$/.test(b))){slow(q,'cups',120);if(m==='GET')return cupsOf(b);need(soc&&m==='POST'&&(!q.headers.origin||q.headers.origin===ORIGIN),404,'none');const me=soc.who(q);need(me,401,'login');await body(q);return soc.entry(me,b,c)}
 if(soc){const r=await soc.route(q,s,u,p,h);if(r!==undefined)return r}
 if(m==='GET'&&a==='health')return{ok:1};
 if(m==='GET'&&a==='config.js')return{js:configText+`\nwindow.RYVE_CONFIG.api=${JSON.stringify(SELF)};${soc?'window.RYVE_CONFIG.accounts=true;':''}${LIVE?'(window.RYVE_CONFIG.sections=window.RYVE_CONFIG.sections||{}).demo=false;':''}window.RYVE_CONFIG.delivery=${JSON.stringify(delivery())};\n`};
 if(m==='POST'&&a==='ids'&&b==='check'){slow(q,'id',40);return{nick:await checkId(await body(q))}}
 if(m==='POST'&&a==='codes'&&b==='activate'){slow(q,'code',10);const d=await body(q),code=String(d.code||'').toUpperCase();need(/^[A-Z0-9-]{8,40}$/.test(code)&&ID.test(d.id||''),400,'bad');try{const r=await post.activate({code,id:d.id});return r&&r.ok?{ok:1}:{er:['used','bad','region'].includes(r&&r.er)?r.er:'net'}}catch{throw new Er(503,'net')}}
 if(a==='orders'){
  if(m==='POST'&&!b){slow(q,'new',20);const d=await body(q),me=soc&&soc.who(q),o=make(d,me?me.id:null);return{...view(o),key:o.key}}
  slow(q,'ord',240);let o=mine(q,b);
  if(m==='GET'&&!c){if(!o.st&&o.pid){await settle(o.pid).catch(()=>0);o=one('SELECT * FROM orders WHERE id=?',b)}return view(o)}
  if(m==='POST'&&c==='tg'){await body(q);need(tgOn,404,'none');run('INSERT OR IGNORE INTO tg(oid) VALUES(?)',o.id);try{await tgSend(o)}catch{throw new Er(503,'net')}return{url:`https://t.me/${BNAME}?start=ord_${tgTok(o)}`}}
  if(m==='POST'&&c==='pay'){await body(q);return payStart(o,PAGE+'#/order/'+o.id)}
  if(m==='POST'&&c==='cancel'){const d=await body(q);need(run('UPDATE orders SET x=? WHERE id=? AND st=0 AND x IS NULL',String(d.why||'Отменил покупатель').slice(0,80),o.id).changes,409,'state');return view(one('SELECT * FROM orders WHERE id=?',o.id))}
  if(m==='POST'&&c==='retry'){const d=await body(q);need(o.st&&o.st<3&&!o.x,409,'state');const l=all(`SELECT * FROM jobs WHERE oid=? AND st<>'ok'`,o.id);
   if(d.id){need(ID.test(d.id),400,'id');const bad=l.filter(x=>x.st==='er'&&x.er==='id');need(bad.length,409,'state');const nick=await checkId({game:bad[0].game,id:d.id,zone:bad[0].zone});need(nick,400,'noid');
    /* поставщик отказал по этому ID, значит товар не ушёл: с новым ID это новая отправка, поэтому и ref новый */
    tx(()=>{limits(bad.map(x=>({...x,gid:d.id})),o.id);for(const x of bad)if(x.game===bad[0].game)run(`UPDATE jobs SET ref=?,gid=?,st='new',er=NULL,next=0 WHERE ref=? AND st='er' AND er='id'`,x.ref.replace(/(~\d+)?$/,'~'+(x.tries+1)),d.id,x.ref)})}
   else run(`UPDATE jobs SET next=0 WHERE oid=? AND st='new' AND er='busy'`,o.id);
   tick();return view(one('SELECT * FROM orders WHERE id=?',o.id))}}
 if(m==='POST'&&a==='pay'&&b==='hook'){const pid=pay.fromHook(await body(q));if(pid)await settle(pid);return{ok:1}}
 if(pay.name==='test'&&a==='test-pay'&&b){const x=one('SELECT * FROM pays WHERE pid=?',b);need(x,404,'none');const back=PAGE+'#/order/'+x.oid;
  if(m==='POST'){pay.set(b,c==='ok');await settle(b);return{go:back}}
  return{html:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Пробная оплата</title><style>body{font:16px system-ui;background:#0b0f14;color:#fff;display:grid;place-content:center;min-height:100vh;margin:0;text-align:center;gap:10px}button{font:inherit;width:260px;padding:14px;border:0;border-radius:12px;margin:4px;cursor:pointer}.y{background:#c8f04a}</style><h1>${(x.sum/100).toLocaleString('ru-RU')} ₽</h1><p>Пробная оплата, деньги не списываются</p><form method="post" action="${encodeURIComponent(b)}/ok"><button class="y">Оплатить</button></form><form method="post" action="${encodeURIComponent(b)}/no"><button>Банк отказал</button></form>`}}
 if(a==='admin'){slow(q,'adm',60);need(E.ADMIN_KEY&&same(E.ADMIN_KEY,bearer(q)),404,'none');
  if(m==='GET'&&b==='orders')return{wait:all(`SELECT j.ref,j.oid,j.name,j.sub,j.q,j.gid,j.er,j.tries,j.code,o.p FROM jobs j JOIN orders o ON o.id=j.oid WHERE o.st IN(1,2) AND o.x IS NULL AND j.st='er' ORDER BY o.p LIMIT 200`),back:all(`SELECT pid,oid,sum,st FROM pays WHERE st IN('double','bad') LIMIT 200`)};
  if(m==='POST'&&b==='jobs'&&c){const d=await body(q);need(['done','again'].includes(d.do),400,'do');const n=tx(()=>{const j=one('SELECT * FROM jobs WHERE ref=?',c);need(j,404,'none');need(!one('SELECT x FROM orders WHERE id=?',j.oid).x,409,'state');need(d.do==='again'||j.kind!=='code'||d.code,400,'code');
    const r=d.do==='done'?run(`UPDATE jobs SET st='ok',er=NULL,code=? WHERE ref=? AND st='er'`,d.code?String(d.code):null,c):run(`UPDATE jobs SET st='new',er=NULL,next=0 WHERE ref=? AND st='er' AND kind<>'hand'`,c);need(r.changes,409,'state');done(j.oid);return r.changes});return{ok:n}}
  /* деньги вернул оператор в кабинете оплаты: здесь закрываем заказ. Пока выдача идёт сама, закрыть нельзя, иначе товар уйдёт после возврата */
  if(m==='POST'&&b==='orders'&&c){const d=await body(q);need(d.do==='back',400,'do');const n=tx(()=>{const o=one('SELECT * FROM orders WHERE id=?',c);need(o,404,'none');need(o.st&&!o.x&&(o.st>2||!one(`SELECT 1 x FROM jobs WHERE oid=? AND (st='go' OR st='new' AND due<=?)`,c,Date.now())),409,'state');return run('UPDATE orders SET x=? WHERE id=?','Деньги возвращены',c).changes});return{ok:n}}}
 throw new Er(404,'none')}

/* файлы сайта: для запуска одной командой. На рабочем сервере их отдаёт Caddy или nginx */
const MIME={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',json:'application/json',mp3:'audio/mpeg',mp4:'video/mp4',webm:'video/webm',ico:'image/x-icon',txt:'text/plain; charset=utf-8',glb:'model/gltf-binary',wasm:'application/wasm'};
function file(q,s,u){let f;try{f=path.normalize(path.join(DIR,decodeURIComponent(u.pathname)))}catch{f=''}if(u.pathname.endsWith('/'))f=path.join(f,'index.html');const rel=path.relative(DIR,f),x=MIME[path.extname(f).slice(1)];
 /* код сервера, документы и скрытые файлы наружу не отдаём */
 if(!f||rel.startsWith('..')||/(^|[\\/])\./.test(rel)||/^(server|tools|docs)([\\/]|$)/.test(rel)||!x){s.writeHead(404);return s.end()}
 fs.stat(f,(e,t)=>{if(e||!t.isFile()){s.writeHead(404);return s.end()}const tag=`"${t.size}-${Math.round(t.mtimeMs)}"`,h={'Content-Type':x,ETag:tag,'Cache-Control':u.searchParams.has('v')?'public, max-age=31536000, immutable':'no-cache','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
  if(q.headers['if-none-match']===tag){s.writeHead(304,h);return s.end()}const r=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||'');let o={};if(r&&+r[1]<t.size){o={start:+r[1],end:Math.min(r[2]?+r[2]:t.size-1,t.size-1)};if(o.end<o.start)o={}}
  s.writeHead(o.end!==undefined?206:200,{...h,'Content-Length':o.end!==undefined?o.end-o.start+1:t.size,...(o.end!==undefined?{'Content-Range':`bytes ${o.start}-${o.end}/${t.size}`}:{})});if(q.method==='HEAD')return s.end();fs.createReadStream(f,o).on('error',()=>s.destroy()).pipe(s)})}

const srv=http.createServer(async(q,s)=>{
 const u=new URL(q.url,'http://x');if(DIR&&u.pathname!=='/config.js'&&!/^\/api(\/|$)/.test(u.pathname))return q.method==='GET'||q.method==='HEAD'?file(q,s,u):(s.writeHead(405),s.end());
 const h={'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
 if(q.headers.origin===ORIGIN)Object.assign(h,{'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'Content-Type, Authorization, X-Ryve','Access-Control-Allow-Methods':'GET, POST',Vary:'Origin'});
 const out=(c,t,b)=>{s.writeHead(c,{...h,'Content-Type':t+'; charset=utf-8'});s.end(b)};
 if(q.method==='OPTIONS'){s.writeHead(204,h);return s.end()}
 try{const r=await route(q,s,u,h);if(r===null)return;if(r.$ck){h['Set-Cookie']=r.$ck;delete r.$ck}if(r.html)return out(200,'text/html',r.html);if(r.js)return out(200,'text/javascript',r.js);if(r.go){s.writeHead(303,{...h,Location:r.go});return s.end()}out(200,'application/json',JSON.stringify(r))}
 catch(e){if(!(e instanceof Er))console.error(q.method,e.message);if(!s.headersSent)out(e.code>=400&&e.code<600?e.code:500,'application/json',JSON.stringify({er:e.er||'server',...(e.x||{})}))}});
srv.listen(PORT,E.HOST||'127.0.0.1',()=>console.log(`RYVE ARENA: ${DIR?SITE:'http://localhost:'+PORT}, оплата ${pay.name}, поставщик ${post.name}, ${soc?'аккаунты включены':'только магазин'}${tgOn?', Telegram подключён':''}`));

for(const x of['SIGINT','SIGTERM'])process.on(x,()=>{soc&&soc.close();srv.close(()=>{db.close();process.exit(0)});srv.closeIdleConnections();setTimeout(()=>process.exit(0),4e3).unref()});
