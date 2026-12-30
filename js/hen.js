/* Курица для раздела ПП: одна виниловая фигурка на все количества.
   10 000–90 000: звёзды по одной; от 100 000: пиксельные очки и огонь; от 500 000 подпалена, от 700 000 уголь; 1 000 000: рассыпается в пепел, собирается из искр и получает корону.
   Облик: картинки assets/sceny/hen-*.webp в одной позе, поверх них зрачки, веки, звёзды и живой огонь.
   Hen(canvas).set(тысяч ПП, сразу ли); .tick(dt) рисует кадр */
window.Hen=(()=>{
'use strict';
const {sin,cos,min,max,abs,PI:pi,sqrt,exp}=Math;
const clamp=x=>min(1,max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),smooth=(a,b,x)=>ease((x-a)/(b-a)),bump=x=>exp(-x*x);
/* место фигурки в квадрате 180×180 (начало в 13.5): ступни на 144, середина на 76. Глаза в долях картинки: x, y, радиус */
const BX=76,BY=144,BH=/*BH*/132,EY=/*EY*/[[.3281,.3036,.0874],[.6318,.3049,.0874]],HD=/*HD*/[.5,.19];

/* ---------- огонь: один маленький холст WebGL на всё ---------- */
const FS=`precision highp float;varying vec2 v;uniform float t,s,f;
float h(float n){return fract(sin(n*91.7+f*13.1)*43758.5);}
/* каждый язык: свой ритм, тянется вверх, изгибается и опадает. Низ скруглён, как у костра на круглом полу */
void main(){float x=v.x,D=0.,Y=0.;
 float y=v.y-mix(.115,.080,f)-mix(.03,.10,f)*x*x*(f>.5?1.:-1.);
 for(int i=0;i<11;i++){float k=float(i),u=(k-5.)/5.,a=h(k),b=h(k+20.);
  float q=t*(.62+.34*a)+b*9.,z=fract(q),n=floor(q);
  float e=sin(3.1416*pow(z,.75));float g=.62+.38*sin(t*(1.7+a)+b*6.28);
  float edge=mix(.80+.42*abs(u)-.38*u*u*u*u,1.-.62*u*u,f);
  float H=mix((.12+.70*s)*(.60+.40*mix(e,g,.5))*(.74+.42*a),(.07+.13*s)*(.45+.55*g)*(.65+.7*a),f)*edge;
  float cx=u*mix(.60+.10*s,.54,f)+(a-.5)*.07,p=clamp(y/H,0.,1.);
  cx+=-u*.13*p*p*(1.-f)+sin(y*mix(7.,14.,f)-t*(3.1+a)+b*6.28)*mix(.055,.03,f)*p;
  float w=mix(.165,.115,f)*(.8+.4*b)*pow(1.-p,.72)*(1.+.35*p);
  float d=y>H?-1.:1.-pow(abs(x-cx)/max(w,.0001),1.7);
  if(y<0.)d-=y*y/(w*w*.30);
  float o=clamp(.5+.5*(d-D)/.34,0.,1.);Y=mix(Y,1.-p,o*step(-.4,d));D=mix(D,d,o)+.34*o*(1.-o)*step(.0,D+d);}
 float A=smoothstep(0.,.10,D)*mix(1.,smoothstep(-.035,.075,y),f);
 float m=clamp(D*.62+Y*.55-.18,0.,1.);
 vec3 c=mix(vec3(.86,.17,.03),vec3(1.,.42,.05),smoothstep(.05,.34,m));
 c=mix(c,vec3(1.,.66,.12),smoothstep(.36,.62,m));c=mix(c,vec3(1.,.85,.38),smoothstep(.66,.95,m));
 gl_FragColor=vec4(c*A,A);}`;
let GL=null;const gl=()=>{if(GL!==null)return GL;try{const k=document.createElement('canvas');k.width=k.height=384;const g=k.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g)return GL=0;
 const sh=(T,s)=>{const x=g.createShader(T);g.shaderSource(x,s);g.compileShader(x);return x},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,a.y*.5+.5);gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return GL=0;
 g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 k.addEventListener('webglcontextlost',()=>{GL=null});return GL={k,g,u:n=>g.getUniformLocation(p,n)}}catch(e){return GL=0}};
