/* RYVE ARENA: живые сцены магазина для ПП, Наборов, Миравикса, Bentley, Metro, Подписок и Дома.
   Sceny.has(id) есть ли сцена у раздела; Sceny.sync(c) показать товар c (из ctx) на сцене; Sceny.sync(null) убрать.
   Sceny.vhod(куда) дверь сейфа открывается и ведёт в корзину.
   Картинки сцен лежат в assets/sceny. У каждой сцены: init(r) собрать, go(o,i) показать товар, tick(dt) кадр холста.
   o: [название, цена, картинка, высота в % сцены, данные сцены, , цвет] */
window.Sceny=(()=>{
'use strict';
const P='assets/sceny/',calm=matchMedia('(prefers-reduced-motion:reduce)'),rn=(a,b)=>a+Math.random()*(b-a),nf=n=>Math.round(n).toLocaleString('ru-RU'),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ez=t=>1-Math.pow(1-cl(t),3),mob=()=>innerWidth<=860;
const H=f=>'assets/'+(typeof HD!=='undefined'&&HD.has(f)?f.replace('shop/','shop/hd/'):f);
/* на телефоне видна только середина сцены: сдвигаем предметы к центру */
const X=(x,k=.52)=>innerWidth<=700?50+(x-50)*k:x,Z=(s,k=.68)=>innerWidth<=700?s*k:s;
const st=document.createElement('div');st.className='svr';
/* какая доля сцены видна по ширине: по ней ставим предметы, чтобы край экрана их не резал */
const fr=()=>{const s=st.closest('.stg');return s&&st.clientWidth?cl(s.clientWidth/st.clientWidth,.3,1):1};
let tm=[],raf=0;
const later=(f,ms)=>tm.push(setTimeout(f,calm.matches?0:ms)),el=(p,h)=>{p.insertAdjacentHTML('beforeend',h);return p.lastElementChild},pos=(e,x,y,s)=>{e.style.setProperty('--x',x+'%');e.style.setProperty('--y',y+'%');e.style.setProperty('--s',s+'%')};
const fx=(k,d,n)=>{if(!calm.matches&&typeof Amb!=='undefined'&&Amb.fx)Amb.fx(k,d,n)};
const an=(e,k,o)=>calm.matches?null:e.animate(k,o),off=e=>e.getAnimations().forEach(a=>a.cancel());
const shake=(p=7)=>an(st,[{transform:'none'},{transform:`translate(${-p}px,${p*.6}px)`},{transform:`translate(${p*.8}px,${-p*.6}px)`},{transform:`translate(${-p*.4}px,${p*.3}px)`},{transform:'none'}],{duration:340});
/* холст сцены */
function cv(r){const c=el(r,'<canvas class="sf"></canvas>'),g=c.getContext('2d');return{c,g,fit(){const q=Math.min(Lite.on?1:1.6,devicePixelRatio),w=Math.round(st.clientWidth*q),h=Math.round(st.clientHeight*q);if(c.width!==w||c.height!==h){c.width=w;c.height=h}else g.clearRect(0,0,w,h);return[w,h]}}}
function dots(){const P=[];return{P,add(o){P.push(Object.assign({t:0,g:0,l:1.5,r:2,vx:0,vy:0,c:'#fff',a:1},o))},draw(g,W,H,dt){for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.l){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.star)continue;g.globalAlpha=p.a*Math.min(1,p.t*6,(p.l-p.t)*2);g.fillStyle=p.c;g.beginPath();g.arc(p.x*W,p.y*H,p.r*W/1440,0,7);g.fill()}g.globalAlpha=1}}}
/* мягкие клубы: пыль, туман, дым из-под колёс */
const PUF={};const puf=c=>PUF[c]||(PUF[c]=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d'),d=g.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,c);d.addColorStop(.45,c+'66');d.addColorStop(1,c+'00');g.fillStyle=d;g.fillRect(0,0,128,128);return k})());
/* цветной сигнальный дым: клубы с объёмом, свет сверху слева. Рисунок клуба собираем один раз */
const KLB=[];const klub=()=>KLB.length?KLB:(()=>{let z=11;const R=()=>(z=z*16807%2147483647)/2147483647;for(let n=0;n<5;n++){const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');const B=[];for(let i=0;i<26;i++){const a=R()*6.28,d=Math.sqrt(R())*46;B.push([80+Math.cos(a)*d,80+Math.sin(a)*d*.9,13+R()*17*(1-d/80)])}B.sort((a,b)=>b[0]+b[1]-a[0]-a[1]);
 for(const[x,y,q]of B){const l=cl(.62-(x+y-160)/130),v=(a,b)=>a+(b-a)*l|0,k=g.createRadialGradient(x-q*.38,y-q*.42,q*.05,x,y,q);k.addColorStop(0,`rgba(${v(178,246)},${v(38,112)},${v(38,92)},.95)`);k.addColorStop(.5,`rgba(${v(140,214)},${v(20,52)},${v(26,48)},.9)`);k.addColorStop(.82,`rgba(${v(92,164)},${v(12,28)},${v(20,34)},.7)`);k.addColorStop(1,`rgba(${v(80,150)},12,22,0)`);g.fillStyle=k;g.fillRect(x-q,y-q,q*2,q*2)}KLB.push(c)}return KLB})();
function signal(){const P=[];return{P,add(o){P.push(Object.assign({t:0,l:3,r:.02,k:.03,vx:0,vy:0,a:.8,n:Math.random()*5|0,q:rn(-.5,.5),w:rn(-.14,.14)},o))},draw(g,W,H,dt){for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t>p.l){P.splice(i,1);continue}const u=p.t/p.l;p.vy*=1-dt*.22;p.vx-=dt*.002;p.x+=(p.vx+.010*Math.sin(p.t*1.7+p.q))*dt;p.y+=p.vy*dt;const R=(p.r+p.k*Math.sqrt(u)*p.l*.62)*W;g.save();g.globalAlpha=p.a*Math.min(1,u*9)*(1-u*u)**1.4;g.translate(p.x*W,p.y*H);g.rotate(p.q+p.w*p.t);g.drawImage(klub()[p.n],-R,-R,R*2,R*2);g.restore()}}}}
function smoke(){const P=[];return{P,add(o){P.push(Object.assign({t:0,l:2,r:.05,k:.05,vx:0,vy:0,a:.3,c:'#8a8f98'},o))},draw(g,W,H,dt){for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.l){P.splice(i,1);continue}p.vx*=1-dt*.9;p.vy*=1-dt*.5;p.x+=p.vx*dt;p.y+=p.vy*dt;const R=(p.r+p.k*p.t)*W,u=p.t/p.l;g.globalAlpha=p.a*Math.min(1,u*6)*(1-u);g.drawImage(puf(p.c),p.x*W-R,p.y*H-R,R*2,R*2)}g.globalAlpha=1}}}

