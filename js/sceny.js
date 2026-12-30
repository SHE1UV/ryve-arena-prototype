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
/* подарки: рисованный мультфильм. Машина стоит в середине кадра, мимо неё на разной глубине едет мир.
   w: ширина в долях кадра, y: середина (у мотоцикла низ колёс), v: скорость мира, k: сколько качается, rt: винты, wh: колёса */
const GF={moto:{w:.33,y:.868,v:.62,road:1},plane:{w:.44,y:.44,v:.40,k:1},air:{w:.44,y:.45,v:.13,k:.8},p125:{w:.42,y:.47,v:.24,k:1.1}};
/* винты и колёса в долях картинки: [x, y, радиус в ширинах картинки, вид]. v: ребром стоит, h: ребром лежит, o: лицом к нам, w: колесо */
const VT={moto:[[.143,.785,.100,'w'],[.829,.785,.100,'w']],plane:[[.462,.415,.082,'v'],[.336,.475,.088,'v']],air:[[.918,.665,.085,'v']],p125:[[.962,.322,.105,'o'],[.418,.050,.50,'h']]};
/* облако: круги с ровным низом в два тона */
const OBL=[0,1,2].map(n=>{const c=document.createElement('canvas'),g=c.getContext('2d'),L=[[[.18,.70,.13],[.34,.52,.20],[.55,.42,.26],[.74,.58,.18],[.87,.72,.11]],[[.14,.74,.10],[.30,.60,.17],[.48,.56,.19],[.66,.44,.23],[.84,.68,.13]],[[.20,.66,.15],[.42,.50,.22],[.62,.58,.18],[.80,.70,.12]]][n];c.width=640;c.height=360;const p=(k,x,y)=>{g.beginPath();for(const[a,b,r]of L){g.moveTo(a*640+x+r*k*640,b*330+y);g.arc(a*640+x,b*330+y,r*k*640*.62,0,7)}g.rect(.16*640+x,.62*330+y,.70*640,.24*330);g.fill()};g.beginPath();g.rect(0,0,640,284);g.clip();g.fillStyle='#fff';p(1,0,0);g.globalCompositeOperation='source-atop';return{c,g,p}});
const obl=(n,a,b,h)=>{const k=n+a+b+h;return OBL[k]||(OBL[k]=(()=>{const o=document.createElement('canvas'),g=o.getContext('2d'),s=OBL[n];o.width=640;o.height=360;g.drawImage(s.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=b;g.fillRect(0,0,640,360);const t=document.createElement('canvas'),q=t.getContext('2d');t.width=640;t.height=360;for(const[c,d]of[[a,-20],[h,-46]]){q.globalCompositeOperation='source-over';q.clearRect(0,0,640,360);q.drawImage(s.c,d*.8,d);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,640,360);g.globalCompositeOperation='source-atop';g.drawImage(t,0,0)}return o})())};
/* когда придут очки: конец битвы минус выбранный запас */
const bat=i=>{const e=typeof S!=='undefined'&&S.bt||'21:00',[h,m]=e.split(':').map(Number),d=[600,300,180,60,10][i],x=((h*3600+m*60-d)%86400+86400)%86400,p=n=>String(n).padStart(2,'0');return{e,t:p(x/3600|0)+':'+p(x%3600/60|0)+(x%60?':'+p(x%60):''),l:['10 минут','5 минут','3 минуты','минута','10 секунд'][i]}};
const pp={init(r){this.b1=el(r,'<img class="sf bg on" src="'+P+'pp.webp" alt="">');this.b2=el(r,'<img class="sf bg" src="'+P+'nebo.webp" alt="">');this.is=new Image();this.is.src=P+'ostrov.webp';this.dl={t:0,L:[]};this.v0=cv(r);this.sh=el(r,'<i class="shd"></i>');this.v=cv(r);this.K=[];this.c=el(r,'<canvas class="o ob" role="img"></canvas>');this.h=Hen(this.c);this.h.on((k,n)=>k==='star'?fx('star',0,n):k==='fire'?n===1&&fx('rise'):k==='ash'?fx('fall',.2,1.4):fx('crown'));mou(this,this.c);this.tx=this.ty=0;this.T=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse')this.at=this.T},{passive:true});
  this.bt=el(r,'<div class="pbt"><p>Очки придут в <b class="num"></b></p><div class="pbl"><i></i>'+'<u></u>'.repeat(6)+'<s></s></div><div class="pbr"><span></span><button data-a="btime"></button></div></div>');
  this.vs=el(r,'<div class="svv"><div class="svr2"><div style="color:#FFC27A"><small>Ты</small><b class="num"></b></div><div style="color:#8AD4FF"><small>Соперник</small><b class="num"></b></div></div><div class="svl"><i></i></div><p></p><button class="svsb" data-a="bsfix"></button></div>')},
 go(o){const add=o[4],ow=own(),F=fr(),s=Math.min(Z(61,.9),F*100/.80);this.c.style.opacity=o[5]?0:1;this.b1.classList.toggle('on',!o[5]);this.b2.classList.toggle('on',!!o[5]);this.sh.style.translate='';this.eye=null;if(!o[5]&&this.G)this.v0.fit();const pg=this.G&&this.gk;
  const B=o[7];this.bt.style.display=B>=0?'':'none';if(B>=0){const q=bat(B),z=this.bt;z.querySelector('b').textContent=q.t;z.style.setProperty('--p',B*20+'%');z.style.setProperty('--hc',['#FFC45C','#FFB04A','#FF983C','#FF7A33','#FF5A36'][B]);z.querySelectorAll('u').forEach((u,i)=>u.classList.toggle('on',i<=B));z.querySelector('span').textContent='На ответ '+q.l;const b=z.querySelector('button');b.innerHTML='Конец битвы <b class="num">'+q.e+'</b>'+ic('pen');b.setAttribute('aria-label','Конец битвы в '+q.e+', изменить')}
  this.G=o[5]&&pg?this.G:null;
  if(o[5]){this.n=0;this.W=0;this.K=[];this.sh.style.opacity=0;this.v0.c.setAttribute('role','img');this.v0.c.setAttribute('aria-label',o[0]);const im=(this.gim=this.gim||{})[o[5]]||(this.gim[o[5]]=Object.assign(new Image(),{src:o[2]}));this.want=o[5];
   im.decode().catch(()=>0).then(()=>{if(this.want!==o[5])return;if(this.G&&this.gk===o[5])return;this.og=pg&&pg!==o[5]?{i:this.gi,k:pg}:null;this.gi=im;this.gk=o[5];this.G=GF[o[5]];this.q=calm.matches?99:0;if(!calm.matches)fx('leave',this.og?.3:0)});for(const k in GF)if(!this.gim[k])later(()=>this.gim[k]=this.gim[k]||Object.assign(new Image(),{src:P+'g-'+k+'.webp'}),700)}
  else{this.want=0;this.v0.c.removeAttribute('role');this.v0.c.removeAttribute('aria-label');pos(this.c,50,82+s*.125,s);pos(this.sh,50,81.8,s*.42);this.sh.style.opacity=this.sh.style.scale=1;this.gd=-1;this.c.setAttribute('aria-label',o[0]);if(B>=0&&!calm.matches){if(this.n!==add||this.b0!==B){/* отметка бежит по шкале, курица ждёт */this.h.set(0);this.n=add;this.W=1;this.bq=0;this.K=[];this.bt.classList.remove('hit','end');this.bt.style.setProperty('--d',(.45+B*.13).toFixed(2)+'s');fx('gate',0,0)}}else{this.W=0;this.bt.classList.add('hit','end');if(this.n!==add||this.b0>=0){this.h.set(add/1e3,calm.matches);this.n=add;this.dr=0}}this.b0=B}
  this.vs.style.display=ow&&!(B>=0)?'':'none';if(ow&&!(B>=0)){const[A,B]=ow,v=A+add,b=this.vs.querySelectorAll('b'),x=this.vs.lastChild;b[0].textContent=nf(v);b[1].textContent=nf(B);this.vs.classList.toggle('lg',nf(v).length+nf(B).length>18);this.vs.querySelector('i').style.width=v/(v+B||1)*100+'%';this.vs.querySelector('p').textContent=v===B?'Счёт равный':v>B?'С этим пополнением ты впереди на '+nf(v-B):'Не хватает '+nf(B-v);const q=typeof bsFix==='function'&&v<=B&&bsFix();x.style.display=q?'':'none';if(q)x.textContent='Взять '+q.n}},
 /* подарок: прежний уезжает влево, новый въезжает справа, чуть проскакивает и встаёт в середину */
 gift(dt){const G=this.G,k=this.gk,cm=calm.matches,q=this.q+=dt,[W,H]=this.v0.fit(),g=this.v0.g,t=cm?0:this.T,F=fr();this.v.fit();
  this.sv=cm?0:(this.sv||G.v)+(G.v*(1+.9*Math.exp(-q*1.6))-(this.sv||G.v))*Math.min(1,dt*3);this.wx=(this.wx||0)+dt*this.sv;const wx=this.wx,hz=.664*H;
  g.imageSmoothingQuality='high';
  /* блики на воде под солнцем */for(let i=0;i<26;i++){const u=(i*.618)%1,y=hz+H*(.012+.30*u*u),w=W*(.030+.10*u)*(.55+.45*Math.sin(t*1.3+i*2.4)),x=.5*W+W*(.030+.10*u)*Math.sin(i*2.1);if(w<3)continue;g.fillStyle=i%3?'rgba(240,166,74,.42)':'rgba(255,220,160,.60)';g.beginPath();g.roundRect(x-w/2,y,w,H*(.0022+.0042*u),9);g.fill()}
  /* дальние облака, остров, ближние облака: чем ближе, тем быстрее */
  const cloud=(n,x,y,w,a,b,h)=>{const z=w*W;g.drawImage(obl(n,a,b,h),x*W-z/2,y*H-z*.44,z,z*.5625)},run=(x0,v,m)=>((x0+wx*v)%m+m)%m-(m-1)/2;
  for(const[n,x,y,w]of[[0,.1,.50,.22],[1,.62,.40,.17],[2,1.05,.55,.20],[1,1.42,.33,.15]])cloud(n,run(x,.10,1.7),y,w,'#2B3554','#1B2340','#4A5679');
  if(this.is&&this.is.naturalWidth){const im=this.is,iw=.92*W,ih=iw*im.naturalHeight/im.naturalWidth,o=wx*.16*W,n0=Math.floor(-o/iw)-1;for(let n=n0;n*iw+o<W;n++){const x=n*iw+o;if(x+iw<0)continue;g.save();if(n&1){g.translate(2*x+iw,0);g.scale(-1,1)}g.drawImage(im,x-.5,hz-ih*.965,iw+1,ih);g.restore()}}
  if(!G.road)for(const[n,x,y,w]of[[2,.35,.24,.24],[0,1.2,.70,.30],[1,.85,.14,.20]])cloud(n,run(x,.42,1.9),y,w,'#38436A','#222B4C','#5E6C96');
  /* набережная: ограда, бордюр, асфальт с разметкой */
  if(G.road){const R=.756*H,p=(c,y0,y1)=>{g.fillStyle=c;g.fillRect(0,y0*H,W,(y1-y0)*H+1)},sc=(v,m)=>((wx*v)%m+m)%m;
   for(let i=-1;i<13;i++){const x=(i*.092+sc(.80,.092))*W;g.fillStyle='#0A0E1C';g.fillRect(x,.700*H,W*.0062,.062*H);g.fillStyle='#F0A64A';g.fillRect(x,.700*H,W*.0016,.056*H)}
   p('#0A0E1C',.697,.708);p('#F0A64A',.697,.6995);p('#0A0E1C',.727,.734);
   p('#2C3552',.756,.776);p('#55618A',.756,.7595);p('#0E1326',.772,.778);p('#171D33',.778,1);p('#1F2742',.778,.812);p('#10152A',.925,1);
   for(let i=-1;i<8;i++){const x=(i*.19+sc(1,.19))*W;g.fillStyle='#E8C48A';g.beginPath();g.moveTo(x,.888*H);g.lineTo(x+W*.088,.888*H);g.lineTo(x+W*.084,.899*H);g.lineTo(x-W*.004,.899*H);g.fill()}
   for(let i=0;i<14;i++){const x=(((i*.37+wx*(.9+i%3*.12))%1.2)-.1)*W,y=(.80+.16*((i*.618)%1))*H;g.fillStyle=i%2?'#2A3354':'#0E1326';g.fillRect(x,y,W*(.014+.016*(i%3)),H*.0030)}}
  /* ---- машина ---- */
  const im=this.gi,OUT=this.og&&!cm?.42:0;let u=(q-OUT)/1.15,I=im,kk=k,GG=G,x=0,y=0,r=0,sx=1,sy=1;
  if(q<OUT){I=this.og.i;kk=this.og.k;GG=GF[kk];const e=q/OUT;x=.045*Math.sin(Math.min(1,e*2.2)*Math.PI/2)*(1-e)-1.05*e*e*e;r=-3*e;sx=1+.10*e;sy=1-.06*e;y=GG.road?0:-.05*e*e}
  else{this.og=null;if(cm)u=1;const e=cl(u),bk=1+2.2*Math.pow(e-1,3)+1.2*Math.pow(e-1,2);x=1.05*(1-bk);r=-7*Math.sin(Math.PI*cl((u-.25)/.75))*(1-e*.4)*(1-cl(u-1));const s=Math.sin(cl((u-.55)/.8)*Math.PI*2)*.035*(1-cl((u-.55)/.8));sx=1+.10*(1-e)-s;sy=1-.06*(1-e)+s;if(!GG.road)y=.10*(1-e)*(1-e)}
  const iw=I.naturalWidth||1,ih=I.naturalHeight||1,w=Math.min(GG.w,F*(kk==='p125'?.80:.86))*W,h=w*ih/iw,sp=cm?0:1,m=GG.k||0,dl=this.dl;
  if(GG.road){y+=-.0030*Math.abs(Math.sin(t*9))*sp;r+=(.55*Math.sin(t*2.1)+.25*Math.sin(t*9))*sp;x+=.012*Math.sin(t*.8)*sp}else{y+=.021*m*Math.sin(t*1.5)*sp;r+=1.7*m*Math.sin(t*1.5-1.1)*sp;x+=.014*Math.sin(t*.7)*sp;sy*=1+.010*Math.sin(t*3)*sp}
  const X=(.5+x)*W,Y=(GG.y+y)*H;
  if(GG.road){g.fillStyle='rgba(4,6,14,.70)';g.beginPath();g.ellipse(X+w*.01,GG.y*H+H*.002,w*.47,H*.013,0,0,7);g.fill()}
  /* клубы из-под колёс и выхлоп */if(GG.road&&sp){dl.t-=dt;if(dl.t<0){dl.t=.085;dl.L.push({x:X+w*.40,y:GG.y*H-H*.008,t:0,r:W*rn(.007,.011),v:W*rn(.16,.26)})}dl.L=dl.L.filter(p=>p.t<.75);for(const p of dl.L){p.t+=dt;p.x+=p.v*dt;p.y-=H*.030*dt;const z=Math.min(1,p.t/.75),a=p.r*(1+1.7*z)*(1-z*z*z);g.fillStyle='#323C5C';g.beginPath();g.arc(p.x,p.y,a,0,7);g.fill();g.fillStyle='#5F6C92';g.beginPath();g.arc(p.x-a*.2,p.y-a*.25,a*.72,0,7);g.fill()}}
  /* штрихи скорости позади */if(sp)for(let i=0;i<7;i++){const z=(t*(1.1+GG.v*2.2)*(.8+i%3*.2)+i*.37)%1,L=w*(.10+.10*(i%3))*Math.sin(z*Math.PI)*Math.min(1.5,.5+GG.v*1.6),yy=(GG.road?GG.y-.03-.26*((i*.618)%1):GG.y-.12+.26*((i*.618)%1))*H;g.strokeStyle='#FFE9C4';g.globalAlpha=.75;g.lineWidth=H*.0034;g.lineCap='round';g.beginPath();g.moveTo(X+w*(.46+.28*z),yy);g.lineTo(X+w*(.46+.28*z)+L,yy);g.stroke();g.globalAlpha=1}
  g.save();g.translate(X,Y);g.rotate(r*Math.PI/180);g.scale(sx,sy);const ty=GG.road?-h:-h/2,ro=this.ro=(this.ro||0)+dt*sp;
  const dr=l=>{for(const[a,b,R0,z]of VT[kk])if((z==='w')===l){const R=R0*w,cx=(a-.5)*w,cy=ty+b*h;g.save();g.translate(cx,cy);g.lineCap='round';
    if(z==='w'){g.rotate(-ro*11);for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.strokeStyle='#171018';g.lineWidth=R*.30;g.beginPath();g.moveTo(0,0);g.lineTo(0,-R*.86);g.stroke();g.strokeStyle='#D9D3DA';g.lineWidth=R*.15;g.beginPath();g.moveTo(0,0);g.lineTo(0,-R*.86);g.stroke()}g.fillStyle='#171018';g.beginPath();g.arc(0,0,R*.26,0,7);g.fill();g.fillStyle='#FFB02E';g.beginPath();g.arc(0,0,R*.17,0,7);g.fill()}
    else{/* винт: смазанный круг, за каждой лопастью тает её след. K: насколько круг сжат ракурсом */const K=z==='o'?1:z==='h'?.075:.20,N=z==='h'?4:3,sp0=ro*(z==='h'?7.5:z==='o'?10:8.5),wd=z==='h'?w*.011:R*.17;if(z==='h')g.rotate(Math.PI/2);
     g.fillStyle='rgba(214,226,255,.13)';g.beginPath();g.ellipse(0,0,R*K,R,0,0,7);g.fill();g.strokeStyle='rgba(236,242,255,.42)';g.lineWidth=Math.max(1,w*.0022);g.stroke();
     const P2=(a,r)=>[Math.sin(a)*r*R*K,-Math.cos(a)*r*R];
     for(let i=0;i<N;i++){const A=sp0+i*Math.PI*2/N;for(let j=6;j>0;j--){g.fillStyle='rgba(226,234,255,'+(.17*(1-j/7)).toFixed(3)+')';g.beginPath();g.moveTo(0,0);for(let q=0;q<=3;q++)g.lineTo(...P2(A-(j-1+q/3)*.13,.97));g.fill()}}
     for(let i=0;i<N;i++){const A=sp0+i*Math.PI*2/N,[tx,ty2]=P2(A,.96),[mx2,my2]=P2(A,.12);for(const[c,q]of[['#120C1C',1],[Math.sin(A)>0?'#F6EEDC':'#C9BFB4',.52]]){g.strokeStyle=c;g.lineWidth=wd*q;g.beginPath();g.moveTo(mx2,my2);g.lineTo(tx,ty2);g.stroke()}const[ex,ey]=P2(A,.80);g.strokeStyle='#FFB02E';g.lineWidth=wd*.52;g.beginPath();g.moveTo(ex,ey);g.lineTo(tx,ty2);g.stroke()}
     const q=z==='h'?w*.012:R*.16;g.fillStyle='#120C1C';g.beginPath();g.arc(0,0,q,0,7);g.fill();g.fillStyle='#E9A23A';g.beginPath();g.arc(-q*.15,-q*.15,q*.58,0,7);g.fill()}g.restore()}};
  dr(false);g.drawImage(I,-w/2,ty,w,h);dr(true);g.restore();
  /* облака перед камерой пролетают ниже машины */if(!G.road)for(const[n,x,y,w]of[[0,.2,1.0,.46],[2,1.05,1.04,.54],[1,1.75,.97,.40]])cloud(n,run(x,1.0,2.4),y,w,'#2F3A5E','#1A2240','#56648E')},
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
/* ---------- Наборы: склад с конвейером. Все предметы раздела стоят на одной ленте, выбор товара подвозит нужный
   к середине. Лента разгоняется и тормозит как настоящая, предметы от этого чуть кренятся на краю дна ---------- */
