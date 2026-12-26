/* RYVE ARENA: ящик, который наполняется плитками UC. Отдельный слой поверх живого фона.
   const b = UCBox.mount(arena);  b.set(3850) показать ящик на столько UC;  b.hide() убрать.
   Ящик падает из трубы на подиум, плитки сыплются следом, лишние высыпаются на площадку.
   Нужны arena.js и plitka.js. Мир тот же, что у uc-sloj.js: ноль в центре площадки, Y вверх, Z к зрителю. */
(function(){
'use strict';
const TAU=Math.PI*2,CX=2443,HOR=1562,EYE=466,DS=5299,RD=686,M0=[724,587,124],G=7300;
const BW=800,BD=620,BH=560,TS=252,TH=UCTile.T*2*TS,FULLV=8100,SPILL=30,YAW=-.30;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mul=(a,b)=>{const r=new Array(9);for(let c=0;c<3;c++)for(let i=0;i<3;i++)r[c*3+i]=a[i]*b[c*3]+a[3+i]*b[c*3+1]+a[6+i]*b[c*3+2];return r};
const rot=(w,h)=>{const l=Math.hypot(...w)||1,x=w[0]/l,y=w[1]/l,z=w[2]/l,c=Math.cos(h),s=Math.sin(h),k=1-c;return[c+x*x*k,y*x*k+z*s,z*x*k-y*s,x*y*k-z*s,c+y*y*k,z*y*k+x*s,x*z*k+y*s,y*z*k-x*s,c+z*z*k]};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- запись физики: ящик и плитки посчитаны как твёрдые тела, здесь только проигрывание ---------- */
const FPS=60,I16=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer)};
let SM=null,FULL=1;
function sim(){if(SM)return SM;const D=I16(BOXSIM.tiles),N=D[0],T=[];FULL=D[1];let o=2;const keys=n=>{const k=new Float32Array(n*8);for(let i=0;i<n;i++)for(let c=0;c<8;c++){const v=D[o++];k[i*8+c]=c===0?v/FPS:c<4?v/8:v/32000}return k};
  for(let j=0;j<N;j++){const a=D[o++],v=D[o++],s=D[o++],n=D[o++],m=D[o++];T.push({hit:a/FPS,v,ins:s,K:null,S:[]});T[j].K=keys(n);for(let q=0;q<m;q++){const i=D[o++],w=D[o++];T[i].S.push({j,K:keys(w)})}}
  const c=I16(BOXSIM.crate),F=[];for(let i=0;i<c.length;i+=7)F.push([c[i]/8,c[i+1]/8,c[i+2]/8,c[i+3]/32000,c[i+4]/32000,c[i+5]/32000,c[i+6]/32000]);
  return SM={T,F,ev:BOXSIM.ev.map(e=>[e[0]/120,e[1]/BOXSIM.ev[0][1]]),set:(F.length-1)/120}}
const nrm=q=>{const l=Math.hypot(q[3],q[4],q[5],q[6])||1;q[3]/=l;q[4]/=l;q[5]/=l;q[6]/=l;return q};
const q2m=(x,y,z,w)=>[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)];
const at=(K,u,r,fly)=>{const n=K.length/8;let a=0;if(u>=K[(n-1)*8])a=n-1;else while(a<n-2&&K[(a+1)*8]<=u)a++;const A=a*8,B=Math.min(n-1,a+1)*8;if(A===B||u<=K[A]){for(let i=0;i<7;i++)r[i]=K[A+1+i];return r}
  const T=K[B]-K[A],k=Math.min(1,(u-K[A])/T);for(let i=0;i<3;i++)r[i]=K[A+1+i]+(K[B+1+i]-K[A+1+i])*k;let wa=1-k,wb=k;if(fly&&a===0){r[1]+=G/2*(u-K[A])*(T-(u-K[A]));const c=Math.min(1,K[A+4]*K[B+4]+K[A+5]*K[B+5]+K[A+6]*K[B+6]+K[A+7]*K[B+7]),h=Math.acos(c);if(h>.02){const s=Math.sin(h);wa=Math.sin((1-k)*h)/s;wb=Math.sin(k*h)/s}}
  for(let i=3;i<7;i++)r[i]=K[A+1+i]*wa+K[B+1+i]*wb;return nrm(r)};
