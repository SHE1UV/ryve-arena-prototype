/* RYVE ARENA: одна плитка UC отдельным слоем поверх живого фона.
   const uc = UCDrop.mount(arena, {mode:'fall'});    падает из трубы на подиум и ложится
   const uc = UCDrop.mount(arena, {mode:'hover'});   падает из трубы, замедляется и парит посередине
   В зависании плитку можно крутить пальцем, мышкой или стрелками. {turn:false} выключить вращение.
   uc.again() повторить. {start:false} не ронять самой. {lamp:true} плитка с подсветкой.
   Нужны arena.js и plitka.js. Мир: центр площадки подиума в нуле, Y вверх, Z к зрителю, единица = точка исходной картинки. */
(function(){
'use strict';
const U=UCTile,TAU=Math.PI*2,RATE=120,REC=RATE,TH=U.T*2,HZ=.294,OUT=U.OUT,SC=1.095,G=6686*SC,V0=G*1.004/1.5,TF=V0/G;
const CX=2443,HOR=1562,EYE=466,DS=5299,RD=686,M0=[724,587,124];              /* камера, радиус площадки, устье трубы: сняты с фона */
let S=330;
const mul=(a,b)=>{const r=new Array(9);for(let c=0;c<3;c++)for(let i=0;i<3;i++)r[c*3+i]=a[i]*b[c*3]+a[3+i]*b[c*3+1]+a[6+i]*b[c*3+2];return r};
const ap=(m,x,y,z)=>[m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z];
const tr=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const rot=(w,h)=>{const l=Math.hypot(w[0],w[1],w[2]);if(l<1e-9)return[1,0,0,0,1,0,0,0,1];const x=w[0]/l,y=w[1]/l,z=w[2]/l,c=Math.cos(l*h),s=Math.sin(l*h),k=1-c;
  return[c+x*x*k,y*x*k+z*s,z*x*k-y*s,x*y*k-z*s,c+y*y*k,z*y*k+x*s,x*z*k+y*s,y*z*k-x*s,c+z*z*k]};
const ortho=m=>{let a=[m[0],m[1],m[2]],b=[m[3],m[4],m[5]];let l=Math.hypot(...a);a=a.map(v=>v/l);const c=cr(a,b);l=Math.hypot(...c);const e=c.map(v=>v/l),f=cr(e,a);return[...a,...f,...e]};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10)},rad=Math.PI/180;

/* ---------- падение: движение из RYVE-UC-60-V2, те же наклон, вращение, упругость и трение ---------- */
function solveV2(){
  const K=1850/940*SC,RF=1.5,g=1510*K,hz=3600,h=1/hz,ey=S*TH,ez=S*HZ*2,I=[12/(ez*ez+ey*ey),12/(S*S+ez*ez),12/(S*S+ey*ey)],u=[0,1,0],sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  const pts=OUT.map(([x,z])=>[(x-Math.sign(x)*.003)*S,-ey/2,(z-Math.sign(z)*.003)*S]);
  let R=mul(mul(rot(u,-7*rad),rot([0,0,1],2.1*rad)),rot([1,0,0],8*rad)),v=[21*K,-g*1.004,10*K],w=[-1.94,.415,-.135];
  const floorY=()=>{let l=0;for(const p of pts)l=Math.max(l,-ap(R,...p)[1]);return l},inv=x=>{const l=tr(R,x);return ap(R,l[0]*I[0],l[1]*I[1],l[2]*I[2])},imp=(d,c)=>{const q=inv(d);w=w.map((k,i)=>k+q[i]*c)};
  let p=[0,floorY(),0];const R0=R,p0=p.slice(),v0=v.map(x=>x*RF),w0=w.map(x=>x*RF),F=[],ev=[];
  for(let i=0;i<hz;i++){if(i%(hz/RF/REC)===0)F.push([...p,...R]);
    for(let it=0;it<10;it++){let vm=-1e-4,b=null;for(const q of pts){const a=ap(R,...q);if(p[1]+a[1]>.016)continue;const vn=v[1]+w[2]*a[0]-w[0]*a[2];if(vn<vm){vm=vn;b=a}}if(!b)break;
      let l=cr(b,u);const j=-(1+.235*sm(38*K,360*K,-vm))*vm/(1+dt(l,inv(l)));v[1]+=j;imp(l,j);const c=cr(w,b),tv=[v[0]+c[0],0,v[2]+c[2]],vt=Math.hypot(tv[0],tv[2]);
      if(vt>1e-6){const d=[tv[0]/vt,0,tv[2]/vt];l=cr(b,d);const jt=Math.min(.32*j,vt/(1+dt(l,inv(l))));v[0]-=d[0]*jt;v[2]-=d[2]*jt;imp(l,-jt)}
      if(j>.03*g)ev.push([i*h/RF,j/g/.42,p[0]+b[0],p[2]+b[2]])}
    if(i>24&&dt(v,v)<1&&dt(w,w)<4e-5&&p[1]<ey/2+.1)break;
    p=p.map((k,c)=>k+v[c]*h);p[1]-=g*h*h/2;v[1]-=g*h;R=ortho(mul(rot(w,h),R));p[1]=Math.max(p[1],floorY())}
  const yaw=Math.atan2(-R[2],R[0]);F.push([p[0],ey/2,p[2],...rot(u,yaw)]);const e2=[];for(const x of ev){const l=e2[e2.length-1];if(l&&x[0]-l[0]<.03){if(x[1]>l[1])l[1]=x[1]}else e2.push(x.slice())}
  return{F,ev:e2,dur:(F.length-1)/REC,R0,p0,v0,w0,off:[p[0],p[2]],yaw}}