/* группа: ширина в долях кадра, картинка, ширина предмета. Кейс всегда крупный: ×100 и ×1 000 это не горка мелких, а такие же кейсы
   рядом на ленте, а у ×1 000 ещё и стена на складе за ней. mn: соседи на ленте, rw: стена за лентой [низ y, ширина, шаг, темнота] */
const NB={'lednik-1':{w:.33,f:'lednik',s:.312},
 'lednik-3':{w:.33,f:'lednik',s:.312,mn:2,rw:[]},
 'lednik-5':{w:.33,f:'lednik',s:.312,mn:2,rw:[[.655,.255,.268,.50]]},
 first:{w:.30,f:'first',s:.278},materials:{w:.29,f:'materials',s:.270},emblem:{w:.25,f:'emblem',s:.232},mythic:{w:.30,f:'mythic',s:.276}};
const nbk=o=>{const k=/([\w-]+)\.webp/.exec(o[2])[1],n=o[4]||1;return k==='crate'?'lednik-'+n:k.replace('set-','')};
/* место каждой группы на ленте: между соседями одинаковый просвет */
{let x=0,p=null;for(const q of Object.values(NB)){if(p)x+=(p.w+q.w)/2+.115+((p.mn||0)+(q.mn||0))*.33;q.x=x;p=q}}
/* лента: дальний и ближний край, линия, где стоят предметы, сжатие дальнего края */
const LN=[.690,.792,.758,.90],lnx=(x,y)=>.5+x*(LN[3]+(1-LN[3])*(y-LN[0])/(LN[1]-LN[0]));
const sets={init(r){this.r=r;el(r,'<img class="sf bg on" src="'+P+'ceh.webp" alt="">');this.v=cv(r);this.v.c.setAttribute('role','img');this.d=cv(r);this.m=dots();this.I={};this.z=null;this.V=this.rz=this.rv=0},
 /* предмет один раз подсвечиваем под лампу: сверху тепло, книзу темнее. d: тот же предмет в тени склада */
 im(k){return this.I[k]||(this.I[k]=(()=>{const i=new Image(),o={rd:0};i.src=P+'g-'+k+'.webp';o.ok=i.decode().then(()=>{const mk=()=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;return[c,c.getContext('2d')]},[c,g]=mk(),w=c.width,h=c.height;g.drawImage(i,0,0);g.globalCompositeOperation='source-atop';const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(20,12,6,0)');a.addColorStop(.45,'rgba(14,10,8,.10)');a.addColorStop(1,'rgba(8,6,6,.46)');g.fillStyle=a;g.fillRect(0,0,w,h);for(const[x0,x1]of[[0,.16],[1,.84]]){const b=g.createLinearGradient(x0*w,0,x1*w,0);b.addColorStop(0,'rgba(8,6,6,.34)');b.addColorStop(1,'rgba(8,6,6,0)');g.fillStyle=b;g.fillRect(0,0,w,h)}
   const[d,e]=mk();e.drawImage(c,0,0);e.globalCompositeOperation='source-atop';e.fillStyle='rgba(9,7,7,.60)';e.fillRect(0,0,w,h);const[b2,f2]=mk();f2.drawImage(i,0,0);f2.globalCompositeOperation='source-in';f2.fillStyle='#0a0706';f2.fillRect(0,0,w,h);o.b=b2;o.c=c;o.d=d;o.k=h/w;o.rd=1;this.w=0},()=>0);return o})())},
 go(o){const k=nbk(o),B=NB[k];if(!B)return;this.v.c.setAttribute('aria-label',o[0]);this.nx=k;this.im(B.f).ok.then(()=>{if(this.nx!==k)return;this.r.style.setProperty('--mz',Math.min(1,fr()*.90/B.w));if(this.k===k)return;const far=this.z===null?1:Math.abs(B.x-this.z);this.k=k;this.w=0;
   if(calm.matches){this.z=B.x;this.V=0}else{if(this.z===null)this.z=B.x-.62;fx('belt',0,Math.min(1.9,.75+far*.7))}
   if(!this.pl){this.pl=1;['lednik','first','materials','emblem','mythic'].forEach((q,j)=>later(()=>this.im(q),500+j*200))}})},
 belt(g,W,H){const y0=LN[0]*H,y1=LN[1]*H,st=.030,a=((-this.z%st)+st)%st;g.save();for(let i=-20;i<=20;i++){const x=i*st+a,l=1-Math.min(1,Math.abs(x)*1.75),q=(d,y)=>lnx(x+d,y/H)*W,z=(d,e,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(q(d,y0),y0);g.lineTo(q(e,y0),y0);g.lineTo(q(e,y1),y1);g.lineTo(q(d,y1),y1);g.fill()};
   z(0,.0050,'rgba(0,0,0,'+(.34+.20*l).toFixed(3)+')');z(.0050,.0068,'rgba(255,214,160,'+(.05+.20*l).toFixed(3)+')')}g.restore()},
 tick(dt){if(!this.k||this.z===null)return;const D=Math.min(dt,.04),B=NB[this.k],d=B.x-this.z;let mv=0;
  if(!calm.matches){/* мотор: разгон, ровный ход, торможение точно к середине */const vd=Math.abs(d)<.020?d*6:Math.sign(d)*Math.min(1.5+Math.abs(d)*.8,Math.sqrt(2*2*Math.abs(d))),v0=this.V,n=vd-v0,A=(Math.sign(n)===Math.sign(d)?3.2+Math.abs(d)*1.2:4.6)*D;this.V+=Math.max(-A,Math.min(A,n));this.z+=this.V*D;if(Math.abs(d)<.0003&&Math.abs(this.V)<.003){this.z=B.x;this.V=0}
   const ac=(this.V-v0)/D;this.rv+=((ac*.0095-this.rz)*170-this.rv*9.5)*D;this.rz+=this.rv*D;mv=Math.abs(d)>.0003||Math.abs(this.V)>.002||Math.abs(this.rz)>.0004||Math.abs(this.rv)>.004;if(!mv)this.rz=this.rv=0}else this.z=B.x;
  const sz=this.v.c.clientWidth+'x'+this.v.c.clientHeight;
  if(mv||!this.w||this.cw!==sz){this.cw=sz;this.w=1;const[W,H]=this.v.fit(),g=this.v.g;g.imageSmoothingQuality='high';this.belt(g,W,H);
   const zero=(x,y,rx,ry,a)=>{g.save();g.globalAlpha=a;g.translate(x,y);g.scale(rx,ry);g.drawImage(puf('#000000'),-1.25,-1.25,2.5,2.5);g.restore()};
   /* число на воротах, будто нанесено краской */{const n=NB[this.k].f==='lednik'?{1:'×10',3:'×100',5:'×1 000'}[this.k.slice(-1)]:'';if(n){const a=sm(cl(1-Math.abs(d)*3));g.save();g.globalAlpha=.50*a;g.fillStyle='#FFC06A';g.font='800 '+(.115*H).toFixed(1)+'px Onest,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,.5*W,.335*H);g.restore()}}
   /* ряды на складе: дальние меньше и темнее, едут медленнее ленты */
   for(const q of Object.values(NB)){if(!q.rw||!q.rw.length)continue;const i=this.im(q.f);if(!i.rd)continue;for(const[y0,wd,st,dk]of q.rw){const u=(q.x-this.z)*(.45+wd*2),w=wd*W,h=w*i.k;if(Math.abs(u)>1.5)continue;for(let k=-3;k<3;k++){const o=k+.5,x=(.5+u+o*st)*W;if(x<-w||x>W+w)continue;zero(x,y0*H,w*.62,w*.05,.8);/* у ворот один ярус, по бокам два: число остаётся на виду */for(let j=Math.abs(o)>1?1:0;j>=0;j--){const y=y0*H-j*h*.965,sh=j*.006*W*(k&1?1:-1);g.drawImage(i.c,x-w/2+sh,y-h,w,h);g.save();g.globalAlpha=dk+j*.14;g.drawImage(i.b,x-w/2+sh,y-h,w,h);g.restore()}}}}
   for(const q of Object.values(NB)){const i=this.im(q.f);if(!i.rd)continue;const m=q.mn||0;for(let k=-m;k<=m;k++){const u=q.x-this.z+k*q.s*1.05;if(Math.abs(u)>.62+q.s/2)continue;const s=lnx(1,LN[2])-.5,X=(.5+u*s)*W,near=sm(cl(1.25-Math.abs(u)*3.1)),by=LN[2]*H,jt=mv?Math.sin(this.z*230+u*9)*Math.min(1,Math.abs(this.V))*.0007*H:0,w=q.s*W,h=w*i.k,R=w/2;
    /* тень лежит на ленте */g.save();g.beginPath();g.rect(0,LN[0]*H,W,(LN[1]-LN[0])*H);g.clip();for(const[sx,sy,a,dy]of[[1.30,.22,.62,-.012],[1.10,.12,.85,-.006],[1.02,.045,.95,-.001]])zero(X,by+dy*W,R*sx,R*sy,a);g.restore();
    /* предмет чуть кренится вокруг края дна */const e=(this.rz>0?1:-1)*R*.96;g.save();g.translate(X+e,by+jt);g.rotate(this.rz);g.translate(-e,0);if(near<1)g.drawImage(i.d,-R,-h,w,h);if(near>0){g.globalAlpha=near;g.drawImage(i.c,-R,-h,w,h)}g.restore()}}}
  /* пылинки в свете лампы */const[w,h]=this.d.fit(),f=this.d.g;if(!calm.matches){if(Math.random()<D*7)this.m.add({x:rn(.33,.67),y:rn(.14,.60),vx:rn(-.006,.006),vy:rn(.004,.014),l:rn(4,7),r:rn(.6,1.5),a:rn(.10,.34),c:'#ffe3bd'});this.m.draw(f,w,h,D)}}};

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
 go(o){const id=/mira-(\w+)/.exec(o[2])[1];this.c.setAttribute('aria-label',o[0]);this.h=Math.min(mob()?.80:o[3]/100,fr()*1.03*1.7775*1.5);this.ft=mob()?.885:.893;this.nx=id;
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
