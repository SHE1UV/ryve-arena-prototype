/* RYVE ARENA: ящик, который наполняется плитками UC. Отдельный слой поверх живого фона.
   const b = UCBox.mount(arena);  b.set(3850) показать ящик на столько UC;  b.hide() убрать.
   Ящик падает из трубы на подиум, плитки сыплются следом, лишние высыпаются на площадку.
   Нужны arena.js и plitka.js. Мир тот же, что у uc-sloj.js: ноль в центре площадки, Y вверх, Z к зрителю. */
(function(){
'use strict';
const TAU=Math.PI*2,CX=2443,HOR=1562,EYE=466,DS=5299,RD=686,M0=[724,587,124],G=7300;
const BW=880,BD=600,BH=430,TS=252,TH=UCTile.T*2*TS,FULLV=8100,SPILL=30,YAW=-.30;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mul=(a,b)=>{const r=new Array(9);for(let c=0;c<3;c++)for(let i=0;i<3;i++)r[c*3+i]=a[i]*b[c*3]+a[3+i]*b[c*3+1]+a[6+i]*b[c*3+2];return r};
const rot=(w,h)=>{const l=Math.hypot(...w)||1,x=w[0]/l,y=w[1]/l,z=w[2]/l,c=Math.cos(h),s=Math.sin(h),k=1-c;return[c+x*x*k,y*x*k+z*s,z*x*k-y*s,x*y*k-z*s,c+y*y*k,z*y*k+x*s,x*z*k+y*s,y*z*k-x*s,c+z*z*k]};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- места плиток: каждая ложится на то, что уже насыпано ---------- */
let SEATS=null,FULL=0;
function seats(){if(SEATS)return SEATS;const r=rng(411),C=20,nx=40,nz=26,X0=-nx*C/2,Z0=-nz*C/2,h=new Float32Array(nx*nz).fill(18),out=[];
  const foot=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a),l=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const px=X0+(i+.5)*C-x,pz=Z0+(j+.5)*C-z,u=px*c-pz*s,v=px*s+pz*c;if(Math.abs(u)<TS*.47&&Math.abs(v)<TS*.27)l.push([j*nx+i,px,pz])}return l};
  const avg=()=>h.reduce((a,b)=>a+b,0)/h.length;
  for(let n=0;n<260;n++){const m=avg(),heap=m>BH-55;if(heap&&!FULL)FULL=out.length;if(FULL&&out.length>=FULL+44)break;
    let best=null;const k=FULL?1-.62*(out.length-FULL)/44:1;
    for(let q=0;q<7;q++){const a=(r()-.5)*2.6,ex=TS*(.5*Math.abs(Math.cos(a))+.29*Math.abs(Math.sin(a))),ez=TS*(.5*Math.abs(Math.sin(a))+.29*Math.abs(Math.cos(a))),mx=(nx*C/2-ex*(heap?.8:1))*k,mz=Math.max(0,nz*C/2-ez*(heap?.8:1))*k,x=(r()*2-1)*mx,z=(r()*2-1)*mz,f=foot(x,z,a);if(!f.length)continue;const y=f.reduce((s,c)=>s+h[c[0]],0)/f.length;if(!best||y<best.y)best={x,z,a,f,y}}
    if(!best||best.y>BH+130)continue;const{x,z,a,f,y}=best;let sx=0,sz=0,xx=1,zz=1;for(const[i,px,pz]of f){sx+=px*(h[i]-y);sz+=pz*(h[i]-y);xx+=px*px;zz+=pz*pz}
    const lim=heap?.62:.34,gx=cl(sx/xx+(r()-.5)*.24,-lim,lim),gz=cl(sz/zz-(heap?.12:0)+(r()-.5)*.24,-lim,lim);
    const res=f.map(([i,px,pz])=>h[i]-(y+gx*px+gz*pz)).sort((p,q)=>p-q),y0=y+res[Math.floor(res.length*.72)];
    for(const[i,px,pz]of f)h[i]=Math.max(h[i],y0+gx*px+gz*pz+TH*1.25);
    out.push({p:[x,y0+TH*.55,z],R:frame3([-gx,1,-gz],a)})}
  if(!FULL)FULL=out.length;const top=Math.max(...h);
  /* то, что высыпалось: часть лежит на площадке, часть прислонилась к ящику */
  for(let n=0;n<SPILL;n++){const lean=n%5<2,side=n%7===3||n%7===6?(n%2?1:-1):0,q=((n*.618)%1)*2-1;let x,z,R;
    if(lean&&!side){const t=.86+.22*r();x=q*BW*.40;z=BD/2+10+Math.cos(t)*TS*.29+r()*8;R=mul(rot([0,1,0],(r()-.5)*.35),mul(rot([1,0,0],t),rot([0,1,0],(r()-.5)*.5)));out.push({p:[x,Math.sin(t)*TS*.29+TH*.4,z],R,out:1})}
    else{if(side){x=side*(BW/2+70+r()*40);z=(r()-.35)*BD*.7}else{x=q*BW*.52;z=BD/2+95+r()*150}const l=Math.hypot(x,z),m=RD-95;if(l>m){x*=m/l;z*=m/l}const up=(n%3)*TH*1.05;R=frame3([(r()-.5)*.16*(1+up/9),1,(r()-.2)*.20*(1+up/9)],(r()-.5)*3);out.push({p:[x,TH*.55+up+6,z],R,out:1})}
    out[out.length-1].from=[(r()-.5)*160,top+10,(r()-.5)*80]}
  for(const s of out){s.w=[r()-.5,(r()-.5)*.6,r()-.5];s.a=(r()<.5?-1:1)*(2.4+3*r());s.dx=(r()-.5)*150;s.v=r()}
  return SEATS=out}