let SIM=null;const sim=()=>SIM||(SIM=solveV2());
const mixR=(a,b,k)=>ortho(a.map((x,i)=>x+(b[i]-x)*k));
function poseFall(u){
  const s=sim(),tau=u-TF;let p,R;
  if(tau<0){const A=.33,f=-A*(1-Math.exp(tau/A));R=mul(rot(s.w0,f),s.R0);                      /* в полёте лицом к зрителю, на ребро не встаёт */
    p=[s.p0[0]+s.v0[0]*tau,s.p0[1]+s.v0[1]*tau-G*tau*tau/2,s.p0[2]+s.v0[2]*tau]}
  else{const f=Math.min(tau*RATE,s.F.length-1),i=Math.min(f|0,s.F.length-2),a=s.F[i],b=s.F[i+1],m=a.map((x,j)=>x+(b[j]-x)*(f-i));p=m.slice(0,3);R=ortho(m.slice(3))}
  return{p:[p[0]-s.off[0],p[1],p[2]-s.off[1]],R,v:tau<0?V0+G*tau:0}}
/* ---------- зависание: падает, мягко тормозит, чуть проседает и парит ---------- */
const HY=600,GH=4600;let PATH=null;
const path=()=>{if(PATH)return PATH;const F=[],h=1/1200;let y=1660,v=0;for(let i=0;i<1200*4;i++){if(i%10===0)F.push([y,v]);const k=ss((1080-y)/330),w=6.2;v+=((-GH)*(1-k)+k*(-w*w*(y-HY)-2*.80*w*v))*h;y+=v*h}return PATH=F};
function poseHover(u,T){
  const F=path(),f=Math.min(Math.max(0,u)*120,F.length-1.001),i=f|0,y=F[i][0]+(F[i+1][0]-F[i][0])*(f-i),v=F[i][1],a=ss((u-.9)/1.8),x=Math.min(1,Math.max(0,u)/2.3),c=1-Math.pow(1-x,3.2),k=T?T.calm:1;
  const pit=.62+.36*ss(u/1.5)+a*k*.055*Math.sin(TAU*u/4.8),spin=-.42*(1-c)+.10*Math.sin(TAU*x)*(1-x)+a*k*.030*Math.sin(TAU*u/6+1),yaw=-.55*(1-c)+a*k*.30*Math.sin(TAU*u/8)+(T?T.yaw:0);
  const q=Math.PI/2+(pit-Math.PI/2)*Math.cos(T?T.yaw:0);                     /* с обеих сторон плитка наклонена к зрителю одинаково */
  let R=mul(rot([0,1,0],yaw),mul(rot([1,0,0],q),rot([0,1,0],spin)));if(T&&T.tilt)R=mul(rot([1,0,0],T.tilt),R);
  return{p:[0,y+a*15*Math.sin(TAU*u/4),0],R,v:Math.max(0,-v)}}

