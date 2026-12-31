/* Арена из огней: сцена подарков ПП.
   Прожекторы с трибун ведут лучом по воздуху и складывают подарок из огоньков, потом на их месте проявляется картинка.
   Цвет подарка расходится от подиума по полю и поднимается по трибунам. Всё считает видеокарта, холст один */
'use strict';
const Ar3=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
let gl,cv,pS,pF,pD,pB,pI,vS,vQ,vD,vB,bD,bB,nS=0,bad=0,on=0;
const NB=8,LA=Array.from({length:NB},(_,i)=>{const a=(172+i*28)/180*Math.PI,k=i%2?1.24:1.42;return[Math.cos(a)*k*1.42,.03+(k-1.02)*.72,Math.sin(a)*k*.98]});
const CAM=`uniform vec2 R;uniform float T,ya,pi_,ds,sy;vec4 proj(vec3 p){float c=cos(ya),s=sin(ya);p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);p.y-=.42;c=cos(pi_);s=sin(pi_);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);float z=ds-p.z,f=1.9*min(1.,.52+.48*R.x/R.y);return vec4(p.x*f*R.y/R.x,p.y*f+sy*z,z*.9-.2,z);}`;
/* свет идёт от середины поля наружу: фронт резкий, хвост мягкий. r: 0 середина, 1 край поля, дальше трибуны */
const WF='float wf(float r){float x=fract(T*.42-r*.86),f=1.-x;return f*f*f*smoothstep(0.,.05,x);}';
const DOT=k=>`in vec4 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;o=vec4(c.rgb*c.a*(exp(-d*${k})*1.3),1.);}`;
const QV='layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}';
const pr=(v,f)=>{const p=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}};
const attr=(...l)=>{let o=0;const s=l.reduce((a,b)=>a+b)*4;l.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,s,o*4);o+=n})};
function boot(){
 /* трибуны: каждая точка это зритель с фонариком, между секторами проходы */
 const o=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let r=0;r<34;r++){const ti=r>16?1:0,R=1.02+r*.040+ti*.10,y=.03+r*.026+ti*.13+r*r*.0004,n=Math.round(300*R);for(let i=0;i<n;i++){const a=(i+rn()*.5)/n*Math.PI*2;if(Math.abs(((a/(Math.PI/12))%1)-.5)>.468)continue;o.push(Math.cos(a)*R*1.42,y+rn()*.006,Math.sin(a)*R*.98,rn(),rn())}}
 nS=o.length/5;
 pS=pr(`layout(location=0)in vec3 a;layout(location=1)in vec2 b;uniform float lv,wv,bt,lf;uniform vec3 li,lh,fo,gc;out vec4 c;${CAM}${WF}
/* в битве правая половина трибун чужая: свой цвет и своё заполнение */
void main(){vec3 p=a;float en=bt*step(0.,a.x),on=smoothstep(b.x-.03,b.x+.02,mix(lv,lf,en)*1.03),d=length(a.xz*vec2(.7,1.))-1.,w=exp(-pow((d-wv*1.6)*7.,2.))*step(wv,1.2);p.y+=on*.010*(.5+.5*sin(T*(3.+b.y*2.)+b.y*40.));gl_Position=proj(p);float z=gl_Position.w,tw=.62+.38*sin(T*(1.2+b.y*3.)+b.x*90.);vec3 l=mix(mix(li*.92,lh,pow(b.y,2.)),mix(fo,vec3(1.,.82,.66),pow(b.y,3.)),en);
/* ближний борт не закрывает товар */float nr=1.-.90*smoothstep(1.35,.55,z-(ds-1.75));c=vec4(mix((vec3(.10,.11,.135)+li*.03)*(.6+.6*b.y),l*tw*(1.25-.35*lv)+w*.6*l,on)*nr,1.);/* цвет подарка прокатывается по рядам */float q2=wf(1.+d*.8)*nr*(1.-.35*clamp(d,0.,1.));c.rgb=mix(c.rgb,gc*(1.25+.5*b.y),q2*.72);gl_PointSize=R.y*(mix(.0062,.0082+.004*b.y+.006*w,on)+.0032*q2)*3./z;}`,DOT('4.5'));
 vS=gl.createVertexArray();gl.bindVertexArray(vS);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.STATIC_DRAW);attr(3,2);
 vQ=gl.createVertexArray();gl.bindVertexArray(vQ);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);attr(2);
 /* поле и лучи */
 pF=pr(QV,`in vec2 q;out vec4 o;uniform vec2 R;uniform float T,ya,pi_,ds,sy,lv,wv,bi,bt;uniform vec3 li0,lh0,fo,gc,L[${NB}],E[${NB}];${WF}
void main(){vec3 li=li0,lh=lh0;float f=1.9*min(1.,.52+.48*R.x/R.y);vec3 d=normalize(vec3(q.x*R.x/R.y,(q.y-sy),-f)),c=vec3(0,0,ds);float C=cos(-pi_),S=sin(-pi_);d.yz=vec2(C*d.y-S*d.z,S*d.y+C*d.z);c.yz=vec2(C*c.y-S*c.z,S*c.y+C*c.z);C=cos(-ya);S=sin(-ya);d.xz=vec2(C*d.x-S*d.z,S*d.x+C*d.z);c.xz=vec2(C*c.x-S*c.z,S*c.x+C*c.z);c.y+=.42;
vec3 k=vec3(.006,.007,.010)*(1.2-abs(q.y)*.7);/* над дальней трибуной висит тёплый воздух стадиона */k+=li*(.010+.050*lv)*exp(-pow((q.y-sy-.36)*2.3,2.))*exp(-q.x*q.x*.9);float t=-c.y/d.y;if(t>0.){vec3 p=c+d*t;if(p.x>0.)li=mix(li,fo,bt);vec2 e=p.xz/vec2(1.42,.98);float r=length(e),px=t/R.y*1.4;if(r<1.){k+=vec3(.020,.022,.028)*(1.1-r);
 #define LN(x,w) smoothstep(w+px,w,abs(x))
 k+=li*(.95*LN(r-.93,.004)+.30*LN(r-.60,.0022))*(.40+.60*lv);k+=li*.9*exp(-pow((r-wv)*9.,2.))*step(wv,1.)*.35;k+=mix(lh,li,.5)*exp(-dot(e,e)*2.6)*(.05+.13*lv+.05*bi);float h=abs(fract(atan(e.y,e.x)*3.8197)-.5);k+=li*LN(r-.965,.012)*step(.30,h)*.5;
 /* двадцать четыре световые дорожки от подиума к борту, по ним бежит цвет */float W=wf(r),an=atan(e.y,e.x)*3.8197,sp=abs(fract(an+.5)-.5)*r/3.8197,ln=smoothstep(.0052+px,.0016,sp)*smoothstep(.30,.36,r)*smoothstep(.91,.87,r);k+=gc*ln*(.10+1.35*W);k+=gc*W*.20*smoothstep(.22,.40,r)*(1.-.35*r);}}
/* подиум: две круглые ступени, у каждой светящаяся кромка */
 for(int i=0;i<2;i++){float Rr=i==0?.50:.36,h0=i==0?.0:.055,h1=i==0?.055:.120,tt=(h1-c.y)/d.y,px=max(tt,0.)/R.y*1.4;vec3 p=c+d*tt;float r=length(p.xz);
  float a=dot(d.xz,d.xz),b=dot(c.xz,d.xz),D=b*b-a*(dot(c.xz,c.xz)-Rr*Rr);if(tt>0.&&r<Rr){float W=wf(r*.8),g=exp(-r*r*18.);k=vec3(.012,.014,.018)+mix(lh,gc,.75)*g*(.55+.25*W)+gc*(.10*W+.05);
   if(i==1){k+=gc*(smoothstep(.0045+px,.001,abs(r-.12))+smoothstep(.0045+px,.001,abs(r-.225)))*(.35+.9*W);float q=atan(p.z,p.x)*1.9099;k+=gc*smoothstep(.007+px,.002,abs(fract(q+.5)-.5)*r/1.9099)*step(.235,r)*step(r,.325)*(.25+.8*W);}
   k+=mix(gc,vec3(1),.35)*smoothstep(.010+px,.003,abs(r-Rr+.012))*(.85+.5*W);}
  else if(D>0.){float t2=(-b-sqrt(D))/a;vec3 s=c+d*t2;if(t2>0.&&s.y>h0&&s.y<h1){float v=(s.y-h0)/(h1-h0),fz=.5+.5*normalize(s.xz).y,q=atan(s.z,s.x)*(i==0?9.549:6.366),z=smoothstep(.40,.30,abs(fract(q)-.5));k=vec3(.010,.012,.015)*(1.+fz)+gc*(z*.30*fz*smoothstep(.15,.35,v)*smoothstep(.85,.65,v)*(.5+wf(Rr*.8))+.10*exp(-v*4.));}}}
/* столб света от подиума к подарку */{float a=dot(d.xz,d.xz),tz=max(0.,-dot(c.xz,d.xz)/a);vec3 p=c+d*tz;float m=length(p.xz),y=p.y;if(y>.10&&y<2.2){float w=.20+.13*y;k+=mix(gc,vec3(1),.12)*exp(-m*m/(w*w))*smoothstep(.10,.2,y)*exp(-y*1.25)*(.30+.10*wf(-y*.5));}}
/* луч: от лампы до точки, которую он сейчас рисует. У лампы узкий и яркий, к концу шире и мягче */
for(int i=0;i<${NB};i++){vec3 b=L[i];li=b.x>0.?mix(li0,fo,bt):li0;vec3 g=E[i]-b;float l=length(g);vec3 u=g/l,w=b-c;float uu=dot(d,u),dd=max(1e-4,1.-uu*uu),s=clamp((dot(w,d)*uu-dot(w,u))/dd,0.,l),z=dot(b+u*s-c,d);if(z<0.)continue;float m=length(c+d*z-b-u*s),wd=.011+s*.022,v=s/l;k+=mix(li,vec3(1),.35)*exp(-m*m/(wd*wd))*smoothstep(0.,.03,s)*mix(1.,.42,v)*(1.-smoothstep(.90,1.,v)*.8)*(.06+.62*bi);k+=lh*exp(-pow(length(cross(b-c,d))/.030,2.))*(.35+.5*bi);}
o=vec4(pow(k,vec3(.72)),1.);}`);
 /* огоньки: прежний товар стекает по лучам обратно на трибуны, новый прилетает по ним же */
 pD=pr(`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 k0;layout(location=3)in vec3 k1;layout(location=4)in vec3 s;layout(location=5)in vec4 m;uniform float u,sz,mir,bob,tilt;uniform vec3 L[${NB}],ce;out vec4 c;${CAM}
void main(){vec3 l=L[int(s.y)],p,k=k1;float e0=clamp((u-s.z*.12)/.30,0.,1.),t0=.26+s.x*1.15,e=clamp((u-t0)/.42,0.,1.),al=1.,big=0.;vec3 B=b;
if(m.y>0.){float A=m.x+T*m.w;vec2 w=vec2(sin(A)*m.y*abs(m.z),cos(A)*m.y);/* минус: винт лежит */if(m.z<0.)w=w.yx;B+=vec3(w,.02);}
if(e>0.){float q=1.-pow(1.-e,2.2);p=mix(l,B,q);p.y+=sin(q*3.1416)*.05*(s.z-.5);al=smoothstep(0.,.25,e);big=1.-smoothstep(.75,1.,e);k=mix(k1+.25,k1,smoothstep(.7,1.,e));float g=clamp((u-t0-.42)/.5,0.,1.);k+=(1.-g)*step(1.,e)*.35*(k1+.12);}
else{float q=e0*e0;p=mix(a,l,q);k=k0;al=(1.-smoothstep(.55,1.,e0))*step(.001,dot(k0,vec3(1)));}
float st=smoothstep(.8,1.,e);vec3 r=p-ce;r.xy=vec2(cos(tilt)*r.x-sin(tilt)*r.y,sin(tilt)*r.x+cos(tilt)*r.y);p=mix(p,r+ce+vec3(0,bob,0),st);
float fade=1.;if(mir>.5){fade=.34*exp(-p.y*2.4);p.y=-p.y;}gl_Position=proj(p);gl_Position.z-=.0035*gl_Position.w;c=vec4(k*(.90+.16*sin(T*2.+s.z*60.)),al*fade);gl_PointSize=R.y*sz*(1.+.5*big)*3./gl_Position.w;}`,DOT('3.2'));
 vD=gl.createVertexArray();bD=gl.createBuffer();gl.bindVertexArray(vD);gl.bindBuffer(gl.ARRAY_BUFFER,bD);attr(3,3,3,3,3,4);
 /* стены и крыши дома: почти чёрные, закрывают всё, что за ними */
 pB=pr(`layout(location=0)in vec3 a;layout(location=1)in vec3 n;out vec3 N;${CAM}void main(){N=n;gl_Position=proj(a);}`,`in vec3 N;out vec4 o;uniform float al;uniform vec3 li;void main(){float d=.5+.5*dot(N,normalize(vec3(-.4,.7,.6)));o=vec4(mix(vec3(.010,.009,.010),li*.085,d*d),al);}`);
 vB=gl.createVertexArray();bB=gl.createBuffer();gl.bindVertexArray(vB);gl.bindBuffer(gl.ARRAY_BUFFER,bB);attr(3,3);
 /* огоньки собирают подарок, потом на их месте проявляется сама картинка */
 pI=pr(`out vec2 q;uniform vec2 hw;uniform float bob,tilt;uniform vec3 ce;${CAM}void main(){vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1);q=vec2(e.x,1.-e.y);vec2 r=(e*2.-1.)*hw;r=vec2(cos(tilt)*r.x-sin(tilt)*r.y,sin(tilt)*r.x+cos(tilt)*r.y);gl_Position=proj(vec3(r,-.03)+ce+vec3(0,bob,0));}`,`in vec2 q;out vec4 o;uniform sampler2D tx;uniform float al;void main(){vec4 t=texture(tx,q);o=vec4(t.rgb*1.04,t.a*al);}`);
}
/* ---------- что рисуем ---------- */
/* подарок: точки картинки плюс вращающиеся части. vt: [x, y, радиус, вид], вид: v и h ребром, o лицом к нам, w колесо */
const VT={plane:[[.104,.390,.050,'o'],[.223,.440,.050,'o'],[.428,.690,.060,'o'],[.594,.850,.060,'o']],air:[[.960,.390,.042,'v'],[.885,.655,.036,'v']],p125:[]};
const CY=1.18;
function pod(o){const k=o.k,im=o.im;if(!im)return{P:[],sz:.0042};const W=innerWidth<=860?150:196,H=Math.round(W*(im.naturalHeight||im.height)/(im.naturalWidth||im.width)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data,P=[],w=o.w||(innerWidth/innerHeight<1?k==='moto'?1.95:2.30:k==='moto'?2.25:2.80),s=w/W,A=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[(j*W+i)*4+3];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(A(i,j)<140)continue;const z=(j*W+i)*4,l=(d[z]+d[z+1]*1.4+d[z+2]*.7)/3/255,e=A(i-2,j)<140||A(i+2,j)<140||A(i,j-2)<140||A(i,j+2)<140;if(!e&&(l<.16?(i+j)%4:(i+j)%2))continue;const b=e&&l<.35?[.78,.90,.50]:[d[z],d[z+1],d[z+2]].map(v=>Math.pow(v/255,1.5)*1.05+.02);P.push([(i-W/2)*s,CY+(H/2-j)*s,(Math.random()-.5)*.03,...b])}
 const nb=P.length;for(const[a,b,r,z]of VT[k]||[]){const X=(a-.5)*w,Y=CY+(.5-b)*w*H/W,R=r*w,n=z==='w'?5:z==='h'?4:3,K=z==='h'?-.075:z==='v'?.22:1,v=z==='w'?-7:z==='h'?9:11,m=z==='h'?170:z==='w'?16:46;for(let i=0;i<n;i++)for(let j=1;j<=m;j++){const t=j/m*(z==='w'?.82:1),tip=t>.8&&z!=='w';for(let q=0;q<(z==='w'?1:2);q++)P.push([X,Y,.03,...(tip?[1,.62,.14]:[.86,.90,1]),i*Math.PI*2/n+(q-.5)*(z==='h'?.05:.14/Math.max(.25,t)),t*R,K,v])}}
 return{P,nb,V:null,im,hw:[w/2,w*H/W/2],sz:.0042}}
