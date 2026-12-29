/* RYVE ARENA: живые сцены магазина для ПП, Наборов, Миравикса, Bentley, Metro, Подписок и Дома.
   Sceny.has(id) есть ли сцена у раздела; Sceny.sync(c) показать товар c (из ctx) на сцене; Sceny.sync(null) убрать.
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
/* подарки: у каждого свой выход. [откуда сбоку и сверху в % предмета, наклон, начальный размер, время, парит ли] */
const GF={moto:[150,0,0,1,1050,0],plane:[120,-85,-9,.55,1500,.9],air:[95,-30,3,.8,2300,1],p125:[46,-120,-7,.75,1600,.8]};
/* когда придут очки: конец битвы минус выбранный запас */
const bat=i=>{const e=typeof S!=='undefined'&&S.bt||'21:00',[h,m]=e.split(':').map(Number),d=[600,300,180,60,10][i],x=((h*3600+m*60-d)%86400+86400)%86400,p=n=>String(n).padStart(2,'0');return{e,t:p(x/3600|0)+':'+p(x%3600/60|0)+(x%60?':'+p(x%60):''),l:['10 минут','5 минут','3 минуты','минута','10 секунд'][i]}};
const pp={init(r){el(r,'<img class="sf bg on" src="'+P+'pp.webp" alt="">');this.sh=el(r,'<i class="shd"></i>');this.g=el(r,'<img class="o ob" alt="" style="opacity:0">');this.c=el(r,'<canvas class="o ob" role="img"></canvas>');this.h=Hen(this.c);this.h.on((k,n)=>k==='star'?fx('star',0,n):k==='fire'?n===1&&fx('rise'):k==='ash'?fx('fall',.2,1.4):fx('crown'));mou(this,this.c);this.tx=this.ty=0;this.T=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse')this.at=this.T},{passive:true});
  this.bt=el(r,'<div class="pbt"><p>Очки придут в <b class="num"></b></p><div class="pbl"><i></i>'+'<u></u>'.repeat(6)+'<s></s></div><div class="pbr"><span></span><button data-a="btime"></button></div></div>');
  this.vs=el(r,'<div class="svv"><div class="svr2"><div style="color:#FFC27A"><small>Ты</small><b class="num"></b></div><div style="color:#8AD4FF"><small>Соперник</small><b class="num"></b></div></div><div class="svl"><i></i></div><p></p><button class="svsb" data-a="bsfix"></button></div>')},
 go(o){const add=o[4],ow=own(),F=fr(),s=Math.min(Z(52,.9),F*100/.78);this.c.style.opacity=o[5]?0:1;this.g.style.opacity=o[5]?1:0;this.hv=0;off(this.g);off(this.sh);this.g.style.translate='';
  const B=o[7];this.bt.style.display=B>=0?'':'none';if(B>=0){const q=bat(B),z=this.bt;z.querySelector('b').textContent=q.t;z.style.setProperty('--p',B*20+'%');z.querySelectorAll('u').forEach((u,i)=>u.classList.toggle('on',i<=B));z.querySelector('span').textContent='На ответ '+q.l;const b=z.querySelector('button');b.innerHTML='Конец битвы <b class="num">'+q.e+'</b>'+ic('pen');b.setAttribute('aria-label','Конец битвы в '+q.e+', изменить')}
  if(o[5]){this.n=0;const g=this.g,[dx,dy,rt,sz,ms,hv]=GF[o[5]];g.src=o[2];const pl=()=>{const k=(g.naturalWidth/g.naturalHeight||1),h=Math.min(o[3]+(hv?8:12),F*88/k*1.7775);this.gh=h;pos(g,50,hv?74:82.5,h);pos(this.sh,50,81.6,h*k*(hv?.42:.52));this.sh.style.opacity=hv?.55:1};pl();g.onload=pl;
   if(!calm.matches){fx('leave',0);an(g,[{opacity:0,translate:dx+'% '+dy+'%',rotate:rt+'deg',scale:sz},{opacity:1,offset:.22},...(hv?[]:[{translate:'-3.5% 0',rotate:'0deg',offset:.72,easing:'ease-in-out'},{translate:'1% 0',offset:.88,easing:'ease-in-out'}]),{opacity:1,translate:'0 0',rotate:'0deg',scale:1}],{duration:ms,easing:hv?'cubic-bezier(.16,.7,.2,1)':'cubic-bezier(.12,.75,.3,1)'});an(this.sh,[{opacity:0,translate:dx*.6+'% 0'},{opacity:hv?.55:1,translate:'0 0'}],{duration:ms,easing:'cubic-bezier(.16,.7,.2,1)'});this.hv=hv;this.h0=this.T+ms/1e3}}
  else{pos(this.c,50,82+s*.125,s);pos(this.sh,50,81.8,s*.42);this.sh.style.opacity=this.sh.style.scale=1;this.g.style.rotate='';this.c.setAttribute('aria-label',o[0]);if(this.n!==add){this.h.set(add/1e3,calm.matches);this.n=add;this.dr=0}else if(B>=0&&this.b0!==B&&!calm.matches)this.h.hop();this.b0=B}
  this.vs.style.display=ow&&!(B>=0)?'':'none';if(ow&&!(B>=0)){const[A,B]=ow,v=A+add,b=this.vs.querySelectorAll('b'),x=this.vs.lastChild;b[0].textContent=nf(v);b[1].textContent=nf(B);this.vs.classList.toggle('lg',nf(v).length+nf(B).length>18);this.vs.querySelector('i').style.width=v/(v+B||1)*100+'%';this.vs.querySelector('p').textContent=v===B?'Счёт равный':v>B?'С этим пополнением ты впереди на '+nf(v-B):'Не хватает '+nf(B-v);const q=typeof bsFix==='function'&&v<=B&&bsFix();x.style.display=q?'':'none';if(q)x.textContent='Взять '+q.n}},
 tick(dt){this.T+=dt;if(this.c.style.opacity==='0'){/* летающие подарки парят, тень под ними дышит */if(this.hv&&this.T>this.h0){const q=this.T-this.h0,a=this.hv*Math.min(1,q/1.5),y=Math.sin(q*1.25)*a;this.g.style.translate=(Math.sin(q*.62)*.7*a).toFixed(2)+'% '+(y*1.9).toFixed(2)+'%';this.g.style.rotate=(Math.sin(q*.8)*.6*a).toFixed(2)+'deg';this.sh.style.scale=(1+y*.04).toFixed(3)}return}
  /* взгляд за курсором: пока мышь движется, потом курица снова смотрит по сторонам */{const w=this.at!==undefined&&this.T-this.at<2.6?1:0;this.lw=(this.lw||0)+(w-(this.lw||0))*Math.min(1,dt*4);this.lx=(this.lx||0)+(this.tx*1.6-(this.lx||0))*Math.min(1,dt*8);this.ly=(this.ly||0)+(this.ty*1.8-(this.ly||0))*Math.min(1,dt*8);this.h.look(cl(this.lx,-1,1),cl(this.ly,-1,1),this.lw)}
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

/* ---------- Подписки: карта в круглой нише, по кругу двенадцать месяцев ---------- */
const mou=(o,e)=>addEventListener('pointermove',v=>{if(v.pointerType!=='mouse'||!e.isConnected)return;const b=e.getBoundingClientRect();if(!b.width)return;o.tx=cl((v.clientX-b.left-b.width/2)/innerWidth*2,-1,1);o.ty=cl((v.clientY-b.top-b.height/2)/innerHeight*2,-1,1)},{passive:true});
const prime={init(r){this.r=r;el(r,'<img class="sf bg on" src="'+P+'podpiski.webp" alt="">');this.tn=el(r,'<i class="sf svtn"></i>');this.v=cv(r);this.sh=el(r,'<i class="shd"></i>');this.c=el(r,'<canvas class="o svp3" role="img"></canvas>');this.K=Sc3.karta(this.c);this.R=Sc4.ruka(this.c);this.k=this.m=0;this.T=0;this.a=1;this.mx=this.my=this.tx=this.ty=0;mou(this,this.c)},
 /* карта делает оборот: ребром к зрителю рисунок меняется на новый */
 go(o){const plus=/plus/.test(o[2]);this.ac=o[6]||'#62DCEB';this.r.style.setProperty('--sc',this.ac);this.m=o[4];if(calm.matches)this.k=this.m;this.c.setAttribute('aria-label',o[0]);const F=fr();this.r.style.setProperty('--mz',Math.min(1,F*.95/.40));pos(this.c,50,44.84,62);pos(this.sh,50,80.5,30);
  const f=P+'karta-'+(plus?'plus-':'')+o[4]+'.webp';this.nx=f;this.K.load(f).then(()=>{if(this.nx!==f)return;if(this.B===f)return;this.A=this.a<.5?this.A:this.B||f;this.ga=this.a<.5?this.ga:this.B?this.gb:plus;this.first=!this.B;this.B=f;this.gb=plus;this.a=calm.matches?1:0;this.R.a=this.R.v=0;if(!calm.matches)fx(this.first?'rise':'turn')}).catch(()=>0)},
 card(dt){if(!this.B)return;this.T+=dt;this.a=Math.min(1,this.a+dt/1.0);this.R.off=this.a<1;this.R.tick(dt);const u=this.a,e=1-Math.pow(1-u,3.2),cm=calm.matches,h=Math.sin(Math.PI*Math.min(1,u*1.15))*(u<.87?1:0);this.mx+=(this.tx-this.mx)*Math.min(1,dt*5);this.my+=(this.ty-this.my)*Math.min(1,dt*5);
  const sw=cm?0:.16*Math.sin(this.T*.7)+this.mx*.22,ry=e*Math.PI*2;
  this.K.draw({a:this.first||u>=1?this.B:this.A,b:this.B,ga:u>=1?this.gb:this.ga,gb:this.gb,ry:(u>=1?Math.PI*2:ry)+sw*e+this.R.a,rx:.05+this.my*.12+(cm?0:.02*Math.sin(this.T*.63)),rz:0,y:(cm?0:.014*Math.sin(this.T*1.1))+.02*h,s:(this.first?.6+.4*e:1-.08*h)*.86,w:-1,l:this.first?cl(u*3):1})},
 tick(dt){this.card(dt);const[W,H]=this.v.fit(),g=this.v.g,cx=W*.5,cy=H*.4484,R=W*.1866;{const k0=Math.floor(this.k),d=this.m-this.k,s=dt*(Math.abs(d)>6?13:8);this.k=d>0?Math.min(this.m,this.k+s):Math.max(this.m,this.k-s*2);const k1=Math.floor(this.k);if(k1>k0)k1>11?fx('crown'):fx('gate',0,k1-1)}
  const gap=.050,A=Math.PI/6;g.lineCap='round';/* кольцо уходит за площадку */g.save();g.beginPath();g.rect(0,0,W,H*.768);g.clip();for(let i=0;i<12;i++){const on=cl(this.k-i),a=-Math.PI/2+i*A+gap,b=a+A-gap*2,arc=(r,w,c,al)=>{g.globalAlpha=al;g.lineWidth=w*W;g.strokeStyle=c;g.beginPath();g.arc(cx,cy,r,a,b);g.stroke()};
   arc(R,.0042,'#fff',.13);if(on){g.shadowColor=this.ac;g.shadowBlur=W*.013;arc(R,.0046,this.ac,on);g.shadowBlur=0;arc(R,.0015,'#fff',on*.85)}}g.restore();
  if(this.k>11){const d=g.createRadialGradient(cx,cy,R*.4,cx,cy,R*1.5);g.globalCompositeOperation='lighter';g.globalAlpha=(this.k-11)*.22;d.addColorStop(0,this.ac+'00');d.addColorStop(.55,this.ac);d.addColorStop(1,this.ac+'00');g.fillStyle=d;g.fillRect(cx-R*1.5,cy-R*1.5,R*3,R*3);g.globalCompositeOperation='source-over'}g.globalAlpha=1}};

/* ---------- Дом: растёт от числа голосов ---------- */
/* семь ступеней дома: [картинка, масштаб на широком экране, какую долю ширины занимает дом] */
const HM=[['0',1.18,.40],['0b',1.18,.42],['1',1,.60],['2',1.12,.42],['2b',1,.58],['3',1.04,.49],['4',1,.58]];
const home={init(r){this.bg=HM.map(x=>el(r,'<img class="sf bg svdm" src="'+P+'home-'+x[0]+'.webp" alt="">'));this.s=-1},
 /* на узком экране дом виден целиком: камера отъезжает, широкий одноэтажный вариант там не нужен */
 set(i){const F=fr(),nr=F<.7;this.bg.forEach((b,q)=>{const[,z,w]=HM[q];b.style.setProperty('--z',nr?Math.min(1.1,F*.96/w):z);b.classList.toggle('on',q===i)});this.s=i},
 go(o,i){const s=this.s;if(calm.matches||s<0||!this.seen){this.seen=1;this.set(i);if(!calm.matches)fx('build',.1,i>>1);return}if(i<=s){this.set(i);return}/* промежуточные дома мелькают быстро: весь рост не дольше полутора секунд */const n=i-s,d=Math.min(430,1300/n);for(let k=s+1;k<=i;k++)later(()=>{this.set(k);(k===i||n<4)&&fx('build',0,k>>1)},(k-s-1)*d)},
 tick(){}};
/* ---------- Наборы: ящик падает на площадку, его можно повернуть ---------- */
const PK=['crate','set-first','set-materials','set-emblem','set-mythic'];
const sets={init(r){el(r,'<img class="sf bg on" src="'+P+'nabory.webp" alt="">');this.v0=cv(r);this.c=el(r,'<canvas class="sf" role="img"></canvas>');this.K=Sc5(this.c);this.v=cv(r);this.s=smoke();this.h=el(r,'<i class="o ob svhit"></i>');this.R=Sc4.ruka(this.h);this.L=[];this.t=0;this.T=0;this.im=el(r,'<img class="o ob" alt="" style="opacity:0">')},
 go(o){const n=o[4]||1,F=fr(),kx=Math.min(1,(F*50-12)/22),k=/([\w-]+)\.webp/.exec(o[2])[1],S=(k==='set-emblem'?34:35)*(n>1?.84:1)*(F<.7?.80:1),Q=n>4?[[-23,-8.5,.60],[23,-8.5,.60],[-13.5,-3.5,.76],[13.5,-3.5,.76],[0,2,1]]:n>1?[[-16.5,-5.5,.74],[16.5,-5.5,.74],[0,1,1]]:[[0,0,1]];
  this.c.setAttribute('aria-label',o[0]);pos(this.h,50,82,S);this.nx=o;
  if(!this.K.ok){this.im.src=o[2];this.im.style.opacity=1;pos(this.im,50,83,S);return}
  {this.L=this.N||this.L;this.N=Q.map(([x,y,m],i)=>({k,x:.5+x*kx/100,y:(77.5+y)/100,s:S*m/100,/* средний стоит вполоборота, крайние смотрят к середине */r:k==='set-emblem'?.4:x?-Math.sign(x)*-.5:.62,d:(Q.length-1-i)*.09,m,v:(i%2?-1:1)*(.55+.1*i)}));this.t=0;this.R.a=this.R.v=0;this.hit=0;this.o=this.L.length?.22:0;if(!calm.matches)fx('fall',this.o,.6);else this.t=9}
  /* остальные ящики собираем заранее, чтобы смена шла без паузы */if(!this.pl){this.pl=1;PK.forEach((q,i)=>later(()=>this.K.warm(q),1500+i*350))}},
 tick(dt){if(!this.N)return;const D=Math.min(dt,.04);this.t+=D;this.T+=D;this.R.tick(D);const[W,H]=this.v0.fit(),g=this.v0.g,o=[],Tf=.60,sha=(i,a,h)=>{const r=i.s*.95*H*(1+h*.5),x=i.x*W,y=i.y*H;g.save();g.translate(x,y-r*.045);g.scale(1,.17);const d=g.createRadialGradient(0,0,r*.2,0,0,r);d.addColorStop(0,`rgba(0,0,0,${a})`);d.addColorStop(.55,`rgba(0,0,0,${a*.6})`);d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(-r,-r,r*2,r*2);g.restore()};
  /* прежний набор уходит вверх, новый падает следом */
  if(this.t<this.o){const u=this.t/this.o;this.c.style.opacity=1-u*u;for(const i of this.L){sha(i,.9*(1-u),u);o.push({...i,h:u*u*.16,ry:i.r+this.R.a})}}
  else{this.c.style.opacity=1;for(const i of this.N){const t=this.t-this.o-i.d;if(t<0)continue;let y=0,q=1,rz=0,ry=0;
   if(t<Tf){const u=t/Tf;y=1.02*(1-u*u);rz=.16*(1-u)*Math.sign(i.v);ry=i.v*(1-u)}
   else{const b=t-Tf,B=.26,A=.030*i.m;if(!i.h){i.h=1;if(!calm.matches){fx('land',0);if(i.m===1)shake(5);const c=i.m===1?20:9;for(let j=0;j<c;j++){const z=j%2?1:-1;this.s.add({x:i.x+z*rn(.01,i.s*.55),y:i.y-rn(0,.015),vx:z*rn(.03,.17),vy:rn(-.045,0),l:rn(.8,1.7),r:rn(.015,.035),k:.045,a:rn(.18,.36),c:'#8d8074'})}}}
    y=b<B?A*4*(b/B)*(1-b/B):0;q=1-.075*Math.exp(-b*11)*Math.cos(b*26);ry=Math.sin(b*7)*Math.exp(-b*5)*.05*Math.sign(i.v)+(calm.matches?0:.055*Math.sin(this.T*.6)*Math.min(1,b/1.5))}
   sha(i,.92*Math.max(0,1-y*1.3),y);o.push({...i,h:y,q,rz,ry:i.r+ry+this.R.a*(.6+.4*i.m)})}}
  this.K.draw(o);const[w,h]=this.v.fit();this.s.draw(this.v.g,w,h,dt)}};

/* ---------- Bentley: ангар, темнота и свет ---------- */
/* диски в картинке 760px: переднее x,y,rx,ry, заднее x,y,rx,ry (по ним строится отражение) */
const WH={"01":[356,228,43.5,58,682,211,31,49,347,226],"02":[381,228,42,58,683,211,31,49,373,228],"10":[366,228,42,58,685,211,32,49,359,228],"13":[381,228,42,58,683,211,31,49,373,228],"03":[314.5,181.5,40.5,54,678,168,28.5,43.5,312,181],"06":[326.5,181.5,39.5,54,678.5,168,28.5,43.5,324,181],"09":[313,181.5,42,54,678,168,28.5,43.5,313,181],"12":[326.5,181.5,39.5,54,678.5,168,28.5,43.5,324,181],"04":[355.5,182.5,42.5,57,687,171,30,46,351,182],"05":[347.5,182.5,41.5,57,684.5,171,29.5,45.5,343,183],"08":[328.5,184.5,40,55,677.5,171,30,46,329,186],"11":[330,184.5,42,55.5,674.5,170.5,30,46,328,186],"07":[368,183,42,56.5,687,169,29,45,362,183],"14":[368,183,42,56.5,687,169,28.5,45,363,183]};
const cars={WH,init(r){this.bg=['avto-svet'].map(n=>el(r,'<img class="sf bg" src="'+P+n+'.webp" alt="">'));this.tn=el(r,'<i class="sf svt"></i>');this.v0=cv(r);this.w=el(r,'<div class="svc"><div class="svz"><canvas class="svm"></canvas><img class="svk" alt=""></div></div>');this.v=cv(r);this.s=smoke();this.d=dots();this.L=0;this.x=0},
 /* отражение и тень считаются один раз на машину. Пол мокрый, но шершавый: кузов отражается мягким пятном света без чётких контуров,
    у колёс плотнее, дальше тает. Борт и передок переворачиваются каждый по своей линии касания, поэтому пятно не отрывается от машины */
 bake(){const w=this.w,q=this.q,im=w.querySelector('.svk'),c=w.querySelector('.svm');if(!q||!im.complete||!im.naturalWidth||this.bk===im.src)return;this.bk=im.src;
  const iw=im.naturalWidth,ih=im.naturalHeight,s=iw/760,g=c.getContext('2d'),h=Math.round(ih*1.7);c.width=iw;c.height=h;
  /* где колёса касаются пола: самые низкие точки картинки под каждым колесом */
  const x1=q[0]*s,x2=q[4]*s;let y1=(q[1]+q[3]*1.2)*s,y2=(q[5]+q[7]*1.2)*s,px=.1*iw,py=y1-.02*iw,low=null;
  try{const t=document.createElement('canvas');t.width=iw;t.height=ih;const a=t.getContext('2d',{willReadFrequently:true});a.drawImage(im,0,0);const d=a.getImageData(0,0,iw,ih).data;low=(a,b)=>{let Y=0,X=0,c=0;for(let x=Math.max(0,a|0);x<Math.min(iw,b);x++)for(let y=ih-1;y>=Y;y--)if(d[(y*iw+x)*4+3]>150){if(y>Y){Y=y;X=x;c=1}else{X+=x;c++}break}return[c?X/c:0,Y+1]};
   y1=low(x1-q[2]*.5*s,x1+q[2]*.5*s)[1];y2=low(x2-q[6]*.5*s,x2+q[6]*.5*s)[1]}catch(e){}
  const m=(y2-y1)/(x2-x1),kx=x1-q[2]*1.3*s,ky=y1+m*(kx-x1);if(low){const f=low(iw*.03,kx-iw*.05);if(f[1]){px=f[0];py=Math.min(f[1],ky)}}
  const m2=(ky-py)/Math.max(1,kx-px),N=30,u=.25,t=document.createElement('canvas'),T=t.getContext('2d');t.width=Math.round(iw*u);t.height=Math.round(h*u);
  /* много сдвинутых копий в маленьком холсте дают ровное размытие в любом браузере */
  for(let i=0;i<N;i++){const a=i*2.4,d=Math.sqrt((i+.5)/N),o=Math.cos(a)*d*iw*.026,z=1+Math.sin(a)*d*.3;T.globalAlpha=1/(i+1);for(const[mm,p,q]of[[m,kx,iw*1.1],[m2,-iw*.1,kx]]){const L=ky-mm*kx;T.save();T.setTransform(u,0,0,u,0,0);T.beginPath();T.rect(p+o,0,q-p,h);T.clip();T.setTransform(u,mm*(1+z)*u,0,-z*u,o*u,(L*(1+z)-mm*o)*u);T.drawImage(im,0,0);T.restore()}}
  g.globalAlpha=1;g.imageSmoothingQuality='high';g.drawImage(t,0,0,iw,h);
  /* мокрый бетон гасит цвет, рябь рвёт пятно на горизонтальные мазки, дальше от колёс отражение сходит на нет */
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(6,8,13,.16)';g.fillRect(0,0,iw,h);
  g.globalCompositeOperation='destination-out';{let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){const x=R()*iw,y=y2-iw*.02+R()*ih*.62,rx=iw*(.05+R()*.13),f=g.createRadialGradient(0,0,0,0,0,rx);f.addColorStop(0,`rgba(0,0,0,${.10+R()*.22})`);f.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(x,y);g.scale(1,.07+R()*.05);g.fillStyle=f;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()}}
  g.globalCompositeOperation='destination-in';g.setTransform(1,m,0,1,0,y1-m*x1);{const f=g.createLinearGradient(0,-ih*.1,0,ih*.46);f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(.25,'rgba(0,0,0,.84)');f.addColorStop(.6,'rgba(0,0,0,.36)');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(-iw,-h*2,iw*3,h*4)}
  /* тень под днищем и плотные пятна под каждым колесом */
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';const sp=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const f=g.createRadialGradient(0,0,0,0,0,rx);f.addColorStop(0,`rgba(0,0,0,${a})`);f.addColorStop(.5,`rgba(0,0,0,${a*.62})`);f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()};
  for(let i=0;i<=16;i++){const t=i/16;sp(x1+(x2-x1)*t,y1+(y2-y1)*t-iw*.012,iw*.11,iw*.034,.3)}for(let i=0;i<=6;i++){const t=i/6;sp(px+(x1-px)*t,py+(y1-py)*t-iw*.01,iw*.09,iw*.03,.3)}
  sp(x1,y1-iw*.002,q[2]*1.25*s,iw*.013,.95);sp(x2,y2-iw*.002,q[6]*1.3*s,iw*.011,.95);sp(px,py-iw*.001,iw*.05,iw*.009,.85)},
 /* свет один на всю сцену: гаснут лампы, за ними темнеют и ангар, и кузов. В полной черноте машина меняется,
    потом загораются лампы, и их свет плавно открывает новую. Сама машина не мигает и не исчезает */
 lamps(on){const b=this.bg[0],k=this.w.querySelector('.svz'),D=on?1250:420,F=[b,k,this.v0.c,this.v.c],e='cubic-bezier(.4,0,.3,1)';F.forEach(off);b.classList.add('on');
  const to=on?['none','none','1','1']:['brightness(0)','brightness(0)','0','0'];b.style.filter=to[0];k.style.filter=to[1];k.style.opacity=1;this.v0.c.style.opacity=to[2];this.v.c.style.opacity=to[3];this.tn.style.opacity=on?.34:0;
  if(!on){fx('dark');an(b,[{filter:'brightness(1) contrast(1)'},{filter:'brightness(.45) contrast(1.7)',offset:.45},{filter:'brightness(0) contrast(1.7)'}],{duration:D,easing:e});an(k,[{filter:'brightness(1)'},{filter:'brightness(.2)',offset:.5},{filter:'brightness(0)',offset:.85},{filter:'brightness(0)'}],{duration:D,easing:e});for(const c of[this.v0.c,this.v.c])an(c,[{opacity:1},{opacity:0,offset:.7},{opacity:0}],{duration:D});return}
  fx('lamps');an(b,[{filter:'brightness(0) contrast(2)'},{filter:'brightness(.5) contrast(2)',offset:.16},{filter:'brightness(.55) contrast(1.8)',offset:.34},{filter:'brightness(1) contrast(1)'}],{duration:D,easing:'ease-out'});
  an(k,[{filter:'brightness(0)'},{filter:'brightness(0)',offset:.16},{filter:'brightness(.14)',offset:.36},{filter:'brightness(1)'}],{duration:D,easing:'ease-out'});for(const c of[this.v0.c,this.v.c])an(c,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:D});
  },
 go(o){const w=this.w,k=w.querySelector('.svk');{const f=this.pre=new Image();f.src=o[2];f.decode&&f.decode().catch(()=>0)}/* новая машина загружается заранее, пока горит прежняя */this.wd=Math.min(58,fr()*94);w.style.width=this.wd+'%';this.x=0;
  const place=()=>{k.src=o[2];k.alt=o[0];this.tn.style.background=o[6];this.c=o[6];this.q=WH[/(\d\d)_/.exec(o[2])[1]];this.hl=/suv/.test(o[2])?[[-.21,.24,1],[-.435,.235,.6]]:[[-.2,.2,1],[-.42,.19,.6]]};this.gy=innerWidth<=700?.8:.86;w.style.height=this.gy*100+'%';
  if(calm.matches){place();this.L=1;this.lamps(true);this.m='on';return}
  const lit=()=>{off(w.querySelector('.svz'));/* прежняя машина уже погасла и убрана */place();const d=k.decode?k.decode().catch(()=>0):Promise.resolve();d.then(()=>{if(k.src!==new URL(o[2],document.baseURI).href)return;w.style.opacity=1;later(()=>{this.lamps(true);this.m='on';this.t=0},160)})};
  this.L=0;if(this.m==='on'){this.m='off';this.lamps(false);later(lit,460)}else{if(this.m!=='off'){w.style.opacity=0;w.querySelector('.svz').style.filter=this.bg[0].style.filter='brightness(0)'}this.m='off';later(lit,380)}},
 tick(dt){const w=this.w;if(this.m==='on'){this.t+=dt;/* фары включаются после ламп */this.L=this.t<1.15?0:this.t<1.22?.8:this.t<1.32?.15:Math.min(1,.15+(this.t-1.32)*5)}else this.L=Math.max(0,this.L-dt*8);
  this.bake();
  const[W,Hh]=this.v.fit();this.v0.fit();const g=this.v.g,b=this.v0.g,wd=this.wd/100*W,cx=(.5+this.x)*W,q=this.L*(calm.matches?1:.94+.06*Math.sin(performance.now()/90));
  /* свет фар: мягкие пятна в воздухе и на мокром полу, поверх машины ничего не рисуем: ни бликов, ни дымки */
  if(q){const hx=cx-wd*.3,hy=Hh*this.gy-wd*.205,sp=(G,x,y,r,ky,a,c='220,234,255')=>{G.save();G.globalCompositeOperation='lighter';G.translate(x,y);G.scale(1,ky);const d=G.createRadialGradient(0,0,0,0,0,r);d.addColorStop(0,`rgba(${c},${a*q})`);d.addColorStop(.35,`rgba(${c},${a*q*.35})`);d.addColorStop(1,`rgba(${c},0)`);G.fillStyle=d;G.fillRect(-r,-r,r*2,r*2);G.restore()};
   sp(b,hx-wd*.26,hy+wd*.03,wd*.5,.42,.3);sp(b,hx-wd*.2,Hh*(this.gy+.035),wd*.52,.2,.62);sp(b,cx-wd*.2,Hh*(this.gy+.07),wd*.3,.22,.25);
   for(const[x,y,k]of this.hl)sp(b,cx+wd*x,Hh*this.gy-wd*y,wd*.085*k,1,.8)}
  if(!calm.matches){if(Math.random()<.05)this.s.add({x:rn(.1,.9),y:rn(.74,.82),vx:rn(-.02,.02),vy:-.005,l:rn(3,5),r:.05,k:.03,a:.09,c:'#aab4c4'});this.s.draw(b,W,Hh,dt)}}};

