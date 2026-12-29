/* RYVE ARENA: объёмные наборы. Каждый ящик собран из деталей со скруглёнными кромками: корпус, крышка, уголки, замки, петли, ручки.
   Sc5(холст): .draw([{k,x,y,s,h,q,ry,rz}]) рисует предметы и их отражение в мокром полу. k: crate, set-first, set-materials, set-mythic, set-emblem.
   x и y задают точку на полу в долях сцены, s высота предмета в долях высоты сцены, h насколько он выше пола, q сжатие при ударе. Нужен WebGL2. */
window.Sc5=(()=>{
'use strict';
const PH=.33,cl=Sc3.cl;
/* ---------- детали ---------- */
/* брусок: центр, размеры, радиус кромки, материал, поворот вокруг Z */
const B=(c,s,r,m,o={})=>({c,h:s.map(x=>x/2),r:Math.min(r,Math.min(...s)/2*.98),m,...o});
/* зеркало влево-вправо и вперёд-назад */
const mx=l=>l.flatMap(p=>[p,{...p,c:[-p.c[0],p.c[1],p.c[2]],t:-(p.t||0)}]),mz=l=>l.flatMap(p=>[p,{...p,c:[p.c[0],p.c[1],-p.c[2]]}]);
/* 0 основной цвет, 1 второй цвет, 2 тёмный металл, 3 резина, 4 светлый металл, 5 тёмная вставка */
const M={
 crate(){const W=2.0,D=1.24,H=.80,y0=.10,L=.34,l=[];
  l.push(B([0,y0+H/2,0],[W-.10,H,D-.10],.024,0),B([0,y0+H+.02,0],[W-.16,.05,D-.16],.01,5),B([0,y0+H+.022+L/2,0],[W-.08,L+.02,D-.08],.10,0),B([0,y0+H+.012+L*.3,0],[W-.08,L*.6,D-.08],.022,0));
  /* рёбра спереди и сзади */
  l.push(...mz([-.66,-.44,-.22,0,.22,.44,.66].map(x=>B([x,y0+.33,D/2-.045],[.13,.56,.07],.025,0))));
  /* жёлтые столбы по углам и дуги через крышку */
  l.push(...mx(mz([B([W/2-.10,y0+H/2,D/2-.09],[.24,H+.02,.22],.045,1),B([W/2-.10,y0+.13,D/2-.075],[.27,.20,.25],.05,2)])));
  l.push(...mx([B([W/2-.12,y0+H+.05+L/2,0],[.22,L+.035,D],.105,1)]));
  l.push(...mx(mz([B([W/2-.12,y0+.52,D/2+.022],[.13,.24,.03],.012,5)])));
  /* замки */
  l.push(...mz([B([0,y0+H+.02,D/2+.01],[.34,.34,.10],.035,1),B([0,y0+H-.03,D/2+.065],[.17,.20,.06],.025,2),B([0,y0+H-.17,D/2+.045],[.22,.09,.10],.03,1)]));
  l.push(...mx(mz([B([.47,y0+H+.01,D/2+.005],[.13,.30,.08],.028,1),B([.47,y0+H+.02,D/2+.05],[.07,.17,.04],.015,4),B([.47,y0+H-.17,D/2+.01],[.15,.07,.08],.02,2)])));
  /* торцы: рама и две перекладины */
  l.push(...mx([B([W/2-.02,y0+.40,0],[.06,.62,.74],.02,5),B([W/2+.015,y0+.60,0],[.07,.07,.72],.034,1),B([W/2+.015,y0+.40,0],[.07,.07,.72],.034,1),B([W/2+.015,y0+.20,0],[.07,.07,.72],.034,1),B([W/2-.02,y0+H+.21,0],[.05,.14,.52],.02,1)]));
  /* ножки */
  l.push(...mx(mz([B([W/2-.24,.055,D/2-.20],[.30,.11,.24],.035,3)])));
  l.push({hex:1,c:[0,y0+H+.045+L,0],m:1});return{l,em:{at:[0,y0+H+.045+L+.024,0],s:[.98,.98],ax:'y',i:0}}},
 'set-first'(){const W=2.0,D=1.14,H=.74,y0=.05,L=.32,l=[];
  l.push(B([0,y0+H/2,0],[W-.08,H,D-.08],.024,0),B([0,y0+H+.02,0],[W-.12,.05,D-.12],.01,5),B([0,y0+H+.022+L/2,0],[W-.08,L+.02,D-.08],.09,0),B([0,y0+H+.012+L*.3,0],[W-.08,L*.6,D-.08],.022,0));
  /* панели с утоплением */
  l.push(...mz([B([0,y0+.36,D/2-.035],[1.36,.46,.035],.016,0)]),...mx([B([W/2-.035,y0+.36,0],[.035,.46,.62],.016,0)]),B([0,y0+H+.045+L+.004,0],[1.36,.03,.62],.013,0));
  /* бронзовый пояс и уголки */
  l.push(...mz([B([0,y0+H-.045,D/2-.03],[W-.36,.07,.06],.02,1),B([0,y0+H+.095,D/2-.03],[W-.36,.07,.06],.02,1)]),...mx([B([W/2-.03,y0+H-.045,0],[.06,.07,D-.36],.02,1),B([W/2-.03,y0+H+.095,0],[.06,.07,D-.36],.02,1)]));
  l.push(...mx(mz([B([W/2-.105,y0+.125,D/2-.105],[.27,.27,.27],.055,1),B([W/2-.105,y0+H+.045+L-.115,D/2-.105],[.27,.27,.27],.075,1),B([W/2-.07,y0+H/2+.08,D/2-.07],[.14,H-.2,.14],.05,0)])));
  /* замки и ручка */
  l.push(...mx(mz([B([.52,y0+H+.01,D/2+.005],[.17,.36,.07],.025,2),B([.52,y0+H+.07,D/2+.045],[.10,.18,.045],.018,3),B([.52,y0+H-.13,D/2+.04],[.12,.06,.05],.018,4)])));
  l.push(...mx([B([W/2+.005,y0+.50,0],[.07,.30,.42],.03,2),B([W/2+.055,y0+.52,0],[.07,.07,.36],.033,3)]));
  l.push(...mx(mz([B([W/2-.24,.03,D/2-.22],[.24,.06,.2],.025,3)])));
  return{l,em:{at:[0,y0+.355,D/2-.014],s:[.40,.40],ax:'z',i:1}}},
 'set-materials'(){const W=1.96,D=1.18,H=.76,y0=.05,L=.34,l=[];
  l.push(B([0,y0+H/2,0],[W-.10,H,D-.10],.024,0),B([0,y0+H+.02,0],[W-.14,.05,D-.14],.01,5),B([0,y0+H+.022+L/2,0],[W-.10,L+.02,D-.10],.12,0),B([0,y0+H+.012+L*.3,0],[W-.10,L*.6,D-.10],.022,0));
  l.push(...mz([B([0,y0+H-.035,D/2-.035],[W-.06,.10,.07],.03,0),B([0,y0+H+.10,D/2-.035],[W-.06,.10,.07],.03,0),B([0,y0+.07,D/2-.035],[W-.06,.12,.07],.03,0)]),...mx([B([W/2-.035,y0+H-.035,0],[.07,.10,D-.06],.03,0),B([W/2-.035,y0+H+.10,0],[.07,.10,D-.06],.03,0),B([W/2-.035,y0+.07,0],[.07,.12,D-.06],.03,0)]));
  /* ремни через весь ящик */
  l.push(...mx([B([.60,y0+H+.045+L/2,0],[.17,L+.03,D-.05],.125,1),...mz([B([.60,y0+H/2,D/2-.03],[.17,H-.02,.05],.02,1),B([.60,y0+H+.01,D/2+.02],[.21,.24,.07],.025,2),B([.60,y0+H+.03,D/2+.06],[.11,.12,.04],.016,4)])]));
  l.push(...mz([B([0,y0+H+.01,D/2+.012],[.24,.22,.06],.03,0),B([0,y0+H-.02,D/2+.045],[.10,.12,.04],.018,2)]));
  l.push(...mx(mz([B([W/2-.09,y0+H/2-.02,D/2-.09],[.20,H-.10,.20],.06,0)])));
  l.push(...mx([B([W/2-.015,y0+.44,0],[.06,.12,.52],.025,2),B([W/2+.035,y0+.40,0],[.06,.08,.40],.028,3)]));
  l.push(...mx(mz([B([W/2-.24,.03,D/2-.22],[.26,.06,.22],.025,3)])));
  return{l,em:{at:[0,y0+.38,D/2-.048],s:[.50,.42],ax:'z',i:2}}},
 'set-mythic'(){const W=2.0,D=1.18,H=.74,y0=.06,L=.34,l=[];
  l.push(B([0,y0+H/2,0],[W-.10,H,D-.10],.024,0),B([0,y0+H+.02,0],[W-.12,.05,D-.12],.01,5),B([0,y0+H+.022+L/2,0],[W-.10,L+.02,D-.10],.12,0),B([0,y0+H+.012+L*.3,0],[W-.10,L*.6,D-.10],.022,0));
  l.push(...mz([B([0,y0+.33,D/2-.045],[1.20,.44,.05],.022,0),B([0,y0+H+.045+.17,D/2-.045],[1.10,.16,.05],.022,0)]),B([0,y0+H+.045+L+.004,0],[1.24,.035,.66],.015,0),...mz([B([0,y0+H+.045+L+.012,.24],[.9,.03,.05],.012,5)]));
  /* броня по углам */
  l.push(...mx(mz([B([W/2-.13,y0+.15,D/2-.12],[.34,.32,.32],.075,2),B([W/2-.13,y0+H+.045+L-.12,D/2-.12],[.34,.30,.32],.095,2),B([W/2-.09,y0+.45,D/2-.085],[.18,.34,.18],.05,2),B([W/2-.15,y0+.30,D/2+.035],[.17,.045,.03],.012,4)])));
  /* большой замок с ручкой */
  l.push(...mz([B([0,y0+H+.03,D/2-.005],[.52,.36,.09],.04,2),B([0,y0+H+.12,D/2+.05],[.36,.07,.06],.028,3),B([0,y0+H-.08,D/2+.045],[.36,.07,.05],.024,3),...[-.165,.165].map(x=>B([x,y0+H+.02,D/2+.05],[.06,.26,.055],.024,3)),B([0,y0+H+.02,D/2+.045],[.12,.10,.05],.02,1)]));
  l.push(...mx([B([W/2-.01,y0+.52,0],[.09,.28,.46],.035,2),B([W/2+.05,y0+.54,0],[.07,.08,.38],.034,3)]));
  l.push(...mx(mz([B([W/2-.26,.035,D/2-.22],[.28,.07,.24],.03,3)])));
  return{l,em:{at:[0,y0+.32,D/2-.018],s:[.62,.36],ax:'z',i:3}}}};
/* палитры: цвет, металл, шероховатость */
const C=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const PAL={crate:[['#26242B',.1,.42],['#E9A60F',.15,.34],['#3A3533',.85,.42],['#141316',0,.72],['#C9C3B6',1,.28],['#0C0B0E',0,.7]],
 'set-first':[['#C9CFD8',.1,.36],['#B0713C',.95,.34],['#33353B',.8,.4],['#17181B',0,.68],['#C5C9CF',1,.26],['#101115',0,.7]],
 'set-materials':[['#A67A41',.05,.50],['#5B3B22',.05,.62],['#38302A',.85,.42],['#1B1714',0,.7],['#B79A6A',1,.32],['#120E0B',0,.7]],
 'set-mythic':[['#A8152B',.2,.34],['#E8E9EE',.2,.3],['#2B2C33',.75,.38],['#131418',0,.62],['#C9CBD3',1,.26],['#0D0D11',0,.7]]};
/* ---------- сетка ---------- */
/* линии сетки: кромка мельче, середина по шагу, чтобы тени у деталей легли ровно */
const lines=(h,r,st)=>{const a=[],e=h-r;for(let i=0;i<=3;i++)a.push(-e-r*Math.tan((1-i/3)*Math.PI/4));const n=Math.max(1,Math.round(2*e/st));for(let i=1;i<n;i++)a.push(-e+2*e*i/n);for(let i=0;i<=3;i++)a.push(e+r*Math.tan(i/3*Math.PI/4));return a};
const sdB=(p,b)=>{const q=[0,1,2].map(i=>Math.abs(p[i]-b.c[i])-(b.h[i]-b.r)),o=Math.hypot(Math.max(q[0],0),Math.max(q[1],0),Math.max(q[2],0));return o+Math.min(Math.max(q[0],q[1],q[2]),0)-b.r};
/* насколько точка закрыта соседними деталями и полом */
function occ(p,n,bs){let s=0,w=0;for(const[h,k]of[[.018,1],[.05,.8],[.12,.6],[.24,.42]]){const q=[p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h];let d=q[1]+.004;for(const b of bs){const x=Math.abs(q[0]-b.c[0])-b.h[0],y=Math.abs(q[1]-b.c[1])-b.h[1],z=Math.abs(q[2]-b.c[2])-b.h[2];if(Math.max(x,y,z)<d){const e=sdB(q,b);if(e<d)d=e}}s+=k*cl(1-d/h);w+=k}return 1-cl(s/w)}
function mesh(k){const g=M[k](),bs=g.l.filter(b=>!b.hex),v=[];
 for(const b of bs){const big=Math.max(...b.h)>.4,st=big?.042:.07;
  for(let ax=0;ax<3;ax++){const u=(ax+1)%3,w=(ax+2)%3,U=lines(b.h[u],b.r,st),V=lines(b.h[w],b.r,st);
   for(const sg of[-1,1]){const P=(i,j)=>{const q=[0,0,0];q[ax]=sg*b.h[ax];q[u]=U[i];q[w]=V[j];const c=q.map((x,t)=>Math.max(-(b.h[t]-b.r),Math.min(b.h[t]-b.r,x))),d=[q[0]-c[0],q[1]-c[1],q[2]-c[2]],l=Math.hypot(...d)||1,n=d.map(x=>x/l),p=c.map((x,t)=>x+n[t]*b.r+b.c[t]);
     /* потёртость кромок: сколько осей у нормали */
     const e=1-Math.max(...n.map(Math.abs));return[...p,...n,occ(p,n,bs),b.m,Math.min(1,e*2.6)]};
    const G=[];for(let i=0;i<U.length;i++){G[i]=[];for(let j=0;j<V.length;j++)G[i][j]=P(i,j)}
    for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){const a=G[i][j],c=G[i+1][j],d=G[i+1][j+1],f=G[i][j+1],T=sg>0?[a,c,d,a,d,f]:[a,d,c,a,f,d];for(const t of T)v.push(...t)}}}}
 /* шестигранная плита под знак */
 for(const h of g.l.filter(b=>b.hex)){const R=.50,t=.022,y=h.c[1],pt=(i,r,Y)=>[r*Math.cos(i*Math.PI/3)*1.12,Y,r*Math.sin(i*Math.PI/3)*.92];for(let i=0;i<6;i++){const a=pt(i,R-.02,y+t),b=pt(i+1,R-.02,y+t),c=pt(i,R,y),d=pt(i+1,R,y),n=[Math.cos((i+.5)*Math.PI/3)*.8,.6,Math.sin((i+.5)*Math.PI/3)*.8];for(const p of[[0,y+t,0],b,a])v.push(...p,0,1,0,1,h.m,0);for(const p of[a,b,c,c,b,d])v.push(...p,...n,.8,h.m,.7)}}
 const e=g.em,[a,b]=[e.s[0]/2,e.s[1]/2],[x,y,z]=e.at,q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],em=[];for(const[s,t]of q){const p=e.ax==='z'?[x+s*a,y+t*b,z+.004]:[x+s*a,y+.002,z-t*b];em.push(...p,...(e.ax==='z'?[0,0,1]:[0,1,0]),(s+1)/2,(1-t)/2,e.i)}
 let top=0;for(const b of bs)top=Math.max(top,b.c[1]+b.h[1]);return{v,em,top}}