/* ---------- шейдеры ---------- */
const H='#version 300 es\nprecision highp float;precision highp sampler2D;\n',C=o=>Object.entries(o).map(([k,v])=>'const float '+k+'='+(+v).toFixed(5)+';').join('');
const CON=C({CX,HOR,EYE,DS,RD,TH})+'float sst(float a,float b,float x){return smoothstep(a,b,x);}';
/* uV: вид сцены, uQd: точек экрана на единицу сцены, окно плитки x, y, размер. uM: 1 плитка, -1 её отражение */
const VT=`#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec2 m;uniform mat3 uR;uniform vec3 uO,uP;uniform vec4 uV,uQd;uniform float uM,uSz;out vec3 lp,ln,wp;out vec2 sp;flat out vec2 k;
void main(){lp=a;ln=n;k=m;vec3 r=uR*a;wp=r+uO;vec3 w=r*uSz+uP;w.y*=uM;float d=${DS}.-w.z,s=${DS}./d;sp=vec2(${CX}.+w.x*s,${HOR}.+(${EYE}.-w.y)*s);
  vec2 e=((sp-uV.xy)*uQd.x-uQd.yz)/uQd.w*2.-1.;gl_Position=vec4(e.x,-e.y,(d-${DS}.)/900.,1.)*(d/${DS}.);}`;
let FT=U.FS;const sub=(a,b)=>{if(FT.split(a).length!==2)throw Error('UC: '+a);FT=FT.replace(a,b)};
sub('uniform float uL;','uniform float uL;uniform vec3 uEy;uniform float uB,uM,uH;in vec2 sp;');
sub(/float c0=cos.*?,n=normalize\(ln\);/.exec(FT)[0],'vec3 V=normalize(uEy-wp),n=normalize(ln);');
sub('c+=vec3(.30,.15,.055)*ss(.1,-.7,r.y)*.55;','c+=vec3(.30,.15,.055)*ss(.1,-.7,r.y)*.55;c+=vec3(1.,.66,.33)*.34*ss(.22,.72,abs(r.x))*ga((r.y-.45)/.60);');   /* боковой свет луча: при повороте UC не гаснут */
sub('col=1.-exp(-col*1.32);','col*=uB*vec3(1.07,.94,.74);col=1.-exp(-col*1.32);');
sub('o=vec4(clamp(col,0.,1.),1.);',`float hd=1.;
  /* пока плитка в трубе, её закрывает ближняя кромка */
  if(uM>0.){float x=(sp.x-${CX}.)/${M0[1]}.,y=sp.y-${M0[0]}.+${M0[2]}.*sqrt(max(0.,1.-x*x));hd=smoothstep(0.,max(1.,length(vec2(dFdx(sp.y),dFdy(sp.y)))*2.),y);col=mix(col,vec3(.86,.45,.10),.30*smoothstep(${M0[0]+190}.,${M0[0]-60}.,sp.y));}
  o=vec4(clamp(col,0.,1.)*hd,hd);`);
