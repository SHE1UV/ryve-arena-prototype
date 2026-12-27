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
function cv(r){const c=el(r,'<canvas class="sf"></canvas>'),g=c.getContext('2d');return{c,g,fit(){const q=Math.min(1.6,devicePixelRatio),w=Math.round(st.clientWidth*q),h=Math.round(st.clientHeight*q);if(c.width!==w||c.height!==h){c.width=w;c.height=h}else g.clearRect(0,0,w,h);return[w,h]}}}
function dots(){const P=[];return{P,add(o){P.push(Object.assign({t:0,g:0,l:1.5,r:2,vx:0,vy:0,c:'#fff',a:1},o))},draw(g,W,H,dt){for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.l){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.star)continue;g.globalAlpha=p.a*Math.min(1,p.t*6,(p.l-p.t)*2);g.fillStyle=p.c;g.beginPath();g.arc(p.x*W,p.y*H,p.r*W/1440,0,7);g.fill()}g.globalAlpha=1}}}
/* мягкие клубы: пыль, туман, дым из-под колёс */
const PUF={};const puf=c=>PUF[c]||(PUF[c]=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d'),d=g.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,c);d.addColorStop(.45,c+'66');d.addColorStop(1,c+'00');g.fillStyle=d;g.fillRect(0,0,128,128);return k})());
function smoke(){const P=[];return{P,add(o){P.push(Object.assign({t:0,l:2,r:.05,k:.05,vx:0,vy:0,a:.3,c:'#8a8f98'},o))},draw(g,W,H,dt){for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.l){P.splice(i,1);continue}p.vx*=1-dt*.9;p.vy*=1-dt*.5;p.x+=p.vx*dt;p.y+=p.vy*dt;const R=(p.r+p.k*p.t)*W,u=p.t/p.l;g.globalAlpha=p.a*Math.min(1,u*6)*(1-u);g.drawImage(puf(p.c),p.x*W-R,p.y*H-R,R*2,R*2)}g.globalAlpha=1}}}

const G=[[[1398, 1347], [1399, 1128], [1450, 1069], [1526, 1087], [1581, 1180], [1579, 1417], [1488, 1011]], [[1641, 1151], [1643, 959], [1699, 902], [1782, 910], [1841, 983], [1837, 1187], [1741, 848]], [[1708, 1003], [1711, 829], [1766, 773], [1844, 773], [1897, 832], [1894, 1008], [1806, 722]], [[1645, 880], [1647, 720], [1686, 667], [1739, 665], [1774, 715], [1772, 869], [1713, 620]], [[1471, 772], [1472, 626], [1500, 578], [1537, 578], [1562, 623], [1560, 762], [1519, 537]], [[1249, 679], [1249, 546], [1275, 503], [1309, 504], [1333, 546], [1332, 673], [1292, 466]], [[1048, 599], [1047, 477], [1075, 438], [1113, 440], [1138, 480], [1139, 597], [1094, 404]], [[914.7, 526.2], [914.7, 421.0], [940.2, 385.9], [975.3, 385.9], [1002.4, 425.4], [1002.4, 517.4], [957.7, 350]], [[874.4, 470], [874.4, 366], [899.0, 332], [936.7, 332], [967.4, 366], [967.4, 470], [917.8, 302]], [[938.4, 417], [938.4, 321], [956.0, 288], [984.0, 286], [1002.4, 316], [1002.4, 414], [970.0, 259]], [[1048.9, 370], [1048.9, 280], [1061.2, 248], [1081.4, 245], [1098.0, 272], [1098.0, 365], [1071.3, 220]], [[1170.0, 327], [1170.0, 242], [1181.4, 212], [1201.5, 207], [1219.1, 233], [1219.1, 320], [1191.4, 184]]];

