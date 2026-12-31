/* Избранное: сердечко на товаре и своя полка в магазине. Хранится у игрока, вход не нужен */
'use strict';
/* набрано несколько номиналов UC: в ключе они через запятую, сердечко сохраняет все сразу */
const favOn=k=>k.split(',').every(x=>(S.fav||{})[x]);
const favB=(k,c)=>{const on=favOn(k),t=on?'Убрать из избранного':'В избранное';return`<button type="button" class="${c}" data-a="fav" data-v="${k}" aria-pressed="${on}" aria-label="${t}" data-tip="${t}">${ic('heart')}</button>`};
/* сначала то, что добавили последним. Товар из выключенного раздела не показываем, но помним */
const favL=()=>Object.entries(S.fav||{}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter(k=>rtOn('#/shop/'+k.split('/').slice(0,2).join('/'))).map(itemOf).filter(Boolean);
const favUI=l=>l.length?`<div class="sec" id="fav"><h2>Избранное<small class="num">${l.length}</small></h2></div><div class="shq fvs">${l.map(i=>shqC(i,1)).join('')}</div>`:'';
/* «Мои товары»: избранное и прошлые покупки в одном окне. Открывается из любого раздела и из корзины */
const mineL=()=>{const f=favL(),w=wasL().filter(i=>!favOn(i.k)).slice(0,8);return[...f,...w]};
const mineB=()=>mineL().length?`<button type="button" class="infb mn" data-a="mine" aria-label="Мои товары: избранное и прошлые покупки" data-tip="Мои товары">${ic('hist')}</button>`:'';
const mineR=i=>{const q=S.cart[i.k]||0;return`<article data-key="mn-${i.k}"><span>${pic(i.img)}</span><div><b>${i.name}</b><small>${i.sub}</small><em class="num">${rub(i.p)}</em></div>${q?qtyUI(q,i.k):`<button type="button" class="b s" data-a="cradd" data-v="${i.k}" aria-label="В корзину: ${esc(i.name)}">В корзину</button>`}</article>`};
const mineUI=()=>{const f=favL(),w=mineL().slice(f.length),o=lastBuy();return(o?repCard():'')+(f.length?`<h3>Избранное</h3><div class="mnl">${f.map(mineR).join('')}</div>`:'')+(w.length?`<h3>Покупал раньше</h3><div class="mnl">${w.map(mineR).join('')}</div>`:'')+(count()&&route()[0]!=='checkout'?`<a class="b w" href="#/checkout">Корзина<span class="num">${rub(total())}</span></a>`:'')};
/* количество поменялось, пока окно открыто: обновляем только его */
const mineUp=()=>{const b=sheet.open&&sheet.querySelector('#mine');if(b)paint(b,mineUI())};
const AFV={mine(){open_('Мои товары','<div id="mine">'+mineUI()+'</div>')},fav(v,b){S.fav=S.fav||{};const on=!favOn(v);v.split(',').forEach(k=>{if(on)S.fav[k]=S.fav[k]||Date.now();else delete S.fav[k]});Amb.tap(1);render();toast(on?'В избранном. Полка с ним стоит в магазине':'Убрано из избранного',{ic:'heart'});
 if(on&&!calm.matches){const n=document.querySelector(`[data-a=fav][data-v="${v}"] svg`);n&&n.animate([{scale:1},{scale:1.45},{scale:.9},{scale:1}],{duration:420,easing:'cubic-bezier(.3,.7,.3,1)'})}}};
