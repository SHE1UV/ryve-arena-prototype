/* Арена из огней: одна сцена на подарки ПП и на «Дом».
   Прожекторы с трибун ведут лучом по воздуху и складывают товар из огоньков. Подарок собирается по картинке,
   дом построен из коробок и крыш, поэтому он объёмный. Всё считает видеокарта, холст один на весь магазин */
'use strict';
const Ar3=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
let gl,cv,pS,pF,pD,pB,pI,vS,vQ,vD,vB,bD,bB,nS=0,bad=0,on=0;
const NB=8,LA=Array.from({length:NB},(_,i)=>{const a=(172+i*28)/180*Math.PI,k=i%2?1.24:1.42;return[Math.cos(a)*k*1.42,.03+(k-1.02)*.72,Math.sin(a)*k*.98]});
const CAM=`uniform vec2 R;uniform float T,ya,pi_,ds,sy;vec4 proj(vec3 p){float c=cos(ya),s=sin(ya);p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);p.y-=.42;c=cos(pi_);s=sin(pi_);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);float z=ds-p.z,f=1.9*min(1.,.52+.48*R.x/R.y);return vec4(p.x*f*R.y/R.x,p.y*f+sy*z,z*.9-.2,z);}`;
const DOT=k=>`in vec4 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;o=vec4(c.rgb*c.a*(exp(-d*${k})*1.3),1.);}`;
const QV='layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}';
const pr=(v,f)=>{const p=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}};
const attr=(...l)=>{let o=0;const s=l.reduce((a,b)=>a+b)*4;l.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,s,o*4);o+=n})};
function boot(){
 /* трибуны: каждая точка это зритель с фонариком, между секторами проходы */
 const o=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let r=0;r<34;r++){const ti=r>16?1:0,R=1.02+r*.040+ti*.10,y=.03+r*.026+ti*.13+r*r*.0004,n=Math.round(300*R);for(let i=0;i<n;i++){const a=(i+rn()*.5)/n*Math.PI*2;if(Math.abs(((a/(Math.PI/12))%1)-.5)>.468)continue;o.push(Math.cos(a)*R*1.42,y+rn()*.006,Math.sin(a)*R*.98,rn(),rn())}}
 nS=o.length/5;
 pS=pr(`layout(location=0)in vec3 a;layout(location=1)in vec2 b;uniform float lv,wv,bt,lf;uniform vec3 li,lh,fo;out vec4 c;${CAM}
/* в битве правая половина трибун чужая: свой цвет и своё заполнение */
void main(){vec3 p=a;float en=bt*step(0.,a.x),on=smoothstep(b.x-.03,b.x+.02,mix(lv,lf,en)*1.03),d=length(a.xz*vec2(.7,1.))-1.,w=exp(-pow((d-wv*1.6)*7.,2.))*step(wv,1.2);p.y+=on*.010*(.5+.5*sin(T*(3.+b.y*2.)+b.y*40.));gl_Position=proj(p);float z=gl_Position.w,tw=.62+.38*sin(T*(1.2+b.y*3.)+b.x*90.);vec3 l=mix(mix(li*.92,lh,pow(b.y,2.)),mix(fo,vec3(1.,.82,.66),pow(b.y,3.)),en);
/* ближний борт не закрывает товар */float nr=1.-.90*smoothstep(1.35,.55,z-(ds-1.75));c=vec4(mix((vec3(.10,.11,.135)+li*.03)*(.6+.6*b.y),l*tw*(1.25-.35*lv)+w*.6*l,on)*nr,1.);gl_PointSize=R.y*mix(.0062,.0082+.004*b.y+.006*w,on)*3./z;}`,DOT('4.5'));
 vS=gl.createVertexArray();gl.bindVertexArray(vS);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.STATIC_DRAW);attr(3,2);
 vQ=gl.createVertexArray();gl.bindVertexArray(vQ);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);attr(2);
 /* поле и лучи */
 pF=pr(QV,`in vec2 q;out vec4 o;uniform vec2 R;uniform float T,ya,pi_,ds,sy,lv,wv,bi,bt;uniform vec3 li0,lh0,fo,L[${NB}],E[${NB}];
void main(){vec3 li=li0,lh=lh0;float f=1.9*min(1.,.52+.48*R.x/R.y);vec3 d=normalize(vec3(q.x*R.x/R.y,(q.y-sy),-f)),c=vec3(0,0,ds);float C=cos(-pi_),S=sin(-pi_);d.yz=vec2(C*d.y-S*d.z,S*d.y+C*d.z);c.yz=vec2(C*c.y-S*c.z,S*c.y+C*c.z);C=cos(-ya);S=sin(-ya);d.xz=vec2(C*d.x-S*d.z,S*d.x+C*d.z);c.xz=vec2(C*c.x-S*c.z,S*c.x+C*c.z);c.y+=.42;
vec3 k=vec3(.006,.007,.010)*(1.2-abs(q.y)*.7);/* над дальней трибуной висит тёплый воздух стадиона */k+=li*(.010+.050*lv)*exp(-pow((q.y-sy-.36)*2.3,2.))*exp(-q.x*q.x*.9);float t=-c.y/d.y;if(t>0.){vec3 p=c+d*t;if(p.x>0.)li=mix(li,fo,bt);vec2 e=p.xz/vec2(1.42,.98);float r=length(e),px=t/R.y*1.4;if(r<1.){k+=vec3(.020,.022,.028)*(1.1-r);
 #define LN(x,w) smoothstep(w+px,w,abs(x))
 k+=li*(.95*LN(r-.93,.004)+.30*LN(r-.60,.0022))*(.40+.60*lv);k+=li*.9*exp(-pow((r-wv)*9.,2.))*step(wv,1.)*.35;k+=mix(lh,li,.5)*exp(-dot(e,e)*2.6)*(.05+.13*lv+.05*bi);float h=abs(fract(atan(e.y,e.x)*3.8197)-.5);k+=li*LN(r-.965,.012)*step(.30,h)*.5;}}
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
/* дом: коробки, скаты, окна и сад. Рёбра яркие, стены в редких линиях обшивки, окна горят */
const G1=[1,.72,.32],G2=[.42,.25,.10],GW=[1,.86,.56],GR=[.80,.40,.17],GN=[.40,.52,.16],BL=[.24,.55,.68];
function dom(lv){const P=[],V=[];let sd=lv*77+5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,
 pt=(p,c,k=1)=>P.push([p[0],p[1],p[2],c[0]*k,c[1]*k,c[2]*k]),
 ln=(a,b,c,st=.0125,k=1)=>{const n=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/st));for(let i=0;i<=n;i++)pt(a.map((v,j)=>v+(b[j]-v)*i/n),c,k)},
 tri=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);if(n[1]<-.01||(Math.abs(n[1])<.01&&n[2]<-.01))n=n.map(v=>-v);V.push(...a,...n,...b,...n,...c,...n)},quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)},
 /* окно на стене: f z перед, x право, -x лево */
 win=(f,x,y,z,w,h,c=GW)=>{const m=(i,j)=>f==='z'?[x+i,y+j,z+.004]:[x+(f==='x'?.004:-.004),y+j,z+i],nx=Math.max(3,Math.round(w/.0125)),ny=Math.max(3,Math.round(h/.0125));for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const cr=Math.abs(i-nx/2)<.6&&w>.07||Math.abs(j-ny/2)<.6&&h>.09;pt(m(-w/2+w*i/nx,h*j/ny),c,cr?.16:(.95+.35*rn())*(.75+.45*(1-j/ny)))}},
 door=(x,z,w=.085,h=.17,y=0)=>{ln([x-w/2,y,z],[x-w/2,y+h,z],G1);ln([x+w/2,y,z],[x+w/2,y+h,z],G1);ln([x-w/2,y+h,z],[x+w/2,y+h,z],G1);for(let j=1;j<9;j++)ln([x-w*.36,y+h*j/10,z+.003],[x+w*.36,y+h*j/10,z+.003],GR,.018,.55);pt([x+w*.3,y+h*.46,z+.01],GW,1.4)},
 box=(x,y,z,w,h,d,o={})=>{const X=[x-w/2,x+w/2],Z=[z-d/2,z+d/2],Y=[y,y+h],k=o.k||1;for(const a of X)for(const b of Z)ln([a,y,b],[a,y+h,b],G1,.0125,k);for(const b of Y){for(const c of Z)ln([X[0],b,c],[X[1],b,c],G1,.0125,k);for(const a of X)ln([a,b,Z[0]],[a,b,Z[1]],G1,.0125,k)}
  if(!o.plain)for(let q=y+.034;q<y+h-.012;q+=.034){ln([X[0],q,Z[1]],[X[1],q,Z[1]],G2,.021,.62);for(const a of X)ln([a,q,Z[0]],[a,q,Z[1]],G2,.021,.50)}
  quad([X[0],y,Z[1]],[X[1],y,Z[1]],[X[1],y+h,Z[1]],[X[0],y+h,Z[1]]);quad([X[0],y,Z[0]],[X[1],y,Z[0]],[X[1],y+h,Z[0]],[X[0],y+h,Z[0]]);for(const a of X)quad([a,y,Z[0]],[a,y,Z[1]],[a,y+h,Z[1]],[a,y+h,Z[0]]);quad([X[0],y+h,Z[0]],[X[1],y+h,Z[0]],[X[1],y+h,Z[1]],[X[0],y+h,Z[1]])},
 /* двускатная крыша: конёк вдоль x или вдоль z (тогда щипец смотрит на нас) */
 gab=(x,y,z,w,h,d,ax='x',ov=.035)=>{w+=ov*2;d+=ov*2;const m=(a,b,c)=>ax==='x'?[x+a*w/2,y+b*h,z+c*d/2]:[x+c*w/2,y+b*h,z+a*d/2];for(const s of[-1,1]){const n=Math.round(Math.hypot(h,(ax==='x'?d:w)/2)/.030);for(let i=0;i<=n;i++){const t=i/n;ln(m(-1,t,s*(1-t)),m(1,t,s*(1-t)),i===0||i===n?G1:GR,i===0||i===n?.0125:.0165,i===0||i===n?1:.62)}quad(m(-1,0,s),m(1,0,s),m(1,1,0),m(-1,1,0));for(const e of[-1,1])ln(m(e,0,s),m(e,1,0),G1);tri(m(s,0,-1),m(s,0,1),m(s,1,0))}
  for(let j=1;j<6;j++)ln(m(1,j/6,-(1-j/6)*.94),m(1,j/6,(1-j/6)*.94),G2,.02,.62)},
 /* шатровая крыша */pyr=(x,y,z,w,h,d,ov=.03)=>{w=w/2+ov;d=d/2+ov;const c=[[-w,d],[w,d],[w,-d],[-w,-d]],t=[x,y+h,z];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],A=[x+a[0],y,z+a[1]],B=[x+b[0],y,z+b[1]];ln(A,t,G1);ln(A,B,G1);const n=Math.round(h/.030);for(let j=1;j<n;j++){const q=j/n;ln(A.map((v,k)=>v+(t[k]-v)*q),B.map((v,k)=>v+(t[k]-v)*q),GR,.0165,.62)}tri(A,B,t)}},
 slab=(x,y,z,w,d)=>{box(x,y,z,w,.028,d,{plain:1,k:1.05})},
 tree=(x,z,s=.17)=>{ln([x,0,z],[x,s*1.0,z],G2,.01,1.3);const n=Math.round(420*s/.17);for(let i=0;i<n;i++){const u=rn()*2-1,a=rn()*6.283,r=Math.sqrt(1-u*u)*s*(.80+.22*Math.sin(a*3+u*5)),q=s*1.55+u*s*.95;pt([x+Math.cos(a)*r,q,z+Math.sin(a)*r],GN,.28+.55*cl(u*.6+.5)+(rn()>.93?.5:0))}},
 bush=(x,z,s=.05)=>{for(let i=0;i<70;i++){const u=rn(),a=rn()*6.283,r=Math.sqrt(1-u*u)*s;pt([x+Math.cos(a)*r,u*s*1.1,z+Math.sin(a)*r],GN,.35+.5*u)}},
 pool=(x,z,w,d)=>{for(const[a,b]of[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])ln([x+a[0]*w/2,.006,z+a[1]*d/2],[x+b[0]*w/2,.006,z+b[1]*d/2],GW,.012,.9);for(let i=0;i<w*d*4200;i++)pt([x+(rn()-.5)*w*.95,.004,z+(rn()-.5)*d*.93],BL,.35+.65*rn()*rn())},
 path=(x,z0,z1,w=.11)=>{for(let z=z0;z<z1;z+=.075)for(const s of[-1,1])pt([x+s*w,.012,z],GW,1.1);for(let z=z0;z<z1;z+=.034)ln([x-w*.8,.004,z],[x+w*.8,.004,z],G2,.026,.55)},
 plot=(w,d)=>{for(const s of[-1,1]){ln([-w/2,.004,s*d/2],[w/2,.004,s*d/2],G2,.02,1.1);ln([s*w/2,.004,-d/2],[s*w/2,.004,d/2],G2,.02,1.1)}},
 chim=(x,y,z,h=.16)=>box(x,y,z,.075,h,.075),
 row=(f,xs,y,z,w,h)=>xs.forEach(x=>f==='z'?win('z',x,y,z,w,h):win(f,z,y,x,w,h));
 if(lv===0){box(0,0,0,.72,.30,.52);gab(0,.30,0,.72,.27,.52,'x');chim(.20,.42,-.06,.22);door(-.14,.26);win('z',.16,.10,.26,.17,.12);win('x',.36,.10,0,.15,.12);path(-.14,.30,.62);bush(.30,.34);bush(-.36,.33);plot(1.2,1.2)}
 if(lv===1){box(0,0,0,.92,.32,.56);gab(0,.32,0,.92,.30,.56,'x');gab(-.20,.32,.17,.34,.24,.28,'z',.02);chim(.28,.46,-.08,.22);door(-.20,.28);row('z',[.08,.31],.10,.28,.15,.13);win('z',-.20,.37,.33,.07,.07);win('x',.46,.10,0,.20,.13);path(-.20,.32,.70);tree(.66,.10,.15);bush(.18,.36);bush(-.44,.36);plot(1.6,1.35)}
 if(lv===2){box(0,0,0,.88,.62,.60);gab(0,.62,0,.88,.30,.60,'x');chim(.26,.76,-.08,.22);slab(-.20,.24,.36,.34,.14);for(const s of[-1,1])ln([-.20+s*.15,0,.42],[-.20+s*.15,.24,.42],G1);door(-.20,.30);row('z',[.10,.30],.09,.30,.13,.14);row('z',[-.28,0,.28],.38,.30,.14,.15);for(const y of[.09,.38])row('x',[-.14,.14],y,.44,.13,.14);path(-.20,.44,.78);tree(-.70,.05,.17);tree(.70,-.10,.15);bush(.20,.38);bush(.36,.38);plot(1.8,1.5)}
 if(lv===3){box(-.18,0,0,.88,.64,.64);gab(-.18,.64,0,.88,.32,.64,'x');gab(-.38,.64,.18,.40,.28,.32,'z',.02);chim(.10,.80,-.08,.22);door(-.38,.32);slab(-.38,.24,.38,.32,.14);for(const s of[-1,1])ln([-.38+s*.14,0,.44],[-.38+s*.14,.24,.44],G1);row('z',[-.10,.13],.09,.32,.14,.14);row('z',[-.38,-.10,.13],.40,.32,.14,.15);box(.56,0,.04,.58,.32,.60);slab(.56,.32,.04,.64,.66);for(let j=1;j<9;j++)ln([.36,j*.026,.343],[.76,j*.026,.343],GW,.016,.42);ln([.35,.24,.343],[.77,.24,.343],G1);ln([.35,0,.343],[.35,.24,.343],G1);ln([.77,0,.343],[.77,.24,.343],G1);win('x',.85,.10,.04,.24,.13);path(-.38,.46,.82);path(.56,.40,.82,.16);tree(-.92,.10,.18);tree(1.06,-.12,.17);bush(-.08,.40);bush(.12,.40);plot(2.3,1.6)}
 if(lv===4){box(0,0,-.05,1.55,.34,.74);slab(0,.34,-.03,1.70,.88);box(-.26,.368,-.08,.98,.34,.62);slab(-.26,.708,-.06,1.12,.76);win('z',-.42,.03,.32,.52,.27);win('z',.06,.03,.32,.30,.27);door(.36,.32,.11,.24);win('z',.62,.09,.32,.20,.16);win('z',-.50,.41,.23,.36,.24);win('z',-.02,.41,.23,.36,.24);win('x',.775,.09,-.05,.34,.16);win('x',.23,.42,-.08,.30,.20);for(let i=0;i<13;i++)ln([.28+i*.04,.37,.39],[.28+i*.04,.44,.39],G1,.02,.7);ln([.28,.44,.39],[.80,.44,.39],G1);pool(-.34,.66,.80,.30);path(.36,.36,.86);tree(-1.05,-.05,.20);tree(1.04,.0,.19);bush(.62,.42);bush(.80,.42);plot(2.5,1.75)}
 if(lv===5){box(0,0,-.05,1.02,.70,.70);gab(0,.70,-.05,1.02,.32,.70,'x');gab(0,.70,.16,.46,.30,.36,'z',.02);for(const s of[-1,1]){box(s*.82,0,-.02,.62,.38,.62);gab(s*.82,.38,-.02,.62,.26,.62,'x');row('z',[s*.82-.15,s*.82+.15],.10,.29,.16,.16);chim(s*.36,.86,-.12,.22);win(s>0?'x':'-x',s*1.13,.10,-.02,.28,.16)}slab(0,.28,.38,.50,.22);for(const s of[-1,1])ln([s*.22,0,.47],[s*.22,.28,.47],G1);door(0,.30,.13,.22);row('z',[-.34,.34],.09,.30,.18,.18);row('z',[-.34,0,.34],.43,.30,.17,.18);win('z',0,.76,.345,.09,.09);pool(0,.80,.70,.24);tree(-1.34,.12,.20);tree(1.34,.12,.20);tree(-.62,.62,.10);tree(.62,.62,.10);for(const x of[-.95,-.70,.70,.95])bush(x,.38);plot(3.0,2.0)}
 if(lv===6){box(0,0,-.08,.90,1.02,.70);pyr(0,1.02,-.08,.90,.34,.70);for(const s of[-1,1]){box(s*.78,0,-.06,.66,.62,.62);gab(s*.78,.62,-.06,.66,.26,.62,'x');for(const y of[.09,.37])row('z',[s*.78-.17,s*.78+.17],y,.25,.15,.17);box(s*1.22,0,.04,.32,.86,.34);pyr(s*1.22,.86,.04,.32,.40,.34);for(const y of[.12,.38,.62])win('z',s*1.22,y,.21,.13,.15);win(s>0?'x':'-x',s*1.38,.38,.04,.14,.15);win(s>0?'x':'-x',s*1.38,.12,.04,.14,.15);box(s*.45,0,.22,.18,1.10,.18);pyr(s*.45,1.10,.22,.18,.30,.18);for(const y of[.20,.52,.84])win('z',s*.45,y,.31,.075,.14)}slab(0,.32,.36,.60,.20);door(0,.27,.16,.26);for(const y of[.40,.72])row('z',[-.22,0,.22],y,.27,.14,.20);pool(0,.78,.84,.26);tree(-1.66,.20,.20);tree(1.66,.20,.20);tree(-.74,.62,.11);tree(.74,.62,.11);for(const x of[-1.0,-.80,.80,1.0])bush(x,.36);plot(3.4,2.1)}
 const s=[1.42,1.32,1.24,1.14,1.12,1.0,.94][lv],f=a=>{for(let i=0;i<3;i++)a[i]*=s};P.forEach(f);const W=new Float32Array(V);for(let i=0;i<W.length;i+=6)for(let j=0;j<3;j++)W[i+j]*=s;
 return{P,V:W,sz:.0044,dom:1}}
/* подарок: точки картинки плюс вращающиеся части. vt: [x, y, радиус, вид], вид: v и h ребром, o лицом к нам, w колесо */
const VT={plane:[[.104,.390,.050,'o'],[.223,.440,.050,'o'],[.428,.690,.060,'o'],[.594,.850,.060,'o']],air:[[.960,.390,.042,'v'],[.885,.655,.036,'v']],p125:[]};
const CY=1.18;
function pod(o){const k=o.k,im=o.im;if(!im)return{P:[],sz:.0042};const W=innerWidth<=860?150:196,H=Math.round(W*(im.naturalHeight||im.height)/(im.naturalWidth||im.width)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data,P=[],w=o.w||(innerWidth/innerHeight<1?k==='moto'?1.95:2.30:k==='moto'?2.25:2.80),s=w/W,A=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[(j*W+i)*4+3];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(A(i,j)<140)continue;const z=(j*W+i)*4,l=(d[z]+d[z+1]*1.4+d[z+2]*.7)/3/255,e=A(i-2,j)<140||A(i+2,j)<140||A(i,j-2)<140||A(i,j+2)<140;if(!e&&(l<.16?(i+j)%4:(i+j)%2))continue;const b=e&&l<.35?[.78,.90,.50]:[d[z],d[z+1],d[z+2]].map(v=>Math.pow(v/255,1.5)*1.05+.02);P.push([(i-W/2)*s,CY+(H/2-j)*s,(Math.random()-.5)*.03,...b])}
 const nb=P.length;for(const[a,b,r,z]of VT[k]||[]){const X=(a-.5)*w,Y=CY+(.5-b)*w*H/W,R=r*w,n=z==='w'?5:z==='h'?4:3,K=z==='h'?-.075:z==='v'?.22:1,v=z==='w'?-7:z==='h'?9:11,m=z==='h'?170:z==='w'?16:46;for(let i=0;i<n;i++)for(let j=1;j<=m;j++){const t=j/m*(z==='w'?.82:1),tip=t>.8&&z!=='w';for(let q=0;q<(z==='w'?1:2);q++)P.push([X,Y,.03,...(tip?[1,.62,.14]:[.86,.90,1]),i*Math.PI*2/n+(q-.5)*(z==='h'?.05:.14/Math.max(.25,t)),t*R,K,v])}}
 return{P,nb,V:null,im,hw:[w/2,w*H/W/2],sz:.0042}}
let bt=0,lf=0,op={},cur=null,n=0,u=9,T=0,lv=0,tg=0,wv=9,li=[1,1,1],lh=[1,1,1],lt=[1,1,1],ha=[1,1,1],ya=0,yv=0,px=0,py=0,dn=0,tx=0,q=1,slow=0,key='',nV=0,tex={},CA={},sw=[];
const LIME=[[.72,.95,.28],[1,1,.86]],GOLD=[[1,.66,.24],[1,.93,.74]];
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
 show(o){const k=o.dom?'d'+o.k:o.k;op=o;tg=o.lv;[lt,ha]=o.dom?GOLD:LIME;if(key==='')[li,lh,lv]=[lt,ha,0];cv.setAttribute('aria-label',o.t||'');if(k===key)return false;const sm=key&&key[0]==='d'!==!!o.dom;key=k;if(sm)ya=yv=0;wv=calm.matches?9:0;put(CA[k]||(CA[k]=o.dom?dom(o.k):pod(o)));return true},
 leave(){key='';cur=null;u=9},
 tick(dt,F){if(!on||!cur||bad)return;const cm=calm.matches,W0=cv.clientWidth,H0=cv.clientHeight;if(!W0)return;
  slow+=((dt>.024?1:-.5)-slow)*.03;if(slow>.6&&q>.55){q-=.12;slow=0}
  const dp=Math.min(typeof Lite!=='undefined'&&Lite.on?1:1.6,devicePixelRatio||1)*q,W=Math.round(W0*dp),H=Math.round(H0*dp),rs=cv.width!==W||cv.height!==H;if(rs){cv.width=W;cv.height=H}if(cm&&!rs&&cur===this.dn)return;this.dn=cur;
  if(!cm)T+=dt;u+=dt;wv+=dt*.95;const e=cm?1:1-Math.exp(-dt*3);lv+=(tg-lv)*e;bt+=((op.bt||0)-bt)*e;lf+=((op.lf||0)-lf)*e;li=li.map((v,i)=>v+(lt[i]-v)*e);lh=lh.map((v,i)=>v+(ha[i]-v)*e);if(!dn){ya+=yv;yv*=.94;ya-=ya*dt*(cur.dom?.10:.45)}if(!cur.dom)ya=cl(ya,-.6,.6);py+=(tx-py)*Math.min(1,dt*3);
  const nr=W/H<1,D=cur.dom,bi=cm?.12:u<1.75?cl(u/.2)*(1-cl((u-1.45)/.3)*.80):.20;
  /* куда светит каждый луч */
  for(const s of sw){const l=LA[s.i],p=s.p;let t=[l[0]*.18,D?.45:op.ty||CY,0];if(p.length&&u<1.75){const v=cl((u-.50)/1.12),x=p[Math.min(p.length-1,Math.floor(v*p.length))];t=[x[1],x[2],x[3]]}else if(!cm)t=[l[0]*(.16+.05*Math.sin(T*.5+s.i)),t[1]+.18*Math.sin(T*.4+s.i*1.7),0];const k=s.t=s.t&&!cm?s.t.map((v,j)=>v+(t[j]-v)*Math.min(1,dt*13)):t;E.set(k,s.i*3)}
  const swy=cm?0:D?Math.sin(T*.22)*.30+py*.16:Math.sin(T*.16)*.07+py*.09,bob=D||cm?0:.022*Math.sin(T*1.35),tilt=D||cm?0:.022*Math.sin(T*1.35-1.1),
   A={R:[W,H],T,ya:ya+swy+(D?-.42:0),pi_:op.pi||(D?.27:.30),ds:op.ds||(D?nr?4.55:4.1:nr?4.55:4.35),sy:op.sy!==undefined?op.sy:D?nr?.045:-.035:nr?-.035:W/H<1.5?-.10:-.165,lv,wv,li,lh,li0:li,lh0:lh,fo:[1,.40,.20],bt,lf,bi,L:LF,E,u,sz:cur.sz,mir:0,bob,tilt,ce:[0,CY,0]};
  const U=p=>{gl.useProgram(p.p);for(const k in p.u){const v=A[k];if(v===undefined)continue;k==='L'||k==='E'?gl.uniform3fv(p.u[k],v):Array.isArray(v)?gl['uniform'+v.length+'f'](p.u[k],...v):gl.uniform1f(p.u[k],v)}};
  gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(vQ);U(pF);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);U(pS);gl.bindVertexArray(vS);gl.drawArrays(gl.POINTS,0,nS);
  const f=cl((u-1.05)/.7);
  if(D){A.mir=1;U(pD);gl.bindVertexArray(vD);gl.drawArrays(gl.POINTS,0,n);A.mir=0;if(nV&&f>0){gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(f>.45);A.al=f*.96;U(pB);gl.bindVertexArray(vB);gl.drawArrays(gl.TRIANGLES,0,nV)}gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE)}
  else if(cur.im){if(f<1){U(pD);gl.bindVertexArray(vD);gl.drawArrays(gl.POINTS,0,n)}if(f>0){let t=tex[key];if(!t){t=tex[key]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cur.im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)}gl.bindTexture(gl.TEXTURE_2D,t);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);A.al=f;A.hw=cur.hw;U(pI);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.blendFunc(gl.ONE,gl.ONE)}}
  U(pD);gl.bindVertexArray(vD);if(!cur.im)gl.drawArrays(gl.POINTS,0,n);else if(f>=1&&cur.P.length>cur.nb)gl.drawArrays(gl.POINTS,cur.nb,cur.P.length-cur.nb);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);if(op.draw)op.draw({gl,A,U,dt,W,H});gl.bindVertexArray(null)},CAM,pr}
})();
