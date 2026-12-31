/* Посев по уровню FACEIT в турнирах по CS2 с сеткой на вылет.
   Уровни игроков здесь тестовые: на рабочем сайте их отдаёт FACEIT, а посев считает сервер. */

/* с какого Elo начинается каждый уровень */
const SDL=[0,501,751,901,1051,1201,1351,1531,1751,2001];
const sdLv=e=>SDL.filter(x=>e>=x).length;
/* участники: имя и Elo, 0 значит без FACEIT */
const SDP={
 clutch:[['Drax',2140],['Lex',2060],['Yuna',1985],['Zed',1930],['Mara',1870],['Tenzo',1820],['Pike',1790],['Fox',1745],['Bran',1700],['Kira',1665],['Vik',1590],['Moss',1510],['Nova',1480],['Echo',1390],['Lumen',1290],['Dune',1180],['Tomo',1040],['Rio',880],['Noa',0],['Oris',0],['Kite',0]],
 dust:[['Rune',1190],['Dune',1180],['Ghosty',1150],['Sable',1110],['Orbit',1070],['Tomo',1040],['Hexa',1010],['Cinder',970],['Ivo',930],['Rio',880],['Flick',860],['Quill',840],['Juno',760],['Skif',700],['Arlo',640],['Milo',560],['Wren',480],['Pixel',390],['Toma',250]],
 aim2:[['Lex',2060],['Tenzo',1820],['Fox',1745],['Nova',1480],['Tomo',1040],['Oris',0]],
 iv2:[['Zed',1930],['Mara',1870],['Pike',1790],['Bran',1700],['Kira',1665],['Moss',1510],['Echo',1390],['Lumen',1290],['Rune',1190],['Ghosty',1150],['Orbit',1070],['Hexa',1010],['Ivo',930],['Flick',860],['Skif',700],['Milo',560],['Kite',0],['Oris',0]]};
/* те же уровни на страницах игроков */
Object.values(SDP).flat().forEach(([n,e])=>{if(!e)return;const l=LKP[n]=LKP[n]||[];if(!l.some(x=>x[0]==='faceit'))l.push(['faceit',{n,lv:sdLv(e),elo:e}])});

const sdOn=c=>c.g==='cs2'&&c.off>=0;
const sdLvs=c=>c.lv?c.lv.join('–'):'';
/* подходит ли игрок турниру с ограничением по уровню */
/* в CS2 смотрим уровень FACEIT, в остальных играх свой рейтинг RYVE ARENA. Рейтинг ещё скрыт: пускаем только к новичкам.
   У команды считаем по самому сильному игроку */
const LVG=[['','Любой','Играют все'],['1–3','Новички','Уровни 1–3'],['4–6','Средние','Уровни 4–6'],['7–10','Опытные','Уровни 7–10']];
const lvMy=c=>{const l=n=>pmOn(n,c.g)?1:lvOf(pRate(n,c.g)).n,t=perTeam(c.f)>1&&hRole()!=='solo'?roster().map(m=>m[0]):[];return Math.max(l(me()),...t.map(l))};
const lvNm=c=>c.lv?(LVG.find(x=>x[0]===sdLvs(c))||[0,'Уровни '+sdLvs(c)])[1]:'';
const lvTx=c=>!c.lv?'':c.g==='cs2'?'Уровни '+sdLvs(c):lvNm(c);
const sdWhy=c=>c.g==='cs2'?(S.ln.faceit?'Турнир не по твоему уровню':'Сначала привяжи FACEIT'):'Турнир не по твоему уровню';
const sdFit=c=>{if(c.lv&&c.g!=='cs2'){if(guest())return false;const n=lvMy(c);return n>=c.lv[0]&&n<=c.lv[1]}const f=S.ln.faceit;return!c.lv||!guest()&&!!f&&f.lv>=c.lv[0]&&f.lv<=c.lv[1]};
/* список по посеву: сначала по Elo, потом все без FACEIT в порядке заявок */
function sdList(c){const tm=perTeam(c.f)>1,l=tm?LGT.five.filter(Boolean).slice(0,c.c).map((n,i)=>({n,e:1960-i*68})):(SDP[c.id]||[]).map(([n,e])=>({n,e}));
 if(!tm&&joined(c.id))l.push({n:me(),e:S.ln.faceit?S.ln.faceit.elo:0,my:1});
 return l.map((x,i)=>[x,i]).sort((a,b)=>b[0].e-a[0].e||a[1]-b[1]).map(([x],i)=>Object.assign(x,{s:i+1,tm}))}
/* первый раунд: первый с последним; если мест больше, чем участников, верхние посевы ждут второй раунд */
function sdDraw(c){const l=sdList(c),z=2**Math.ceil(Math.log2(Math.max(2,l.length))),p=[],by=[];for(let i=0;i<z/2;i++){const b=l[z-1-i];b?p.push([l[i],b]):by.push(l[i])}
 const y=l.find(x=>x.my),q=y&&p.find(x=>x.includes(y));let op=null,alt=null;if(q)op=q[0]===y?q[1]:q[0];else if(y){const k=z/2+1-y.s;alt=p.find(x=>x[0].s===k)||null;op=alt?alt[0]:l[k-1]}
 return{l,p,by,y,op,alt}}
/* соперник на странице матча */
const sdOp=c=>{if(!sdOn(c)||perTeam(c.f)>1)return null;const o=sdDraw(c).op;return o&&o.n};