function fire(c,t,st,front){if(st<=.02||front&&st<1.6)return;const G=gl();if(!G)return;const g=G.g,s=front?clamp((st-1.6)/5):clamp(st/6.6);g.uniform1f(G.u('t'),t);g.uniform1f(G.u('s'),s);g.uniform1f(G.u('f'),front?1:0);g.clear(16384);g.drawArrays(g.TRIANGLES,0,3);
 c.save();c.globalAlpha*=clamp(st*1.6)*(front?clamp((st-1.6)*5):1);const w=front?142:156;c.drawImage(G.k,BX-w/2,front?13:-7,w,front?142:156);c.restore()}

function hen(c,I,o){
const time=o.F||0,main=c,t=o.m,e=.3+((t%11.55)+11.55)%11.55,stage=time>=14.5?0:o.st;
const alpha=x=>c.globalAlpha*=clamp(x);
c.save();c.clearRect(0,0,180,180);c.translate(13.5,13.5);if(o.hy||o.sq){const q=o.sq||0;c.translate(BX,BY-(o.hy||0));c.scale(1+q*.8,1-q);c.translate(-BX,-BY)}c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
let layer;const layerStart=()=>{layer=hen.layer||(hen.layer=document.createElement('canvas'));if(layer.width!==main.canvas.width)layer.width=layer.height=main.canvas.width;c=layer.getContext('2d');c.save();const r=layer.width/180;c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,180,180);c.translate(13.5,13.5);c.imageSmoothingQuality='high'},layerEnd=()=>{c.restore();c=main;c.drawImage(layer,-13.5,-13.5,180,180)};
/* движение: дышит, изредка наклоняет голову, моргает, пружинит */
let blink=0;for(const b of[.87,2.24,4.46,6.12,7.53,9.71,10.48]){const x=e-b;blink=max(blink,smooth(-.11,-.013,x)*(1-smooth(.019,.19,x)))}
if(time>=14.5)blink=max(blink,1-smooth(17.15,17.5,time));
const gl_=(b,w=.5)=>bump((e-b)/w),crane=gl_(1.3)-.8*gl_(3.1)+.9*gl_(5)-gl_(6.6)*.6-.8*gl_(9),alert=gl_(4.98,.34)+gl_(8.95,.45)*.5;
const breath=sin(t*2.6),coal=smooth(6.7,7.9,stage),toast=smooth(4.4,5.6,stage),co=o.co||0,flap=o.fl||0;
/* звёзды идут по наклонной орбите: сверху проходят за курицей, снизу перед ней */
function stars(front){const P=o.Ps,n=clamp((P-.07)/.515/8)*8+1;
for(let j=0;j<9;j++){const an=(o.o||0)-.9+j*2*pi/n,fz=sin(an);if(fz>0!==front)continue;const x=BX+71*cos(an),y=72+50*fz,r=10.5*(1+.17*fz);
 const p=smooth(j*.515-.34,j*.515+.074,P),q=smooth(4.21+.026*j,4.91+.023*j,P),k=p*(1+.117*sin(pi*p)**2)*(1-q);if(k<.0005)continue;
 const far=(1-p)*.55,xr=x+(x-BX)*far+(BX-x)*q,yr=y+(y-72)*far+1.1*cos(t*3.13+j)+(104-y)*q,R=k*r*1.18;
 c.save();c.translate(xr,yr);c.rotate(.10*sin(t*1.9+j*.78)+.64*(1-p)+(x>BX?1:-1)*2.6*q);c.drawImage(I.zvezda,-R,-R,R*2,R*2);c.restore()}}
const box=im=>{const h=BH*(im.k||1),w=h*im.width/im.height;return[BX-w*(im.cx||.5),BY-h,w,h]};
const put=im=>c.drawImage(im,...box(im));
/* веко и зрачки поверх белых глаз */
function eyes(){const[x0,y0,w,h]=box(I.obychnaya);
 EY.forEach(([ex,ey,er],i)=>{const x=x0+ex*w,y=y0+ey*h,r=er*w,side=i?1:-1,lw=(o.lw||0);
  let gx=-side*.10+.46*crane*(1-lw)+(o.lx||0)*.50*lw,gy=.05-.30*gl_(3.1)+.34*gl_(6.6)+.02*sin(t*2.8);gy=gy*(1-lw)+(o.ly||0)*.50*lw;const m=Math.hypot(gx,gy);if(m>.56){gx*=.56/m;gy*=.56/m}
  const R=r*(.30-.05*alert-.07*toast);
  c.save();c.beginPath();c.arc(x,y,r*.985,0,7);c.clip();
  const px=x+gx*r,py=y+gy*r,g=c.createRadialGradient(px,py-R*.2,0,px,py,R);g.addColorStop(0,'#1d1613');g.addColorStop(.9,'#0b0807');g.addColorStop(1,'#0b0807');c.fillStyle=g;c.beginPath();c.arc(px,py,R,0,7);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(px-R*.32,py-R*.36,R*.24,0,7);c.fill();
  c.restore();c.save();c.beginPath();c.arc(x,y,r*1.07,0,7);c.clip();/* веко накрывает глаз целиком, вместе с краем */
  if(blink>.01){const yb=y-r*1.07+blink*r*2.2,l=c.createLinearGradient(0,y-r,0,y+r),k=coal>.5;l.addColorStop(0,k?'#3a3431':'#f79a2c');l.addColorStop(1,k?'#1f1b1a':'#dd7410');c.fillStyle=l;c.beginPath();c.moveTo(x-r*1.1,y-r*1.1);c.lineTo(x+r*1.1,y-r*1.1);c.lineTo(x+r*1.1,yb-r*.22*(1-blink));c.quadraticCurveTo(x,yb+r*.22*(1-blink),x-r*1.1,yb-r*.22*(1-blink));c.closePath();c.fill();c.strokeStyle=k?'#0f0c0b':'#8a3f08';c.lineWidth=r*.07;c.stroke()}
  c.restore()})}