const crAt=u=>{const c=sim();if(u<0)return null;let m;if(u>=c.set)m=[0,0,0,0,0,0,1];else{const f=u*120,i=Math.min(f|0,c.F.length-2),k=f-i;m=nrm(c.F[i].map((x,j)=>x+(c.F[i+1][j]-x)*k))}
  const R=q2m(m[3],m[4],m[5],m[6]);let low=9e9;for(const x of[-1,1])for(const y of[0,1])for(const z of[-1,1])low=Math.min(low,R[1]*x*BW/2+R[4]*y*BH+R[7]*z*BD/2);return{b:m.slice(0,3),R,y:Math.max(0,m[1]+low)}};
/* сколько плиток показать: до 8 100 ящик заполняется доверху, дальше растёт горка и плитки высыпаются */
const count=v=>{const N=sim().T.length,H=Math.min(N-10,FULL+30);if(v<=0)return 0;
  if(v<1800)return Math.round(1+(FULL-1)*Math.pow(Math.max(0,v-60)/1740,.6));                          /* до 1 800 ящик наполняется до бортов */
  if(v<FULLV)return Math.round(FULL+(H-FULL)*Math.log(v/1800)/Math.log(FULLV/1800));                    /* дальше растёт горка */
  return Math.round(H+(N-H)*Math.min(1,Math.log(v/FULLV)/Math.log(10)))};                               /* и сыплется через край */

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
  const po=74,X=BW/2,Z=BD/2,Y0=22,Y1=BH-10,bh=(Y1-Y0)/3;
  for(const x of[-1,1])for(const z of[-1,1]){box([x*(X-po/2),BH/2-4,z*(Z-21.5)],[po,BH-8,43],0,1,7);box([x*(X-21),BH/2-4,z*(Z-po/2-.5)],[44,BH-8,po-1],0,1,7);
    box([x*(X+8-45),BH-58,z*(Z+8-26)],[90,126,52],1,1,8);box([x*(X+9-26.5),BH-58,z*(Z+7-45)],[53,125,90],1,1,8)}                      /* железные шапки на стойках */
  for(let i=0;i<3;i++){const y=Y0+bh*(i+.5);for(const z of[-1,1])box([0,y,z*(Z-28)],[BW-po*2+8,bh-3,30],0,0,6);for(const x of[-1,1])box([x*(X-28),y,0],[30,bh-3,BD-po*2+8],0,2,6)}
  for(const z of[-1,1])box([0,60,z*(Z+1)],[BW+10,74,12],2,0,4);for(const x of[-1,1])box([x*(X+1),60,0],[12,74,BD+10],2,2,4);   /* пояс на заклёпках */
  for(const z of[-1,1])box([0,101,z*(Z-1)],[BW-po*2+6,6,8],3,0,1);for(const x of[-1,1])box([x*(X-1),101,0],[8,6,BD-po*2+6],3,2,1);  /* тонкая линия света, как на кольцах сцены */
  for(let i=0;i<5;i++)box([0,14,(i-2)*(BD-70)/5],[BW-60,16,(BD-70)/5-3],0,0,3);
  return new Float32Array(v)}
/* волокна дерева: светлые и тёмные слои вдоль доски, редкие сучки */
function wood(){const N=512,d=new Uint8Array(N*N*4),r=rng(9),g=new Float32Array(64*64).map(()=>r()),n=(x,y,px,py)=>{x*=px;y*=py;const i=Math.floor(x),j=Math.floor(y);let f=x-i,k=y-j;f=f*f*(3-2*f);k=k*k*(3-2*k);const a=(p,q)=>g[(((q%py)+py)%py%64)*64+((p%px)+px)%px%64];return(a(i,j)*(1-f)+a(i+1,j)*f)*(1-k)+(a(i,j+1)*(1-f)+a(i+1,j+1)*f)*k};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,w=n(u,v,4,6),q=n(u,v,5,46)*.5+n(u,v,9,64)*.5,ring=Math.pow(.5+.5*Math.sin((v*11+w*1.1+q*.35)*TAU),1.6),f=n(u,v,24,64),o=(y*N+x)*4;d[o]=cl((.30*ring+.50*q+.20*w)*255,0,255);d[o+1]=cl(f*255,0,255);d[o+2]=cl(n(u,v,3,4)*255,0,255);d[o+3]=255}return d}