/* ---------- Миравикс: живой образ, форма сменяется волной вместе с залом ---------- */
const SK={ice:['led','#7FE3FF'],fire:['ogon','#FF5A2E'],crystal:['kristall','#B98CFF']},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const skins={init(r){this.im=[el(r,'<img class="sf bg" alt="">'),el(r,'<img class="o ob" alt="" style="opacity:0">')];this.c=el(r,'<canvas class="sf" role="img" style="opacity:0;transition:opacity .6s"></canvas>');this.K=Sc4.obraz(this.c);this.u=1;this.T=0;this.mx=this.my=this.tx=this.ty=0;mou(this,this.c)},
 go(o){const id=/mira-(\w+)/.exec(o[2])[1];this.c.setAttribute('aria-label',o[0]);this.h=Z(o[3],.94)/100;this.nx=id;
  if(this.K.bad){const[b,f]=this.im;b.src=P+'zal-'+SK[id][0]+'.webp';b.classList.add('on');f.src=o[2];f.style.opacity=1;pos(f,50,97,this.h*100);return}
  Promise.all([this.K.load('h'+id,P+'zal-'+SK[id][0]+'.webp'),this.K.load('f'+id,o[2])]).then(()=>{if(this.nx!==id||this.b===id)return;this.a=this.b||id;this.b=id;this.u=this.a===id||calm.matches?1:0;this.c.style.opacity=1;fx(this.u?'rise':'turn')}).then(()=>{/* остальные формы готовим заранее, чтобы волна шла без паузы */if(!this.pl){this.pl=1;for(const[k,v]of Object.entries(SK))later(()=>{this.K.load('h'+k,P+'zal-'+v[0]+'.webp').catch(()=>0);this.K.load('f'+k,o[2].replace(/mira-\w+/,'mira-'+k)).catch(()=>0)},900)}}).catch(()=>0)},
 tick(dt){if(!this.b)return;if(!calm.matches)this.T+=Math.min(dt,.05);this.u=Math.min(1,this.u+Math.min(dt,.05)/1.35);const e=this.u;this.mx+=(this.tx-this.mx)*Math.min(1,dt*3);this.my+=(this.ty-this.my)*Math.min(1,dt*3);
  if(calm.matches&&this.dn===this.b+this.c.clientWidth+this.c.clientHeight)return;this.dn=this.b+this.c.clientWidth+this.c.clientHeight;this.K.draw({a:this.a,b:this.b,u:e<1?e*e*(3-2*e)*.999:1,t:this.T,mx:this.mx,my:this.my,y:.97-this.h,h:this.h,ca:rgb(SK[this.a][1]),cb:rgb(SK[this.b][1])})}};