/* ---------- ПП: битва популярности ---------- */
/* счёт битвы: пока игрок не ввёл свой, показываем пример */
const own=()=>typeof S!=='undefined'&&S.bs||null;
const pp={init(r){el(r,'<img class="sf" src="'+P+'pp.webp" alt="">');this.fl=el(r,'<i class="sf" style="background:radial-gradient(16% 42% at 50% 46%,#fff8,#FFB05A33 45%,#0000);mix-blend-mode:screen"></i>');this.s1=el(r,'<i class="shd"></i>');this.s2=el(r,'<i class="shd"></i>');this.a=el(r,'<img class="o ob" alt="Твой герой">');this.b=el(r,'<img class="o ob riv" src="'+H('shop/pp-10k.webp')+'" alt="Соперник" style="">');this.v=cv(r);this.d=dots();
  this.vs=el(r,'<div class="svv"><div class="svr2"><div style="color:#FFC27A"><small>Ты</small><b class="num"></b></div><div style="color:#8AD4FF"><small>Соперник, пример</small><b class="num"></b></div></div><div class="svl"><i></i></div><p></p><button class="svsb" data-a="bscore">'+ic('pen')+'<span></span></button></div>');this.sb=this.vs.querySelector('.svsb')},
 go(o){const add=o[4],big=add>=5e5,F=fr(),hm=(F*50-3.5)/.62*(F<.9?.92:1),h=Math.min(o[3],hm),hb=Math.min(33,hm),dx=Math.min(23,F*50-Math.max(h,hb)*.32-1.5),ow=own(),[A,B]=ow||[80000,120000];this.sb.lastChild.textContent=ow?'Изменить счёт':'Указать свой счёт';this.vs.querySelectorAll('small')[1].textContent=ow?'Соперник':'Соперник, пример';this.a.src=o[2];/* широкие подарки (дирижабль) уменьшаем и сдвигаем по их настоящей ширине */const la=()=>{const k=Math.max(1,(this.a.naturalWidth/this.a.naturalHeight||1)*.88),ha=Math.min(h,hm/k),da=Math.min(dx,F*50-ha*k*.32-1.5);pos(this.a,50-da,82,ha);pos(this.s1,50-da,81.5,ha*k*.75)};la();this.a.onload=la;pos(this.b,50+dx,82,hb);pos(this.s2,50+dx,81.5,hb*.73);
  this.b.getAnimations().forEach(x=>x.cancel());this.b.style.filter='hue-rotate(172deg) saturate(1.1) brightness(.95)';this.b.style.scale='-1 1';this.b.style.opacity=1;this.s2.style.opacity=1;
  const [e1,e2]=this.vs.querySelectorAll('b'),bar=this.vs.querySelector('i'),p=this.vs.querySelector('p');e2.textContent=nf(B);const set=k=>{const v=A+add*k;e1.textContent=nf(v);this.vs.classList.toggle('lg',nf(A+add).length+nf(B).length>18);bar.style.width=v/(v+B||1)*100+'%';p.textContent=v===B?'Счёт равный':v>B?'Ты впереди на '+nf(v-B):v>A?'До соперника осталось '+nf(B-v):'Отстаёшь на '+nf(B-A)};set(0);
  an(this.a,[{translate:'-30% 0',opacity:0},{translate:'0 0',opacity:1}],{duration:450,easing:'ease-out'});
  const n=Math.round(6+Math.log10(add/1e4)*22),D=700+n*22;this.d.P.length=0;
  later(()=>{fx('jump');if(!calm.matches)for(let i=0,q=Math.min(n,22);i<q;i++)fx('star',.4+i*D/q/1000,i);const t0=performance.now();an(this.a,[{translate:'0 0'},{translate:'6% -3%',rotate:'5deg'},{translate:'0 0'}],{duration:320,iterations:Math.max(1,Math.round(D/320))});
   if(!calm.matches)for(let i=0;i<n;i++){const y=rn(.5,.7),l=rn(.42,.6),vx=dx/50;this.d.add({t:-i*D/n/1000,star:1,x:(50-dx)/100+.04,y,vx:vx/l*.86,vy:-.42,g:.84/l*1,l,r:big?rn(8,15):rn(6,10),c:['#FFD75A','#FFB13D','#FFF0B0'][i%3]})}
   const f=()=>{const k=calm.matches?1:cl((performance.now()-t0-350)/D);set(ez(k));if(k<1)num.r=requestAnimationFrame(f);};f();
   if(!calm.matches)this.b.animate([{translate:'0 0'},{translate:'5% 0'},{translate:'-2% 0'},{translate:'0 0'}],{duration:190,delay:380,iterations:Math.round(D/190)});
   if(big&&A+add>B)later(()=>{fx('ko');shake();this.f=1.2;for(let i=0;i<90;i++)this.d.add({x:rn(.1,.5),y:rn(.3,.6),vx:rn(-.08,.08),vy:rn(-.35,-.1),g:.4,l:rn(1.6,2.8),r:rn(2,5),c:['#FFD75A','#FF8A2A','#fff'][i%3]});const q=an(this.b,[{translate:'0 0',rotate:'0deg',opacity:1},{translate:'150% -190%',rotate:'620deg',opacity:0}],{duration:900,easing:'cubic-bezier(.3,.6,.6,1)',fill:'forwards'});if(!q)this.b.style.opacity=0;this.s2.style.opacity=0},D+300)},650)},
 tick(dt){const[W,H]=this.v.fit(),g=this.v.g;if(!calm.matches){this.f=(this.f||0)*.88;if(Math.random()<.035)this.f=rn(.5,1);this.fl.style.opacity=.12+this.f*.8;const n=this.f>.45?3:Math.random()<.3?1:0;for(let i=0;i<n;i++){const l=Math.random()<.5;this.d.add({x:.5+rn(-.01,.01),y:rn(.3,.6),vx:(l?-1:1)*rn(.04,.2),vy:rn(-.25,.02),g:.45,l:rn(.5,1.2),r:rn(1,2.6),c:l?'#FFC06A':'#9ADFFF'})}}for(const p of this.d.P)if(p.star&&p.t>0){const r=p.r*W/1440;g.save();g.translate(p.x*W,p.y*H);g.strokeStyle=p.c;g.globalAlpha=.35;g.lineWidth=r*.8;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(-p.vx*W*.05,-p.vy*H*.05);g.stroke();g.globalAlpha=1;g.rotate(p.t*9);g.fillStyle=p.c;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.45:r;g[i?'lineTo':'moveTo'](Math.sin(a)*q,-Math.cos(a)*q)}g.closePath();g.fill();g.restore()}this.d.draw(g,W,H,dt)}};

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
 lk(){const m=this.m;return[0,1].map(k=>{const T=m==='un'||m==='out'?Sc3.lockAt('o',this.T-k*.07):m==='on'||m==='in'?Sc3.lockAt('o',9):m==='re'?Sc3.lockAt('c',this.t-k*.07):[0,0,0,0];
  /* смена на полпути: переход из того положения, где замок был */if(this.L&&this.lt<.36){const e=sm(this.lt/.36);return T.map((v,q)=>this.L[k][q]+(v-this.L[k][q])*e)}return T})},
 /* остальные предметы раздела готовятся заранее, по одному */
 nxt(){if(this.pl||!this.all)return;this.pl=1;let q=Promise.resolve();for(const o of this.all())q=q.then(()=>new Promise(r=>later(r,500))).then(()=>this.K.load(o[2],...o[4])).catch(()=>0)},
 /* ход крышки: одна гладкая кривая без остановок и отскоков, скорость в начале и в конце нулевая */
 tick(dt){const K=this.K,c=this.v;if(!K.ok)return;let d=c.width!==this.cw||this.dr;this.cw=c.width;if(!calm.matches)this.f+=dt;
  /* слабое устройство: если кадры идут медленно, следующее открытие рисуем чуть мельче, посреди движения чёткость не меняем */if(this.m==='out'&&dt>.045&&dt<.12)this.sl=(this.sl||0)+1;
  /* редкая заминка не должна превращаться в скачок */const D=Math.min(dt,1/30);if(this.L)this.lt+=D;
  /* дым и вода оживают плавно, а не со скачка */if(this.hot)this.w=Math.min(1,this.w+D/2.5);K.w=sm(this.w);
  if(this.m==='wait'&&this.rd){this.t+=dt;this.st=dt<.034?this.st+1:0;if(this.t>(this.sn?.05:.50)&&(this.st>=7||this.t>1.6)){this.rd=0;this.m='un';this.T=0;fx('unlock')}}
  if(this.m==='wait'&&this.L&&this.lt<.40)d=1;
  if(this.m==='in'){this.t+=D/1.25;const u=cl(this.t);this.p=this.v0*(1-u*u*u*(10-15*u+6*u*u));d=1;if(u>=1){this.p=0;fx('latch');this.m='re';this.t=0}}
  else if(this.m==='re'){this.t+=D;d=1;if(this.t>=1.02){this.L=this.lk();this.lt=0;this.t=0;this.m='wait';this.ld()}}
  else if(this.m==='un'){this.T+=D;d=1;if(this.T>=.86){this.m='out';this.t=0;this.hit=0;fx('lid')}}
  else if(this.m==='out'){this.t+=D;this.T+=D;d=1;const T=this.t,u=cl(T/2)**.92;this.p=u*u*u*(10-15*u+6*u*u);if(T>1.68&&!this.hit){this.hit=1;fx('stop')}if(T>=2.02){this.p=1;this.m='on';this.sn=1;this.o0=0;this.L=null;this.nxt()}}
  {this.o0=Math.min(1,(this.o0||0)+D/1.2);const k=(1-Math.exp(-D*3.4))*(this.m==='on'?sm(this.o0):1),X=(this.m==='on'?this.ty*.075:0)-this.ax,Y=(this.m==='on'?this.tx*.055:0)-this.ay;if(Math.abs(X)+Math.abs(Y)>.0006){this.ax+=X*k;this.ay+=Y*k;d=1}}
  /* кейс стоит: рисуется только дым, 30 раз в секунду */this.fd=(this.fd||0)+dt;
  if(d||!this.dn){K.draw(this.p,this.ax,this.ay,this.lk(),this.f);this.dn=1;this.dr=0;this.fd=0}else if(!calm.matches&&this.fd>.030){this.fd=0;K.fog(this.f)}}};

