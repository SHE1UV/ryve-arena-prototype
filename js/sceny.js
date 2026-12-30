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
function smoke(){const P=[];return{P,add(o){P.push(Object.assign({t:0,l:2,r:.05,k:.05,vx:0,vy:0,a:.3,c:'#8a8f98'},o))},draw(g,W,H,dt){for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.l){P.splice(i,1);continue}p.vx*=1-dt*.9;p.vy*=1-dt*.5;p.x+=p.vx*dt;p.y+=p.vy*dt;const R=(p.r+p.k*p.t)*W,u=p.t/p.l;g.globalAlpha=p.a*Math.min(1,u*6)*(1-u);g.drawImage(puf(p.c),p.x*W-R,p.y*H-R,R*2,R*2)}g.globalAlpha=1}}}

/* ---------- ПП: одна курица на все количества (js/hen.js), подарки показываем картинкой ---------- */
/* счёт битвы виден, только когда игрок сам его вписал */
const own=()=>typeof S!=='undefined'&&S.bs||null;
/* сцена с ареной из огней (js/arena3.js): холст занимает только видимую часть сцены, внизу крупное число */
const GF={moto:.30,plane:.36,air:.50,p125:.78};
const arv=r=>{const h=el(r,'<div class="arh"><div class="arc"></div><div class="arn" aria-hidden="true"><b class="num"></b><small></small></div></div>'),b=h.querySelector('b'),x=h.querySelector('small');let a=0,z=0,t=9;
 return{h,show(o,n,l){const F=fr();h.style.width=F*100.5+'%';h.style.left=(50-F*50.25)+'%';if(!Ar3.mount(h.firstChild))return h.classList.add('off'),false;h.style.opacity=1;a=calm.matches?n:z;z=n;t=calm.matches?9:0;b.textContent=nf(a);x.textContent=l;return Ar3.show(o)},hide(){h.style.opacity=0},tick(dt){if(t<1.5){t+=dt;b.textContent=nf(a+(z-a)*ez(cl((t-.3)/1.1)))}Ar3.tick(dt)}}};
