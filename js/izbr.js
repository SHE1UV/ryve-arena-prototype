/* Избранное: сердечко на товаре и своя полка в магазине. Хранится у игрока, вход не нужен */
'use strict';
const favOn=k=>!!(S.fav||{})[k];
const favB=(k,c)=>{const on=favOn(k),t=on?'Убрать из избранного':'В избранное';return`<button type="button" class="${c}" data-a="fav" data-v="${k}" aria-pressed="${on}" aria-label="${t}" data-tip="${t}">${ic('heart')}</button>`};
/* сначала то, что добавили последним. Товар из выключенного раздела не показываем, но помним */
const favL=()=>Object.entries(S.fav||{}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter(k=>rtOn('#/shop/'+k.split('/').slice(0,2).join('/'))).map(itemOf).filter(Boolean);
const favUI=l=>l.length?`<div class="sec" id="fav"><h2>Избранное<small class="num">${l.length}</small></h2></div><div class="shq fvs">${l.map(i=>shqC(i,1)).join('')}</div>`:'';
const AFV={fav(v,b){S.fav=S.fav||{};const on=!S.fav[v];if(on)S.fav[v]=Date.now();else delete S.fav[v];Amb.tap(1);render();toast(on?'В избранном. Полка с ним стоит в магазине':'Убрано из избранного',{ic:'heart'});
 if(on&&!calm.matches){const n=document.querySelector(`[data-a=fav][data-v="${v}"] svg`);n&&n.animate([{scale:1},{scale:1.45},{scale:.9},{scale:1}],{duration:420,easing:'cubic-bezier(.3,.7,.3,1)'})}}};