/* ---------- Подписки: дорога на 12 месяцев ---------- */
const prime={init(r){r.classList.add('pr');this.bg=['prime','prime-plus'].map(n=>el(r,'<img class="sf bg" src="'+P+''+n+'.webp" alt="">'));this.v=cv(r);this.gw=el(r,'<i class="svpg"></i>');this.c=el(r,'<canvas class="o svp3" role="img"></canvas>');this.K=Sc3.karta(this.c);this.n=el(r,'<span class="note" style="left:auto;font-size:15px;font-weight:650;color:#fff"></span>');this.k=0;this.T=0;this.a=1;this.mx=this.my=this.tx=this.ty=0;
   addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!this.c.isConnected)return;const b=this.c.getBoundingClientRect();if(!b.width)return;this.tx=cl((e.clientX-b.left-b.width/2)/innerWidth*2,-1,1);this.ty=cl((e.clientY-b.top-b.height/2)/innerHeight*2,-1,1)},{passive:true})},
 /* карта делает оборот: ребром к зрителю рисунок меняется на новый */
 go(o){const plus=/plus/.test(o[2]);this.bg.forEach((b,i)=>b.classList.toggle('on',i===+plus));this.ac=o[6]||'#62DCEB';this.gw.style.setProperty('--sc',this.ac);this.m=o[4];this.k=calm.matches?this.m:0;this.w=.75;this.c.setAttribute('aria-label',o[0]);this.n.textContent=['1 месяц','3 месяца','6 месяцев','12 месяцев'][[1,3,6,12].indexOf(this.m)];
  const F=fr(),q=innerWidth<=700?[50-F*50+F*40,68,56]:F<.9?[50-F*50+F*25,62,52]:[X(23.5,.62),mob()?44:50,Z(70,.62)];for(const e of[this.c,this.gw])pos(e,...q);
  const f=P+'karta-'+(plus?'plus-':'')+o[4]+'.webp';this.nx=f;this.K.load(f).then(()=>{if(this.nx!==f)return;this.A=this.a<.5?this.A:this.B||f;this.ga=this.a<.5?this.ga:this.B?this.gb:plus;this.first=!this.B;this.B=f;this.gb=plus;this.a=calm.matches?1:0;if(!calm.matches)fx(this.first?'rise':'turn')}).catch(()=>0)},
 card(dt){if(!this.B)return;this.T+=dt;this.a=Math.min(1,this.a+dt/1.15);const u=this.a,e=1-Math.pow(1-u,3.4),cm=calm.matches;this.mx+=(this.tx-this.mx)*Math.min(1,dt*5);this.my+=(this.ty-this.my)*Math.min(1,dt*5);
  const sw=cm?-.38:-.38+.16*Math.sin(this.T*.8)+this.mx*.28,ry=e*Math.PI*2,h=Math.sin(Math.PI*Math.min(1,u*1.15))*(u<.87?1:0);
  const w=cm?-1:u<1?-1:((this.T-(this.te||0))%6.5)*.95-.4;if(u<1)this.te=this.T;
  this.K.draw({a:this.first?this.B:this.A,b:this.B,ga:this.ga,gb:this.gb,ry:ry>=Math.PI*2?Math.PI*2+sw:ry+sw*e,rx:.10+this.my*.14+(cm?0:.03*Math.sin(this.T*.63)),rz:(cm?0:.02*Math.sin(this.T*.5))-.10*h,y:(cm?0:.016*Math.sin(this.T*1.1))+.03*h,s:(this.first?.5+.5*e:1-.10*h)*.80,w,l:this.first?cl(u*3):1})},
 tick(dt){this.card(dt);const[W,H]=this.v.fit(),g=this.v.g,s=W/2444;if((this.w-=dt)<0){const k0=Math.floor(this.k);this.k=Math.min(this.m,this.k+dt*(this.m>6?7:4.5));const k1=Math.floor(this.k);if(k1>k0)k1>11?fx('crown'):fx('gate',0,k1-1)}g.lineCap=g.lineJoin='round';
  for(let i=11;i>=0;i--){const on=cl(this.k-i),p=G[i],sz=(p[0][1]-p[1][1])*s;if(!on){g.globalAlpha=.4;g.strokeStyle='#8a97a3';g.lineWidth=sz*.012}else{g.globalAlpha=on}
   const path=()=>{g.beginPath();for(let q=0;q<6;q++)g[q?'lineTo':'moveTo'](p[q][0]*s,p[q][1]*s)};path();
   if(on){const pop=1+Math.max(0,1-Math.abs(this.k-i-1)*1.2)*.8;g.shadowColor=this.ac;g.shadowBlur=sz*.2*pop;g.strokeStyle=this.ac;g.lineWidth=sz*.055*pop;g.stroke();g.shadowBlur=sz*.07;g.strokeStyle='#fff';g.lineWidth=sz*.022;g.stroke();g.shadowBlur=0;
    if(i<6){g.fillStyle='#fff';g.font=`700 ${sz*.15}px Onest,system-ui,sans-serif`;g.textAlign='center';g.fillText(i+1,p[6][0]*s,p[6][1]*s+sz*.02)}}else g.stroke();g.globalAlpha=1}
  if(this.k>11){const a=(this.k-11)*(.75+.25*Math.sin(performance.now()/260)),d=g.createRadialGradient(W*.532,H*.12,0,W*.532,H*.12,W*.17);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;d.addColorStop(0,this.ac);d.addColorStop(.25,this.ac+'66');d.addColorStop(1,this.ac+'00');g.fillStyle=d;g.fillRect(0,0,W,H*.5);g.restore()}const l=Math.max(0,Math.min(11,Math.ceil(this.k)-1)),q=G[l][6];this.n.style.left=q[0]/24.44+'%';this.n.style.top=`calc(${q[1]/13.75}% - ${l<6?44:36}px)`;this.n.style.opacity=this.k>=this.m-.05?1:0}};