/* ---------- шейдеры ---------- */
const HD='#version 300 es\nprecision highp float;precision highp sampler2D;\n';
const PRJ=`uniform vec4 uV;uniform float uM;out vec2 sp;out vec3 wp,wn;
void prj(vec3 w,vec3 n){wp=w;wn=n;w.y*=uM;float d=${DS}.-w.z,s=${DS}./d;sp=vec2(${CX}.+w.x*s,${HOR}.+(${EYE}.-w.y)*s);vec2 e=(sp-uV.xy)/uV.zw*2.-1.;gl_Position=vec4(e.x,-e.y,(d-${DS}.)/1600.,1.)*(d/${DS}.);}`;
const VB=HD+PRJ+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 q;layout(location=3)in vec2 m;uniform mat3 uR;uniform vec3 uP;out vec4 uv;out vec3 lp;flat out vec2 k;void main(){uv=q;k=m;lp=a;prj(uR*a+uP,uR*n);}`;
/* плитка: та же модель и тот же материал, что у плитки в центре сцены; расстояния до кромок берутся из готовой карты, поэтому сотня плиток не тормозит */
const VI=HD+PRJ.replace('wp,wn','w0,w1').replace('wp=w;wn=n;','w0=w;w1=n;')+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c0;layout(location=3)in vec3 c1;layout(location=4)in vec3 c2;layout(location=5)in vec3 c3;layout(location=6)in float in_;layout(location=7)in vec2 m;uniform mat3 uY;uniform vec3 uP;uniform float uSz;
out vec3 lp,ln,wp;flat out vec2 k;flat out mat3 uR;flat out vec3 uEy;out float vS;
void main(){lp=a;ln=n;k=m;uR=uY*mat3(c0,c1,c2);vec3 r=uR*a,c=uY*c3+uP,h=vec3(c.x/uSz*.25,clamp(c.y/uSz*.22,0.,1.1),c.z/uSz*.25);wp=r+h;uEy=h+(vec3(0.,${EYE}.,${DS}.)-c)/uSz;
  float y=c3.y+dot(vec3(c0.y,c1.y,c2.y),a)*uSz;vS=in_>.5?mix(.34,1.,smoothstep(20.,${BH+30}.,y)):1.;prj(r*uSz+c,uR*n);}`;
const FI=(()=>{let f=UCDrop.FT;const s=(a,b)=>{const i=f.indexOf(a);if(i<0)throw Error('BOX: '+a);f=f.slice(0,i)+b+f.slice(i+a.length)},fn=n=>{const i=f.indexOf(n),j=f.indexOf('\n',i);return f.slice(i,j)};
  s('uniform mat3 uR;','flat in mat3 uR;in float vS;uniform sampler2D uD;');s('uniform vec3 uEy;','flat in vec3 uEy;');
  s(fn('float sg(vec2 p){'),'vec2 dq(vec2 p){return texture(uD,vec2(p.x+.5,p.y/.6+.5)).rg;}float sg(vec2 p){return k.y<0.?sb(p):dq(p).r;}');s(fn('float so(vec2 p){'),'float so(vec2 p){return dq(p).g;}');
  s('col*=uB*','col*=uB*vS*');
  s('o=vec4(clamp(col,0.,1.)*hd,hd);',`if(uM>0.)o=vec4(clamp(col,0.,1.)*hd,hd);else{float s=(sp.y-${HOR}.)/${EYE}.;if(s<.7)discard;float z=${DS}.-${DS}./s,q=(sp.x-${CX}.)/s;o=vec4(clamp(col,0.,1.)*.26*smoothstep(${RD-4}.,${RD-22}.,length(vec2(q,z))),0.);}`);return f})();
