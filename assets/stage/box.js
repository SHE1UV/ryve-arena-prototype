/* RYVE ARENA: ящик, который наполняется плитками UC. Отдельный слой поверх живого фона.
   const b = UCBox.mount(arena);  b.set(3850) показать ящик на столько UC;  b.hide() убрать.
   Ящик падает из трубы на подиум, плитки сыплются следом, лишние высыпаются на площадку.
   Нужны arena.js и plitka.js. Мир тот же, что у uc-sloj.js: ноль в центре площадки, Y вверх, Z к зрителю. */
(function(){
'use strict';
const TAU=Math.PI*2,CX=2443,HOR=1562,EYE=466,DS=5299,RD=686,M0=[724,587,124],G=7300;
const BW=650,BD=650,BH=650,TS=252,TH=UCTile.T*2*TS,YAW=-.36;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mul=(a,b)=>{const r=new Array(9);for(let c=0;c<3;c++)for(let i=0;i<3;i++)r[c*3+i]=a[i]*b[c*3]+a[3+i]*b[c*3+1]+a[6+i]*b[c*3+2];return r};
const rot=(w,h)=>{const l=Math.hypot(...w)||1,x=w[0]/l,y=w[1]/l,z=w[2]/l,c=Math.cos(h),s=Math.sin(h),k=1-c;return[c+x*x*k,y*x*k+z*s,z*x*k-y*s,x*y*k-z*s,c+y*y*k,z*y*k+x*s,x*z*k+y*s,y*z*k-x*s,c+z*z*k]};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const HERE=document.currentScript?document.currentScript.src:'',FACE=new Image();FACE.src=HERE.replace(/box\.js.*$/,'')+'box-face.webp'+(HERE.match(/\?.*$/)||[''])[0];

/* ---------- запись физики: ящик и плитки посчитаны как твёрдые тела, здесь только проигрывание ---------- */
const FPS=60,I16=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer)};
let SM=null,FULL=1;
function sim(){if(SM)return SM;const D=I16(BOXSIM.tiles),N=D[0],T=[];FULL=D[1];let o=2;const keys=n=>{const k=new Float32Array(n*8);for(let i=0;i<n;i++)for(let c=0;c<8;c++){const v=D[o++];k[i*8+c]=c===0?v/FPS:c<4?v/8:v/32000}return k};
  for(let j=0;j<N;j++){const a=D[o++],v=D[o++],s=D[o++],n=D[o++],m=D[o++];T.push({hit:a/FPS,v,ins:s,K:null,S:[]});T[j].K=keys(n);for(let q=0;q<m;q++){const i=D[o++],w=D[o++];T[i].S.push({j,K:keys(w)})}}
  const c=I16(BOXSIM.crate),F=[];for(let i=0;i<c.length;i+=7)F.push([c[i]/8,c[i+1]/8,c[i+2]/8,c[i+3]/32000,c[i+4]/32000,c[i+5]/32000,c[i+6]/32000]);
  return SM={T,F,d:(BOXSIM.d||T.map(()=>40)).map(x=>x/1000),ev:BOXSIM.ev.map(e=>[e[0]/120,e[1]/BOXSIM.ev[0][1]]),set:(F.length-1)/120}}
const nrm=q=>{const l=Math.hypot(q[3],q[4],q[5],q[6])||1;q[3]/=l;q[4]/=l;q[5]/=l;q[6]/=l;return q};
const q2m=(x,y,z,w)=>[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)];
const at=(K,u,r,fly)=>{const n=K.length/8;let a=0;if(u>=K[(n-1)*8])a=n-1;else while(a<n-2&&K[(a+1)*8]<=u)a++;const A=a*8,B=Math.min(n-1,a+1)*8;if(A===B||u<=K[A]){for(let i=0;i<7;i++)r[i]=K[A+1+i];return r}
  const T=K[B]-K[A],k=Math.min(1,(u-K[A])/T);for(let i=0;i<3;i++)r[i]=K[A+1+i]+(K[B+1+i]-K[A+1+i])*k;let wa=1-k,wb=k;if(fly&&a===0){r[1]+=G/2*(u-K[A])*(T-(u-K[A]));const c=Math.min(1,K[A+4]*K[B+4]+K[A+5]*K[B+5]+K[A+6]*K[B+6]+K[A+7]*K[B+7]),h=Math.acos(c);if(h>.02){const s=Math.sin(h);wa=Math.sin((1-k)*h)/s;wb=Math.sin(k*h)/s}}
  for(let i=3;i<7;i++)r[i]=K[A+1+i]*wa+K[B+1+i]*wb;return nrm(r)};
const crAt=u=>{const c=sim();if(u<0)return null;let m;if(u>=c.set)m=[0,0,0,0,0,0,1];else{const f=u*120,i=Math.min(f|0,c.F.length-2),k=f-i;m=nrm(c.F[i].map((x,j)=>x+(c.F[i+1][j]-x)*k))}
  const R=q2m(m[3],m[4],m[5],m[6]);let low=9e9;for(const x of[-1,1])for(const y of[0,1])for(const z of[-1,1])low=Math.min(low,R[1]*x*BW/2+R[4]*y*BH+R[7]*z*BD/2);return{b:m.slice(0,3),R,y:Math.max(0,m[1]+low)}};
/* одна плитка на сцене = 60 UC, ровно. Больше, чем помещается на площадке, не показываем */
const ONE=60,count=v=>v<=0?0:cl(Math.round(v/ONE),1,sim().T.length);