/* самоцвет: двадцатигранник с гранями двух цветов */
function gem(){const f=(1+Math.sqrt(5))/2,V=[[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]].map(p=>{const l=Math.hypot(...p);return p.map(x=>x/l*.86)}),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],W=new Set([1,4,6,9,12,14,17]),v=[];
 F.forEach((t,i)=>{const p=t.map(j=>V[j]),c=[0,1,2].map(k=>(p[0][k]+p[1][k]+p[2][k])/3),l=Math.hypot(...c),n=c.map(x=>x/l);p.forEach((q,j)=>v.push(q[0],q[1]+.80,q[2],...n,j===0?1:0,j===1?1:0,W.has(i)?1:0))});return{v,top:1.6}}
/* ---------- знаки ---------- */
function signs(){const S=512,c=document.createElement('canvas');c.width=S*4;c.height=S;const g=c.getContext('2d'),P=(d,f)=>{g.fillStyle=f;g.fill(new Path2D(d))};
 /* 0: красная птица на шестиграннике */
 g.save();g.translate(256,256);g.scale(2.05,2.05);g.lineJoin='round';g.strokeStyle='#3A0B06';g.lineWidth=5;for(const d of['M-86 14 C-52 -44 20 -66 74 -40 C32 -40 -18 -22 -44 26 C-58 22 -74 18 -86 14Z','M-52 44 C-26 -8 26 -30 84 -16 C42 -12 8 6 -12 48 C-26 50 -40 48 -52 44Z','M-14 58 C4 22 40 6 88 10 C58 18 40 32 28 56 C14 62 0 62 -14 58Z']){g.stroke(new Path2D(d));P(d,'#C81E12')}g.beginPath();g.ellipse(-70,-14,20,14,-.5,0,7);g.stroke();g.fillStyle='#C81E12';g.fill();P('M-88 -20 L-108 -10 L-86 -6Z','#C81E12');g.restore();
 /* 1: карты UC */
 g.save();g.translate(S+256,256);const card=(r,x,y,f,s)=>{g.save();g.translate(x,y);g.rotate(r);g.beginPath();g.roundRect(-150,-108,300,216,30);g.fillStyle=f;g.fill();if(s){g.lineWidth=14;g.strokeStyle='#D9DDE4';g.beginPath();g.roundRect(-128,-86,256,172,18);g.stroke()}g.restore()};card(-.34,-14,-66,'#5B616C');card(-.16,-4,-24,'#444A54');card(0,6,30,'#262A31',1);g.fillStyle='#E7EAEF';g.font='800 132px Unbounded,Onest,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('UC',6,38);g.restore();
 /* 2: чертёж в тубе */
 g.save();g.translate(S*2+256,256);g.rotate(-.5);g.fillStyle='#4A2F18';g.beginPath();g.roundRect(-170,-62,340,124,26);g.fill();g.fillStyle='#D3AE74';g.beginPath();g.roundRect(-118,-44,236,88,8);g.fill();g.fillStyle='#4A2F18';for(const x of[-150,118]){g.fillRect(x,-78,34,156)}g.fillStyle='#8A6336';for(let i=0;i<4;i++)g.fillRect(-96+i*50,-24,30,10),g.fillRect(-96+i*50,2,30,10);g.restore();
 /* 3: гранёный знак */
 g.save();g.translate(S*3+256,256);for(const[d,f]of[['M-210 70 L-20 -96 L-60 20Z','#F4F5F8'],['M-210 70 L-60 20 L-34 104Z','#C6CAD4'],['M-20 -96 L210 -70 L20 -4Z','#FFFFFF'],['M210 -70 L20 -4 L-34 104Z','#DDE0E8'],['M-20 -96 L20 -4 L-60 20Z','#AEB4C2'],['M-60 20 L20 -4 L-34 104Z','#8F96A8']])P(d,f);g.restore();
 return c}