/* ---------- Дом: растёт от числа голосов ---------- */
const home={init(r){this.r=r;this.bg=[0,1,2,3].map(i=>el(r,'<img class="sf bg" alt="">'));this.pic();this.v=cv(r);this.d=dots();this.t=el(r,'<img class="o" src="'+H('shop/house.webp')+'" alt="" style="opacity:0">');this.fl=el(r,'<i class="sf" style="background:radial-gradient(34% 40% at 50% 55%,#FFD39A,#0000);mix-blend-mode:screen;opacity:0"></i>');this.s=0},
 /* на телефоне свои вертикальные картинки; маленький домик ближе, особняк целиком: камера отъезжает */
 pic(){const F=fr(),m=F<.9?'m-':'';this.r.classList.toggle('up',!!m);this.r.style.setProperty('--hw',F*st.clientWidth+'px');if(this.m===m)return;this.m=m;this.bg.forEach((b,i)=>b.src=P+'home-'+m+i+'.webp')},
 set(i){this.s=i;this.r.style.setProperty('--z',[1.75,1.6,1.22,1.06][i]);this.bg.forEach((b,j)=>b.classList.toggle('on',j===i));if(i)fx('build',0,i);if(i)an(this.fl,[{opacity:0},{opacity:.55,offset:.2},{opacity:0}],{duration:700})},
 go(o,i){this.pic();this.d.P.length=0;this.fw=0;pos(this.t,50,30,Z(22,.8));this.set(0);fx('token',.1);an(this.t,[{opacity:0,translate:'0 -80%',rotate:'-20deg'},{opacity:1,translate:'0 0',rotate:'0deg',offset:.45},{opacity:1,translate:'0 0',scale:1,offset:.65},{opacity:0,translate:'0 120%',scale:.15}],{duration:1300,easing:'ease-in-out'});if(calm.matches){this.set(i);return}for(let k=1;k<=i;k++)later(()=>this.set(k),1150+(k-1)*620);later(()=>this.fw=o[4]?1:0,1150+i*620)},
 tick(dt){const[W,H]=this.v.fit(),g=this.v.g;if(calm.matches)return;if(this.fw>0&&(this.fw-=dt*1.6)<=0){this.fw=rn(.7,1.5);fx('salute');const x=(50+rn(-26,26)*Math.min(1,fr()*1.3))/100,y=rn(.12,.3),c=['#FFC45C','#FF7AA8','#7FD6FF','#C79BFF'][Math.random()*4|0];for(let i=0;i<70;i++){const a=rn(0,6.3),v=rn(.05,.13);this.d.add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*1.7,g:.09,l:rn(.9,1.7),r:rn(1.2,2.3),c:i%5?c:'#fff'})}}
  if(this.s>0&&this.d.P.length<26&&Math.random()<.08)this.d.add({x:rn(.15,.85),y:rn(.6,.85),vx:rn(-.02,.02),vy:rn(-.03,.01),l:rn(2,5),r:rn(1.2,2.2),c:'#FFE09A',a:.8});this.d.draw(g,W,H,dt)}};
