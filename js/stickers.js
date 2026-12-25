/* RYVE ARENA: стикеры. «Еноты» лежат картинками, остальные наборы нарисованы вектором: чёткие на любом экране и слегка живые. */
'use strict';
const STK=(()=>{
const D='#14171d',L='#CEFF43';
/* лица: одни и те же черты, разный характер. x, y центр лица, k размер */
const eye=(x,y,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${D}" stroke="none"/><circle cx="${x-r*.3}" cy="${y-r*.35}" r="${r*.35}" fill="#fff" stroke="none"/>`;
const ln=(d,w=5)=>`<path d="${d}" fill="none" stroke-width="${w}"/>`;
const FACE={
 happy:ln('M-24-2q7-9 14 0M10-2q7-9 14 0')+`<path d="M-12 8h24q-2 14-12 14T-12 8z" fill="#7a1f2b"/>`,
 cool:`<path d="M-32-10h64l-4 12q-3 6-11 6t-12-9h-10q-3 9-12 9t-11-6z" fill="${D}"/><path d="M-22-5l8 0M12-5l8 0" stroke="#fff" stroke-width="3"/>`+ln('M-8 18q10 6 18-3'),
 cry:ln('M-26-4h14M12-4h14')+`<path d="M-23 0v20M20 0v20" stroke="#5CC8FF" stroke-width="7"/>`+ln('M-8 18q8-9 16 0'),
 angry:ln('M-28-14l16 7M28-14l-16 7')+eye(-18,0)+eye(18,0)+`<path d="M-13 12h26v9h-26z" fill="#fff"/><path d="M-4 12v9M5 12v9" stroke-width="3"/>`,
 shock:`<circle cx="-17" cy="-4" r="11" fill="#fff"/><circle cx="17" cy="-4" r="11" fill="#fff"/>`+eye(-17,-4,4)+eye(17,-4,4)+`<ellipse cx="0" cy="18" rx="7" ry="9" fill="#7a1f2b"/>`,
 dead:ln('M-26-10l12 12M-14-10l-12 12M14-10l12 12M26-10l-12 12')+ln('M-10 16h20')+`<path d="M2 16v8q5 4 8-1v-7z" fill="#FF7A9A" stroke-width="4"/>`,
 smug:ln('M-27-8h16M11-8h16')+eye(-17,-2,5)+eye(21,-2,5)+ln('M-10 14q12 8 22-5'),
 love:`<path d="M-18 6l-10-10q-3-8 4-9 5 0 6 5 1-5 6-5 7 1 4 9zM18 6L8-4q-3-8 4-9 5 0 6 5 1-5 6-5 7 1 4 9z" fill="#FF5470" stroke-width="3"/>`+`<path d="M-11 12h22q-2 12-11 12T-11 12z" fill="#7a1f2b"/>`,
 sleep:ln('M-26 0q7 6 14 0M12 0q7 6 14 0')+`<ellipse cx="0" cy="15" rx="5" ry="4" fill="#7a1f2b" stroke-width="4"/>`,
 think:eye(-16,-4)+eye(20,-6)+ln('M-26-16q8-6 15-1M10-20q9-3 16 4')+ln('M-6 16l16-4')};
const f=(n,x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${FACE[n]}</g>`;
const zz=`<g fill="${L}" stroke-width="3" font-family="Onest" font-weight="900"><text x="146" y="46" font-size="26">z</text><text x="162" y="26" font-size="20">z</text></g>`;
const st=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-14l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="${L}" stroke-width="3"/>`;
/* движение: b подпрыгивает, s качается, t дрожит, p пульсирует, f парит */
const P_={
 drop:{n:'Дроп',l:[
  ['pan','СКОВОРОДА','s',`<path d="M128 92l44 40q8 8 1 14t-14-1l-40-42z" fill="#8A5A2B"/><circle cx="86" cy="68" r="56" fill="#3b424e"/><circle cx="86" cy="68" r="44" fill="#565f6e"/>`+f('smug',86,66,1.1)],
  ['crate','АИРДРОП','f',`<path d="M28 58q6-48 72-50 66 2 72 50-18-14-36 0-18-14-36 0-18-14-36 0-18-14-36 0z" fill="#FF7A3D"/><path d="M64 58q4-40 36-50 32 10 36 50" fill="none"/><path d="M30 58l36 34M170 58l-36 34" stroke-width="4"/><path d="M52 90h96v58H52z" fill="#3E6FD9"/><path d="M52 102h96" stroke-width="4"/>`+f('happy',100,120,.95)],
  ['med','ХИЛЮСЬ','t',`<path d="M74 34q0-14 14-14h24q14 0 14 14" fill="none" stroke-width="8"/><rect x="36" y="34" width="128" height="106" rx="16" fill="#F7F9FF"/><path d="M88 42h24v16h16v0H72v0h16z" fill="#FF5470" stroke="none"/><path d="M92 40h16v10h10v14h-10v10H92V64H82V50h10z" fill="#FF5470" stroke-width="4"/>`+f('cry',100,104,1.05)],
  ['helm','ТРЕТИЙ ЛВЛ','s',`<path d="M40 84q0-66 60-66t60 66v40q0 16-14 16H54q-14 0-14-16z" fill="#4b5563"/><path d="M52 66h96v44q0 10-10 10H62q-10 0-10-10z" fill="#A8E01C"/><path d="M60 74l22 0-18 26z" fill="#fff" stroke="none" opacity=".6"/><path d="M100 18v22M70 26l8 18M130 26l-8 18" stroke-width="4"/>`+f('cool',104,90,.85)],
  ['chick','КУРОЧКА!','b',`<path d="M126 104l30 26q10-4 13 5t-7 11q-1 10-10 9t-9-10l-28-28z" fill="#FFF3DC"/><path d="M40 72q-6-50 44-56 54-2 58 48 0 44-36 54-58 8-66-46z" fill="#D9822B"/><path d="M58 50q8-20 28-22" fill="none" stroke="#FFD08A" stroke-width="7"/>`+f('love',90,72,1.1)],
  ['nade','ЛОВИ','t',`<path d="M104 30h34q14 2 12 18l-8 36" fill="none" stroke-width="8" stroke="#8b929e"/><rect x="82" y="22" width="34" height="22" rx="5" fill="#8b929e"/><path d="M50 92q0-50 50-50t50 50-50 54-50-54z" fill="#6B8E23"/><circle cx="60" cy="34" r="13" fill="none" stroke-width="6"/>`+f('angry',100,96,1.1)],
  ['zone','ЗОНА!','p',`<circle cx="100" cy="78" r="66" fill="#3E8BFF"/><circle cx="100" cy="78" r="52" fill="#7DB4FF"/><path d="M42 40l-14-14M158 40l14-14M34 104l-18 8M166 104l18 8" stroke="${L}" stroke-width="7"/>`+f('shock',100,78,1.3)],
  ['bush','Я КУСТ','s',`<path d="M24 118q-10-26 16-34-2-30 28-32 12-34 44-20 32-6 36 26 32 6 26 34 12 20-6 34 -74 16-144-8z" fill="#4F9D3A"/><path d="M52 92q8-8 16 0M120 62q8-8 16 0M136 108q8-8 16 0" fill="none" stroke="#2f6b22"/>`+f('smug',100,94,1.05)]]},
 round:{n:'Раунд',l:[
  ['bomb','БОМБА НА Б','t',`<rect x="34" y="42" width="132" height="96" rx="12" fill="#C9A26B"/><path d="M34 66h132M34 116h132" stroke-width="4"/><rect x="60" y="28" width="80" height="30" rx="6" fill="#2a2f39"/><text x="100" y="51" text-anchor="middle" font-family="Onest" font-weight="800" font-size="20" fill="#FF5470" stroke="none">0:07</text><path d="M44 42q-14-24 12-24" fill="none" stroke="#FF5470"/>`+f('shock',100,92,.95)],
  ['smoke','ДЫМЛЮ','f',`<path d="M30 110q-20-20 6-38 0-34 34-32 18-26 48-8 34-6 36 26 30 10 14 42-6 26-36 20-22 22-48 6-34 16-54-16z" fill="#C8CED8"/><path d="M58 78q8-14 24-8M124 56q14 2 14 16" fill="none" stroke="#8b929e"/>`+f('sleep',98,92,1.15)+zz],
  ['flash','СЛЕПОЙ','p',`<path d="M100 2l12 26 28-14-8 30 32 4-24 22 24 20-32 6 8 30-28-12-12 28-12-28-28 12 8-30-32-6 24-20-24-22 32-4-8-30 28 14z" fill="#FFE98A"/><circle cx="100" cy="74" r="40" fill="#fff"/>`+f('dead',100,74,.95)],
  ['head','В ГОЛОВУ','t',`<path d="M42 76q0-60 58-60t58 60q0 26-18 36v18q0 12-12 12H72q-12 0-12-12v-18Q42 102 42 76z" fill="#F7F9FF"/><circle cx="76" cy="78" r="15" fill="${D}"/><circle cx="124" cy="78" r="15" fill="${D}"/><path d="M100 94l-7 14h14z" fill="${D}"/><path d="M84 126v16M100 126v16M116 126v16" stroke-width="4"/><circle cx="112" cy="36" r="9" fill="#FF5470"/><path d="M112 14v12M112 46v12M90 36h12M122 36h12" stroke="#FF5470"/>`],
  ['eco','ЭКО','s',`<circle cx="100" cy="78" r="60" fill="#F2B45A"/><circle cx="100" cy="78" r="46" fill="#FFD98A"/><path d="M36 128q-8 12 4 14M164 128q8 12-4 14" stroke="#5CC8FF" stroke-width="6" fill="none"/>`+f('cry',100,76,1.15)],
  ['defuse','ДЕФЬЮЗ','b',`<path d="M78 84L46 138q-6 12-18 6t-4-18l40-56zM122 84l32 54q6 12 18 6t4-18l-40-56z" fill="#3E8BFF"/><path d="M100 96Q60 74 66 14q30 6 34 44 4-38 34-44 6 60-34 82z" fill="#A9B2C0"/><circle cx="100" cy="72" r="28" fill="${L}"/>`+f('cool',100,72,.72)],
  ['knife','ЗАРЕЗАЛ','s',`<path d="M30 112L138 14q24-6 30 6-2 40-30 60l-68 56z" fill="#D7DEE9"/><path d="M60 96l96-82" stroke="#fff" stroke-width="6"/><path d="M58 142L22 106q-8 12 2 24t26 14z" fill="#8A5A2B"/><path d="M20 98l46 46" stroke-width="9"/>`+f('smug',114,68,.8)],
  ['clutch','ОДИН В ПЯТЬ','b',`<path d="M100 8l72 28v44q0 44-72 66-72-22-72-66V36z" fill="#2C3D16"/><path d="M100 22l58 22v36q0 32-58 50-58-18-58-50V44z" fill="${L}"/>`+f('cool',100,74,1.15)+st(168,22,.9)+st(26,112,.7)]]},
 mid:{n:'Мид',l:[
  ['cour','КУРЬЕР, МНЕ','b',`<path d="M50 126q-24-60 28-82 40-12 58 24 10 36-14 62-40 14-72-4z" fill="#FFD95A"/><path d="M134 76l32 10-32 14z" fill="#FF8A3D"/><path d="M78 44q-8-24 8-32 2 12 12 14 6-14 18-10-4 14 2 26" fill="#FF5470"/><path d="M36 92q-20 4-20 22 20 10 36-2" fill="#E8B92E"/><path d="M48 104h38v30H48z" fill="#8A5A2B"/><path d="M48 116h38" stroke-width="4"/>`+eye(104,72,8)+eye(124,74,6)],
  ['ward','ПОСТАВЬ ВАРД','f',`<path d="M92 92h16l6 52H86z" fill="#8A5A2B"/><path d="M22 62q36-48 78-48t78 48q-36 46-78 46T22 62z" fill="#FFF3DC"/><circle cx="100" cy="60" r="31" fill="#7C3AED"/><circle cx="100" cy="60" r="15" fill="${D}"/><circle cx="90" cy="50" r="7" fill="#fff" stroke="none"/>`],
  ['immo','ВТОРАЯ ЖИЗНЬ','p',`<circle cx="100" cy="78" r="64" fill="#D98F2B"/><circle cx="100" cy="78" r="50" fill="#FFC95A"/><path d="M100 14v14M100 128v14M36 78h14M150 78h14" stroke-width="7"/>`+f('cool',100,78,1.15)+st(162,28)+st(34,30,.7)],
  ['tower','НАШ ТАВЕР','t',`<path d="M62 146l8-86h60l8 86z" fill="#8b929e"/><path d="M54 60V26h18v14h18V26h20v14h18V26h18v34z" fill="#A9B2C0"/><path d="M76 146v-8q24-24 48 0v8z" fill="#4b5563"/><path d="M150 40q22 6 16 30M160 26q30 10 24 46" fill="none" stroke="#FF7A3D"/>`+f('shock',100,88,.95)],
  ['tree','СЪЕЛ ДЕРЕВО','s',`<path d="M88 100h24l6 44H82z" fill="#8A5A2B"/><path d="M100 6q40 0 46 34 26 16 10 44-14 20-40 16H84q-32 4-42-18-10-26 14-42Q62 6 100 6z" fill="#4F9D3A"/><path d="M146 34q-18 4-16 20-14 0-14 14 0 16 18 18 18-4 24-20-2-20-12-32z" fill="#F7F9FF" stroke-width="4"/>`+f('happy',84,62,.95)],
  ['farm','ФАРМЛЮ','b',`<path d="M74 40q-14-14-4-28 30 12 60 0 10 14-4 28 44 36 36 76-10 30-62 30t-62-30q-8-40 36-76z" fill="#A86A2B"/><path d="M70 40h60" stroke="${L}" stroke-width="9"/><circle cx="160" cy="124" r="19" fill="#FFC95A"/><circle cx="34" cy="128" r="15" fill="#FFC95A"/>`+f('love',100,92,1.05)],
  ['gg','ГГ ВП','s',`<path d="M46 10v134" stroke-width="10"/><path d="M50 14q40-14 64 4t58 0v72q-34 16-58 0t-64 2z" fill="#F7F9FF"/>`+f('dead',112,56,1.05)],
  ['midw','МИД МОЙ','p',`<path d="M32 122L20 38l42 32 38-58 38 58 42-32-12 84z" fill="#FFC95A"/><path d="M32 122h136v20H32z" fill="#D98F2B"/><circle cx="100" cy="132" r="6" fill="#FF5470" stroke-width="3"/>`+f('angry',100,92,1.05)]]},
 lol:{n:'Рофл',l:[
  ['easy','ИЗИ','b',`<circle cx="100" cy="78" r="64" fill="#FFD95A"/>`+f('cool',100,74,1.5)],
  ['who','НУ НЕ ЗНАЮ','s',`<circle cx="100" cy="74" r="62" fill="#FFD95A"/>`+f('think',100,66,1.35)+`<path d="M58 146q-8-24 8-32l40-8q12 0 10 10l-22 8q18-2 18 8l-6 16z" fill="#F2B45A"/>`],
  ['ping','ПИНГ 999','t',`<path d="M58 70V20M142 70V20" stroke-width="9"/><rect x="26" y="68" width="148" height="72" rx="16" fill="#3b424e"/><path d="M80 42q20-18 40 0M90 54q10-8 20 0" stroke="#FF5470" fill="none"/><circle cx="154" cy="126" r="5" fill="#FF5470" stroke="none"/><g style="filter:invert(1)">${f('cry',96,102,.95)}</g>`],
  ['mom','МАМА ЗОВЁТ','t',`<rect x="54" y="8" width="92" height="138" rx="18" fill="#2a2f39"/><rect x="63" y="22" width="74" height="100" rx="8" fill="#FF8FB3"/><circle cx="100" cy="134" r="5" fill="#F7F9FF" stroke="none"/><path d="M38 44q-14 26 0 52M162 44q14 26 0 52M22 34q-20 36 0 72M178 34q20 36 0 72" fill="none" stroke="${L}"/>`+f('shock',100,68,.95)],
  ['last','ПОСЛЕДНЯЯ КАТКА','f',`<path d="M126 14Q60 14 48 78q0 62 70 64 26-2 42-18-58 6-68-40-4-44 34-70z" fill="#FFD95A"/>`+f('sleep',84,92,.8)+zz+st(140,84,.8)],
  ['afk','Я АФК','s',`<path d="M136 62h16q24 0 24 24t-24 24h-16" fill="none" stroke-width="12"/><path d="M36 48h104v66q0 28-28 28H64q-28 0-28-28z" fill="#CEFF43"/><path d="M62 36q-8-12 2-22M90 36q-8-12 2-22M116 36q-8-12 2-22" fill="none" stroke="#A9B2C0"/>`+f('sleep',88,92,1.1)],
  ['report','РЕПОРТ','t',`<path d="M40 62h36l66-42v108L76 88H40q-12 0-12-13t12-13z" fill="#FF5470"/><path d="M48 90l12 46h22L74 88z" fill="#C22C48"/><path d="M158 48l22-14M162 74h26M158 100l22 14" stroke="${L}" stroke-width="8"/>`+f('angry',104,72,.75)],
  ['win','ЗАБРАЛИ','b',`<path d="M56 22H26q0 46 42 46M144 22h30q0 46-42 46" fill="none" stroke-width="10"/><path d="M50 12h100v46q0 46-50 50-50-4-50-50z" fill="#FFC95A"/><path d="M90 106h20v16h22v22H68v-22h22z" fill="#D98F2B"/>`+f('happy',100,56,1.15)+st(170,92,.9)+st(30,96,.7)]]}};
const RAC=[['again','Ещё катку'],['carry','Тащим'],['lag','Это лаги'],['laugh','Ахах'],['lobby','Я в лобби'],['nice','Хорош'],['oops','Я случайно'],['tilt','Минус мораль']];
const PACK=[{id:'rac',n:'Еноты',l:RAC.map(x=>[x[0],x[1]])},...Object.entries(P_).map(([id,p])=>({id,n:p.n,l:p.l.map(x=>[id+'.'+x[0],x[1][0]+x[1].slice(1).toLowerCase()])}))];
const find=k=>{const[p,s]=k.split('.');return s&&P_[p]&&P_[p].l.find(x=>x[0]===s)};
const name=k=>{for(const p of PACK)for(const x of p.l)if(x[0]===k)return x[1];return'Стикер'};
/* c: 'sti' в переписке, пусто в панели */
const draw=(k,c='')=>{const x=find(k);if(!x)return pic('stickers/'+k+'.webp',name(k),c);const t=x[1],fs=Math.min(36,Math.round(272/Math.max(t.length,6)));
 return`<svg class="${c} sv sv-${x[2]}" viewBox="-6 -8 212 212" role="img" aria-label="${name(k)}"><g class="svo">${x[3]}</g><g class="sva">${x[3]}</g><text class="svt" x="100" y="188" text-anchor="middle" font-size="${fs}" transform="rotate(-4 100 180)">${t}</text></svg>`};
return{PACK,draw,name}})();