/* ---------- модель ящика: стойки, доски с просветами, металлические уголки ---------- */
function crate(){const v=[];let sd=1;
  /* брус со снятой фаской: грани ловят свет так же, как у плитки */
  const box=(c,s,m,ax,b=4)=>{sd+=7.31;const H=s.map(x=>x/2),I=H.map(h=>h-b);
    const put=(p,n)=>{const d=[0,1,2].reduce((q,i)=>Math.abs(n[i])>Math.abs(n[q])+.01?i:q,0),e=(d+1)%3,f=(d+2)%3,g=ax===f;v.push(c[0]+p[0],c[1]+p[1],c[2]+p[2],...n,g?p[f]:p[e],g?p[e]:p[f],g?H[f]:H[e],g?H[e]:H[f],m,sd)};
    const poly=(l,n)=>{const[a,q,r]=l,u=q.map((x,i)=>x-a[i]),w=r.map((x,i)=>x-a[i]),k=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(k[0]*n[0]+k[1]*n[1]+k[2]*n[2]<0)l=l.slice().reverse();for(let i=1;i<l.length-1;i++)for(const z of[l[0],l[i],l[i+1]])put(z,n)};
    const at=(d,g,x,y,A,B)=>{const p=[0,0,0];p[d]=g*H[d];p[(d+1)%3]=x*A[(d+1)%3];p[(d+2)%3]=y*B[(d+2)%3];return p},q2=Math.SQRT1_2,q3=1/Math.sqrt(3);
    for(let d=0;d<3;d++)for(const g of[-1,1]){const n=[0,0,0];n[d]=g;poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>at(d,g,x,y,I,I)),n)}
    for(let d=0;d<3;d++){const e=(d+1)%3,f=(d+2)%3;for(const g of[-1,1])for(const h of[-1,1]){const n=[0,0,0];n[e]=g*q2;n[f]=h*q2;const w=(z,o)=>{const p=[0,0,0];p[d]=z*I[d];p[e]=g*(o?H[e]:I[e]);p[f]=h*(o?I[f]:H[f]);return p};poly([w(-1,1),w(1,1),w(1,0),w(-1,0)],n)}}
    for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])poly([[x*H[0],y*I[1],z*I[2]],[x*I[0],y*H[1],z*I[2]],[x*I[0],y*I[1],z*H[2]]],[x*q3,y*q3,z*q3])};
  /* квадратный открытый ящик: ровные доски, стальные углы, широкие доски сверху и снизу */
  const X=BW/2,po=74,W=BW-po*2,RH=98,PL=84;
  /* стороны одеты в рисунок box-face.webp: он развёрнут по сетке стороны (x от -342 до 342, y от -2.5 до 653.5), поэтому каждая деталь берёт свой кусок. m=5; по бокам косая доска, спереди и сзади ровные доски */
  const prism=(P,z0,z1)=>{const tri=(a,b,c,n)=>{const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),k=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const p of k[0]*n[0]+k[1]*n[1]+k[2]*n[2]<0?[a,c,b]:[a,b,c])v.push(...p,...n,0,0,0,0,5,1)};
    for(let i=1;i<P.length-1;i++)tri([...P[0],z1],[...P[i],z1],[...P[i+1],z1],[0,0,1]);P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(a[1]-b[1])/l,(b[0]-a[0])/l,0];tri([...a,z0],[...b,z0],[...b,z1],n);tri([...a,z0],[...b,z1],[...a,z1],n)})};
  const side=g=>{const i0=v.length;                                                                       /* собираем переднюю сторону и поворачиваем на четверть */
    box([0,BH/2,X-31],[W+8,BH-RH*2+16,34],5,0,1);
    if(g%2)prism([[-251,138.4],[206.3,552],[251,552],[251,511.6],[-206.3,98],[-251,98]],X-16,X-3);                                /* косая доска только на боковых сторонах, лицевая чистая. Концы упираются в пояса и стойки */
    for(const s of[-1,1])box([s*(X-po/2),BH/2,X-20.5],[po,BH-RH*2+12,43],5,1,2);
    for(const y of[BH-49,50]){box([0,y,X+2],[BW-130,RH-1,24],5,0,3);const o=g%2;
      for(const s of[-1,1])box([s*(X+17-o*1.5-PL/2),y,X+4],[PL,105-o*1.5,28],5,0,3)}                                   /* стальные уголки сверху и снизу, одинаковые со всех сторон */
    for(let q=i0;q<v.length;q+=12){const f=v[q+5];v[q+6]=v[q];v[q+7]=v[q+1];v[q+8]=1-g%2;v[q+9]=f>.5?0:f<-.5?2:1}
    const c=Math.cos(g*Math.PI/2),e=Math.sin(g*Math.PI/2);for(let q=i0;q<v.length;q+=12)for(const o of[0,3]){const x=v[q+o],z=v[q+o+2];v[q+o]=x*c+z*e;v[q+o+2]=-x*e+z*c}};
  for(let g=0;g<4;g++)side(g);
  for(let i=0;i<5;i++)box([0,14,(i-2)*(BD-70)/5],[BW-60,16,(BD-70)/5-3],0,0,3);
  return new Float32Array(v)}
/* волокна дерева: длинные слои вдоль доски, поры, пара сучков. r: слой, g: поры, b: пятна, a: высота */
function wood(){const N=512,d=new Uint8Array(N*N*4),r=rng(9),g=new Float32Array(64*64).map(()=>r()),n=(x,y,px,py)=>{x*=px;y*=py;const i=Math.floor(x),j=Math.floor(y);let f=x-i,k=y-j;f=f*f*(3-2*f);k=k*k*(3-2*k);const a=(p,q)=>g[(((q%py)+py)%py%64)*64+((p%px)+px)%px%64];return(a(i,j)*(1-f)+a(i+1,j)*f)*(1-k)+(a(i,j+1)*(1-f)+a(i+1,j+1)*f)*k};
  const kn=[[.23,.31,.050],[.71,.78,.036]];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let w=n(u,v,2,4)*.9+n(u,v,4,9)*.35,dk=0;for(const[a,b,s]of kn){const p=(u-a)/3.2,q=v-b,e=Math.hypot(p,q)/s;w+=1.5*Math.exp(-e*e*.55);dk=Math.max(dk,Math.exp(-e*e*3.2))}
    const s=.5+.5*Math.sin((v*7+w*1.35)*TAU),ring=1-Math.pow(1-s,2.2),fib=n(u,v,4,62)*.55+n(u+.3,v,9,64)*.45,por=cl((n(u,v+.5,14,64)-.68)*4.2,0,1)*(.4+.6*(1-ring)),c=cl(.62*ring+.38*fib-dk*.75-por*.30,0,1),o=(y*N+x)*4;
    d[o]=c*255;d[o+1]=fib*255;d[o+2]=n(u,v,3,4)*255;d[o+3]=cl(.5*ring+.5*fib-por*.8,0,1)*255}return d}

/* ---------- шейдеры ---------- */
const HD='#version 300 es\nprecision highp float;precision highp sampler2D;\n';
const PRJ=`uniform vec4 uV;uniform float uM;out vec2 sp;out vec3 wp,wn;
void prj(vec3 w,vec3 n){wp=w;wn=n;w.y*=uM;float d=${DS}.-w.z,s=${DS}./d;sp=vec2(${CX}.+w.x*s,${HOR}.+(${EYE}.-w.y)*s);vec2 e=(sp-uV.xy)/uV.zw*2.-1.;gl_Position=vec4(e.x,-e.y,(d-${DS}.)/1600.,1.)*(d/${DS}.);}`;
const VB=HD+PRJ+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 q;layout(location=3)in vec2 m;uniform mat3 uR;uniform vec3 uP;out vec4 uv;out vec3 lp;flat out vec2 k;void main(){uv=q;k=m;lp=a;prj(uR*a+uP,uR*n);}`;
/* плитка: та же модель и тот же материал, что у плитки в центре сцены; расстояния до кромок берутся из готовой карты, поэтому сотня плиток не тормозит */
const VI=HD+PRJ.replace('wp,wn','w0,w1').replace('wp=w;wn=n;','w0=w;w1=n;')+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c0;layout(location=3)in vec3 c1;layout(location=4)in vec3 c2;layout(location=5)in vec3 c3;layout(location=6)in float in_;layout(location=7)in vec2 m;uniform mat3 uY;uniform vec3 uP;uniform float uSz;
out vec3 lp,ln,wp;flat out vec2 k;flat out mat3 uR;flat out vec3 uEy;out float vS,vY;
void main(){lp=a;ln=n;k=m;uR=uY*mat3(c0,c1,c2);vec3 r=uR*a,c=uY*c3+uP,h=vec3(c.x/uSz*.25,clamp(c.y/uSz*.22,0.,1.1),c.z/uSz*.25);wp=r+h;uEy=h+(vec3(0.,${EYE}.,${DS}.)-c)/uSz;
  float y=c3.y+dot(vec3(c0.y,c1.y,c2.y),a)*uSz;vS=in_>.5?mix(.30,.92,smoothstep(20.,${BH+90}.,y)):.80;vY=r.y*uSz+c.y;prj(r*uSz+c,uR*n);}`;
