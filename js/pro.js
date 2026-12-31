/* RYVE ARENA: то, что нужно турнирам и покупкам именно в PUBG MOBILE.
   Вид игры и устройства, номера матчей и отчёт организатора, получатели в корзине.
   На сервере: поля vw и dv у турнира, POST /cups/{id}/matches, GET/POST /me/recipients */
'use strict';
const VWS=[['tpp','От третьего лица','TPP, так играют чаще всего'],['fpp','От первого лица','FPP, обзор одинаковый у всех']];
const DVS=[['mob','Телефон и планшет','Эмуляторы не допускаем'],['tel','Только телефон','Планшеты и эмуляторы не допускаем'],['any','Любое устройство','Эмулятор тоже можно']];
const prN=(l,v)=>(l.find(x=>x[0]===v)||l[0])[1];
/* строки в условиях турнира и правило про устройства */
const prKv=c=>c.g==='pubg'?[['Вид',prN(VWS,c.vw)],['Устройства',prN(DVS,c.dv)]]:[];
const prRul=c=>c.g!=='pubg'||c.dv==='any'?[]:[c.dv==='tel'?'Играем только с телефона. Планшет и эмулятор ведут к снятию с турнира.':'Играем с телефона или планшета. Эмулятор ведёт к снятию с турнира.'];
const prStep=o=>o.g!=='pubg'?'':o.step===1?`<fieldset><legend>Вид</legend>${ncRad('vw',VWS,o,'one')}</fieldset>`:`<fieldset><legend>С каких устройств играем</legend>${ncRad('dv',DVS,o,'one')}</fieldset>`;

/* ---------- пульт: кто подтвердил участие, номера матчей, отчёт ---------- */
const omN=o=>o.sys==='Серия карт'?+o.maps||3:Math.max(1,Math.ceil(Math.log2(+o.max||2)));
/* сторонние турниры PUBG MOBILE: номера матчей ждут не позже 36 часов после конца */
const omEnd=o=>{const t=o.iso?new Date(o.iso+'T'+(o.at||'19:00')).getTime():NaN;if(isNaN(t))return'';const d=new Date(t+omN(o)*24e5+36*36e5);return d.getDate()+' '+MG[d.getMonth()]+', '+hmOf(d)};
const omAll=o=>Array.from({length:omN(o)},(_,k)=>(o.mid||[])[k]||'');
const orgPro=(i,o)=>{const l=omAll(o),n=l.filter(Boolean).length;
 if(o.st===2){const y=Math.max(1,Math.round(o.max*.7));return`<section class="card pane"><div class="omh"><h2>Подтвердили ${y} из ${o.max}</h2>${o.rem?`<span class="oky">${ic('ok')}Напомнили</span>`:`<button class="b s" data-a="omrem" data-v="${i}">${ic('bell')}Напомнить остальным</button>`}</div><div class="omb"><i style="width:${y/o.max*100}%"></i></div></section>`}
 if(o.st<3||o.g!=='pubg')return'';
 return`<section class="card pane"><div class="omh"><h2>Номера матчей</h2><span class="note num">${n} из ${l.length}</span></div><p class="note">Номер есть в истории матчей в игре. PUBG MOBILE ждёт их в течение 36 часов после турнира${omEnd(o)?', это до '+omEnd(o):''}.</p><div class="oml">${l.map((v,k)=>`<label class="f">${o.sys==='Серия карт'?'Карта':'Раунд'} ${k+1}<input class="inp num" data-om="${i}|${k}" inputmode="numeric" maxlength="24" autocomplete="off" placeholder="Номер матча" value="${esc(v)}"></label>`).join('')}</div><button class="b" data-a="omrep" data-v="${i}"${n?'':' disabled'}>${ic('list')}Скачать отчёт</button></section>`};
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.om)return;const[i,k]=t.dataset.om.split('|').map(Number),o=(S.org||[])[i];if(!o)return;t.value=t.value.replace(/[^\d]/g,'');o.mid=omAll(o);o.mid[k]=t.value;render()});

/* ---------- корзина: себе или другу. Чужой ID не затирает свой ---------- */
const bkAt=()=>S.bkc!=null&&(S.bk||[])[S.bkc]||null;
const pidTo=g=>g==='pubg'&&bkAt()?bkAt().i:S.pid[g];
const bkUI=()=>{const l=S.bk||[],a=bkAt();return`<div class="bkc" role="group" aria-label="Кому"><button type="button" data-a="bkp" data-v="" aria-pressed="${!a}">Себе</button>${l.map((x,i)=>`<button type="button" data-a="bkp" data-v="${i}" aria-pressed="${a===x}">${esc(x.n)}</button>`).join('')}${l.length<5?`<button type="button" class="ad" data-a="bkn">${ic('plus')}Другу</button>`:''}</div>${a?`<div class="bkr"><span class="g"><small>${SHOP.pubg.idl}</small><b class="num">${esc(a.i)}</b></span><button type="button" class="ib" data-a="bkd" aria-label="Забыть: ${esc(a.n)}">${ic('trash')}</button></div>`:''}`};
const APR={
 omrem(v){S.org[v].rem=1;render();toast('Напомнили тем, кто ещё не подтвердил')},
 omrep(v){const o=S.org[v],q=x=>'"'+String(x??'').replace(/"/g,'""')+'"',t='\ufeff'+[['Турнир',o.n],['Дата',o.d+', '+o.at+' МСК'],['Формат',o.f],['Вид',prN(VWS,o.vw)],['Участники',o.max],['Призовой фонд',o.prize||'Без приза'],...omAll(o).map((x,k)=>['Матч '+(k+1),x])].map(r=>r.map(q).join(';')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='ryve-arena-otchet.csv';document.body.append(a);a.click();a.remove();toast('Отчёт сохранён')},
 bkp(v){S.bkc=v===''?null:+v;U.err={};render()},
 bkn(){open_('Кому отправить',`<form data-f="bkn"><label class="f">Имя или ник<input class="inp" name="n" required maxlength="16" placeholder="Например, Kite"></label><label class="f">${SHOP.pubg.idl}<input class="inp num" name="i" required inputmode="numeric" pattern="[0-9]{5,12}" title="От 5 до 12 цифр" placeholder="5123456789"></label><p class="note">Сохраним, чтобы в следующий раз выбрать одним нажатием. Твой ID останется прежним.</p><button class="b go w">Сохранить и выбрать</button></form>`)},
 bkd(){const x=bkAt(),i=S.bkc;if(!x)return;S.bk.splice(i,1);S.bkc=null;render();toast(x.n+' убран из получателей',{act:['Вернуть',()=>{S.bk.splice(i,0,x);S.bkc=i;render()}]})}
};
const FPR={bkn(f){S.bk=S.bk||[];const x={n:f.n.value.trim().slice(0,16),i:f.i.value.trim()},k=S.bk.findIndex(y=>y.i===x.i);if(k>=0){S.bk[k]=x;S.bkc=k}else S.bkc=S.bk.push(x)-1;U.err={};closeSheet();render()}};

/* ---------- название команды: без имени игры и без вида официальной ---------- */
const TNB=/pubg|krafton|tencent|пабг|пубг|крафтон|тенсент|official|офици?аль|админ|admin|судья|ryve\s*arena/i;
document.addEventListener('input',e=>{const t=e.target,f=t.form;if(t.name!=='n'||!f||!['team','tset'].includes(f.dataset.f))return;t.setCustomValidity(TNB.test(t.value)&&!t.readOnly?'Название не должно выглядеть как официальное или содержать имя игры':'')});