function frame3(n,a){let l=Math.hypot(...n);n=n.map(v=>v/l);let x=[Math.cos(a),0,-Math.sin(a)];const d=x[0]*n[0]+x[2]*n[2];x=[x[0]-n[0]*d,-n[1]*d,x[2]-n[2]*d];l=Math.hypot(...x);x=x.map(v=>v/l);return[...x,...n,x[1]*n[2]-x[2]*n[1],x[2]*n[0]-x[0]*n[2],x[0]*n[1]-x[1]*n[0]]}
/* сколько плиток показать: до 8 100 ящик заполняется доверху, дальше растёт горка и плитки высыпаются */
const count=v=>{const N=seats().length;if(v<=0)return 0;return v<FULLV?Math.max(1,Math.round(Math.pow(v/60,Math.log(FULL)/Math.log(FULLV/60)))):Math.round(FULL+14+(N-FULL-14)*Math.min(1,Math.log(v/FULLV)/Math.log(10)))};

/* ---------- модель ящика: стойки, доски с просветами, металлические уголки ---------- */
function crate(){const v=[];let sd=1;
  const box=(c,s,m,ax,b=5)=>{sd+=7.31;const H=s.map(x=>x/2);
    for(let d=0;d<3;d++)for(const g of[-1,1]){const e=(d+1)%3,f=(d+2)%3,q=[[-1,-1],[1,-1],[1,1],[-1,1]],n=[0,0,0];n[d]=g;const grain=ax===e?0:ax===f?1:0;
      const pt=([a,b2])=>{const p=[0,0,0];p[d]=c[d]+g*H[d];p[e]=c[e]+a*H[e];p[f]=c[f]+b2*H[f];const A=a*H[e],B=b2*H[f];return[...p,...n,grain?B:A,grain?A:B,grain?H[f]:H[e],grain?H[e]:H[f],m,sd]};
      const P=q.map(pt),ix=g>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const i of ix)v.push(...P[i])}};
  const po=64,tk=24;for(const x of[-1,1])for(const z of[-1,1]){const px=x*(BW/2-po/2),pz=z*(BD/2-po/2);box([px,BH/2,pz],[po,BH,po],0,1);
    for(const y of[34,BH-34])box([px+x*4,y,pz+z*4],[po+4,68,po+4],1,1)}
  for(let i=0;i<4;i++){const y=12+i*113+39;for(const z of[-1,1])box([0,y,z*(BD/2-tk/2-7)],[BW-po*2+8,78,tk],0,0);for(const x of[-1,1])box([x*(BW/2-tk/2-7),y,0],[tk,78,BD-po*2+8],0,2)}
  for(let i=0;i<5;i++)box([0,9,(i-2)*(BD-40)/5],[BW-30,16,(BD-40)/5-5],0,0);
  return new Float32Array(v)}