const VQ=H+'layout(location=0)in vec2 a;void main(){gl_Position=vec4(a*2.-1.,0,1);}';
/* сведение: 3 на 3 точки на точку экрана, при падении короткий смаз по вертикали */
const FC=H+`uniform sampler2D uT;uniform vec3 uW;uniform float uBl;out vec4 o;
void main(){vec2 b=(gl_FragCoord.xy-uW.xy)/uW.z,x=vec2(1./(3.*uW.z));o=vec4(0);float n=0.;int m=uBl>.6?12:1;for(int j=0;j<m;j++){float f=m>1?(float(j)/11.-.5)*uBl/uW.z:0.;for(int y=-1;y<2;y++)for(int i=-1;i<2;i++){vec2 q=b+vec2(float(i),float(y))*x+vec2(0.,f);if(q.y>0.&&q.y<1.)o+=textureLod(uT,q,0.);n++;}}o/=n;}`;
/* тень и отражение на верхней площадке */
const FS=H+CON+`out vec4 o;uniform sampler2D uT;uniform vec4 uV,uA,uBx;uniform vec3 uW;uniform vec2 uK;uniform float uSz;
void main(){vec2 p=vec2(gl_FragCoord.x,uK.y-gl_FragCoord.y)/uK.x+uV.xy;float s=(p.y-HOR)/EYE;if(s<.7)discard;float z=DS-DS/s,x=(p.x-CX)/s,in1=sst(RD-4.,RD-14.,length(vec2(x,z)));if(in1<=0.)discard;
  vec2 q=vec2(x,z)-uA.xy;q=vec2(dot(q,uA.zw),dot(q,vec2(-uA.w,uA.z)));float h=max(0.,uBx.z+uBx.w*q.y);vec2 a=abs(q)-uBx.xy;float sd=max((a.x*.88+a.y+22.)*.75,max(a.x,a.y));
  float sh=1.-.62*sst(16.+h*.75,-14.-h*.55,sd)/(1.+h*h/1.4e4);sh*=1.-.55*sst(70.,-10.,sd)/(1.+h*h/500.);sh*=1.-.55*sst(9.,0.,sd)/(1.+h*h/30.);sh*=1.-.30*sst(260.,-160.,sd)*sst(60.,300.,h)*exp(-h/900.);
  vec4 r=vec4(0);float w=0.;vec2 u=(gl_FragCoord.xy-uW.xy)/uW.z;for(int i=-4;i<=4;i++){float f=float(i),k=exp(-f*f/7.);vec2 t=u+vec2(0.,f*(5.+h*.04)*uK.x*.55/uW.z);if(t.y>0.&&t.y<1.&&t.x>0.&&t.x<1.)r+=textureLod(uT,t,2.2+min(2.,h*.004))*k;w+=k;}r/=w;
  float fr=.34/(1.+h*h/2.6e5);o=vec4(r.rgb*fr*in1,(1.-sh*(1.-r.a*.30))*in1);}`;
/* пыль от удара */
const VD=H+CON+`layout(location=0)in vec4 a;uniform vec4 uV,uI;uniform vec2 uJ;uniform float uS;out float w;float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){float u=uI.w,b=.55+.75*a.y,l=u/b;float an=a.x*6.2832,v=(130.+420.*a.z*a.z)*uJ.x,rr=120.+50.*h(a.w)+v*(1.-exp(-3.2*u))/3.2;vec3 P=vec3(uI.x+cos(an)*rr*1.15,uJ.y+3.+(20.+95.*h(a.w+3.))*uJ.x*(1.-exp(-2.6*u))-26.*u*u,uI.z+sin(an)*rr*.75);
  float s=DS/(DS-P.z);vec2 p=vec2(CX+P.x*s,HOR+(EYE-P.y)*s),e=(p-uV.xy)/uV.zw*2.-1.;float r2=length(P.xz);
  w=l<1.?sst(0.,.10,l)*(1.-l)*(1.-l)*(.35+.65*h(a.w+7.))*min(1.,uJ.x*1.3)*sst(RD-10.,RD-120.,r2):0.;gl_Position=vec4(e.x,-e.y,0,1);gl_PointSize=max(1.,(2.6+4.2*h(a.w+11.)*h(a.w+2.))*uS);}`;
const FD=H+'in float w;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;o=vec4(vec3(1.,.66,.30)*exp(-d*2.5)*w*.85,0.);}';


/* ---------- звук ---------- */
const clink=sr=>{const n=Math.round(.9*sr),x=new Float32Array(n),r=rng(31);let z=0,ph=0;const M=[[1240,.30,.13],[1985,.26,.17],[2870,.20,.12],[3790,.15,.085],[5260,.11,.055],[7150,.07,.035]];
  for(let i=0;i<n;i++){const t=i/sr;ph+=TAU*(105+150*Math.exp(-t/.012))/sr;z+=((r()*2-1)-z)*.5;let v=Math.sin(ph)*Math.exp(-t/.045)*.62+z*Math.exp(-t/.0045)*.75;for(const[f,a,d]of M)v+=a*Math.sin(TAU*f*t+f)*Math.exp(-t/d)*(1-Math.exp(-t/.0006));x[i]=Math.tanh(v*1.05)*.62*Math.min(1,(n-i)/(.1*sr))}return x};

