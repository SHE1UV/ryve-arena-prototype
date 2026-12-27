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
  o.lay=(w,h)=>{const f={w,h,a:g.createFramebuffer(),t:g.createTexture()};g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,f.t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,w,h);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);g.bindFramebuffer(g.FRAMEBUFFER,f.a);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,f.t,0);return f};
  o.fit=(m=2)=>{const q=Math.min(m,devicePixelRatio||1),w=Math.max(2,Math.round(c.clientWidth*q)),h=Math.max(2,Math.round(c.clientHeight*q));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[w,h]};
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();o.ok=false;o.F=o.R=o.Q=null});c.addEventListener('webglcontextrestored',()=>{o.F=o.R=o.Q=null;up();o.back&&o.back()});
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
/* защёлки на картинке: петля c, рычаг p и скоба b на закрытом кейсе, P и B на открытом (там замок осел на борт). Ось рычага на высоте LY,
   у осевшего на LD ниже. Передняя стенка кейса в плоскости UF */
const UF=un(836,712,0)[1],LY=732,LD=17,LT=[{c:[348,463],p:[372,438],b:[358,458],P:[371,440],B:[356,458],O:[357,459],d:128,e:134},{c:[1213,1327],p:[1236,1301],b:[1217,1317],P:[1234,1303],B:[1217,1320],O:[1216,1320],d:-128,e:-134}];
const CAM=`const float F=${F}.,SN=${SN},CS=${CS},Z0=${Z0},YF=${YF};vec3 pr(vec3 p){float z=Z0+p.y*CS-p.z*SN;return vec3(${W/2}.+F*p.x/z,${CY}+F*(YF-p.y*SN-p.z*CS)/z,z);}`;
function kejs(c){let T={},pr,lid,q,fr=[],item=null,src=null;const S={p:0};
  const o=base(c,g=>{pr={b:o.prog('layout(location=0)in vec2 a;out vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}',`in vec2 v;out vec4 o;uniform sampler2D uA,uB,uI,uD;uniform float uL,uK,uM,uF,uH;uniform mat3 uR;uniform vec3 uC;uniform vec2 uPx;uniform vec4 uS;${CAM}
vec3 un(vec2 s,float h){float a=(s.x-${W/2}.)/F,b=(s.y-${CY})/F,u=(YF-h*CS-b*Z0+b*h*SN)/(SN+b*CS);return vec3(a*(Z0+u*CS-h*SN),u,h);}
/* ---- Оружие: объёмное тело. В карте uD лежат r расстояние до контура, g половина толщины в этой точке, b металл рукояти.
   Тело симметрично относительно своей плоскости, луч идёт сквозь него в пространстве предмета. */
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
vec2 tc(vec2 p){return vec2(p.x/${TX.toFixed(1)}+.5,.5-p.y/${TZ});}
vec4 md(vec2 p){return textureLod(uD,tc(p),0.);}
vec3 loc(vec3 w){vec3 q=(w-uC)*uR;q.y/=uK;return q;}
vec3 dir(vec3 w){vec3 q=w*uR;q.y/=uK;return q;}
float hit(vec3 o,vec3 d){float a=(-uM-o.z)/d.z,b=(uM-o.z)/d.z,t=min(a,b),e=max(a,b),l=length(d.xy),pt=t;
  for(int i=0;i<70;i++){if(t>e)return -1.;vec3 p=o+d*t;vec4 m=md(p.xy);if(m.r<0.&&abs(p.z)<m.g){float x=pt,y=t;for(int k=0;k<7;k++){float c=(x+y)*.5;vec3 q=o+d*c;vec4 n=md(q.xy);if(n.r<0.&&abs(q.z)<n.g)y=c;else x=c;}return y;}
    pt=t;t+=m.r>0.?max(m.r/l*.95,.0007):max((abs(p.z)-m.g)*.32,.0007);}
  return -1.;}
const vec3 LK=vec3(-.42,.56,.71);
/* тень на поролоне: луч к лампе проходит мимо тела, чем ближе к нему, тем темнее */
float shade(vec3 w){vec3 o=loc(w),d=dir(LK);float s=1.;for(int i=1;i<=16;i++){float t=.0035*float(i)*(1.+.12*float(i));vec3 p=o+d*t;vec4 m=md(p.xy);float q=max(m.r,(abs(p.z)-m.g)*.8);s=min(s,smoothstep(-.10,1.,.5+q/(t*.42+.004)));}
  vec4 m=md(o.xy);float ao=1.-.86*(1.-smoothstep(-.004,.052,m.r))*(1.-smoothstep(.01,.10,abs(o.z)-m.g));return s*ao*ao;}
vec3 surf(vec3 p,vec3 rd){vec4 m=md(p.xy);float E=.0011;vec2 g=vec2(md(p.xy+vec2(E,0.)).g-md(p.xy-vec2(E,0.)).g,md(p.xy+vec2(0.,E)).g-md(p.xy-vec2(0.,E)).g)/(2.*E);
  vec2 k=vec2(md(p.xy+vec2(E,0.)).r-md(p.xy-vec2(E,0.)).r,md(p.xy+vec2(0.,E)).r-md(p.xy-vec2(0.,E)).r)/(2.*E);
  float wall=smoothstep(-.0022,-.0004,m.r)*step(.0035,m.g);vec3 n=normalize(vec3(-g,1.));if(p.z<0.)n.z=-n.z;n=normalize(mix(n,vec3(k,n.z*.12),wall));
  vec2 c=p.xy-k*max(0.,m.r+.0035+wall*.004);float sl=smoothstep(.7,2.6,length(g));vec4 t=textureLod(uI,tc(c),uL+max(wall*5.2,sl*4.2));vec3 q=t.rgb/max(t.a,.05);q*=q;
  /* металл вблизи: тонкие риски шлифовки вдоль предмета и редкие царапины */
  float px=uPx.x*Z0/F,fd=smoothstep(.0011,.0004,px),b1=ns(vec2(p.x*46.+p.y*9.,p.y*900.)),b2=ns(vec2(p.x*120.,p.y*2100.+p.x*160.)),sc=smoothstep(.80,.97,ns(vec2(p.x*22.-p.y*70.,p.y*620.+p.x*260.)))*smoothstep(.45,.8,ns(p.xy*38.));
  float br=(b1-.5)*.6+(b2-.5)*.4;q*=1.+(br*.20+sc*.22)*mix(.35,1.,fd);n=normalize(n+vec3(0.,br*.10,0.));
  vec3 N=normalize(uR*vec3(n.x,n.y/uK,n.z)),V=-normalize(rd),L=normalize(LK),Hf=normalize(L+V),R=reflect(-V,N);vec3 up=uR*vec3(0.,0.,1.);
  float nl=max(dot(N,L),0.),n0=max(dot(up,L),.2),Y=dot(q,vec3(.3,.6,.1));
  /* рисунок уже содержит свой свет, поэтому свет сцены только подчёркивает форму */
  vec3 col=q*(.24+.76*pow(nl/n0,1.25))*mix(1.,.55,wall);
  /* фаска: кромка к лампе ловит тонкий свет, обратная уходит в тень */
  float bv=smoothstep(-.0075,-.0020,m.r)*(1.-wall),bd=dot(normalize(k+1e-5),normalize(LK.xy));col*=1.+bv*(bd>0.?bd*.55:bd*.38);col+=(q*.5+.02)*bv*max(bd,0.)*.30;
  float sp=pow(max(dot(N,Hf),0.),mix(70.,34.,m.b)),st=smoothstep(.05,.0,abs(R.z-.62-R.x*.10)-.05)*smoothstep(-.9,.2,R.y+.8);
  col+=(q*1.1+Y*.30+.02)*(sp*.21+st*.05)*(1.-.85*smoothstep(.30,.8,Y));
  float f=pow(1.-max(dot(N,V),0.),3.);col+=f*(vec3(.10,.42,.26)*max(-N.x,0.)+vec3(.48,.10,.08)*max(N.x,0.)+vec3(.05))*(.10+q*1.5);       /* цветной отсвет комнаты по граням */
  vec3 w=uR*vec3(p.x,p.y*uK,p.z)+uC;return col*mix(.42,1.,smoothstep(-.030,.004,w.z-(${FO})));}                                 /* у самого поролона темнее */
/* ---- Вырез в поролоне по форме оружия: a канал карты. Стенки и дно это тот же поролон на срезе, зернистый и матовый */
float rc(vec2 w){return textureLod(uD,tc(vec2(w.x,(w.y-${ZC})/uF)),0.).a;}
float cl01(float x){return clamp(x,0.,1.);}
float gr(vec2 p){float a=ns(p*300.),b=ns(p*640.);return .50+.55*a+.50*b-.55*smoothstep(.62,.9,ns(p*430.+7.))-.12*ns(p*60.);}
vec3 cut(vec2 s,vec3 foam){float a=(s.x-${W/2}.)/F,b=(s.y-${CY})/F;vec3 ro=vec3(0.,-Z0*CS+YF*SN,Z0*SN+YF*CS),rd=vec3(a,CS-b*SN,-SN-b*CS);
  vec3 g=un(s,${FO});if(abs(g.x)>.49||g.y<.0||g.y>.60)return foam;float zf=Z0+g.y*CS-g.z*SN;vec3 o=loc(ro),d=dir(rd);
  float t=hit(o,d),k=rc(g.xy);if(t>0.&&t<zf)return surf(o+d*t,rd);
  if(k>0.){float e=smoothstep(.030,.0,k);vec3 c=foam*mix(1.,shade(g),.85)*(1.-.25*e);                                              /* край среза: пирамидки обрезаны ровно, кромка ловит свет */
    vec2 n=vec2(rc(g.xy+vec2(.003,0.))-k,rc(g.xy+vec2(0.,.003))-k)/.003;float f=.30+.70*max(0.,dot(normalize(n+1e-5),vec2(-.35,-.94)));
    return c+(vec3(.044,.047,.041)+vec3(-.012,.03,.012)*smoothstep(.1,-.45,g.x)+vec3(.042,-.006,-.006)*smoothstep(-.1,.45,g.x))*f*smoothstep(.0042,.0004,k)*(.35+.9*ns(g.xy*190.));}
  float zb=zf+uH/-rd.z,x=zf,y=zb;bool wl=false;for(int i=1;i<=22;i++){float q=mix(zf,zb,float(i)/22.);if(rc((ro+rd*q).xy)>0.){wl=true;y=q;break;}x=q;}
  if(wl)for(int i=0;i<6;i++){float m=(x+y)*.5;if(rc((ro+rd*m).xy)>0.)y=m;else x=m;}
  if(t>0.&&t<y)return surf(o+d*t,rd);
  vec3 w=ro+rd*(wl?x:zb);float dp=cl01((${FO}-w.z)/uH);
  if(wl){float E=.003;vec2 n=-normalize(vec2(rc(w.xy+vec2(E,0.))-rc(w.xy-vec2(E,0.)),rc(w.xy+vec2(0.,E))-rc(w.xy-vec2(0.,E)))+1e-5);
    float l=.62+.38*dot(n,normalize(vec2(.25,-.95)));float ly=.86+.14*smoothstep(.35,.5,abs(fract(dp*2.5)-.5));return vec3(.070,.076,.067)*l*ly*mix(1.12,.16,smoothstep(0.,1.,dp))*gr(vec2(w.x+w.y*.7,w.z*1.6))*mix(.45,1.,shade(w));}
  float kk=rc(w.xy),ex=rc(w.xy+LK.xy*(uH/LK.z)),ao=mix(.38,1.,smoothstep(0.,.024,-kk));
  return vec3(.030,.033,.029)*gr(w.xy)*ao*mix(1.,.55,smoothstep(-.012,.012,ex))*mix(.16,1.,shade(w));}
/* Корпус, поролон и предмет. Всё это во время открытия неподвижно, поэтому считается один раз в отдельный слой.
   Корпус всегда один и тот же, с открытой картинки: раньше в миг открытия закрытый корпус подменялся открытым, и ящик вздрагивал */
void main(){vec2 s=v*vec2(${W}.,${H}.);vec3 A=texture(uA,v).rgb,B=texture(uB,v).rgb,N=textureLod(uA,vec2(v.x,min(s.y,186.)/${H}.),0.).rgb;N*=N;A*=A;B*=B;
  /* выше петель ночь из закрытой картинки: крышка рисуется отдельно */
  float md_=smoothstep(256.,282.,s.x)*smoothstep(1416.,1390.,s.x);vec3 bk=mix(mix(A,N,md_),B,smoothstep(203.,207.,s.y)*md_+smoothstep(290.,330.,s.y)*(1.-md_));bk=mix(bk,vec3(.0008,.0012,.001),smoothstep(207.,203.,s.y)*smoothstep(24.,64.,min(s.x-268.,1404.-s.x))*smoothstep(182.,190.,s.y));
  vec3 c=bk;vec2 e=s-vec2(836.,475.);if(abs(e.y)<250.&&abs(e.x)<640.){vec3 r=vec3(0);for(int i=0;i<4;i++){vec2 j=i==0?vec2(-.13,-.38):i==1?vec2(.38,-.13):i==2?vec2(.13,.38):vec2(-.38,.13);r+=sqrt(clamp(cut(s+j*uPx,c),0.,1.));}r*=.25;c=r*r;}
  o=vec4(sqrt(c),1.);}`)};
    /* сборка кадра: готовый слой, свет под поднимающейся крышкой, полоска света на стыке, гладкий борт под подвижными замками */
    pr.c=o.prog('layout(location=0)in vec2 a;out vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}',`in vec2 v;out vec4 o;uniform sampler2D uC,uB;uniform float uP,uS;
float bx(vec2 s,vec4 b,float f){return smoothstep(b.x-f,b.x,s.x)*smoothstep(b.z+f,b.z,s.x)*smoothstep(b.y-f,b.y,s.y)*smoothstep(b.w+f,b.w,s.y);}
vec3 wl(vec2 s,float d){vec3 q=texture(uB,(s+vec2(d,0.))/vec2(${W}.,${H}.)).rgb;return q*q;}
void main(){vec2 s=v*vec2(${W}.,${H}.);vec3 c=texelFetch(uC,ivec2(gl_FragCoord.xy),0).rgb;c*=c;
  if(uS>0.&&s.y>680.){${LT.map(l=>`c=mix(c,wl(s,${l.d}.),min(1.,max(max(bx(s,vec4(${l.O[0]-1}.,700.,${l.O[1]+1}.,756.),3.),bx(s,vec4(${l.P[0]}.,751.,${l.P[1]}.,800.),3.)),bx(s,vec4(${l.B[0]-1}.,779.,${l.B[1]+1}.,838.),4.)+bx(s,vec4(${l.B[0]}.,810.,${l.B[1]}.,830.),20.))));c*=1.-.5*bx(s,vec4(${l.P[0]+8}.,758.,${l.P[1]-8}.,800.),36.);`).join('\n  ')}}
  /* темно только внутри кейса, пол и борта снаружи света не теряют */float xe=min(s.x,${W}.-s.x)-274.+(s.y-242.)*.3116,in_=smoothstep(2.,22.,xe)*smoothstep(20.,60.,s.y-215.)*smoothstep(0.,60.,712.-s.y);c*=mix(1.,mix(.07,1.,smoothstep(0.,.42,uP*1.42-.06-(712.-s.y)/500.*.94)),in_);
  /* свет из щели: яркая полоска под кромкой крышки, гаснет, когда крышка ушла вверх */
  float x=min(s.x,${W}.-s.x),t=clamp((225.-x)/74.,0.,1.),d=s.y-(712.-14.*t*t-26.*pow(t,24.)),g=(1.-smoothstep(.0,.16,uP))*smoothstep(148.,153.,x)*step(-1.5,d);
  c+=g*(vec3(.30,1.,.42)*.85*exp(-max(d-1.,0.)*max(d-1.,0.)/5.)+vec3(.010,.085,.022)*exp(-max(d,0.)/17.));
  o=vec4(sqrt(c),0.);}`);
    pr.l=o.prog(`layout(location=0)in vec4 a;uniform float uA;out vec3 w0,w1;flat out float k;${CAM}
vec3 rt(vec3 p,float a){float y=${DP}-p.y,c=cos(a),s=sin(a);return vec3(p.x,${DP}-y*c+p.z*s,y*s+p.z*c);}
void main(){k=a.w;vec3 a0=a.xyz;float u=${DP}-a0.y,e=smoothstep(.5,1.6,uA);a0.x*=1.+e*mix(.0170,.0120,clamp(u/.2,0.,1.));w0=a0;w1=a0;vec3 p=rt(a0,uA),q=pr(p);gl_Position=vec4((q.x/${W/2}.-1.)*q.z,(1.-q.y/${H/2})*q.z,(q.z-1.)/2.*2.*q.z-q.z*.5,q.z);}`,`in vec3 w0;flat in float k;out vec4 o;uniform sampler2D tA,tB;uniform float uAn,uP,uH;${CAM}
void main(){vec3 c;float sy=(1.-gl_FragCoord.y/uH)*${H}.;if(uAn>1.2&&sy>mix(260.,206.,smoothstep(1.42,1.66,uAn)))discard;/* у петель крышка не заходит на борт. Только когда она уже поднялась: лежащую резать нельзя */if(k<.5){vec3 q=pr(w0);vec2 z=vec2(${W}.,${H}.);c=texture(tA,q.xy/z).rgb;c*=c;if(q.y>650.){${LT.map(l=>`{float k=smoothstep(${l.c[0]-14}.,${l.c[0]-3}.,q.x)*smoothstep(${l.c[1]+14}.,${l.c[1]+3}.,q.x)*smoothstep(654.,666.,q.y);if(k>0.){vec3 e=texture(tA,(q.xy+vec2(${l.e}.,0.))/z).rgb;c=mix(c,e*e,k);}}`).join('')}}c*=mix(1.,.34,smoothstep(0.,.8,uAn));}
  else{float u=${DP}-w0.y,t=u;if(u>.43)t=${DP}-u;else if(u>.2){float m=mod(u-.2,.10);t=.2-(m<.05?m:.10-m);}t=max(t,.004);float a=${A1.toFixed(5)};vec3 p=vec3(w0.x*mix(1.,.985,smoothstep(.43,.6,u)),${DP}-t*cos(a),t*sin(a));vec2 s=pr(p).xy;s.y=max(s.y,2.);c=texture(tB,s/vec2(${W}.,${H}.)).rgb;c*=c;c*=mix(.25,1.,smoothstep(.75,${A1.toFixed(3)},uAn));c+=c*vec3(.3,1.4,.8)*.8*exp(-u/.12)*sin(3.14*clamp(uP,0.,1.));}
  o=vec4(sqrt(c),1.);}`);
    /* деталь защёлки: прямоугольник картинки на передней стенке, поворачивается вокруг своей оси к зрителю */
    pr.k=o.prog(`layout(location=0)in vec2 a;uniform vec4 uQ;uniform float uA,uZ,uO,uL,uY;out vec2 s;${CAM}
float hh(float y){float b=(y-${CY})/F;return (YF-${UF.toFixed(5)}*SN-b*(Z0+${UF.toFixed(5)}*CS))/(CS-b*SN);}
void main(){s=mix(uQ.xy,uQ.zw,a);float h=hh(s.y+uY),h0=hh(uL+uY),z=Z0+${UF.toFixed(5)}*CS-h*SN,r=(h0-h)*uZ,c=cos(uA),e=sin(uA);vec3 p=vec3((s.x-${W/2}.)*z/F,${UF.toFixed(5)}-r*e-uO*c,h0-r*c+uO*e),q=pr(p);gl_Position=vec4((q.x/${W/2}.-1.)*q.z,(1.-q.y/${H/2})*q.z,0.,q.z);}`,
`in vec2 s;out vec4 o;uniform sampler2D tA;uniform vec4 uM,uB;uniform float uA,uV,uD,uE;
float rr(vec4 b,float r){vec2 c=(b.xy+b.zw)*.5,h=(b.zw-b.xy)*.5-r,d=abs(s-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){float d=rr(uM,4.);if(uB.z>0.)d=min(d,max(max(rr(uB,9.),-rr(uB+vec4(9.,-20.,-9.,-9.),6.)),uE-s.y));float a=smoothstep(.7,-.7,d)*uV;if(a<=0.)discard;vec3 c=texture(tA,s/vec2(${W}.,${H}.)).rgb;c*=c;if(uE<774.)c.g=min(c.g,max(c.r,c.b)*1.22);c*=mix(1.,1.7,max(0.,sin(uA)))*uD;o=vec4(sqrt(c),a);}`);
    /* дым: плывёт вверх поверх готового кадра. Снимок дыма медленно перетекает сам в себя в две фазы, к нему добавлены живые клубы.
       За крышкой и за кейсом его не видно: в альфе кадра отмечена крышка, край кейса задан линией */
    pr.f=o.prog('layout(location=0)in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0.,1.);}',`in vec2 v;out vec4 o;uniform sampler2D uC,uA;uniform float uT;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;w*=.5;}return a/.94;}
float L(float y){return 274.-(y-242.)*.3116;}
void main(){vec4 q=texelFetch(uC,ivec2(gl_FragCoord.xy),0);vec3 c=q.rgb;vec2 s=vec2(v.x,1.-v.y)*vec2(${W}.,${H}.);bool R=s.x>${W/2}.;float x=R?${W}.-s.x:s.x,d=s.y<184.?max(L(184.)-x,184.-s.y+max(0.,L(184.)-x)):L(s.y)-x;
  float w=smoothstep(3.,46.,d)*smoothstep(418.,330.,s.y)*(1.-q.a);
  if(w>0.&&uT>0.){vec2 z=vec2(x,s.y);float t=uT,k=R?41.:0.;vec3 S=textureLod(uA,s/vec2(${W}.,${H}.),0.).rgb,F=vec3(0);
    vec2 g=vec2(fb(z*.0052+vec2(k,t*.035))-.5,fb(z*.0052+vec2(k+17.,-t*.03))-.5);
    for(int i=0;i<2;i++){float f=fract(t*.075+.5*float(i));vec2 e=vec2(g.x*150.,78.+g.y*70.)*(f-.5),p=z+e*smoothstep(0.,90.,d);p.y=min(p.y,404.);if(p.y>182.)p.x=min(p.x,L(p.y)-5.);p.x=max(p.x,2.);F+=textureLod(uA,vec2(R?${W}.-p.x:p.x,max(p.y,1.))/vec2(${W}.,${H}.),0.).rgb*(1.-abs(2.*f-1.));}
    vec2 b=z*vec2(.0058,.0050)+vec2(k,t*.085)+g*1.3;float D=fb(b+1.2*vec2(fb(b*1.7+vec2(0.,t*.05)),fb(b*1.7+5.))),
      E=exp(-pow((x-170.)/150.,2.)-pow((s.y-270.)/(s.y<270.?190.:110.),2.));
    float M=smoothstep(.42,.86,D);F*=mix(.86,1.22,M);F+=(R?vec3(.36,.075,.050):vec3(.085,.29,.19))*M*E*.62;
    c+=w*(F-S);}
  /* мокрый пол: отражения чуть колышутся и по очереди разгораются. На гильзах медленно ходит мягкий блик */
  float fl=smoothstep(420.,450.,s.y)*max(smoothstep(3.,14.,s.y<610.?L(s.y)-x:134.-x),smoothstep(846.,858.,s.y))*(1.-q.a);
  /* гильзы рябью не искажаются */${[[33,641,74,613],[1511,542,1569,551],[1580,768,1629,804],[142,532,152,520]].map(([a,b,c,d])=>`{vec2 a=s-vec2(${a}.,${b}.),e=vec2(${c-a}.,${d-b}.);fl*=smoothstep(9.,14.,length(a-e*clamp(dot(a,e)/dot(e,e),0.,1.)));}`).join('')}
  if(fl>0.&&uT>0.){float t=uT,k=R?23.:0.;vec2 z=vec2(${W}.,${H}.);vec3 S=textureLod(uA,s/z,0.).rgb;
    float w1=n(vec2(x*.045+k,s.y*.16-t*.55)),w2=n(vec2(x*.05-t*.22+k,s.y*.13+t*.35+9.));vec3 M=textureLod(uA,(s+vec2((w1-.5)*5.,(w2-.5)*3.))/z,0.).rgb;
    float l=max(M.r,max(M.g,M.b)),a=n(vec2(x*.010+k+t*.10,s.y*.013-t*.16)),b=w1*w2*4.;
    vec3 m=M*(1.+smoothstep(.10,.55,l)*((a-.5)*1.15+(b-1.)*.42));m+=M*smoothstep(.34,.8,l)*pow(n(vec2(x*.30+k,s.y*.42-t*.9)),5.)*1.5;
    c+=fl*(m-S);}
  if(uT>0.){${[[33,641,74,613,8,0],[1511,542,1569,551,8,2.1],[1580,768,1629,804,9,4.2]].map(([a,b,c,d,r,f])=>`{vec2 a=vec2(${a}.,${b}.),e=vec2(${c}.,${d}.)-a;float l=length(e),u=dot(s-a,e)/l,w=(s.x-a.x)*e.y/l-(s.y-a.y)*e.x/l;if(u>-9.&&u<l+9.&&abs(w)<${r+2}.){vec3 S=textureLod(uA,s/vec2(${W}.,${H}.),0.).rgb;float y=max(S.r,S.g),p=l*(.5+.62*sin(uT*.42+${f.toFixed(1)}));c+=S*vec3(1.,.86,.55)*smoothstep(.10,.45,y)*(exp(-(u-p)*(u-p)/110.)*1.25+.12*sin(uT*.7+${f.toFixed(1)}));}}`).join('\n    ')}}
  c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)/255.;o=vec4(c,1.);}`);
    lid=o.buf(lidMesh(),[4],4);q=o.buf([0,0,1,0,0,1,1,1],[2],2);T={};fr.forEach((i,n)=>T['ab'[n]]=o.tex(i,true));if(item)put()});
  /* рисунок предмета лёг в плоскость поролона, по нему считаются расстояния до края */
  function put(){T.i=o.tex(item.c,true,true);const g=o.g,D=item.d;T.d=g.createTexture();g.bindTexture(g.TEXTURE_2D,T.d);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,D.w,D.h,0,g.RGBA,g.FLOAT,D.f);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)}
  function edt(m,w,h){const I=1e9,f=new Float64Array(m),z=new Float64Array(Math.max(w,h)+1),v=new Int32Array(Math.max(w,h)),L=(n,at)=>{const a=new Float64Array(n);for(let i=0;i<n;i++)a[i]=f[at(i)];let k=0;v[0]=0;z[0]=-I;z[1]=I;for(let i=1;i<n;i++){let s;do{const r=v[k];s=((a[i]+i*i)-(a[r]+r*r))/(2*i-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=i;z[k]=s;z[k+1]=I}k=0;for(let i=0;i<n;i++){while(z[k+1]<i)k++;f[at(i)]=(i-v[k])**2+a[v[k]]}};for(let x=0;x<w;x++)L(h,i=>i*w+x);for(let y=0;y<h;y++)L(w,i=>y*w+i);return f}
  function prep(i,ang,len,fl,sh){const w=innerWidth*(devicePixelRatio||1)>1700?2560:1600,h=Math.round(w*TZ/TX),k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});
    /* длинная ось предмета и его длина считаются по самой картинке */
    /* зеркало: все предметы лежат клинком влево */if(fl){const z=document.createElement('canvas');z.width=i.naturalWidth;z.height=i.naturalHeight;const y=z.getContext('2d');y.translate(z.width,0);y.scale(-1,1);y.drawImage(i,0,0);z.naturalWidth=z.width;z.naturalHeight=z.height;i=z}
    const n=160,t=document.createElement('canvas');t.width=t.height=n;const tx=t.getContext('2d',{willReadFrequently:true}),iw=i.naturalWidth,ih=i.naturalHeight,s=n/Math.max(iw,ih);tx.drawImage(i,0,0,iw*s,ih*s);const D=tx.getImageData(0,0,n,n).data,P=[];let mx=0,my=0;for(let y=0;y<n;y++)for(let X=0;X<n;X++)if(D[(y*n+X)*4+3]>128){P.push([X,y]);mx+=X;my+=y}mx/=P.length;my/=P.length;let a=0,b=0,d=0;for(const[X,y]of P){a+=(X-mx)**2;b+=(y-my)**2;d+=(X-mx)*(y-my)}let th=-.5*Math.atan2(2*d,a-b);while(th<-Math.PI/2)th+=Math.PI;while(th>Math.PI/2)th-=Math.PI;th+=ang*Math.PI/180;
    const c0=Math.cos(th),s0=Math.sin(th);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[X,y]of P){const u=X*c0-y*s0,v=X*s0+y*c0;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}
    const sc=len*w/TX/((x1-x0)/s);x.save();x.translate(w/2,h/2);x.scale(sc,sc);x.translate(-(x0+x1)/2/s,-(y0+y1)/2/s);x.rotate(th);x.imageSmoothingQuality='high';x.drawImage(i,0,0);x.restore();
    /* камера смотрит под углом: дальние части выглядят мельче, ближние крупнее. Заранее правим это по строкам, чтобы на экране предмет совпадал со своей картинкой */
    {const u=document.createElement('canvas');u.width=w;u.height=h;u.getContext('2d').drawImage(k,0,0);x.clearRect(0,0,w,h);for(let y=0;y<h;y++){const f=1+.49*(h/2-y)/w*TX;x.drawImage(u,0,y,w,1,w/2*(1-f),y,w*f,1)}}
    /* поля расстояний */const W2=1024,H2=Math.round(W2*TZ/TX),q=document.createElement('canvas');q.width=W2;q.height=H2;const g=q.getContext('2d',{willReadFrequently:true});g.drawImage(k,0,0,W2,H2);const A=g.getImageData(0,0,W2,H2),N=W2*H2,px=TX/W2,I=1e9,al=new Float32Array(N);{const q=j=>A.data[j*4+3]/255,B=j=>j>=0&&j<N&&q(j)>=.5;for(let j=0;j<N;j++){const b=B(j),e=B(j-1)!==b||B(j+1)!==b||B(j-W2)!==b||B(j+W2)!==b;al[j]=e?q(j):b?1:0}}/* доля точки учитывается только на самом контуре */
    const dist=m=>{const a=new Float64Array(N),b=new Float64Array(N);for(let j=0;j<N;j++){const v=m[j],e=.5-v;a[j]=v>=.99?0:v<=.01?I:Math.max(0,e)**2;b[j]=v>=.99?I:v<=.01?0:Math.max(0,-e)**2}const p=edt(a,W2,H2),r=edt(b,W2,H2),o=new Float32Array(N);for(let j=0;j<N;j++)o[j]=(Math.sqrt(p[j])-Math.sqrt(r[j]))*px;return o};
    /* края без лесенки: учитываем прозрачность крайних точек и слегка сглаживаем */const soft=(a,n)=>{let b=new Float32Array(N);for(;n--;){for(let y=0;y<H2;y++)for(let X=0,j=y*W2;X<W2;X++,j++)b[j]=(a[X?j-1:j]+2*a[j]+a[X<W2-1?j+1:j])/4;for(let y=0;y<H2;y++)for(let X=0,j=y*W2;X<W2;X++,j++)a[j]=(b[y?j-W2:j]+2*b[j]+b[y<H2-1?j+W2:j])/4}return a};
    const di=dist(al);soft(di,4);
    /* толщина. Части вдоль предмета от острия к рукояти: [конец, половина толщины, ширина скоса, 1 круглая или 0 гранёная, рельеф] в долях длины */
    const lum=n=>{const a=new Float32Array(N);for(let j=0;j<N;j++){const v=A.data[j*4+3]/255;a[j]=v*(A.data[j*4]*.3+A.data[j*4+1]*.59+A.data[j*4+2]*.11)/255}return soft(a,n)},L1=lum(2),L2=lum(40),Z=new Float32Array(N),M=new Float32Array(N);
    for(let y=0,j=0;y<H2;y++)for(let X=0;X<W2;X++,j++){if(di[j]>.004)continue;const u=((X+.5)/W2-.5)*TX/len+.5,d=Math.max(0,-di[j])/len;let v=0,w=0,b=0,e=0,q=0;for(const[z,T,B,c,r]of sh){const k=(q?sm(q-.006,q+.006,u):1)*(z>=1?1:1-sm(z-.006,z+.006,u));q=z;if(k<=0)continue;const x=cl(d/B),f=c?Math.sqrt(1-(1-x)*(1-x)):x*(1-.18*x)/.82;v+=k*T*f;w+=k;b+=k*c;e+=k*r*cl(d/.008)}
      w=w||1;Z[j]=Math.max(.0026,len*(v/w+e/w*(L1[j]-L2[j])));M[j]=b/w}
    soft(Z,3);const f4=new Float32Array(N*4);let zm=0;
    /* контур выреза: чуть шире предмета, со скруглёнными углами, без мелких зазубрин. Считается на половинной сетке */
    const w5=W2/2,h5=H2>>1,n5=w5*h5,p5=TX/w5,gp=.012,rr=.024,D5=m=>{const a=new Float64Array(n5),b=new Float64Array(n5);for(let j=0;j<n5;j++){a[j]=m[j]?0:I;b[j]=m[j]?I:0}const p=edt(a,w5,h5),q=edt(b,w5,h5),o=new Float32Array(n5);for(let j=0;j<n5;j++)o[j]=(Math.sqrt(p[j])-Math.sqrt(q[j])+(m[j]?.5:-.5))*p5;return o};
    let m5=new Uint8Array(n5);for(let y=0;y<h5;y++)for(let X=0;X<w5;X++)m5[y*w5+X]=di[y*2*W2+X*2]<gp+rr?1:0;let d5=D5(m5);for(let j=0;j<n5;j++)m5[j]=d5[j]<-rr?1:0;
    {const out=new Uint8Array(n5),st=[0];out[0]=1;while(st.length){const j=st.pop(),X=j%w5;for(const e of[X?j-1:-1,X<w5-1?j+1:-1,j-w5,j+w5])if(e>=0&&e<n5&&!out[e]&&!m5[e]){out[e]=1;st.push(e)}}for(let j=0;j<n5;j++)m5[j]=out[j]?0:1}
    d5=D5(m5);for(let t=0;t<8;t++){const b=d5.slice();for(let y=1;y<h5-1;y++)for(let X=1;X<w5-1;X++){const j=y*w5+X;d5[j]=(4*b[j]+2*(b[j-1]+b[j+1]+b[j-w5]+b[j+w5])+b[j-w5-1]+b[j-w5+1]+b[j+w5-1]+b[j+w5+1])/16}}
    for(let y=0,j=0;y<H2;y++){const v=Math.min(h5-1.001,Math.max(0,y/2-.25)),y0=v|0,fy=v-y0;for(let X=0;X<W2;X++,j++){const u=Math.min(w5-1.001,Math.max(0,X/2-.25)),x0=u|0,fx=u-x0,k=y0*w5+x0;f4[j*4+3]=(d5[k]*(1-fx)+d5[k+1]*fx)*(1-fy)+(d5[k+w5]*(1-fx)+d5[k+w5+1]*fx)*fy}}
    for(let j=0;j<N;j++){zm=Math.max(zm,di[j]<0?Z[j]:0);f4[j*4]=di[j];f4[j*4+1]=Z[j];f4[j*4+2]=M[j]}
    return{c:k,d:{w:W2,h:H2,f:f4},zm:zm+.001,hw:(y1-y0)/s*sc*TX/w/2}}
  const rdy=Promise.all([img('assets/sceny/kejs-zakryt.webp'),img('assets/sceny/kejs-otkryt.webp')]).then(l=>{fr=l;o.up()});
  o.back=()=>{S.dirty=1};
  Object.assign(o,{S,rdy,set(s,ang,len,fl,sh){const k=s+ang+len.toFixed(3);if(src===k)return Promise.resolve();src=k;return img(s).then(i=>{if(src!==k)return;item=prep(i,ang,len,fl,sh);const g=o.g;if(o.ok){if(T.i){g.deleteTexture(T.i);g.deleteTexture(T.d)}put();if(o.Q)o.Q.k=''}})},
    /* p: 0 закрыт, 1 открыт, чуть больше 1 в отдаче. ax, ay: наклон предмета. lk: положение защёлок (metro.lk в sceny.js), t: время для дыма */
    draw(p,ax=0,ay=0,lk=null,t=0){if(!o.ok||!T.b||!T.i)return;const g=o.g,[w,h]=o.fit(o.lo?1.2:2);o.aa(w,h);g.bindFramebuffer(g.FRAMEBUFFER,o.F.a);g.viewport(0,0,w,h);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.depthMask(true);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      const tx=(P,l)=>l.forEach(([n,x],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(P.u[n],i)});
      let P,Q=o.Q;const kk=[w,h,src,ax.toFixed(4),ay.toFixed(4)].join();if(!Q||Q.w!==w||Q.h!==h){if(Q){g.deleteFramebuffer(Q.a);g.deleteTexture(Q.t)}Q=o.Q=o.lay(w,h)}
      if(Q.k!==kk){Q.k=kk;g.bindFramebuffer(g.FRAMEBUFFER,Q.a);P=pr.b;g.useProgram(P.p);tx(P,[['uA',T.a],['uB',T.b],['uI',T.i],['uD',T.d]]);g.uniform2f(P.u.uPx,W/w,H/h);
      /* поза: лежит ровно, утоплен в поролон. ax, ay: лёгкий наклон за курсором */const A0=.02,A=A0+ax,B=ay,ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B),K=.965/(SN*Math.cos(A0)+CS*Math.sin(A0)),dh=item.zm*1.45+.010;
      g.uniformMatrix3fv(P.u.uR,false,[cb,sb*sa,-sb*ca,0,ca,sa,sb,-cb*sa,cb*ca]);g.uniform3f(P.u.uC,0,ZC+.011,FO-dh+item.zm+.004+Math.abs(sb)*.13+Math.abs(ax)*.06);g.uniform1f(P.u.uF,K*Math.cos(A0));g.uniform1f(P.u.uH,dh);g.uniform1f(P.u.uK,K);g.uniform1f(P.u.uM,item.zm);g.uniform1f(P.u.uL,Math.max(0,Math.log2(item.c.width/TX/(F/2.02*w/W))-.35));
      g.bindVertexArray(q.v);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
      g.bindFramebuffer(g.FRAMEBUFFER,o.F.a);P=pr.c;g.useProgram(P.p);tx(P,[['uC',Q.t],['uB',T.b]]);g.uniform1f(P.u.uP,Math.min(1,p));g.uniform1f(P.u.uS,lk?1:0);g.bindVertexArray(q.v);g.drawArrays(g.TRIANGLE_STRIP,0,4);
      {g.enable(g.DEPTH_TEST);P=pr.l;g.useProgram(P.p);tx(P,[['tA',T.a],['tB',T.b]]);g.uniform1f(P.u.uA,p*A1);g.uniform1f(P.u.uAn,p*A1);g.uniform1f(P.u.uH,h);g.uniform1f(P.u.uP,p);g.bindVertexArray(lid.v);g.drawArrays(g.TRIANGLES,0,lid.n)}
      /* защёлки. [угол рычага, наклон петли, высота петли, видимость петли, осадка замка, 1 рычаг с открытой картинки, видимость осевшего замка] */
      if(lk){P=pr.k;g.useProgram(P.p);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ZERO,g.ONE);g.bindVertexArray(q.v);const u=P.u;
        LT.forEach((l,i)=>{const[a,b,z,v,y,n,N]=lk[i];const part=(t,Q,M,B,A,Z,V,L,Y,E)=>{if(V<=0)return;tx(P,[['tA',t]]);g.uniform4f(u.uQ,...Q);g.uniform4f(u.uM,...M);g.uniform4f(u.uB,...B);g.uniform1f(u.uA,A);g.uniform1f(u.uZ,Z);g.uniform1f(u.uV,V);g.uniform1f(u.uL,L);g.uniform1f(u.uY,Y);g.uniform1f(u.uE,E);for(let k=Math.abs(A)>.02?7:0;k>=0;k--){g.uniform1f(u.uO,k?-.0007*k:0);g.uniform1f(u.uD,k?.30:1);g.drawArrays(g.TRIANGLE_STRIP,0,4)}};
          if(N)part(T.b,[l.O[0]-2,698,l.O[1]+2,784],[l.O[0],700,l.O[1],782],[0,0,0,0],0,1,N,LY+LD,0,777);
          if(v)part(T.a,[l.c[0]-2,666,l.c[1]+2,738],[l.c[0],669,l.c[1],736],[0,0,0,0],b,z,v,LY,y,772);
          {if(n)part(T.b,[l.B[0]-2,744,l.B[1]+2,839],[l.P[0],748,l.P[1],799],[l.B[0],765,l.B[1],836],a,1,1,LY+LD,0,777);
            else part(T.a,[l.b[0]-2,722,l.b[1]+2,834],[l.p[0],726,l.p[1],791],[l.b[0],760,l.b[1],831],a,1,1,LY,y,772)}});g.disable(g.BLEND)}
      let f=o.R;if(!f||f.w!==w||f.h!==h){if(f){g.deleteFramebuffer(f.a);g.deleteTexture(f.t)}f=o.R=o.lay(w,h)}
      g.bindFramebuffer(g.READ_FRAMEBUFFER,o.F.a);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,f.a);g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST);o.fog(t)},
    /* только дым поверх уже готового кадра: пока кейс стоит, остальное заново не рисуется */
    fog(t){const g=o.g,f=o.R,P=pr.f;if(!o.ok||!f||c.width!==f.w||c.height!==f.h)return;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,f.w,f.h);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.useProgram(P.p);[['uC',f.t],['uA',T.a]].forEach(([n,x],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(P.u[n],i)});g.uniform1f(P.u.uT,t);g.bindVertexArray(q.v);g.drawArrays(g.TRIANGLE_STRIP,0,4)}});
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
