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
/* подарки едут и летят сами. in: сколько секунд длится появление; x,y,r,s: откуда приходит (в долях предмета), наклон и размер;
   hv: на какой высоте держится над полом; go: направление, в котором проносится воздух или дорога */
const GF={moto:{in:1.5,x:2.3,y:0,r:0,s:1,hv:0,h:0,c:'#FFB060'},plane:{in:1.9,x:1.15,y:-.95,r:13,s:.34,hv:1,h:8,c:'#FFD87A'},air:{in:2.8,x:1.5,y:-.22,r:4,s:.86,hv:1,h:10,c:'#6FD2FF'},p125:{in:2.1,x:-.42,y:-1.75,r:-10,s:.72,hv:1,h:7,c:'#8FB4FF'}};
/* винты рисуем сами, поэтому они крутятся. [x, y, радиус в ширинах картинки, сжатие, лопастей, цвет], точки в долях картинки */
const VT={plane:[[.0904,.506,.061,1,4,'#efe6da'],[.1894,.468,.061,1,4,'#efe6da'],[.5543,.306,.070,1,4,'#efe6da'],[.6994,.251,.070,1,4,'#efe6da']],p125:[[.9713,.316,.120,1,3,'#8ed8f2'],[.4177,.053,.52,.085,4,'#8ed8f2']]};
/* когда придут очки: конец битвы минус выбранный запас */
const bat=i=>{const e=typeof S!=='undefined'&&S.bt||'21:00',[h,m]=e.split(':').map(Number),d=[600,300,180,60,10][i],x=((h*3600+m*60-d)%86400+86400)%86400,p=n=>String(n).padStart(2,'0');return{e,t:p(x/3600|0)+':'+p(x%3600/60|0)+(x%60?':'+p(x%60):''),l:['10 минут','5 минут','3 минуты','минута','10 секунд'][i]}};
const pp={init(r){el(r,'<img class="sf bg on" src="'+P+'pp.webp" alt="">');this.v0=cv(r);this.p0=smoke();this.sh=el(r,'<i class="shd"></i>');this.g=el(r,'<canvas class="o ob" role="img" style="opacity:0"></canvas>');this.gi=new Image();this.v=cv(r);this.p1=smoke();this.K=[];this.c=el(r,'<canvas class="o ob" role="img"></canvas>');this.h=Hen(this.c);this.h.on((k,n)=>k==='star'?fx('star',0,n):k==='fire'?n===1&&fx('rise'):k==='ash'?fx('fall',.2,1.4):fx('crown'));mou(this,this.c);this.tx=this.ty=0;this.T=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse')this.at=this.T},{passive:true});
  this.bt=el(r,'<div class="pbt"><p>Очки придут в <b class="num"></b></p><div class="pbl"><i></i>'+'<u></u>'.repeat(6)+'<s></s></div><div class="pbr"><span></span><button data-a="btime"></button></div></div>');
  this.vs=el(r,'<div class="svv"><div class="svr2"><div style="color:#FFC27A"><small>Ты</small><b class="num"></b></div><div style="color:#8AD4FF"><small>Соперник</small><b class="num"></b></div></div><div class="svl"><i></i></div><p></p><button class="svsb" data-a="bsfix"></button></div>')},
 go(o){const add=o[4],ow=own(),F=fr(),s=Math.min(Z(52,.9),F*100/.78);this.c.style.opacity=o[5]?0:1;this.g.style.opacity=0;this.sh.style.translate='';this.eye=null;
  const B=o[7];this.bt.style.display=B>=0?'':'none';if(B>=0){const q=bat(B),z=this.bt;z.querySelector('b').textContent=q.t;z.style.setProperty('--p',B*20+'%');z.style.setProperty('--hc',['#FFC45C','#FFB04A','#FF983C','#FF7A33','#FF5A36'][B]);z.querySelectorAll('u').forEach((u,i)=>u.classList.toggle('on',i<=B));z.querySelector('span').textContent='На ответ '+q.l;const b=z.querySelector('button');b.innerHTML='Конец битвы <b class="num">'+q.e+'</b>'+ic('pen');b.setAttribute('aria-label','Конец битвы в '+q.e+', изменить')}
  this.G=null;
  if(o[5]){this.n=0;this.W=0;const g=this.g,G=GF[o[5]],im=this.gi;g.setAttribute('aria-label',o[0]);g.style.opacity=0;this.sh.style.opacity=0;
   const pl=()=>{if(this.src!==o[2])return;const k=im.naturalWidth/im.naturalHeight||1,h=Math.min(o[3]+(G.hv?9:13),F*(G.hv?82:88)/k*1.7775);g.width=im.naturalWidth;g.height=im.naturalHeight;const x=g.getContext('2d');x.drawImage(im,0,0);
    this.yb=G.hv?83-G.h:81.4;pos(g,50,this.yb,h);pos(this.sh,50,81,h*k*(G.hv?.46:.56));this.gw=h*k/177.75;this.gh=h/100;this.gk=o[5];this.G=G;this.q=calm.matches?99:0;if(!calm.matches)fx('leave',0)};
   if(this.src===o[2]&&im.complete)pl();else{this.src=o[2];im.onload=pl;im.src=o[2]}}
  else{pos(this.c,50,82+s*.125,s);pos(this.sh,50,81.8,s*.42);this.sh.style.opacity=this.sh.style.scale=1;this.gd=-1;this.c.setAttribute('aria-label',o[0]);if(B>=0&&!calm.matches){if(this.n!==add||this.b0!==B){/* отметка бежит по шкале, курица ждёт */this.h.set(0);this.n=add;this.W=1;this.bq=0;this.K=[];this.bt.classList.remove('hit','end');this.bt.style.setProperty('--d',(.45+B*.13).toFixed(2)+'s');fx('gate',0,0)}}else{this.W=0;this.bt.classList.add('hit','end');if(this.n!==add||this.b0>=0){this.h.set(add/1e3,calm.matches);this.n=add;this.dr=0}}this.b0=B}
  this.vs.style.display=ow&&!(B>=0)?'':'none';if(ow&&!(B>=0)){const[A,B]=ow,v=A+add,b=this.vs.querySelectorAll('b'),x=this.vs.lastChild;b[0].textContent=nf(v);b[1].textContent=nf(B);this.vs.classList.toggle('lg',nf(v).length+nf(B).length>18);this.vs.querySelector('i').style.width=v/(v+B||1)*100+'%';this.vs.querySelector('p').textContent=v===B?'Счёт равный':v>B?'С этим пополнением ты впереди на '+nf(v-B):'Не хватает '+nf(B-v);const q=typeof bsFix==='function'&&v<=B&&bsFix();x.style.display=q?'':'none';if(q)x.textContent='Взять '+q.n}},
 /* подарок: появление и движение на месте складываются в одно непрерывное движение */
 gift(dt){const G=this.G,k=this.gk,q=this.q+=dt,u=cl(q/G.in),e=1-Math.pow(1-u,3),w=cl((q-G.in*.45)/1.6),g=this.g,[W,H]=this.v0.fit(),c=this.v0.g;this.v.fit();const f=this.v.g,cm=calm.matches,sp=cm?0:1;
  let x=G.x*(1-e),y=G.y*(1-(k==='p125'?1-Math.pow(1-u,2.4):e)),r=G.r*(1-e),s=G.s+(1-G.s)*e;
  if(!cm){if(k==='moto'){/* тормозят: передок приседает, потом едут ровно и чуть качаются на рессорах */r+=-1.5*Math.sin(Math.PI*cl((u-.45)/.55))*(1-u*.3);y+=(-.0045*Math.abs(Math.sin(q*7.3))-.003*Math.sin(q*3.1))*w;x+=.010*Math.sin(q*.9)*w}
   else if(k==='plane'){r+=(2.1*Math.sin(q*.85)-9*Math.sin(Math.PI*u)*(1-u))*(.25+.75*w);x+=.022*Math.sin(q*.62)*w;y+=.026*Math.sin(q*1.1+.6)*w}
   else if(k==='air'){r+=.9*Math.sin(q*.5)*w;x+=.016*Math.sin(q*.34)*w;y+=.030*Math.sin(q*.72)*w}
   else{r+=(1.3*Math.sin(q*.9)+5*Math.sin(Math.PI*u)*(1-u))*w;x+=.018*Math.sin(q*.55)*w;y+=.028*Math.sin(q*1.25)*w}}
  g.style.opacity=cl(u*(k==='plane'?6:30));g.style.translate=(x*100).toFixed(2)+'% '+(y*100).toFixed(2)+'%';g.style.rotate=r.toFixed(2)+'deg';g.style.scale=s.toFixed(3);
  const cx=(.5+x*this.gw)*W,up=G.hv?cl(1+y*1.1,.15,1):1;this.sh.style.opacity=(G.hv?.62:.95)*cl(u*2)*up;this.sh.style.translate=(x*this.gw*100/ (parseFloat(this.sh.style.getPropertyValue('--s'))/100||1)).toFixed(1)+'% 0';this.sh.style.scale=(1.12-.12*up).toFixed(3);
  const el2=(G2,X,Y,R,ky,a,col)=>{G2.save();G2.globalCompositeOperation='lighter';G2.globalAlpha=a;G2.translate(X,Y);G2.scale(1,ky);G2.drawImage(puf(col),-R,-R,R*2,R*2);G2.restore()};
  /* цвет подарка ложится на пол */el2(c,cx,H*.835,this.gw*W*.62,.16,.34*cl(u*2)*up,G.c);
  if(k==='moto'&&sp){/* дорога уходит назад: редкие полосы света на полу, из-под колёс пыль */
   const v=1-.62*cl((q-.6)/2.2);this.rd=(this.rd||0)+dt*v*.95;c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const d=(i%3)/3,X=((this.rd*(.75+d*.5)+i*.231)%1.5-.25)*W,Y=H*(.80+d*.075),L=W*(.07+d*.07)*v*1.5,a=.20*cl(u*2)*(1-Math.abs(X/W-.5)*1.7);if(a<=0)continue;const l=c.createLinearGradient(X-L,0,X+L,0);l.addColorStop(0,'rgba(255,190,120,0)');l.addColorStop(.5,'rgba(255,190,120,'+a+')');l.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=l;c.fillRect(X-L,Y,L*2,H*(.0016+d*.0016))}c.restore();
   if(Math.random()<dt*(u<1?46:9))this.p0.add({x:.5+(x+rn(.16,.50))*this.gw,y:rn(.80,.825),vx:rn(.05,.16)*v,vy:rn(-.02,-.004),l:rn(.8,1.6),r:.012,k:.045,a:u<1?.34:.16,c:'#8f7a66'})}
  if(k==='plane'&&sp){/* облака проносятся назад, вправо и вверх */
   if(Math.random()<dt*4.2)this.p0.add({x:rn(.10,.56),y:rn(.62,.80),vx:rn(.34,.52),vy:rn(-.24,-.16),l:rn(1.5,2.1),r:rn(.03,.055),k:.05,a:rn(.10,.20),c:'#d9c6ae'});
   c.save();c.globalCompositeOperation='lighter';this.rd=(this.rd||0)+dt;for(let i=0;i<7;i++){const p=(this.rd*(.55+i%3*.12)+i*.37)%1,X=(.12+i*.11+p*.42)*W,Y=(.86-p*.62-(i%2)*.06)*H,L=W*.05,a=.16*Math.sin(p*Math.PI)*cl(u*2),l=c.createLinearGradient(X-L,Y+L*.62,X+L,Y-L*.62);l.addColorStop(0,'rgba(255,236,205,0)');l.addColorStop(.6,'rgba(255,236,205,'+a+')');l.addColorStop(1,'rgba(255,236,205,0)');c.strokeStyle=l;c.lineWidth=W*.0011;c.beginPath();c.moveTo(X-L,Y+L*.62);c.lineTo(X+L,Y-L*.62);c.stroke()}c.restore()}
  if(k==='air'){/* прожектор медленно ходит по полу */
   const a=sp*Math.sin(q*.55)*.09+.01,x0=cx-.02*W,y0=(this.yb/100-this.gh*.10+y*this.gh)*H,x1=cx+a*W,y1=.845*H,w1=.085*W,A=.30*sm(cl((q-1.1)/1.2));if(A>0){c.save();c.globalCompositeOperation='lighter';const l=c.createLinearGradient(0,y0,0,y1);l.addColorStop(0,'rgba(150,222,255,'+A+')');l.addColorStop(1,'rgba(110,200,255,'+A*.10+')');c.fillStyle=l;for(const z of[.62,.82,1]){c.globalAlpha=.42;c.beginPath();c.moveTo(x0-W*.006,y0);c.lineTo(x0+W*.006,y0);c.lineTo(x1+w1*z,y1);c.quadraticCurveTo(x1,y1+H*.022*z,x1-w1*z,y1);c.closePath();c.fill()}c.restore();el2(c,x1,y1,w1*1.5,.22,A*1.9,'#8fdcff')}}
  if(VT[k]){/* винты: прозрачный диск и смазанные лопасти, поворачиваются вместе с машиной */
   this.ro=(this.ro||0)+dt*(cm?0:1);const A=r*Math.PI/180,gw=this.gw*W*s,gh=this.gh*H*s,ox=cx,oy=(this.yb/100+(y-.5)*this.gh)*H;f.save();f.translate(ox,oy);f.rotate(A);f.globalAlpha=cl(u*5);
   VT[k].forEach(([a,b,R0,sq,n,col],i)=>{const R=R0*gw;f.save();f.translate((a-.5)*gw,(b-.5)*gh);f.scale(1,sq);const d=f.createRadialGradient(0,0,0,0,0,R);d.addColorStop(0,col+'10');d.addColorStop(.82,col+'2e');d.addColorStop(.965,col+'5c');d.addColorStop(1,col+'00');f.fillStyle=d;f.beginPath();f.arc(0,0,R,0,7);f.fill();
    const t=this.ro*(sq<.5?13:19)+i;for(let q=0;q<n;q++)for(let j=0;j<7;j++){f.fillStyle=col+['a0','70','50','38','26','18','0e'][j];const z=t+q*2*Math.PI/n-j*.09;f.beginPath();f.moveTo(0,0);f.arc(0,0,R*.97,z-.075,z+.075);f.closePath();f.fill()}
    /* втулка сверху */if(sq>.5){f.fillStyle=k==='plane'?'#26262a':'#7fcfec';f.beginPath();f.arc(0,0,R*(k==='plane'?.34:.24),0,7);f.fill()}f.restore()});f.restore()}
  if(k==='p125'){/* ветер от винта по полу */
   if(sp&&Math.random()<dt*(10+16*up)){const z=Math.random()<.5?-1:1;this.p0.add({x:.5+x*this.gw+z*rn(.02,.10),y:rn(.80,.835),vx:z*rn(.10,.24)*up,vy:rn(-.012,.004),l:rn(.9,1.7),r:.012,k:.05,a:.20*up,c:'#7f8aa6'})}}
  this.p0.draw(c,W,H,dt)},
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
 tick(dt){this.T+=dt;const D=Math.min(dt,.05);if(this.G){this.gift(D);return}if(this.G===null&&this.c.style.opacity==='0')return;
  if(this.W&&this.b0>=0)this.fight(D);this.comet(D);if(this.gd!==this.n){this.v0.fit();this.gd=this.n}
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

/* ---------- Подписки: карта в круглой нише, по кругу двенадцать месяцев ---------- */
/* кадр увеличен в Z раз вокруг середины и поднят на U; круг в исходном кадре: середина и радиус в долях ширины и высоты */
const PZ=1.12,PU=-.008,PC=[.4988,.449,.1172],pcx=.5+(PC[0]-.5)*PZ,pcy=.5+(PC[1]-.5)*PZ-PU;
const mou=(o,e)=>addEventListener('pointermove',v=>{if(v.pointerType!=='mouse'||!e.isConnected)return;const b=e.getBoundingClientRect();if(!b.width)return;o.tx=cl((v.clientX-b.left-b.width/2)/innerWidth*2,-1,1);o.ty=cl((v.clientY-b.top-b.height/2)/innerHeight*2,-1,1)},{passive:true});
const prime={init(r){this.r=r;el(r,'<img class="sf bg on" src="'+P+'podpiski.webp" alt="">').style.transform='translateY('+-PU*100+'%) scale('+PZ+')';this.tn=el(r,'<i class="sf svtn"></i>');this.v=cv(r);this.sh=el(r,'<i class="shd"></i>');this.c=el(r,'<canvas class="o svp3" role="img"></canvas>');this.K=Sc3.karta(this.c);this.R=Sc4.ruka(this.c);this.k=this.m=0;this.T=0;this.a=1;this.mx=this.my=this.tx=this.ty=0;mou(this,this.c)},
 /* карта делает оборот: ребром к зрителю рисунок меняется на новый */
 go(o){const plus=/plus/.test(o[2]);this.ac=o[6]||'#62DCEB';this.r.style.setProperty('--sc',plus?'#F0A04E':this.ac);this.m=o[4];if(calm.matches)this.k=this.m;this.c.setAttribute('aria-label',o[0]);const F=fr();this.r.style.setProperty('--mz',Math.min(1,F*.97/.36));pos(this.c,pcx*100,pcy*100,51);pos(this.sh,50,81.5,22);
  const f=P+'karta-'+(plus?'plus-':'')+o[4]+'.webp';this.nx=f;this.K.load(f).then(()=>{if(this.nx!==f)return;if(this.B===f)return;this.A=this.a<.5?this.A:this.B||f;this.ga=this.a<.5?this.ga:this.B?this.gb:plus;this.first=!this.B;this.B=f;this.gb=plus;this.a=calm.matches?1:0;this.R.a=this.R.v=0;if(!calm.matches)fx(this.first?'rise':'turn')}).catch(()=>0)},
 card(dt){if(!this.B)return;this.T+=dt;this.a=Math.min(1,this.a+dt/1.0);this.R.off=this.a<1;this.R.tick(dt);const u=this.a,e=1-Math.pow(1-u,3.2),cm=calm.matches,h=Math.sin(Math.PI*Math.min(1,u*1.15))*(u<.87?1:0);this.mx+=(this.tx-this.mx)*Math.min(1,dt*5);this.my+=(this.ty-this.my)*Math.min(1,dt*5);
  const sw=cm?0:.16*Math.sin(this.T*.7)+this.mx*.22,ry=e*Math.PI*2;
  this.K.draw({a:this.first||u>=1?this.B:this.A,b:this.B,ga:u>=1?this.gb:this.ga,gb:this.gb,ry:(u>=1?Math.PI*2:ry)+sw*e+this.R.a,rx:.05+this.my*.12+(cm?0:.02*Math.sin(this.T*.63)),rz:0,y:(cm?0:.014*Math.sin(this.T*1.1))+.02*h,s:(this.first?.6+.4*e:1-.08*h)*.86,w:-1,l:this.first?cl(u*3):1})},
 tick(dt){this.card(dt);const[W,H]=this.v.fit(),g=this.v.g,cx=W*pcx,cy=H*pcy,R=W*PC[2]*PZ;{const k0=Math.floor(this.k),d=this.m-this.k,s=dt*(Math.abs(d)>6?13:8);this.k=d>0?Math.min(this.m,this.k+s):Math.max(this.m,this.k-s*2);const k1=Math.floor(this.k);if(k1>k0)k1>11?fx('crown'):fx('gate',0,k1-1)}
  const gap=.052,A=Math.PI/6,ring=(r,w,c,a0=0,a1=7,al=1)=>{g.globalAlpha=al;g.lineWidth=w*W;g.strokeStyle=c;g.beginPath();g.arc(cx,cy,r,a0,a1);g.stroke()};g.lineCap='butt';
  /* жёлоб: тёмный паз в камне, верхний край в тени, нижний ловит свет */
  ring(R,.0135,'#04090b');{const l=g.createLinearGradient(0,cy-R,0,cy+R);l.addColorStop(0,'rgba(190,240,245,.10)');l.addColorStop(1,'rgba(190,240,245,.46)');ring(R+W*.0070,.0010,l);l.addColorStop(0,'rgba(190,240,245,.42)');ring(R-W*.0070,.0010,l)}
  /* двенадцать месяцев: негорящие видны как матовое стекло, оплаченные светятся */
  for(let i=0;i<12;i++){const on=cl(this.k-i),a=-Math.PI/2+i*A+gap,b=a+A-gap*2;ring(R,.0070,this.gb?'#a8997c':'#7fa4aa',a,b,.40);ring(R+W*.0026,.0008,this.gb?'#f3e6c8':'#d9f4f6',a,b,.42);
   if(on){g.shadowColor=this.ac;g.shadowBlur=W*.016;ring(R,.0070,this.ac,a,b,on);g.shadowBlur=0;ring(R,.0028,'#fff',a,b,on*.8)}}
  if(this.k>11){const d=g.createRadialGradient(cx,cy,R*.4,cx,cy,R*1.5);g.globalCompositeOperation='lighter';g.globalAlpha=(this.k-11)*.22;d.addColorStop(0,this.ac+'00');d.addColorStop(.55,this.ac);d.addColorStop(1,this.ac+'00');g.fillStyle=d;g.fillRect(cx-R*1.5,cy-R*1.5,R*3,R*3);g.globalCompositeOperation='source-over'}g.globalAlpha=1}};

/* ---------- Дом: растёт от числа голосов ---------- */
/* семь ступеней дома: [картинка, масштаб на широком экране, какую долю ширины занимает дом] */
const HM=[['0',1.18,.40],['0b',1.18,.42],['1',1,.60],['2',1.12,.42],['2b',1,.58],['3',1.04,.49],['4',1,.58]];
const home={init(r){this.bg=HM.map(x=>el(r,'<img class="sf bg svdm" src="'+P+'home-'+x[0]+'.webp" alt="">'));this.s=-1},
 /* на узком экране дом виден целиком: камера отъезжает, широкий одноэтажный вариант там не нужен */
 set(i){const F=fr(),nr=F<.7;this.bg.forEach((b,q)=>{const[,z,w]=HM[q];b.style.setProperty('--z',nr?Math.min(1.1,F*.96/w):z);b.classList.toggle('on',q===i)});this.s=i},
 go(o,i){const s=this.s;if(calm.matches||s<0||!this.seen){this.seen=1;this.set(i);if(!calm.matches)fx('build',.1,i>>1);return}if(i<=s){this.set(i);return}/* промежуточные дома мелькают быстро: весь рост не дольше полутора секунд */const n=i-s,d=Math.min(430,1300/n);for(let k=s+1;k<=i;k++)later(()=>{this.set(k);(k===i||n<4)&&fx('build',0,k>>1)},(k-s-1)*d)},
 tick(){}};
/* ---------- Наборы: грузовой отсек самолёта. Предмет падает на платформу с весом: касается углом, переваливается
   и встаёт. Тень и отражение в рифлёной платформе считаются от его высоты, поэтому всё время совпадают с ним ---------- */
/* место каждого предмета: [середина x, низ y, ширина] в долях кадра, порядок падения снизу вверх. w: ширина группы */
const NB={'lednik-1':{w:.29,f:'lednik',p:[[.5,.752,.262]]},
 'lednik-3':{w:.37,f:'lednik',p:[[.4152,.748,.170],[.5848,.748,.170],[.5,.5365,.170]]},
 'lednik-5':{w:.45,f:'lednik',p:[[.3555,.746,.141],[.6445,.746,.141],[.5,.750,.143],[.4275,.5715,.141],[.5725,.5715,.141]]},
 first:{w:.32,f:'first',p:[[.5,.752,.292]]},materials:{w:.30,f:'materials',p:[[.5,.752,.270]]},mythic:{w:.32,f:'mythic',p:[[.5,.752,.292]]},emblem:{w:.26,f:'emblem',p:[[.5,.742,.232]]}};
const nbk=o=>{const k=/([\w-]+)\.webp/.exec(o[2])[1],n=o[4]||1;return k==='crate'?'lednik-'+n:k.replace('set-','')};
/* верх платформы: центр и полуоси в долях кадра */
const PL=[.5,.7105,.2545,.0605];
const sets={init(r){this.r=r;this.g0=el(r,'<img class="sf bg on" src="'+P+'n-komnata.webp" alt="">');this.v=cv(r);this.v.c.setAttribute('role','img');this.d=cv(r);this.s=smoke();this.m=dots();this.I={};this.t=9;this.im('lednik')},
 /* предмет один раз подсвечиваем под лампу: сверху тепло, книзу темнее */
 im(k){return this.I[k]||(this.I[k]=(()=>{const i=new Image(),o={rd:0};i.src=P+'g-'+k+'.webp';o.ok=i.decode().then(()=>{const c=document.createElement('canvas'),w=c.width=i.naturalWidth,h=c.height=i.naturalHeight,g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-atop';const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(20,12,6,0)');a.addColorStop(.45,'rgba(14,10,8,.10)');a.addColorStop(1,'rgba(8,6,6,.50)');g.fillStyle=a;g.fillRect(0,0,w,h);for(const[x0,x1]of[[0,.16],[1,.84]]){const b=g.createLinearGradient(x0*w,0,x1*w,0);b.addColorStop(0,'rgba(8,6,6,.34)');b.addColorStop(1,'rgba(8,6,6,0)');g.fillStyle=b;g.fillRect(0,0,w,h)}
   /* отражение: перевёрнутый низ, гаснет к зрителю */const q=document.createElement('canvas'),H=q.height=Math.round(h*.30);q.width=w;const f=q.getContext('2d');f.filter='blur('+(w/300).toFixed(1)+'px)';f.setTransform(1,0,0,-1,0,h);f.drawImage(c,0,0);f.setTransform(1,0,0,1,0,0);f.filter='none';f.globalCompositeOperation='destination-in';const e=f.createLinearGradient(0,0,0,H);e.addColorStop(0,'rgba(0,0,0,.62)');e.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=e;f.fillRect(0,0,w,H);o.c=c;o.q=q;o.k=h/w;o.rd=1},()=>0);return o})())},
 go(o){const k=nbk(o),B=NB[k];if(!B)return;this.v.c.setAttribute('aria-label',o[0]);this.nx=k;const i=this.im(B.f);i.ok.then(()=>{if(this.nx!==k||!i.rd)return;this.r.style.setProperty('--mz',Math.min(1,fr()*.88/B.w));if(this.k===k)return;this.p=this.k;this.k=k;this.h=0;this.w=0;this.o=this.p?.26:0;this.t=calm.matches?99:0;if(!calm.matches){if(this.p)fx('leave',0);fx('fall',this.o,.6)}
   /* остальные предметы грузим заранее */if(!this.pl){this.pl=1;['first','materials','emblem','mythic'].forEach((q,j)=>later(()=>this.im(q),900+j*250))}})},
 /* q: место; y: высота над ним в долях кадра; rz: наклон вокруг угла pv (-1 левый, 1 правый) */
 put(g,W,H,i,q,y,rz,pv,top){const w=q[2]*W,h=w*i.k,x=q[0]*W,b=q[1]*H,Y=y*H,n=cl(1-y*2.6),R=w*.5;
  if(!top){/* отражение и тени только на платформе */g.save();g.beginPath();g.ellipse(PL[0]*W,PL[1]*H,PL[2]*W,PL[3]*H,0,0,7);g.clip();
   if(n>0){g.globalAlpha=.50*n;g.drawImage(i.q,x-w/2,b+Y*.9-h*.004,w,h*.30);
    /* широкая мягкая тень и плотная узкая у самого низа */for(const[sx,sy,a,dy]of[[1.5,.42,.55,-.030],[1.14,.20,.80,-.012],[1.05,.07,.95,-.002]]){const z=1+y*1.6;g.save();g.globalAlpha=a*(sx>1.3?n:n*n);g.translate(x,b+dy*W);g.scale(R*sx*z,R*sy*z);g.drawImage(puf('#000000'),-1.25,-1.25,2.5,2.5);g.restore()}}
   g.restore()}
  else if(n>0){/* тень верхнего ящика на крышках нижних */g.save();g.globalAlpha=.75*n*n;g.translate(x,b);g.scale(R*1.02,R*.085);g.drawImage(puf('#000000'),-1.2,-1.2,2.4,2.4);g.restore()}},
 box(g,W,H,i,q,y,rz,pv){const w=q[2]*W,h=w*i.k,x=q[0]*W,b=q[1]*H;g.save();g.translate(x+pv*w*.46,b-y*H);g.rotate(rz);g.drawImage(i.c,-pv*w*.46-w/2,-h,w,h);g.restore()},
 tick(dt){if(!this.k)return;const D=Math.min(dt,.04),B=NB[this.k],Q=B.p,st1=Q.length>3?.13:.16,Tf=.46,R1=.15,R2=.17;this.t+=D;
  const t=this.t-this.o,done=t>Tf+(Q.length-1)*st1+R1+R2+.1,sz=this.v.c.clientWidth+'x'+this.v.c.clientHeight;
  if(!done||this.cw!==sz||!this.w){this.cw=sz;const[W,H]=this.v.fit(),g=this.v.g;g.imageSmoothingQuality='high';
   const all=(i,L)=>{L.forEach(a=>this.put(g,W,H,i,...a));L.forEach(a=>this.box(g,W,H,i,...a.slice(0,4)))};
   if(t<0){/* прежний груз целиком уходит вверх, всё быстрее */const u=this.t/this.o,A=NB[this.p],y=1.15*u*u*u+.03*u;all(this.im(A.f),A.p.map((q,j)=>[q,y,.012*Math.sin(u*9)*u,0,q[1]<.65]))}
   else{const L=[];Q.forEach((q,i)=>{const z=done?99:t-i*st1;if(z<=0)return;const s=i%2?-1:1,top=q[1]<.65,a0=(Q.length>1?.050:.062)*s;let y=0,rz=0,pv=s;
     if(z<Tf){const u=z/Tf;y=1.0*(1-u*u);rz=a0*(1+.5*(1-u));}
     else{const b=z-Tf;if(!(this.h>>i&1)){this.h|=1<<i;fx('land',0);if(!i||i===Q.length-1)shake(Q.length>1?4:6);const w=q[2];for(let j=0;j<(Q.length>1?8:18);j++){const d=j%2?1:-1;this.s.add({x:q[0]+d*rn(.30,.56)*w,y:q[1]-rn(0,.03),vx:d*rn(.04,.17),vy:rn(-.035,0),l:rn(.9,1.9),r:rn(.010,.026),k:.045,a:top?.10:rn(.12,.26),c:'#a08e7c'})}}
      /* касание углом, перевал на всё дно, короткий ответный качок */
      if(b<R1){const u=b/R1;rz=a0*(1-u*u)}else if(b<R1+R2){const u=(b-R1)/R2;pv=-s;rz=-a0*.20*4*u*(1-u);if(!(this.h>>(i+8)&1)){this.h|=1<<(i+8);fx('land',0)}}}
     L.push([q,y,rz,pv,top])});all(this.im(B.f),L);if(done)this.w=1}}
  /* пылинки в свете лампы */const[w,h]=this.d.fit(),f=this.d.g;this.s.draw(f,w,h,D);if(!calm.matches){if(Math.random()<D*7)this.m.add({x:rn(.33,.67),y:rn(.14,.60),vx:rn(-.006,.006),vy:rn(.004,.014),l:rn(4,7),r:rn(.6,1.5),a:rn(.10,.34),c:'#ffe3bd'});this.m.draw(f,w,h,D)}}};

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
 go(o){const id=/mira-(\w+)/.exec(o[2])[1];this.c.setAttribute('aria-label',o[0]);this.h=Z(o[3],.94)/100;this.nx=id;
  if(this.K.bad){const[b,f]=this.im;b.src=P+'zal-'+SK[id][0]+'.webp';b.classList.add('on');f.src=o[2];f.style.opacity=1;pos(f,50,97,this.h*100);return}
  Promise.all([this.K.load('h'+id,P+'zal-'+SK[id][0]+'.webp'),this.K.load('f'+id,o[2])]).then(()=>{if(this.nx!==id||this.b===id)return;this.a=this.b||id;this.b=id;this.u=this.a===id||calm.matches?1:0;this.c.style.opacity=1;fx(this.u?'rise':'turn')}).then(()=>{/* остальные формы готовим заранее, чтобы волна шла без паузы */if(!this.pl){this.pl=1;for(const[k,v]of Object.entries(SK))later(()=>{this.K.load('h'+k,P+'zal-'+v[0]+'.webp').catch(()=>0);this.K.load('f'+k,o[2].replace(/mira-\w+/,'mira-'+k)).catch(()=>0)},900)}}).catch(()=>0)},
 tick(dt){if(!this.b)return;if(!calm.matches)this.T+=Math.min(dt,.05);this.u=Math.min(1,this.u+Math.min(dt,.05)/1.35);const e=this.u;this.mx+=(this.tx-this.mx)*Math.min(1,dt*3);this.my+=(this.ty-this.my)*Math.min(1,dt*3);
  if(calm.matches&&this.dn===this.b+this.c.clientWidth+this.c.clientHeight)return;this.dn=this.b+this.c.clientWidth+this.c.clientHeight;this.K.draw({a:this.a,b:this.b,u:e<1?e*e*(3-2*e)*.999:1,t:this.T,mx:this.mx,my:this.my,y:.97-this.h,h:this.h,ca:rgb(SK[this.a][1]),cb:rgb(SK[this.b][1])})}};

/* ---------- товар магазина → сцена ---------- */
const num=s=>+String(s).replace(/\D/g,'')||0;
const CC=['#8FB2E8','#E6EDF8','#3F8CFF','#BFE6FF','#B9C2D6','#C99A4A','#C4D6F2','#A56BFF','#7C9DFF','#8A6BFF','#3FCF7A','#C86BA0','#FFD48A','#9FE0E8'];
const MAP={
 pp:{s:pp,o:i=>{const a=i.v?i.v*1e3:num(i.sub);const gf=/^(moto|plane|air|p125)$/.test(i.id);return[i.full||i.n,'',gf?P+'g-'+i.id+'.webp':H(i.img),30,a,/^(moto|plane|air|p125)$/.test(i.id)&&i.id,'',/^battle/.test(i.id)?+i.id.split('@')[1]:-1]}},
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