/* пиксельные очки опускаются сверху и садятся на глаза */
function specs(){const g=clamp(o.gl),q=1-(1-g)*(1-g),[x0,y0,w,h]=box(I.obychnaya),W=w*/*OW*/.84,H=W*I.ochki.height/I.ochki.width;c.save();alpha(g*4);c.drawImage(I.ochki,BX-W/2+/*OX*/0,y0+h*/*OY*/.30-H/2-46*(1-q),W,H);c.restore()}
/* корона на миллион: надета на голову вокруг гребешка, качается вместе с ней */
function crown(){const[x0,y0,w,h]=box(I.obychnaya),W=w*/*KW*/.42,H=W*I.korona.height/I.korona.width;c.save();alpha(o.cr*4);c.translate(x0+HD[0]*w,y0+HD[1]*h-(o.cy||0));c.rotate(.02*sin(t*2.4));c.drawImage(I.korona,-W/2,-H,W,H);c.restore()}
function bird(){c.save();c.translate(BX,BY);c.scale(1-.006*breath+.05*flap,1+.009*breath-.03*flap);c.rotate(.012*sin(t*1.5)+.022*crane*(1-(o.lw||0))+.016*(o.lx||0)*(o.lw||0));c.transform(1,0,-.018*crane,1,0,0);c.translate(-BX,-BY);
 if(co<1){put(I.obychnaya);if(toast){c.save();alpha(toast);put(I.podpalennaya);c.restore()}
  if(coal){c.save();alpha(coal);put(I.ugol);c.restore();c.save();c.globalCompositeOperation='lighter';alpha(coal*(.30+.30*sin(t*2.1)+.14*sin(t*5.3)));put(I.zhar);c.restore()}
  eyes();if(o.gl>.002)specs()}
 if(co>0){c.save();alpha(co);put(I.kruto);c.restore()}
 if(o.cr>.002)crown();c.restore()}