let bt=0,lf=0,op={},cur=null,n=0,u=9,T=0,lv=0,tg=0,wv=9,li=[1,1,1],lh=[1,1,1],lt=[1,1,1],ha=[1,1,1],ya=0,yv=0,px=0,py=0,dn=0,tx=0,q=1,slow=0,key='',nV=0,tex={},CA={},sw=[];
/* у каждого подарка свой цвет: им светятся подиум, поле и трибуны */
const GC={moto:[1,.42,.12],plane:[.60,1,.20],air:[.16,.55,1],p125:[.72,.30,1]},WH=c=>c.map(v=>.72+.28*v);
function put(o){const old=cur?cur.P:[],N=Math.max(old.length,o.P.length),F=new Float32Array(N*19);
 /* каждый луч ведёт свою полосу картинки сверху вниз */
 const xs=o.P.map(p=>p[0]).sort((a,b)=>a-b),bx=[];for(let i=1;i<NB;i++)bx.push(xs[Math.floor(xs.length*i/NB)]);const ys=o.P.map(p=>p[1]),y0=ys.reduce((a,b)=>Math.min(a,b),9),y1=ys.reduce((a,b)=>Math.max(a,b),-9);
 /* лампы слева направо: так лучи не путаются */const ord=LA.map((l,i)=>i).sort((a,b)=>LA[a][0]-LA[b][0]);sw=ord.map(i=>({i,p:[]}));
 for(let i=0;i<N;i++){const a=old[i],b=o.P[i],f=i*19;if(a){F[f]=a[0];F[f+1]=a[1];F[f+2]=a[2];F.set([a[3],a[4],a[5]],f+6)}else F[f+1]=-9;let z=0,d=Math.random();if(b){F[f+3]=b[0];F[f+4]=b[1];F[f+5]=b[2];F.set([b[3],b[4],b[5]],f+9);while(z<NB-1&&b[0]>bx[z])z++;d=o.dom?(b[1]-y0)/(y1-y0||1):(y1-b[1])/(y1-y0||1);if(b.length>6)F.set(b.slice(6),f+15);if(!(i%23))sw[z].p.push([d,b[0],b[1],b[2]])}F[f+12]=cl(d*.94+Math.random()*.06);F[f+13]=b?ord[z]:i%NB;F[f+14]=Math.random()}
 sw.forEach(s=>s.p.sort((a,b)=>a[0]-b[0]));cur=o;n=N;gl.bindBuffer(gl.ARRAY_BUFFER,bD);gl.bufferData(gl.ARRAY_BUFFER,F,gl.STATIC_DRAW);
 nV=0;if(o.V){gl.bindBuffer(gl.ARRAY_BUFFER,bB);gl.bufferData(gl.ARRAY_BUFFER,o.V,gl.STATIC_DRAW);nV=o.V.length/6}
 u=calm.matches?9:0}