function tileMesh(){const O=UCTile.OUT,v=[],T=UCTile.T,b=.012,n=O.length;let A=0;O.forEach((a,i)=>{const c=O[(i+1)%n];A+=a[0]*c[1]-c[0]*a[1]});const P=A>0?O:O.slice().reverse(),I=P.map(([x,z])=>[x*(1-b*2),z*(1-b*3.2)]);
  const put=(x,y,z,nx,ny,nz)=>v.push(x,y,z,nx,ny,nz);
  for(const s of[1,-1])for(let i=1;i<n-1;i++){const t=s>0?[I[0],I[i+1],I[i]]:[I[0],I[i],I[i+1]];for(const q of t)put(q[0],T*s,q[1],0,s,0)}
  P.forEach((a,i)=>{const j=(i+1)%n,c=P[j],x=c[0]-a[0],z=c[1]-a[1],l=Math.hypot(x,z)||1,N=[z/l,-x/l];const quad=(p,q,r,t,n1,n2)=>{for(const[w,m]of[[p,n1],[r,n2],[q,n1],[p,n1],[t,n2],[r,n2]])put(...w,...m)};
    const yb=T-b,S=[N[0],0,N[1]],U=[N[0]*.7,.7,N[1]*.7],D=[N[0]*.7,-.7,N[1]*.7];
    quad([a[0],-yb,a[1]],[c[0],-yb,c[1]],[c[0],yb,c[1]],[a[0],yb,a[1]],S,S);quad([a[0],yb,a[1]],[c[0],yb,c[1]],[I[j][0],T,I[j][1]],[I[i][0],T,I[i][1]],U,U);quad([I[i][0],-T,I[i][1]],[I[j][0],-T,I[j][1]],[c[0],-yb,c[1]],[a[0],-yb,a[1]],D,D)});
  return new Float32Array(v)}
/* волокна дерева: светлые и тёмные слои вдоль доски, редкие сучки */
function wood(){const N=512,d=new Uint8Array(N*N*4),r=rng(9),g=new Float32Array(64*64).map(()=>r()),n=(x,y,px,py)=>{x*=px;y*=py;const i=Math.floor(x),j=Math.floor(y);let f=x-i,k=y-j;f=f*f*(3-2*f);k=k*k*(3-2*k);const a=(p,q)=>g[(((q%py)+py)%py%64)*64+((p%px)+px)%px%64];return(a(i,j)*(1-f)+a(i+1,j)*f)*(1-k)+(a(i,j+1)*(1-f)+a(i+1,j+1)*f)*k};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,w=n(u,v,4,6),q=n(u,v,5,46)*.5+n(u,v,9,64)*.5,ring=.5+.5*Math.sin((v*15+w*3.2)*TAU),f=n(u,v,24,64),o=(y*N+x)*4;d[o]=cl((.34*ring+.46*q+.20*w)*255,0,255);d[o+1]=cl(f*255,0,255);d[o+2]=cl(n(u,v,3,4)*255,0,255);d[o+3]=255}return d}