function dist(){const W=512,H=308,d=new Float32Array(W*H*2),S=UCTile.SEG,O=UCTile.OSEG,q=(x,y,a,i)=>{const bx=a[i+2]-a[i],by=a[i+3]-a[i+1],ax=x-a[i],ay=y-a[i+1],t=cl((ax*bx+ay*by)/(bx*bx+by*by),0,1);return(ax-bx*t)**2+(ay-by*t)**2};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/W-.5,y=((j+.5)/H-.5)*.6;let m=9,s=1,o=9;for(let k=0;k<S.length;k+=4){m=Math.min(m,q(x,y,S,k));if((S[k+1]>y)!==(S[k+3]>y)&&x<S[k]+(y-S[k+1])*(S[k+2]-S[k])/(S[k+3]-S[k+1]))s=-s}for(let k=0;k<O.length;k+=4)o=Math.min(o,q(x,y,O,k));const p=(j*W+i)*2;d[p]=s*Math.sqrt(m);d[p+1]=Math.sqrt(o)}return[W,H,d]}
/* общий свет ангара: луч сверху, тёплые бока, отражение только на площадке и без того, что ещё в трубе */
const ENV=(()=>{const f=UCTile.FS,i=f.indexOf('vec3 env('),j=f.indexOf('return c;}',i)+10;return'float ga(float x){return exp(-x*x);}float ss(float a,float b,float x){return smoothstep(a,b,x);}'+f.slice(i,j)})();
const FB=HD+ENV+`uniform float uB,uMf,uFl;uniform sampler2D uT;out vec4 o;in vec2 sp;in vec3 wp,wn,lp;in vec4 uv;flat in vec2 k;
void main(){vec3 n=normalize(wn),V=normalize(vec3(0.,${EYE}.,${DS}.)-wp),p=wp/${TS}.*vec3(.25,.22,.25),c;vec2 ed=uv.zw-abs(uv.xy);float e=min(ed.x,ed.y),X=abs(lp.x),Z=abs(lp.z);
  float inn=step(X,${BW/2-42.5})*step(Z,${BD/2-42.5})*step(24.,lp.y)*(1.-step(.5,n.y)*step(${BH-60}.,lp.y));
  float front=max(smoothstep(0.,44.,${BW/2-74}.-X)*step(${BD/2-46}.,Z),smoothstep(0.,44.,${BD/2-74}.-Z)*step(${BW/2-46}.,X));
  float ao=mix(.42,1.,smoothstep(-20.,150.,lp.y));
  if(k.x<.5){
    vec2 q=uv.xy/vec2(760.,300.)+vec2(fract(k.y*.371),fract(k.y*.617));vec3 t=texture(uT,q).rgb,f=texture(uT,q*vec2(2.7,3.1)+.3).rgb;float g=.62*t.r+.38*f.r;
    vec3 w=mix(vec3(.0042,.0017,.0008),vec3(.060,.0225,.0078),smoothstep(.16,.86,g));w*=.62+.75*fract(k.y*.173);w*=mix(.35,1.,smoothstep(.20,.42,f.g));w*=.70+.60*t.b;
    float wear=(1.-smoothstep(0.,7.,e+9.*(f.r-.55)));w=mix(w,vec3(.17,.074,.028),wear*.8);
    float nail=0.;{vec2 a=vec2(uv.z-26.-abs(uv.x),abs(abs(uv.y)-54.));float r=length(a);nail=1.-smoothstep(4.2,5.4,r);w*=mix(1.,.45,(1.-smoothstep(5.,9.,r))*(1.-nail));}
    vec3 b=normalize(n+vec3(f.r-.5,t.r-.5,f.g-.5)*.30*(1.-nail)),r=reflect(-V,b);
    float occ=ao*mix(.28,1.,front);occ*=mix(1.,mix(.10,.62,smoothstep(60.,${BH}.,lp.y)),inn);
    vec3 dif=env(b,p,.85)*2.1+vec3(1.,.70,.40)*(.50*max(b.y,0.)+.16*max(b.z,0.)+.05);
    c=w*dif*occ*2.7*mix(.62,1.12,smoothstep(30.,${BH-40}.,lp.y))+env(r,p,.42-.16*g)*(.020+.055*g)*occ;c=mix(c,env(reflect(-V,normalize(n+vec3(0.,.35,0.))),p,.3)*vec3(.55,.36,.20)*.55*occ,nail);
    c+=vec3(1.,.55,.16)*w*7.*inn*uFl*smoothstep(uFl*${BH+80}.,uFl*${BH-120}.,lp.y);if(lp.z>${BD/2-2}.||lp.x>${BW/2-2}.){                                                              /* световая шкала в стойке: докуда насыпано */
      float gx=lp.z>${BD/2-2}.?abs(X-${BW/2-37}.):abs(Z-${BD/2-37}.),y=(lp.y-128.)/${BH-128-140}.;float sl=(1.-smoothstep(4.5,6.,gx))*step(0.,y)*step(y,1.),lv=uFl*1.02-.01,on=sl*(1.-smoothstep(lv-.004,lv+.004,y))*step(.004,uFl);
      c=mix(c,vec3(.004,.0025,.0015),sl*.92);c+=vec3(2.3,1.20,.40)*on*(1.-smoothstep(1.5,4.8,gx)*.75);c+=w*vec3(1.,.56,.18)*7.*exp(-gx/11.)*(1.-smoothstep(lv,lv+.05,y))*step(-.02,y)*step(.004,uFl)*(1.-sl);}
    c+=w*vec3(1.,.56,.18)*5.*exp(-abs(lp.y-108.)/24.)*(1.-inn);                                                            /* отсвет золота внутри */
  }else if(k.x<2.5){
    vec3 t=texture(uT,uv.xy/vec2(420.,150.)+k.y*.13).rgb,f=texture(uT,uv.yx/90.+k.y*.31).rgb;float rough=.24+.20*t.b+.10*f.r;
    float bd=step(1.5,k.x);vec2 rc=bd>.5?vec2(mod(uv.x+65.,130.)-65.,uv.y):(abs(uv.xy)-(uv.zw-17.))*sign(uv.xy);float r=length(rc),pl=bd>.5?step(30.,uv.w)*step(200.,uv.z):step(uv.w,64.)*step(40.,uv.w)*step(40.,uv.z),riv=(1.-smoothstep(7.4,8.6,r))*pl*step(.95,max(max(abs(n.x),abs(n.y)),abs(n.z)));
    vec3 b=normalize(n+vec3(f.r-.5,t.r-.5,f.b-.5)*.07);if(riv>0.){vec2 h=rc/8.;vec3 tx=abs(n.y)>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),n)),ty=normalize(cross(n,tx));b=normalize(mix(b,n+(tx*h.x+ty*h.y)*.9,riv));}
    float wear=(1.-smoothstep(.5,5.,e+5.*(f.r-.5)));vec3 F=mix(vec3(.052,.030,.016),vec3(.86,.47,.17),clamp(wear*.95+riv*.55,0.,1.));F*=.55+.80*t.r;
    vec3 s=vec3(0);for(int i=-1;i<=1;i++)s+=env(reflect(-V,normalize(b+vec3(0.,float(i)*.10,0.))),p,rough);s/=3.;float nv=max(dot(b,V),.03);
    float occ=ao*mix(1.,.20,inn)*mix(1.,.45,pl*(smoothstep(8.2,9.2,r)*(1.-smoothstep(9.4,15.,r))));
    c=s*(F+(1.-F)*pow(1.-nv,5.)*.45)*1.55*occ+F*vec3(1.,.70,.40)*(.055+.20*max(b.y,0.))*occ;c+=F*vec3(1.,.5,.14)*.9*inn*uFl;
    c+=F*vec3(1.,.60,.22)*.8*exp(-abs(lp.y-101.)/16.)*(1.-inn);
  }else c=vec3(2.6,1.42,.50);
  c*=k.x>2.5?vec3(min(uB,1.3)):uB*vec3(1.07,.94,.74);c=1.-exp(-c*1.32);c=pow(c,vec3(1./2.2));float y=dot(c,vec3(.3,.55,.15));c=mix(vec3(y),c,1.06);
  if(uMf>0.){float x=(sp.x-${CX}.)/${M0[1]}.,h=sp.y-${M0[0]}.+${M0[2]}.*sqrt(max(0.,1.-x*x));if(h<0.)discard;c=mix(c,vec3(.86,.45,.10),.30*smoothstep(${M0[0]+190}.,${M0[0]-60}.,sp.y));o=vec4(clamp(c,0.,1.),1.);}
  else{float s=(sp.y-${HOR}.)/${EYE}.;if(s<.7)discard;float z=${DS}.-${DS}./s,q=(sp.x-${CX}.)/s;o=vec4(clamp(c,0.,1.)*.26*smoothstep(${RD-4}.,${RD-22}.,length(vec2(q,z)))*exp(-wp.y/500.),0.);}}`;