const sdB=e=>e?`<b class="flv t${e>2000?3:e>1750?2:e>1200?1:0} num" title="Уровень FACEIT">${sdLv(e)}</b>`:'';
const sdN=(x,g)=>x.tm||x.my?esc(x.n):pn(x.n,g);
function sdGrid(c){const d=sdDraw(c),{p,by,y,op,alt}=d,row=x=>`<span><em><i class="num">${x.s}</i>${sdN(x,'cs2')}</em>${x.e?sdB(x.e):'<small>без FACEIT</small>'}</span>`,f=y?[...p].sort((a,b)=>b.includes(y)-a.includes(y)):p;
 return`<section class="card pane sdg"><h2>Посев</h2><p class="note sdn">Предварительный, обновляется до конца приёма заявок. ${d.l.length>2?'Два сильнейших могут встретиться только в финале.':''}</p>
 ${y?`<div class="sdy"><strong class="num">${y.s}</strong><span class="g"><b>Твой посев</b><small>${alt?`Начнёшь со второго раунда: ${esc(alt[0].n)} или ${esc(alt[1].n)}`:`Первый соперник: ${esc(op.n)}`}</small></span>${sdB(y.e)}</div>`:''}
 <h3>Первый раунд</h3><div class="sdp">${f.map(q=>`<div class="bm ${q.includes(y)?'my':''}">${q.map(row).join('')}</div>`).join('')}</div>
 ${by.length?`<h3>Сразу во втором раунде</h3><ol class="sdb">${by.map(x=>`<li class="${x.my?'my':''}"><i class="num">${x.s}</i>${sdN(x,'cs2')}</li>`).join('')}</ol>`:''}</section>`}
function sdPpl(c){const l=sdList(c);return`<section class="card pane"><h2>Участники, ${l.length} из ${c.max}</h2><ul class="list ppl sdl">${l.map(x=>`<li><b class="num pos">${x.s}</b>${x.tm?crest(lgT(x.n)):ini(x.n,x.my?'#3F6212':ldCol(x.n))}<span class="g">${sdN(x,'cs2')}<small class="num">${x.e?(x.tm?'В среднем ':'')+'Elo '+elo(x.e):'Без FACEIT'}</small></span>${sdB(x.e)}</li>`).join('')}</ul></section>`}
/* строка FACEIT в боковой карточке турнира */
const sdSide=c=>{if(!sdOn(c)||guest()||perTeam(c.f)>1||c.lv&&!S.ln.faceit)return'';const f=S.ln.faceit,y=joined(c.id)&&sdList(c).find(x=>x.my);
 return`<div class="lkq">${lki('faceit')}<span class="g">${f?`<b>${y?'Посев '+y.s:'Уровень '+f.lv}</b><small>${y?`Уровень ${f.lv}, Elo ${elo(f.elo)}`:'Elo '+elo(f.elo)}</small>`:`<b>Привяжи FACEIT</b><small>${y?`Сейчас посев ${y.s}, без уровня`:'Уровень определит место в сетке'}</small>`}</span>${f?ic('ok'):'<button class="b s" data-a="lkadd" data-v="faceit">Привязать</button>'}</div>`};
/* турнир не по уровню: что сказать и что предложить */
const lvStop=c=>{const n=lvMy(c),h=n>c.lv[1],x=nextOf(c.g).find(x=>x!==c&&x.c<x.max&&perTeam(x.f)===perTeam(c.f)&&sdFit(x)&&ownCup(x)&&!joined(x.id)),w=perTeam(c.f)>1?'У вашей команды':'У тебя';return[`Турнир для уровней ${sdLvs(c)}. ${w} уровень ${n}: ${h?'здесь играют те, кто только начинает.':'подними рейтинг в открытых турнирах и возвращайся.'}`,(x?`<a class="b go w" href="#/cups/${x.id}">К турниру «${x.n}»</a><a class="b w" style="margin-top:8px" href="#/cups">Все турниры</a>`:'<a class="b go w" href="#/cups">Все турниры</a>')]};
const sdStop=c=>c.g!=='cs2'?lvStop(c):S.ln.faceit?[`Турнир для уровней FACEIT ${sdLvs(c)}, у тебя ${S.ln.faceit.lv}. Выбери другой турнир по CS2.`,`<a class="b go w" href="#/cups/clutch">CS2 Clutch Night</a><a class="b w" style="margin-top:8px" href="#/cups">Все турниры</a>`]:[`Турнир для уровней FACEIT ${sdLvs(c)}. Привяжи аккаунт, чтобы подтвердить уровень.`,`<button class="b go w" data-a="lkadd" data-v="faceit">Привязать FACEIT</button>`];

/* сценарии для показа */
{const i=SCN.length,b={r:'solo',cups:true,rec:true},v={n:'Vektor'};SCN.push(
 {...b,n:'Посев по FACEIT',go:'#/cups/clutch',set(){S.join={clutch:'joined'}},ln:{vk:v,steam:v,faceit:{n:'Vektor',lv:8,elo:1640}}},
 {...b,n:'Посев, FACEIT не привязан',go:'#/cups/clutch',set(){S.join={clutch:'joined'}},ln:{vk:v,steam:v}},
 {...b,n:'Турнир не по уровню',go:'#/cups/dust',ln:{vk:v,steam:v,faceit:{n:'Vektor',lv:8,elo:1640}}});
SG.push(['Посев по FACEIT',[i+1,i+2,i+3]])}
