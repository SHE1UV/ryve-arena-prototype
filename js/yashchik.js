/* Ящики в «Наборах»: один прямой ящик лицом к нам и пять сцен, в которых он меняется.
   Yash(куда, вид) → {go(ключ, подпись, количество), tick(dt), reset()}
   Виды: lenta конвейер, lift грузовой лифт, polka стеллаж, pole сброс на поле, kran ящик на тросах.
   Все фоны сняты той же камерой, низ ящика стоит на 77% высоты кадра */
'use strict';
const Yash=(()=>{
const P='assets/sceny/',calm=matchMedia('(prefers-reduced-motion:reduce)'),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=u=>{u=cl(u);return u*u*u*(10-15*u+6*u*u)},rn=(a,b)=>a+Math.random()*(b-a);
/* w: ширина в долях кадра, hv: висит над опорой */
const KD={lednik:{w:.36},first:{w:.36},materials:{w:.36},emblem:{w:.17,hv:1},mythic:{w:.36}},KS=Object.keys(KD);/* подарки ПП: для концептов */Object.assign(KD,{moto:{w:.36},plane:{w:.46,hv:1},air:{w:.40,hv:1},p125:{w:.40,hv:1}});
const BG={lenta:'lenta',lift:'lift',polka:'polka',pole:'pole',kran:'kran'},NZ={lenta:84.5,lift:0,polka:84,pole:0,kran:0};
const snd=(k,d,n)=>{if(!calm.matches&&typeof Amb!=='undefined'&&Amb.fx)Amb.fx(k,d,n)};
return function(r,kind='lenta',vis=()=>1){
 const el=(p,h)=>{p.insertAdjacentHTML('beforeend',h);return p.lastElementChild},dir=kind==='lenta'?P:P+'k/',bg=el(r,`<div class="ybg ${kind}"></div>`),im=s=>`<img src="${s}" alt="">`;
 if(kind==='polka')bg.innerHTML=KS.concat(KS[0],KS[1]).map(()=>im(dir+'polka.webp')).join('');else bg.innerHTML=im(dir+BG[kind]+'.webp');
 const cv=el(r,'<canvas class="ycv"></canvas>'),g=cv.getContext('2d'),w0=el(r,'<div class="ywr"></div>'),nb=el(r,`<b class="ynb num" aria-hidden="true" style="top:${NZ[kind]}%"></b>`),fg=el(r,'<canvas class="ycv yfg"></canvas>'),f=fg.getContext('2d');
 const I={},it=k=>I[k]||(I[k]=(()=>{const e=el(w0,`<div class="yit${KD[k].hv?' hv':''}"><i></i>${kind==='kran'?`<img class="ykr" src="${dir}kryuk.webp" alt="">`:''}<img src="${P}g-${k}.webp" alt="" role="img"></div>`),i=e.lastElementChild;return{e,i,ok:i.decode().catch(()=>0)}})());
 let cur='',old='',t=9,d=1,off=0,nx='',T=1,W=0,H=0,D=[],hit=1,cam=0,c0=0,c1=0,dr=1;
 const fit=()=>{const w=r.clientWidth,h=r.clientHeight,q=Math.min(1.5,devicePixelRatio||1);if(w&&(w!==W||h!==H)){W=w;H=h;for(const c of[cv,fg]){c.width=w*q;c.height=h*q;c.getContext('2d').setTransform(q,0,0,q,0,0)}dr=1;return 1}};
 const wd=k=>Math.min(KD[k].w,vis()*(KD[k].hv?.5:.78)),put=(k,x,y,on=1)=>{const o=I[k];if(!o)return;o.e.style.width=wd(k)*100+'%';o.e.style.visibility=on?'visible':'hidden';o.e.style.transform=`translate3d(calc(-50% + ${x.toFixed(1)}px),${y.toFixed(1)}px,0)`};
 /* лента: стыки и потёртости едут вместе с ящиком. Дальний край чуть уже ближнего, поэтому линии сходятся к середине */
 const SC=Array.from({length:46},(_,i)=>[(i*.61803)%1,(i*.7548)%1,.006+.02*((i*.37)%1),.05+.10*((i*.53)%1)]);
 const belt=()=>{const y0=H*.7405,y1=H*.7895,st=W*.105,n=Math.ceil(W/st/2)+2;g.clearRect(0,0,W,H);const X=(x,v)=>W/2+x*(.945+.055*v),o=((off%st)+st)%st;for(let i=-n;i<=n;i++){const x=i*st+o;g.beginPath();g.moveTo(X(x,0),y0);g.lineTo(X(x,1),y1);g.strokeStyle='#ffffff1f';g.lineWidth=W*.0011;g.stroke();g.beginPath();g.moveTo(X(x,0)+W*.0016,y0);g.lineTo(X(x,1)+W*.0018,y1);g.strokeStyle='#000000b0';g.lineWidth=W*.0020;g.stroke()}
  const L=W*1.3;for(const[a,b,l,al]of SC){const x=((a*L+off)%L+L)%L-L/2,v=.12+.76*b,y=y0+(y1-y0)*v;g.strokeStyle=`rgba(200,205,214,${al})`;g.lineWidth=H*.0011;g.beginPath();g.moveTo(X(x,v),y);g.lineTo(X(x+l*W,v),y);g.stroke()}};
 const dust=(y,n,c)=>{for(let i=0;i<n;i++){const s=i%2?1:-1;D.push({x:.5+s*rn(.02,.17),y,vx:s*rn(.03,.12),vy:-rn(.004,.035),r:rn(.012,.03),k:rn(.02,.05),t:0,l:rn(.8,1.8),a:rn(.10,.24),c})}},PF={},pf=c=>PF[c]||(PF[c]=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,c);q.addColorStop(.5,c+'66');q.addColorStop(1,c+'00');x.fillStyle=q;x.fillRect(0,0,64,64);return k})());
 const layout=()=>{const k=cur,far=W*(vis()/2+.24);for(const q in I)if(q!==cur&&q!==old)put(q,0,0,0);const u=t/T;
  if(kind==='lenta'){const s=W*(vis()/2+.22)+0,e=sm(u);put(cur,d*s*(1-e),0);if(old)put(old,-d*s*e,0,u<1)}
  else if(kind==='lift'){const a=sm(u/.46),b=sm((u-.50)/.50),h=H*.5;if(old)put(old,0,h*a,u<.47);put(cur,0,old||u<1?h*(1-b):0,u>=.5);bg.style.setProperty('--sh',u<1?cl(Math.min(u*9,(1-u)*7)):0)}
  else if(kind==='polka'){cam=c0+(c1-c0)*sm(u);const bw=W*.8;bg.style.transform=`translate3d(${(-(cam+1)*bw-W*.1+W*.2).toFixed(1)}px,0,0)`;KS.forEach((q,i)=>{if(!I[q])return;put(q,(i-cam)*bw,0,Math.abs(i-cam)<1.25)})}
  else if(kind==='pole'){const F=.42,y=cl((t-.34)/F),sq=t>.76?Math.exp(-(t-.76)*9)*Math.cos((t-.76)*24)*.03:0;if(old)put(old,0,0,t<.3);put(cur,0,-(1-y*y)*H*1.1,t>.32||!old&&t>.3);I[cur].i.style.transform=sq?`scale(${1+sq*.7},${1-sq})`:'';if(!hit&&y>=1){hit=1;snd('land');dust(.775,22,'#9a917c')}}
  else if(kind==='kran'){const a=sm(u/.48),b=sm((u-.42)/.58);if(old)put(old,0,-H*1.05*a,u<.5);put(cur,0,-H*1.05*(1-b),u>=.42);if(!hit&&u>.96){hit=1;snd('latch');dust(.775,8,'#8b8f98')}}};
 return{kind,it,bg,
 reset(){cur=old='';t=9;off=0;for(const q in I)put(q,0,0,0)},
 go(k,alt,n){nx=k;const c=it(k);if(kind==='polka')KS.forEach(it);return c.ok.then(()=>{if(nx!==k)return;c.i.alt=alt||'';const s=n?'×'+n:'';if(nb.textContent!==s){const ch=nb.textContent&&s&&cur===k;nb.textContent=s;if(ch&&!calm.matches)nb.animate([{opacity:0},{opacity:.9}],{duration:260});if(ch)snd('gate',0,4)}
   dr=1;if(cur===k)return;const i=KS.indexOf(k),j=KS.indexOf(cur);old=cur;d=cur&&i<j?-1:1;cur=k;c0=j<0?i-(calm.matches?0:.55):cam;c1=i;hit=0;t=calm.matches?99:0;T=kind==='lenta'?1.45:kind==='lift'?old?1.9:1.9:kind==='polka'?1.15:kind==='kran'?old?2.4:2.4:1.2;if(calm.matches){hit=1;old=''}else snd(kind==='lenta'||kind==='polka'?'belt':kind==='pole'?'fall':'gate',0,kind==='lenta'?1.3:1)
   if(!old&&kind==='lift'){/* первый ящик сразу поднимается */t=T*.5}if(!old&&kind==='kran')t=T*.42})},
 tick(dt){const D0=Math.min(dt,1/30),rs=fit();if(!cur)return;const was=t;t+=D0;const mv=was<T||rs||dr;if(mv){const e0=sm(was/T),e1=sm(t/T),s=W*(vis()/2+.22);if(kind==='lenta'){if(was<T)off-=d*s*(e1-e0);belt()}if(t>=T&&was<T)old='';layout();dr=0}
  if(D.length||this.cl){f.clearRect(0,0,W,H);this.cl=D.length;for(let i=D.length;i--;){const p=D[i];p.t+=D0;if(p.t>p.l){D.splice(i,1);continue}p.vx*=1-D0*1.6;p.x+=p.vx*D0;p.y+=p.vy*D0;const R=(p.r+p.k*p.t)*W,u=p.t/p.l;f.globalAlpha=p.a*Math.min(1,u*7)*(1-u);f.drawImage(pf(p.c),p.x*W-R,p.y*H-R*.7,R*2,R*1.4)}f.globalAlpha=1}}}}})();
