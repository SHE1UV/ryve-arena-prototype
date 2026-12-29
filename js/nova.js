/* Отдельная версия турниров (nova.html). Основной сайт этот файл не подключает. Магазин здесь тот же, что на основном сайте.
   1. Два вопроса и один подходящий турнир вместо фильтров.
   2. Страница турнира: весь путь по времени, кнопка только у текущего шага.
   3. Строка ближайшего матча на остальных страницах. */
'use strict';
{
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

const PAGES0=Object.assign({},PAGES);
PAGES.cups=r=>r[1]&&r[1]!=='mine'?cup(r[1]):r[1]||(fl('cups').t||'open')!=='open'||!S.cups?PAGES0.cups(r):cups();
const render0=render;render=function(){render0();strip()};
document.documentElement.dataset.nova='';
render();
}