const FI=(()=>{let f=UCDrop.FT;const s=(a,b)=>{const i=f.indexOf(a);if(i<0)throw Error('BOX: '+a);f=f.slice(0,i)+b+f.slice(i+a.length)},fn=n=>{const i=f.indexOf(n),j=f.indexOf('\n',i);return f.slice(i,j)};
  s('uniform mat3 uR;','flat in mat3 uR;in float vS,vY;uniform sampler2D uD;');s('uniform vec3 uEy;','flat in vec3 uEy;');
  s(fn('float sg(vec2 p){'),'vec2 dq(vec2 p){return texture(uD,vec2(p.x+.5,p.y/.6+.5)).rg;}float sg(vec2 p){return k.y<0.?sb(p):dq(p).r;}');s(fn('float so(vec2 p){'),'float so(vec2 p){return dq(p).g;}');
  s('col*=uB*','col*=uB*vS*');
  s('o=vec4(clamp(col,0.,1.)*hd,hd);',`/* плитка на ступенях и на полу: то, что ниже площадки и за ней, закрыто подиумом */if(vY<-3.){if(uM<0.)discard;vec2 P[4]=vec2[4](vec2(686.,0.),vec2(754.,41.),vec2(822.,92.),vec2(905.,160.));for(int i=0;i<4;i++){float s=(sp.y-${HOR}.)/(${EYE}.+P[i].y);if(s>.3&&vY<-P[i].y-3.&&length(vec2((sp.x-${CX}.)/s,${DS}.-${DS}./s))<P[i].x)discard;}}if(uM>0.)o=vec4(clamp(col,0.,1.)*hd,hd);else{float s=(sp.y-${HOR}.)/${EYE}.;if(s<.7)discard;float z=${DS}.-${DS}./s,q=(sp.x-${CX}.)/s;o=vec4(clamp(col,0.,1.)*.26*smoothstep(${RD-4}.,${RD-22}.,length(vec2(q,z))),0.);}`);return f})();
