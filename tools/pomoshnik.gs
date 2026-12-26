/* Помощник прототипа RYVE ARENA. Живёт в Google Apps Script, на сайте не исполняется.
   Делает два дела: присылает и проверяет код на почту, подтверждает канал Kick.
   Секретов в этом файле нет. Для Kick добавь их в Project Settings, Script Properties:
   KICK_ID и KICK_SECRET. */
const SITE = 'https://she1uv.github.io/ryve-arena-prototype/';
const LIFE = 600, PAUSE = 60, HOUR = 5, DAY = 70, TRIES = 5;

function doPost(e) {
  let r;
  try {
    const d = JSON.parse(e.postData.contents);
    r = d.a === 'mail' ? mail_(d) : d.a === 'code' ? code_(d) : d.a === 'kick' ? kick_(d) : { er: 'net' };
  } catch (x) { r = { er: 'net' }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
const hash_ = s => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8));
function lock_(f) { const l = LockService.getScriptLock(); if (!l.tryLock(8000)) return { er: 'net' }; try { return f(); } finally { l.releaseLock(); } }

function mail_(d) {
  const to = String(d.to || '').trim().toLowerCase(), en = !!d.en;
  if (to.length > 80 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@.,;<>"]{2,}$/.test(to)) return { er: 'addr' };
  const c = CacheService.getScriptCache(), k = hash_(to), day = 'd' + new Date().toISOString().slice(0, 10);
  let code, t;
  const no = lock_(() => {
    if (c.get('p' + k)) return { er: 'wait' };
    const h = +(c.get('h' + k) || 0), p = PropertiesService.getScriptProperties(), st = (p.getProperty('DAY') || '').split('|'), n = st[0] === day ? +st[1] : 0;
    if (h >= HOUR || n >= DAY || MailApp.getRemainingDailyQuota() < 1) return { er: 'many' };
    t = Utilities.getUuid();
    /* шесть цифр из случайного UUID */
    code = String(parseInt(hash16_(Utilities.getUuid() + t).slice(0, 12), 16) % 1000000).padStart(6, '0');
    c.put('t' + t, JSON.stringify({ to, h: hash_(t + code), n: 0, end: Date.now() + LIFE * 1000 }), LIFE);
    c.put('p' + k, '1', PAUSE); c.put('h' + k, String(h + 1), 3600); p.setProperty('DAY', day + '|' + (n + 1));
    return null;
  });
  if (no) return no;
  const s = code.slice(0, 3) + ' ' + code.slice(3);
  MailApp.sendEmail({
    to, name: 'RYVE ARENA', subject: en ? 'Your code: ' + s : 'Код для входа: ' + s,
    body: en ? 'Your RYVE ARENA code: ' + s + '\n\nIt works for 10 minutes. If you did not request it, ignore this email.\n' + SITE
      : 'Код RYVE ARENA: ' + s + '\n\nДействует 10 минут. Если ты его не запрашивал, просто не отвечай на это письмо.\n' + SITE
  });
  return { t };
}
const hash16_ = s => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s).map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');

function code_(d) {
  const t = String(d.t || ''), v = String(d.c || '').replace(/\s/g, '');
  if (!/^[0-9a-f-]{36}$/.test(t)) return { er: 'old' };
  return lock_(() => {
    const c = CacheService.getScriptCache(), x = JSON.parse(c.get('t' + t) || 'null');
    if (!x || x.end < Date.now()) return { er: 'old' };
    if (hash_(t + v) === x.h) { c.remove('t' + t); return { ok: x.to }; }
    if (++x.n >= TRIES) { c.remove('t' + t); return { er: 'tries' }; }
    c.put('t' + t, JSON.stringify(x), Math.max(1, Math.ceil((x.end - Date.now()) / 1000)));
    return { er: 'bad' };
  });
}

function kick_(d) {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('KICK_ID'), secret = p.getProperty('KICK_SECRET');
  if (!id || !secret || d.to !== SITE) return { er: 'net' };
  const a = JSON.parse(UrlFetchApp.fetch('https://id.kick.com/oauth/token', {
    method: 'post', muteHttpExceptions: true,
    payload: { grant_type: 'authorization_code', client_id: id, client_secret: secret, redirect_uri: SITE, code: String(d.code || ''), code_verifier: String(d.cv || '') }
  }).getContentText());
  if (!a.access_token) return { er: 'net' };
  const o = { headers: { Authorization: 'Bearer ' + a.access_token }, muteHttpExceptions: true };
  const u = (JSON.parse(UrlFetchApp.fetch('https://api.kick.com/public/v1/users', o).getContentText()).data || [])[0];
  UrlFetchApp.fetch('https://id.kick.com/oauth/revoke?token=' + encodeURIComponent(a.access_token) + '&token_hint_type=access_token', { method: 'post', muteHttpExceptions: true });
  return u ? { n: u.name, id: String(u.user_id) } : { er: 'net' };
}
