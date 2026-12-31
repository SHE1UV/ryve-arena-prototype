/* Аккаунты, приватность, друзья, команды, кланы, группы и чаты.
   Сайт получает снимок GET /sync и дальше слушает GET /live. Список запросов: docs/11-server-akkauntov.md */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {goUrl,mailOn,sendMail,services,svcOn,whoIs} from './vhod.mjs';

export function social({db,one,all,run,tx,need,Er,slow,ipOf,same,bearer,body,E,LIVE,ORIGIN,PAGE,SELF,bot,alert}){
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,nick TEXT NOT NULL,low TEXT NOT NULL UNIQUE,pid TEXT UNIQUE,role TEXT NOT NULL DEFAULT 'Любая роль',lv TEXT NOT NULL DEFAULT 'Новички',at TEXT NOT NULL DEFAULT '20:00',mic INTEGER NOT NULL DEFAULT 0,about TEXT NOT NULL DEFAULT '',look INTEGER NOT NULL DEFAULT 0,pv TEXT NOT NULL DEFAULT '{}',nt INTEGER NOT NULL DEFAULT 0,fresh INTEGER NOT NULL DEFAULT 1,ban INTEGER NOT NULL DEFAULT 0,seen INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS links(svc TEXT NOT NULL,sid TEXT NOT NULL,uid INTEGER NOT NULL,n TEXT NOT NULL,PRIMARY KEY(svc,sid),UNIQUE(uid,svc));
CREATE TABLE IF NOT EXISTS sess(h TEXT PRIMARY KEY,uid INTEGER NOT NULL,exp INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS codes(t TEXT PRIMARY KEY,svc TEXT NOT NULL,sid TEXT,n TEXT,h TEXT,try INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS states(st TEXT PRIMARY KEY,svc TEXT NOT NULL,cv TEXT NOT NULL,uid INTEGER,at TEXT NOT NULL,c INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS friends(a INTEGER NOT NULL,b INTEGER NOT NULL,ok INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(a,b));
CREATE TABLE IF NOT EXISTS blocks(a INTEGER NOT NULL,b INTEGER NOT NULL,PRIMARY KEY(a,b));
CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,kind TEXT NOT NULL,n TEXT NOT NULL,low TEXT NOT NULL,meta TEXT NOT NULL DEFAULT '{}',code TEXT UNIQUE,pin INTEGER,c INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS members(room TEXT NOT NULL,uid INTEGER NOT NULL,role TEXT NOT NULL DEFAULT '',pos TEXT NOT NULL DEFAULT '',rd INTEGER NOT NULL DEFAULT 0,ok INTEGER NOT NULL DEFAULT 1,mute INTEGER NOT NULL DEFAULT 0,at INTEGER NOT NULL,PRIMARY KEY(room,uid));
CREATE TABLE IF NOT EXISTS reqs(room TEXT NOT NULL,uid INTEGER NOT NULL,by INTEGER NOT NULL,k TEXT NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(room,uid));
CREATE TABLE IF NOT EXISTS msgs(id INTEGER PRIMARY KEY AUTOINCREMENT,room TEXT NOT NULL,uid INTEGER NOT NULL,t TEXT NOT NULL DEFAULT '',x TEXT NOT NULL DEFAULT '{}',re INTEGER,ed INTEGER NOT NULL DEFAULT 0,ts INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS rx(mid INTEGER NOT NULL,uid INTEGER NOT NULL,e TEXT NOT NULL,PRIMARY KEY(mid,uid));
CREATE TABLE IF NOT EXISTS votes(mid INTEGER NOT NULL,uid INTEGER NOT NULL,i INTEGER NOT NULL,PRIMARY KEY(mid,uid));
CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY,uid INTEGER NOT NULL,room TEXT,k TEXT NOT NULL,ty TEXT NOT NULL,st INTEGER NOT NULL DEFAULT 1,c INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS shares(f TEXT NOT NULL,room TEXT NOT NULL,PRIMARY KEY(f,room));
CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY,uid INTEGER NOT NULL,topic TEXT NOT NULL,o TEXT,st INTEGER NOT NULL DEFAULT 1,un INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL,u INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tmsgs(id INTEGER PRIMARY KEY,tid INTEGER NOT NULL,st INTEGER NOT NULL,t TEXT NOT NULL,c INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY,uid INTEGER NOT NULL,who INTEGER NOT NULL,mid INTEGER,why TEXT NOT NULL,t TEXT,st INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS m1 ON msgs(room,id);CREATE INDEX IF NOT EXISTS mb1 ON members(uid);CREATE INDEX IF NOT EXISTS s1 ON sess(uid);CREATE INDEX IF NOT EXISTS r1 ON rooms(kind,c);`);
const DAY=864e5,now=Date.now,FILES=path.resolve(E.FILES||path.join(path.dirname(path.resolve(E.DB||'ryve.db')),'files'));fs.mkdirSync(FILES,{recursive:true});
/* общие чаты открыты всем игрокам */
const PUB={lfg:'Поиск тиммейтов',pubg:'PUBG Mobile'};for(const k in PUB)run(`INSERT OR IGNORE INTO rooms(id,kind,n,low,c) VALUES(?,'pub',?,?,?)`,k,PUB[k],k,now());
const sha=s=>crypto.createHash('sha256').update(String(s)).digest('hex'),tok=n=>crypto.randomBytes(n).toString('base64url');
const clean=(s,n)=>typeof s==='string'?s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu,c=>c==='\n'||c==='\u200d'?c:'').trim().slice(0,n):'';
/* код входа на странице показываем только на своём компьютере: на домене это впустило бы кого угодно */
const NEAR=!LIVE&&['localhost','127.0.0.1'].includes(new URL(SELF).hostname);
const line=(s,n)=>clean(s,n*2).replace(/\s+/g,' ').slice(0,n).trim();
/* название: без разметки и без чужих имён сервиса */
const NAME=/^[\p{L}\p{N}][\p{L}\p{N} _.\-!+#]*$/u,TAKEN=/^(ryve( ?arena)?|судья|админ(истратор)?|admin|поддержка|support|лидер|модератор)$/i;
const name=(s,a,b,er='name')=>{s=line(s,b+20);need(s.length>=a&&s.length<=b&&NAME.test(s)&&!TAKEN.test(s),400,er);return s};
const pick=(v,l,d)=>l.includes(v)?v:d;
const J=s=>{try{return JSON.parse(s)||{}}catch{return{}}};
const ROLES=['Любая роль','Капитан','Штурмовик','Снайпер','Поддержка'],LV=['Новички','Средний','Опытные'],CLV=['Любой уровень','Новички и средний','Средний и выше','Опытные'];
const PVK=['prof','st','on','msg','inv','grp'],PVV=['all','fr','no'];
const MAX={team:6,clan:50,group:100},OWN={team:1,clan:1,group:20};

/* ---------- кто есть кто ---------- */
const user=id=>one('SELECT * FROM users WHERE id=?',id),byNick=n=>typeof n==='string'?one('SELECT * FROM users WHERE low=?',n.trim().toLowerCase()):null;
const their=n=>{const u=byNick(n);need(u,404,'nouser');return u};
const isFr=(a,b)=>!!one('SELECT 1 x FROM friends WHERE ok=1 AND (a=? AND b=? OR a=? AND b=?)',a,b,b,a);
const isBl=(a,b)=>!!one('SELECT 1 x FROM blocks WHERE a=? AND b=?',a,b);
/* свои: друзья и люди из одной команды или клана */
const own=(a,b)=>a===b||isFr(a,b)||!!one(`SELECT 1 x FROM members m JOIN members n ON n.room=m.room JOIN rooms r ON r.id=m.room WHERE m.uid=? AND n.uid=? AND r.kind IN('team','clan')`,a,b);
const pvOf=u=>{const p=J(u.pv);return k=>PVV.includes(p[k])?p[k]:'all'};
const can=(u,me,k)=>{if(me&&u.id===me)return true;if(me&&isBl(u.id,me))return false;const v=pvOf(u)(k);return v==='all'||v==='fr'&&!!me&&own(u.id,me)};
const ADM=new Set((E.ADMIN_NICKS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean));
const COL=['#7C3AED','#0E7490','#B45309','#9F1239','#1D4ED8','#4D7C0F'],col=id=>COL[id%6];
/* что о другом игроке видно этому */
const card=(u,me)=>{const p=pvOf(u);return{n:u.nick,g:'pubg',role:u.role,lv:u.lv,at:u.at,mic:u.mic,about:u.about,c:col(u.id),look:u.look,on:can(u,me,'on')&&live.has(u.id)?1:0,pv:{st:p('st'),msg:p('msg'),inv:p('inv'),grp:p('grp')}}};

/* ---------- живая связь ---------- */
const live=new Map();
const emit=(uid,ev,d)=>{for(const s of live.get(uid)||[])s.write(`event: ${ev}\ndata: ${JSON.stringify(d)}\n\n`)};
const people=room=>all('SELECT uid FROM members WHERE room=?',room).map(x=>x.uid);
const hear=r=>r.kind==='pub'?[...live.keys()]:people(r.id).filter(u=>live.has(u));
const stir=(...ids)=>{for(const u of new Set(ids.flat()))emit(u,'sync',{})};
setInterval(()=>{for(const l of live.values())for(const s of l)s.write(': \n\n')},25e3).unref();
function open(q,s,me,h){need((live.get(me.id)||new Set).size<8,429,'slow');s.writeHead(200,{...h,'Content-Type':'text/event-stream; charset=utf-8','X-Accel-Buffering':'no'});s.write('retry: 3000\nevent: hi\ndata: {}\n\n');
 let l=live.get(me.id);if(!l)live.set(me.id,l=new Set);l.add(s);q.on('close',()=>{l.delete(s);if(!l.size&&live.get(me.id)===l)live.delete(me.id);run('UPDATE users SET seen=? WHERE id=?',now(),me.id)})}
/* сообщение в Telegram, если игрок не на сайте, привязал бота и сам включил уведомления */
const ping=(uid,o)=>{const u=user(uid),t=one(`SELECT sid FROM links WHERE uid=? AND svc='tg'`,uid);if(!bot||live.has(uid)||!t||!u.nt)return;bot('note',{tg:+t.sid,id:'n-'+tok(9),...o}).catch(e=>console.error('Telegram:',e.message))};

/* ---------- сессия ---------- */
const SEC=/^https:/.test(SELF)?'; Secure':'',CK=(v,age)=>`ryve=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${SEC}`;
const cook=q=>(/(?:^|;\s*)ryve=([\w-]{20,})/.exec(q.headers.cookie||'')||[])[1]||'';
const who=q=>{const k=cook(q);if(!k)return null;const s=one('SELECT * FROM sess WHERE h=? AND exp>?',sha(k),now());return s&&user(s.uid)||null};
const enter=uid=>{const k=tok(32);run('INSERT INTO sess(h,uid,exp) VALUES(?,?,?)',sha(k),uid,now()+30*DAY);return CK(k,30*DAY/1e3)};
const freeNick=s=>{let b=line(String(s||''),30).replace(/@.*$/,'').replace(/[^\p{L}\p{N}_.\-]/gu,'').replace(/^[^\p{L}\p{N}]+/u,'').slice(0,14);if(b.length<2||TAKEN.test(b))b='Игрок';for(let i=0;i<40;i++){const n=i?b+crypto.randomInt(10,99999):b;if(!byNick(n))return n}return'Игрок'+tok(6).replace(/\W/g,'')};
/* один аккаунт сервиса открывает один профиль. Привязанный к другому игроку не переносим */
function accept(svc,sid,n,shown,me){return tx(()=>{const l=one('SELECT * FROM links WHERE svc=? AND sid=?',svc,String(sid));
 if(me){need(!l||l.uid===me.id,409,'taken');run('DELETE FROM links WHERE uid=? AND svc=?',me.id,svc);run('INSERT INTO links(svc,sid,uid,n) VALUES(?,?,?,?)',svc,String(sid),me.id,line(shown||n,80));return me.id}
 if(l){need(!user(l.uid).ban,403,'ban');run('UPDATE links SET n=? WHERE svc=? AND sid=?',line(shown||n,80),svc,String(sid));return l.uid}
 const nick=freeNick(n),id=Number(run('INSERT INTO users(nick,low,c) VALUES(?,?,?)',nick,nick.toLowerCase(),now()).lastInsertRowid);run('INSERT INTO links(svc,sid,uid,n) VALUES(?,?,?,?)',svc,String(sid),id,line(shown||n,80));return id})}
const mails=new Map();
async function auth(q,s,u,m,b,c,h){
 if(m==='GET'&&b==='ways')return{mail:mailOn()||NEAR,tg:!!bot,svc:services()};
 if(m==='GET'&&b==='go'){slow(q,'auth',20);need(svcOn(c),404,'none');const me=u.searchParams.get('link')?who(q):null;need(!u.searchParams.get('link')||me,401,'login');const st=tok(18),cv=tok(40),at=/^#\/[\w\-/.%]{0,80}$/.test(u.searchParams.get('at')||'')?u.searchParams.get('at'):'#/home';
  run('INSERT INTO states(st,svc,cv,uid,at,c) VALUES(?,?,?,?,?,?)',st,c,cv,me?me.id:null,at,now());s.writeHead(303,{...h,Location:goUrl(c,st,cv,SELF+'/auth/back/'+c),'Set-Cookie':`ryve-st=${st}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600${SEC}`});s.end();return null}
 if(m==='GET'&&b==='back'){slow(q,'auth',20);const st=u.searchParams.get('state')||'',mine=(/(?:^|;\s*)ryve-st=([\w-]+)/.exec(q.headers.cookie||'')||[])[1],w=one('SELECT * FROM states WHERE st=?',st);run('DELETE FROM states WHERE st=?',st);
  const go=(at,x,ck=[])=>{s.writeHead(303,{...h,Location:PAGE+(x?'?vhod='+x:'')+at,'Set-Cookie':['ryve-st=; Path=/; Max-Age=0',...ck]});s.end();return null};
  if(!w||w.svc!==c||mine!==st||w.c<now()-6e5)return go('#/home','old');if(u.searchParams.get('error'))return go(w.at,'cancel');
  try{const x=await whoIs(c,u.searchParams,w.cv,SELF+'/auth/back/'+c,st);if(!x||!x.id)return go(w.at,'fail');const uid=accept(c,x.id,x.n,x.d,w.uid&&user(w.uid));return go(w.at,w.uid?'link':'ok',w.uid?[]:[enter(uid)])}catch(e){if(!(e instanceof Er))console.error('Вход '+c+':',e.message);return go(w.at,e instanceof Er?e.er:'fail')}}
 need(m==='POST',404,'none');const d=await body(q),me=d.link?who(q):null;need(!d.link||me,401,'login');
 if(b==='mail'){slow(q,'mail',6);const to=String(d.to||'').trim().toLowerCase();need(to.length<=80&&/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"'.]{2,}$/.test(to),400,'addr');need(mailOn()||NEAR,503,'net');
  const l=(mails.get(to)||[]).filter(t=>t>now()-36e5);need(!l.length||l.at(-1)<now()-(LIVE?6e4:0),429,'wait');need(l.length<6,429,'many');mails.set(to,[...l,now()]);if(mails.size>2e4)mails.clear();
  const t=tok(24),code=String(crypto.randomInt(1e5,1e6));run('INSERT INTO codes(t,svc,sid,n,h,c) VALUES(?,?,?,?,?,?)',t,'mail',to,to,sha(t+code),now());
  if(mailOn())try{await sendMail(to,'Код для входа: '+code,`Код для входа в RYVE ARENA: ${code}\n\nОн действует 10 минут. Никому его не сообщай, даже сотрудникам.\nЕсли это не ты, просто удали письмо.`)}catch(e){console.error('Почта:',e.message);throw new Er(503,'net')}
  return{t,...(mailOn()?{}:{code})}}
 if(b==='tg'){slow(q,'auth',20);need(bot,503,'net');const t=tok(18);run('INSERT INTO codes(t,svc,c) VALUES(?,?,?)',t,'tg',now());return{t,url:`https://t.me/${E.BOT_NAME}?start=in_${t}`}}
 if(b==='code'){slow(q,'code',20);const x=one('SELECT * FROM codes WHERE t=?',String(d.t||''));need(x&&x.c>now()-6e5,410,'old');need(x.try<5,410,'tries');need(x.h,409,'bot');
  if(!same(x.h,sha(x.t+String(d.c||'').replace(/\D/g,'')))){run('UPDATE codes SET try=try+1 WHERE t=?',x.t);throw new Er(400,'bad')}
  need(run('DELETE FROM codes WHERE t=?',x.t).changes,410,'old');const uid=accept(x.svc,x.sid,x.n,x.n,me);return me?{ok:1}:{ok:1,$ck:enter(uid)}}
 if(b==='logout'){const x=who(q);if(x)run(d.all?'DELETE FROM sess WHERE uid=?':'DELETE FROM sess WHERE h=?',d.all?x.id:sha(cook(q)));return{ok:1,$ck:CK('',0)}}
 throw new Er(404,'none')}

/* ---------- комнаты: команда, клан, группа, личная переписка ---------- */
const room=id=>one('SELECT * FROM rooms WHERE id=?',id),part=(id,uid)=>one('SELECT * FROM members WHERE room=? AND uid=?',id,uid);
const mineOf=(uid,kind)=>one('SELECT r.* FROM rooms r JOIN members m ON m.room=r.id WHERE m.uid=? AND r.kind=?',uid,kind);
const lead=p=>!!p&&(p.role==='own'||p.role==='adm');
const code=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.randomBytes(8),(b,i)=>(i===4?'-':'')+A[b&31]).join('')};
const em=x=>{const n=(v,m)=>Number.isInteger(v)&&v>=0&&v<m?v:0;x=x||{};return{s:n(x.s,12),m:n(x.m,60),c:n(x.c,12)}};
function meta(kind,d,old={},uid){const o={...old,em:d.em?em(d.em):old.em||em()};if(d.d!==undefined)o.d=line(d.d,120);
 if(d.lg!==undefined){need(!d.lg||one(`SELECT 1 x FROM files WHERE id=? AND uid=? AND k='logo'`,String(d.lg),uid)||d.lg===old.lg,400,'file');o.lg=d.lg||''}
 if(kind==='group')Object.assign(o,{wr:pick(d.wr,['all','adm'],o.wr||'all'),jn:pick(d.jn,['link','ask'],o.jn||'link')});
 if(kind==='clan')Object.assign(o,{tag:d.tag!==undefined?name(d.tag,2,5,'tag').toUpperCase():o.tag,lv:pick(d.lv,CLV,o.lv||CLV[0]),jn:pick(d.jn,['open','ask'],o.jn||'ask')});
 if(kind==='team')Object.assign(o,{need:pick(d.need,ROLES,o.need||ROLES[0]),lv:pick(d.lv,LV,o.lv||LV[1]),at:/^([01]\d|2[0-3]):[0-5]\d$/.test(d.at||'')?d.at:o.at||'20:00',mic:d.mic===undefined?o.mic||0:d.mic?1:0,open:d.open===undefined?o.open||0:d.open?1:0,ln:Array.isArray(d.ln)?d.ln.filter(x=>/^[a-z]{2}$/.test(x)).slice(0,6):o.ln||['ru']});
 return o}
const enterRoom=(r,uid,role='',pos='')=>{const n=one('SELECT COUNT(*) n FROM members WHERE room=?',r.id).n;need(n<MAX[r.kind],409,'full');if(OWN[r.kind]===1)need(!mineOf(uid,r.kind),409,'already');else need(one(`SELECT COUNT(*) n FROM members m JOIN rooms r ON r.id=m.room WHERE m.uid=? AND r.kind=?`,uid,r.kind).n<50,409,'many');
 run('INSERT OR IGNORE INTO members(room,uid,role,pos,rd,at) VALUES(?,?,?,?,?,?)',r.id,uid,role,pos,one('SELECT COALESCE(MAX(id),0) n FROM msgs WHERE room=?',r.id).n,now());run('DELETE FROM reqs WHERE room=? AND uid=?',r.id,uid);
 if(OWN[r.kind]===1)run(`DELETE FROM reqs WHERE uid=? AND room IN(SELECT id FROM rooms WHERE kind=?)`,uid,r.kind)};
function make(me,d){const k=pick(d.kind,['team','clan','group'],'');need(k,400,'kind');const n=name(d.n,2,k==='group'?30:20);
 return tx(()=>{if(k!=='group')need(!one('SELECT 1 x FROM rooms WHERE kind=? AND low=?',k,n.toLowerCase()),409,'busy');need(one(`SELECT COUNT(*) n FROM members m JOIN rooms r ON r.id=m.room WHERE m.uid=? AND m.role='own' AND r.kind=?`,me.id,k).n<OWN[k],409,k==='group'?'many':'already');
  const id={team:'t-',clan:'m-',group:'gr-'}[k]+tok(8).replace(/[-_]/g,'x').toLowerCase();run('INSERT INTO rooms(id,kind,n,low,meta,code,c) VALUES(?,?,?,?,?,?,?)',id,k,n,n.toLowerCase(),JSON.stringify(meta(k,d,{},me.id)),code(),now());enterRoom(room(id),me.id,'own',k==='team'?'Капитан':'');return room(id)})}
const logo=(o,inside)=>{const f=o.lg&&one('SELECT * FROM files WHERE id=?',o.lg);return f?f.st===1?{img:'/files/'+f.id}:inside?{lg0:f.st}:{}:{}};
/* то, что видно о комнате снаружи и изнутри */
function face(r,me,full){const o=J(r.meta),p=me&&part(r.id,me),l=all('SELECT m.*,u.nick FROM members m JOIN users u ON u.id=m.uid WHERE m.room=? ORDER BY m.at',r.id);
 return{id:r.id,kind:r.kind,n:r.n,...o,lg:undefined,...logo(o,lead(p)),cnt:l.length,max:MAX[r.kind]||0,m:(full||p||r.kind!=='group'?l:[]).map(x=>[x.nick,x.role,x.pos,col(x.uid)]),
  ...(p?{role:p.role,mute:p.mute,pin:r.pin||0,...(r.kind!=='team'||lead(p)?{code:r.code}:{})}:{}),...(lead(p)?{rq:all(`SELECT u.nick FROM reqs q JOIN users u ON u.id=q.uid WHERE q.room=? AND q.k='ask' ORDER BY q.at`,r.id).map(x=>x.nick),iv:all(`SELECT u.nick FROM reqs q JOIN users u ON u.id=q.uid WHERE q.room=? AND q.k='inv'`,r.id).map(x=>x.nick)}:{}),
  ...(me&&!p?{ask:(one('SELECT k FROM reqs WHERE room=? AND uid=?',r.id,me)||{}).k||''}:{})}}
const wipe=id=>{for(const f of all('SELECT id FROM files WHERE room=?',id))fs.rm(path.join(FILES,f.id),()=>0);run('DELETE FROM files WHERE room=?',id);run('DELETE FROM rx WHERE mid IN(SELECT id FROM msgs WHERE room=?)',id);run('DELETE FROM votes WHERE mid IN(SELECT id FROM msgs WHERE room=?)',id);for(const t of['msgs','members','reqs','shares'])run(`DELETE FROM ${t} WHERE room=?`,id);run('DELETE FROM rooms WHERE id=?',id)};
function leave(r,uid){const p=part(r.id,uid);if(!p)return;run('DELETE FROM members WHERE room=? AND uid=?',r.id,uid);if(p.role!=='own')return;
 const next=one(`SELECT uid FROM members WHERE room=? ORDER BY role='adm' DESC,at LIMIT 1`,r.id);if(!next)return wipe(r.id);run(`UPDATE members SET role='own'${r.kind==='team'?",pos='Капитан'":''} WHERE room=? AND uid=?`,r.id,next.uid)}

async function rooms(q,u,m,me,id,act){
 if(m==='GET'&&!id){slow(q,'list',120);const k=pick(u.searchParams.get('kind'),['team','clan'],'team'),s=line(u.searchParams.get('q')||'',30).toLowerCase(),after=+u.searchParams.get('after')||now()*2;
  const l=all(`SELECT * FROM rooms WHERE kind=? AND c<? AND (?='' OR instr(low,?)>0) ${k==='team'?"AND json_extract(meta,'$.open')=1":''} ORDER BY c DESC LIMIT 25`,k,after,s,s);return{l:l.slice(0,24).map(r=>face(r,me&&me.id)),next:l.length>24?l[23].c:0}}
 if(m==='GET'&&id==='code'){slow(q,'join',30);const r=one('SELECT * FROM rooms WHERE code=?',String(act||'').toUpperCase());need(r,404,'none');return face(r,me&&me.id,1)}
 need(me,401,'login');
 if(m==='POST'&&!id){slow(q,'make',10);const r=make(me,await body(q));stir(me.id);return face(r,me.id)}
 if(m==='POST'&&id==='code'){slow(q,'join',30);const r=one('SELECT * FROM rooms WHERE code=?',String(act||'').toUpperCase());need(r,404,'none');if(part(r.id,me.id))return{st:'in',id:r.id};return join(r,me,1)}
 const r=room(id);need(r&&r.kind!=='dm'&&r.kind!=='pub'||r&&['msg','msgs','read','typing','mute','pin','accept','hide'].includes(act),404,'none');const p=part(r.id,me.id),pub=r.kind==='pub';
 if(m==='GET'&&!act){need(r.kind!=='group'||p,404,'none');return face(r,me.id)}
 if(m==='GET'&&act==='msgs'){need(p||pub,404,'none');return{l:feed(r,me.id,+u.searchParams.get('before')||0,50)}}
 need(m==='POST',404,'none');const d=await body(q);
 if(act==='join')return join(r,me,0);
 if(act==='unask'){run(`DELETE FROM reqs WHERE room=? AND uid=?`,r.id,me.id);stir(people(r.id));return{ok:1}}
 need(p||pub,404,'none');
 if(act==='msg')return send(q,r,me,p,d);
 if(act==='read'){const mid=Math.min(+d.id||0,one('SELECT COALESCE(MAX(id),0) n FROM msgs WHERE room=?',r.id).n);if(pub&&!p)run('INSERT OR IGNORE INTO members(room,uid,rd,at) VALUES(?,?,?,?)',r.id,me.id,mid,now());run('UPDATE members SET rd=MAX(rd,?) WHERE room=? AND uid=?',mid,r.id,me.id);if(!pub)for(const x of people(r.id))if(x!==me.id)emit(x,'read',{room:r.id,id:mid});return{ok:1}}
 if(act==='typing'){need(!mutedIn(r,me,p),403,'write');for(const x of hear(r))if(x!==me.id&&!isBl(x,me.id))emit(x,'typing',{room:r.id,n:me.nick});return{ok:1}}
 if(act==='mute'){if(pub&&!p)run('INSERT OR IGNORE INTO members(room,uid,at) VALUES(?,?,?)',r.id,me.id,now());run('UPDATE members SET mute=? WHERE room=? AND uid=?',d.on?1:0,r.id,me.id);return{ok:1}}
 if(act==='accept'){run('UPDATE members SET ok=1 WHERE room=? AND uid=?',r.id,me.id);stir(me.id);return{ok:1}}
 if(act==='hide'){need(r.kind==='dm',400,'kind');tx(()=>wipe(r.id));stir(me.id);return{ok:1}}
 if(act==='pin'){need(r.kind==='dm'||lead(p),403,'role');const x=d.id&&one('SELECT id FROM msgs WHERE id=? AND room=?',+d.id,r.id);need(!d.id||x,404,'none');run('UPDATE rooms SET pin=? WHERE id=?',x?x.id:null,r.id);stir(hear(r));return{ok:1}}
 if(act==='leave'){tx(()=>leave(r,me.id));stir(me.id,people(r.id));return{ok:1}}
 need(lead(p),403,'role');const t=d.n!==undefined&&act!=='set'?their(d.n):null,tp=t&&part(r.id,t.id);
 if(act==='set'){need(p.role==='own',403,'role');const n=d.n!==undefined?name(d.n,2,r.kind==='group'?30:20):r.n;if(r.kind!=='group')need(!one('SELECT 1 x FROM rooms WHERE kind=? AND low=? AND id<>?',r.kind,n.toLowerCase(),r.id),409,'busy');run('UPDATE rooms SET n=?,low=?,meta=?,code=? WHERE id=?',n,n.toLowerCase(),JSON.stringify(meta(r.kind,d,J(r.meta),me.id)),d.code?code():r.code,r.id);stir(people(r.id));return face(room(r.id),me.id)}
 if(act==='drop'){need(p.role==='own',403,'role');const l=people(r.id);tx(()=>wipe(r.id));stir(l);return{ok:1}}
 need(t,400,'n');
 if(act==='invite'){slow(q,'inv',40);need(!tp,409,'already');need(can(t,me.id,r.kind==='team'?'inv':'grp'),403,'closed');const was=one('SELECT * FROM reqs WHERE room=? AND uid=?',r.id,t.id);if(was&&was.k==='ask')tx(()=>enterRoom(r,t.id));else run(`INSERT OR REPLACE INTO reqs(room,uid,by,k,at) VALUES(?,?,?,'inv',?)`,r.id,t.id,me.id,now());
  stir(t.id,people(r.id));ping(t.id,{kind:'invite',text:`${me.nick} зовёт тебя: ${r.kind==='team'?'команда':r.kind==='clan'?'клан':'группа'} «${r.n}»`,url:PAGE+'#/chat'});return{ok:1}}
 if(act==='req'){const x=one(`SELECT * FROM reqs WHERE room=? AND uid=? AND k='ask'`,r.id,t.id);need(x,404,'none');if(d.ok)tx(()=>enterRoom(r,t.id));else run('DELETE FROM reqs WHERE room=? AND uid=?',r.id,t.id);stir(t.id,people(r.id));return{ok:1}}
 need(tp&&t.id!==me.id,404,'none');
 if(act==='kick'){need(p.role==='own'||!tp.role,403,'role');run('DELETE FROM members WHERE room=? AND uid=?',r.id,t.id);stir(t.id,people(r.id));return{ok:1}}
 if(act==='role'){need(p.role==='own',403,'role');if(d.role==='own')tx(()=>{run(`UPDATE members SET role='adm',pos=CASE pos WHEN 'Капитан' THEN 'Штурмовик' ELSE pos END WHERE room=? AND uid=?`,r.id,me.id);run(`UPDATE members SET role='own'${r.kind==='team'?",pos='Капитан'":''} WHERE room=? AND uid=?`,r.id,t.id)});else if(d.pos!==undefined)run('UPDATE members SET pos=? WHERE room=? AND uid=?',pick(d.pos,ROLES,''),r.id,t.id);else run('UPDATE members SET role=? WHERE room=? AND uid=?',d.role==='adm'?'adm':'',r.id,t.id);stir(people(r.id));return{ok:1}}
 throw new Er(404,'none')}
function join(r,me,byCode){need(['team','clan','group'].includes(r.kind),404,'none');const o=J(r.meta),x=one('SELECT * FROM reqs WHERE room=? AND uid=?',r.id,me.id);need(!part(r.id,me.id),409,'already');need(r.kind!=='group'||byCode||x,404,'none');
 const free=x&&x.k==='inv'||r.kind==='team'&&byCode||r.kind==='clan'&&o.jn==='open'||r.kind==='group'&&byCode&&o.jn==='link';
 if(free)tx(()=>enterRoom(r,me.id,'',r.kind==='team'?me.role==='Капитан'?'Штурмовик':me.role:''));else{if(OWN[r.kind]===1)need(!mineOf(me.id,r.kind),409,'already');need(one(`SELECT COUNT(*) n FROM reqs WHERE uid=? AND k='ask'`,me.id).n<10,409,'many');run(`INSERT OR REPLACE INTO reqs(room,uid,by,k,at) VALUES(?,?,?,'ask',?)`,r.id,me.id,me.id,now())}
 stir(me.id,people(r.id));return{st:free?'in':'ask',id:r.id}}

/* ---------- сообщения ---------- */
const mv=(m,me)=>{const x=J(m.x),r=all('SELECT e,COUNT(*) n FROM rx WHERE mid=? AND uid<>? GROUP BY e',m.id,me),my=one('SELECT e FROM rx WHERE mid=? AND uid=?',m.id,me),o={id:m.id,by:(user(m.uid)||{nick:'Удалён'}).nick,own:m.uid===me?1:0,t:m.t,ts:m.ts,...x};if(m.re)o.re=m.re;if(m.ed)o.e=1;if(r.length)o.rx=Object.fromEntries(r.map(y=>[y.e,y.n]));if(my)o.my=my.e;
 if(x.poll){o.poll={...x.poll,n:x.poll.o.map((_,i)=>one('SELECT COUNT(*) n FROM votes WHERE mid=? AND i=? AND uid<>?',m.id,i,me).n)};const v=one('SELECT i FROM votes WHERE mid=? AND uid=?',m.id,me);if(v)o.vt=v.i}return o};
const hid=me=>all('SELECT b FROM blocks WHERE a=?',me).map(x=>x.b);
function feed(r,me,before,n){const h=r.kind==='dm'?[]:hid(me);return all(`SELECT * FROM msgs WHERE room=? AND (?=0 OR id<?) ORDER BY id DESC LIMIT ?`,r.id,before,before,n).filter(m=>!h.includes(m.uid)).reverse().map(m=>mv(m,me))}
const other=(r,me)=>people(r.id).find(x=>x!==me);
/* почему сейчас нельзя писать */
function mutedIn(r,me,p){if(me.ban)return'ban';if(r.kind==='group'&&J(r.meta).wr==='adm'&&!lead(p))return'write';if(r.kind!=='dm')return'';const o=other(r,me.id),t=o&&user(o);if(!t)return'nouser';if(isBl(o,me.id)||isBl(me.id,o))return'closed';
 const spoke=!!one('SELECT 1 x FROM msgs WHERE room=? AND uid=? LIMIT 1',r.id,o)||part(r.id,o).ok;if(!spoke&&!own(o,me.id)){if(!can(t,me.id,'msg'))return'closed';if(one('SELECT COUNT(*) n FROM msgs WHERE room=? AND uid=?',r.id,me.id).n>=3)return'wait'}return''}
const HASH=/^#\/[\w\-/.%~:]{1,160}$/;
function extra(d,r,me){const x={};
 if(d.img){need(Array.isArray(d.img)&&d.img.length<=4,400,'file');x.img=d.img.map(String)}if(d.voc)x.voc={k:String(d.voc.k),d:Math.min(300,Math.max(0,+d.voc.d||0)),w:(Array.isArray(d.voc.w)?d.voc.w:[]).slice(0,48).map(v=>Math.min(100,Math.max(0,Math.round(+v)||0)))};
 for(const f of[...(x.img||[]),...(x.voc?[x.voc.k]:[])]){const y=one('SELECT * FROM files WHERE id=?',f);need(y&&y.k==='chat'&&(y.uid===me.id&&(!y.room||y.room===r.id)||y.room&&part(y.room,me.id)),400,'file')}
 if(d.stk)x.stk=/^[\w-]{1,24}$/.test(d.stk)?d.stk:need(0,400,'stk');if(d.cup)x.cup=/^[\w-]{1,64}$/.test(d.cup)?d.cup:need(0,400,'cup');if(d.iv)x.iv=Array.isArray(d.iv)&&d.iv.length===2&&d.iv.every(v=>/^[\w-]{1,64}$/.test(v))?d.iv:need(0,400,'iv');
 if(d.go){need(Array.isArray(d.go)&&HASH.test(d.go[1]||''),400,'go');x.go=[line(d.go[0],30)||'Открыть',d.go[1]]}if(d.fw)x.fw=line(d.fw,30);
 if(d.poll){const o=(Array.isArray(d.poll.o)?d.poll.o:[]).map(v=>line(v,60)).filter(Boolean).slice(0,4),t=line(d.poll.q,120);need(t&&o.length>1,400,'poll');x.poll={q:t,o}}return x}
const bursts=new Map();setInterval(()=>bursts.clear(),6e4).unref();
function send(q,r,me,p,d){const why=mutedIn(r,me,p);need(!why,403,why);const c=(bursts.get(me.id)||0)+1;bursts.set(me.id,c);need(c<=(r.kind==='pub'?12:40),429,'slow');
 const t=clean(d.t,4000),x=extra(d,r,me),re=d.re&&one('SELECT id FROM msgs WHERE id=? AND room=?',+d.re,r.id);need(t||Object.keys(x).some(k=>k!=='fw'),400,'empty');
 const id=tx(()=>{const id=Number(run('INSERT INTO msgs(room,uid,t,x,re,ts) VALUES(?,?,?,?,?,?)',r.id,me.id,t,JSON.stringify(x),re?re.id:null,now()).lastInsertRowid);for(const f of[...(x.img||[]),...(x.voc?[x.voc.k]:[])])run('UPDATE files SET room=? WHERE id=? AND room IS NULL',r.id,f);
  /* пересланный файл лежит в другой комнате: отдельная запись открывает его и участникам этой */
  for(const f of[...(x.img||[]),...(x.voc?[x.voc.k]:[])])run('INSERT OR IGNORE INTO shares(f,room) VALUES(?,?)',f,r.id);
  run('UPDATE members SET rd=?,ok=1 WHERE room=? AND uid=?',id,r.id,me.id);return id});
 const m=one('SELECT * FROM msgs WHERE id=?',id);for(const u of hear(r))if(r.kind==='dm'||!isBl(u,me.id))emit(u,'msg',{room:r.id,m:mv(m,u)});
 if(r.kind==='dm'){const o=other(r,me.id);if(one('SELECT COUNT(*) n FROM msgs WHERE room=?',r.id).n===1)stir(o,me.id);const op=part(r.id,o);if(!op.mute&&!live.has(o)&&!one('SELECT 1 x FROM msgs WHERE room=? AND uid=? AND id<>? AND id>? LIMIT 1',r.id,me.id,id,op.rd))ping(o,{kind:'message',text:`${me.nick} пишет тебе на сайте`,url:PAGE+'#/chat/dm-'+encodeURIComponent(me.nick)})}
 return mv(m,me.id)}
async function msg(q,m,me,id,act){need(me,401,'login');need(m==='POST',404,'none');const d=await body(q),x=one('SELECT * FROM msgs WHERE id=?',+id),r=x&&room(x.room),p=r&&part(r.id,me.id);need(x&&(p||r.kind==='pub'),404,'none');
 const all_=()=>{const y=one('SELECT * FROM msgs WHERE id=?',x.id);for(const u of hear(r))emit(u,'msg',{room:r.id,m:mv(y,u)});return mv(y,me.id)};
 if(act==='del'){need(x.uid===me.id||lead(p)&&r.kind!=='dm'||ADM.has(me.low),403,'role');tx(()=>{run('DELETE FROM rx WHERE mid=?',x.id);run('DELETE FROM votes WHERE mid=?',x.id);run('DELETE FROM msgs WHERE id=?',x.id);run('UPDATE rooms SET pin=NULL WHERE id=? AND pin=?',r.id,x.id)});for(const u of hear(r))emit(u,'gone',{room:r.id,id:x.id});return{ok:1}}
 const why=mutedIn(r,me,p);need(!why||why==='wait'||why==='write'&&act!=='edit',403,why);
 if(act==='edit'){need(x.uid===me.id&&x.ts>now()-2*DAY,403,'role');const t=clean(d.t,4000);need(t,400,'empty');run('UPDATE msgs SET t=?,ed=1 WHERE id=?',t,x.id);return all_()}
 slow(q,'rx',120);
 if(act==='rx'){if(!d.e)run('DELETE FROM rx WHERE mid=? AND uid=?',x.id,me.id);else{need(['👍','❤️','🔥','😂','😮','😢','👏'].includes(d.e),400,'e');run('INSERT OR REPLACE INTO rx(mid,uid,e) VALUES(?,?,?)',x.id,me.id,d.e)}return all_()}
 if(act==='vote'){const o=J(x.x).poll;need(o,400,'poll');if(d.i===null||d.i===undefined)run('DELETE FROM votes WHERE mid=? AND uid=?',x.id,me.id);else{need(Number.isInteger(d.i)&&o.o[d.i]!==undefined,400,'poll');run('INSERT OR REPLACE INTO votes(mid,uid,i) VALUES(?,?,?)',x.id,me.id,d.i)}return all_()}
 throw new Er(404,'none')}

/* ---------- файлы: только картинки и голос, тип смотрим по содержимому ---------- */
const kindOf=b=>{const s=b.subarray(0,16);if(s[0]===0xff&&s[1]===0xd8&&s[2]===0xff)return'image/jpeg';if(s.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return'image/png';if(s.toString('latin1',0,4)==='RIFF'&&s.toString('latin1',8,12)==='WEBP')return'image/webp';if(s.readUInt32BE(0)===0x1a45dfa3)return'audio/webm';if(s.toString('latin1',4,8)==='ftyp')return'audio/mp4';if(s.toString('latin1',0,4)==='OggS')return'audio/ogg';return''};
async function files(q,s,u,m,me,id,h){
 if(m==='GET'){const f=/^[\w-]{20,40}$/.test(id||'')&&one('SELECT * FROM files WHERE id=?',id);need(f,404,'none');
  if(f.k==='logo')need(f.st===1||me&&f.uid===me.id||E.ADMIN_KEY&&same(E.ADMIN_KEY,bearer(q)),404,'none');else need(me&&(f.uid===me.id||all('SELECT room FROM shares WHERE f=?',f.id).some(x=>(room(x.room)||{}).kind==='pub'||part(x.room,me.id))),404,'none');
  s.writeHead(200,{...h,'Content-Type':f.ty,'Cache-Control':'private, max-age=86400','Content-Security-Policy':"default-src 'none'; sandbox",'Content-Disposition':'inline'});fs.createReadStream(path.join(FILES,f.id)).on('error',()=>s.destroy()).pipe(s);return null}
 need(me&&!me.ban,401,'login');need(m==='POST'&&q.headers['x-ryve']==='1',404,'none');slow(q,'file',30);const l=[];let n=0;for await(const c of q){n+=c.length;need(n<=5e6,413,'big');l.push(c)}const b=Buffer.concat(l);need(b.length>32,400,'file');const ty=kindOf(b),k=u.searchParams.get('k')==='logo'?'logo':'chat';need(ty&&(k!=='logo'||/^image/.test(ty)),415,'file');
 need(one('SELECT COUNT(*) n FROM files WHERE uid=? AND c>?',me.id,now()-DAY).n<200,429,'many');const f=tok(18);await fs.promises.writeFile(path.join(FILES,f),b,{flag:'wx'});run('INSERT INTO files(id,uid,k,ty,st,c) VALUES(?,?,?,?,?,?)',f,me.id,k,ty,k==='logo'?0:1,now());if(k==='logo')alert&&alert('logo-'+f.slice(0,12),`Новый логотип на проверке, игрок ${me.nick}.`);return{id:f}}
/* файлы, которые загрузили, но не отправили */
setInterval(()=>{for(const f of all(`SELECT id FROM files WHERE k='chat' AND room IS NULL AND c<?`,now()-DAY)){fs.rm(path.join(FILES,f.id),()=>0);run('DELETE FROM files WHERE id=?',f.id)}run('DELETE FROM sess WHERE exp<?',now());run('DELETE FROM codes WHERE c<?',now()-36e5);run('DELETE FROM states WHERE c<?',now()-36e5)},36e5).unref();

/* ---------- снимок для сайта ---------- */
/* обращения в поддержку: ответ приходит из бота сотрудников или через /admin/tickets */
const tkOf=id=>all('SELECT * FROM tickets WHERE uid=? ORDER BY u DESC LIMIT 50',id).map(t=>({id:'T-'+(1000+t.id),topic:t.topic,o:t.o||'',st:t.st?'open':'done',un:t.un,ms:all('SELECT st,t,c FROM tmsgs WHERE tid=? ORDER BY id',t.id).map(m=>[m.st,m.t,m.c])}));
const tkId=s=>{const m=/^T-(\d{4,9})$/.exec(String(s||'').trim().toUpperCase());return m?+m[1]-1000:0};
function tkAdd(t,st,x){run('INSERT INTO tmsgs(tid,st,t,c) VALUES(?,?,?,?)',t.id,st,x,now());run('UPDATE tickets SET u=?,st=1,un=? WHERE id=?',now(),st,t.id)}
function tkReply(id,x){const t=one('SELECT * FROM tickets WHERE id=?',tkId(id));need(t,404,'none');const m=clean(x,2000).trim();need(m,400,'empty');tkAdd(t,1,m);stir([t.uid]);ping(t.uid,{kind:'message',text:'Ответ поддержки по обращению T-'+(1000+t.id),url:PAGE+'#/help/t/T-'+(1000+t.id)});return{ok:1}}
function sync(me){const id=me.id,rs=all(`SELECT r.* FROM rooms r JOIN members m ON m.room=r.id WHERE m.uid=? AND r.kind<>'pub' ORDER BY r.c`,id),names=new Map(),see=x=>{if(x&&!names.has(x.id)&&x.id!==id)names.set(x.id,x)};
 const fr=all('SELECT * FROM friends WHERE a=? OR b=?',id,id).map(f=>{const o=user(f.a===id?f.b:f.a);see(o);return[o.nick,f.ok?'y':f.a===id?'s':'in']});
 for(const r of rs)for(const x of people(r.id))see(user(x));
 for(const x of all('SELECT * FROM users WHERE look=1 AND ban=0 AND id<>? ORDER BY seen DESC LIMIT 60',id))if(can(x,id,'prof'))see(x);
 const chats=[...rs,...Object.keys(PUB).map(room)].map(r=>{const p=part(r.id,id),l=feed(r,id,0,50),o=r.kind==='dm'&&other(r,id),op=o&&part(r.id,o);if(r.kind==='pub')l.forEach(m=>see(byNick(m.by)));return{room:r.id,kind:r.kind,n:o?user(o).nick:r.n,l,rd:op?op.rd:r.kind==='pub'?0:one('SELECT COALESCE(MAX(rd),0) n FROM members WHERE room=? AND uid<>?',r.id,id).n,un:p||r.kind!=='pub'?one('SELECT COUNT(*) n FROM msgs WHERE room=? AND id>? AND uid<>?',r.id,p?p.rd:0,id).n:0,mute:p?p.mute:0,pin:r.pin||0,...(o?{ask:!p.ok&&!own(id,o)&&!l.some(m=>m.own)?1:0}:{})}}).filter(c=>c.kind!=='dm'||c.l.length);
 return{me:{n:me.nick,fresh:me.fresh,pid:me.pid||'',role:me.role,lv:me.lv,at:me.at,mic:me.mic,about:me.about,look:me.look,nt:me.nt,pv:J(me.pv),ban:me.ban,adm:ADM.has(me.low)?1:0,links:Object.fromEntries(all('SELECT svc,n,sid FROM links WHERE uid=?',id).map(l=>[l.svc,{n:l.n,id:l.sid}]))},
  tickets:tkOf(id),friends:fr,blocks:hid(id).map(x=>user(x).nick),rooms:rs.filter(r=>r.kind!=='dm').map(r=>face(r,id)),chats,
  invites:all(`SELECT q.room,u.nick FROM reqs q JOIN users u ON u.id=q.by WHERE q.uid=? AND q.k='inv'`,id).map(x=>({by:x.nick,room:face(room(x.room),id,1)})),
  asks:all(`SELECT room FROM reqs WHERE uid=? AND k='ask'`,id).map(x=>x.room),
  players:[...names.values()].slice(0,300).map(x=>card(x,id)),teams:all(`SELECT * FROM rooms WHERE kind='team' AND json_extract(meta,'$.open')=1 ORDER BY c DESC LIMIT 60`).map(r=>face(r,id)),clans:all(`SELECT * FROM rooms WHERE kind='clan' ORDER BY c DESC LIMIT 60`).map(r=>face(r,id))}}
const guestView=()=>({me:null,players:all('SELECT * FROM users WHERE look=1 AND ban=0 ORDER BY seen DESC LIMIT 60').filter(x=>can(x,0,'prof')).map(x=>card(x,0)),teams:all(`SELECT * FROM rooms WHERE kind='team' AND json_extract(meta,'$.open')=1 ORDER BY c DESC LIMIT 60`).map(r=>face(r,0)),clans:all(`SELECT * FROM rooms WHERE kind='clan' ORDER BY c DESC LIMIT 60`).map(r=>face(r,0))});

/* ---------- профиль ---------- */
async function meSet(q,me,act){const d=await body(q);
 if(act==='link'){need(/^[a-z]{2,8}$/.test(d.svc||''),400,'svc');return tx(()=>{const l=all('SELECT svc FROM links WHERE uid=?',me.id);need(l.length>1,409,'last');run('DELETE FROM links WHERE uid=? AND svc=?',me.id,d.svc);return{ok:1}})}
 /* профиль и переписка удаляются совсем, команда и клан переходят следующему участнику */
 if(act==='delete'){need(String(d.nick||'').trim().toLowerCase()===me.low,400,'nick');const near=all('SELECT DISTINCT n.uid FROM members m JOIN members n ON n.room=m.room WHERE m.uid=?',me.id).map(x=>x.uid);tx(()=>{for(const r of all('SELECT r.* FROM rooms r JOIN members m ON m.room=r.id WHERE m.uid=?',me.id))r.kind==='dm'?wipe(r.id):leave(r,me.id);
   for(const f of all('SELECT id FROM files WHERE uid=?',me.id)){fs.rm(path.join(FILES,f.id),()=>0);run('DELETE FROM shares WHERE f=?',f.id)}run('DELETE FROM rx WHERE uid=? OR mid IN(SELECT id FROM msgs WHERE uid=?)',me.id,me.id);run('DELETE FROM votes WHERE uid=? OR mid IN(SELECT id FROM msgs WHERE uid=?)',me.id,me.id);
   for(const t of['msgs','files','links','sess','reqs','members','reports'])run(`DELETE FROM ${t} WHERE uid=?`,me.id);run('DELETE FROM tmsgs WHERE tid IN(SELECT id FROM tickets WHERE uid=?)',me.id);run('DELETE FROM tickets WHERE uid=?',me.id);run('DELETE FROM friends WHERE a=? OR b=?',me.id,me.id);run('DELETE FROM blocks WHERE a=? OR b=?',me.id,me.id);run('DELETE FROM users WHERE id=?',me.id)});stir(near);return{ok:1,$ck:CK('',0)}}
 need(!act,404,'none');const o={};
 if(d.nick!==undefined){const n=name(d.nick,2,16,'nick');const x=byNick(n);need(!x||x.id===me.id,409,'busy');Object.assign(o,{nick:n,low:n.toLowerCase(),fresh:0})}
 if(d.pid!==undefined){const v=String(d.pid||'');need(!v||/^\d{5,12}$/.test(v),400,'pid');need(!v||!one('SELECT 1 x FROM users WHERE pid=? AND id<>?',v,me.id),409,'pidbusy');o.pid=v||null}
 if(d.role!==undefined)o.role=pick(d.role,ROLES,me.role);if(d.lv!==undefined)o.lv=pick(d.lv,LV,me.lv);if(/^([01]\d|2[0-3]):[0-5]\d$/.test(d.at||''))o.at=d.at;if(d.about!==undefined)o.about=line(d.about,160);for(const k of['mic','look','nt'])if(d[k]!==undefined)o[k]=d[k]?1:0;
 if(d.pv!==undefined){const p={};for(const k of PVK)if(PVV.includes((d.pv||{})[k]))p[k]=d.pv[k];o.pv=JSON.stringify(p)}
 const k=Object.keys(o);if(k.length)run(`UPDATE users SET ${k.map(x=>x+'=?').join(',')} WHERE id=?`,...k.map(x=>o[x]),me.id);
 if(o.nick)stir(all('SELECT DISTINCT n.uid FROM members m JOIN members n ON n.room=m.room WHERE m.uid=?',me.id).map(x=>x.uid));stir(me.id);return{ok:1}}

/* ---------- запросы ---------- */
const MINE_=new Set(['auth','sync','live','me','players','friends','blocks','rooms','dm','msgs','files','report','bot','users','tickets']);
async function route(q,s,u,p,h){const m=q.method,[a,b,c]=p;if(!MINE_.has(a)&&!(a==='admin'&&['reports','logos','users','tickets'].includes(b)))return undefined;
 /* запрос с чужой страницы не проходит, даже если браузер приложил вход */
 if(m!=='GET'&&a!=='bot'&&a!=='admin')need(!q.headers.origin||q.headers.origin===ORIGIN||q.headers.origin===new URL(SELF).origin,403,'origin');
 if(m!=='GET'&&a!=='files'&&a!=='bot')need(/^application\/json/.test(q.headers['content-type']||''),415,'json');
 if(a==='auth')return auth(q,s,u,m,b,c,h);
 if(a==='bot'){need((E.BOT_SECRET||'').length>=16&&same(q.headers['x-ryve-secret']||'',E.BOT_SECRET),404,'none');return botApi(q,m,b)}
 if(a==='admin'){slow(q,'adm',60);need(E.ADMIN_KEY&&same(E.ADMIN_KEY,bearer(q)),404,'none');return admin(q,m,b,c)}
 const me=who(q);if(a==='files')return files(q,s,u,m,me,b,h);
 if(a==='sync'&&m==='GET'){slow(q,'sync',400);return me?sync(me):guestView()}
 if(a==='rooms')return rooms(q,u,m,me,b,c);
 if(a==='players'&&m==='GET'){slow(q,'list',120);if(b){const x=byNick(decodeURIComponent(b));need(x&&can(x,me&&me.id,'prof'),404,'nouser');return card(x,me&&me.id)}const t=line(u.searchParams.get('q')||'',16).toLowerCase();need(t.length>1,400,'q');return{l:all('SELECT * FROM users WHERE instr(low,?)>0 AND ban=0 ORDER BY seen DESC LIMIT 40',t).filter(x=>can(x,me&&me.id,'prof')).slice(0,20).map(x=>card(x,me&&me.id))}}
 need(me,401,'login');
 if(a==='live'&&m==='GET'){open(q,s,me,h);return null}
 if(a==='me'&&m==='POST'){slow(q,'me',60);return meSet(q,me,b)}
 if(a==='msgs')return msg(q,m,me,b,c);
 need(m==='POST',404,'none');const d=await body(q);
 if(a==='friends'){slow(q,'fr',60);const t=their(d.n);need(t.id!==me.id,400,'self');const x=one('SELECT * FROM friends WHERE a=? AND b=? OR a=? AND b=?',me.id,t.id,t.id,me.id);
  if(d.do==='del'){if(x)run('DELETE FROM friends WHERE a=? AND b=?',x.a,x.b)}else{need(!isBl(t.id,me.id)&&!isBl(me.id,t.id),403,'closed');if(!x)run('INSERT INTO friends(a,b) VALUES(?,?)',me.id,t.id);else if(x.b===me.id)run('UPDATE friends SET ok=1 WHERE a=? AND b=?',x.a,x.b)}stir(me.id,t.id);return{ok:1}}
 if(a==='blocks'){const t=their(d.n);need(t.id!==me.id,400,'self');if(d.on){run('INSERT OR IGNORE INTO blocks(a,b) VALUES(?,?)',me.id,t.id);run('DELETE FROM friends WHERE a=? AND b=? OR a=? AND b=?',me.id,t.id,t.id,me.id);run(`DELETE FROM reqs WHERE uid=? AND by=? AND k='inv'`,me.id,t.id)}else run('DELETE FROM blocks WHERE a=? AND b=?',me.id,t.id);stir(me.id);return{ok:1}}
 if(a==='dm'){slow(q,'dm',30);const t=their(d.n);need(t.id!==me.id,400,'self');const id=`d-${Math.min(me.id,t.id)}-${Math.max(me.id,t.id)}`;if(!room(id)){need(!me.ban&&!isBl(me.id,t.id)&&can(t,me.id,'msg'),403,'closed');tx(()=>{run(`INSERT INTO rooms(id,kind,n,low,c) VALUES(?,'dm','','',?)`,id,now());run('INSERT INTO members(room,uid,at) VALUES(?,?,?)',id,me.id,now());run('INSERT INTO members(room,uid,ok,at) VALUES(?,?,?,?)',id,t.id,own(t.id,me.id)?1:0,now())})}return{room:id}}
 if(a==='tickets'){slow(q,'tk',20);const x=clean(d.m,2000).trim();if(!b){need(['shop','arena','acc'].includes(d.topic)||/^[a-z]{2,10}$/.test(d.topic||''),400,'topic');need(x,400,'empty');need(one('SELECT COUNT(*) n FROM tickets WHERE uid=? AND st=1',me.id).n<10,409,'many');const id=+run('INSERT INTO tickets(uid,topic,o,c,u) VALUES(?,?,?,?,?)',me.id,d.topic,line(d.o,40),now(),now()).lastInsertRowid;tkAdd({id},0,x);alert&&alert('tk-'+id,`Обращение T-${1000+id} от ${me.nick}: ${x.slice(0,500)}`);return{id:'T-'+(1000+id)}}
  const t=one('SELECT * FROM tickets WHERE id=? AND uid=?',tkId(b),me.id);need(t,404,'none');if(d.st!==undefined){run('UPDATE tickets SET st=? WHERE id=?',d.st?1:0,t.id);return{ok:1}}if(d.seen){run('UPDATE tickets SET un=0 WHERE id=?',t.id);return{ok:1}}need(x,400,'empty');tkAdd(t,0,x);alert&&alert('tk-'+t.id+'-'+now(),`Обращение T-${1000+t.id}, ${me.nick} пишет: ${x.slice(0,500)}`);return{ok:1}}
 if(a==='report'){slow(q,'rep',10);const t=their(d.n),x=d.mid&&one('SELECT * FROM msgs WHERE id=? AND uid=?',+d.mid,t.id),mayBe=x&&(part(x.room,me.id)||(room(x.room)||{}).kind==='pub');const why=line(d.why,200);need(why,400,'why');const id=run('INSERT INTO reports(uid,who,mid,why,t,c) VALUES(?,?,?,?,?,?)',me.id,t.id,mayBe?x.id:null,why,mayBe?x.t.slice(0,1000):null,now()).lastInsertRowid;alert&&alert('rep-'+id,`Жалоба на игрока ${t.nick}: ${why}`);return{ok:1}}
 throw new Er(404,'none')}

/* ---------- сотрудники ---------- */
async function admin(q,m,b,c){
 if(m==='GET'&&b==='tickets')return{l:all('SELECT t.id,t.uid,u.nick FROM tickets t JOIN users u ON u.id=t.uid WHERE t.st=1 ORDER BY t.u LIMIT 200').map(t=>({by:t.nick,...tkOf(t.uid).find(x=>x.id==='T-'+(1000+t.id))}))};
 if(m==='POST'&&b==='tickets')return tkReply(c,(await body(q)).m);
 if(m==='GET'&&b==='reports')return{l:all(`SELECT r.id,r.why,r.t,r.c,a.nick by,w.nick who,w.ban FROM reports r JOIN users a ON a.id=r.uid JOIN users w ON w.id=r.who WHERE r.st=0 ORDER BY r.c LIMIT 200`)};
 if(m==='GET'&&b==='logos')return{l:all(`SELECT f.id,f.c,u.nick FROM files f JOIN users u ON u.id=f.uid WHERE f.k='logo' AND f.st=0 ORDER BY f.c LIMIT 200`)};
 need(m==='POST',404,'none');const d=await body(q);
 if(b==='reports'){need(run('UPDATE reports SET st=1 WHERE id=? AND st=0',+c).changes,404,'none');return{ok:1}}
 if(b==='logos'){need(run(`UPDATE files SET st=? WHERE id=? AND k='logo'`,d.ok?1:2,c).changes,404,'none');for(const r of all(`SELECT id FROM rooms WHERE json_extract(meta,'$.lg')=?`,c))stir(people(r.id));return{ok:1}}
 if(b==='users'){const t=their(decodeURIComponent(c||''));run('UPDATE users SET ban=? WHERE id=?',d.ban?1:0,t.id);if(d.ban){run('DELETE FROM sess WHERE uid=?',t.id);for(const s of live.get(t.id)||[])s.end()}return{ok:1}}
 throw new Er(404,'none')}

/* ---------- боты: только с общим секретом ---------- */
async function botApi(q,m,b){
 /* код рождается в боте, а вводят его на том экране, где нажали «Войти»: чужая ссылка без кода бесполезна */
 if(m==='POST'&&b==='login'){const d=await body(q),x=one(`SELECT * FROM codes WHERE t=? AND svc='tg'`,String(d.tok||''));need(Number.isSafeInteger(d.id)&&d.id>0,400,'id');need(x&&x.c>now()-6e5&&(!x.sid||x.sid===String(d.id)),410,'old');const k=String(crypto.randomInt(1e5,1e6));run('UPDATE codes SET sid=?,n=?,h=?,try=0 WHERE t=?',String(d.id),d.user?'@'+line(d.user,32):line(d.name,32)||'Игрок',sha(x.t+k),x.t);return{code:k}}
 if(m==='POST'&&b==='ticket'){const d=await body(q);return tkReply(d.id,d.m)}
 if(m==='POST'&&b==='stop'){const d=await body(q);run(`UPDATE users SET nt=0 WHERE id=(SELECT uid FROM links WHERE svc='tg' AND sid=?)`,String(d.id));return{ok:1}}
 /* кто этот игрок Discord на сайте: по нику и команде бот находит его матчи */
 if(m==='POST'&&b==='me'){const d=await body(q),l=one(`SELECT uid FROM links WHERE svc='dc' AND sid=?`,String(d.dc||'')),x=l&&user(l.uid);need(x&&!x.ban,404,'nouser');const tm=mineOf(x.id,'team');return{n:x.nick,team:tm?tm.n:''}}
 if(m==='GET'&&b==='discord'){const rs=k=>all('SELECT * FROM rooms WHERE kind=?',k).map(r=>({id:r.id,n:r.n,m:all(`SELECT l.sid dc,m.role FROM members m JOIN links l ON l.uid=m.uid AND l.svc='dc' WHERE m.room=?`,r.id).map(x=>({dc:x.dc,cap:x.role==='own'?1:0}))})).filter(r=>r.m.length);return{players:all(`SELECT l.sid dc FROM links l JOIN users u ON u.id=l.uid WHERE l.svc='dc' AND u.ban=0`).map(x=>x.dc),teams:rs('team'),clans:rs('clan')}}
 if(m==='POST'&&b==='entry'){const d=await body(q),l=one(`SELECT uid FROM links WHERE svc='dc' AND sid=?`,String(d.dc||'')),me=l&&user(l.uid);need(me&&!me.ban,404,'nouser');return entry(me,String(d.cup||''),d.do)}
 throw new Er(404,'none')}

/* ---------- турниры ведёт Telegram-бот, здесь только передача ---------- */
async function entry(me,cup,act){need(/^[\w-]{1,64}$/.test(cup)&&['join','ready','leave'].includes(act),400,'do');need(bot,503,'net');const t=one(`SELECT sid FROM links WHERE uid=? AND svc='tg'`,me.id);need(t,409,'tg');const tm=mineOf(me.id,'team');need(act!=='join'||me.pid,409,'pid');
 const r=await bot('entry',{cup,do:act,tg:+t.sid,nick:me.nick,pid:me.pid||'',team:tm?tm.n:''},1);need(r.ok,409,'cup',{why:line(r.why||'Не получилось',120)});return{ok:1,...(r.reserve?{reserve:1}:{})}}
return{route,who,entry,sync,close:()=>{for(const l of live.values())for(const s of l)s.end()}};
}