function dist(){const W=512,H=308,d=new Float32Array(W*H*2),S=UCTile.SEG,O=UCTile.OSEG,q=(x,y,a,i)=>{const bx=a[i+2]-a[i],by=a[i+3]-a[i+1],ax=x-a[i],ay=y-a[i+1],t=cl((ax*bx+ay*by)/(bx*bx+by*by),0,1);return(ax-bx*t)**2+(ay-by*t)**2};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/W-.5,y=((j+.5)/H-.5)*.6;let m=9,s=1,o=9;for(let k=0;k<S.length;k+=4){m=Math.min(m,q(x,y,S,k));if((S[k+1]>y)!==(S[k+3]>y)&&x<S[k]+(y-S[k+1])*(S[k+2]-S[k])/(S[k+3]-S[k+1]))s=-s}for(let k=0;k<O.length;k+=4)o=Math.min(o,q(x,y,O,k));const p=(j*W+i)*2;d[p]=s*Math.sqrt(m);d[p+1]=Math.sqrt(o)}return[W,H,d]}
/* общий свет ангара: луч сверху, тёплые бока, отражение только на площадке и без того, что ещё в трубе */
const ENV=(()=>{const f=UCTile.FS,i=f.indexOf('vec3 env('),j=f.indexOf('return c;}',i)+10;return'float ga(float x){return exp(-x*x);}float ss(float a,float b,float x){return smoothstep(a,b,x);}'+f.slice(i,j)})();
const FB=HD+ENV+`uniform float uB,uMf,uFl;uniform sampler2D uT,uF;out vec4 o;in vec2 sp;in vec3 wp,wn,lp;in vec4 uv;flat in vec2 k;
vec3 bump(vec3 n,float h){vec3 a=dFdx(wp),b=dFdy(wp),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(abs(d)*n-sign(d)*(dFdx(h)*r1+dFdy(h)*r2)+1e-9*n);}
void main(){vec3 n=normalize(wn),V=normalize(vec3(0.,${EYE}.,${DS}.)-wp),p=wp/${TS}.*vec3(.25,.22,.25),c;vec2 ed=uv.zw-abs(uv.xy);float e=min(ed.x,ed.y),X=abs(lp.x),Z=abs(lp.z);
  float inn=step(X,${BW/2-42.5})*step(Z,${BD/2-42.5})*step(24.,lp.y)*(1.-step(.5,n.y)*step(${BH-60}.,lp.y));
  float front=max(smoothstep(0.,44.,${BW/2-74}.-X)*step(${BD/2-46}.,Z),smoothstep(0.,44.,${BD/2-74}.-Z)*step(${BW/2-46}.,X));
  float ao=mix(.42,1.,smoothstep(-20.,150.,lp.y));
  bool fz=Z>${BD/2-46}.&&abs(n.z)>.5;
  /* тень от железа на досках: обод сверху, пояс снизу, ремни и стойки по бокам */
  float U=fz?lp.x:lp.z,du=${BH-98}.-lp.y,dd=lp.y-98.,ds=${BW/2-74}.-abs(U);
  float con=mix(.20,1.,smoothstep(-2.,70.,du))*mix(.42,1.,smoothstep(-2.,22.,dd))*mix(.26,1.,smoothstep(-2.,34.,ds));if(fz){float u=lp.x*sign(lp.z),a=.7317,dg=abs(-u*sin(a)+(lp.y-${BH/2}.)*cos(a))-31.;con*=mix(.34,1.,smoothstep(-2.,26.,dg));}con=mix(con,1.,inn);
  if(k.x<.5){
    vec2 q=uv.xy/vec2(900.,300.)+vec2(fract(k.y*.371),fract(k.y*.617));vec4 t=texture(uT,q);vec3 f=texture(uT,q*vec2(2.3,2.9)+.3).rgb;float g=t.r*.50+f.r*.22+f.g*.28;
    vec3 w=mix(vec3(.0016,.0008,.0005),vec3(.036,.0140,.0050),g*g*(1.45-.45*g));w=mix(w,vec3(.030,.0125,.0052),.36)*1.02;w*=.62+.76*fract(k.y*.173);w=mix(w,w*vec3(.78,.90,1.10),fract(k.y*.77)*.55);w*=.74+.52*t.b;
    float wear=(1.-smoothstep(0.,6.,e+10.*(f.r-.42)))*smoothstep(1.,9.,uv.w);w=mix(w,vec3(.085,.038,.015),wear*.45);float nl=0.;if(k.x>.15&&k.x<.25){vec2 d=vec2(uv.z-84.-abs(uv.x),abs(uv.y)-26.);nl=length(d);}else if(k.x>.1&&k.x<.15)nl=length(vec2(uv.z-40.-abs(uv.x),uv.y));else nl=99.;
    {float rd=nl;w*=1.-.62*(1.-smoothstep(8.,15.,rd));nl=1.-smoothstep(7.2,8.8,rd);w=mix(w,vec3(.060,.040,.028)*(1.35-.075*rd),nl);}
    float post=step(uv.w,40.)*step(k.x,.05);w*=mix(1.,.86,post);
    vec3 b=bump(n,t.a*2.2+f.g*.7+wear*.8),r=reflect(-V,b);float grv=mix(1.,mix(.22,1.,smoothstep(0.,9.,uv.w-abs(uv.y))),(1.-post)*(1.-inn));
    float occ=ao*mix(1.,con,step(.25,k.x)*step(k.x,.35))*grv;occ*=mix(1.,mix(.10,.62,smoothstep(60.,${BH}.,lp.y)),inn);
    vec3 dif=env(b,p,.80)*2.2+vec3(1.,.70,.40)*(.55*max(b.y,0.)+.18*max(b.z,0.)+.045);
    float nv=max(dot(b,V),.03),fr=.050+.45*pow(1.-nv,5.);
    c=w*dif*occ*2.9*mix(.66,1.14,smoothstep(30.,${BH-40}.,lp.y))+env(r,p,.22+.18*(1.-g))*fr*(.55+.9*g)*occ;
    c+=vec3(1.,.55,.16)*w*7.*inn*uFl*smoothstep(uFl*${BH+80}.,uFl*${BH-120}.,lp.y);
    if(post>.5&&(Z>${BD/2-2}.||X>${BW/2-2}.)){                                                                    /* световая шкала в стойке: деление = 10 плиток, полная, когда ящик полон до краёв */
      float gx=Z>${BD/2-2}.?abs(X-${BW/2-37}.):abs(Z-${BD/2-37}.),y=(lp.y-130.)/390.,cy=abs(fract(y*11.)-.5),see=smoothstep(.44,.62,abs(dot(normalize(wn),V)));      /* сторона светится, когда повёрнута к зрителю */
      float slot=(1.-smoothstep(15.5,17.,gx))*smoothstep(-.012,-.006,y)*(1.-smoothstep(1.006,1.012,y))*see,cell=(1.-smoothstep(11.5,13.,gx))*(1.-smoothstep(.40,.44,cy))*step(0.,y)*step(y,1.)*see,lv=floor(uFl*11.+.35)/11.,on=step(y,lv)*step(.004,uFl);
      c=mix(c,vec3(.0035,.0024,.0016),slot*.96);c+=cell*(1.-on)*vec3(.011,.0075,.005)*(.4+1.2*smoothstep(-.4,.4,fract(y*11.)-.5));
      c+=vec3(2.05,1.02,.26)*cell*on*(1.-.30*smoothstep(3.,12.,gx))*(1.-.25*smoothstep(.2,.42,cy));c+=vec3(.30,.13,.03)*(slot-cell)*on;
      c+=w*vec3(1.,.56,.18)*7.*exp(-max(gx-15.,0.)/9.)*(1.-smoothstep(lv,lv+.04,y))*smoothstep(-.06,0.,y)*step(.004,uFl)*(1.-slot)*see;}
  }else if(k.x<2.5){
    vec3 t=vec3(texture(uT,uv.xy/vec2(210.,170.)+k.y*.13).b),f=vec3(texture(uT,uv.yx/61.+k.y*.31).b,texture(uT,uv.xy/23.+k.y*.7).b,0.);float rough=.15+.20*t.b+.08*f.g;
    float bd=step(1.5,k.x),st=bd*step(20.,uv.w)*step(uv.w,26.);vec2 rc=st>.5?vec2(mod(uv.x+70.,140.)-70.,uv.y):bd>.5?vec2(mod(uv.x+65.,130.)-65.,uv.y):(abs(uv.xy)-(uv.zw-17.))*sign(uv.xy);float r=length(rc),pl=st>.5?1.:bd>.5?step(30.,uv.w)*step(200.,uv.z):step(uv.w,64.)*step(40.,uv.w)*step(40.,uv.z),riv=0.*(1.-smoothstep(7.4,8.6,r))*pl*step(.95,max(max(abs(n.x),abs(n.y)),abs(n.z)));
    vec3 b=bump(n,t.r*1.1+f.g*.42);if(riv>0.){vec2 h=rc/8.;vec3 tx=abs(n.y)>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),n)),ty=normalize(cross(n,tx));if(st>.5)h=vec2(-h.y,h.x);b=normalize(mix(b,n+(tx*h.x+ty*h.y)*.9,riv));}
    float wear=(1.-smoothstep(.5,4.6,e+4.*(f.r-.45)));vec3 F=mix(vec3(.050,.040,.034),vec3(.34,.25,.17),clamp(wear*.62,0.,1.));F*=.55+.55*t.r+.35*f.r;
    vec3 s=vec3(0);for(int i=-1;i<=1;i++)s+=env(reflect(-V,normalize(b+vec3(0.,float(i)*.08,0.))),p,rough);s/=3.;float nv=max(dot(b,V),.03);
    float occ=ao*mix(1.,.20,inn)*1.;
    c=s*(F+(1.-F)*pow(1.-nv,5.)*.45)*1.85*occ+F*vec3(1.,.70,.40)*(.16+.22*max(b.y,0.)+.20*max(b.z,0.))*occ;c+=F*vec3(1.,.5,.14)*.9*inn*uFl;
  }
  if(k.x>4.5){                                                                                              /* рисунок уже с тенями щелей и железа, здесь общий свет: тёплый луч сверху и спереди, бок в тёплой тени */
    vec2 f=uv.xy,w=vec2((clamp((f.x+342.)/684.,.001,.999)+uv.z)*.5,clamp((653.5-f.y)/656.,.001,.999));vec3 t=pow(texture(uF,w,-.7).rgb,vec3(2.2)),W=vec3(.3,.6,.1);float lum=dot(t,W);
    float rel=dot(texture(uF,w+vec2(0.,.0016),-.7).rgb-texture(uF,w-vec2(0.,.0016),-.7).rgb,W),mx=max(t.r,max(t.g,t.b)),fe=1.-smoothstep(.52,.70,(mx-min(t.r,min(t.g,t.b)))/(mx+.004)),fc=step(uv.w,.5);
    t=max(mix(vec3(lum),t,1.02),0.)*mix(.70,1.20,smoothstep(.012,.17,lum))*(1.+clamp(rel*1.5,-.22,.22)*fc);                 /* волокна контрастнее и чуть выпуклые: свет падает сверху */
    float fr=smoothstep(.12,.92,n.z),hg=smoothstep(0.,${BH}.,f.y);vec3 L=mix(vec3(.46,.37,.30),vec3(1.16,1.10,1.02),fr)*mix(.74,1.12,hg)+vec3(.40,.30,.18)*max(n.y,0.);if(uv.w>.5)L*=uv.w>1.5?.25:.46;
    float nv=clamp(dot(n,V),0.,1.);c=t*L+env(reflect(-V,n),p,.42)*mix(t*.22,vec3(lum)*1.1,fe)*fc+t*vec3(1.5,.70,.20)*pow(1.-nv,3.)*.9;
    float gx=abs(abs(f.x)-287.6),y=(f.y-131.8)/373.6,q=fract(y*10.),cell=(1.-smoothstep(7.2,8.6,gx))*smoothstep(.05,.11,q)*(1.-smoothstep(.89,.95,q))*step(0.,y)*step(y,1.)*step(uv.w,.5),lv=floor(uFl*10.+.35)/10.,on=step(y,lv)*step(.004,uFl);   /* световая шкала в прорезях стойки */
    c=mix(c,vec3(1.02,.56,.115)*(1.-.32*smoothstep(1.,8.,gx))*(1.-.22*smoothstep(.2,.48,abs(q-.5))),cell*on);
    c+=t*vec3(1.,.56,.18)*3.6*exp(-max(gx-8.,0.)/9.)*(1.-smoothstep(lv,lv+.05,y))*smoothstep(-.06,0.,y)*step(.004,uFl)*(1.-cell)*step(uv.w,.5);
    c=pow(clamp(c*uB,0.,1.),vec3(1./2.2));
  }else{c*=uB*vec3(1.07,.94,.74);c=1.-exp(-c*1.32);c=pow(c,vec3(1./2.2));float y=dot(c,vec3(.3,.55,.15));c=mix(vec3(y),c,1.06);}
  if(uMf>0.){float x=(sp.x-${CX}.)/${M0[1]}.,h=sp.y-${M0[0]}.+${M0[2]}.*sqrt(max(0.,1.-x*x));if(h<0.)discard;c=mix(c,vec3(.86,.45,.10),.30*smoothstep(${M0[0]+190}.,${M0[0]-60}.,sp.y));o=vec4(clamp(c,0.,1.),1.);}
  else{float s=(sp.y-${HOR}.)/${EYE}.;if(s<.7)discard;float z=${DS}.-${DS}./s,q=(sp.x-${CX}.)/s;o=vec4(clamp(c,0.,1.)*.26*smoothstep(${RD-4}.,${RD-22}.,length(vec2(q,z)))*exp(-wp.y/500.),0.);}}`;
