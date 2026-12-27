/* RYVE ARENA: объёмные предметы для живых сцен магазина (js/sceny.js).
   Sc3.kejs(холст)  оружейный кейс Metro: крышка на петлях, поролон с выемкой по форме предмета, сам предмет.
   Sc3.karta(холст) карта подписки: металлическая рамка, эмаль, поворот со сменой карты.
   Картинки: assets/sceny/kejs-*.webp, assets/sceny/karta-*.webp. Нужен WebGL2, без него сцена показывает обычные картинки. */
window.Sc3=(()=>{
'use strict';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const img=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
/* общая заготовка: контекст, программы, картинки; после потери контекста всё собирается заново */
function base(c,build){const o={c,ok:false,bad:false};let g=null;
  const up=()=>{try{g=o.g=c.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g)throw 0;build(g);o.ok=true}catch(e){o.bad=true;if(e&&e.message)console.warn('Sc3: '+e.message)}};
  o.prog=(a,b)=>{const p=g.createProgram(),s=(t,x)=>{const q=g.createShader(t);g.shaderSource(q,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+x);g.compileShader(q);g.attachShader(p,q);return q},x=s(g.VERTEX_SHADER,a),y=s(g.FRAGMENT_SHADER,b);g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getShaderInfoLog(x)+g.getShaderInfoLog(y)+g.getProgramInfoLog(p));const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const m=g.getActiveUniform(p,i).name;u[m]=g.getUniformLocation(p,m)}return{p,u}};
  o.tex=(i,mip,pre)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pre);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,i);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);const e=g.getExtension('EXT_texture_filter_anisotropic');if(e&&mip)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return t};
  o.buf=(d,L,st)=>{const v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);let q=0;L.forEach((n,i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,st*4,q*4);q+=n});return{v,n:d.length/st}};
  /* сглаживание краёв: рисуем в слой с выборками и переносим на холст */
  o.aa=(w,h)=>{let f=o.F;if(f&&f.w===w&&f.h===h)return f;if(f){g.deleteFramebuffer(f.a);g.deleteRenderbuffer(f.c);g.deleteRenderbuffer(f.d)}f=o.F={w,h,a:g.createFramebuffer(),c:g.createRenderbuffer(),d:g.createRenderbuffer()};const n=Math.min(4,g.getParameter(g.MAX_SAMPLES));g.bindRenderbuffer(g.RENDERBUFFER,f.c);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.RGBA8,w,h);g.bindRenderbuffer(g.RENDERBUFFER,f.d);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.DEPTH_COMPONENT24,w,h);g.bindFramebuffer(g.FRAMEBUFFER,f.a);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,f.c);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,f.d);return f};
  o.out=(w,h)=>{g.bindFramebuffer(g.READ_FRAMEBUFFER,o.F.a);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,null);g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST)};
  o.fit=(m=2)=>{const q=Math.min(m,devicePixelRatio||1),w=Math.max(2,Math.round(c.clientWidth*q)),h=Math.max(2,Math.round(c.clientHeight*q));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[w,h]};
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();o.ok=false;o.F=null});c.addEventListener('webglcontextrestored',()=>{o.F=null;up();o.back&&o.back()});
  o.up=up;return o}

/* ---------- Metro: оружейный кейс ----------
   Камера восстановлена по картинке 1672x941: ширина кейса 1, ось X вправо, u от передней кромки к петлям, h вверх от стыка крышки. */