/* ---------- Наборы: сброс с неба ---------- */
const sets={init(r){this.bg=['sbros-pole','sbros-zakryt','sbros-otkryt'].map(n=>el(r,'<img class="sf bg" src="'+P+n+'.webp" alt="">'));this.fall=el(r,'<img class="o svf" src="'+P+'sbros-parashyut.webp" alt="" style="opacity:0">');
  this.gl=el(r,'<i class="sf" style="background:radial-gradient(26% 38% at 50% 62%,var(--sc),#0000);mix-blend-mode:screen;opacity:0"></i>');this.sh=el(r,'<i class="shd" style="opacity:0"></i>');this.w=el(r,'<div class="svn"></div>');this.v=cv(r);this.d=dots();this.s=smoke()},
 set(i){this.i=i;this.bg.forEach((b,j)=>b.classList.toggle('on',j<=i))},
 go(o){const n=o[4]||1,kx=Math.min(innerWidth<=700?.52:1,(fr()*50-8)/25),L=n>4?[[-25,-4,.62],[25,-4,.62],[-13,0,.8],[13,0,.8],[0,4,1]]:n>1?[[-17,-1,.78],[17,-1,.78],[0,4,1]]:[[0,2,1]];
  this.w.innerHTML=L.map(([x,y,k])=>`<img class="o ob" src="${o[2]}" alt="${k===1?o[0]:''}" style="--x:${50+x*kx}%;--y:${83+y*.7}%;--s:${Z(o[3]*k,.8)}%">`).join('');const im=[...this.w.children];
  this.gl.style.setProperty('--sc',o[6]);pos(this.sh,50,85.5,Z(30));this.sh.style.opacity=0;im.forEach(e=>e.style.opacity=0);off(this.gl);this.gl.style.opacity=0;this.glow=0;this.gc=o[6];
  this.bg.forEach(b=>b.style.transitionDuration='.25s');this.set(0);off(this.fall);
  const out=()=>{fx('open');this.set(2);this.glow=1;this.sh.style.opacity=1;this.gl.style.opacity=.55;an(this.gl,[{opacity:0},{opacity:1,offset:.25},{opacity:.55}],{duration:900});
   im.forEach((e,j)=>{e.style.opacity=1;an(e,[{opacity:0,translate:'0 18%',scale:.7,filter:'brightness(3)'},{opacity:1,translate:'0 -9%',scale:1.06,filter:'brightness(1.5)',offset:.5},{opacity:1,translate:'0 0',scale:1,filter:'none'}],{duration:760,delay:(im.length-1-j)*90,easing:'ease-out',fill:'backwards'})});
   for(let i=0;i<60;i++)this.d.add({x:.5+rn(-.13,.13),y:rn(.55,.72),vx:rn(-.12,.12),vy:rn(-.42,-.1),g:.42,l:rn(.9,2),r:rn(1.3,3.2),c:i%3?'#FFD27A':'#fff'})};
  if(calm.matches)return out();
  fx('fall',0,(this.seen?1050:1500)/1000);
  /* падает под куполом, качается, у земли тормозит */
  const T=this.seen?1050:1500;this.seen=1;an(this.fall,[{opacity:0,translate:'-7% -62%',rotate:'7deg',scale:.72},{opacity:1,translate:'3% -36%',rotate:'-5deg',scale:.82,offset:.35},{opacity:1,translate:'-1% -13%',rotate:'3deg',scale:.93,offset:.7},{opacity:1,translate:'0 0',rotate:'0deg',scale:1}],{duration:T,easing:'cubic-bezier(.35,.1,.6,.95)'});
  later(()=>{fx('land');this.set(1);shake(9);for(let i=0;i<26;i++){const q=i%2?1:-1;this.s.add({x:.5+q*rn(.02,.17),y:rn(.77,.83),vx:q*rn(.05,.24),vy:rn(-.07,0),l:rn(1.1,2.2),r:rn(.02,.05),k:.05,a:rn(.25,.5),c:'#9a8578'})}},T-40);
  later(()=>{an(this.gl,[{opacity:0},{opacity:1,offset:.4},{opacity:.5}],{duration:300});shake(5);out()},T+620)},
 tick(dt){const[W,Hh]=this.v.fit(),g=this.v.g;if(calm.matches)return;
  if(Math.random()<.4)this.s.add({x:Math.random()<.5?rn(.1,.2):rn(.8,.9),y:rn(.66,.74),vx:rn(-.012,.03),vy:rn(-.13,-.06),l:rn(3,5),r:.02,k:.028,a:.2,c:'#ff3b30'});
  if(this.glow&&Math.random()<.35)this.d.add({x:.5+rn(-.14,.14),y:rn(.6,.78),vx:rn(-.01,.01),vy:rn(-.09,-.03),l:rn(1.4,2.8),r:rn(1,2.2),c:'#FFD98A',a:.9});
  if(Math.random()<.2)this.d.add({x:rn(.08,.92),y:rn(.5,.85),vx:rn(-.02,.02),vy:rn(-.09,-.03),l:rn(2,4),r:rn(.8,1.6),c:'#ff6a4a',a:.7});this.s.draw(g,W,Hh,dt);this.d.draw(g,W,Hh,dt)}};

