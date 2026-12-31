/* RYVE ARENA: эмблема команды.
   Собирается из формы, знака и цвета, без загрузок и ожидания. Свой логотип сначала смотрит модератор
   (раздел «Место судьи», вкладка «Фото»), до этого на сайте видна собранная эмблема.
   Сервер: сохранить S.em, картинку S.tl и ответ модератора. */
'use strict';
const EMC=[['#E4FF94','#4D7C0F'],['#9BE4FF','#0B3FA8'],['#FFB4A8','#A3160F'],['#FFE08A','#8A4B06'],['#D9C8FF','#5B21B6'],['#A7F3D0','#065F46'],['#FFC2E2','#9D174D'],['#FFCF9E','#B4400A'],['#A5F3FC','#155E75'],['#F1F3F7','#2A2F3A'],['#101114','#CEFF43'],['#1A0F05','#F2B45A']];
const EMN={s:['Щит','Шестигранник','Клин','Герб','Круг','Ромб','Восьмигранник','Штандарт'],m:['Звезда','Корона из граней','Пламя','Волк','Молния','Корона','Прицел','Череп','Меч','Гора','Луна','Солнце','Алмаз','Когти','Трезубец','Шлем','Сердце','Пика','Крылья','Снежинка','Глаз','Соты','Кот','Феникс','Роза ветров','Десант']};
const emDef=()=>({s:3,m:3,c:0});
/* эмблема своей команды берётся из сохранённого */
function emUse(){const e=S.em;if(e){MINE.sh=e.s;MINE.mk=e.m;MINE.c=EMC[e.c]||EMC[0]}else{delete MINE.sh;delete MINE.mk;MINE.c=EMC[0]}
 const t=S.tl,q=t&&(S.mq||[]).find(x=>x.id===t.id);if(q&&q.k==='logo')t.st=q.st;if(t&&t.st===1)MINE.img=t.src;else delete MINE.img}
const emTry=()=>({sh:U.em.s,mk:U.em.m,c:EMC[U.em.c],img:U.eml&&U.eml.src});
const emLogo=()=>{const l=U.eml,t=S.tl;return l?`<span class="note">Проверим и поставим, обычно за час. До этого видна эмблема.</span><button type="button" class="lnk" data-a="emx">Убрать</button>`:U.emo&&t?`<span class="note">${['Твой логотип на проверке','Стоит твой логотип','Логотип не подошёл, загрузи другой'][t.st]}</span>${t.st===2?'':'<button type="button" class="lnk" data-a="emdel">Убрать</button>'}`:''};
const emUI=()=>`<div class="emb" data-emb><div class="emb-v">${crest(emTry(),'l')}<div class="row"><button type="button" class="b s" data-a="emr">Случайная</button><label class="b s">${ic('plus')}Свой логотип<input type="file" data-emf accept="image/png,image/jpeg,image/webp" hidden></label></div><div class="emb-l">${emLogo()}</div><span class="err" role="alert"></span></div>
 <div class="emb-o"><fieldset><legend>Знак</legend><div class="emm">${EMN.m.map((n,i)=>`<button type="button" data-a="em" data-v="m|${i}" aria-pressed="${U.em.m===i}" aria-label="${n}"><svg viewBox="12 12 76 76"><path d="${MARKS[i]}" fill="currentColor" fill-rule="evenodd"/></svg></button>`).join('')}</div></fieldset>
 <fieldset><legend>Форма</legend><div class="emm">${EMN.s.map((n,i)=>`<button type="button" data-a="em" data-v="s|${i}" aria-pressed="${U.em.s===i}" aria-label="${n}"><svg viewBox="0 0 100 100"><path d="${SHAPES[i]}" fill="currentColor"/></svg></button>`).join('')}</div></fieldset>
 <fieldset><legend>Цвет</legend><div class="emm emc">${EMC.map((c,i)=>`<button type="button" data-a="em" data-v="c|${i}" aria-pressed="${U.em.c===i}" aria-label="Цвет ${i+1}" style="--a:${c[0]};--z:${c[1]}"><i></i></button>`).join('')}</div></fieldset></div></div>`;
const emOpen=own=>{U.em=Object.assign({},own&&S.em||emDef());U.eml=null;U.emo=own};
const emDraw=()=>{const b=$('[data-emb]');if(!b)return;const o=b.querySelector('.emb-o').scrollTop,a=document.activeElement&&document.activeElement.dataset.v;b.outerHTML=emUI();const n=$('[data-emb]');n.querySelector('.emb-o').scrollTop=o;const k=a&&n.querySelector(`[data-v="${a}"]`);if(k)k.focus({preventScroll:true})};
/* картинка ужимается до 256 точек по короткой стороне прямо в браузере */
const emFile=f=>new Promise((ok,no)=>{if(!f||!/^image\/(png|jpeg|webp)$/.test(f.type))return no('Подойдёт PNG, JPG или WebP');if(f.size>5e6)return no('Файл больше 5 МБ');const u=URL.createObjectURL(f),i=new Image;i.onload=()=>{URL.revokeObjectURL(u);const m=Math.min(i.naturalWidth,i.naturalHeight);if(m<128)return no('Нужна картинка от 128 × 128');const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(i,(i.naturalWidth-m)/2,(i.naturalHeight-m)/2,m,m,0,0,256,256);ok(c.toDataURL('image/webp',.86))};i.onerror=()=>{URL.revokeObjectURL(u);no('Не получилось открыть файл')};i.src=u});
document.addEventListener('change',e=>{if(!e.target.matches||!e.target.matches('[data-emf]'))return;emFile(e.target.files[0]).then(src=>{U.eml={src};emDraw()},m=>{const x=$('[data-emb] .err');if(x)x.textContent=m})});
/* сохраняем вместе с командой */
const emSave=()=>{S.em=Object.assign({},U.em);if(U.eml){S.mq=S.mq||[];const id='M-'+(201+S.mq.length);S.mq.unshift({id,k:'logo',src:U.eml.src,n:'Логотип команды '+MINE.n,by:me(),st:0});S.tl={id,src:U.eml.src,st:0}}else if(!U.emo)S.tl=null;emUse();return!!U.eml};
const AEM={em(v){const[k,i]=v.split('|');U.em[k]=+i;U.eml=null;emDraw()},emr(){const r=n=>Math.floor(Math.random()*n);U.em={s:r(SHAPES.length),m:r(MARKS.length),c:r(EMC.length)};U.eml=null;emDraw()},emx(){U.eml=null;emDraw()},emdel(){S.tl=null;emUse();render();emDraw();toast('Логотип убран, стоит эмблема')}};