/* ---------- ПП: одна курица на все количества (js/hen.js), подарки показываем картинкой ---------- */
/* счёт битвы виден, только когда игрок сам его вписал */
const own=()=>typeof S!=='undefined'&&S.bs||null;
/* рубильник: свет гаснет, в темноте меняется кадр, лампы загораются и камера чуть подъезжает. Общий для Bentley и подарков */
const lampy=(b,on)=>{off(b);b.style.filter=on?'none':'brightness(0)';
 if(!on){fx('dark');an(b,[{filter:'brightness(1) contrast(1)'},{filter:'brightness(.45) contrast(1.6)',offset:.45},{filter:'brightness(0) contrast(1.6)'}],{duration:420,easing:'cubic-bezier(.4,0,.3,1)'});return}
 fx('lamps');an(b,[{filter:'brightness(0) contrast(2)'},{filter:'brightness(.5) contrast(1.9)',offset:.16},{filter:'brightness(.5) contrast(1.7)',offset:.32},{filter:'brightness(1) contrast(1)'}],{duration:1250,easing:'ease-out'});an(b,[{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:2600,easing:'cubic-bezier(.16,.7,.2,1)'})};
/* подарки ПП стоят в ангаре, каждый снят целым кадром: вес, тень и блик на бетоне настоящие. Число: ширина предмета в кадре, по ней сцена отъезжает на узком экране */
const GF={moto:['moto',.28],plane:['plane',.88],air:['air',.86],p125:['heli',.86]};
const angar=r=>{const b=el(r,'<img class="sf svav gfa" alt="" style="opacity:1;filter:brightness(0)">'),I={},im=k=>I[k]||(I[k]=(()=>{const i=new Image();i.src=P+'angar/'+GF[k][0]+'.webp';i.ok=i.decode().catch(()=>0);return i})());let m='',nx='';b.style.visibility='hidden';
 return{show(k,alt){nx=k;const put=()=>im(k).ok.then(()=>{if(nx!==k)return;b.src=I[k].src;b.alt=alt;b.style.visibility='visible';b.decode().catch(()=>0).then(()=>{if(nx!==k)return;if(calm.matches){b.style.filter='none';return}lampy(b,true);m='on';Object.keys(GF).forEach((x,i)=>later(()=>im(x),300+i*200))})});if(calm.matches)return put();if(m==='on'){m='off';lampy(b,false);later(put,440)}else{m='off';b.style.filter='brightness(0)';later(put,120)}},hide(){nx='';m='';off(b);b.style.visibility='hidden';b.style.filter='brightness(0)'}}};
/* ПП: курица на съёмке. EK: экраны видеокамер [x, y, ширина, высота], VS: где стоят вспышки, всё в долях кадра */
const EK=[[.1774,.4115,.1142,.1285]],KS=.80,VS=[[.232,.372],[.700,.118],[.300,.118]];
/* строка с временем прихода: общая для ПП и Дома, видна только у товаров «к концу битвы» */
const pbt=r=>{const z=el(r,'<div class="pbt"><p><span></span> <b class="num"></b></p><div class="pbr"><span></span><button data-a="btime"></button></div></div>'),b=z.querySelector('b');let r0=0;
 return{e:z,off(){z.style.display='none';cancelAnimationFrame(r0)},
 /* часы бегут от начала последней десятиминутки до прихода */
 on(w,run){const q=bat(),k=z.querySelector('button');z.style.display='';z.querySelector('p span').textContent=w+' придут в';z.querySelector('.pbr span').textContent='Сопернику на ответ '+q.l;k.innerHTML='Конец битвы <b class="num">'+q.e+'</b>'+ic('pen');k.setAttribute('aria-label','Конец битвы в '+q.e+', изменить');cancelAnimationFrame(r0);const p=n=>String(n).padStart(2,'0'),tx=m=>{m=(m+1440)%1440;return p(m/60|0)+':'+p(m%60)};
  if(!run||calm.matches||document.hidden){b.textContent=q.t;return}const t0=performance.now(),n=[5,7,9][q.i],f=t=>{const u=cl((t-t0)/run);b.textContent=tx(q.q-n+Math.floor(n*(1-(1-u)*(1-u))+.001));if(u<1)r0=requestAnimationFrame(f)};f(t0)}}};
/* ---------- ПП к концу битвы: та же курица в шлеме следит за часами на крыле ----------
   Часы показывают настоящее время прихода. Пока стрелка идёт, она смотрит на них, в нужную минуту часы звенят и приходят очки.
   Дальше раз в несколько секунд курица снова сверяет время. DB секунд до прихода */
const DB=2.6;
/* ---------- ПП сразу: курица на съёмке. Вспышки камер греют её, и она загорается ---------- */
const pp={init(r){this.r=r;this.b1=el(r,'<img class="sf bg on" src="'+P+'studia.webp" alt="">');this.b2=el(r,'<img class="sf bg" alt="">');this.kam=el(r,'<img class="o kam" src="'+P+'kamera.webp" alt="">');this.sc=EK.map(([x,y,w,h])=>{const c=el(r,`<canvas class="pek" aria-hidden="true" style="left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%"></canvas>`);c.width=460;c.height=Math.round(460*h*9/(w*16));return c.getContext('2d')});this.vs0=VS.map(([x,y])=>el(r,`<i class="vsp" style="left:${x*100}%;top:${y*100}%"></i>`));this.nv=1.2;this.rf=el(r,'<canvas class="hrf" aria-hidden="true"></canvas>');this.sh=el(r,'<i class="shd hsh"></i>');this.ar=angar(r);this.sv=cv(r);this.sg=signal();this.pch=new Image();this.c=el(r,'<canvas class="o ob" role="img"></canvas>');this.vl=el(r,'<i class="sf vsl"></i>');this.fg=el(r,'<i class="sf fgl"></i>');this.fv=cv(r);this.fs=smoke();this.fd=dots();this.h=Hen(this.c);this.h.on((k,n)=>k==='fire'?n===1&&fx('rise'):k==='ash'?fx('fall',.4,1.4):fx('latch'));mou(this,this.c);this.tx=this.ty=0;this.T=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse')this.at=this.T},{passive:true});
  this.bT=99;this.bt=pbt(r);
  this.vs=el(r,'<div class="svv"><div class="svr2"><div style="color:#FFC27A"><small>Ты</small><b class="num"></b></div><div style="color:#8AD4FF"><small>Соперник</small><b class="num"></b></div></div><div class="svl"><i></i></div><p></p><button class="svsb" data-a="bsfix"></button></div>')},
 reset(){this.bO=0;this.dz=-1;this.sg.P.length=0},
 go(o){const add=o[4],ow=own(),F=fr(),s=F<.47?Math.min(54,F*(o[7]>0?125:112)):56/Math.max(.85,Math.min(1,F/.74)),B=o[7]>0,G=o[5],hn=!G;this.c.style.opacity=hn?1:0;/* узкий экран: общий план не помещается, поэтому камера стоит слева вплотную, а курица справа. KS размер камеры, её правый край чуть левее середины */{const nr=F<.47,mz=G?Math.min(1,F*.97/GF[G][1]):nr||!hn?1:Math.min(1,F/.74);this.r.style.setProperty('--mz',mz);st.classList.toggle('vfn',nr&&!B);st.classList.toggle('btl',B&&!G);this.rf.style.display=B?'none':'';{const k=nr?KS:1,tx=nr?.5-F*.03-.2995*k:0,X=x=>(tx+x*k)*100+'%',Y=y=>(1-(1-y)*k)*100+'%';this.hx=nr&&!B?50+F*21:50;this.kam.style.cssText=`left:${tx*100}%;width:${620/19.2*k}%;height:${k*100}%`;this.kam.classList.toggle('on',nr&&hn&&!B);/* камера с общего плана не должна выглядывать слева */{const d=nr?Math.max(0,31-(50-F*50)):0;this.b1.style.left=-d+'%';this.b1.style.right='auto'}EK.forEach(([x,y,w,h],i)=>{const c=this.sc[i].canvas.style;c.left=X(x);c.top=Y(y);c.width=w*k*100+'%';c.height=h*k*100+'%'});this.vs0.forEach((x,i)=>{x.style.left=i||!nr?(nr?50+(i>1?-1:1)*F*42:VS[i][0]*100)+'%':X(VS[0][0]);x.style.top=i?VS[i][1]*100+'%':Y(VS[0][1])})}}this.b1.classList.toggle('on',hn&&!B);this.b2.classList.toggle('on',hn&&B);st.classList.toggle('gift',!hn);if(!G&&this.G)this.ar.hide()
  if(B&&!G){if(!this.b2.src){this.b2.src=P+'k/zasada.webp';this.pch.src=P+'k/h-parashut.webp';}const q=bat(),nw=!this.bO||this.bq!==q.q;this.bq=q.q;this.bO=1;this.h.hat(1);if(nw){this.bT=calm.matches?99:0;this.hit=calm.matches;this.lp=calm.matches?9:-1;this.bz=calm.matches?1:0;this.n=0;this.dz=calm.matches?3:-1;this.sg.P.length=0;this.bt.on('Очки',calm.matches?0:DB*1e3)}}else{this.bt.off();this.dz=-1;this.sg.P.length=0;if(this.bO){this.bO=0;this.n=0;this.h.hat(null);this.h.wing(0,null,0);this.h.bush(null)}}
  this.B=B;
  this.G=G||null;this.want=0;this.sh.style.opacity=hn?1:0;
  if(G){this.n=0;this.ar.show(G,o[0])}
  else if(hn){const hx=this.hx;pos(this.c,hx,78.6+s*.125,s);pos(this.sh,hx,78.6,s*.40);{const w=s*9/16*.86;this.rf.style.cssText=`left:${hx-w/2}%;top:78.5%;width:${w}%;height:${s*.20}%`}this.sh.style.scale=1;this.c.setAttribute('aria-label',o[0]);if(this.n!==add){/* к концу битвы курица не горит: сколько пришло очков, видно по сигнальному дыму */const v=B?20:add/1e3;this.h.set(v,calm.matches||B&&!this.hit);if(B&&!this.hit)this.h.still();this.n=add;this.dr=0;this.nv=Math.min(this.nv,.35)}}else this.n=0;
  const vs=ow&&!B;this.vs.style.display=vs?'':'none';if(vs){const[A,B]=ow,v=A+add,b=this.vs.querySelectorAll('b'),x=this.vs.lastChild;b[0].textContent=nf(v);b[1].textContent=nf(B);this.vs.classList.toggle('lg',nf(v).length+nf(B).length>18);this.vs.querySelector('i').style.width=v/(v+B||1)*100+'%';this.vs.querySelector('p').textContent=v===B?'Счёт равный':v>B?'С этим пополнением ты впереди на '+nf(v-B):'Не хватает '+nf(B-v);const q=typeof bsFix==='function'&&v<=B&&bsFix();x.style.display=q?'':'none';if(q)x.textContent='Взять '+q.n}},
 /* отражение в полированном полу: перевёрнутый низ курицы, чем выше прыжок, тем дальше оно уходит */
 otr(){const c=this.c,k=this.rf;if((this.of=(this.of||0)+1)%2||c.width<20)return;const g=k.getContext('2d'),W=k.width=260,q=k.width/(c.width*.86),H=k.height=Math.round(c.height*.20*q),b=c.height*.875;g.setTransform(q,0,0,-q,0,0);g.drawImage(c,-c.width*.07,-b-this.h.up/180*c.height)},
 /* на экранах камер та же курица крупным планом. Пока она разогревается, вспышки щёлкают чаще и ярче */
 shoot(D){{const z=this.h.film?sm(this.h.ash):0;this.zm=(this.zm||0)+(z-(this.zm||0))*Math.min(1,D*(z?1.1:6))}this.ek=(this.ek||0)+D;if(this.ek>.045||!this.e0){this.ek=0;this.e0=1;const c=this.c,w=c.width,h=c.height,ash=this.h.film;if(w>10)this.sc.forEach((g,i)=>{const W=g.canvas.width,H=g.canvas.height,s=H/h*(1.10+.62*(this.zm||0)),F=this.lt||0;const l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,'#5a3a22');l.addColorStop(.66,F>.02?'#b5672f':'#94623a');l.addColorStop(.67,'#5b3a24');l.addColorStop(1,'#2c1b11');g.fillStyle=l;g.fillRect(0,0,W,H);const k=g.createRadialGradient(W/2,H*.5,0,W/2,H*.5,W*.55);k.addColorStop(0,`rgba(255,${190-60*F|0},120,${.34+.3*F})`);k.addColorStop(1,'rgba(255,170,100,0)');g.fillStyle=k;g.fillRect(0,0,W,H);
   /* низ курицы на полу кадра: и живая, и пепел видны целиком */g.fillStyle='#0007';g.beginPath();g.ellipse(W/2,H*.915,H*.36,H*.035,0,0,7);g.fill();g.imageSmoothingQuality='high';g.drawImage(c,W/2-w*s*.5,H*.92-h*.875*s,w*s,h*s);
   g.strokeStyle='#ffffff8c';g.lineWidth=H*.008;g.beginPath();for(const[x,y,p,q]of[[.05,.08,1,1],[.95,.08,-1,1],[.05,.92,1,-1],[.95,.92,-1,-1]]){g.moveTo(W*x,H*(y+q*.09));g.lineTo(W*x,H*y);g.lineTo(W*(x+p*.05),H*y)}g.stroke();if(this.T%1.4<.9){g.fillStyle='#ff3b30';g.beginPath();g.arc(W*.10,H*.17,H*.032,0,7);g.fill()}})}
  if(calm.matches)return;this.nv-=D;if(this.nv>0)return;const hot=this.h.hot,k=cl((this.n||0)/1e6),i=Math.random()*this.vs0.length|0;this.nv=hot?rn(.20,.42):this.h.film?rn(1.6,3):rn(.9,2.3)-.45*k;if(hot){this.h.flash();fx('flash')}an(this.vs0[i],[{opacity:0,transform:'translate(-50%,-50%) scale(.5)'},{opacity:1,transform:`translate(-50%,-50%) scale(${hot?1.35:1})`,offset:.12},{opacity:0,transform:'translate(-50%,-50%) scale(1.15)'}],{duration:340,easing:'ease-out'});an(this.vl,[{opacity:0},{opacity:hot?.8:.55,offset:.12},{opacity:0}],{duration:420,easing:'ease-out'})},
 /* огонь светит на пол и стену, от него летят искры, уголь дымит */
 fire(D){const s=this.h.heat,a=this.h.film?this.h.ash:0,F=cl((s-1.4)/4)*(1-cl((s-7.6)/1.2)*.62)*(1-a);this.lt=(this.lt||0)+(F-(this.lt||0))*Math.min(1,D*3);const T=this.T,k=this.lt*(.80+.12*Math.sin(T*9.1)+.08*Math.sin(T*23.7+1));this.fg.style.opacity=k.toFixed(3);if(calm.matches)return;const q=parseFloat(this.c.style.height)||50;
  if(this.lt>.05&&Math.random()<D*34*this.lt)this.fd.add({x:this.hx/100+rn(-.06,.06)*q/56,y:rn(.50,.72),vx:rn(-.012,.018),vy:-rn(.07,.20),g:rn(-.03,.05),l:rn(.7,1.7),r:rn(.7,1.9),c:Math.random()<.5?'#ffb54a':'#ff7a2a',a:.95});
  if((s>5||this.h.film)&&a<.9&&Math.random()<D*7)this.fs.add({x:this.hx/100+rn(-.03,.03),y:.42,vx:rn(-.004,.014),vy:-rn(.04,.075),r:.016,k:.030,l:rn(2.2,3.4),a:.16*cl((s-4.6)/3),c:'#6a625c'});
  if(this.fd.P.length||this.fs.P.length||this.fk){const[W,H]=this.fv.fit(),g=this.fv.g;this.fs.draw(g,W,H,D);g.globalCompositeOperation='lighter';this.fd.draw(g,W,H,D);g.globalCompositeOperation='source-over';this.fk=this.fd.P.length+this.fs.P.length}},
 /* часы: 20:59 это 59 минут после 20:00, поэтому считаем от этого часа */
 chs(dt){this.bT+=dt;const T=this.bT,q=this.bq,n=[5,7,9][bat().i],u=cl(T/DB),a=T-DB,sg=(e0,l)=>sm((T-e0)/.5)*(1-sm((T-e0-l)/.55));
  /* засада: курица сидит в кусте, над ветками видны шлем и крыло с часами. Звонок, прыжок, и куст остаётся позади */
  if(this.lp>=0&&this.lp<9){this.lp+=dt;if(!this.bz&&this.lp>.32)this.bz=1}
  this.h.bush({z:this.bz,w:this.bz?sm((this.lp-.32)/.5):0,r:this.lp<0?.012*Math.sin(T*2.1)+.03*Math.sin(T*17)*Math.max(0,Math.sin(T*2.4))**6:this.lp<1.5?.085*Math.sin(this.lp*26)*Math.exp(-this.lp*3.2):.006*Math.sin(T*1.3)});
  let w=T<DB+3?sm((T+.6)/.5)*(1-sm((a-1.7)/.6)):sg(DB+3+Math.floor((T-DB-3)/7)*7+3.4,1.7);if(calm.matches)w=1;const z=a>0&&a<1.3&&!calm.matches?1.3-a:0;this.h.wing(.95*w,q-1200-n+n*(1-(1-u)*(1-u)),z,q-1200+[5,3,1][bat().i]);this.bw=w;if(!this.hit&&a>=0){this.hit=1;fx('latch');fx('leaf',.12);this.lp=0;this.dr=0;this.h.hop(3.5)}if(this.lp<0)this.dz=-1;else if(this.dz<0&&this.lp>.34){this.dz=0;fx('jump')}},
 /* посылка: далеко в поле, в стороне от курицы, на парашюте садится аирдроп, и над ним встаёт столб красного дыма.
    Чем больше очков, тем он выше. Всё это позади курицы, лицо и часы не закрывает */
 dym(D){const on=this.B&&this.dz>=0,sv=this.sv;if(!on&&!this.sg.P.length){if(this.dk){this.dk=0;sv.fit()}return}this.dk=1;const s=parseFloat(this.c.style.height)||50,q=s/100,U=q*9/16,X=this.hx/100-U*(fr()<.47?.45:.98),Y=.555,Z=U*.05,k=cl(Math.log10(Math.max(1e4,this.n||1e4)/1e4)/2),still=calm.matches,DN=1.5;
  if(on){const was=this.dz;this.dz=still?9:this.dz+D;if(was<DN&&this.dz>=DN)fx('latch',0,.35);
   if(this.dz>DN+.15){this.de=(this.de||0)+D*(7+3*k)*cl((this.dz-DN)/1.2);while(this.de>1){this.de--;this.sg.add({x:X+rn(-.2,.2)*Z,y:Y-Z*2.2,vx:rn(-.006,.001),vy:-rn(.050,.072)*(1+.55*k),r:U*.018,k:U*(.020+.010*k),l:rn(4.2,5.6),a:.8})}}
   if(still&&!this.sg.P.length)for(let i=0;i<40;i++){const a=i/40;this.sg.add({x:X-U*.05*a+rn(-.5,.5)*U*(.02+.10*a),y:Y-Z*2-(.16+.12*k)*a,r:U*(.022+.06*a),k:0,l:1e9,t:1,a:.75*(1-.6*a)})}}
  const[W,H]=sv.fit(),g=sv.g;this.sg.draw(g,W,H,still?0:D);if(!on)return;
  const u=cl(this.dz/DN),z=Z*W,x=(X+.012*Math.sin((1-u)*5)*(1-u))*W,y=(Y-(1-u)*.33)*H,o=cl(this.dz*3),f=cl((this.dz-DN)/.7),I=this.pch;
  if(f<1&&I&&I.complete&&I.naturalWidth){const w=z*5.2,h=w*I.naturalHeight/I.naturalWidth*(1-.75*f);g.save();g.globalAlpha=o*(1-f);g.translate(x,y-z*1.7);g.rotate(.05*Math.sin(this.dz*3)*(1-u)-.5*f);g.drawImage(I,-w/2,-h*.97,w,h);g.restore()}
  g.save();g.globalAlpha=o;g.translate(x,y);if(u>=1){g.fillStyle='#0005';g.beginPath();g.ellipse(0,0,z*1.5,z*.2,0,0,7);g.fill()}
  g.lineJoin='round';g.lineWidth=Math.max(1,z*.13);g.strokeStyle='#120a08';
  g.fillStyle='#b3322b';g.beginPath();g.roundRect(-z,-z*1.6,z*2,z*1.6,z*.08);g.fill();g.fillStyle='#8f2420';for(let i=-3;i<4;i+=2)g.fillRect(i*z*.25-z*.05,-z*1.2,z*.1,z*1.1);
  g.fillStyle='#8a8580';for(const e of[-1,.76])g.fillRect(e*z,-z*1.6,z*.24,z*1.6);g.fillRect(-z,-z*.2,z*2,z*.2);g.beginPath();g.roundRect(-z,-z*1.6,z*2,z*1.6,z*.08);g.stroke();
  g.fillStyle='#2f5da0';g.beginPath();g.moveTo(-z*1.1,-z*1.75);g.lineTo(z*1.1,-z*1.75);g.lineTo(z*1.14,-z*1.02);for(let i=1;i<7;i++)g.lineTo(z*(1.14-i*.38),-z*(i%2?1.14:.98));g.closePath();g.fill();g.stroke();
  g.fillStyle='#26282c';for(const e of[-.52,.36])g.fillRect(e*z,-z*1.75,z*.16,z*1.65);g.restore()},
 tick(dt){this.T+=dt;const D=Math.min(dt,.05);if(this.G)return;if(this.B)this.chs(D);else this.shoot(D);this.otr();if(this.B||this.dk)this.dym(D);if(!this.B)this.fire(D);
  /* взгляд за курсором: пока мышь движется, потом курица снова смотрит по сторонам */{const w=this.at!==undefined&&this.T-this.at<2.6?1:0;this.lw=(this.lw||0)+(w-(this.lw||0))*Math.min(1,dt*4);this.lx=(this.lx||0)+(this.tx*1.6-(this.lx||0))*Math.min(1,dt*8);this.ly=(this.ly||0)+(this.ty*1.8-(this.ly||0))*Math.min(1,dt*8);const b=this.B&&this.bw>.05;this.h.look(b?-.45:cl(this.lx,-1,1),b?1.5:cl(this.ly,-1,1),b?this.bw:this.lw)}
  const up=this.h.up,az=this.h.film?sm(this.h.ash*1.5):0;if(up||this.u0||az!==this.az){this.u0=up;this.az=az;this.sh.style.scale=(1-up*.022).toFixed(3);/* горка пепла лежит на полу сама: ни тени под ней, ни отражения */this.sh.style.opacity=((1-Math.min(.9,up*.045))*(1-az)).toFixed(2);this.rf.style.opacity=(.26*(1-az)).toFixed(3)}this.h.size(this.c.clientHeight*Math.min(Lite.on?1.2:2,devicePixelRatio||1));if(!calm.matches)this.h.tick(dt);else if((this.dr=(this.dr||0)+1)<90)this.h.tick(0)}};