/* ---------- холст ---------- */
const VS=`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 e;uniform vec4 uB,uR;uniform vec2 uA;out vec3 vN,vL,vE,vP;
void main(){vL=a;vE=e;float k=cos(uR.x),s=sin(uR.x);mat3 Y=mat3(k,0.,-s,0.,1.,0.,s,0.,k);float c=cos(uR.y),d=sin(uR.y);mat3 Z=mat3(c,d,0.,-d,c,0.,0.,0.,1.);
 vec3 p=Y*a;p=Z*(p-vec3(0.,.55,0.))+vec3(0.,.55,0.);vN=Z*Y*b;p.y=(p.y+uR.w)*uR.z;vN.y*=uR.z;vP=p;const float f=${PH},C=cos(f),S=sin(f);vec3 q=vec3(p.x,p.y*C-p.z*S,p.y*S+p.z*C);float w=1.-q.z*.115;gl_Position=vec4((uB.xy+q.xy*uB.zw/w)*w,(-q.z*.16+uA.x)*w,w);}`;
/* свет студии: тёплая полоса заката сзади, мягкий потолок, холодный отблеск спереди слева */
const ENV=`vec3 env(vec3 d,float r){float k=.10+r*.75;vec3 c=mix(vec3(.030,.026,.024),vec3(.13,.115,.10),smoothstep(-.3,1.,d.y));
 c+=vec3(1.75,1.62,1.45)*smoothstep(k,0.,length((d-normalize(vec3(-.42,.86,.30)))*vec3(1.,1.,.75))-.30)*(1.-r*.45);
 c+=vec3(.62,.74,.95)*smoothstep(k,0.,abs(d.x+.78)-.10)*smoothstep(-.35,.25,d.y)*smoothstep(-.4,.5,d.z)*.9;
 c+=vec3(2.1,.98,.30)*smoothstep(k+.12,0.,abs(d.y-.04)-.05)*smoothstep(.0,-.75,d.z)*1.25;
 c+=vec3(.95,.50,.20)*smoothstep(k,0.,abs(d.x-.86)-.06)*smoothstep(-.3,.3,d.y)*.8;return c;}`;