const VQ=HD+'layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a*2.-1.,0,1);}';
/* тень ящика на площадке */
const FS=HD+`in vec2 q;out vec4 o;uniform vec4 uV;uniform vec4 uA;uniform vec2 uDu;
/* клубы пыли от удара: расходятся от дна ящика в стороны, поднимаются и тают */
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
vec3 puff(vec2 p){if(uDu.y<=0.)return vec3(0.);float a=uDu.x,g=1.-exp(-4.2*a),x=abs(p.x-${CX}.),h=(${HOR+EYE}.+18.-p.y),X=310.+360.*g,w=90.+230.*g,H=60.+260.*g;if(x>1250.||h<-120.||h>900.)return vec3(0.);
  vec2 u=vec2((x-X)/130.,h/115.-a*1.1)+sign(p.x-${CX}.)*3.7;float n=vn(u*1.1)*.55+vn(u*2.3+4.)*.3+vn(u*4.9+9.)*.15,d=exp(-pow((x-X)/w,2.))*(h>0.?exp(-h/H):exp(-pow(h/60.,2.)));
  return vec3(.80,.47,.20)*d*smoothstep(.26,.86,n)*smoothstep(0.,.05,a)*exp(-2.6*a)*uDu.y*2.1*(1.-smoothstep(560.,850.,x));}
void main(){vec2 p=uV.xy+vec2(q.x,1.-q.y)*uV.zw;float s=(p.y-${HOR}.)/${EYE}.;vec3 pf=puff(p);if(s<.7){if(pf.r<.002)discard;o=vec4(pf,0.);return;}vec2 w=vec2((p.x-${CX}.)/s,${DS}.-${DS}./s);float in1=smoothstep(${RD-4}.,${RD-14}.,length(w));w=vec2(w.x*uA.x-w.y*uA.y,w.x*uA.y+w.y*uA.x);vec2 d=abs(w)-vec2(${BW/2}.,${BD/2}.);float sd=length(max(d,0.))+min(max(d.x,d.y),0.);
  float h=uA.z;o=vec4(0,0,0,in1*uA.w*(.80*smoothstep(26.+h*.5,-22.-h*.4,sd)+.42*smoothstep(170.+h,-20.,sd)*(1.-.8*smoothstep(26.,-22.,sd)))/(1.+h*h/6e4));
  if(uDu.y>0.){float a=uDu.x,r=length(vec2((p.x-${CX}.)/s,${DS}.-${DS}./s)),R=330.+330.*(1.-exp(-5.*a)),g=atan(w.y,w.x),n=.62+.38*sin(g*7.+r*.013)*sin(g*3.+1.7),k=exp(-pow((r-R)/(70.+190.*a),2.))*exp(-3.4*a)*smoothstep(0.,.03,a)*uDu.y*n*in1*.42;o.rgb+=vec3(.92,.55,.24)*k;}o.rgb+=pf;}`;
/* мягкая тень под каждой плиткой, лежащей на подиуме или на полу */
const VT=HD+`layout(location=0)in vec2 a;layout(location=1)in vec4 i;layout(location=2)in vec2 j;uniform vec4 uV;out vec2 q;out vec2 w;flat out vec2 f;void main(){vec2 p=(a*2.-1.)*vec2(196.,146.);q=p;float y=j.y;f=vec2(y,i.y-y);p=vec2(p.x*i.w-p.y*j.x,p.x*j.x+p.y*i.w);w=i.xz+p;float d=${DS}.-w.y,s=${DS}./d;vec2 sp=vec2(${CX}.+w.x*s,${HOR}.+(${EYE}.-y)*s);vec2 e=(sp-uV.xy)/uV.zw*2.-1.;gl_Position=vec4(e.x,-e.y,0.,1.);}`;
const FT=HD+`in vec2 q;in vec2 w;flat in vec2 f;out vec4 o;void main(){float r=length(w);if(f.x>-5.){if(r>686.)discard;}else if(r<905.)discard;vec2 d=abs(q)-vec2(112.,60.);float s=length(max(d,0.))+min(max(d.x,d.y),0.),h=max(0.,f.y-8.),b=20.+h*.35;o=vec4(0,0,0,.72*(1.-smoothstep(-b*.55,b,s))/(1.+h*h/9e3));}`;
const FC=HD+'in vec2 q;out vec4 o;uniform sampler2D uT;void main(){o=texture(uT,q);}';