const E=new Float32Array(NB*3),LF=new Float32Array(LA.flat());
function init(){cv=document.createElement('canvas');cv.className='ar3';cv.setAttribute('role','img');gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl){bad=1;return}
 const go=()=>{try{boot();bad=0}catch(e){bad=1;console.warn('arena',e.message)}};go();
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();on=0;tex={}});cv.addEventListener('webglcontextrestored',()=>{go();const c=cur;cur=null;if(c&&!bad){put(c);u=9;on=1}});
 cv.addEventListener('pointerdown',e=>{dn=1;px=e.clientX});addEventListener('pointermove',e=>{if(dn){yv=(e.clientX-px)*.004;ya+=yv;px=e.clientX}else if(e.pointerType==='mouse')tx=e.clientX/innerWidth*2-1},{passive:true});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>dn=0)}
return{get bad(){return bad},get cv(){return cv},
 /* холст переезжает в ту сцену, которая открыта */
 mount(r){if(!cv&&!bad)init();if(bad)return false;if(cv.parentNode!==r)r.append(cv);on=1;return true},
 /* o: {k:'moto'|0..6, im, lv:сколько трибун горит, dom} */
 show(o){const k=o.dom?'d'+o.k:o.k;op=o;tg=o.lv;lt=GC[k]||GC.air;ha=WH(lt);if(key==='')[li,lh,lv]=[lt,ha,0];cv.setAttribute('aria-label',o.t||'');if(k===key)return false;const sm=key&&key[0]==='d'!==!!o.dom;key=k;if(sm)ya=yv=0;wv=calm.matches?9:0;put(CA[k]||(CA[k]=pod(o)));return true},
 leave(){key='';cur=null;u=9},
 tick(dt,F){if(!on||!cur||bad)return;const cm=calm.matches,W0=cv.clientWidth,H0=cv.clientHeight;if(!W0)return;
  slow+=((dt>.024?1:-.5)-slow)*.03;if(slow>.6&&q>.55){q-=.12;slow=0}
  const dp=Math.min(typeof Lite!=='undefined'&&Lite.on?1:1.6,devicePixelRatio||1)*q,W=Math.round(W0*dp),H=Math.round(H0*dp),rs=cv.width!==W||cv.height!==H;if(rs){cv.width=W;cv.height=H}if(cm&&!rs&&cur===this.dn)return;this.dn=cur;
  if(!cm)T+=dt;u+=dt;wv+=dt*.95;const e=cm?1:1-Math.exp(-dt*3);lv+=(tg-lv)*e;bt+=((op.bt||0)-bt)*e;lf+=((op.lf||0)-lf)*e;li=li.map((v,i)=>v+(lt[i]-v)*e);lh=lh.map((v,i)=>v+(ha[i]-v)*e);if(!dn){ya+=yv;yv*=.94;ya-=ya*dt*(cur.dom?.10:.45)}if(!cur.dom)ya=cl(ya,-.6,.6);py+=(tx-py)*Math.min(1,dt*3);
  const nr=W/H<1,D=cur.dom,bi=cm?.12:u<1.75?cl(u/.2)*(1-cl((u-1.45)/.3)*.80):.20;
  /* куда светит каждый луч */
  for(const s of sw){const l=LA[s.i],p=s.p;let t=[l[0]*.18,D?.45:op.ty||CY,0];if(p.length&&u<1.75){const v=cl((u-.50)/1.12),x=p[Math.min(p.length-1,Math.floor(v*p.length))];t=[x[1],x[2],x[3]]}else if(!cm)t=[l[0]*(.16+.05*Math.sin(T*.5+s.i)),t[1]+.18*Math.sin(T*.4+s.i*1.7),0];const k=s.t=s.t&&!cm?s.t.map((v,j)=>v+(t[j]-v)*Math.min(1,dt*13)):t;E.set(k,s.i*3)}
  const swy=cm?0:D?Math.sin(T*.22)*.30+py*.16:Math.sin(T*.16)*.07+py*.09,bob=D||cm?0:.022*Math.sin(T*1.35),tilt=D||cm?0:.022*Math.sin(T*1.35-1.1),
   A={R:[W,H],T,ya:ya+swy+(D?-.42:0),pi_:op.pi||(D?.27:.30),ds:op.ds||(D?nr?4.55:4.1:nr?4.55:4.35),sy:op.sy!==undefined?op.sy:D?nr?.045:-.035:nr?-.035:W/H<1.5?-.10:-.165,lv,wv,li,lh,gc:li,li0:li,lh0:lh,fo:[1,.40,.20],bt,lf,bi,L:LF,E,u,sz:cur.sz,mir:0,bob,tilt,ce:[0,CY,0]};
  const U=p=>{gl.useProgram(p.p);for(const k in p.u){const v=A[k];if(v===undefined)continue;k==='L'||k==='E'?gl.uniform3fv(p.u[k],v):Array.isArray(v)?gl['uniform'+v.length+'f'](p.u[k],...v):gl.uniform1f(p.u[k],v)}};
  gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(vQ);U(pF);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);U(pS);gl.bindVertexArray(vS);gl.drawArrays(gl.POINTS,0,nS);
  const f=cl((u-1.05)/.7);
  if(D){A.mir=1;U(pD);gl.bindVertexArray(vD);gl.drawArrays(gl.POINTS,0,n);A.mir=0;if(nV&&f>0){gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(f>.45);A.al=f*.96;U(pB);gl.bindVertexArray(vB);gl.drawArrays(gl.TRIANGLES,0,nV)}gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE)}
  else if(cur.im){if(f<1){U(pD);gl.bindVertexArray(vD);gl.drawArrays(gl.POINTS,0,n)}if(f>0){let t=tex[key];if(!t){t=tex[key]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cur.im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)}gl.bindTexture(gl.TEXTURE_2D,t);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);A.al=f;A.hw=cur.hw;U(pI);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.blendFunc(gl.ONE,gl.ONE)}}
  U(pD);gl.bindVertexArray(vD);if(!cur.im)gl.drawArrays(gl.POINTS,0,n);else if(f>=1&&cur.P.length>cur.nb)gl.drawArrays(gl.POINTS,cur.nb,cur.P.length-cur.nb);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);if(op.draw)op.draw({gl,A,U,dt,W,H});gl.bindVertexArray(null)},CAM,pr}
})();