/* ---------- товар магазина → сцена ---------- */
const num=s=>+String(s).replace(/\D/g,'')||0;
const CC=['#8FB2E8','#E6EDF8','#3F8CFF','#BFE6FF','#B9C2D6','#C99A4A','#C4D6F2','#A56BFF','#7C9DFF','#8A6BFF','#3FCF7A','#C86BA0','#FFD48A','#9FE0E8'];
const MAP={
 pp:{s:pp,o:i=>{const a=i.v?i.v*1e3:num(i.sub);return[i.full||i.n,'',H(i.img),30,a,/^(moto|plane|air|p125)$/.test(i.id)&&i.id,'',/^battle/.test(i.id)?+i.id.split('@')[1]:-1]}},
 sets:{s:sets,ac:i=>i.id==='emb'||i.id==='myth'?'#FF6B78':'#FFB43C',o:(i,c)=>[i.n,'',H(i.img),0,[1,3,5][c.v]||1,0,{ice:'#FFB43C',first:'#CFE2FF',mat:'#FFC98A',emb:'#FF4A63',myth:'#FF5A6E'}[i.id]||'#FFC46A']},
 miravix:{s:skins,ac:i=>SK[/mira-(\w+)/.exec(i.img)[1]][1],o:i=>[i.n,'',H(i.img),86]},
 bentley:{s:cars,ac:i=>CC[num(i.id)%CC.length],o:i=>[i.full||i.n,'',H(i.img),0,0,0,CC[num(i.id)%CC.length]]},
 metro:{s:metro,ac:'#6FE3A8',o:i=>{const f=fr(),z=Mz(f),k=Math.min(1,f/z*1.2/.86),L=({sw:.86,bt:.66}[i.id]||.58)*k;/* все лежат одинаково: горизонтально, клинок слева. Меч всегда крупнее ножей */return[i.n,'',P+'metro-'+i.id+'.webp',0,[{sw:0,bt:-2}[i.id]??6,L,!/^(sw|bt)$/.test(i.id),Object.assign(/* части: [конец, половина толщины, ширина скоса, круглая ли, рельеф] */
  {sw:[[.62,.0125,.030,0,.004],[.735,.020,.022,1,.010],[.855,.020,.020,1,.008],[1,.028,.036,1,.008]],bt:[[.46,.0070,.030,0,.0015],[1,.0070,.0075,1,.0010]]}[i.id]||[[.47,.0110,.045,0,.0010],[.82,.0150,.018,1,.0006],[1,.0120,.012,1,.0006]],/* камни, которые переливаются: на картинке [x, y, полуширина, полувысота], без высоты круг */{g:{sw:[[1484,392,40,28],[1626,390,64,42],[1786,392,62,50],[2048,390,32,27],[2412,384,25,20],[2548,380,62]],bt:'ice',kar:'gold'}[i.id],w:i.id==='sw'||i.id==='bt'?0:.05})]]}},
 prime:{s:prime,o:i=>[i.full||i.n,'',H(i.img),42,parseInt(/(\d+)m$/.exec(i.id)[1]),0,/plus/.test(i.id)?'#F2B457':'#62DCEB']},
 home:{s:home,ac:'#FFB45C',o:i=>[i.n,'','',0,num(i.id)>=1000],i:i=>Math.max(0,[20,40,50,100,200,500,1000].indexOf(num(i.id)))}};
let cur=null,key='',last=0;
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
return{has:id=>id in MAP,sync,map:MAP,again(){key='';render()}}})();