/* ---------- шейдеры ---------- */
const HD='#version 300 es\nprecision highp float;precision highp sampler2D;\n';
const PRJ=`uniform vec4 uV;uniform float uM;out vec2 sp;out vec3 wp,wn;
void prj(vec3 w,vec3 n){wp=w;wn=n;w.y*=uM;float d=${DS}.-w.z,s=${DS}./d;sp=vec2(${CX}.+w.x*s,${HOR}.+(${EYE}.-w.y)*s);vec2 e=(sp-uV.xy)/uV.zw*2.-1.;gl_Position=vec4(e.x,-e.y,(d-${DS}.)/1600.,1.)*(d/${DS}.);}`;
const VB=HD+PRJ+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 q;layout(location=3)in vec2 m;uniform mat3 uR;uniform vec3 uP;out vec4 uv;out vec3 lp;flat out vec2 k;void main(){uv=q;k=m;lp=a;prj(uR*a+uP,uR*n);}`;
const VI=HD+PRJ+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c0;layout(location=3)in vec3 c1;layout(location=4)in vec3 c2;layout(location=5)in vec3 c3;layout(location=6)in float in_;uniform mat3 uR;uniform vec3 uP;uniform float uSz;out vec3 lp;flat out float ins;out float hy;
void main(){lp=a;ins=in_;mat3 r=mat3(c0,c1,c2);vec3 l=r*a*uSz+c3;hy=l.y;prj(uR*l+uP,uR*(r*n));}`;
/* общий свет ангара: луч сверху, тёплые бока, отражение только на площадке и без того, что ещё в трубе */
const LGT=`uniform float uB,uMf;out vec4 o;in vec2 sp;in vec3 wp,wn;
vec3 V(){return normalize(vec3(0.,${EYE}.,${DS}.)-wp);}
vec3 lit(vec3 n){return vec3(1.,.74,.44)*(1.55*max(0.,n.y*.93+n.z*.30)+.24*max(0.,-n.x*.7+n.z*.6)+.16*max(0.,n.x*.8+n.z*.5))+vec3(.16,.105,.065);}
float glo(vec3 n,float p){vec3 r=reflect(-V(),n);return pow(max(0.,dot(r,normalize(vec3(-.12,.94,.32)))),p)+.55*pow(max(0.,dot(r,normalize(vec3(.55,.35,.75)))),p*1.6)+.45*pow(max(0.,dot(r,normalize(vec3(-.6,.28,.74)))),p*1.6);}
void fin(vec3 c){c=pow(1.-exp(-c*uB),vec3(1./2.2));
  if(uMf>0.){float x=(sp.x-${CX}.)/${M0[1]}.,y=sp.y-${M0[0]}.+${M0[2]}.*sqrt(max(0.,1.-x*x));if(y<0.)discard;c=mix(c,vec3(.86,.45,.10),.30*smoothstep(${M0[0]+190}.,${M0[0]-60}.,sp.y));o=vec4(c,1.);}
  else{float s=(sp.y-${HOR}.)/${EYE}.;if(s<.7)discard;float z=${DS}.-${DS}./s,q=(sp.x-${CX}.)/s;o=vec4(c*.30*smoothstep(${RD-4}.,${RD-22}.,length(vec2(q,z)))*exp(-wp.y/420.),0.);}}`;