/* ---------- Bentley: ангар, темнота и свет ---------- */
/* диски в картинке 760px: переднее x,y,rx,ry, заднее x,y,rx,ry (по ним строится отражение) */
const WH={"01":[356,228,43.5,58,682,211,31,49,347,226],"02":[381,228,42,58,683,211,31,49,373,228],"10":[366,228,42,58,685,211,32,49,359,228],"13":[381,228,42,58,683,211,31,49,373,228],"03":[314.5,181.5,40.5,54,678,168,28.5,43.5,312,181],"06":[326.5,181.5,39.5,54,678.5,168,28.5,43.5,324,181],"09":[313,181.5,42,54,678,168,28.5,43.5,313,181],"12":[326.5,181.5,39.5,54,678.5,168,28.5,43.5,324,181],"04":[355.5,182.5,42.5,57,687,171,30,46,351,182],"05":[347.5,182.5,41.5,57,684.5,171,29.5,45.5,343,183],"08":[328.5,184.5,40,55,677.5,171,30,46,329,186],"11":[330,184.5,42,55.5,674.5,170.5,30,46,328,186],"07":[368,183,42,56.5,687,169,29,45,362,183],"14":[368,183,42,56.5,687,169,28.5,45,363,183]};
const cars={WH,init(r){this.bg=['avto-svet'].map(n=>el(r,'<img class="sf bg" src="'+P+n+'.webp" alt="">'));this.tn=el(r,'<i class="sf svt"></i>');this.v0=cv(r);this.w=el(r,'<div class="svc"><div class="svz"><canvas class="svm"></canvas><img class="svk" alt=""><i class="svs"></i></div></div>');this.v=cv(r);this.s=smoke();this.d=dots();this.L=0;this.x=0},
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
  later(()=>{const z=this.w.querySelector('.svs');off(z);an(z,[{backgroundPosition:'130% 0'},{backgroundPosition:'-60% 0'}],{duration:1500,easing:'cubic-bezier(.3,.1,.4,1)'})},760)},
 go(o){const w=this.w,k=w.querySelector('.svk');{const f=this.pre=new Image();f.src=o[2];f.decode&&f.decode().catch(()=>0)}/* новая машина загружается заранее, пока горит прежняя */this.wd=Math.min(58,fr()*94);w.style.width=this.wd+'%';this.x=0;
  const place=()=>{k.src=o[2];k.alt=o[0];this.tn.style.background=o[6];this.c=o[6];const z=w.querySelector('.svs'),u=`url("${new URL(o[2],document.baseURI)}")`;z.style.webkitMaskImage=z.style.maskImage=u;this.q=WH[/(\d\d)_/.exec(o[2])[1]];this.hl=/suv/.test(o[2])?[[-.21,.24,1],[-.435,.235,.6]]:[[-.2,.2,1],[-.42,.19,.6]]};this.gy=innerWidth<=700?.8:.86;w.style.height=this.gy*100+'%';
  if(calm.matches){place();this.L=1;this.lamps(true);this.m='on';return}
  const lit=()=>{off(w.querySelector('.svz'));/* прежняя машина уже погасла и убрана */place();const d=k.decode?k.decode().catch(()=>0):Promise.resolve();d.then(()=>{if(k.src!==new URL(o[2],document.baseURI).href)return;w.style.opacity=1;later(()=>{this.lamps(true);this.m='on';this.t=0},160)})};
  this.L=0;if(this.m==='on'){this.m='off';this.lamps(false);later(lit,460)}else{if(this.m!=='off'){w.style.opacity=0;w.querySelector('.svz').style.filter=this.bg[0].style.filter='brightness(0)'}this.m='off';later(lit,380)}},
 tick(dt){const w=this.w;if(this.m==='on'){this.t+=dt;/* фары включаются после ламп */this.L=this.t<1.15?0:this.t<1.22?.8:this.t<1.32?.15:Math.min(1,.15+(this.t-1.32)*5)}else this.L=Math.max(0,this.L-dt*8);
  this.bake();
  const[W,Hh]=this.v.fit();this.v0.fit();const g=this.v.g,b=this.v0.g,wd=this.wd/100*W,cx=(.5+this.x)*W,q=this.L*(calm.matches?1:.94+.06*Math.sin(performance.now()/90));
  /* свет фар: мягкие пятна в воздухе и на мокром полу, блики на стёклах фар */
  if(q){const hx=cx-wd*.3,hy=Hh*this.gy-wd*.205,sp=(G,x,y,r,ky,a,c='220,234,255')=>{G.save();G.globalCompositeOperation='lighter';G.translate(x,y);G.scale(1,ky);const d=G.createRadialGradient(0,0,0,0,0,r);d.addColorStop(0,`rgba(${c},${a*q})`);d.addColorStop(.35,`rgba(${c},${a*q*.35})`);d.addColorStop(1,`rgba(${c},0)`);G.fillStyle=d;G.fillRect(-r,-r,r*2,r*2);G.restore()};
   sp(b,hx-wd*.26,hy+wd*.03,wd*.5,.42,.3);sp(b,hx-wd*.2,Hh*(this.gy+.035),wd*.52,.2,.62);sp(b,cx-wd*.2,Hh*(this.gy+.07),wd*.3,.22,.25);
   for(const[x,y,k]of this.hl)sp(g,cx+wd*x,Hh*this.gy-wd*y,wd*.085*k*(1+Math.max(0,this.x)*1.6),1,.8)}
  if(!calm.matches){if(Math.random()<.05)this.s.add({x:rn(.1,.9),y:rn(.74,.82),vx:rn(-.02,.02),vy:-.005,l:rn(3,5),r:.05,k:.03,a:.09,c:'#aab4c4'});this.s.draw(g,W,Hh,dt)}}};