const VQ=HD+'layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a*2.-1.,0,1);}';
/* тень ящика на площадке */
const FS=HD+`in vec2 q;out vec4 o;uniform vec4 uV;uniform vec4 uA;uniform vec2 uDu;void main(){vec2 p=uV.xy+vec2(q.x,1.-q.y)*uV.zw;float s=(p.y-${HOR}.)/${EYE}.;if(s<.7)discard;vec2 w=vec2((p.x-${CX}.)/s,${DS}.-${DS}./s);float in1=smoothstep(${RD-4}.,${RD-14}.,length(w));w=vec2(w.x*uA.x-w.y*uA.y,w.x*uA.y+w.y*uA.x);vec2 d=abs(w)-vec2(${BW/2}.,${BD/2}.);float sd=length(max(d,0.))+min(max(d.x,d.y),0.);
  float h=uA.z;o=vec4(0,0,0,in1*uA.w*(.80*smoothstep(26.+h*.5,-22.-h*.4,sd)+.42*smoothstep(170.+h,-20.,sd)*(1.-.8*smoothstep(26.,-22.,sd)))/(1.+h*h/6e4));
  if(uDu.y>0.){float a=uDu.x,r=length(vec2((p.x-${CX}.)/s,${DS}.-${DS}./s)),R=330.+330.*(1.-exp(-5.*a)),g=atan(w.y,w.x),n=.62+.38*sin(g*7.+r*.013)*sin(g*3.+1.7),k=exp(-pow((r-R)/(70.+190.*a),2.))*exp(-3.4*a)*smoothstep(0.,.03,a)*uDu.y*n*in1*.42;o.rgb+=vec3(.92,.55,.24)*k;}}`;
