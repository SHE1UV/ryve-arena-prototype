/* Вход: код на почту, код от Telegram-бота, вход через VK ID, Google, Discord, Twitch и Steam.
   Секреты берутся из окружения. Сервис без ключей просто не показывается на сайте. */
import crypto from 'node:crypto';
import tls from 'node:tls';
import net from 'node:net';

const E=process.env;
/* ---------- письма: свой небольшой SMTP, чтобы не тянуть пакеты ---------- */
export const mailOn=()=>!!(E.SMTP_HOST&&E.SMTP_USER&&E.SMTP_PASS);
export async function sendMail(to,subj,text){
 const port=+(E.SMTP_PORT||465),host=E.SMTP_HOST,from=E.MAIL_FROM||E.SMTP_USER,b=s=>Buffer.from(s).toString('base64');
 if([to,from].some(x=>/[\r\n<>\s]/.test(x)))throw new Error('Адрес письма не подходит');
 let sock=port===465?tls.connect({port,host,servername:host}):net.connect({port,host}),buf='',wait=null,dead=null;
 const fail=e=>{dead=e;wait&&wait.no(e)},feed=d=>{buf+=d;const m=/^(?:\d{3}-[^\n]*\n)*(\d{3})[ \r][^\n]*\n/.exec(buf);if(m&&wait){buf=buf.slice(m[0].length);wait.ok(+m[1])}};
 const hook=()=>{sock.setTimeout(15e3,()=>sock.destroy(new Error('Почта не отвечает')));sock.on('data',feed);sock.on('error',fail);sock.on('close',()=>fail(new Error('Почта закрыла связь')))};hook();
 const get=ok=>new Promise((y,n)=>{if(dead)return n(dead);wait={ok:c=>{wait=null;c===ok?y():n(new Error('Почта ответила '+c))},no:n};feed('')}),say=async(s,ok)=>{sock.write(s+'\r\n');await get(ok)};
 try{await get(220);await say('EHLO ryve',250);
  if(port!==465){await say('STARTTLS',220);sock.removeAllListeners();sock=tls.connect({socket:sock,servername:host});buf='';hook();await say('EHLO ryve',250)}
  await say('AUTH LOGIN',334);await say(b(E.SMTP_USER),334);await say(b(E.SMTP_PASS),235);
  await say(`MAIL FROM:<${from}>`,250);await say(`RCPT TO:<${to}>`,250);await say('DATA',354);
  await say([`From: RYVE ARENA <${from}>`,`To: <${to}>`,`Subject: =?UTF-8?B?${b(subj)}?=`,`Date: ${new Date().toUTCString()}`,`Message-ID: <${crypto.randomUUID()}@${from.split('@')[1]}>`,'MIME-Version: 1.0','Content-Type: text/plain; charset=utf-8','Content-Transfer-Encoding: base64','',b(text).replace(/.{76}/g,'$&\r\n'),'.'].join('\r\n'),250);
  sock.write('QUIT\r\n')}finally{sock.removeAllListeners('close');sock.on('error',()=>0);sock.end()}}

/* ---------- сервисы ---------- */
const get=async(u,o={})=>{const r=await fetch(u,{...o,signal:AbortSignal.timeout(12e3)});if(!r.ok)throw new Error('Сервис входа ответил '+r.status);return r.json()};
const form=(u,b,h)=>get(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',...h},body:new URLSearchParams(b)});
const au=t=>({headers:{Authorization:'Bearer '+t}});
const O={
 google:{u:'https://accounts.google.com/o/oauth2/v2/auth',t:'https://oauth2.googleapis.com/token',s:'openid email profile',x:{prompt:'select_account'},me:async t=>{const u=await get('https://openidconnect.googleapis.com/v1/userinfo',au(t));return{id:u.sub,n:u.name||u.email,d:u.email}}},
 dc:{u:'https://discord.com/oauth2/authorize',t:'https://discord.com/api/v10/oauth2/token',s:'identify',me:async t=>{const u=await get('https://discord.com/api/v10/users/@me',au(t));return{id:u.id,n:u.global_name||u.username,d:u.username}}},
 twitch:{u:'https://id.twitch.tv/oauth2/authorize',t:'https://id.twitch.tv/oauth2/token',s:'',me:async(t,c)=>{const u=(await get('https://api.twitch.tv/helix/users',{headers:{Authorization:'Bearer '+t,'Client-Id':c}})).data[0];return{id:u.id,n:u.display_name,d:u.login}}},
 vk:{u:'https://id.vk.ru/authorize',t:'https://id.vk.ru/oauth2/auth',s:'vkid.personal_info',me:async(t,c)=>{const u=(await form('https://id.vk.ru/oauth2/user_info?client_id='+encodeURIComponent(c),{access_token:t})).user;return{id:String(u.user_id),n:u.first_name||'Игрок',d:[u.first_name,u.last_name].filter(Boolean).join(' ')}}},
 steam:{}};
const key=k=>({google:'GOOGLE',dc:'DISCORD',twitch:'TWITCH',vk:'VK'})[k];
/* VK ID работает с PKCE и секрет не требует, Steam не требует ничего, но включается явно */
export const svcOn=k=>k==='steam'?E.STEAM_LOGIN==='1':!!(O[k]&&E[key(k)+'_CLIENT_ID']&&(k==='vk'||E[key(k)+'_CLIENT_SECRET']));
export const services=()=>Object.keys(O).filter(svcOn);
const ONS='http://specs.openid.net/auth/2.0',STM='https://steamcommunity.com/openid/login';
const b64=b=>Buffer.from(b).toString('base64url');
export function goUrl(k,st,cv,back){
 if(k==='steam'){const sel=ONS+'/identifier_select';return STM+'?'+new URLSearchParams({'openid.ns':ONS,'openid.mode':'checkid_setup','openid.return_to':back+'?state='+st,'openid.realm':new URL(back).origin,'openid.identity':sel,'openid.claimed_id':sel})}
 return O[k].u+'?'+new URLSearchParams({response_type:'code',client_id:E[key(k)+'_CLIENT_ID'],redirect_uri:back,scope:O[k].s,state:st,code_challenge:b64(crypto.createHash('sha256').update(cv).digest()),code_challenge_method:'S256',...O[k].x})}
export async function whoIs(k,q,cv,back,st){
 if(k==='steam'){if(q.get('openid.mode')!=='id_res'||q.get('openid.op_endpoint')!==STM||q.get('openid.return_to')!==back+'?state='+st)return null;
  const id=(/^https:\/\/steamcommunity\.com\/openid\/id\/(7656\d{13})$/.exec(q.get('openid.claimed_id')||'')||[])[1],signed=(q.get('openid.signed')||'').split(',');if(!id||!['claimed_id','identity','return_to','response_nonce','op_endpoint'].every(x=>signed.includes(x)))return null;
  const b=new URLSearchParams([...q].filter(x=>x[0].startsWith('openid.')));b.set('openid.mode','check_authentication');
  const r=await fetch(STM,{method:'POST',body:b,signal:AbortSignal.timeout(12e3)});return/^is_valid:true$/m.test(await r.text())?{id,n:'Steam '+id.slice(-5),d:id}:null}
 const c=E[key(k)+'_CLIENT_ID'],a=await form(O[k].t,{grant_type:'authorization_code',code:q.get('code')||'',redirect_uri:back,client_id:c,code_verifier:cv,...(k==='vk'?{device_id:q.get('device_id')||'',state:st}:{client_secret:E[key(k)+'_CLIENT_SECRET']})});
 return a.access_token?O[k].me(a.access_token,c):null}