const air=sr=>{const n=Math.round(1.7*sr),x=new Float32Array(n),r=rng(77);let a=0,b=0,ph=0;for(let i=0;i<n;i++){const t=i/sr,e=Math.exp(-Math.pow((t-.42)/.26,2)),c=.02+.10*e;a+=((r()*2-1)-a)*c;b+=(a-b)*c;ph+=TAU*(92+46*Math.exp(-t/.5))/sr;x[i]=Math.tanh(b*3.4*e+Math.sin(ph)*.20*Math.exp(-Math.pow((t-.75)/.40,2)))*Math.min(1,t/.03)*Math.min(1,(n-i)/(.2*sr))}return x};

function mount(A,opt){
  opt=opt||{};const mode=opt.mode==='hover'?'hover':'fall',rec=!!opt.record,big=opt.size||(mode==='hover'?330:248);S=big;SIM=null;sim();
  const calm=!rec&&matchMedia('(prefers-reduced-motion: reduce)').matches,clock=()=>rec?tm:performance.now()/1000;
  let gl=null,R={},L=[],last=-1,tm=0;
  const T={yaw:0,tilt:0,vy:0,vt:0,to:0,calm:1,held:false,id:null,x:0,y:0,at:0,css:1,ox:0,oz:0,grab:0};let pad=null,FL=null;
  const pose=mode==='hover'?poseHover:poseFall,ev=mode==='fall'?sim().ev:[],CT=.50;
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o};
  const prog=(a,b)=>{const p=gl.createProgram(),x=sh(gl.VERTEX_SHADER,a),y=sh(gl.FRAGMENT_SHADER,b);gl.attachShader(p,x);gl.attachShader(p,y);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('UC: '+gl.getShaderInfoLog(x)+gl.getShaderInfoLog(y)+gl.getProgramInfoLog(p));
    const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const m=gl.getActiveUniform(p,i).name;u[m.replace('[0]','')]=gl.getUniformLocation(p,m)}return{p,u}};
  function init(g){gl=g;R={tile:prog(VT,FT),floor:prog(VQ,FS),comp:prog(VQ,FC),dust:prog(VD,FD),T:[]};
    const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)},M=U.mesh();R.n=M.length/8;
    R.vt=gl.createVertexArray();gl.bindVertexArray(R.vt);buf(M);for(const[i,n,o]of[[0,3,0],[1,3,12],[2,2,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)}
    R.vq=gl.createVertexArray();gl.bindVertexArray(R.vq);buf(new Float32Array([0,0,1,0,0,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const r=rng(55),d=[];R.nd=150;for(let i=0;i<R.nd;i++)d.push(r(),r(),r(),r()*97);R.vd=gl.createVertexArray();gl.bindVertexArray(R.vd);buf(new Float32Array(d));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);const x=R.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,U.paint());gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);
    gl.useProgram(R.tile.p);gl.uniform4fv(R.tile.u.uS,U.SEG);gl.uniform4fv(R.tile.u.uQ,U.OSEG)}
  function target(i,n){let q=R.T[i];if(q&&q.n===n)return q;if(q){gl.deleteFramebuffer(q.f);gl.deleteTexture(q.t);gl.deleteRenderbuffer(q.d)}
    q=R.T[i]={n,t:gl.createTexture(),f:gl.createFramebuffer(),d:gl.createRenderbuffer()};gl.bindTexture(gl.TEXTURE_2D,q.t);gl.texStorage2D(gl.TEXTURE_2D,i?Math.min(6,1+Math.floor(Math.log2(n))):1,gl.RGBA8,n,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER,q.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,n,n);gl.bindFramebuffer(gl.FRAMEBUFFER,q.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,q.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,q.d);return q}
  const hits=t=>{const h=[];for(const x of L)for(const e of ev){const a=x.t0+TF+e[0];if(a<=t&&t-a<2.2&&(x.out==null||a<x.out))h.push({t:a,j:e[1]})}return h};
  function pre(X){const t=X.rec?X.t:performance.now()/1000;if(!X.rec&&pad)turn(t-tm,X.V);tm=t;L=L.filter(x=>x.out==null||t<x.out+.6);if(!L.length){last=t;return}
    let k=0,b=0;const h=hits(t);for(const e of h){const u=t-e.t;k+=e.j*.95*Math.min(1,u/.03)*Math.exp(-u/.24)}
    for(const x of L){const u=t-x.t0;if(u>-.12&&u<.9)b=Math.max(b,.45*Math.exp(-Math.pow((u-.17)/.13,2)));if(mode==='hover'&&u>0)k+=.30*Math.exp(-Math.pow((u-.95)/.34,2));
      if(!X.rec&&mode==='hover'&&last<x.t0+.12&&t>=x.t0+.12&&x.out==null&&t-x.t0<.6)A.sfx('ucair',air,.55,1,0)}
    X.kx+=Math.min(1,k);X.ky+=b;
    if(!X.rec&&last>=0){let m=0;for(const e of h)if(e.t>last&&m<3){m++;const p=Math.min(1,e.j);A.sfx('uc',clink,.62*Math.pow(p,.8),.96+.05*m,0);if(p>.45)A.hit(.30*p)}}
    last=t}
  function one(X,x){const t=tm,u=t-x.t0;if(u<0)return;if(rec&&opt.script)Object.assign(T,opt.script(u));const q=pose(u,T),V=X.V,k=X.W/V.w,E=X.E;q.p[0]+=T.ox;q.p[2]+=T.oz;if(x.out!=null){const d=Math.max(0,t-x.out);q.p[1]+=d*d*(mode==='hover'?9000:5200)}
    const cs=DS/(DS-q.p[2]),win=Math.ceil(S*1.30*k+6),n=win*3>2400?win*2:win*3,vv=[V.x,V.y,V.w,V.h];
    const sag=.5*(E[9]+E[10]),on=X.g<9?Math.max(0,Math.min(1,(X.g-3.25)/.15)):1,B=(1-.24*sag)*(.12+.88*on)*(1+.03*E[1]+.35*X.ky+.18*X.kx)*(opt.light||1)*(1+T.oz/7200);
    const box=m=>{const cx=(CX+q.p[0]*cs-V.x)*k,cy=(HOR+(EYE-q.p[1]*m)*cs-V.y)*k;return[Math.round(cx-win/2),Math.round(cy-win/2)]};
    gl.activeTexture(gl.TEXTURE0);let P=R.tile;const rend=(i,m)=>{const o=box(m),N=i?win:n,f=target(i,N);gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.viewport(0,0,N,N);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.frontFace(m<0?gl.CW:gl.CCW);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,R.tex);gl.uniform1i(P.u.uT,0);gl.uniformMatrix3fv(P.u.uR,false,q.R);const oy=Math.min(1.1,Math.max(0,q.p[1]/S*.22));gl.uniform3f(P.u.uO,0,oy,0);gl.uniform3f(P.u.uP,...q.p);gl.uniform3f(P.u.uEy,-q.p[0]/S,oy+(EYE*m-q.p[1])/S,(DS-q.p[2])/S);gl.uniform4fv(P.u.uV,vv);gl.uniform4f(P.u.uQd,k,o[0],o[1],win);gl.uniform1f(P.u.uM,m);gl.uniform1f(P.u.uSz,S);gl.uniform1f(P.u.uB,B);gl.uniform1f(P.u.uL,opt.lamp?1:0);
      gl.bindVertexArray(R.vt);gl.drawArrays(gl.TRIANGLES,0,R.n);gl.disable(gl.CULL_FACE);gl.frontFace(gl.CCW);gl.disable(gl.DEPTH_TEST);return[f,o]};
    const vis=q.p[1]<1500,[f1,o1]=rend(1,-1),[f0,o0]=rend(0,1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(R.vq);
    if(vis){gl.viewport(0,0,X.W,X.H);P=R.floor;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,f1.t);gl.generateMipmap(gl.TEXTURE_2D);const Q=q.R,ct=Math.max(.02,Math.hypot(Q[6],Q[8])),hz=HZ*S*ct+TH/2*S*Math.hypot(Q[3],Q[5]),bot=q.p[1]-Math.abs(Q[7])*HZ*S-Math.abs(Q[4])*TH/2*S-Math.abs(Q[1])*.3*S,l=Math.hypot(Q[0],Q[2])||1;
      gl.uniform1i(P.u.uT,0);gl.uniform4fv(P.u.uV,vv);gl.uniform2f(P.u.uK,k,X.H);gl.uniform3f(P.u.uW,o1[0],X.H-o1[1]-win,win);gl.uniform4f(P.u.uA,q.p[0],q.p[2],Q[0]/l,Q[2]/l);gl.uniform4f(P.u.uBx,.497*S*Math.min(1,l),hz,Math.max(0,bot)+HZ*S*Math.abs(Q[7]),-Q[7]/ct);
      const y0=Math.floor(X.H-(HOR+EYE*1.20-V.y)*k),y1=Math.ceil(X.H-(HOR+EYE*.86-V.y)*k),x0=Math.floor((CX-820-V.x)*k),x1=Math.ceil((CX+820-V.x)*k);gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,Math.max(0,x1-x0),Math.max(0,y1-y0));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.SCISSOR_TEST)}
    const hs=hits(t).filter(e=>e.j>.12&&t-e.t<1.4).slice(-6);if(hs.length&&x.out==null){gl.viewport(0,0,X.W,X.H);P=R.dust;gl.useProgram(P.p);gl.bindVertexArray(R.vd);gl.uniform4fv(P.u.uV,vv);gl.uniform1f(P.u.uS,k*.85);for(const e of hs){gl.uniform4f(P.u.uI,0,0,0,t-e.t);gl.uniform2f(P.u.uJ,Math.min(1,e.j*1.1),0);gl.drawArrays(gl.POINTS,0,R.nd)}gl.bindVertexArray(R.vq)}
    gl.viewport(o0[0],X.H-o0[1]-win,win,win);P=R.comp;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,f0.t);gl.uniform1i(P.u.uT,0);gl.uniform3f(P.u.uW,o0[0],X.H-o0[1]-win,win);gl.uniform1f(P.u.uBl,(x.out==null?q.v:0)*k/420);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.viewport(0,0,X.W,X.H)}
  function draw(g,X){if(!L.length)return;for(const x of L)one(X,x);gl.bindVertexArray(null)}
  /* ---------- вращение: палец ведёт плитку, после отпускания она плавно доезжает и всегда встаёт лицом ---------- */
  const W0=2.2;
  function turn(dt,V){dt=Math.min(.05,Math.max(0,dt));
    if(!T.held){const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){T.vy+=(-W0*W0*(T.yaw-T.to)-2*W0*T.vy)*h;T.yaw+=T.vy*h;T.vt+=(-9*T.tilt-6*T.vt)*h;T.tilt+=T.vt*h}}
    const busy=T.held||Math.abs(T.vy)>.05||Math.abs(T.yaw-T.to)>.02;T.calm+=((busy?0:1)-T.calm)*(1-Math.exp(-dt*(busy?6:1.6)));
    const c=A.canvas,k=c.clientWidth/V.w,x=c.offsetLeft+(CX-V.x)*k,y=c.offsetTop+(HOR+EYE-HY-V.y)*k,w=Math.max(150,S*1.35*k),h=Math.max(120,S*1.1*k),z=[x-w/2,y-h/2,w,h].map(Math.round).join();T.css=S*k;
    /* смена номинала: плитка уходит вглубь, номинал меняется, и она снова выходит вперёд */
    if(FL){FL.t+=dt;if(!FL.back){const z=Math.min(1,FL.t/.24),e=z*z*(3-2*z);T.oz=FL.z0+(-4300-FL.z0)*e;T.ox=FL.x0*(1-e);if(z===1){FL.back=true;FL.t=0;const f=FL.cb;f&&f()}}else{const z=Math.min(1,FL.t/.52),k=z-1;T.oz=-4300*(1-(1+2.2*k*k*k+1.2*k*k));if(z===1){FL=null;T.oz=0}}}
    else T.ox+=(T.grab/k-T.ox)*(1-Math.exp(-dt*(T.grab?22:10)));
    const on=L.some(q=>q.out==null&&tm-q.t0>1);if(pad.z!==z){pad.z=z;pad.style.left=Math.round(x-w/2)+'px';pad.style.top=Math.round(y-h/2)+'px';pad.style.width=Math.round(w)+'px';pad.style.height=Math.round(h)+'px'}if(pad.on!==on){pad.on=on;pad.style.display=on?'block':'none';if(!on)T.held=false}}
  const aim=()=>{T.to=Math.round((T.yaw+T.vy/W0)/TAU)*TAU};
  if(mode==='hover'&&!rec&&!calm&&opt.turn!==false){pad=document.createElement('div');pad.tabIndex=0;pad.setAttribute('role','group');pad.setAttribute('aria-label','Плитка UC: крути пальцем или мышкой, быстрый взмах и стрелки меняют номинал');
    pad.style.cssText='position:absolute;display:none;z-index:2;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline-offset:4px;border-radius:12px';A.canvas.parentElement.appendChild(pad);
    pad.addEventListener('pointerdown',e=>{if(T.held||(e.button||0)>0)return;T.held=true;T.id=e.pointerId;T.x=e.clientX;T.y=e.clientY;T.at=e.timeStamp;T.vy=T.vt=0;pad.setPointerCapture(e.pointerId);pad.style.cursor='grabbing'});
    pad.addEventListener('pointermove',e=>{if(!T.held||e.pointerId!==T.id)return;const g=2.6/Math.max(70,T.css),dx=(e.clientX-T.x)*g,dy=(e.clientY-T.y)*g*.6,dt=Math.max(.004,(e.timeStamp-T.at)/1000),k=Math.min(1,dt/.05);T.x=e.clientX;T.y=e.clientY;T.at=e.timeStamp;T.yaw+=dx;T.tilt=Math.max(-.6,Math.min(.6,T.tilt+dy));T.vy+=(dx/dt-T.vy)*Math.max(.25,k)});
    const end=e=>{if(!T.held||e.pointerId!==T.id)return;T.held=false;pad.style.cursor='grab';if(e.timeStamp-T.at>90)T.vy=0;T.vy=Math.max(-16,Math.min(16,T.vy));aim()};for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,end)}
  const off=A.layer({init,pre,draw});let gone=false;
  const api={mode,again(){T.to=0;T.yaw=Math.atan2(Math.sin(T.yaw),Math.cos(T.yaw));const n=clock(),c=L.some(x=>x.out==null&&x.t0<n);L=c?L.filter(x=>x.t0<n).map(x=>x.out==null?{...x,out:n}:x):[];L.push({t0:calm?n-9:Math.max(n+(c?.45:0),rec?0:n+4.1-A.age),out:null});if(calm)A.draw(0,99)},
    dropAt(t){L=[{t0:t,out:null}]},reset(){L=[];FL=null;T.ox=T.oz=T.grab=0},leave(){const n=clock();FL=null;T.oz=T.grab=0;L=L.filter(x=>x.t0<n).map(x=>x.out==null?{...x,out:n}:x)},pad,drag(px){T.grab=px},
    fling(d,cb){T.grab=0;if(!pad||!L.some(x=>x.out==null&&tm-x.t0>1)){cb&&cb();return}FL={t:0,x0:T.ox,z0:T.oz,cb,back:false};T.vt+=d?.9:.5},timing:{hit:TF,rest:TF+sim().dur,hits:ev.map(e=>[+(TF+e[0]).toFixed(3),+e[1].toFixed(2)])},pose,view:T,destroy(){gone=true;off();L=[];if(pad)pad.remove()}};
  if(opt.start!==false&&!rec)(function go(){if(gone||L.length)return;if(A.ready)api.again();else setTimeout(go,50)})();
  return api}
window.UCDrop={mount,clink,air,FT};
})();