const FB=HD+LGT+`in vec4 uv;in vec3 lp;flat in vec2 k;uniform sampler2D uT;uniform float uFl;
void main(){vec3 n=normalize(wn),c;vec2 ed=uv.zw-abs(uv.xy);float e=min(ed.x,ed.y);float inn=step(abs(lp.x),${BW/2-34}.)*step(abs(lp.z),${BD/2-34}.);
  float ao=mix(1.,mix(.20,.62,smoothstep(0.,${BH}.,lp.y)),inn)*mix(.62,1.,smoothstep(0.,70.,lp.y));
  if(k.x<.5){vec2 q=uv.xy/vec2(620.,330.)+vec2(fract(k.y*.371),fract(k.y*.617));vec3 t=texture(uT,q).rgb,t2=texture(uT,q*vec2(3.,2.3)).rgb;
    float g=.70*t.r+.30*t2.r;vec3 w=mix(vec3(.034,.012,.004),vec3(.34,.140,.042),g*g*1.25+.05);w*=.72+.56*fract(k.y*.173);w*=mix(.55,1.,smoothstep(.16,.34,t2.g));
    float wear=(1.-smoothstep(1.5,8.,e+6.*(t2.r-.5)));w=mix(w,vec3(.50,.26,.095),wear*.55);w*=mix(.45,1.,smoothstep(0.,2.2,e));
    vec3 b=normalize(n+vec3(t.r-.5,t2.r-.5,t2.g-.5)*.22);c=w*lit(b)*ao+vec3(1.,.72,.40)*.05*glo(b,14.)*ao*(.4+g);
    /* отсвет золота на досках: чем полнее ящик, тем теплее */
    c+=w*vec3(1.,.62,.22)*1.5*inn*uFl*smoothstep(uFl*${BH+60}.,uFl*${BH-140}.,lp.y);}
  else{vec3 t=texture(uT,uv.xy/210.+k.y*.13).rgb;vec2 r=abs(abs(uv.xy)-(uv.zw-13.));float rv=length(r);vec3 b=normalize(n+vec3(t.r-.5,t.g-.5,t.b-.5)*.16);
    c=mix(vec3(.050,.030,.016),vec3(.17,.095,.040),t.r)*lit(b)*ao;c+=vec3(1.,.66,.30)*(.42*glo(b,22.)+.55*(1.-smoothstep(1.2,4.5,e)))*ao*(.5+.5*t.g);
    c=mix(c,vec3(.85,.50,.18)*lit(n)*.75,(1.-smoothstep(4.2,5.6,rv)));c*=mix(1.,.45,smoothstep(5.2,6.2,rv)*(1.-smoothstep(6.4,9.,rv)));}
  fin(c);}`;
const FI=HD+LGT+`in vec3 lp;flat in float ins;in float hy;uniform sampler2D uT;
void main(){vec3 n=normalize(wn),c;vec2 u=vec2(lp.x+.5,lp.z/.588+.5);float f=smoothstep(.0,${BH}.,hy),sh=ins>.5?mix(.62,1.08,f):1.;
  vec3 gold=vec3(.66,.300,.070);float top=step(.9,abs(lp.y)/${UCTile.T});
  if(top>.5){vec3 t=texture(uT,vec2(u.x*.5+(lp.y>0.?0.:.5),u.y)).rgb;t=pow(t,vec3(2.2));c=t*vec3(1.05,.90,.68)*(.80+1.15*lit(n))*sh+vec3(1.,.66,.28)*(.06+.9*t.r)*glo(n,26.)*1.0*sh;}
  else c=gold*(.55*lit(n)+.16)*sh+vec3(1.,.66,.29)*glo(n,18.)*1.0*sh;
  fin(c);}`;
const VQ=HD+'layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a*2.-1.,0,1);}';
/* тень ящика на площадке */
const FS=HD+`in vec2 q;out vec4 o;uniform vec4 uV;uniform vec4 uA;void main(){vec2 p=uV.xy+vec2(q.x,1.-q.y)*uV.zw;float s=(p.y-${HOR}.)/${EYE}.;if(s<.7)discard;vec2 w=vec2((p.x-${CX}.)/s,${DS}.-${DS}./s);float in1=smoothstep(${RD-4}.,${RD-14}.,length(w));w=vec2(w.x*uA.x-w.y*uA.y,w.x*uA.y+w.y*uA.x);vec2 d=abs(w)-vec2(${BW/2}.,${BD/2}.);float sd=length(max(d,0.))+min(max(d.x,d.y),0.);
  float h=uA.z;o=vec4(0,0,0,in1*uA.w*(.80*smoothstep(26.+h*.5,-22.-h*.4,sd)+.42*smoothstep(170.+h,-20.,sd)*(1.-.8*smoothstep(26.,-22.,sd)))/(1.+h*h/6e4));}`;
const FC=HD+'in vec2 q;out vec4 o;uniform sampler2D uT;void main(){o=texture(uT,q);}';