/* ---------- Миравикс: выход бойца ---------- */
const SK={ice:['led','#7FE3FF','#DFF8FF',.03],fire:['ogon','#FF5A2E','#FFC06A',-.08],crystal:['kristall','#B98CFF','#F3D9FF',-.02]};
const skins={init(r){const N=Object.values(SK);this.bg=N.map(k=>el(r,'<img class="sf bg" src="'+P+'zal-'+k[0]+'.webp" alt="">'));this.ha=el(r,'<i class="sf svh"></i>');this.v0=cv(r);this.f=el(r,'<img class="o ob svg" alt="">');this.fl=el(r,'<i class="sf svh"></i>');this.v=cv(r);this.d=dots();this.s=smoke();this.b=smoke()},
 go(o){const id=/mira-(\w+)/.exec(o[2])[1],k=this.k=SK[id],i=Object.keys(SK).indexOf(id),f=this.f;this.bg.forEach((b,j)=>b.classList.toggle('on',j===i));for(const e of[this.ha,this.fl])e.style.setProperty('--sc',k[1]);
  const show=()=>{f.src=o[2];f.alt=o[0];pos(f,50,97,Z(o[3],.92));off(f);f.style.opacity=1;this.fl.style.opacity=0;this.ha.style.opacity=.75;
   an(this.ha,[{opacity:0},{opacity:1,offset:.55},{opacity:.75}],{duration:1700});
   fx('rise',.05);
   /* сначала чёрный силуэт в тумане, потом вспышка открывает образ */
   an(f,[{opacity:0,filter:'brightness(0)',scale:.86,translate:'0 3%'},{opacity:1,filter:'brightness(0)',scale:.94,translate:'0 1.5%',offset:.38},{filter:'brightness(.06)',scale:.97,translate:'0 .5%',offset:.55},{filter:'brightness(2.4)',scale:1.015,translate:'0 0',offset:.66},{opacity:1,filter:'brightness(1)',scale:1,translate:'0 0'}],{duration:1900,easing:'ease-out'});
   later(()=>{fx('flash');an(this.fl,[{opacity:0},{opacity:.9,offset:.2},{opacity:0}],{duration:700});if(!calm.matches)for(let j=0;j<80;j++){const a=rn(0,6.3),v=rn(.06,.34);this.d.add({x:.5+Math.cos(a)*.04,y:.5+Math.sin(a)*.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v*1.5,g:-k[3]*2,l:rn(.8,1.9),r:rn(1.2,3.4),c:j%3?k[2]:'#fff'})}},1130)};
  if(f.src&&!calm.matches&&this.on){off(f);f.style.opacity=0;an(f,[{opacity:1,filter:'brightness(1)',scale:1},{opacity:0,filter:'brightness(3)',scale:1.05}],{duration:300,easing:'ease-in'});later(show,300)}else{f.style.opacity=0;later(show,200)}this.on=1},
 tick(dt){const[W,Hh]=this.v.fit(),k=this.k;this.v0.fit();if(calm.matches||!k)return;
  if(Math.random()<.35)this.b.add({x:.5+rn(-.1,.1),y:rn(.55,.8),vx:rn(-.06,.06),vy:rn(-.02,.01),l:rn(3,5),r:.05,k:.035,a:.2,c:k[1]});
  if(Math.random()<.3)this.s.add({x:rn(.1,.9),y:rn(.93,1),vx:rn(-.05,.05),vy:rn(-.015,0),l:rn(3,6),r:.07,k:.03,a:.24,c:k[1]});
  if(Math.random()<.45)this.d.add({x:rn(.1,.9),y:k[3]>0?rn(-.02,.6):rn(.4,1),vx:rn(-.025,.025),vy:k[3]*rn(.8,2),l:rn(2.5,5),r:rn(.8,2.4),c:Math.random()<.4?'#fff':k[2],a:.85});
  this.b.draw(this.v0.g,W,Hh,dt);this.s.draw(this.v.g,W,Hh,dt);this.d.draw(this.v.g,W,Hh,dt)}};