const W=1672,H=941,F=2496,CY=470.5,SN=.669,CS=.7433,Z0=1.8196,YF=.1764,DP=.6,A1=107.8*Math.PI/180,FO=-.022,TX=1.0,TZ=.54,ZC=.292;
const un=(x,y,h)=>{const a=(x-W/2)/F,b=(y-CY)/F,u=(YF-h*CS-b*Z0+b*h*SN)/(SN+b*CS);return[a*(Z0+u*CS-h*SN),u,h]};
/* крышка: контур снят с картинки, верх чуть наклонён к петлям */
const hB=u=>.0671+(.0344-.0671)*cl(u/DP),unB=(x,y)=>{let h=.06,p;for(let i=0;i<8;i++){p=un(x,y,h);h=hB(p[1])}return p};
function lidMesh(){const S=[[225,712],[190,709],[165,702],[154,693],[151,672],[150,648],[151,630],[158,610],[170,598],[180,590],[281,228],[290,209],[305,198],[330,192.5],[353,191]],L=S.map(([x,y])=>y>=648?null:unB(x,y)),v=[];
  const put=(p,t)=>v.push(p[0],p[1],p[2],t),tri=(a,b,c,t)=>{put(a,t);put(b,t);put(c,t)};
  const top=[[225,648],[190,647],[165,643],[153,636],...S.slice(6)].map(([x,y])=>unB(x,y)),bot=S.slice(0,6).map(([x,y])=>un(x,Math.min(y,712),0));
  const mir=p=>[-p[0],p[1],p[2]],ring=l=>[...l,...l.slice().reverse().map(mir)];
  const T=ring(top),c=[0,.3,hB(.3)];for(let i=0;i<T.length;i++)tri(c,T[i],T[(i+1)%T.length],0);                                   /* верх */
  const rim=[...bot.slice(0,4),...top.slice(4)].map(p=>[p[0],p[1],0]),R=ring(rim);
  for(let i=0;i<T.length;i++){const j=(i+1)%T.length,a=R[Math.min(i,R.length-1)],b=R[Math.min(j,R.length-1)];if(R.length!==T.length)break;tri(a,T[i],T[j],0);tri(a,T[j],b,0)}         /* бока */
  const m=[0,.3,0];for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length];for(let k=0;k<6;k++){const f=k/6,q=(k+1)/6,l=(p,s)=>[m[0]+(p[0]-m[0])*s,m[1]+(p[1]-m[1])*s,-.0005];tri(l(a,f),l(b,f),l(b,q),1);tri(l(a,f),l(b,q),l(a,q),1)}}
  return v}