/* ---------- Metro: оружейный кейс ---------- */
/* o[4]: [наклон предмета, длина в ширинах кейса]. Смена товара: крышка закрывается, внутри уже другой предмет, крышка открывается */
/* на узком экране ящик отъезжает, чтобы был виден почти целиком */
const Mz=f=>f<.9?cl(f/.8,.64,1):1;
const sm=u=>{u=cl(u);return u*u*(3-2*u)};
const metro={init(r){this.r=r;this.v=el(r,'<canvas class="sf" style="opacity:0;transition:opacity .35s"></canvas>');this.K=Sc3.kejs(this.v);this.im=el(r,'<img class="sf bg on" src="'+P+'metro-start.webp" alt="" style="z-index:-1">');this.v.setAttribute('role','img');this.p=0;this.f=Math.random()*50;this.w=0;this.m='wait';r.style.setProperty('--mz',Mz(fr()));this.ax=this.ay=this.tx=this.ty=0;
  /* предмет чуть поворачивается за курсором или пальцем, чтобы был виден объём, и сам ложится обратно */
  const mv=e=>{if(!this.v.isConnected||calm.matches)return;const b=this.v.getBoundingClientRect(),i=e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom&&b.width;this.tx=i?cl((e.clientX-b.left)/b.width*2-1,-1,1):0;this.ty=i?cl((e.clientY-b.top)/b.height*2-1,-1,1):0},z=()=>{this.tx=this.ty=0};
  addEventListener('pointermove',mv,{passive:true});addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')z()},{passive:true});addEventListener('pointercancel',z,{passive:true});document.documentElement.addEventListener('mouseleave',z)},
 /* в раздел всегда заходят к закрытому кейсу */
 reset(){this.p=0;this.m='wait';this.T=0;this.rd=0;this.L=null;this.ax=this.ay=0;this.dn=0;if(this.K.ok&&this.cw)this.K.draw(0,0,0,this.lk(),this.f)},
 go(o){this.v.setAttribute('aria-label',o[0]);this.r.style.setProperty('--mz',Mz(fr()));const nx=this.nx=[o[2],...o[4]];if(calm.matches){this.K.rdy.then(()=>this.K.set(...nx)).then(()=>{this.p=1;this.m='on';this.dr=1;this.v.style.opacity=1});return}
  this.K.rdy.then(()=>this.K.load(...nx)).catch(()=>0);
  if(this.m==='un'||this.m==='out'||this.m==='on'){const l=this.lk();if(this.p>0){this.m='in';this.v0=this.p;this.t=0}else{this.m='re';this.t=0}this.L=l;this.lt=0}
  else if(this.m==='wait'){this.t=0;this.rd=0;this.ld()}},
 /* предмет готов, сцена прогрета и кадры идут ровно: только тогда открываем */
 ld(){const n=this.nx;if(this.sl>12)this.K.lo=1;this.K.rdy.then(()=>this.K.set(...n)).then(()=>{if(this.nx!==n||this.m!=='wait')return;if(!this.hot){this.hot=1;this.K.w=0;this.K.warm();/* живая сцена плавно проявляется поверх такой же картинки */this.v.style.opacity=1}this.dr=1;this.t=0;this.st=0;this.rd=1}).catch(()=>0)},
 /* un: замки (кольцо, рычаг, рамка соскакивает с крышки). out: крышка идёт вверх одним плавным движением, рычаги падают сами.
    on: стоит открытым. in: крышка опускается. re: рамки накидываются на крышку, рычаги защёлкиваются. Движение замков в Sc3.lockAt */
 lk(){const m=this.m;return[0,1].map(k=>{const T=m==='un'||m==='out'?Sc3.lockAt('o',this.T*1.6-k*.07):m==='on'||m==='in'?Sc3.lockAt('o',9):m==='re'?Sc3.lockAt('c',this.t*1.8-k*.07):[0,0,0,0];
  /* смена на полпути: переход из того положения, где замок был */if(this.L&&this.lt<.22){const e=sm(this.lt/.22);return T.map((v,q)=>this.L[k][q]+(v-this.L[k][q])*e)}return T})},
 /* остальные предметы раздела готовятся заранее, по одному */
 nxt(){if(this.pl||!this.all)return;this.pl=1;let q=Promise.resolve();for(const o of this.all())q=q.then(()=>new Promise(r=>later(r,500))).then(()=>this.K.load(o[2],...o[4])).catch(()=>0)},
 /* ход крышки: одна гладкая кривая без остановок и отскоков, скорость в начале и в конце нулевая */
 tick(dt){const K=this.K,c=this.v;if(!K.ok)return;let d=c.width!==this.cw||this.dr;this.cw=c.width;if(!calm.matches)this.f+=dt;
  /* слабое устройство: если кадры идут медленно, следующее открытие рисуем чуть мельче, посреди движения чёткость не меняем */if(this.m==='out'&&dt>.045&&dt<.12)this.sl=(this.sl||0)+1;
  /* редкая заминка не должна превращаться в скачок */const D=Math.min(dt,1/30);if(this.L)this.lt+=D;
  /* дым и вода оживают плавно, а не со скачка */if(this.hot)this.w=Math.min(1,this.w+D/2.5);K.w=sm(this.w);
  if(this.m==='wait'&&this.rd){this.t+=dt;this.st=dt<.034?this.st+1:0;if(this.t>(this.sn?.03:.15)&&(this.st>=4||this.t>1.2)){this.rd=0;this.m='un';this.T=0;fx('unlock')}}
  if(this.m==='wait'&&this.L&&this.lt<.26)d=1;
  if(this.m==='in'){this.t+=D/.74;const u=cl(this.t);this.p=this.v0*(1-u*u*u*(10-15*u+6*u*u));d=1;if(u>=1){this.p=0;fx('latch');this.m='re';this.t=0}}
  else if(this.m==='re'){this.t+=D;d=1;if(this.t>=.58){this.L=this.lk();this.lt=0;this.t=0;this.m='wait';this.ld()}}
  else if(this.m==='un'){this.T+=D;d=1;if(this.T>=.52){this.m='out';this.t=0;this.hit=0;fx('lid')}}
  else if(this.m==='out'){this.t+=D;this.T+=D;d=1;const T=this.t,u=cl(T/1.28)**.92;this.p=u*u*u*(10-15*u+6*u*u);if(T>1.07&&!this.hit){this.hit=1;fx('stop')}if(T>=1.30){this.p=1;this.m='on';this.sn=1;this.o0=0;this.L=null;this.nxt()}}
  {this.o0=Math.min(1,(this.o0||0)+D/1.2);const k=(1-Math.exp(-D*3.4))*(this.m==='on'?sm(this.o0):1),X=(this.m==='on'?this.ty*.075:0)-this.ax,Y=(this.m==='on'?this.tx*.055:0)-this.ay;if(Math.abs(X)+Math.abs(Y)>.0006){this.ax+=X*k;this.ay+=Y*k;d=1}}
  /* кейс стоит: рисуется только дым, 30 раз в секунду */this.fd=(this.fd||0)+dt;
  if(d||!this.dn){K.draw(this.p,this.ax,this.ay,this.lk(),this.f);this.dn=1;this.dr=0;this.fd=0}else if(!calm.matches&&this.fd>.030){this.fd=0;K.fog(this.f)}}};

/* ---------- Подписки: дверь сейфа, двенадцать ригелей это двенадцать месяцев ---------- */
/* кадр увеличен в Z раз вокруг середины и поднят на U; круг в исходном кадре: середина и радиус в долях ширины и высоты */
const PZ=.945,PU=-.012,PC=[.5,.4705,.2078],WR=.728,pcx=.5+(PC[0]-.5)*PZ,pcy=.5+(PC[1]-.5)*PZ-PU;
const mou=(o,e)=>addEventListener('pointermove',v=>{if(v.pointerType!=='mouse'||!e.isConnected)return;const b=e.getBoundingClientRect();if(!b.width)return;o.tx=cl((v.clientX-b.left-b.width/2)/innerWidth*2,-1,1);o.ty=cl((v.clientY-b.top-b.height/2)/innerHeight*2,-1,1)},{passive:true});
/* дверь: круг, вырезанный из того же кадра, открывается на петле слева. За ней комната хранилища */
const vhod=to=>{const p=prime,r=p.r;if(cur!==MAP.prime||calm.matches||p.op||!p.in)return false;p.op=1;const D=p.o.lastChild,go=()=>{if(!p.op)return;p.op=0;removeEventListener('pointerdown',go,true);location.hash=to;setTimeout(()=>p.zakr(),420)};
 r.classList.add('opn');fx('unlock');later(()=>fx('lid'),760);
 const A=(e,k,o)=>p.H.push(an(e,k,Object.assign({fill:'both'},o)));
 /* карта уходит вперёд, дверь отщёлкивается, тяжело идёт на петле, из щели разгорается золотой свет, камера въезжает внутрь */
 /* дверь открывает только подписка на 12 месяцев. С остальными штурвал дважды упирается, дверь вздрагивает и остаётся закрытой */
 if(!Object.keys(S.cart).some(k=>/^pubg\/prime\/[a-z-]*12m/.test(k))){const a=p.wa*180/Math.PI,w=(d,o,e)=>({transform:`translate(-50%,-50%) translateZ(0) rotate(${a+d}deg)`,offset:o,easing:e||'ease-out'}),q=(z,x,o)=>({transform:`translate3d(${x}vw,0,${z}vw)`,offset:o});
  A(p.c,[{opacity:1,transform:'translate(-50%,-50%)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.12)'}],{duration:300,easing:'ease-in'});
  A(p.wh,[w(0,0,'cubic-bezier(.5,0,.2,1)'),w(46,.22),w(41,.27),w(45,.31),w(8,.44,'cubic-bezier(.6,0,.2,1)'),w(58,.62),w(52,.66),w(57,.70),w(53,.74),w(0,.93,'ease-out'),w(0,1)],{duration:1750,delay:120});
  A(D,[q(0,0,0),q(0,0,.21),q(.22,.05,.23),q(0,-.04,.26),q(.10,.03,.29),q(0,0,.32),q(0,0,.61),q(.36,.08,.63),q(0,-.07,.66),q(.20,.05,.69),q(0,-.03,.72),q(.08,.02,.75),q(0,0,.79),q(0,0,1)],{duration:1750,delay:120});
  A(r,[{transform:'none'},{transform:'none',offset:.62},{transform:'translate(.15%,.1%)',offset:.64},{transform:'translate(-.12%,-.08%)',offset:.67},{transform:'none',offset:.71},{transform:'none'}],{duration:1750,delay:120});
  fx('turn');fx('stop',.50);fx('stop',1.20);fx('dark',1.26);later(go,1980);setTimeout(()=>p.op&&addEventListener('pointerdown',go,true),60);return true}
 A(p.c,[{opacity:1,transform:'translate(-50%,-50%)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.22)'}],{duration:340,easing:'ease-in'});
 A(p.v.c,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:520});
 /* сначала крутится штурвал, потом уходит дверь вместе с ним */{const a=p.wa*180/Math.PI;A(p.wh,[{transform:`translate(-50%,-50%) translateZ(0) rotate(${a}deg)`,easing:'cubic-bezier(.5,0,.2,1)'},{transform:`translate(-50%,-50%) translateZ(.9vw) rotate(${a+180}deg)`}],{duration:760,delay:60})}
 A(D,[{transform:'translateZ(0) rotateY(0)'},{transform:'translateZ(.7vw) rotateY(0)',offset:.12,easing:'cubic-bezier(.55,0,.25,1)'},{transform:'translateZ(.7vw) rotateY(-112deg)'}],{duration:1500,delay:640});
 A(p.gl,[{opacity:0},{opacity:0,offset:.36},{opacity:.8,offset:.8},{opacity:.4}],{duration:2100});
 A(r,[{transform:'none'},{transform:'none',offset:.52,easing:'cubic-bezier(.5,0,.6,1)'},{transform:'scale(2.35)'}],{duration:2500});
 later(go,2320);setTimeout(()=>p.op&&addEventListener('pointerdown',go,true),60);return true};