if(o.bo){bird();c.restore();return}
const reset=time>=14.5,orb=o.Ps>-.42&&o.Ps<4.96;if(orb)stars(false);
const sink=smooth(11.95,12.87,time),flame=f=>{if(reset||time>12.86||stage<=0)return;c.save();c.translate(BX,BY);c.scale(1-.14*sink,1-.88*sink);c.translate(-BX,-BY);alpha(1-sink);fire(c,t,stage,f);c.restore()};
flame(false);
function ridge(x){return .041*sin(x*.164)+.018*cos(.57*x)+.011*sin(1.38*x)+.007*cos(3.1*x)}
function grains(){
 let seed=976,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function sample(at){
  const cv=document.createElement('canvas');
  cv.width=cv.height=360;let sc=cv.getContext('2d');sc.scale(2,2);hen(sc,I,{m:o.m,Ps:-1,st:at===14?9:0,F:at===14?0:15,bo:1,cr:0});
  let a=sc.getImageData(0,0,360,360).data,out=[];
  for(let j=1;j<152;j+=1.94)for(let i=1;i<152;i+=1.94){
   let x=i+rand()*1.5,y=j+rand()*1.5;
   if(a[4*(360*Math.floor(27+y*2)+Math.floor(27+x*2))+3]>122)out.push({x,y,d:y/150+ridge(x)})
  }
  return out
 }
 let src=sample(14),dst=sample(15),list=[];
 for(let i=0;i<src.length;i++){
  let h=1-sqrt(1-(i+rand())/src.length),s=rand()*2-1;
  let x=77+63*s*(1-h),y=144-36*h+1.6*cos(.18*x)+.82*sin(.47*x)+rand()*2-1;
  let depth=rand()*.63+h*.4-.13*s-.095*cos(.18*x);
  list.push({a:src[i],b:dst[Math.floor(i*dst.length/src.length)],x,y,
   hue:Math.floor(clamp(depth)*5.99),r:.84+rand()**1.5*1.14,w:rand()*2-1,spin:rand()*6.28,coal:rand()<.023})
 }
 return list
}
if(time<12.15||time>17.31)bird();
else{
 let particles=hen.dust||(hen.dust=grains()),front=reset?(17.12-time)/1.21:(time-12.15)/1.21;
 function mask(d){
  c.beginPath();c.moveTo(-14,170);
  for(let x=-14;x<=168;x+=.5)c.lineTo(x,150*(front-ridge(x))+d);
  c.lineTo(168,170);c.closePath()
 }
 if(front<1.08){
  layerStart();c.save();mask(0);c.clip();bird();c.restore();
  c.save();c.globalCompositeOperation="source-atop";
  for(let [width,col] of [[9,reset?'#ffab2444':'#e6491744'],[4,reset?'#ffd24eaa':'#ff793379'],[1.6,'#ffe595de']]){
   mask(width);c.rect(170,-20,-190,200);c.fillStyle=col;c.fill('evenodd')
  }
  c.restore();layerEnd()
 }
 let colors=['#211c24','#352f38','#4d444a','#645a5b','#90817a','#c2b1a2','#ee5721','#ff9d29','#ffdf77','#fff1b1'];
 let groups=colors.map(()=>new Path2D());
 for(let q of particles){
  let p=reset?q.b:q.a,u=clamp((front-p.d+.025)*1.21/(.86+.15*q.w));if(!u)continue;
  let k=ease(u),f=sin(pi*u)**2,dx=reset?-1:1;
  let x=p.x+(q.x-p.x)*k+f*(16*q.w+dx*8*sin(5*u+p.y*.05+q.spin*.33)),
      y=p.y+(q.y-p.y)*k*k-f*(5+q.w*8+4*sin(4*u+q.spin));
  let r=q.r*smooth(0,.055,u)*(1.23-.45*f-.24*k),a=q.spin+dx*q.w*7*k,
      v=r*cos(a),w=r*sin(a);
  let idx=q.hue;
  if(q.coal)idx=6+Math.floor(1.48+1.45*sin(time*6+q.spin));
  if(reset){let heat=clamp((.88+.12*q.w-u)*1.5);idx=Math.round(q.hue+(9-q.hue)*heat);}
  let path=groups[idx];path.moveTo(x-v,y-w);path.lineTo(x+w*.82-v*.25,y-v*.82-w*.25);path.lineTo(x+v*1.2,y+w*1.2);path.lineTo(x-w,y+v);path.closePath()
 }
 groups.forEach((g,i)=>{c.fillStyle=colors[i];c.fill(g)})
}
flame(true);if(orb)stars(true);
c.restore()}