function make(c){let P,E,G,Q,T,L={},sg=null;const DK={};
 const o=Sc3.base(c,g=>{
  P=o.prog(VS,`in vec3 vN,vL,vE,vP;out vec4 o;uniform vec3 uC[6];uniform vec2 uM[6];uniform vec2 uA;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
${ENV}
void main(){int m=int(vE.y+.5);vec3 N=normalize(vN);const float f=${PH};vec3 V=normalize(vec3(0.,sin(f),cos(f))*8.-vec3(vP.x,vP.y-.6,vP.z));
 vec3 al=uC[m];float mt=uM[m].x,ro=uM[m].y;float n1=ns(vL*7.),n2=ns(vL*46.),n3=ns(vL*vec3(9.,120.,9.));
 /* неровность краски, сколы на кромках, пыль снизу */
 N=normalize(N+(vec3(ns(vL*60.+3.),ns(vL*60.+17.),n2)-.5)*(m==3?.10:.030));
 float wr=smoothstep(.45,.95,vE.z*(.55+.75*n1)+.22*n2*vE.z);vec3 bare=m==1&&mt<.5?vec3(.52,.47,.40):vec3(.36,.35,.34);if(m!=3&&m!=5){al=mix(al,bare,wr*(mt>.5?.35:.55));mt=mix(mt,.9,wr*.7);ro=mix(ro,.34,wr);}
 ro=clamp(ro+(n1-.5)*.16+smoothstep(.72,.80,n3)*.05,.16,.95);al*=.90+.2*n1;float du=smoothstep(.34,0.,vP.y)*.45*(.6+.6*n2);al=mix(al,vec3(.045,.035,.028),du);ro=mix(ro,.8,du);
 float ao=vE.x*vE.x*.75+vE.x*.25;ao*=mix(.42,1.,smoothstep(-.05,.55,vP.y));
 vec3 K=normalize(vec3(-.42,.86,.40)),F0=mix(vec3(.04),al,mt),R=reflect(-V,N);float nv=max(dot(N,V),.02),nl=max(dot(N,K),0.);vec3 H=normalize(V+K);
 vec3 df=al*(1.-mt)*(vec3(1.75,1.55,1.34)*nl*mix(ao,1.,.25)+mix(vec3(.10,.075,.06),vec3(.30,.31,.34),N.y*.5+.5)+vec3(.30,.34,.42)*max(dot(N,normalize(vec3(-.7,.12,.75))),0.)+vec3(1.05,.50,.17)*max(dot(N,normalize(vec3(.72,.05,-.62))),0.));
 float a2=ro*ro*ro*ro,nh=max(dot(N,H),0.),D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.));vec3 Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
 vec3 sp=env(R,ro)*Fr*1.25+vec3(2.4,2.2,1.9)*min(D,14.)*nl*.055*(F0*3.+.10);
 vec3 c=df*ao+sp*mix(ao,1.,.15);c*=uA.y;c=c*1.08/(1.+c*.30);o=vec4(pow(c,vec3(1./2.2)),1.);}`);
  E=o.prog(VS,`in vec3 vN,vL,vE,vP;out vec4 o;uniform sampler2D uT;uniform vec2 uA;void main(){vec4 t=texture(uT,vec2((vE.x+vE.z)/4.,vE.y));if(t.a<.02)discard;vec3 N=normalize(vN);float l=.34+1.0*max(dot(N,normalize(vec3(-.42,.86,.40))),0.)+.25*max(dot(N,normalize(vec3(-.7,.12,.75))),0.);o=vec4(t.rgb*min(l,1.2)*mix(.7,1.,uA.y),t.a);}`);
  G=o.prog(VS,`in vec3 vN,vL,vE,vP;out vec4 o;uniform vec2 uA;${ENV}
void main(){vec3 N=normalize(vN);const float f=${PH};vec3 V=normalize(vec3(0.,sin(f),cos(f))*8.-vec3(vP.x,vP.y-.6,vP.z));bool bk=dot(N,V)<0.;vec3 b=vec3(vE.xy,1.-vE.x-vE.y);float e=min(b.x,min(b.y,b.z)),ed=smoothstep(.045,.0,e),in2=smoothstep(.02,.30,e);vec3 n=bk?-N:N;
 vec3 R=reflect(-V,n),T=refract(-V,n,.62);float fr=.05+.95*pow(1.-max(dot(n,V),0.),5.);vec3 c;
 if(vE.z>.5){vec3 K=normalize(vec3(-.42,.86,.40));c=vec3(.62,.60,.62)*(.16+.70*max(dot(n,K),0.)+.20*max(dot(n,normalize(vec3(-.7,.12,.75))),0.))+env(R,.14)*(.06+fr);}
 else{/* красное стекло: внутри видны свои грани */vec3 q=T+n*.35;float z=0.;for(int i=0;i<4;i++){vec3 w=normalize(vec3(sin(float(i)*2.4+1.),cos(float(i)*1.7),sin(float(i)*3.9+2.)));float d=dot(q,w)+dot(vP,w)*.55;z+=smoothstep(.02,.0,abs(fract(d*1.6)-.5)-.46)*.10+step(.5,fract(d*1.6))*.13;}
  c=vec3(.15,.002,.008)*(.25+z*1.7)+vec3(.80,.035,.03)*pow(z,3.)*1.5+env(R,.05)*(.05+fr)*.8+env(T,.3)*vec3(.40,.010,.012)*.30;}
 c+=mix(vec3(1.,.36,.30),vec3(1.),vE.z)*ed*.12;c*=mix(.55,1.,smoothstep(-.1,.7,vP.y))*uA.y;c=c*1.15/(1.+c*.30);o=vec4(pow(c,vec3(1./2.2)),1.);}`);
  /* отражение: размыто по вертикали и порвано рябью мокрого бетона */
  Q=o.prog(`layout(location=0)in vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,`in vec2 q;out vec4 o;uniform sampler2D uT;uniform vec2 uS;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float r=ns(q*uS/vec2(26.,5.)),r2=ns(q*uS/vec2(90.,16.)+7.);vec2 p=q+vec2((r-.5)*.012,0.);vec4 s=vec4(0.);for(int i=-6;i<=6;i++)s+=texture(uT,p+vec2(float(i&1)*.0025,float(i)*.0052));s/=13.;o=s*(.30+.38*r2)*(.65+.5*r);}`);
  G.v=Q.v=0;T=o.tex(sg=sg||signs(),true,true);o.qd=o.buf([-1,-1,3,-1,-1,3],[2],2);for(const k in DK)delete DK[k]});o.up();
 const get=k=>DK[k]||(()=>{const m=L[k]||(L[k]=k==='set-emblem'?gem():mesh(k));return DK[k]={top:m.top,b:o.buf(m.v,[3,3,3],9),e:m.em?o.buf(m.em,[3,3,3],9):0}})();
 const one=(i,mir,w,h)=>{const g=o.g,d=get(i.k),sc=i.s/(d.top*Math.cos(PH)+.52*Math.sin(PH)),X=sc*2*h/w,Y=sc*2*(i.q||1),pr=i.k==='set-emblem'?G:P,set=(u)=>{g.uniform4f(u.uB,i.x*2-1,1-i.y*2,X,Y);g.uniform4f(u.uR,i.ry||0,i.rz||0,mir?-1:1,(i.h||0)/(sc*Math.cos(PH)));g.uniform2f(u.uA,i.z||0,i.l??1)};
  g.useProgram(pr.p);set(pr.u);if(pr===P){const q=PAL[i.k];g.uniform3fv(P.u['uC[0]'],q.flatMap(x=>C(x[0])));g.uniform2fv(P.u['uM[0]'],q.flatMap(x=>[x[1],x[2]]))}g.bindVertexArray(d.b.v);g.drawArrays(g.TRIANGLES,0,d.b.n);
  if(d.e){g.useProgram(E.p);set(E.u);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,T);g.uniform1i(E.u.uT,0);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(-2,-2);g.bindVertexArray(d.e.v);g.drawArrays(g.TRIANGLES,0,d.e.n);g.disable(g.POLYGON_OFFSET_FILL);g.disable(g.BLEND)}};
 return Object.assign(o,{has:k=>k in PAL||k==='set-emblem',warm:k=>{o.ok&&get(k)},draw(l){if(!o.ok)return;const g=o.g,[w,h]=o.fit(2),rw=w>>1,rh=h>>1;g.disable(g.CULL_FACE);g.clearColor(0,0,0,0);
  if(!o.RF||o.RF.w!==rw||o.RF.h!==rh){if(o.RF){g.deleteFramebuffer(o.RF.a);g.deleteTexture(o.RF.t);g.deleteRenderbuffer(o.RF.d)}o.RF=o.lay(rw,rh);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);o.RF.d=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,o.RF.d);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,rw,rh);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,o.RF.d)}
  g.bindFramebuffer(g.FRAMEBUFFER,o.RF.a);g.viewport(0,0,rw,rh);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);for(const i of l){g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);one(i,1,w,h)}
  o.aa(w,h);g.bindFramebuffer(g.FRAMEBUFFER,o.F.a);g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.disable(g.DEPTH_TEST);g.useProgram(Q.p);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,o.RF.t);g.uniform1i(Q.u.uT,0);g.uniform2f(Q.u.uS,w*900/h,900);g.bindVertexArray(o.qd.v);g.drawArrays(g.TRIANGLES,0,3);
  for(const i of l){g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);one(i,0,w,h)}g.disable(g.DEPTH_TEST);o.out(w,h)}})}
return make})();
