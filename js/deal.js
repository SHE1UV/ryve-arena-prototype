/* Выгода и подсказки в магазине. Всё считается по ценам из js/data.js: без зачёркнутых цен и выдуманных скидок.
   dlU: сколько единиц в товаре (UC, тысячи ПП, кейсы, месяцы подписки). Сравниваем только одинаковое. */
'use strict';
const dlRows=C=>{if(!C)return[];const g=C.g||'pubg',b=g+'/'+C.id+'/';return C.way?all(C).map(i=>({k:b+i.id,u:i.v,p:i.p,t:'uc'})):C.id==='pp'?C.modes[0][1].map(i=>({k:b+i.id,u:i.v,p:i.p,t:'pp'})):C.id==='prime'?C.modes.flatMap((m,x)=>m[1].map(i=>({k:b+i.id,u:parseInt(i.n),p:i.p,t:'pr'+x}))):all(C).filter(i=>i.qv).flatMap(i=>i.qv.map((q,x)=>({k:b+i.id+'@'+x,u:+q[0].replace(/\D/g,''),p:q[1],t:i.id})))};
const dlSet=k=>{const[g,c]=k.split('/');if(g!=='pubg')return null;const l=dlRows(catOf(g,c)),x=l.find(r=>r.k===k);return x?{x,l:l.filter(r=>r.t===x.t)}:null};
/* на сколько процентов единица дешевле, чем в самом маленьком наборе. Меньше 3% не показываем */
const dlOff=(k,q=1)=>{const s=dlSet(k);if(!s)return 0;const b=s.l.reduce((a,r)=>r.u<a.u?r:a),n=Math.floor((1-s.x.p/s.x.u/(b.p/b.u))*100);return n>2?n:0};
const dlPct=(sum,n,C)=>{const l=dlRows(C);if(!n||!l.length)return 0;const b=l.reduce((a,r)=>r.u<a.u?r:a),x=Math.floor((1-sum/n/(b.p/b.u))*100);return x>2?x:0};
/* самый дешёвый набор ровно на то же количество */
const dlBest=(l,n)=>{const st=l.reduce((a,r)=>{let b=r.u;while(b)[a,b]=[b,a%b];return a},0),M=n/st;if(M>4e3||M%1)return null;const c=new Float64Array(M+1).fill(1e12),f=new Int16Array(M+1).fill(-1);c[0]=0;for(let x=1;x<=M;x++)l.forEach((r,j)=>{const y=x-r.u/st;if(y>=0&&c[y]+r.p+.001<c[x]){c[x]=c[y]+r.p+.001;f[x]=j}});if(c[M]>=1e12)return null;const o={};let x=M,p=0;while(x>0){const r=l[f[x]];o[r.k]=(o[r.k]||0)+1;p+=r.p;x-=r.u/st}return{o,p:Math.round(p*100)/100}};
const dlN=(t,n)=>t==='uc'?nf(n)+' UC':t==='pp'?nf(n*1e3)+' ПП':/^pr/.test(t)?pl(n,'месяц','месяца','месяцев'):pl(n,'кейс','кейса','кейсов');
/* подсказки по корзине: тот же объём дешевле, иначе заметно больше за небольшую доплату */
const dlTips=()=>{const g={},r=[];for(const i of cart()){const s=dlSet(i.k);if(!s)continue;const id=i.C.id+s.x.t,e=g[id]=g[id]||{id,l:s.l,t:s.x.t,n:0,p:0};e.n+=s.x.u*i.q;e.p+=i.p*i.q}
 for(const e of Object.values(g)){const b=dlBest(e.l,e.n);if(b&&e.p-b.p>=1){r.push({...e,o:b.o,h:`Те же ${dlN(e.t,e.n)} дешевле на ${rub(e.p-b.p)}`,s:'Соберём из других наборов',a:'Заменить'});continue}
  const u=e.l.filter(x=>x.u>e.n&&x.u<=e.n*2.2&&x.p-e.p<=Math.max(150,e.p*.6)&&x.p/x.u<e.p/e.n*.97).sort((a,b)=>a.p/a.u-b.p/b.u)[0];
  if(u)r.push(u.p<=e.p?{...e,o:{[u.k]:1},h:`${dlN(e.t,u.u)}, и на ${rub(e.p-u.p)} дешевле`,s:`Сейчас в корзине ${dlN(e.t,e.n)}`,a:'Заменить'}:{...e,o:{[u.k]:1},h:`${dlN(e.t,u.u)} вместо ${dlN(e.t,e.n).replace(/ (UC|ПП|меся.*|кейс.*)$/,'')}`,s:`Доплата ${rub(u.p-e.p)}, выходит дешевле на ${Math.floor((1-u.p/u.u/(e.p/e.n))*100)}%`,a:'Взять'})}return r.slice(0,2)};
const dlUI=()=>{const l=dlTips();return l.length?`<div class="dlb">${l.map(e=>`<div class="dl1" data-key="dl-${e.id}">${ic('spark')}<span><b>${e.h}</b><small>${e.s}</small></span><button type="button" class="b s" data-a="deal" data-v="${e.id}">${e.a}</button></div>`).join('')}</div>`:''};
/* пометка у цены. Выгодный вариант заменяется одним нажатием, вернуть можно из сообщения */
const dlTag=k=>{const n=dlOff(k);return n?`<i class="dlt">выгода ${n}%</i>`:''};
const ADL={deal(v){const e=dlTips().find(x=>x.id===v);if(!e)return;const was=Object.assign({},S.cart);e.l.forEach(r=>setQ(r.k,0));for(const k in e.o)setQ(k,e.o[k]);render();toast('Заменили на выгодный набор',{act:['Вернуть',()=>{S.cart=was;render()}]})}};