const CAM=`const float F=${F}.,SN=${SN},CS=${CS},Z0=${Z0},YF=${YF};vec3 pr(vec3 p){float z=Z0+p.y*CS-p.z*SN;return vec3(${W/2}.+F*p.x/z,${CY}+F*(YF-p.y*SN-p.z*CS)/z,z);}`;
function kejs(c){let T={},pr,lid,q,fr=[],item=null,src=null;const S={p:0};
  const o=base(c,g=>{pr={b:o.prog('layout(location=0)in vec2 a;out vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}',`in vec2 v;out vec4 o;uniform sampler2D uA,uB,uI,uD;uniform float uP,uT,uS,uG,uZ;uniform vec2 uPx;${CAM}
vec3 un(vec2 s,float h){float a=(s.x-${W/2}.)/F,b=(s.y-${CY})/F,u=(YF-h*CS-b*Z0+b*h*SN)/(SN+b*CS);return vec3(a*(Z0+u*CS-h*SN),u,h);}
vec2 tc(vec2 p){return vec2(p.x/${TX.toFixed(1)}+.5,.5-(p.y-${ZC})/${TZ});}
/* R расстояние до края выемки, G до края предмета */
vec2 sd(vec2 p){return texture(uD,tc(p)).rg;}
float hi(vec2 p){float d=-sd(p).y;return ${FO}-.038*uZ+.040*uZ*sqrt(clamp(d/(.030*uZ),0.,1.));}
vec3 cut(vec2 s,vec3 foam,float lum){vec3 a=un(s,${FO}),b=un(s,${FO}-.038*uZ);vec2 d0=sd(a.xy);float e=d0.x;foam*=1.+.30*uS;
  if(abs(a.x)>.47||a.y<.03||a.y>.57)return foam;
  if(e>0.){float r=smoothstep(.0085,.0065,e);vec3 lip=mix(foam*mix(.55,1.,smoothstep(.006,.026,e)),vec3(.017,.018,.017)*(1.2-.5*a.y/.6),r*.95);                    /* узкая ровная кромка вокруг выемки, без подсветки */
    return lip+vec3(.050,.052,.048)*smoothstep(.0024,.0004,e);}
  /* внутри: луч идёт вниз до стенки, предмета или дна */
  float t=0.,pt=0.;vec3 p=a;int k=0;for(int i=1;i<=34;i++){t=float(i)/34.;p=mix(a,b,t);vec2 d=sd(p.xy);if(d.x>0.){k=1;break;}if(d.y<0.&&p.z<=hi(p.xy)){k=2;break;}pt=t;}
  if(k>0){float l=pt,h=t;for(int i=0;i<6;i++){float m=(l+h)*.5;p=mix(a,b,m);vec2 d=sd(p.xy);if(k==1?d.x>0.:d.y<0.&&p.z<=hi(p.xy))h=m;else l=m;}p=mix(a,b,h);}
  float dep=(p.z-(${FO}))/(.038*uZ)+1.;
  if(k==2){vec4 c=texture(uI,tc(p.xy));vec3 q=c.rgb/max(c.a,.02);q*=q;float E=.0035;vec2 gr=vec2(hi(p.xy+vec2(E,0.))-hi(p.xy-vec2(E,0.)),hi(p.xy+vec2(0.,E))-hi(p.xy-vec2(0.,E)))/(2.*E);vec3 n=normalize(vec3(-gr*.55,1.)),V=normalize(vec3(-p.x*.6,-.62,.78));
    float Y=dot(q,vec3(.3,.6,.1));vec3 L=normalize(vec3(-.35,-.15,1.)),Hf=normalize(L+V);float sp=pow(max(dot(n,Hf),0.),38.);
    float x=p.x*.94+(p.y-${ZC})*.55-uG,gl=exp(-x*x/.0011)+.45*exp(-pow(x-.085,2.)/.00025);                                    /* блик пробегает по металлу */
    vec3 r=q*(.40+.80*max(dot(n,L),0.))+(Y*.7+.10)*vec3(1.,.97,.9)*sp*.9+(q*1.6+Y*.8+.05)*gl;float ed=smoothstep(0.,.010,-sd(p.xy).y);
    return r*mix(.55,1.,ed);}
  if(k==1){vec3 w=vec3(.012,.015,.014)*(.35+1.3*dep*dep);return w;}
  vec2 d=sd(p.xy);float sh=smoothstep(-.002,.030,d.y),wl=smoothstep(0.,.022,-d.x);return vec3(.013,.017,.016)*(.25+.75*sh)*(.35+.65*wl);}
void main(){vec2 s=v*vec2(${W}.,${H}.);vec3 A=texture(uA,v).rgb,B=texture(uB,v).rgb;A*=A;B*=B;
  /* пока крышка движется, выше петель остаётся ночь из закрытой картинки */
  vec3 bk=mix(A,B,smoothstep(203.,207.,s.y)*step(260.,s.x)*step(s.x,1412.)+smoothstep(290.,330.,s.y)*(1.-step(260.,s.x)*step(s.x,1412.)));bk=mix(bk,vec3(.0008,.0012,.001),smoothstep(207.,203.,s.y)*smoothstep(0.,14.,min(s.x-268.,1404.-s.x))*step(185.,s.y));
  vec3 c=mix(bk,B,uT);float lum=dot(c,vec3(.3,.6,.1));
  vec2 e=s-vec2(836.,475.);if(uP>0.&&abs(e.y)<232.&&abs(e.x)<640.){vec3 r=vec3(0);
#if SS
    for(int i=0;i<4;i++){vec2 j=i==0?vec2(-.13,-.38):i==1?vec2(.38,-.13):i==2?vec2(.13,.38):vec2(-.38,.13);r+=sqrt(clamp(cut(s+j*uPx,c,lum),0.,1.));}r*=.25;r*=r;/* яркость ограничиваем до усреднения, иначе края остаются ступеньками */
#else
    r=cut(s,c,lum);
#endif
    c=r;}
  float in_=smoothstep(20.,60.,s.y-215.)*smoothstep(0.,60.,712.-s.y);c*=mix(1.,mix(.10,1.,smoothstep(.12,.92,uP)),in_);
  c=mix(A,c,smoothstep(0.,.05,uP));o=vec4(sqrt(c),1.);}`.replace('#if SS','#if 1'))};
    pr.l=o.prog(`layout(location=0)in vec4 a;uniform float uA;out vec3 w0,w1;flat out float k;${CAM}
vec3 rt(vec3 p,float a){float y=${DP}-p.y,c=cos(a),s=sin(a);return vec3(p.x,${DP}-y*c+p.z*s,y*s+p.z*c);}
void main(){k=a.w;w0=a.xyz;w1=a.xyz;vec3 p=rt(a.xyz,uA),q=pr(p);gl_Position=vec4((q.x/${W/2}.-1.)*q.z,(1.-q.y/${H/2})*q.z,(q.z-1.)/2.*2.*q.z-q.z*.5,q.z);}`,`in vec3 w0;flat in float k;out vec4 o;uniform sampler2D tA,tB;uniform float uAn,uP,uH;${CAM}
void main(){vec3 c;float sy=(1.-gl_FragCoord.y/uH)*${H}.;if(sy>mix(260.,206.,smoothstep(1.42,1.66,uAn)))discard;if(k<.5){vec3 q=pr(w0);c=texture(tA,q.xy/vec2(${W}.,${H}.)).rgb;c*=c;c*=mix(1.,.34,smoothstep(0.,.8,uAn));}
  else{float u=${DP}-w0.y,t=u;if(u>.43)t=${DP}-u;else if(u>.17){float m=mod(u-.17,.13);t=.17-(m<.065?m:.13-m);}t=max(t,.004);float a=${A1.toFixed(5)};vec3 p=vec3(w0.x*mix(1.,.985,smoothstep(.43,.6,u)),${DP}-t*cos(a),t*sin(a));vec2 s=pr(p).xy;s.y=max(s.y,2.);c=texture(tB,s/vec2(${W}.,${H}.)).rgb;c*=c;c*=mix(.25,1.,smoothstep(.75,${A1.toFixed(3)},uAn));c+=c*vec3(.3,1.4,.8)*.8*exp(-u/.12)*sin(3.14*clamp(uP,0.,1.));}
  o=vec4(sqrt(c),1.);}`);
    lid=o.buf(lidMesh(),[4],4);q=o.buf([0,0,1,0,0,1,1,1],[2],2);T={};fr.forEach((i,n)=>T['ab'[n]]=o.tex(i,true));if(item)put()});
  /* рисунок предмета лёг в плоскость поролона, по нему считаются расстояния до края */
  function put(){T.i=o.tex(item.c,true,true);const g=o.g,D=item.d;T.d=g.createTexture();g.bindTexture(g.TEXTURE_2D,T.d);g.texImage2D(g.TEXTURE_2D,0,g.RG16F,D.w,D.h,0,g.RG,g.FLOAT,D.f);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)}
  function edt(m,w,h){const I=1e9,f=new Float64Array(m),z=new Float64Array(Math.max(w,h)+1),v=new Int32Array(Math.max(w,h)),L=(n,at)=>{const a=new Float64Array(n);for(let i=0;i<n;i++)a[i]=f[at(i)];let k=0;v[0]=0;z[0]=-I;z[1]=I;for(let i=1;i<n;i++){let s;do{const r=v[k];s=((a[i]+i*i)-(a[r]+r*r))/(2*i-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=i;z[k]=s;z[k+1]=I}k=0;for(let i=0;i<n;i++){while(z[k+1]<i)k++;f[at(i)]=(i-v[k])**2+a[v[k]]}};for(let x=0;x<w;x++)L(h,i=>i*w+x);for(let y=0;y<h;y++)L(w,i=>y*w+i);return f}
  function prep(i,ang,len,fl){const w=1280,h=Math.round(w*TZ/TX),k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});
    /* длинная ось предмета и его длина считаются по самой картинке */
    /* зеркало: все предметы лежат клинком влево */if(fl){const z=document.createElement('canvas');z.width=i.naturalWidth;z.height=i.naturalHeight;const y=z.getContext('2d');y.translate(z.width,0);y.scale(-1,1);y.drawImage(i,0,0);z.naturalWidth=z.width;z.naturalHeight=z.height;i=z}
    const n=160,t=document.createElement('canvas');t.width=t.height=n;const tx=t.getContext('2d',{willReadFrequently:true}),iw=i.naturalWidth,ih=i.naturalHeight,s=n/Math.max(iw,ih);tx.drawImage(i,0,0,iw*s,ih*s);const D=tx.getImageData(0,0,n,n).data,P=[];let mx=0,my=0;for(let y=0;y<n;y++)for(let X=0;X<n;X++)if(D[(y*n+X)*4+3]>128){P.push([X,y]);mx+=X;my+=y}mx/=P.length;my/=P.length;let a=0,b=0,d=0;for(const[X,y]of P){a+=(X-mx)**2;b+=(y-my)**2;d+=(X-mx)*(y-my)}let th=-.5*Math.atan2(2*d,a-b);while(th<-Math.PI/2)th+=Math.PI;while(th>Math.PI/2)th-=Math.PI;th+=ang*Math.PI/180;
    const c0=Math.cos(th),s0=Math.sin(th);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[X,y]of P){const u=X*c0-y*s0,v=X*s0+y*c0;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}
    const sc=len*w/TX/((x1-x0)/s);x.save();x.translate(w/2,h/2);x.scale(sc,sc);x.translate(-(x0+x1)/2/s,-(y0+y1)/2/s);x.rotate(th);x.imageSmoothingQuality='high';x.drawImage(i,0,0);x.restore();
    /* поля расстояний */const W2=640,H2=Math.round(W2*TZ/TX),q=document.createElement('canvas');q.width=W2;q.height=H2;const g=q.getContext('2d',{willReadFrequently:true});g.drawImage(k,0,0,W2,H2);const A=g.getImageData(0,0,W2,H2),N=W2*H2,px=TX/W2,I=1e9,al=new Float32Array(N);{const q=j=>A.data[j*4+3]/255,B=j=>j>=0&&j<N&&q(j)>=.5;for(let j=0;j<N;j++){const b=B(j),e=B(j-1)!==b||B(j+1)!==b||B(j-W2)!==b||B(j+W2)!==b;al[j]=e?q(j):b?1:0}}/* доля точки учитывается только на самом контуре */
    const dist=m=>{const a=new Float64Array(N),b=new Float64Array(N);for(let j=0;j<N;j++){const v=m[j],e=.5-v;a[j]=v>=.99?0:v<=.01?I:Math.max(0,e)**2;b[j]=v>=.99?I:v<=.01?0:Math.max(0,-e)**2}const p=edt(a,W2,H2),r=edt(b,W2,H2),o=new Float32Array(N);for(let j=0;j<N;j++)o[j]=(Math.sqrt(p[j])-Math.sqrt(r[j]))*px;return o};
    /* края без лесенки: учитываем прозрачность крайних точек и слегка сглаживаем */const soft=(a,n)=>{let b=new Float32Array(N);for(;n--;){for(let y=0;y<H2;y++)for(let X=0,j=y*W2;X<W2;X++,j++)b[j]=(a[X?j-1:j]+2*a[j]+a[X<W2-1?j+1:j])/4;for(let y=0;y<H2;y++)for(let X=0,j=y*W2;X<W2;X++,j++)a[j]=(b[y?j-W2:j]+2*b[j]+b[y<H2-1?j+W2:j])/4}return a};
    const di=dist(al),gp=.034,rr=.014;soft(di,3);let m=new Uint8Array(N);for(let j=0;j<N;j++)m[j]=di[j]<gp?1:0;let dc=dist(m);for(let j=0;j<N;j++)m[j]=dc[j]<-(gp-rr)?1:0;                       /* замыкание: мелкие зазубрины и кольцо не режутся отдельно */
    /* дырки внутри выемки закрываем */const out=new Uint8Array(N),st=[0];out[0]=1;while(st.length){const j=st.pop(),X=j%W2;for(const e of[X?j-1:-1,X<W2-1?j+1:-1,j-W2,j+W2])if(e>=0&&e<N&&!out[e]&&!m[e]){out[e]=1;st.push(e)}}for(let j=0;j<N;j++)m[j]=out[j]?0:1;dc=dist(m);
    soft(dc,6);const R={w:W2,h:H2,f:new Float32Array(N*2)};for(let j=0;j<N;j++){R.f[j*2]=dc[j];R.f[j*2+1]=di[j]}
    /* цвет растекается за край, чтобы по контуру не было тёмной каймы */
    x.globalCompositeOperation='destination-over';for(let r=1;r<=4;r+=1.5)for(let a=0;a<8;a++)x.drawImage(k,Math.cos(a*.785)*r,Math.sin(a*.785)*r);
    return{c:k,d:R,z:cl(Math.pow(len/.58,1.6),.42,1)}}/* z: мелкому предмету мельче и выемка, иначе передняя стенка его закрывает */
  const rdy=Promise.all([img('assets/sceny/kejs-zakryt.webp'),img('assets/sceny/kejs-otkryt.webp')]).then(l=>{fr=l;o.up()});
  o.back=()=>{S.dirty=1};
  Object.assign(o,{S,rdy,set(s,ang,len,fl){const k=s+ang+len.toFixed(3);if(src===k)return Promise.resolve();src=k;return img(s).then(i=>{if(src!==k)return;item=prep(i,ang,len,fl);const g=o.g;if(o.ok){if(T.i){g.deleteTexture(T.i);g.deleteTexture(T.d)}put()}})},
    /* p: 0 закрыт, 1 открыт. t: готовая картинка поверх крышки. gl: место блика, s: сила подсветки */
    draw(p,t,gl,s){if(!o.ok||!T.b||!T.i)return;const g=o.g,[w,h]=o.fit(1.75);o.aa(w,h);g.bindFramebuffer(g.FRAMEBUFFER,o.F.a);g.viewport(0,0,w,h);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.depthMask(true);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      const tx=(P,l)=>l.forEach(([n,x],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(P.u[n],i)});
      let P=pr.b;g.useProgram(P.p);tx(P,[['uA',T.a],['uB',T.b],['uI',T.i],['uD',T.d]]);g.uniform1f(P.u.uP,p);g.uniform1f(P.u.uT,t);g.uniform1f(P.u.uS,s);g.uniform1f(P.u.uG,gl);g.uniform1f(P.u.uZ,item.z);g.uniform2f(P.u.uPx,W/w,H/h);g.bindVertexArray(q.v);g.drawArrays(g.TRIANGLE_STRIP,0,4);
      if(t<1){g.enable(g.DEPTH_TEST);P=pr.l;g.useProgram(P.p);tx(P,[['tA',T.a],['tB',T.b]]);g.uniform1f(P.u.uA,p*A1);g.uniform1f(P.u.uAn,p*A1);g.uniform1f(P.u.uH,h);g.uniform1f(P.u.uP,p);g.bindVertexArray(lid.v);g.drawArrays(g.TRIANGLES,0,lid.n)}
      o.out(w,h)}});
  return o}