/* ---------- товар магазина → сцена ---------- */
const num=s=>+String(s).replace(/\D/g,'')||0;
const CC=['#8FB2E8','#E6EDF8','#3F8CFF','#BFE6FF','#B9C2D6','#C99A4A','#C4D6F2','#A56BFF','#7C9DFF','#8A6BFF','#3FCF7A','#C86BA0','#FFD48A','#9FE0E8'];
const MAP={
 pp:{s:pp,o:i=>{const a=i.v?i.v*1e3:num(i.sub);return[i.n,'',H(i.img),33+Math.min(11,Math.log10(a/1e4)*5.5),a]}},
 sets:{s:sets,ac:i=>i.id==='emb'||i.id==='myth'?'#FF6B78':'#FFB43C',o:(i,c)=>[i.n,'',H(i.img),{ice:36,emb:27}[i.id]||29,[1,3,5][c.v]||1,0,{ice:'#FFB43C',first:'#CFE2FF',mat:'#FFC98A',emb:'#FF4A63',myth:'#FF5A6E'}[i.id]||'#FFC46A']},
 miravix:{s:skins,ac:i=>SK[/mira-(\w+)/.exec(i.img)[1]][1],o:i=>[i.n,'',H(i.img),86]},
 bentley:{s:cars,ac:i=>CC[num(i.id)%CC.length],o:i=>[i.full||i.n,'',H(i.img),0,0,0,CC[num(i.id)%CC.length]]},
 metro:{s:metro,ac:'#6FE3A8',o:i=>{const f=fr(),z=Mz(f),k=Math.min(1,f/z*1.2/.86),L=({sw:.86,bt:.66}[i.id]||.58)*k;/* все лежат одинаково: горизонтально, клинок слева. Меч всегда крупнее ножей */return[i.n,'',P+'metro-'+i.id+'.webp',0,[{sw:0,bt:-2}[i.id]??6,L,!/^(sw|bt)$/.test(i.id),Object.assign(/* части: [конец, половина толщины, ширина скоса, круглая ли, рельеф] */
  {sw:[[.62,.0125,.030,0,.004],[.735,.020,.022,1,.010],[.855,.020,.020,1,.008],[1,.028,.036,1,.008]],bt:[[.46,.0070,.030,0,.0015],[1,.0070,.0075,1,.0010]]}[i.id]||[[.47,.0110,.045,0,.0010],[.82,.0150,.018,1,.0006],[1,.0120,.012,1,.0006]],/* камни, которые переливаются: на картинке [x, y, полуширина, полувысота], без высоты круг */{g:{sw:[[1484,392,40,28],[1626,390,64,42],[1786,392,62,50],[2048,390,32,27],[2412,384,25,20],[2548,380,62]],bt:'ice',kar:'gold'}[i.id],w:i.id==='sw'||i.id==='bt'?0:.05})]]}},
 prime:{s:prime,o:i=>[i.full||i.n,'',H(i.img),42,parseInt(/(\d+)m$/.exec(i.id)[1]),0,/plus/.test(i.id)?'#F2B457':'#62DCEB']},
 home:{s:home,ac:'#FFB45C',o:i=>[i.n,'','',0,num(i.id)>=1000],i:i=>{const v=num(i.id);return v>=500?3:v>=100?2:v>=40?1:0}}};
let cur=null,key='',last=0;
/* пока идёт заставка сайта, сцены стоят: иначе начало движения прошло бы под ней */
const shown=()=>{const h=document.documentElement;return h.classList.contains('intro-on')?new Promise(r=>addEventListener('ryve-shown',()=>setTimeout(r,500),{once:true})):0};
const ready=r=>Promise.race([Promise.all([...r.querySelectorAll('img.bg,img.f')].map(i=>i.decode?i.decode().catch(()=>0):0)),new Promise(k=>setTimeout(k,4000))]);
function frame(n){raf=0;if(!cur||!st.isConnected)return;const dt=Math.min(.12,(n-last)/1000||0);last=n;if(cur.up)cur.s.tick(dt);raf=requestAnimationFrame(frame)}
const stop=()=>{if(typeof Amb!=='undefined'&&Amb.hush)Amb.hush();tm.forEach(clearTimeout);tm=[];cancelAnimationFrame(num.r)};
function sync(c){const m=c&&!c.build&&MAP[c.C.id],slot=m&&document.querySelector('.svb');if(!slot){if(cur){stop();cur=null;key=''}return}
 if(st.parentNode!==slot)slot.append(st);const k=c.key+(mob()?innerWidth:'')+(c.C.id==='pp'?'/'+(own()||''):'');
 {const i=c.it;if(m.ac){const a=typeof m.ac==='string'?m.ac:m.ac(i);document.body.style.setProperty('--ac',a)}}
 if(k!==key){key=k;stop();const i=c.it;if(!m.r){m.r=el(st,'<div class="svx" data-s="'+c.C.id+'"></div>');m.s.init(m.r);m.up=0;m.w=ready(m.r).then(()=>{m.up=1})}
  for(const x of Object.values(MAP))x.r&&x.r.classList.toggle('on',x===m);if(cur!==m&&m.s.reset)m.s.reset();cur=m;m.s.all=()=>(c.C.items||[]).map(x=>m.o(x,c));const run=()=>{if(cur===m&&key===k)m.s.go(m.o(i,c),m.i?m.i(i):0)};(m.up?Promise.resolve():m.w).then(shown).then(run)}
 if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
return{has:id=>id in MAP,sync,map:MAP,again(){key='';render()}}})();