const NM=['obychnaya','podpalennaya','ugol','zhar','kruto','ochki','korona','zvezda'];let IM=null;
const load=()=>IM||(IM=Promise.all(NM.map(n=>{const i=new Image;i.src='assets/sceny/hen-'+n+'.webp';return i.decode().then(()=>[n,i])})).then(a=>Object.fromEntries(a)).catch(e=>{IM=null;throw e}));
const Hen_=cv=>{const c=cv.getContext('2d'),o={m:1.9,Ps:-.45,st:0,F:0,cr:0,gl:0,co:0,o:0,hy:0,sq:0,fl:0,lx:0,ly:0,lw:0},T={Ps:-.45,st:0,ml:0};let im=null,sp=1,v=0,hold=0,J=-1,JA=8,sv=0,ct=0,ev=()=>0;load().then(a=>im=a).catch(()=>0);
 const near=(a,b,s)=>a<b?Math.min(b,a+s):Math.max(b,a-s);
 /* прыжок: присела, взлетела, приземлилась и спружинила. Корона падает сверху и дважды подскакивает */
 const body=d=>{if(J>=0){J+=d;const u=(J-.10)/.40;if(u<0)o.sq=.11*Math.sin(J/.10*Math.PI/2);else if(u<1){o.hy=JA*4*u*(1-u);o.sq=.11*(1-u*9)*(u<.11)-.05*Math.sin(Math.PI*u);o.fl=.62*Math.sin(Math.PI*Math.min(1,u*1.05))*(.65+.35*Math.cos(u*19))}else{J=-1;o.hy=o.fl=0;sv=2.7}}
  else{sv+=(-430*o.sq-17*sv)*d;o.sq+=sv*d;if(Math.abs(o.sq)+Math.abs(sv)<.002)o.sq=sv=0}};
 const cap=d=>{const a=ct;ct+=d;const F=.42;if(ct<F){const u=ct/F;o.cy=44*(1-u*u);o.cr=Math.min(1,ct*5)}else{if(a<F){sv=2.1;ev('crown')}o.cr=1;const b=ct-F;o.cy=b<.26?6*4*(b/.26)*(1-b/.26):b<.42?1.8*4*((b-.26)/.16)*(1-(b-.26)/.16):0}};
 return{rdy:load,on(f){ev=f},get film(){return o.F>0},get up(){return o.hy},hop(a=7){if(!o.F&&J<0){JA=a;J=0}},
  /* взгляд: x и y от -1 до 1, w насколько курица увлечена */
  look(x,y,w){o.lx=x;o.ly=y;o.lw=w},
  set(k,now){const w=v;v=k;T.ml=k>=1000;T.st=k>=1000?9:k>=100?Math.min(8.6,k/100*.955):0;T.Ps=k>=100?5.2:(k/10-1)*.515+.12;T.gl=k>=100&&k<500?1:0;hold=0;sp=1;
   if(o.F){o.F=0;o.st=0;o.Ps=-.45;hen.dust=null}if(!T.ml||o.cr)o.cr=0;ct=0;o.cy=0;if(T.ml&&T.dn)o.Ps=4.21;
   if(now){Object.assign(o,{gl:T.gl,co:T.gl,Ps:T.ml?4.21:T.Ps,st:T.ml?0:T.st,cr:T.ml?1:0,hy:0,sq:0});ct=9;T.dn=T.ml}else{T.dn=0;if(w)this.hop(k>w?9:6)}},
  /* неподвижный кадр для картинок товаров: взгляд прямо, звёзды стоят симметрично */
  still(k){const n=k>=100?9:k/10;o.m=7.7;if(k>=1000)o.Ps=-.45;o.o=.9+(n<2?-.62:Math.PI/n-Math.PI/2);o.lw=1;o.lx=0;o.ly=0},
  size(px){const S=Math.max(300,Math.min(1200,Math.round(px)));if(cv.width!==S||cv.height!==S){cv.width=cv.height=S}},
  tick(dt){if(!im)return;const d=Math.min(dt,.05);
   if(o.F){o.F+=d*(o.F>13.4&&o.F<14.5?1.6:1);sp=o.F<14.5?Math.max(0,sp-d*4):smooth(17.05,17.7,o.F);if(o.F>=17.75){o.F=0;o.st=0;o.Ps=-.4;T.dn=1;sp=1;hen.dust=null}}
   else if(T.dn){if(d)cap(d);if(ct>.7)o.Ps=near(o.Ps,4.21,d*3)}
   else{const up=T.st>0;if(up){o.Ps=near(o.Ps,5.2,d*4.4);if(o.Ps>4.5){const a=o.st;o.st=near(o.st,T.st,d*3.2);if(Math.floor(o.st)>Math.floor(a))ev('fire',Math.floor(o.st))}}else{o.st=near(o.st,0,d*9);if(!o.st){const a=Math.ceil((o.Ps-.07)/.515);o.Ps=o.Ps>T.Ps+1?near(o.Ps,T.Ps,d*9):near(o.Ps,T.Ps,d*2.6);const b=Math.ceil((o.Ps-.07)/.515);if(b>a)ev('star',b)}}
    if(T.ml&&o.st>=9){hold+=d;if(hold>.7)sp=Math.max(0,sp-d*2.4);if(sp<=0){hen.dust=null;o.F=12;ev('ash')}}}
   /* очки сели: курица подпрыгивает и складывает крылья. Снимает в обратном порядке */
   if(T.gl){if(o.st>.6)o.gl=near(o.gl,1,d*1.7);if(o.gl>=1){if(!o.co&&!o.F)this.hop(6);o.co=near(o.co,1,d*6)}}else{o.co=near(o.co,0,d*7);if(!o.co)o.gl=near(o.gl,0,d*4)}
   if(!o.F)body(d);else o.hy=o.sq=o.fl=0;
   o.m+=d*sp;o.o+=d*.42;c.setTransform(cv.width/180,0,0,cv.width/180,0,0);hen(c,im,o)}}};
Hen_.load=load;return Hen_})();