/* ---------- звук: удар дерева о металл ---------- */
const thud=sr=>{const n=Math.round(.8*sr),x=new Float32Array(n),r=rng(5);let z=0,ph=0;for(let i=0;i<n;i++){const t=i/sr;ph+=TAU*(62+120*Math.exp(-t/.02))/sr;z+=((r()*2-1)-z)*.18;let v=Math.sin(ph)*Math.exp(-t/.11)*.9+z*Math.exp(-t/.03)*1.3;for(const[f,a,d]of[[212,.34,.07],[347,.24,.05],[598,.14,.035]])v+=a*Math.sin(TAU*f*t)*Math.exp(-t/d);x[i]=Math.tanh(v)*.7*Math.min(1,(n-i)/(.1*sr))}return x};

function mount(A,opt){opt=opt||{};let gl=null,R={},tm=0,last=-1,B=null,L=[],want=0,gone=false;const T={yaw:0,vy:0,held:0,hop:-9};
  const now=()=>performance.now()/1000,S=seats(),FALL=Math.sqrt(2*1500/G);
  const prog=(a,b)=>{const p=gl.createProgram(),s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);gl.attachShader(p,o);return o},x=s(gl.VERTEX_SHADER,a),y=s(gl.FRAGMENT_SHADER,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('BOX: '+gl.getShaderInfoLog(x)+gl.getShaderInfoLog(y)+gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const m=gl.getActiveUniform(p,i).name;u[m]=gl.getUniformLocation(p,m)}return{p,u}};
  /* лицо и спинка плитки снимаются с той же модели, что висит на сцене */
  function skin(){const c=document.createElement('canvas');c.width=1024;c.height=301;const g=c.getContext('2d');g.fillStyle='#6b3d12';g.fillRect(0,0,1024,301);
    try{const t=document.createElement('canvas');t.width=1024;t.height=602;const u=UCTile.mount(t,{});for(const[i,p]of[[0,Math.PI/2],[1,-Math.PI/2]]){u.draw({yaw:0,pitch:p,el:0,zoom:12*(1024/602)/(6*1.55)*.985});g.drawImage(t,i*512,0,512,301)}const e=u.gl.getExtension('WEBGL_lose_context');e&&e.loseContext()}catch(e){}return c}
  function init(g){gl=g;R={box:prog(VB,FB),tile:prog(VI,FI),sh:prog(VQ,FS),comp:prog(VQ,FC),F:null};const F=gl.FLOAT,buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b},at=(i,n,st,o,dv)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,F,false,st,o);if(dv)gl.vertexAttribDivisor(i,1)};
    const C=crate(),M=tileMesh();R.nb=C.length/12;R.nt=M.length/6;
    R.vb=gl.createVertexArray();gl.bindVertexArray(R.vb);buf(C);at(0,3,48,0);at(1,3,48,12);at(2,4,48,24);at(3,2,48,40);
    R.vi=gl.createVertexArray();gl.bindVertexArray(R.vi);buf(M);at(0,3,24,0);at(1,3,24,12);R.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,R.ib);R.data=new Float32Array(S.length*13);gl.bufferData(gl.ARRAY_BUFFER,R.data.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++)at(2+i,3,52,i*12,1);at(6,1,52,48,1);
    R.vq=gl.createVertexArray();gl.bindVertexArray(R.vq);buf(new Float32Array([0,0,1,0,0,1,1,1]));at(0,2,0,0);gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);const tx=(f)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);f();gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return x};
    R.wood=tx(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,wood()));R.skin=tx(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,skin()))}
  function target(w,h){let f=R.F;if(f&&f.w===w&&f.h===h)return f;if(f){gl.deleteFramebuffer(f.a);gl.deleteFramebuffer(f.b);gl.deleteTexture(f.t);gl.deleteRenderbuffer(f.c);gl.deleteRenderbuffer(f.d)}
    f=R.F={w,h,a:gl.createFramebuffer(),b:gl.createFramebuffer(),t:gl.createTexture(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()};const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER,f.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,f.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f.a);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,f.c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,f.d);
    gl.bindTexture(gl.TEXTURE_2D,f.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f.b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,f.t,0);return f}
  /* падение ящика с двумя короткими отскоками */
  const HIT=Math.sqrt(2*1700/G),crY=u=>{if(u<HIT)return 1700-G*u*u/2;u-=HIT;for(const v of[620,230]){const d=2*v/G;if(u<d)return v*u-G*u*u/2;u-=d}return 0};
  /* где плитка сейчас: летит, стукнулась, легла или улетает обратно в трубу */
  function pose(x,t){const s=S[x.i],u=t-x.t0;if(u<0)return null;let p,q;const spin=f=>mul(rot(s.w,s.a*f),s.R);
    if(s.out){const T1=Math.sqrt(2*(1700-s.from[1])/G),T2=.46+.14*s.v;if(u<T1)p=[s.from[0],1700-G*u*u/2,s.from[2]],q=spin(1.6-.6*u/T1);
      else{const k=Math.min(1,(u-T1)/T2),h=s.from[1]-s.p[1],b=k<1?0:Math.max(0,1-(u-T1-T2)/.22);p=[s.from[0]+(s.p[0]-s.from[0])*k,s.p[1]+h*(1-k*k)+150*k*(1-k)*2+(b>0?16*Math.sin(Math.PI*(1-b))*b:0),s.from[2]+(s.p[2]-s.from[2])*k];q=spin((1-k)*(1-k*.4))}}
    else{const H0=1700,Tf=Math.sqrt(2*(H0-s.p[1])/G),k=Math.min(1,u/Tf),b=k<1?0:Math.max(0,1-(u-Tf)/.26);p=[s.p[0]+s.dx*(1-k)*.6,k<1?H0-G*u*u/2:s.p[1]+20*b*Math.sin(Math.PI*(1-b)),s.p[2]*(.35+.65*k)];q=spin(1-k+.05*b*Math.sin(b*9))}
    if(x.out!=null){const d=Math.max(0,t-x.out);p=[p[0]*(1-Math.min(.6,d)),p[1]+d*d*8200,p[2]]}return{p,R:q}}
  const land=x=>{const s=S[x.i];return x.t0+Math.sqrt(2*(1700-(s.out?s.from[1]:s.p[1]))/G)};
  function pre(X){const t=now(),dt=cl(t-tm,0,.05);tm=t;if(!B){last=t;return}
    if(!T.held){T.vy+=(-46*T.yaw-7.5*T.vy)*dt;T.yaw+=T.vy*dt}
    L=L.filter(x=>x.out==null||t<x.out+.5);if(B.out!=null&&t>B.out+.6){B=null;L=[];last=t;return}
    const h=B.t0+HIT,u=t-h;if(u>0&&u<1.2){X.kx+=.8*Math.min(1,u/.03)*Math.exp(-u/.22)}
    if(last>=0&&B.out==null){if(last<h&&t>=h&&t-h<.5){A.sfx('boxthud',thud,.8,1,0);A.hit(.35)}
      let m=0;for(const x of L){const a=land(x);if(a>last&&a<=t&&x.out==null){X.kx+=.03;if(m++<1&&t-snd>.055){snd=t;A.sfx('uc',UCDrop.clink,.16+.16*S[x.i].v,.92+.34*S[x.i].v,cl(S[x.i].p[0]/900,-.6,.6))}}}}
    last=t}
  let snd=0;
  function draw(g,X){if(!B)return;const t=tm,u=t-B.t0;if(u<0)return;const V=X.V,k=X.W/V.w,E=X.E,sag=.5*(E[9]+E[10]),on=X.g<9?cl((X.g-3.25)/.15,0,1):1,br=(1-.24*sag)*(.10+.90*on)*(1+.03*E[1]+.18*X.kx)*1.5;
    const ho=t-T.hop,hy=ho>=0&&ho<.30?62*Math.sin(Math.PI*ho/.30):0;let by=crY(u)+hy;if(B.out!=null){const d=t-B.out;by+=d*d*8200}
    const vis=L.map(x=>pose(x,t)&&[x,pose(x,t)]).filter(Boolean);let n=0,fill=0;for(const[x,p]of vis){const o=n*13;R.data.set(p.R,o);R.data.set(p.p,o+9);R.data[o+12]=S[x.i].out?0:1;n++;if(t>land(x)&&x.out==null&&!S[x.i].out)fill++}fill=Math.min(1,fill/FULL);
    const x0=CX-880,x1=CX+880,y0=Math.min(560,V.y+V.h),y1=HOR+EYE*1.22,sx=Math.floor((x0-V.x)*k),sy=Math.floor((y0-V.y)*k),sw=Math.ceil((x1-x0)*k),sh=Math.ceil((y1-y0)*k);if(sw<8||sh<8)return;
    const ss=Math.min(1.6,1500/Math.max(sw,sh)),f=target(Math.round(sw*ss),Math.round(sh*ss)),v=[V.x+sx/k,V.y+sy/k,sw/k,sh/k],yaw=YAW+T.yaw,rm=rot([0,1,0],yaw);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f.a);gl.viewport(0,0,f.w,f.h);gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);
    let P=R.sh;gl.useProgram(P.p);gl.uniform4fv(P.u.uV,v);gl.uniform4f(P.u.uA,Math.cos(yaw),Math.sin(yaw),Math.max(0,by),by>900?0:1-by/900);gl.bindVertexArray(R.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    if(n){gl.bindBuffer(gl.ARRAY_BUFFER,R.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.data.subarray(0,n*13))}
    gl.enable(gl.DEPTH_TEST);for(const m of[-1,1]){if(m>0)gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(true,true,true,m>0);
      P=R.box;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,R.wood);const com=()=>{gl.uniform1i(P.u.uT,0);gl.uniform4fv(P.u.uV,v);gl.uniform1f(P.u.uM,m);gl.uniform1f(P.u.uMf,m);gl.uniform1f(P.u.uB,br);gl.uniformMatrix3fv(P.u.uR,false,rm)};com();gl.uniform3f(P.u.uP,0,by,0);gl.uniform1f(P.u.uFl,fill);gl.bindVertexArray(R.vb);gl.drawArrays(gl.TRIANGLES,0,R.nb);
      if(n){P=R.tile;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,R.skin);com();gl.uniform3f(P.u.uP,0,hy*.8+(B.out!=null?by:0),0);gl.uniform1f(P.u.uSz,TS);gl.bindVertexArray(R.vi);gl.drawArraysInstanced(gl.TRIANGLES,0,R.nt,n)}}
    gl.colorMask(true,true,true,true);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f.b);gl.blitFramebuffer(0,0,f.w,f.h,0,0,f.w,f.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.viewport(sx,X.H-sy-sh,sw,sh);P=R.comp;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,f.t);gl.uniform1i(P.u.uT,0);gl.bindVertexArray(R.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.viewport(0,0,X.W,X.H);gl.bindVertexArray(null)}
  const off=A.layer({init,pre,draw});
  const api={get on(){return!!B&&B.out==null},get n(){return want},count,seats:S.length,get full(){return FULL},view:T,
    set(v){if(gone)return;const t=now(),n=count(v);want=n;if(!B||B.out!=null){B={t0:Math.max(t+(B?.5:.25),t+4.1-A.age),out:null};L=[];last=t}
      const live=L.filter(x=>x.out==null),c=live.length;if(n>c){const st=Math.max(t,B.t0+HIT+.22),d=Math.min(.085,1.7/(n-c));for(let i=c;i<n;i++){L=L.filter(x=>x.i!==i||x.out==null);L.push({i,t0:st+(i-c)*d,out:null})}}
      else live.slice(n).reverse().forEach((x,j)=>{x.out=t+Math.min(.5,j*.012);if(x.t0>t)x.out=t-9})},
    hide(){if(B&&B.out==null){if(B.t0>now())B=null,L=[];else B.out=now()}},clear(){B=null;L=[]},hop(){if(this.on&&now()>B.t0+HIT+.4)T.hop=now()},drag(px){T.held=1;T.yaw=cl(px*.006,-.9,.9);T.vy=0},drop(){T.held=0},
    destroy(){gone=true;off();B=null;L=[]}};
  return api}
window.UCBox={mount,count,seats};
})();