const prime={init(r){this.r=r;el(r,'<img class="sf bg on" src="'+P+'sejf.webp" alt="">').style.transform='translateY('+-PU*100+'%) scale('+PZ+')';this.H=[];this.o=el(r,'<div class="sjo" style="transform:translateY('+-PU*100+'%) scale('+PZ+')"><i class="sjv"></i><canvas class="sjr" width="1800" height="1800"></canvas><i class="sjg"></i><div class="sjd">'+'<i></i>'.repeat(11)+'</div></div>');this.wh=el(this.o.lastChild.firstChild,'<b class="sjw" style="width:'+WR*100+'%;height:'+WR*100+'%"></b>');this.gl=this.o.children[2];{const D=this.o.lastChild;for(let i=0;i<11;i++)D.children[i].style.transform='translateZ('+(-i*.30)+'vw)';D.style.cssText='left:'+(PC[0]-PC[2])*100+'%;top:'+(PC[1]-PC[2]*16/9)*100+'%;width:'+PC[2]*200+'%;height:'+PC[2]*200*16/9+'%'}this.v=cv(r);this.tn=el(r,'<i class="sf svtn"></i>');el(r,'<i class="sf svtn svtk"></i>');this.wi=new Image();this.wi.src=P+'shturval.webp';this.wi.decode().then(()=>{const c=this.ws=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');g.filter='blur(7px)';g.drawImage(this.wi,20,20,260,260);g.filter='none';g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,300,300);this.wo=1}).catch(()=>0);this.wa=this.wg=0;this.sh=el(r,'<i class="shd"></i>');this.c=el(r,'<canvas class="o svp3" role="img"></canvas>');this.K=Sc3.karta(this.c);this.R=Sc4.ruka(this.c);this.k=this.m=0;this.T=0;this.a=1;this.mx=this.my=this.tx=this.ty=0;mou(this,this.c)},
 /* закрыть дверь и вернуть камеру: движения держим сами, снятая со страницы сцена их уже не отдаёт */
 zakr(){this.H.forEach(a=>a&&a.cancel());this.H=[];this.op=0;this.r.classList.remove('opn')},reset(){this.zakr()},
 /* карта делает оборот: ребром к зрителю рисунок меняется на новый */
 go(o){if(!this.pi){this.pi=1;later(()=>{Promise.all(['sejf-otkryt','dver','komnata'].map(n=>{const i=new Image();i.src=P+n+'.webp';return i.decode().then(()=>i)})).then(l=>{this.o.children[1].getContext('2d').drawImage(l[2],0,0,1800,1800);this.in=1}).catch(()=>0)},900)}const plus=/plus/.test(o[2]);this.ac=o[6]||'#62DCEB';this.r.style.setProperty('--sc',plus?'#F0A04E':this.ac);if(this.m&&this.m!==o[4])this.wg+=(o[4]>this.m?1:-1)*Math.PI/2;else if(this.pl!==undefined&&this.pl!==plus)this.wg+=Math.PI/2;this.pl=plus;this.m=o[4];if(calm.matches)this.k=this.m;this.c.setAttribute('aria-label',o[0]);const F=fr();this.r.style.setProperty('--mz',Math.min(1,F*.98/.475));pos(this.c,pcx*100,pcy*100,47);pos(this.sh,50,84.5,22);
  const f=P+'karta-'+(plus?'plus-':'')+o[4]+'.webp';this.nx=f;this.K.load(f).then(()=>{if(this.nx!==f)return;if(this.B===f)return;this.A=this.a<.5?this.A:this.B||f;this.ga=this.a<.5?this.ga:this.B?this.gb:plus;this.first=!this.B;this.B=f;this.gb=plus;this.a=calm.matches?1:0;this.R.a=this.R.v=0;if(!calm.matches)fx(this.first?'rise':'turn')}).catch(()=>0)},
 card(dt){if(!this.B)return;this.T+=dt;this.a=Math.min(1,this.a+dt/1.0);this.R.off=this.a<1;this.R.tick(dt);const u=this.a,e=1-Math.pow(1-u,3.2),cm=calm.matches,h=Math.sin(Math.PI*Math.min(1,u*1.15))*(u<.87?1:0);this.mx+=(this.tx-this.mx)*Math.min(1,dt*5);this.my+=(this.ty-this.my)*Math.min(1,dt*5);
  const sw=cm?0:.16*Math.sin(this.T*.7)+this.mx*.22,ry=e*Math.PI*2;
  this.K.draw({a:this.first||u>=1?this.B:this.A,b:this.B,ga:u>=1?this.gb:this.ga,gb:this.gb,ry:(u>=1?Math.PI*2:ry)+sw*e+this.R.a,rx:.05+this.my*.12+(cm?0:.02*Math.sin(this.T*.63)),rz:0,y:(cm?0:.014*Math.sin(this.T*1.1))+.02*h,s:(this.first?.6+.4*e:1-.08*h)*.86,w:-1,l:this.first?cl(u*3):1})},
 /* штурвал поворачивается вместе со сменой карты: сперва туго, потом плавно встаёт на место */
 shtu(g,cx,cy,R,dt){if(!this.wo||this.op)return;const d=this.wg-this.wa,a=d*26-(this.wv||0)*8.2;this.wv=(this.wv||0)+a*dt;this.wa+=this.wv*dt;if(calm.matches)this.wa=this.wg;const r=R*WR,k=300/260;g.save();g.translate(cx+R*.012,cy+R*.045);g.rotate(this.wa);g.globalAlpha=.75;g.drawImage(this.ws,-r*k,-r*k,r*2*k,r*2*k);g.restore();g.save();g.translate(cx,cy);g.rotate(this.wa);g.imageSmoothingQuality='high';g.drawImage(this.wi,-r,-r,r*2,r*2);g.restore()},
 tick(dt){this.card(dt);const[W,H]=this.v.fit(),g=this.v.g,cx=W*pcx,cy=H*pcy,R=W*PC[2]*PZ;this.shtu(g,cx,cy,R,Math.min(dt,.033));{const k0=Math.floor(this.k),d=this.m-this.k,s=dt*(Math.abs(d)>6?13:8);this.k=d>0?Math.min(this.m,this.k+s):Math.max(this.m,this.k-s*2);const k1=Math.floor(this.k);if(k1>k0)k1>11?fx('crown'):fx('gate',0,k1-1)}
  /* двенадцать пазов между ригелями: по одному на месяц. Оплаченные горят, свет ложится на соседний металл */
  const A=Math.PI/6,bar=(i,w,c,al,r0=.775,r1=.895)=>{const a=-Math.PI/2+(i+.5)*A,q=Math.cos(a),s=Math.sin(a);g.globalAlpha=al;g.lineWidth=w*W;g.strokeStyle=c;g.beginPath();g.moveTo(cx+q*R*r0,cy+s*R*r0);g.lineTo(cx+q*R*r1,cy+s*R*r1);g.stroke()};g.lineCap='round';
  for(let i=0;i<12;i++){const on=cl(this.k-i);if(on<=0)continue;g.globalCompositeOperation='lighter';bar(i,.034,this.ac,on*.07);bar(i,.020,this.ac,on*.13);g.globalCompositeOperation='source-over';g.shadowColor=this.ac;g.shadowBlur=W*.010;bar(i,.0074,this.ac,on);g.shadowBlur=0;bar(i,.0028,'#fff',on*.9)}
  if(this.k>11){const d=g.createRadialGradient(cx,cy,R*.4,cx,cy,R*1.5);g.globalCompositeOperation='lighter';g.globalAlpha=(this.k-11)*.22;d.addColorStop(0,this.ac+'00');d.addColorStop(.55,this.ac);d.addColorStop(1,this.ac+'00');g.fillStyle=d;g.fillRect(cx-R*1.5,cy-R*1.5,R*3,R*3);g.globalCompositeOperation='source-over'}g.globalAlpha=1}};

/* ---------- Дом: пустая база, которую голоса понемногу обживают ---------- */
/* два одинаковых кадра 1920 на 1080: пустой и обжитой. Маски ступеней 1-6 лежат в dom-maski.webp одна под другой, ZB это их рамки.
   По порядку: крыльцо и дорожка; первый этаж и мотоцикл; костёр; второй этаж и склад слева; спальня, балкон и склад справа; гараж, груз, мешки и вышка; вертолёт */
const ZB=[[524,479,872,609],[389,509,459,239],[212,692,580,180],[0,368,1114,496],[1066,360,854,526],[0,156,1920,924]],HX=636,HY=126,HT=2.7;
const home={init(r){this.r=r;this.c0=el(r,'<img class="sf bg on" src="'+P+'dom-pusto.webp" alt="">');this.v=cv(r);this.v.c.setAttribute('role','img');const im=n=>Object.assign(new Image(),{src:P+n+'.webp'});this.L=im('dom-polnyj');this.M=im('dom-maski');this.V=im('dom-vert');Promise.all([this.L,this.M,this.V].map(i=>i.decode())).then(()=>{this.ok=1;this.w=0}).catch(()=>0);this.a=Array(7).fill(0);this.k=-1;this.h=0;this.T=0;this.sp=[];this.bt=pbt(r)},
 reset(){this.L5=0;this.a.fill(0);this.h=0;this.w=0;this.sp=[]},
 /* обжитый кадр, вырезанный маской ступени: готовим один раз на размер холста */
 zone(i,W,H){const[x,y,w,h]=ZB[i],q=W/1920,p=H/1080,c=document.createElement('canvas'),g=c.getContext('2d');c.width=Math.ceil(w*q);c.height=Math.ceil(h*p);g.imageSmoothingQuality='high';g.drawImage(this.M,x/4,y/4+270*i,w/4,h/4,0,0,w*q,h*p);g.globalCompositeOperation='source-in';g.drawImage(this.L,x,y,w,h,0,0,w*q,h*p);return c},
 go(o,i){this.r.style.setProperty('--mz',Math.min(1,fr()*.99/.68));this.v.c.setAttribute('aria-label',o[0]);const up=i>this.k;/* к концу битвы: часы доходят до времени прихода, и только тогда база оживает */if(o[5]){const nw=!this.L5;this.L5=1;this.bt.on('Голоса',nw?1300:500);if(nw){this.a.fill(0);this.h=0;this.k=i;this.t=calm.matches?9:-1.35;this.w=0;later(()=>{fx('gate',0,4);fx('gate',.2,7)},1350);return}}else{this.L5=0;this.bt.off()}this.k=i;this.t=0;this.w=0;if(!calm.matches&&up)for(let j=0;j<=Math.min(2,i>>1);j++)fx('gate',j*.22,4+i-j)},
 /* вертолёт: заходит справа, зависает и садится. h от 0 до 1, обратно улетает тем же путём */
 vert(g,q,p){const u=this.h,e=1-Math.pow(1-Math.min(1,u/.92),3),S=.72+.28*e,x=HX+(1-e)*760,y=HY-Math.pow(1-e,1.25)*330-(u<.92?Math.sin(this.T*2.1)*5*(1-e*.6):0),cx=286,al=Math.min(1,u*7),st=1-cl((u-.93)/.07);g.save();g.scale(q,p);g.globalAlpha=al;g.translate(x+cx,y+118);g.rotate(-.075*(1-e));g.scale(S,S);g.translate(-cx,-118);g.drawImage(this.V,0,0);
  /* винт в движении: мягкий диск и две смазанные лопасти */
  g.globalAlpha=al*.30;const d=g.createLinearGradient(-6,0,578,0);d.addColorStop(0,'#1a1d1500');d.addColorStop(.12,'#1a1d15');d.addColorStop(.88,'#1a1d15');d.addColorStop(1,'#1a1d1500');g.fillStyle=d;g.beginPath();g.ellipse(286,47,292,9,0,0,7);g.fill();g.globalAlpha=al*.42;for(const f of[0,1.57]){const r=Math.cos(this.T*31+f)*286;g.beginPath();g.ellipse(286+r/2,47,Math.abs(r/2),3,0,0,7);g.fill()}
  g.globalAlpha=al*.26;const b=g.createRadialGradient(663,53,4,663,53,56);b.addColorStop(0,'#1a1d15');b.addColorStop(.8,'#1a1d1588');b.addColorStop(1,'#1a1d1500');g.fillStyle=b;g.beginPath();g.arc(663,53,56,0,7);g.fill();g.restore();g.globalAlpha=1},
 /* костёр: язычки ведёт в стороны, свет на траве дышит, изредка летит искра */
 koster(g,q,p,D){const X=290,Y=738,w=280,h=112,T=this.T;g.save();g.beginPath();g.rect(X*q,Y*p,w*q,h*p);g.clip();g.drawImage(this.L,X,Y,w,h,X*q,Y*p,w*q,h*p);
  for(let y=758;y<806;y+=2){const k=(806-y)/48,s=Math.sin(y*.21+T*11)*2.6*k+Math.sin(y*.47-T*17)*1.5*k,z=1+Math.sin(T*13+y*.1)*.05*k;g.drawImage(this.L,402,y,54,2,(429+s-27*z)*q,y*p,54*z*q,2.6*p)}
  g.globalCompositeOperation='lighter';const f=.055+.03*Math.sin(T*7.3)+.022*Math.sin(T*12.7+1),d=g.createRadialGradient(0,0,0,0,0,1);g.save();g.translate(430*q,802*p);g.scale(136*q,46*p);d.addColorStop(0,'rgba(255,150,50,'+Math.max(0,f*2)+')');d.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=d;g.fillRect(-1,-1,2,2);g.restore();
  if(this.sp.length<5&&Math.random()<D*2.4)this.sp.push([426+Math.random()*10,772,Math.random()*6-3,-22-Math.random()*16,0]);this.sp=this.sp.filter(s=>(s[4]+=D)<1.1&&s[1]>742);for(const s of this.sp){s[0]+=(s[2]+Math.sin(T*5+s[3])*8)*D;s[1]+=s[3]*D;g.globalAlpha=(1-s[4]/1.1)*.9;g.fillStyle='#FFC46A';g.fillRect(s[0]*q,s[1]*p,Math.max(1,1.6*q),Math.max(1,1.6*q))}g.restore();g.globalAlpha=1},
 tick(dt){if(!this.ok||this.k<0&&!this.zz)return;const D=Math.min(dt,.05),sz=st.clientWidth+'x'+st.clientHeight,A=this.a;this.t+=D;this.T+=D;let mv=0;
  for(let i=0;i<7;i++){const on=this.zz?0:i<=this.k?1:0,dl=on?Math.min(.9,i*.12):0,s=calm.matches?1:D/(on?.55:.35);if(this.zz&&(this.zt+=D/7)<(6-i)*.08)continue;
   /* последняя ступень ждёт, пока вертолёт сядет, и уходит раньше, чем он взлетит */
   if(i===6&&!this.zz&&!calm.matches){const h0=this.h;if(on&&this.t>=.5){if(!h0)fx('vert');this.h=Math.min(1,h0+D/HT)}else if(!on&&!A[6])this.h=Math.max(0,h0-D/(HT*.6));if(this.h!==h0)mv=1;if(on&&this.h<1)continue}
   if(this.t<dl&&!calm.matches){if(A[i]!==on)mv=1;continue}if(A[i]!==on){A[i]=on?Math.min(1,A[i]+s):Math.max(0,A[i]-s);mv=1}}
  const fire=A[2]===1&&!calm.matches&&!this.zz;if(!mv&&this.w&&this.sz===sz){if(fire&&(this.ft=(this.ft||0)+D)>.032){this.koster(this.v.g,this.v.c.width/1920,this.v.c.height/1080,this.ft);this.ft=0}return}
  const[W,H]=this.v.fit(),g=this.v.g,q=W/1920,p=H/1080;if(this.sz!==sz||!this.Z){this.sz=sz;this.Z=ZB.map((z,i)=>this.zone(i,W,H))}this.w=1;
  if(A[6]<1)for(let i=0;i<6;i++){const a=sm(A[i]);if(a<=0)continue;g.globalAlpha=a;g.drawImage(this.Z[i],Math.round(ZB[i][0]*q),Math.round(ZB[i][1]*p))}g.globalAlpha=1;
  if(this.h>0&&A[6]<1&&!this.zz)this.vert(g,q,p);if(A[6]>0){g.globalAlpha=sm(A[6]);g.drawImage(this.L,0,0,W,H);g.globalAlpha=1}
  if(fire)this.koster(g,q,p,D)}};
/* ---------- Наборы: стеллаж, каждый набор снят на своей полке ---------- */
const nbk=o=>{const k=/([\w-]+)\.webp/.exec(o[2])[1];return k==='crate'||k==='nabor-ugol'?'lednik':k.replace('set-','')};
const sets={KS:['lednik','first','materials','emblem','mythic'],PT:.90,X0:.05,
 /* каждый набор снят прямо на полке: свет, тень и отражение у него свои, настоящие. Кадры стыкуются по стойке, камера едет вдоль стеллажа */
 init(r){this.r=r;if(typeof secOn==='function'&&secOn('weekly'))this.KS=[...this.KS,'w1','w2','w3'];const K=this.KS,n=K.length;this.s=el(r,'<div class="sf sty">'+[-1,...K.keys(),n].map(i=>`<i style="left:${(this.X0+i*this.PT)*100}%;width:${this.PT*100+.06}%"><img alt="" data-k="${K[(i+n)%n]}" style="width:${100/this.PT}%;left:${-this.X0/this.PT*100}%"></i>`).join('')+'</div>');this.v=el(r,'<div class="sf styb"><b class="ynb num" aria-hidden="true" style="top:84.6%"></b></div>');this.nb=this.v.firstChild;this.x=this.a=this.b=0;this.t=9;this.I={}},
 im(k){return this.I[k]||(this.I[k]=Promise.all([...this.s.querySelectorAll(`[data-k=${k}]`)].map(i=>{i.src=P+'nabor/'+k+'.webp';return i.decode().catch(()=>0)})))},
 reset(){this.k='';this.t=9;this.s.style.opacity=0;this.nb.textContent=''},
 put(){this.s.style.transform=`translate3d(${(-this.x*this.PT*100).toFixed(3)}%,0,0)`;this.nb.style.transform=`translate3d(${((this.q-this.x)*this.PT*(this.r.clientWidth||0)).toFixed(1)}px,0,0)`},
 go(o){const k=nbk(o),F=fr();this.nx=k;this.r.style.setProperty('--mz',Math.min(1,F*.95/.50));this.r.setAttribute('aria-label',o[0]);this.im(k).then(()=>{if(this.nx!==k)return;const n=k==='lednik'?'×'+nf({1:10,3:100,5:1000}[o[4]]||10):'',N=this.KS.length;
   if(n){const ch=this.k===k&&this.nb.textContent&&this.nb.textContent!==n;this.nb.textContent=n;if(ch){an(this.nb,[{opacity:0},{opacity:.92}],{duration:260});fx('gate',0,4)}}if(this.k===k)return;const i=this.KS.indexOf(k),was=this.k;this.q=0;this.k=k;this.s.dataset.on=k;this.s.style.opacity=1;
   if(!was||calm.matches){this.x=this.b=i;this.t=9;this.put();if(!calm.matches){an(this.s,[{filter:'brightness(0)'},{filter:'brightness(1)'}],{duration:620,easing:'ease-out'});an(this.nb,[{opacity:0},{opacity:.92}],{duration:700})}}
   else{/* с последнего на первый едем коротким путём */let a=((this.x%N)+N)%N,d=i-a;if(a>N-1.2&&d<-2)a-=N;else if(a<.2&&d>2)a+=N;this.a=a;this.b=i;this.t=0;this.T=.85+.18*Math.min(3,Math.abs(i-a));fx('belt',0,this.T)}
   later(()=>this.KS.forEach(x=>this.im(x)),500)})},
 tick(dt){if(this.t>=(this.T||0)||!this.k)return;this.t+=Math.min(dt,1/30);const u=cl(this.t/this.T);this.x=this.a+(this.b-this.a)*(u*u*u*(10-15*u+6*u*u));this.put()}};

/* ---------- Bentley: ангар, темнота и свет ---------- */
/* каждая машина снята прямо в ангаре: лампы отражаются в кузове, кузов в мокром полу. Поверх кадра ничего не рисуем.
   Свет один на всю сцену: лампы гаснут, в темноте меняется кадр, лампы загораются и камера чуть подъезжает */
const cars={init(r){this.r=r;this.b=el(r,'<img class="sf svav" alt="" style="opacity:1;filter:brightness(0)">');el(r,'<i class="sf svcl"></i>');this.I={}},
 im(f){return this.I[f]||(this.I[f]=(()=>{const i=new Image();i.src=f;i.ok=i.decode().catch(()=>0);return i})())},
 lamps(on){lampy(this.b,on)},
 go(o){const f=P+'avto/'+/(\d\d)_/.exec(o[2])[1]+'.webp',b=this.b,i=this.im(f);this.nx=f;this.r.style.setProperty('--mz',Math.min(1,fr()*.985/.62));
  const put=()=>i.ok.then(()=>{if(this.nx!==f)return;b.src=f;b.alt=o[0];(b.decode?b.decode().catch(()=>0):Promise.resolve()).then(()=>{if(this.nx!==f)return;this.lamps(true);this.m='on';/* соседние машины грузим заранее */const l=this.all?this.all().map(x=>x[2]):[],k=l.indexOf(o[2]);[l[k+1],l[k-1]].forEach(x=>x&&this.im(P+'avto/'+/(\d\d)_/.exec(x)[1]+'.webp'))})});
  if(calm.matches){b.src=f;b.alt=o[0];b.style.filter='none';this.m='on';return}
  if(this.m==='on'){this.m='off';this.lamps(false);later(put,440)}else{this.m='off';later(put,200)}},
 tick(){}};

/* ---------- Миравикс: живой образ, форма сменяется волной вместе с залом ---------- */
const SK={ice:['led','#7FE3FF'],fire:['ogon','#FF5A2E'],crystal:['kristall','#B98CFF']},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const skins={init(r){this.im=[el(r,'<img class="sf bg" alt="">'),el(r,'<img class="o ob" alt="" style="opacity:0">')];this.c=el(r,'<canvas class="sf" role="img" style="opacity:0;transition:opacity .6s"></canvas>');this.K=Sc4.obraz(this.c);this.u=1;this.T=0},
 go(o){const id=/mira-(\w+)/.exec(o[2])[1];this.c.setAttribute('aria-label',o[0]);/* на ПК верх сцены закрыт шапкой: рост считаем от её низа, чтобы поднятая рука и обувь были видны целиком */const SR=st.getBoundingClientRect(),hd=[...document.querySelectorAll('header')].find(e=>e.offsetHeight),top=mob()?0:cl(((hd?hd.getBoundingClientRect().bottom:0)+12-SR.top)/SR.height,0,.2);this.ft=mob()?.885:.893;this.h=Math.min(mob()?.80:Math.min(o[3]/100,this.ft+.004-top),fr()*1.03*1.7775*1.5);this.nx=id;
  if(this.K.bad){const[b,f]=this.im;b.src=P+'zal-'+SK[id][0]+'.webp';b.classList.add('on');f.src=o[2];f.style.opacity=1;pos(f,50,95.6,this.h*100);return}
  Promise.all([this.K.load('h'+id,P+'zal-'+SK[id][0]+'.webp'),this.K.load('f'+id,o[2])]).then(()=>{if(this.nx!==id||this.b===id)return;this.a=this.b||id;this.b=id;this.u=this.a===id||calm.matches?1:0;this.c.style.opacity=1;fx(this.u?'rise':'turn')}).then(()=>{/* остальные формы готовим заранее, чтобы волна шла без паузы */if(!this.pl){this.pl=1;for(const[k,v]of Object.entries(SK))later(()=>{this.K.load('h'+k,P+'zal-'+v[0]+'.webp').catch(()=>0);this.K.load('f'+k,o[2].replace(/mira-\w+/,'mira-'+k)).catch(()=>0)},900)}}).catch(()=>0)},
 tick(dt){if(!this.b)return;if(!calm.matches)this.T+=Math.min(dt,.05);this.u=Math.min(1,this.u+Math.min(dt,.05)/1.35);const e=this.u;
  if(calm.matches&&this.dn===this.b+this.c.clientWidth+this.c.clientHeight)return;this.dn=this.b+this.c.clientWidth+this.c.clientHeight;this.K.draw({a:this.a,b:this.b,u:e<1?e*e*(3-2*e)*.999:1,t:this.T,mx:0,my:0,y:this.ft-this.h*.968,h:this.h,ca:rgb(SK[this.a][1]),cb:rgb(SK[this.b][1])})}};

/* ---------- товар магазина → сцена ---------- */
const num=s=>+String(s).replace(/\D/g,'')||0;
const CC=['#8FB2E8','#E6EDF8','#3F8CFF','#BFE6FF','#B9C2D6','#C99A4A','#C4D6F2','#A56BFF','#7C9DFF','#8A6BFF','#3FCF7A','#C86BA0','#FFD48A','#9FE0E8'];
const MAP={
 pp:{s:pp,o:i=>{const a=i.v?i.v*1e3:num(i.sub);const gf=/^(moto|plane|air|p125)$/.test(i.id);return[i.full||i.n,'',gf?P+'g-'+i.id+'.webp':H(i.img),30,a,/^(moto|plane|air|p125)$/.test(i.id)&&i.id,'',i.last?1:-1]}},
 sets:{s:sets,ac:i=>i.id==='emb'||i.id==='myth'?'#FF6B78':'#FFB43C',o:(i,c)=>[i.n,'',H(i.img),0,[1,3,5][c.v]||1,0,{ice:'#FFB43C',first:'#CFE2FF',mat:'#FFC98A',emb:'#FF4A63',myth:'#FF5A6E'}[i.id]||'#FFC46A']},
 miravix:{s:skins,ac:i=>SK[/mira-(\w+)/.exec(i.img)[1]][1],o:i=>[i.n,'',P+/mira-\w+/.exec(i.img)[0]+'.webp',89]},
 bentley:{s:cars,ac:i=>CC[num(i.id)%CC.length],o:i=>[i.full||i.n,'',H(i.img),0,0,0,CC[num(i.id)%CC.length]]},
 metro:{s:metro,ac:'#6FE3A8',o:i=>{const f=fr(),z=Mz(f),k=Math.min(1,f/z*1.2/.86),L=({sw:.86,bt:.66}[i.id]||.58)*k;/* все лежат одинаково: горизонтально, клинок слева. Меч всегда крупнее ножей */return[i.n,'',P+'metro-'+i.id+'.webp',0,[{sw:0,bt:-2}[i.id]??6,L,!/^(sw|bt)$/.test(i.id),Object.assign(/* части: [конец, половина толщины, ширина скоса, круглая ли, рельеф] */
  {sw:[[.62,.0125,.030,0,.004],[.735,.020,.022,1,.010],[.855,.020,.020,1,.008],[1,.028,.036,1,.008]],bt:[[.46,.0070,.030,0,.0015],[1,.0070,.0075,1,.0010]]}[i.id]||[[.47,.0110,.045,0,.0010],[.82,.0150,.018,1,.0006],[1,.0120,.012,1,.0006]],/* камни, которые переливаются: на картинке [x, y, полуширина, полувысота], без высоты круг */{g:{sw:[[1484,392,40,28],[1626,390,64,42],[1786,392,62,50],[2048,390,32,27],[2412,384,25,20],[2548,380,62]],bt:'ice',kar:'gold'}[i.id],w:i.id==='sw'||i.id==='bt'?0:.05})]]}},
 prime:{s:prime,o:i=>[i.full||i.n,'',H(i.img),42,parseInt(/(\d+)m$/.exec(i.id)[1]),0,/plus/.test(i.id)?'#F2B457':'#62DCEB']},
 home:{s:home,ac:'#FFB45C',o:i=>[i.n,'','',0,num(i.id),i.last],i:i=>Math.max(0,[20,40,50,100,200,500,1000].indexOf(num(i.id)))}};
let cur=null,key='',last=0;
/* ---------- уход в корзину ----------
   Товар добавлен, игрок идёт дальше: сцена коротко прощается. out возвращает, сколько это длится, мс. Касание пропускает */
const inCart=id=>Object.keys(S.cart).some(k=>k.startsWith('pubg/'+id+'/'));
let ux=0;
cars.out=function(){this.m='off';fx('engine');/* зажигание, лампы гаснут, в темноте слышно, как машина уходит */off(this.b);an(this.b,[{filter:'brightness(1)'},{filter:'brightness(1.12)',offset:.22},{filter:'brightness(.55) contrast(1.25)',offset:.42},{filter:'brightness(.68) contrast(1.25)',offset:.52},{filter:'brightness(0) contrast(1.4)'}],{duration:1150,fill:'forwards'});fx('leave',.55);return 1250};
skins.out=function(){if(!this.b||this.K.bad)return 0;/* зал остаётся, образ уходит вместе со светом */const b=this.b;if(!this.K.has('fnet')){const c=document.createElement('canvas');c.width=c.height=4;this.K.put('fnet',c)}this.K.put('hnet',null,'h'+b);SK.net=SK[b];this.K.OB.net=[.5,.15];this.a=b;this.b='net';this.u=0;fx('shine');return 900};
pp.out=function(){fx('jump');this.n=0;if(this.G){fx('dark');an(this.ar.el||this.r,[{filter:'brightness(1)'},{filter:'brightness(0)'}],{duration:520,easing:'ease-in',fill:'forwards'});return 560}this.h.hop(15);an(this.c,[{translate:'0 0',opacity:1},{translate:'0 0',opacity:1,offset:.40,easing:'cubic-bezier(.5,0,.8,.5)'},{translate:'45% 0',opacity:1,offset:.8},{translate:'90% 0',opacity:0}],{duration:900,fill:'forwards'});an(this.rf,[{opacity:.26},{opacity:0}],{duration:300,delay:260,fill:'forwards'});an(this.sh,[{opacity:1},{opacity:0}],{duration:420,delay:200,fill:'forwards'});return 860};
metro.out=function(){if(this.m!=='on'&&this.m!=='out')return 0;this.m='in';this.v0=this.p;this.t=0;this.nx=[...this.nx];return 1050};
sets.out=function(){fx('latch');an(this.s,[{filter:'brightness(1)'},{filter:'brightness(1.25)',offset:.25},{filter:'brightness(0)'}],{duration:640,easing:'ease-in',fill:'forwards'});an(this.nb,[{opacity:.92},{opacity:0}],{duration:300,fill:'forwards'});return 660};
home.out=function(){/* окна гаснут одно за другим, последним крыльцо */this.zz=1;this.zt=0;this.k=6;fx('dark');fx('dark',.3);return 820};
const uhod=to=>{const id=cur&&Object.keys(MAP).find(k=>MAP[k]===cur);if(!id||calm.matches||ux||!inCart(id))return false;if(to==='#/shop'&&id!=='bentley')return false;if(id==='prime'&&to==='#/checkout')return vhod(to);const f=cur.s.out,ms=f&&f.call(cur.s);if(!ms)return false;ux=1;st.classList.add('uhod');const s=cur.s,r=cur.r,go=()=>{if(!ux)return;ux=0;clearTimeout(t);removeEventListener('pointerdown',go,true);/* список берём, пока сцена на странице: у снятой со страницы браузер анимаций не отдаёт, и она осталась бы чёрной */const as=[r,...r.querySelectorAll('*')].flatMap(e=>e.getAnimations()).filter(a=>a.effect&&a.effect.getTiming().fill==='forwards');location.hash=to;setTimeout(()=>{st.classList.remove('uhod');s.zz=0;as.forEach(a=>a.cancel())},60)},t=setTimeout(go,ms);setTimeout(()=>ux&&addEventListener('pointerdown',go,true),60);return true};
/* UC: плитка летит в корзину наверху, значок корзины отвечает, и только потом открывается заказ */
const ucFly=()=>{const to=[...document.querySelectorAll('.acts a[href="#/checkout"]')].find(x=>x.offsetWidth),m=document.querySelector('.stg .itm img')||document.querySelector('.stg'),s=m&&m.offsetWidth?m:document.querySelector('.stg');if(!to||!s||calm.matches||ux)return false;ux=1;
 /* настоящая плитка сходит с подиума, вместо неё летит такая же. Ящик уезжает сам */
 if(boxOn()){try{box.hide()}catch(e){}boxN=-1}else if(tile&&tileOn){tile.reset();tileOn=false}else if(m.tagName==='IMG')m.style.visibility='hidden';
 const p=s.getBoundingClientRect(),q=to.getBoundingClientRect(),w=124,h=80,x=p.left+p.width/2-w/2,y=p.top+p.height/2-h/2,i=new Image;i.src='assets/shop/nav/uc.webp';i.alt='';i.style.cssText=`position:fixed;left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:contain;z-index:70;pointer-events:none`;document.body.append(i);const dx=q.left+q.width/2-x-w/2,dy=q.top+q.height/2-y-h/2;
 const fin=()=>{if(!ux)return;ux=0;i.remove();to.animate([{scale:1},{scale:1.28},{scale:.94},{scale:1}],{duration:340,easing:'ease-out'});setTimeout(()=>location.hash='#/checkout',150)};i.animate([{transform:'none',opacity:1,easing:'ease-out'},{transform:'translateY(8px) scale(1.08)',opacity:1,offset:.24,easing:'cubic-bezier(.5,0,.75,.6)'},{transform:`translate(${dx*.6}px,${dy*.5-24}px) scale(.72) rotate(-8deg)`,opacity:1,offset:.68},{transform:`translate(${dx}px,${dy}px) scale(.18) rotate(-14deg)`,opacity:.7}],{duration:560,fill:'forwards'}).finished.then(fin,fin);return true};
addEventListener('click',e=>{const u=e.target.closest&&e.target.closest('a.get[href="#/checkout"]');if(u&&!e.metaKey&&!e.ctrlKey&&ucFly())return e.preventDefault();const a=e.target.closest&&e.target.closest('a[href="#/checkout"],.shead>a[href="#/shop"]');if(a&&cur&&!e.metaKey&&!e.ctrlKey&&uhod(a.getAttribute('href')))e.preventDefault()},true);
/* пока идёт заставка сайта, сцены стоят: иначе начало движения прошло бы под ней */
const shown=()=>{const h=document.documentElement;return h.classList.contains('intro-on')?new Promise(r=>addEventListener('ryve-shown',()=>setTimeout(r,500),{once:true})):0};
const ready=r=>Promise.race([Promise.all([...r.querySelectorAll('img.bg,img.f')].map(i=>i.decode?i.decode().catch(()=>0):0)),new Promise(k=>setTimeout(k,4000))]);
function frame(n){raf=0;if(!cur||!st.isConnected)return;const dt=Math.min(.12,(n-last)/1000||0);last=n;if(cur.up){cur.s.tick(dt);Lite.see(dt)}raf=requestAnimationFrame(frame)}
const stop=()=>{if(typeof Amb!=='undefined'&&Amb.hush)Amb.hush();tm.forEach(clearTimeout);tm=[];cancelAnimationFrame(num.r)};
function sync(c){const m=c&&!c.build&&MAP[c.C.as||c.C.id],slot=m&&document.querySelector('.svb');if(!slot){if(cur){stop();cur=null;key=''}return}
 if(st.parentNode!==slot)slot.append(st);const k=c.key+(mob()?innerWidth:'')+(c.C.id==='pp'?'/'+(own()||'')+(S.bt||'')+(S.bl??''):c.C.id==='home'?'/'+(S.bt||'')+(S.bl??''):'');
 {const i=c.it;if(m.ac){const a=typeof m.ac==='string'?m.ac:m.ac(i);document.body.style.setProperty('--ac',a)}}
 if(k!==key){key=k;stop();const i=c.it;if(!m.r){m.r=el(st,'<div class="svx" data-s="'+(c.C.as||c.C.id)+'"></div>');m.s.init(m.r);m.up=0;m.w=ready(m.r).then(()=>{m.up=1})}
  for(const x of Object.values(MAP))x.r&&x.r.classList.toggle('on',x===m);if(cur!==m&&m.s.reset)m.s.reset();cur=m;m.s.all=()=>(c.C.items||[]).map(x=>m.o(x,c));const run=()=>{if(cur===m&&key===k)m.s.go(m.o(i,c),m.i?m.i(i):0)};(m.up?Promise.resolve():m.w).then(shown).then(run)}
 if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
return{has:id=>id in MAP,sync,map:MAP,vhod,again(){key='';render()}}})();