/* когда придут очки: конец битвы минус выбранный запас */
const bat=i=>{const e=typeof S!=='undefined'&&S.bt||'21:00',[h,m]=e.split(':').map(Number),d=[600,300,180,60,10][i],x=((h*3600+m*60-d)%86400+86400)%86400,p=n=>String(n).padStart(2,'0');return{e,t:p(x/3600|0)+':'+p(x%3600/60|0)+(x%60?':'+p(x%60):''),l:['10 минут','5 минут','3 минуты','минута','10 секунд'][i]}};
/* ПП: курица на съёмке. EK: экраны видеокамер [x, y, ширина, высота], VS: где стоят вспышки, всё в долях кадра */
const EK=[[.1675,.4275,.1175,.1455],[.7115,.4275,.1175,.1455]],VS=[[.063,.372],[.937,.372],[.150,.398],[.850,.398]];
const pp={init(r){this.r=r;this.b1=el(r,'<img class="sf bg on" src="'+P+'pressa.webp" alt="">');this.sc=EK.map(([x,y,w,h])=>{const c=el(r,`<canvas class="pek" aria-hidden="true" style="left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%"></canvas>`);c.width=300;c.height=Math.round(300*h*9/(w*16));return c.getContext('2d')});this.vs0=VS.map(([x,y])=>el(r,`<i class="vsp" style="left:${x*100}%;top:${y*100}%"></i>`));this.vl=el(r,'<i class="sf vsl"></i>');this.vf=el(r,'<div class="vfd" aria-hidden="true"><i></i><i></i><i></i><i></i><span class="num">REC</span></div>');this.nv=1.2;this.sh=el(r,'<i class="shd"></i>');this.v=cv(r);this.ar=arv(r);this.ar.hide();this.K=[];this.c=el(r,'<canvas class="o ob" role="img"></canvas>');this.h=Hen(this.c);this.h.on((k,n)=>k==='star'?fx('star',0,n):k==='fire'?n===1&&fx('rise'):k==='ash'?fx('fall',.2,1.4):fx('crown'));mou(this,this.c);this.tx=this.ty=0;this.T=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse')this.at=this.T},{passive:true});
  this.bt=el(r,'<div class="pbt"><p>Очки придут в <b class="num"></b></p><div class="pbl"><i></i>'+'<u></u>'.repeat(6)+'<s></s></div><div class="pbr"><span></span><button data-a="btime"></button></div></div>');
  this.vs=el(r,'<div class="svv"><div class="svr2"><div style="color:#FFC27A"><small>Ты</small><b class="num"></b></div><div style="color:#8AD4FF"><small>Соперник</small><b class="num"></b></div></div><div class="svl"><i></i></div><p></p><button class="svsb" data-a="bsfix"></button></div>')},
 go(o){const add=o[4],ow=own(),F=fr(),s=F<.47?Math.min(54,F*100/.80):56/Math.max(.85,Math.min(1,F/.74));this.c.style.opacity=o[5]?0:1;/* узкий экран: камеры не видны, сцена становится видоискателем */{const nr=F<.47,mz=nr||o[5]?1:Math.min(1,F/.74);this.r.style.setProperty('--mz',mz);this.vf.style.top=o[7]>=0?'37%':'';st.classList.toggle('vfn',nr);this.vf.style.left=(50-F*46)+'%';this.vf.style.width=F*92+'%';this.vs0.forEach((x,i)=>{x.style.left=(nr?50+(i%2?1:-1)*F*(i>1?34:46):VS[i][0]*100)+'%';x.style.top=(nr?i>1?60:44:VS[i][1]*100)+'%'})}this.b1.classList.toggle('on',!o[5]);st.classList.toggle('gift',!!o[5]);this.sh.style.translate='';this.eye=null;if(!o[5]&&this.G){this.ar.hide();Ar3.leave()}
  const B=o[7];this.bt.style.display=B>=0?'':'none';if(B>=0){const q=bat(B),z=this.bt;z.querySelector('b').textContent=q.t;z.style.setProperty('--p',B*20+'%');z.style.setProperty('--hc',['#FFC45C','#FFB04A','#FF983C','#FF7A33','#FF5A36'][B]);z.querySelectorAll('u').forEach((u,i)=>u.classList.toggle('on',i<=B));z.querySelector('span').textContent='На ответ '+q.l;const b=z.querySelector('button');b.innerHTML='Конец битвы <b class="num">'+q.e+'</b>'+ic('pen');b.setAttribute('aria-label','Конец битвы в '+q.e+', изменить')}
  this.G=o[5]||null;
  if(o[5]){this.n=0;this.W=0;this.K=[];this.v.fit();this.sh.style.opacity=0;const im=(this.gim=this.gim||{})[o[5]]||(this.gim[o[5]]=Object.assign(new Image(),{src:o[2]}));this.want=o[5];
   im.decode().catch(()=>0).then(()=>{if(this.want===o[5]&&this.ar.show({k:o[5],im,lv:GF[o[5]],t:o[0]},o[4],'популярности')&&!calm.matches)fx('rise',.35)});for(const k in GF)if(!this.gim[k])later(()=>this.gim[k]=this.gim[k]||Object.assign(new Image(),{src:P+'g-'+k+'.webp'}),700)}
  else{this.want=0;pos(this.c,50,78.6+s*.125,s);pos(this.sh,50,78.4,s*.44);this.sh.style.opacity=this.sh.style.scale=1;this.c.setAttribute('aria-label',o[0]);if(B>=0&&!calm.matches){if(this.n!==add||this.b0!==B){/* отметка бежит по шкале, курица ждёт */this.h.set(0);this.n=add;this.W=1;this.bq=0;this.K=[];this.bt.classList.remove('hit','end');this.bt.style.setProperty('--d',(.45+B*.13).toFixed(2)+'s');fx('gate',0,0)}}else{this.W=0;this.bt.classList.add('hit','end');if(this.n!==add||this.b0>=0){this.h.set(add/1e3,calm.matches);this.n=add;this.dr=0}}this.b0=B}
  this.vs.style.display=ow&&!(B>=0)?'':'none';if(ow&&!(B>=0)){const[A,B]=ow,v=A+add,b=this.vs.querySelectorAll('b'),x=this.vs.lastChild;b[0].textContent=nf(v);b[1].textContent=nf(B);this.vs.classList.toggle('lg',nf(v).length+nf(B).length>18);this.vs.querySelector('i').style.width=v/(v+B||1)*100+'%';this.vs.querySelector('p').textContent=v===B?'Счёт равный':v>B?'С этим пополнением ты впереди на '+nf(v-B):'Не хватает '+nf(B-v);const q=typeof bsFix==='function'&&v<=B&&bsFix();x.style.display=q?'':'none';if(q)x.textContent='Взять '+q.n}},
 /* битва: отметка дошла, очки летят к курице по одному, потом остаток шкалы догорает до финиша */
 fight(dt){this.bq+=dt;const D=(+parseFloat(this.bt.style.getPropertyValue('--d')))||.5,L=this.bt.querySelector('.pbl').getBoundingClientRect(),R=st.getBoundingClientRect();const mx=(L.left+L.width*this.b0*.2-R.left)/R.width,my=(L.top+L.height/2-R.top)/R.height;
  /* пока ждёт, следит за отметкой */const run=cl(this.bq/D),px=(L.left+L.width*this.b0*.2*run-R.left)/R.width;this.eye=this.W<3?[cl((px-.5)*5,-1,1),-.95]:null;
  if(this.W===1&&this.bq>=D){this.W=2;this.bq=0;this.bt.classList.add('hit');for(let i=0;i<5;i++)this.K.push({t:-i*.13,x:mx,y:my,X:.5+[-.075,.05,-.02,.09,.0][i],Y:.60+[.02,-.05,-.1,.03,.0][i],b:[-.10,.10,-.05,.13,.02][i]})}
  if(this.W===2&&this.bq>.52){this.W=3;this.h.set(this.n/1e3)}
  if(this.W===3&&this.bq>1.25){this.W=0;this.bt.classList.add('end');fx('latch')}
 },
 comet(dt){const[W,H]=this.v.fit(),g=this.v.g;if(!this.K.length)return;const star=(x,y,r,a,rot)=>{g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(rot);const l=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r*1.05);l.addColorStop(0,'#ffe9a8');l.addColorStop(.45,'#ffc02e');l.addColorStop(1,'#e07a08');g.fillStyle=g.strokeStyle=l;g.lineJoin='round';g.lineWidth=r*.34;g.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.50:r*.92,z=i*Math.PI/5-Math.PI/2;g[i?'lineTo':'moveTo'](Math.cos(z)*q,Math.sin(z)*q)}g.closePath();g.fill();g.stroke();g.restore()};
  for(let i=this.K.length;i--;){const p=this.K[i];p.t+=dt;if(p.t<0)continue;const u=p.t/.62;if(u>=1){this.K.splice(i,1);continue}
   const at=v=>{const e=v*v*(3-2*v)*.35+v*v*.65,bx=(p.x+p.X)/2+p.b,by=p.y+(p.Y-p.y)*.35;return[((1-e)*(1-e)*p.x+2*(1-e)*e*bx+e*e*p.X)*W,((1-e)*(1-e)*p.y+2*(1-e)*e*by+e*e*p.Y)*H]};
   g.save();g.globalCompositeOperation='lighter';g.lineCap='round';for(let j=7;j;j--){const a=at(cl(u-j*.028)),b=at(cl(u-(j-1)*.028));g.globalAlpha=.34*(1-j/8);g.strokeStyle='#FFB24A';g.lineWidth=W*.006*(1-j/9);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}g.restore();
   const[x,y]=at(u);star(x,y,W*.0105*(.7+.5*Math.sin(u*Math.PI)),1-cl((u-.86)/.14),u*5+p.b*20)}},
 /* на экранах камер та же курица крупным планом, вспышки щёлкают тем чаще, чем больше очков */
 shoot(D){this.ek=(this.ek||0)+D;if(this.ek>.06||!this.e0){this.ek=0;this.e0=1;const c=this.c,w=c.width,h=c.height;if(w>10)this.sc.forEach((g,i)=>{const W=g.canvas.width,H=g.canvas.height,s=H/h*(i?1.28:1.02);g.fillStyle='#17110d';g.fillRect(0,0,W,H);const l=g.createRadialGradient(W/2,H*.4,0,W/2,H*.4,W*.6);l.addColorStop(0,'#6b4a2c');l.addColorStop(1,'#120d0a');g.fillStyle=l;g.fillRect(0,0,W,H);g.drawImage(c,W/2-w*s/2,H*(i?1.24:1.06)-h*s,w*s,h*s);g.fillStyle='#ff3b30';g.beginPath();g.arc(W*.075,H*.12,H*.035,0,7);g.fill()})}
  if(calm.matches)return;this.nv-=D;if(this.nv>0)return;const k=cl((this.n||0)/1e6),i=Math.random()*this.vs0.length|0;this.nv=rn(.9,2.3)-.45*k;an(this.vs0[i],[{opacity:0,transform:'translate(-50%,-50%) scale(.5)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.12},{opacity:0,transform:'translate(-50%,-50%) scale(1.15)'}],{duration:340,easing:'ease-out'});an(this.vl,[{opacity:0},{opacity:.55,offset:.12},{opacity:0}],{duration:420,easing:'ease-out'})},
 tick(dt){this.T+=dt;const D=Math.min(dt,.05);if(this.G){this.ar.tick(D);return}this.shoot(D);
  if(this.W&&this.b0>=0)this.fight(D);this.comet(D);
  /* взгляд за курсором: пока мышь движется, потом курица снова смотрит по сторонам */{const w=this.at!==undefined&&this.T-this.at<2.6?1:0;this.lw=(this.lw||0)+(w-(this.lw||0))*Math.min(1,dt*4);this.lx=(this.lx||0)+(this.tx*1.6-(this.lx||0))*Math.min(1,dt*8);this.ly=(this.ly||0)+(this.ty*1.8-(this.ly||0))*Math.min(1,dt*8);this.eye&&this.W?this.h.look(this.eye[0],this.eye[1],1):this.h.look(cl(this.lx,-1,1),cl(this.ly,-1,1),this.lw)}
  const up=this.h.up;if(up||this.u0){this.u0=up;this.sh.style.scale=(1-up*.022).toFixed(3);this.sh.style.opacity=(1-up*.045).toFixed(2)}this.h.size(this.c.clientHeight*Math.min(Lite.on?1.2:2,devicePixelRatio||1));if(!calm.matches)this.h.tick(dt);else if((this.dr=(this.dr||0)+1)<90)this.h.tick(0)}};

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
const PZ=.945,PU=-.012,PC=[.4999,.4669,.2013],pcx=.5+(PC[0]-.5)*PZ,pcy=.5+(PC[1]-.5)*PZ-PU;
const mou=(o,e)=>addEventListener('pointermove',v=>{if(v.pointerType!=='mouse'||!e.isConnected)return;const b=e.getBoundingClientRect();if(!b.width)return;o.tx=cl((v.clientX-b.left-b.width/2)/innerWidth*2,-1,1);o.ty=cl((v.clientY-b.top-b.height/2)/innerHeight*2,-1,1)},{passive:true});
/* дверь: круг, вырезанный из того же кадра, открывается на петле слева. За ней комната хранилища */
const vhod=to=>{const p=prime,r=p.r;if(cur!==MAP.prime||calm.matches||p.op||!p.in)return false;p.op=1;const D=p.o.lastChild,go=()=>{if(!p.op)return;p.op=0;removeEventListener('pointerdown',go,true);location.hash=to;setTimeout(()=>{r.classList.remove('opn');[D,p.o.firstChild,p.c,r].forEach(off)},420)};
 D.innerHTML='<i></i>'.repeat(9);[...D.children].forEach((x,i)=>x.style.transform=`translateZ(${-i*.42}em)`);r.classList.add('opn');fx('unlock');later(()=>fx('lid'),260);
 an(p.c,[{opacity:1,transform:'translate(-50%,-50%)'},{opacity:0,transform:'translate(-50%,-50%) scale(.82)'}],{duration:300,easing:'ease-in',fill:'forwards'});
 an(D,[{transform:'rotateY(0)'},{transform:'rotateY(-7deg)',offset:.16,easing:'cubic-bezier(.5,0,.2,1)'},{transform:'rotateY(-104deg)'}],{duration:1250,delay:220,easing:'ease-in-out',fill:'both'});
 an(r,[{transform:'none'},{transform:'none',offset:.42},{transform:'scale(1.9)'}],{duration:1850,easing:'cubic-bezier(.6,0,.5,1)',fill:'forwards'});
 later(go,1640);setTimeout(()=>addEventListener('pointerdown',go,true),60);return true};
const prime={init(r){this.r=r;el(r,'<img class="sf bg on" src="'+P+'sejf.webp" alt="">').style.transform='translateY('+-PU*100+'%) scale('+PZ+')';this.o=el(r,'<div class="sjo" style="transform:translateY('+-PU*100+'%) scale('+PZ+')"><i class="sjv"></i><div class="sjd"></div></div>');this.tn=el(r,'<i class="sf svtn"></i>');this.v=cv(r);this.sh=el(r,'<i class="shd"></i>');this.c=el(r,'<canvas class="o svp3" role="img"></canvas>');this.K=Sc3.karta(this.c);this.R=Sc4.ruka(this.c);this.k=this.m=0;this.T=0;this.a=1;this.mx=this.my=this.tx=this.ty=0;mou(this,this.c)},
 /* карта делает оборот: ребром к зрителю рисунок меняется на новый */
 go(o){if(!this.pi){this.pi=1;later(()=>{const i=new Image();i.src=P+'sejf-vnutri.webp';i.decode().then(()=>this.in=1).catch(()=>0)},900)}const plus=/plus/.test(o[2]);this.ac=o[6]||'#62DCEB';this.r.style.setProperty('--sc',plus?'#F0A04E':this.ac);this.m=o[4];if(calm.matches)this.k=this.m;this.c.setAttribute('aria-label',o[0]);const F=fr();this.r.style.setProperty('--mz',Math.min(1,F*.98/.475));pos(this.c,pcx*100,pcy*100,58);pos(this.sh,50,84.5,22);
  const f=P+'karta-'+(plus?'plus-':'')+o[4]+'.webp';this.nx=f;this.K.load(f).then(()=>{if(this.nx!==f)return;if(this.B===f)return;this.A=this.a<.5?this.A:this.B||f;this.ga=this.a<.5?this.ga:this.B?this.gb:plus;this.first=!this.B;this.B=f;this.gb=plus;this.a=calm.matches?1:0;this.R.a=this.R.v=0;if(!calm.matches)fx(this.first?'rise':'turn')}).catch(()=>0)},
 card(dt){if(!this.B)return;this.T+=dt;this.a=Math.min(1,this.a+dt/1.0);this.R.off=this.a<1;this.R.tick(dt);const u=this.a,e=1-Math.pow(1-u,3.2),cm=calm.matches,h=Math.sin(Math.PI*Math.min(1,u*1.15))*(u<.87?1:0);this.mx+=(this.tx-this.mx)*Math.min(1,dt*5);this.my+=(this.ty-this.my)*Math.min(1,dt*5);
  const sw=cm?0:.16*Math.sin(this.T*.7)+this.mx*.22,ry=e*Math.PI*2;
  this.K.draw({a:this.first||u>=1?this.B:this.A,b:this.B,ga:u>=1?this.gb:this.ga,gb:this.gb,ry:(u>=1?Math.PI*2:ry)+sw*e+this.R.a,rx:.05+this.my*.12+(cm?0:.02*Math.sin(this.T*.63)),rz:0,y:(cm?0:.014*Math.sin(this.T*1.1))+.02*h,s:(this.first?.6+.4*e:1-.08*h)*.86,w:-1,l:this.first?cl(u*3):1})},
 tick(dt){this.card(dt);const[W,H]=this.v.fit(),g=this.v.g,cx=W*pcx,cy=H*pcy,R=W*PC[2]*PZ;{const k0=Math.floor(this.k),d=this.m-this.k,s=dt*(Math.abs(d)>6?13:8);this.k=d>0?Math.min(this.m,this.k+s):Math.max(this.m,this.k-s*2);const k1=Math.floor(this.k);if(k1>k0)k1>11?fx('crown'):fx('gate',0,k1-1)}
  const gap=.142,A=Math.PI/6,ring=(r,w,c,a0=0,a1=7,al=1)=>{g.globalAlpha=al;g.lineWidth=w*W;g.strokeStyle=c;g.beginPath();g.arc(cx,cy,r,a0,a1);g.stroke()};g.lineCap='round';
  /* между ригелями лежат двенадцать световых полос: по одной на месяц. Оплаченные горят, остальные тёмное стекло в пазу */
  for(let i=0;i<12;i++){const on=cl(this.k-i),a=-Math.PI/2+i*A+gap,b=a+A-gap*2;ring(R,.0125,'#020607',a,b,.92);ring(R+W*.0052,.0009,'#d9f4f6',a,b,.26);ring(R,.0072,this.gb?'#6d5f45':'#3d5a60',a,b,.55);
   if(on){/* отсвет ложится на металл двери */ring(R,.040,this.ac,a+.02,b-.02,on*.10);g.shadowColor=this.ac;g.shadowBlur=W*.014;ring(R,.0072,this.ac,a,b,on);g.shadowBlur=0;ring(R,.0026,'#fff',a,b,on*.85)}}
  if(this.k>11){const d=g.createRadialGradient(cx,cy,R*.4,cx,cy,R*1.5);g.globalCompositeOperation='lighter';g.globalAlpha=(this.k-11)*.22;d.addColorStop(0,this.ac+'00');d.addColorStop(.55,this.ac);d.addColorStop(1,this.ac+'00');g.fillStyle=d;g.fillRect(cx-R*1.5,cy-R*1.5,R*3,R*3);g.globalCompositeOperation='source-over'}g.globalAlpha=1}};

/* ---------- Дом: особняк вечером. Чем больше голосов, тем больше в нём света ---------- */
/* два одинаковых кадра, тёмный и со светом. ZN: какие части загораются на каждом количестве, пятна [x, y, полуширина, полувысота] в долях кадра */
const ZN=[[[.495,.588,.105,.075]],[[.325,.59,.05,.072],[.660,.59,.036,.066]],[[.44,.435,.155,.062]],[[.665,.435,.085,.066]],[[.53,.29,.27,.095]],[[.48,.755,.32,.060]],0];
const home={init(r){this.r=r;this.c0=el(r,'<img class="sf bg on" src="'+P+'dom-noch.webp" alt="">');this.v=cv(r);this.v.c.setAttribute('role','img');this.L=Object.assign(new Image(),{src:P+'dom-svet.webp'});this.L.decode().then(()=>{this.ok=1;this.w=0}).catch(()=>0);this.a=ZN.map(()=>0);this.k=-1},
 /* светлый кадр, вырезанный мягким пятном: готовим один раз на размер холста */
 zone(i,W,H){const z=ZN[i],c=document.createElement('canvas'),q=.5;c.width=W*q;c.height=H*q;const g=c.getContext('2d');for(const[x,y,a,b]of z){g.save();g.translate(x*c.width,y*c.height);g.scale(a*c.width*1.25,b*c.height*1.35);const d=g.createRadialGradient(0,0,0,0,0,1);d.addColorStop(0,'#000');d.addColorStop(.62,'#000');d.addColorStop(1,'#0000');g.fillStyle=d;g.fillRect(-1,-1,2,2);g.restore()}g.globalCompositeOperation='source-in';g.drawImage(this.L,0,0,c.width,c.height);return c},
 go(o,i){this.r.style.setProperty('--mz',Math.min(1,fr()*.99/.64));this.v.c.setAttribute('aria-label',o[0]);const up=i>this.k;this.k=i;this.t=0;this.w=0;if(!calm.matches&&up)for(let j=0;j<=Math.min(2,i>>1);j++)fx('gate',j*.22,4+i-j)},
 tick(dt){if(!this.ok||this.k<0)return;const D=Math.min(dt,.05),sz=st.clientWidth+'x'+st.clientHeight;this.t+=D;let mv=0;
  for(let i=0;i<7;i++){const on=i<=this.k?1:0,dl=on?Math.min(.9,i*.12):0,s=calm.matches?1:D/(on?.55:.35);if(this.t<dl&&!calm.matches){if(this.a[i]!==on)mv=1;continue}if(this.a[i]!==on){this.a[i]=on?Math.min(1,this.a[i]+s):Math.max(0,this.a[i]-s);mv=1}}
  if(!mv&&this.w&&this.sz===sz)return;const[W,H]=this.v.fit(),g=this.v.g;if(this.sz!==sz||!this.Z){this.sz=sz;this.Z=ZN.map((z,i)=>z&&this.zone(i,W,H))}this.w=1;
  /* лампы разгораются с лёгким запаздыванием, последнее количество открывает весь участок */
  for(let i=0;i<7;i++){const a=sm(this.a[i]);if(a<=0||this.a[6]===1&&i<6)continue;g.globalAlpha=a;if(this.Z[i])g.drawImage(this.Z[i],0,0,W,H);else g.drawImage(this.L,0,0,W,H)}g.globalAlpha=1}};
/* ---------- Наборы: грузовой отсек самолёта. Ящик один, он катится по роликам к середине, прошлый уезжает.
   Фон и ролики стоят, двигается только сам ящик одним сдвигом слоя, поэтому сцена не нагружает телефон ---------- */
/* ширина ящика в долях кадра, sh: ширина тени, hv: висит над роликами */
const NB={klassika:{s:.40,sh:1.04},first:{s:.40,sh:1.04},materials:{s:.40,sh:1.04},emblem:{s:.185,sh:.9,hv:1},mythic:{s:.40,sh:1.04}},NO=Object.keys(NB);
const nbk=o=>{const k=/([\w-]+)\.webp/.exec(o[2])[1];return k==='crate'?'klassika':k.replace('set-','')};
const sets={init(r){this.r=r;el(r,'<img class="sf bg on" src="'+P+'gruz.webp" alt="">');this.I={}},
 it(k){return this.I[k]||(this.I[k]=(()=>{const B=NB[k],e=el(this.r,`<div class="stc${B.hv?' hv':''}" style="--w:${B.s*100}%;--sh:${B.sh}"><i></i><div><img src="${P}g-${k}.webp" alt="" role="img">${k==='klassika'?'<b class="num" aria-hidden="true"></b>':''}</div></div>`),i=e.querySelector('img');return{e,b:e.lastChild,i,n:e.querySelector('b'),ok:i.decode().catch(()=>0)}})())},
 go(o){const k=nbk(o),B=NB[k];if(!B)return;const c=this.it(k),n='×'+nf({1:10,3:100,5:1000}[o[4]]||10);this.nx=k;c.ok.then(()=>{if(this.nx!==k)return;const w=Math.min(B.s,fr()*.86);c.e.style.setProperty('--w',w*100+'%');c.i.alt=o[0];
   /* количество нанесено краской на стенку, меняется только оно */if(c.n&&c.n.textContent!==n){const was=c.n.textContent;c.n.textContent=n;c.n.classList.toggle('l',n.length>4);if(was&&this.k===k){an(c.n,[{opacity:0,filter:'blur(3px)'},{opacity:.92,filter:'none'}],{duration:260,easing:'ease-out'});an(c.b,[{transform:'none'},{transform:'scale(1.012,.985)'},{transform:'none'}],{duration:240,easing:'ease-out'});fx('gate',0,4)}}
   if(this.k===k)return;const p=this.k&&this.I[this.k],d=p?NO.indexOf(k)>NO.indexOf(this.k)?1:-1:1;this.k=k;
   for(const x of Object.values(this.I)){off(x.e);off(x.b);x.e.classList.toggle('on',x===c)}
   if(calm.matches)return;const far=st.clientWidth*(fr()/2+w/2+.02);
   if(p){an(p.e,[{visibility:'visible',transform:'none'},{visibility:'visible',transform:`translateX(${-d*far}px)`}],{duration:620,easing:'cubic-bezier(.55,.05,.85,.5)'})}
   fx('belt',0,1.05);const T=p?1080:1250,dl=p?220:120;an(c.e,[{transform:`translateX(${d*far}px)`},{transform:'none'}],{duration:T,delay:dl,easing:'cubic-bezier(.16,.72,.22,1)',fill:'backwards'});
   /* в конце хода ящик чуть качнулся вперёд и сел */if(!B.hv)an(c.b,[{transform:'none'},{transform:`rotate(${-d*.45}deg)`,offset:.35},{transform:`rotate(${d*.18}deg)`,offset:.7},{transform:'none'}],{duration:520,delay:dl+T*.60,easing:'ease-in-out'});
   if(!this.pl){this.pl=1;NO.forEach((q,j)=>later(()=>this.it(q),600+j*200))}})},
 tick(){}};

/* ---------- Bentley: ангар, темнота и свет ---------- */
/* каждая машина снята прямо в ангаре: лампы отражаются в кузове, кузов в мокром полу. Поверх кадра ничего не рисуем.
   Свет один на всю сцену: лампы гаснут, в темноте меняется кадр, лампы загораются и камера чуть подъезжает */
const cars={init(r){this.r=r;this.b=el(r,'<img class="sf svav" alt="" style="opacity:1;filter:brightness(0)">');el(r,'<i class="sf svcl"></i>');this.I={}},
 im(f){return this.I[f]||(this.I[f]=(()=>{const i=new Image();i.src=f;i.ok=i.decode().catch(()=>0);return i})())},
 lamps(on){const b=this.b,e='cubic-bezier(.4,0,.3,1)';off(b);b.style.filter=on?'none':'brightness(0)';
  if(!on){fx('dark');an(b,[{filter:'brightness(1) contrast(1)'},{filter:'brightness(.45) contrast(1.6)',offset:.45},{filter:'brightness(0) contrast(1.6)'}],{duration:420,easing:e});return}
  fx('lamps');an(b,[{filter:'brightness(0) contrast(2)'},{filter:'brightness(.5) contrast(1.9)',offset:.16},{filter:'brightness(.5) contrast(1.7)',offset:.32},{filter:'brightness(1) contrast(1)'}],{duration:1250,easing:'ease-out'});an(b,[{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:2600,easing:'cubic-bezier(.16,.7,.2,1)'})},
 go(o){const f=P+'avto/'+/(\d\d)_/.exec(o[2])[1]+'.webp',b=this.b,i=this.im(f);this.nx=f;this.r.style.setProperty('--mz',Math.min(1,fr()*.985/.62));
  const put=()=>i.ok.then(()=>{if(this.nx!==f)return;b.src=f;b.alt=o[0];(b.decode?b.decode().catch(()=>0):Promise.resolve()).then(()=>{if(this.nx!==f)return;this.lamps(true);this.m='on';/* соседние машины грузим заранее */const l=this.all?this.all().map(x=>x[2]):[],k=l.indexOf(o[2]);[l[k+1],l[k-1]].forEach(x=>x&&this.im(P+'avto/'+/(\d\d)_/.exec(x)[1]+'.webp'))})});
  if(calm.matches){b.src=f;b.alt=o[0];b.style.filter='none';this.m='on';return}
  if(this.m==='on'){this.m='off';this.lamps(false);later(put,440)}else{this.m='off';later(put,200)}},
 tick(){}};

/* ---------- Миравикс: живой образ, форма сменяется волной вместе с залом ---------- */
const SK={ice:['led','#7FE3FF'],fire:['ogon','#FF5A2E'],crystal:['kristall','#B98CFF']},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const skins={init(r){this.im=[el(r,'<img class="sf bg" alt="">'),el(r,'<img class="o ob" alt="" style="opacity:0">')];this.c=el(r,'<canvas class="sf" role="img" style="opacity:0;transition:opacity .6s"></canvas>');this.K=Sc4.obraz(this.c);this.u=1;this.T=0;this.mx=this.my=this.tx=this.ty=0;mou(this,this.c)},
 go(o){const id=/mira-(\w+)/.exec(o[2])[1];this.c.setAttribute('aria-label',o[0]);/* на ПК верх сцены закрыт шапкой: рост считаем от её низа, чтобы поднятая рука и обувь были видны целиком */const SR=st.getBoundingClientRect(),hd=[...document.querySelectorAll('header')].find(e=>e.offsetHeight),top=mob()?0:cl(((hd?hd.getBoundingClientRect().bottom:0)+12-SR.top)/SR.height,0,.2);this.ft=mob()?.885:.893;this.h=Math.min(mob()?.80:Math.min(o[3]/100,this.ft+.004-top),fr()*1.03*1.7775*1.5);this.nx=id;
  if(this.K.bad){const[b,f]=this.im;b.src=P+'zal-'+SK[id][0]+'.webp';b.classList.add('on');f.src=o[2];f.style.opacity=1;pos(f,50,95.6,this.h*100);return}
  Promise.all([this.K.load('h'+id,P+'zal-'+SK[id][0]+'.webp'),this.K.load('f'+id,o[2])]).then(()=>{if(this.nx!==id||this.b===id)return;this.a=this.b||id;this.b=id;this.u=this.a===id||calm.matches?1:0;this.c.style.opacity=1;fx(this.u?'rise':'turn')}).then(()=>{/* остальные формы готовим заранее, чтобы волна шла без паузы */if(!this.pl){this.pl=1;for(const[k,v]of Object.entries(SK))later(()=>{this.K.load('h'+k,P+'zal-'+v[0]+'.webp').catch(()=>0);this.K.load('f'+k,o[2].replace(/mira-\w+/,'mira-'+k)).catch(()=>0)},900)}}).catch(()=>0)},
 tick(dt){if(!this.b)return;if(!calm.matches)this.T+=Math.min(dt,.05);this.u=Math.min(1,this.u+Math.min(dt,.05)/1.35);const e=this.u;this.mx+=(this.tx-this.mx)*Math.min(1,dt*3);this.my+=(this.ty-this.my)*Math.min(1,dt*3);
  if(calm.matches&&this.dn===this.b+this.c.clientWidth+this.c.clientHeight)return;this.dn=this.b+this.c.clientWidth+this.c.clientHeight;this.K.draw({a:this.a,b:this.b,u:e<1?e*e*(3-2*e)*.999:1,t:this.T,mx:this.mx,my:this.my,y:this.ft-this.h*.968,h:this.h,ca:rgb(SK[this.a][1]),cb:rgb(SK[this.b][1])})}};

/* ---------- товар магазина → сцена ---------- */
const num=s=>+String(s).replace(/\D/g,'')||0;
const CC=['#8FB2E8','#E6EDF8','#3F8CFF','#BFE6FF','#B9C2D6','#C99A4A','#C4D6F2','#A56BFF','#7C9DFF','#8A6BFF','#3FCF7A','#C86BA0','#FFD48A','#9FE0E8'];
const MAP={
 pp:{s:pp,o:i=>{const a=i.v?i.v*1e3:num(i.sub);const gf=/^(moto|plane|air|p125)$/.test(i.id);return[i.full||i.n,'',gf?P+'g-'+i.id+'.webp':H(i.img),30,a,/^(moto|plane|air|p125)$/.test(i.id)&&i.id,'',/^battle/.test(i.id)?+i.id.split('@')[1]:-1]}},
 sets:{s:sets,ac:i=>i.id==='emb'||i.id==='myth'?'#FF6B78':'#FFB43C',o:(i,c)=>[i.n,'',H(i.img),0,[1,3,5][c.v]||1,0,{ice:'#FFB43C',first:'#CFE2FF',mat:'#FFC98A',emb:'#FF4A63',myth:'#FF5A6E'}[i.id]||'#FFC46A']},
 miravix:{s:skins,ac:i=>SK[/mira-(\w+)/.exec(i.img)[1]][1],o:i=>[i.n,'',P+/mira-\w+/.exec(i.img)[0]+'.webp',89]},
 bentley:{s:cars,ac:i=>CC[num(i.id)%CC.length],o:i=>[i.full||i.n,'',H(i.img),0,0,0,CC[num(i.id)%CC.length]]},
 metro:{s:metro,ac:'#6FE3A8',o:i=>{const f=fr(),z=Mz(f),k=Math.min(1,f/z*1.2/.86),L=({sw:.86,bt:.66}[i.id]||.58)*k;/* все лежат одинаково: горизонтально, клинок слева. Меч всегда крупнее ножей */return[i.n,'',P+'metro-'+i.id+'.webp',0,[{sw:0,bt:-2}[i.id]??6,L,!/^(sw|bt)$/.test(i.id),Object.assign(/* части: [конец, половина толщины, ширина скоса, круглая ли, рельеф] */
  {sw:[[.62,.0125,.030,0,.004],[.735,.020,.022,1,.010],[.855,.020,.020,1,.008],[1,.028,.036,1,.008]],bt:[[.46,.0070,.030,0,.0015],[1,.0070,.0075,1,.0010]]}[i.id]||[[.47,.0110,.045,0,.0010],[.82,.0150,.018,1,.0006],[1,.0120,.012,1,.0006]],/* камни, которые переливаются: на картинке [x, y, полуширина, полувысота], без высоты круг */{g:{sw:[[1484,392,40,28],[1626,390,64,42],[1786,392,62,50],[2048,390,32,27],[2412,384,25,20],[2548,380,62]],bt:'ice',kar:'gold'}[i.id],w:i.id==='sw'||i.id==='bt'?0:.05})]]}},
 prime:{s:prime,o:i=>[i.full||i.n,'',H(i.img),42,parseInt(/(\d+)m$/.exec(i.id)[1]),0,/plus/.test(i.id)?'#F2B457':'#62DCEB']},
 home:{s:home,ac:'#FFB45C',o:i=>[i.n,'','',0,num(i.id)],i:i=>Math.max(0,[20,40,50,100,200,500,1000].indexOf(num(i.id)))}};
let cur=null,key='',last=0;
/* из подписок в корзину с годом на борту: сначала открывается сейф */
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href="#/checkout"]');if(a&&cur===MAP.prime&&!e.metaKey&&!e.ctrlKey&&Object.keys(S.cart).some(k=>/^pubg\/prime\/.*12m/.test(k))&&vhod('#/checkout'))e.preventDefault()},true);
/* пока идёт заставка сайта, сцены стоят: иначе начало движения прошло бы под ней */
const shown=()=>{const h=document.documentElement;return h.classList.contains('intro-on')?new Promise(r=>addEventListener('ryve-shown',()=>setTimeout(r,500),{once:true})):0};
const ready=r=>Promise.race([Promise.all([...r.querySelectorAll('img.bg,img.f')].map(i=>i.decode?i.decode().catch(()=>0):0)),new Promise(k=>setTimeout(k,4000))]);
function frame(n){raf=0;if(!cur||!st.isConnected)return;const dt=Math.min(.12,(n-last)/1000||0);last=n;if(cur.up){cur.s.tick(dt);Lite.see(dt)}raf=requestAnimationFrame(frame)}
const stop=()=>{if(typeof Amb!=='undefined'&&Amb.hush)Amb.hush();tm.forEach(clearTimeout);tm=[];cancelAnimationFrame(num.r)};
function sync(c){const m=c&&!c.build&&MAP[c.C.as||c.C.id],slot=m&&document.querySelector('.svb');if(!slot){if(cur){stop();cur=null;key=''}return}
 if(st.parentNode!==slot)slot.append(st);const k=c.key+(mob()?innerWidth:'')+(c.C.id==='pp'?'/'+(own()||'')+(S.bt||''):'');
 {const i=c.it;if(m.ac){const a=typeof m.ac==='string'?m.ac:m.ac(i);document.body.style.setProperty('--ac',a)}}
 if(k!==key){key=k;stop();const i=c.it;if(!m.r){m.r=el(st,'<div class="svx" data-s="'+(c.C.as||c.C.id)+'"></div>');m.s.init(m.r);m.up=0;m.w=ready(m.r).then(()=>{m.up=1})}
  for(const x of Object.values(MAP))x.r&&x.r.classList.toggle('on',x===m);if(cur!==m&&m.s.reset)m.s.reset();cur=m;m.s.all=()=>(c.C.items||[]).map(x=>m.o(x,c));const run=()=>{if(cur===m&&key===k)m.s.go(m.o(i,c),m.i?m.i(i):0)};(m.up?Promise.resolve():m.w).then(shown).then(run)}
 if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
return{has:id=>id in MAP,sync,map:MAP,vhod,again(){key='';render()}}})();