/* ---------- Подписки: карта ----------
   Плита со скруглёнными углами и фаской. Рисунок лежит на обеих сторонах: пока карта повёрнута ребром, он меняется на новый. */
const CW=.667,CH=1,CR=.035,CT=.034,CB=.010;
function cardMesh(){const v=[],ol=(d)=>{const r=CR-d*.6,x=CW/2-d-r,y=CH/2-d-r,o=[];for(let q=0;q<4;q++)for(let i=0;i<=6;i++){const a=(q+i/6)*Math.PI/2;o.push([(q===0||q===3?x:-x)+Math.cos(a)*r,(q<2?y:-y)+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}return o};
  const O=ol(0),I=ol(CB),n=O.length,p=(x,y,z,a,b,c,k)=>v.push(x,y,z,a,b,c,k);
  for(let i=0;i<n;i++){const j=(i+1)%n,A=O[i],B=O[j],a=I[i],b=I[j];for(const s of[1,-1]){const z=s*CT,e=s*(CT-CB);
    p(0,0,z,0,0,s,s);p(a[0],a[1],z,0,0,s,s);p(b[0],b[1],z,0,0,s,s);
    const N=(q)=>[q[2]*.7,q[3]*.7,s*.7],m=N(A),w=N(B);p(a[0],a[1],z,...m,0);p(A[0],A[1],e,...m,0);p(b[0],b[1],z,...w,0);p(b[0],b[1],z,...w,0);p(A[0],A[1],e,...m,0);p(B[0],B[1],e,...w,0)}
   const z=CT-CB;p(A[0],A[1],z,A[2],A[3],0,0);p(A[0],A[1],-z,A[2],A[3],0,0);p(B[0],B[1],z,B[2],B[3],0,0);p(B[0],B[1],z,B[2],B[3],0,0);p(A[0],A[1],-z,A[2],A[3],0,0);p(B[0],B[1],-z,B[2],B[3],0,0)}
  return v}
function karta(c){let P,m,T={},L={};const o=base(c,g=>{P=o.prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in float k;uniform vec4 uR;uniform vec3 uP;out vec3 vN,vP,vU,vV;out vec2 uv;flat out float f;
mat3 R(){float a=cos(uR.x),b=sin(uR.x),c=cos(uR.y),d=sin(uR.y),e=cos(uR.z),h=sin(uR.z);return mat3(e,h,0.,-h,e,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c,d,0.,-d,c)*mat3(a,0.,-b,0.,1.,0.,b,0.,a);}
void main(){mat3 r=R();vec3 p=r*a*uP.z+vec3(uP.xy,0.);vN=r*b;vU=r*vec3(k<0.?-1.:1.,0.,0.);vV=r*vec3(0.,1.,0.);vP=p;f=k;uv=vec2((k<0.?-a.x:a.x)/${CW}+.5,.5-a.y);float z=3.4-p.z;gl_Position=vec4(p.xy*5.2,z*.02-.02,z);gl_Position.z=(z-2.)/3.*z-z*.4;}`,
`in vec3 vN,vP,vU,vV;in vec2 uv;flat in float f;out vec4 o;uniform sampler2D uA,uB;uniform vec3 uCa,uCb;uniform float uK,uL,uW;
/* студия: верхняя полоса света, боковые софтбоксы, цветной отсвет снизу */
vec3 env(vec3 d,vec3 ac){float t=smoothstep(.12,.0,abs(d.y-.55-d.x*.12)-.10),s=smoothstep(.10,.0,abs(d.x-.62)-.07)*smoothstep(-.7,.1,d.y),q=smoothstep(.10,.0,abs(d.x+.70)-.05)*smoothstep(-.6,.2,d.y);vec3 c=mix(vec3(.05,.055,.065),vec3(.62,.65,.70),smoothstep(-.45,.75,d.y+d.x*.35));return c+vec3(1.25,1.22,1.18)*t+vec3(.85,.92,1.)*s+vec3(.75,.85,1.)*q*.8+ac*.55*smoothstep(-.05,-.8,d.y);}
float hh(vec4 c,bool gd){float l=dot(c.rgb,vec3(.3,.59,.11));return smoothstep(gd?.36:.42,gd?.52:.58,l);}
void main(){bool bk=f<0.;bool nw=bk||uK>.5;vec3 cc=nw?uCb:uCa;vec3 N=normalize(vN),V=normalize(vec3(0.,0.,3.4)-vP);vec3 col;float g=cc.r>cc.b?1.:0.;vec3 ac=g>.5?vec3(1.,.55,.16):vec3(.12,.85,.95);vec3 mt=g>.5?vec3(1.,.74,.38):vec3(.88,.93,.97);
  if(f==0.){vec3 r=reflect(-V,N);col=mt*(env(r,ac)*1.15+.06);}
  else{vec4 t=nw?texture(uB,uv):texture(uA,uv);bool G=g>.5;vec2 e=vec2(1./700.,1./1050.);
#define S(p) hh(nw?texture(uB,p,1.):texture(uA,p,1.),G)
    float m=S(uv);vec2 d=vec2(S(uv+vec2(e.x,0.))-S(uv-vec2(e.x,0.)),S(uv+vec2(0.,e.y))-S(uv-vec2(0.,e.y)));
    vec3 n=normalize(N-vU*d.x*.55+vV*d.y*.55);vec3 a=t.rgb*t.rgb;
    vec3 r=reflect(-V,n);vec3 E=env(r,ac);float fr=pow(1.-max(dot(n,V),0.),4.);
    vec3 met=a*(.30+E*1.75)+mt*E*.07;vec3 en=a*(.70+.55*E)*mix(1.15,.62,smoothstep(.1,.95,length((uv-vec2(.5,.42))*vec2(1.,1.1))))+env(reflect(-V,N),ac)*(.016+.45*fr);
    col=mix(en,met,m);
    float x=uv.x*.8+uv.y*.42-uW;float b=exp(-x*x/.0045)+.5*exp(-pow(x-.13,2.)/.0010);col+=mix(vec3(.07)+a*.5,a*1.1+.10,m)*b;}
  col*=uL;col=col/(1.+col*.22);o=vec4(sqrt(col),1.);}`);m=o.buf(cardMesh(),[3,3,1],7);const ks=Object.keys(L);T={};ks.forEach(k=>T[k]=o.tex(L[k],true))});
  const rdy=Promise.resolve();o.up();
  return Object.assign(o,{rdy,load(k){return L[k]?Promise.resolve():img(k).then(i=>{L[k]=i;if(o.ok)T[k]=o.tex(i,true)})},
    /* a,b: рисунок до и после, ga,gb: золото ли, ry поворот, rx наклон, rz крен, y сдвиг, s размер, w место блика, l свет */
    draw(q){if(!o.ok||!T[q.b])return;const g=o.g,[w,h]=o.fit(2);o.aa(w,h);g.bindFramebuffer(g.FRAMEBUFFER,o.F.a);g.viewport(0,0,w,h);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(P.p);const u=P.u,C=x=>x?[1,.7,.3]:[.3,.8,1];
      [T[q.a]||T[q.b],T[q.b]].forEach((x,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(i?u.uB:u.uA,i)});g.uniform3fv(u.uCa,C(q.ga));g.uniform3fv(u.uCb,C(q.gb));g.uniform1f(u.uK,q.ry>Math.PI?1:q.a===q.b?1:0);g.uniform4f(u.uR,q.ry,q.rx,q.rz,0);g.uniform3f(u.uP,0,q.y||0,q.s);g.uniform1f(u.uL,q.l);g.uniform1f(u.uW,q.w);g.bindVertexArray(m.v);g.drawArrays(g.TRIANGLES,0,m.n);o.out(w,h)}})}
return{kejs,karta,base,img,cl,sm}})();