const FC=HD+'in vec2 q;out vec4 o;uniform sampler2D uT;void main(){o=texture(uT,q);}';

/* ---------- звук: удар дерева о металл ---------- */
const thud=sr=>{const n=Math.round(.8*sr),x=new Float32Array(n),r=rng(5);let z=0,ph=0;for(let i=0;i<n;i++){const t=i/sr;ph+=TAU*(62+120*Math.exp(-t/.02))/sr;z+=((r()*2-1)-z)*.18;let v=Math.sin(ph)*Math.exp(-t/.11)*.9+z*Math.exp(-t/.03)*1.3;for(const[f,a,d]of[[212,.34,.07],[347,.24,.05],[598,.14,.035]])v+=a*Math.sin(TAU*f*t)*Math.exp(-t/d);x[i]=Math.tanh(v)*.7*Math.min(1,(n-i)/(.1*sr))}return x};

function mount(A,opt){opt=opt||{};let gl=null,R={},tm=0,last=-1,B=null,L=[],want=0,gone=false;const T={yaw:0,vy:0,held:0,hop:-9};
  const now=()=>performance.now()/1000,S=sim().T,RK={x:0,z:0,vx:0,vz:0};
  const prog=(a,b)=>{const p=gl.createProgram(),s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);gl.attachShader(p,o);return o},x=s(gl.VERTEX_SHADER,a),y=s(gl.FRAGMENT_SHADER,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('BOX: '+gl.getShaderInfoLog(x)+gl.getShaderInfoLog(y)+gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const m=gl.getActiveUniform(p,i).name;u[m]=gl.getUniformLocation(p,m)}return{p,u}};
  function init(g){try{build(g)}catch(e){api.bad=true;B=null;L=[];console.warn(e.message)}}
  function build(g){gl=g;R={box:prog(VB,FB),tile:prog(VI,FI),sh:prog(VQ,FS),comp:prog(VQ,FC),F:null};const F=gl.FLOAT,buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b},at=(i,n,st,o,dv)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,F,false,st,o);if(dv)gl.vertexAttribDivisor(i,1)};
    const C=crate(),M=UCTile.mesh(2);R.nb=C.length/12;R.nt=M.length/8;
    R.vb=gl.createVertexArray();gl.bindVertexArray(R.vb);buf(C);at(0,3,48,0);at(1,3,48,12);at(2,4,48,24);at(3,2,48,40);
    R.vi=gl.createVertexArray();gl.bindVertexArray(R.vi);buf(M);at(0,3,32,0);at(1,3,32,12);at(7,2,32,24);R.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,R.ib);R.data=new Float32Array(S.length*13);gl.bufferData(gl.ARRAY_BUFFER,R.data.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++)at(2+i,3,52,i*12,1);at(6,1,52,48,1);
    R.vq=gl.createVertexArray();gl.bindVertexArray(R.vq);buf(new Float32Array([0,0,1,0,0,1,1,1]));at(0,2,0,0);gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);const tx=(f)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);f();gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return x};
    R.wood=tx(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,wood()));R.skin=tx(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,UCTile.paint()));
    const D=dist();R.dist=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,R.dist);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,D[0],D[1],0,gl.RG,gl.FLOAT,D[2]);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.useProgram(R.tile.p);gl.uniform4fv(R.tile.u['uS[0]'],UCTile.SEG)}
  function target(w,h){let f=R.F;if(f&&f.w===w&&f.h===h)return f;if(f){gl.deleteFramebuffer(f.a);gl.deleteFramebuffer(f.b);gl.deleteTexture(f.t);gl.deleteRenderbuffer(f.c);gl.deleteRenderbuffer(f.d)}
    f=R.F={w,h,a:gl.createFramebuffer(),b:gl.createFramebuffer(),t:gl.createTexture(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()};const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER,f.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,f.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f.a);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,f.c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,f.d);
    gl.bindTexture(gl.TEXTURE_2D,f.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f.b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,f.t,0);return f}
  const HIT=sim().ev[0][0],SET=sim().set;
  /* где плитка сейчас: своё падение плюс всё, чем её потом толкнули следующие */
  const T0=new Float64Array(S.length).fill(1e9),TO=new Float64Array(S.length).fill(-1),r1=new Float64Array(7),r2=new Float64Array(7);
  const marks=()=>{T0.fill(1e9);TO.fill(-1);for(const x of L){T0[x.i]=x.t0;TO[x.i]=x.out==null?-1:x.out}};
  function pose(x,t){const s=S[x.i],u=t-x.t0;if(u<0)return null;const p=at(s.K,u,r1,true);
    for(const g of s.S){const v=t-T0[g.j];if(v<=g.K[0])continue;const q=at(g.K,v,r2),K=g.K;let w=1;if(TO[g.j]>=0)w=Math.max(0,1-(t-TO[g.j])/.3);if(!w)continue;
      p[0]+=(q[0]-K[1])*w;p[1]+=(q[1]-K[2])*w;p[2]+=(q[2]-K[3])*w;
      /* поворот от толчка: q * обратный(начальный) */
      const ax=-K[4],ay=-K[5],az=-K[6],aw=K[7],bx=q[3],by=q[4],bz=q[5],bw=q[6];let x1=bw*ax+bx*aw+by*az-bz*ay,y1=bw*ay-bx*az+by*aw+bz*ax,z1=bw*az+bx*ay-by*ax+bz*aw,w1=bw*aw-bx*ax-by*ay-bz*az;if(w1<0){x1=-x1;y1=-y1;z1=-z1;w1=-w1}if(w<1){x1*=w;y1*=w;z1*=w;w1=1-w+w1*w}
      const cx=p[3],cy=p[4],cz=p[5],cw=p[6];p[3]=w1*cx+x1*cw+y1*cz-z1*cy;p[4]=w1*cy-x1*cz+y1*cw+z1*cx;p[5]=w1*cz+x1*cy-y1*cx+z1*cw;p[6]=w1*cw-x1*cx-y1*cy-z1*cz;nrm(p)}
    let y=p[1];if(x.out!=null){const d=Math.max(0,t-x.out);y+=d*d*8200}return{p:[p[0],y,p[2]],R:q2m(p[3],p[4],p[5],p[6])}}
  const land=x=>x.t0+S[x.i].hit;
  function pre(X){const t=now(),dt=cl(t-tm,0,.05);tm=t;marks();for(const k of['x','z']){const v='v'+k;for(let i=0;i<3;i++){RK[v]+=(-2600*RK[k]-34*RK[v])*dt/3;RK[k]+=RK[v]*dt/3}}if(!B){last=t;return}
    if(!T.held){T.vy+=(-46*T.yaw-7.5*T.vy)*dt;T.yaw+=T.vy*dt}
    L=L.filter(x=>x.out==null||t<x.out+.5);if(B.out!=null&&t>B.out+.6){B=null;L=[];last=t;return}
    const h=B.t0+HIT,u=t-h;if(u>0&&u<1.2){X.kx+=.8*Math.min(1,u/.03)*Math.exp(-u/.22)}
    if(last>=0&&B.out==null){for(const[e,j]of sim().ev){const q=B.t0+e;if(last<q&&t>=q&&t-q<.5){const k=Math.min(1,j);dust=k>.4&&q-dustT>.3?(dustT=q,k):dust;A.sfx('boxthud',thud,.14+.66*k,1.28-.28*k,0);if(k>.3)A.hit(.35*k)}}
      let m=0;for(const x of L){const a=land(x);if(a>last&&a<=t&&x.out==null){const s=S[x.i],K=s.K,e=Math.min(1,s.v/5000),n=K.length-8,q=(x.i*.618)%1;X.kx+=.02;RK.vz-=K[n+1]/400*.16*e;RK.vx+=K[n+3]/310*.16*e;if(m++<1&&t-snd>.05){snd=t;A.sfx('uc',UCDrop.clink,.10+.20*e,.90+.36*q,cl(K[n+1]/900,-.6,.6))}}}}
    last=t}
  let snd=0,dust=0,dustT=-9;
  function draw(g,X){if(!B||api.bad)return;const t=tm,u=t-B.t0;if(u<0)return;const V=X.V,k=X.W/V.w,E=X.E,sag=.5*(E[9]+E[10]),on=X.g<9?cl((X.g-3.25)/.15,0,1):1,br=(1-.24*sag)*(.10+.90*on)*(1+.03*E[1]+.18*X.kx);
    const ho=t-T.hop,hy=ho>=0&&ho<.30?62*Math.sin(Math.PI*ho/.30):0;const cp=crAt(u);let lift=hy;if(B.out!=null){const d=t-B.out;lift+=d*d*8200}const by=cp.y+lift;
    const vis=[];for(const x of L){const q=pose(x,t);q&&vis.push([x,q])}let n=0,fill=0;for(const[x,p]of vis){const o=n*13;R.data.set(p.R,o);R.data.set(p.p,o+9);R.data[o+12]=S[x.i].ins;n++;if(t>land(x)&&x.out==null&&S[x.i].ins)fill++}fill=Math.min(1,fill/FULL);
    const x0=CX-880,x1=CX+880,y0=Math.min(560,V.y+V.h),y1=HOR+EYE*1.22,sx=Math.floor((x0-V.x)*k),sy=Math.floor((y0-V.y)*k),sw=Math.ceil((x1-x0)*k),sh=Math.ceil((y1-y0)*k);if(sw<8||sh<8)return;
    const ss=Math.min(2,2200/Math.max(sw,sh)),f=target(Math.round(sw*ss),Math.round(sh*ss)),v=[V.x+sx/k,V.y+sy/k,sw/k,sh/k],yaw=YAW+T.yaw,rm=mul(rot([0,1,0],yaw),mul(rot([1,0,0],cl(RK.x,-.02,.02)),rot([0,0,1],cl(RK.z,-.02,.02))));
    gl.bindFramebuffer(gl.FRAMEBUFFER,f.a);gl.viewport(0,0,f.w,f.h);gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);
    let P=R.sh;gl.useProgram(P.p);gl.uniform4fv(P.u.uV,v);gl.uniform2f(P.u.uDu,t-dustT,t-dustT<1.4?dust:0);gl.uniform4f(P.u.uA,Math.cos(yaw),Math.sin(yaw),Math.max(0,by),by>900?0:1-by/900);gl.bindVertexArray(R.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    if(n){gl.bindBuffer(gl.ARRAY_BUFFER,R.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.data.subarray(0,n*13))}
    gl.enable(gl.DEPTH_TEST);for(const m of[-1,1]){if(m>0)gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(true,true,true,m>0);
      P=R.box;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,R.wood);const com=()=>{gl.uniform1i(P.u.uT,0);if(P.u.uD){gl.uniform1i(P.u.uD,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R.dist);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(P.u.uL,0)}gl.uniform4fv(P.u.uV,v);gl.uniform1f(P.u.uM,m);P.u.uMf&&gl.uniform1f(P.u.uMf,m);gl.uniform1f(P.u.uB,br);gl.uniformMatrix3fv(P.u.uR||P.u.uY,false,rm)};com();{const c=Math.cos(yaw),s=Math.sin(yaw);gl.uniformMatrix3fv(P.u.uR,false,mul(rm,cp.R));gl.uniform3f(P.u.uP,cp.b[0]*c+cp.b[2]*s,cp.b[1]+lift,-cp.b[0]*s+cp.b[2]*c)}gl.uniform1f(P.u.uFl,fill);gl.bindVertexArray(R.vb);gl.drawArrays(gl.TRIANGLES,0,R.nb);
      if(n){P=R.tile;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,R.skin);com();gl.uniform3f(P.u.uP,0,hy*.8+(B.out!=null?lift:0),0);gl.uniform1f(P.u.uSz,TS);gl.bindVertexArray(R.vi);gl.drawArraysInstanced(gl.TRIANGLES,0,R.nt,n)}}
    gl.colorMask(true,true,true,true);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f.b);gl.blitFramebuffer(0,0,f.w,f.h,0,0,f.w,f.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.viewport(sx,X.H-sy-sh,sw,sh);P=R.comp;gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,f.t);gl.uniform1i(P.u.uT,0);gl.bindVertexArray(R.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.viewport(0,0,X.W,X.H);gl.bindVertexArray(null)}
  const off=A.layer({init,pre,draw});
  const api={get on(){return!!B&&B.out==null},get n(){return want},count,seats:S.length,get full(){return FULL},view:T,
    bad:false,set(v){if(gone||this.bad)return;const t=now(),n=count(v);want=n;if(!B||B.out!=null){B={t0:Math.max(t+(B?.5:.25),t+4.1-A.age),out:null};L=[];last=t;RK.x=RK.z=RK.vx=RK.vz=0}
      const live=L.filter(x=>x.out==null),c=live.length;if(n>c){const st=Math.max(t,B.t0+SET+.12),d=Math.min(.09,2.3/(n-c));for(let i=c;i<n;i++){L=L.filter(x=>x.i!==i||x.out==null);L.push({i,t0:st+(i-c)*d,out:null})}}
      else live.slice(n).reverse().forEach((x,j)=>{x.out=t+Math.min(.5,j*.012);if(x.t0>t)x.out=t-9})},
    hide(){if(B&&B.out==null){if(B.t0>now())B=null,L=[];else B.out=now()}},clear(){B=null;L=[]},hop(){if(this.on&&now()>B.t0+SET+.2)T.hop=now()},drag(px){T.held=1;T.yaw=cl(px*.006,-.9,.9);T.vy=0},drop(){T.held=0},
    destroy(){gone=true;off();B=null;L=[]}};
  return api}
window.UCBox={mount,count};
})();