/* ---------- звук: удар дерева о металл ---------- */
const thud=sr=>{const n=Math.round(.8*sr),x=new Float32Array(n),r=rng(5);let z=0,ph=0;for(let i=0;i<n;i++){const t=i/sr;ph+=TAU*(62+120*Math.exp(-t/.02))/sr;z+=((r()*2-1)-z)*.18;let v=Math.sin(ph)*Math.exp(-t/.11)*.9+z*Math.exp(-t/.03)*1.3;for(const[f,a,d]of[[212,.34,.07],[347,.24,.05],[598,.14,.035]])v+=a*Math.sin(TAU*f*t)*Math.exp(-t/d);x[i]=Math.tanh(v)*.7*Math.min(1,(n-i)/(.1*sr))}return x};

function mount(A,opt){opt=opt||{};let gl=null,R={},tm=0,last=-1,B=null,L=[],want=0,gone=false;const T={yaw:0,vy:0,held:0,hop:-9,to:0,y0:0,ly:0};
  const now=()=>performance.now()/1000,S=sim().T,RK={x:0,z:0,vx:0,vz:0};
  const prog=(a,b)=>{const p=gl.createProgram(),s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);gl.attachShader(p,o);return o},x=s(gl.VERTEX_SHADER,a),y=s(gl.FRAGMENT_SHADER,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('BOX: '+gl.getShaderInfoLog(x)+gl.getShaderInfoLog(y)+gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const m=gl.getActiveUniform(p,i).name;u[m]=gl.getUniformLocation(p,m)}return{p,u}};
  function init(g){try{build(g)}catch(e){api.bad=true;B=null;L=[];console.warn(e.message)}}
  function build(g){gl=g;R={box:prog(VB,FB),tile:prog(VI,FI),sh:prog(VQ,FS),ts:prog(VT,FT),comp:prog(VQ,FC),F:null};const F=gl.FLOAT,buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b},at=(i,n,st,o,dv)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,F,false,st,o);if(dv)gl.vertexAttribDivisor(i,1)};
    const C=crate(),M=UCTile.mesh(2);R.nb=C.length/12;R.nt=M.length/8;
    R.vb=gl.createVertexArray();gl.bindVertexArray(R.vb);buf(C);at(0,3,48,0);at(1,3,48,12);at(2,4,48,24);at(3,2,48,40);
    R.vi=gl.createVertexArray();gl.bindVertexArray(R.vi);buf(M);at(0,3,32,0);at(1,3,32,12);at(7,2,32,24);R.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,R.ib);R.data=new Float32Array(S.length*13);gl.bufferData(gl.ARRAY_BUFFER,R.data.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++)at(2+i,3,52,i*12,1);at(6,1,52,48,1);
    R.vq=gl.createVertexArray();gl.bindVertexArray(R.vq);const qb=buf(new Float32Array([0,0,1,0,0,1,1,1]));at(0,2,0,0);R.vt=gl.createVertexArray();gl.bindVertexArray(R.vt);gl.bindBuffer(gl.ARRAY_BUFFER,qb);at(0,2,0,0);R.tb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,R.tb);R.td=new Float32Array(S.length*6);gl.bufferData(gl.ARRAY_BUFFER,R.td.byteLength,gl.DYNAMIC_DRAW);at(1,4,24,0,1);at(2,2,24,16,1);gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);const tx=(f)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);f();gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return x};
    R.wood=tx(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,wood()));R.skin=tx(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,UCTile.paint()));
    R.face=gl.createTexture();const face=()=>{gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,R.face);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,FACE);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0)};
    const F0=R.face;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,F0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([74,42,22,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);
    if(FACE.complete&&FACE.naturalWidth)face();else FACE.addEventListener('load',()=>{if(R.face===F0&&!gl.isContextLost()&&!gone)face()},{once:true});
    const D=dist();R.dist=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,R.dist);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,D[0],D[1],0,gl.RG,gl.FLOAT,D[2]);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.useProgram(R.tile.p);gl.uniform4fv(R.tile.u['uS[0]'],UCTile.SEG)}
  function target(w,h){let f=R.F;if(f&&f.w===w&&f.h===h)return f;if(f){gl.deleteFramebuffer(f.a);gl.deleteFramebuffer(f.b);gl.deleteTexture(f.t);gl.deleteRenderbuffer(f.c);gl.deleteRenderbuffer(f.d)}
    f=R.F={w,h,a:gl.createFramebuffer(),b:gl.createFramebuffer(),t:gl.createTexture(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()};const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER,f.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,f.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f.a);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,f.c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,f.d);
    gl.bindTexture(gl.TEXTURE_2D,f.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f.b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,f.t,0);return f}
  const UP=2700,LIFE=.92,QT=Math.sin(.21),QC=Math.cos(.21),HIT=sim().ev[0][0],SET=sim().set;
  /* где плитка сейчас: своё падение плюс всё, чем её потом толкнули следующие */
  const T0=new Float64Array(S.length).fill(1e9),TO=new Float64Array(S.length).fill(-1),r1=new Float64Array(7),r2=new Float64Array(7);
  const marks=()=>{T0.fill(1e9);TO.fill(-1);for(const x of L){T0[x.i]=x.t0;TO[x.i]=x.out==null?-1:x.out}};
  function pose(x,t){const s=S[x.i],u=t-x.t0;if(u<0)return null;const p=at(s.K,u,r1,true);
    for(const g of s.S){const v=t-T0[g.j];if(v<=g.K[0])continue;const q=at(g.K,v,r2),K=g.K;let w=1;if(TO[g.j]>=0&&!(B&&B.out!=null)){w=cl(1-(t-TO[g.j]-.10)/.38,0,1);w=w*w*(3-2*w)}if(!w)continue;
      p[0]+=(q[0]-K[1])*w;p[1]+=(q[1]-K[2])*w;p[2]+=(q[2]-K[3])*w;
      /* поворот от толчка: q * обратный(начальный) */
      const ax=-K[4],ay=-K[5],az=-K[6],aw=K[7],bx=q[3],by=q[4],bz=q[5],bw=q[6];let x1=bw*ax+bx*aw+by*az-bz*ay,y1=bw*ay-bx*az+by*aw+bz*ax,z1=bw*az+bx*ay-by*ax+bz*aw,w1=bw*aw-bx*ax-by*ay-bz*az;if(w1<0){x1=-x1;y1=-y1;z1=-z1;w1=-w1}if(w<1){x1*=w;y1*=w;z1*=w;w1=1-w+w1*w}
      const cx=p[3],cy=p[4],cz=p[5],cw=p[6];p[3]=w1*cx+x1*cw+y1*cz-z1*cy;p[4]=w1*cy-x1*cz+y1*cw+z1*cx;p[5]=w1*cz+x1*cy-y1*cx+z1*cw;p[6]=w1*cw-x1*cx-y1*cy-z1*cz;nrm(p)}
    let M=q2m(p[3],p[4],p[5],p[6]),y=p[1];if(x.out!=null&&t>x.out){const d=t-x.out;y+=UP*d*d*(.55+.45*Math.min(1,d/.3));let e=S[x.i].ins?cl((y-BH+10)/560,0,1):cl((y-BH-30)/820,0,1);e=e*e*(3-2*e);                    /* над ящиком плитки встают в три витка и лентой уходят по лучу в туннель: путь зависит только от высоты, поэтому они не задевают друг друга */
      const a=(x.i%3)*TAU/3+(y-BH)*.0036,r=215,hy=-a/2+.4,sy=Math.sin(hy),cy=Math.cos(hy),Q=[QT*cy,sy*QC,-QT*sy,QC*cy],h=p[3]*Q[0]+p[4]*Q[1]+p[5]*Q[2]+p[6]*Q[3]<0?-1:1;for(let i=3;i<7;i++)p[i]=p[i]*(1-e)+Q[i-3]*h*e;nrm(p);M=q2m(p[3],p[4],p[5],p[6]);p[0]+=(Math.cos(a)*r-p[0])*e;p[2]+=(Math.sin(a)*r*.8-p[2])*e}
    return{p:[p[0],y,p[2]],R:M}}
  const land=x=>x.t0+S[x.i].hit;
  function pre(X){const t=now(),dt=cl(t-tm,0,.05);tm=t;if(!B&&pend!=null){const v=pend;pend=null;fill(v)}marks();for(const k of['x','z']){const v='v'+k;for(let i=0;i<3;i++){RK[v]+=(-2600*RK[k]-34*RK[v])*dt/3;RK[k]+=RK[v]*dt/3}}if(!B){last=t;return}
    if(!T.held){T.vy+=(-17*(T.yaw-T.to)-8.2*T.vy)*dt;T.yaw+=T.vy*dt}else if(dt>0){T.vy+=((T.yaw-T.ly)/dt-T.vy)*Math.min(1,dt*18);T.ly=T.yaw}
    L=L.filter(x=>x.out==null||t<x.out+LIFE);if(B.out!=null){if(last<B.out&&t>=B.out){A.sfx('ucair',UCDrop.air,.6,.72,0);dustT=t;dust=.32}if(t>B.out+GO){B=null;L=[];last=t;return}}
    if(pend!=null&&B.out==null&&!L.some(x=>x.out!=null)){const v=pend;pend=null;fill(v)}
    const h=B.t0+HIT,u=t-h;if(u>0&&u<1.2){X.kx+=.8*Math.min(1,u/.03)*Math.exp(-u/.22)}
    if(last>=0&&B.out==null){for(const[e,j]of sim().ev){const q=B.t0+e;if(last<q&&t>=q&&t-q<.5){const k=Math.min(1,j);dust=k>.4&&q-dustT>.3?(dustT=q,k):dust;A.sfx('boxthud',thud,.14+.66*k,1.28-.28*k,0);if(k>.3)A.hit(.35*k)}}
      let m=0;for(const x of L){const a=land(x);if(a>last&&a<=t&&x.out==null){const s=S[x.i],K=s.K,e=Math.min(1,s.v/5000),n=K.length-8,q=(x.i*.618)%1;X.kx+=.02;RK.vz-=K[n+1]/400*.16*e;RK.vx+=K[n+3]/310*.16*e;if(m++<1&&t-snd>.05){snd=t;A.sfx('uc',UCDrop.clink,.10+.20*e,.90+.36*q,cl(K[n+1]/900,-.6,.6))}}}}
    last=t}
  let snd=0,dust=0,dustT=-9;
  function draw(g,X){if(!B||api.bad)return;const t=tm,u=t-B.t0;if(u<0)return;const V=X.V,k=X.W/V.w,E=X.E,sag=.5*(E[9]+E[10]),on=X.g<9?cl((X.g-3.25)/.15,0,1):1,br=(1-.24*sag)*(.10+.90*on)*(1+.03*E[1]+.18*X.kx);
    const ho=t-T.hop,hy=ho>=0&&ho<.30?62*Math.sin(Math.PI*ho/.30):0;const cp=crAt(u);let lift=hy;let spin=0,tx=0,tz=0;if(B.out!=null&&t>B.out){const d=t-B.out,s=cl(d/.30,0,1),q=Math.max(0,d-.24),e=s*s*(3-2*s);lift+=44*e+4700*Math.pow(q,2.15);spin=1.5*q*q;tx=.030*e*Math.sin(d*8.5);tz=.024*e*Math.sin(d*7.1+.4)}const by=cp.y+lift;
    const yaw=YAW+T.yaw+spin,rm=mul(rot([0,1,0],yaw),mul(rot([1,0,0],cl(RK.x,-.02,.02)+tx),rot([0,0,1],cl(RK.z,-.02,.02)+tz))),RS=mul([rm[0],rm[3],rm[6],rm[1],rm[4],rm[7],rm[2],rm[5],rm[8]],rot([0,1,0],YAW));   /* RS снимает поворот ящика с тех плиток, что лежат на подиуме */
    const vis=[];for(const x of L){const q=pose(x,t);q&&vis.push([x,q])}let n=0,fill=0;for(const[x,p]of vis){const o=n*13;const w=!S[x.i].ins,a=p.p,g=w?mul(RS,p.R):p.R,e=w?[0,1,2].map(i=>RS[i]*a[0]+RS[3+i]*a[1]+RS[6+i]*a[2]):a;if(w)e[1]-=hy*.8;const m=mul(rm,g),b=[0,1,2].map(i=>rm[i]*e[0]+rm[3+i]*e[1]+rm[6+i]*e[2]);                  /* плитка двусторонняя: к зрителю всегда повёрнута сторона с надписью */
      R.data.set(-m[3]*b[0]+m[4]*(EYE-b[1])+m[5]*(DS-b[2])<0?[g[0],g[1],g[2],-g[3],-g[4],-g[5],-g[6],-g[7],-g[8]]:g,o);R.data.set(e,o+9);R.data[o+12]=S[x.i].ins;n++;if(t>land(x)&&x.out==null&&S[x.i].ins)fill++}fill=Math.min(1,fill/FULL);
    /* верхние плитки отскакивают от крышки дальше: область рисования шире, чтобы их не срезало */const wd=L.some(x=>x.i>=100),x0=CX-(wd?1200:880),x1=CX+(wd?1200:880),y0=Math.min(560,V.y+V.h),y1=HOR+EYE*(wd?2.05:1.3),sx=Math.floor((x0-V.x)*k),sy=Math.floor((y0-V.y)*k),sw=Math.ceil((x1-x0)*k),sh=Math.ceil((y1-y0)*k);if(sw<8||sh<8)return;
    const ss=Math.min(2,2200/Math.max(sw,sh)),f=target(Math.round(sw*ss),Math.round(sh*ss)),v=[V.x+sx/k,V.y+sy/k,sw/k,sh/k];
    gl.bindFramebuffer(gl.FRAMEBUFFER,f.a);gl.viewport(0,0,f.w,f.h);gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);
    let P=R.sh;gl.useProgram(P.p);gl.uniform4fv(P.u.uV,v);gl.uniform2f(P.u.uDu,t-dustT,t-dustT<1.8?dust:0);gl.uniform4f(P.u.uA,Math.cos(yaw),Math.sin(yaw),Math.max(0,by),by>900?0:1-by/900);gl.bindVertexArray(R.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    let ns=0;for(const[x,p]of vis)if(!S[x.i].ins&&p.p[1]<260){const c=Math.cos(YAW),s=Math.sin(YAW),wx=p.p[0]*c+p.p[2]*s,wz=-p.p[0]*s+p.p[2]*c,q=mul(rot([0,1,0],YAW),p.R),l=Math.hypot(q[0],q[2])||1;R.td.set([wx,p.p[1],wz,q[0]/l,q[2]/l,Math.hypot(wx,wz)<700?0:-200],ns++*6)}
    if(ns){P=R.ts;gl.useProgram(P.p);gl.uniform4fv(P.u.uV,v);gl.bindBuffer(gl.ARRAY_BUFFER,R.tb);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.td.subarray(0,ns*6));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(R.vt);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ns);gl.disable(gl.BLEND)}
    if(n){gl.bindBuffer(gl.ARRAY_BUFFER,R.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.data.subarray(0,n*13))}
    gl.enable(gl.DEPTH_TEST);for(const m of[-1,1]){if(m>0)gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(true,true,true,m>0);
      P=R.box;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,R.wood);const com=()=>{gl.uniform1i(P.u.uT,0);if(P.u.uD){gl.uniform1i(P.u.uD,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R.dist);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(P.u.uL,0)}gl.uniform4fv(P.u.uV,v);gl.uniform1f(P.u.uM,m);P.u.uMf&&gl.uniform1f(P.u.uMf,m);gl.uniform1f(P.u.uB,br);gl.uniformMatrix3fv(P.u.uR||P.u.uY,false,rm)};com();{const c=Math.cos(yaw),s=Math.sin(yaw);gl.uniformMatrix3fv(P.u.uR,false,mul(rm,cp.R));gl.uniform3f(P.u.uP,cp.b[0]*c+cp.b[2]*s,cp.b[1]+lift,-cp.b[0]*s+cp.b[2]*c)}gl.uniform1f(P.u.uFl,fill);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,R.face);gl.uniform1i(P.u.uF,2);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(R.vb);gl.drawArrays(gl.TRIANGLES,0,R.nb);
      if(n){P=R.tile;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,R.skin);com();gl.uniform3f(P.u.uP,0,hy*.8,0);gl.uniform1f(P.u.uSz,TS);gl.bindVertexArray(R.vi);gl.drawArraysInstanced(gl.TRIANGLES,0,R.nt,n)}}
    gl.colorMask(true,true,true,true);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f.b);gl.blitFramebuffer(0,0,f.w,f.h,0,0,f.w,f.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.viewport(sx,X.H-sy-sh,sw,sh);P=R.comp;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,f.t);gl.uniform1i(P.u.uT,0);gl.bindVertexArray(R.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.viewport(0,0,X.W,X.H);gl.bindVertexArray(null)}
  let pend=null;const GO=.86,live=()=>L.filter(x=>x.out==null);
  /* убрать плитки, начиная с номера n: последние уходят первыми */
  function pull(n){const t=now();L=L.filter(x=>x.t0<=t||x.i<n);const o=L.filter(x=>x.out==null&&x.i>=n).sort((a,b)=>b.i-a.i),s=Math.min(.055,1.35/o.length);let e=t;o.forEach((x,j)=>{x.out=Math.max(t+j*s,land(x)+.12);e=Math.max(e,x.out)});if(o.length)A.sfx('ucair',UCDrop.air,.45,1.05,0);return e}
  function fill(v){const t=now(),n=count(v);want=n;if(!B){B={t0:Math.max(t+.30,t+4.1-A.age),out:null};L=[];last=t;RK.x=RK.z=RK.vx=RK.vz=0}
    const c=live().length;if(n<c){pull(n);return}const D=sim().d,slow=cl(3.2/(n-c),.016,.13);let q=Math.max(t,B.t0+SET+.10,...L.map(x=>x.t0+.03));for(let i=c;i<n;i++){L.push({i,t0:q,out:null});q+=Math.max(slow,D[i+1]||0)}}
  const off=A.layer({init,pre,draw});
  const api={get on(){return!!B&&B.out==null},get n(){return want},count,seats:S.length,get full(){return FULL},view:T,
    bad:false,set(v){if(gone||this.bad)return;want=count(v);const t=now();
      if(B&&B.out!=null&&t<B.out){B.out=null;for(const x of L)if(x.out>t)x.out=null}                       /* передумали, пока ящик ещё стоит */
      if(B&&B.out!=null||L.some(x=>x.out!=null)&&count(v)>live().length){pend=v;return}pend=null;fill(v)},
    /* всё возвращается в туннель: сначала плитки сверху вниз, потом сам ящик. Ответ: через сколько секунд сцена свободна */
    hide(){pend=null;if(!B)return 0;const t=now();if(B.t0>t){B=null;L=[];return 0}if(B.out==null){const e=pull(0);B.out=Math.max(t,e+(e>t?.34:0),B.t0+SET);RK.vx+=.10}return this.left()},
    swap(v){this.hide();want=count(v);pend=v},left(){return B?B.out==null?0:Math.max(0,B.out+GO-now()):0},clear(){B=null;L=[];pend=null},hop(){if(this.on&&now()>B.t0+SET+.2)T.hop=now()},/* ящик крутится вокруг своей оси сколько угодно, после отпускания докручивается до ближайшей стороны */drag(px){if(!T.held){T.held=1;T.y0=T.ly=T.yaw;T.vy=0}T.yaw=T.y0+px*.0085},drop(){if(!T.held)return;T.held=0;T.vy=cl(T.vy,-14,14);T.to=Math.round((T.yaw+T.vy*.24)/(Math.PI/2))*Math.PI/2},
    destroy(){gone=true;off();B=null;L=[]}};
  return api}
window.UCBox={mount,count};
})();
