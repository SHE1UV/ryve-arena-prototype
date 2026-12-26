/* RYVE ARENA: одна плитка UC. Настоящая объёмная модель и материал в стиле ангара.
   Оси: X вправо, Y вверх (толщина), Z к нижнему краю букв. Ширина плитки = 1. */
(function(root){
'use strict';
const X0=6,WD=367,YC=173.5,P=l=>l.map(([x,y])=>[(2+x/4-X0)/WD-.5,(62+y/4-YC)/WD]);
const OUT=P([[160,14],[1483,14],[1483,640],[1350,878],[165,878],[15,625],[15,610],[54,596],[54,292],[15,278],[15,245]]);
const INN=P([[192,80],[1310,80],[1422,240],[1422,292],[1366,326],[1366,558],[1422,592],[1422,650],[1310,806],[192,806],[80,650],[80,240]]);
const BK=P([[200,80],[1310,80],[1422,240],[1422,292],[1366,326],[1366,558],[1422,592],[1422,650],[1310,806],[200,806],[104,652],[104,236]]),RB=.0085;      /* рамка спинки и её глубина */
const BAR=P([[98,306],[131,330],[131,558],[98,582]]),SLOT=P([[1388,342],[1428,319],[1428,565],[1388,542]]);
const U=P([[268,217],[403,217],[403,555],[570,555],[570,217],[704,217],[704,635],[668,670],[306,670],[268,635]]);
const C=P([[832,217],[1195,217],[1230,250],[1230,405],[1097,405],[1097,332],[928,332],[928,555],[1097,555],[1097,457],[1230,457],[1230,638],[1198,670],[833,670],[797,635],[797,252]]);
const T=.029,REC=.0205,B=.0052,BO=.0068;      /* половина толщины, глубина панели, скругление букв и корпуса */
const area=p=>{let s=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]});return s/2};
const turn=(p,pos)=>(area(p)>0)===pos?p.slice():p.slice().reverse();
/* сдвиг контура внутрь металла: металл всегда слева по ходу */
const inset=(p,b)=>p.map((v,i)=>{const n=p.length,a=p[(i+n-1)%n],c=p[(i+1)%n],l=(s,e)=>{const x=e[0]-s[0],y=e[1]-s[1],k=Math.hypot(x,y);return[-y/k,x/k]},p1=l(a,v),p2=l(v,c),k=b/(1+p1[0]*p2[0]+p1[1]*p2[1]);return[v[0]+(p1[0]+p2[0])*k,v[1]+(p1[1]+p2[1])*k]});
const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const same=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<1e-9;
const cut=(a,b,c,d)=>{if(same(a,c)||same(a,d)||same(b,c)||same(b,d))return false;return cr(a,b,c)*cr(a,b,d)<=0&&cr(c,d,a)*cr(c,d,b)<=0};
function tri(outer,holes){                       /* разбивка на треугольники, отверстия вшиваются перемычкой */
  let p=outer.slice();const rest=holes.slice();
  while(rest.length){let best=null;rest.forEach((h,hi)=>h.forEach((v,j)=>p.forEach((o,i)=>{const d=Math.hypot(v[0]-o[0],v[1]-o[1]);if(best&&d>=best.d)return;
      for(const q of[p,...rest])for(let k=0;k<q.length;k++)if(cut(v,o,q[k],q[(k+1)%q.length]))return;best={d,hi,j,i}})));
    const h=rest.splice(best.hi,1)[0],r=[...h.slice(best.j),...h.slice(0,best.j+1)];p=[...p.slice(0,best.i+1),...r,...p.slice(best.i)]}
  const o=[];let g=0;while(p.length>3&&g++<5000){let ok=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],k=cr(a,b,c);if(k<-1e-12)continue;
      if(k>1e-12&&p.some(q=>!same(q,a)&&!same(q,b)&&!same(q,c)&&cr(a,b,q)>-1e-12&&cr(b,c,q)>-1e-12&&cr(c,a,q)>-1e-12))continue;if(k>1e-12)o.push(a,b,c);p.splice(i,1);ok=true;break}if(!ok)throw Error('tri')}
  o.push(...p);return o}
function mesh(Q){
  const v=[];
  const half=(out,s)=>{const put=(x,y,z,n,m)=>v.push(x,y*s,z,n[0],n[1]*s,n[2],m,s);
    const flat=(t,y,m)=>{for(let i=0;i<t.length;i+=3)for(const q of[t[i],t[i+2],t[i+1]])put(q[0],y,q[1],[0,1,0],m)};
    const rim=(p,y0,b,m)=>{const K=Q||6,L=[[p,y0,0]];for(let k=0;k<=K;k++){const a=k/K*Math.PI/2;L.push([inset(p,b*(1-Math.cos(a))),T-b+b*Math.sin(a),a])}
      p.forEach((_,i)=>{const j=(i+1)%p.length,x=p[j][0]-p[i][0],z=p[j][1]-p[i][1],l=Math.hypot(x,z),n=[z/l,-x/l],N=a=>[n[0]*Math.cos(a),Math.sin(a),n[1]*Math.cos(a)];
        for(let k=0;k<L.length-1;k++){const[a,ya,ta]=L[k],[c,yc,tc]=L[k+1],A=[a[i][0],ya,a[i][1],N(ta),m],D=[a[j][0],ya,a[j][1],N(ta),m],E=[c[j][0],yc,c[j][1],N(tc),m],F=[c[i][0],yc,c[i][1],N(tc),m];for(const q of[A,E,D,A,F,E])put(...q)}})};
    const o=turn(out,true),inn=turn(s>0?INN:BK,false),sl=turn(SLOT,false),yp=T-(s>0?REC:RB);
    rim(o,0,BO,0);rim(inn,yp,B,0);flat(tri(turn(s>0?INN:BK,true),[]),yp,s>0?1:0);
    rim(sl,0,B*.5,0);flat(tri(inset(o,BO),[inset(inn,B),inset(sl,B*.5)]),T,0);
    if(s<0)return;                                     /* спинка чистая: рамка, ступенька, сквозная прорезь */
    for(const q of[U,C,BAR]){const p=turn(q,true);rim(p,yp,B*(q===BAR?.6:1),0);flat(tri(inset(p,B*(q===BAR?.6:1)),[]),T,0)}
    flat(tri(turn(SLOT,true),[]),yp-.004,2)};
  half(OUT,1);const h=v.length;half(OUT,-1);                      /* обратная сторона: тот же контур, без букв и рисунка */
  for(let i=h;i<v.length;i+=24)for(let j=0;j<8;j++){const t=v[i+8+j];v[i+8+j]=v[i+16+j];v[i+16+j]=t}return new Float32Array(v)}
const SEG=[];for(const p of[INN,BAR,SLOT,U,C])p.forEach((a,i)=>{const b=p[(i+1)%p.length];SEG.push(a[0],a[1],b[0],b[1])});
const OSEG=[];OUT.forEach((a,i)=>{const b=OUT[(i+1)%OUT.length];OSEG.push(a[0],a[1],b[0],b[1])});

/* ---------- рисунок: надписи, штрихкод, царапины, потёртости. Красный: краска, зелёный: царапины, синий: пятна ---------- */
function paint(){
  const W=2048,H=1216,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});let s=77;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const X=x=>(x+.5)*W,Y=y=>y*W+H/2;g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
  /* буквы сняты с модели: размеры в точках её текстуры, у каждой своё место */
  const v=6.6,h=4.9,F=(H,w=22.6)=>{const R=(x,y,a,b)=>[[x,y],[x+a,y],[x+a,y+b],[x,y+b]],l=R(0,0,v,H),r=R(w-v,0,v,H),t=R(0,0,w,h),b=R(0,H-h,w,h);return{U:[l,r,b],N:[l,r,t],O:[l,r,t,b],C:[l,t,b],H:[l,r,R(0,H*.445,w,h)],A:[l,r,t,R(0,H*.62,w,h)],P:[l,t,R(w-v,0,v,H*.665),R(0,H*.665-h,w,h)],B:[l,r,t,b,R(0,H*.5-h/2,w,h)],G:[l,t,b,R(w-v,H*.45,v,H*.55),R(9,H*.45,w-9,h)],E:[l,t,b,R(0,H*.5-h/2,w-2,h)],L:[l,b],I:[R(0,0,6,H)],
    M:[l,R(0,0,32.5,h),R(13,0,v,H),R(32.5-v,0,v,H)],K:[l,[[16.3,0],[24.4,0],[14.4,12],[23.6,30],[16,30],[9.8,16.6],[5,20.8],[5,13.4]]],W:[[[0,0],[6.3,0],[10.2,23.5],[13.2,2.5],[21.8,2.5],[24.8,23.5],[28.7,0],[35,0],[30.5,30],[21.5,30],[17.5,15.5],[13.5,30],[4.5,30]]],
    S:[[[0,0],[22.5,0],[22.5,10],[16.9,10],[16.9,4.8],[6.2,4.8],[6.2,8],[22.5,18],[22.5,30],[0,30],[0,19.8],[6.2,19.8],[6.2,25.2],[16.4,25.2],[16.4,20.8],[0,10]]]}};
  const TX=x=>X((x/2-6)/WD-.5),TY=y=>Y((y/2-YC)/WD),word=(t,xs,y,H)=>{const f=F(H);[...t].forEach((ch,i)=>{for(const q of f[ch]){g.beginPath();q.forEach(([a,b],n)=>g[n?'lineTo':'moveTo'](TX(xs[i]+a),TY(y+b)));g.closePath();g.fill()}})};
  g.globalCompositeOperation='lighten';g.fillStyle='#f00';word('UNKNOWNCASH',[117,143.4,170,196.6,223,249,287,321.5,347,373,399.4],184,30);word('PUBGMOBILE',[389,413,439,465,499,534,560,586,594,616],482,28.5);
  for(const[a,b]of[[402,404],[410,418],[420,426],[428,438],[442,451],[456,458],[462,468],[470,474],[476,482],[486,494],[502,504],[510,516],[520,526],[528,538],[542,552],[556,558],[562,568],[570,574],[576,582],[584,592]])g.fillRect(TX(a),TY(139),TX(b)-TX(a),TY(153.5)-TY(139));
  g.lineCap='round';for(let i=0;i<300;i++){const x=r()*W,y=r()*H,a=(r()<.7?(r()-.5)*.7:r()*3.14),l=(12+150*r()*r()*r()),b=(r()-.5)*l*.12,q=45+170*r()*r();g.strokeStyle='rgb(0,'+(q|0)+',0)';g.lineWidth=.7+1.3*r()*r();g.beginPath();g.moveTo(x-Math.cos(a)*l/2,y-Math.sin(a)*l/2);g.quadraticCurveTo(x-Math.sin(a)*b,y+Math.cos(a)*b,x+Math.cos(a)*l/2,y+Math.sin(a)*l/2);g.stroke()}
  g.globalCompositeOperation='lighter';for(let i=0;i<420;i++){const x=r()*W,y=r()*H,R=20+170*r()*r(),q=g.createRadialGradient(x,y,0,x,y,R),a=.05+.13*r();q.addColorStop(0,'rgba(0,0,255,'+a+')');q.addColorStop(1,'rgba(0,0,255,0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}
  return c}

/* расстояние до рамки спинки: плюс на рамке, минус на середине */
const HP=l=>turn(P(l),true).map((a,i,p)=>{const b=p[(i+1)%p.length],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y),u=y/l,v=-x/l;return`dot(p,vec2(${u.toFixed(6)},${v.toFixed(6)}))-(${(u*a[0]+v*a[1]).toFixed(6)})`}).reduce((m,e)=>`max(${m},${e})`);
const BD=`max(${HP([[200,80],[1310,80],[1422,240],[1422,650],[1310,806],[200,806],[104,652],[104,236]])},-(${HP([[1366,326],[1422,292],[1520,292],[1520,592],[1422,592],[1366,558]])}))`;
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec2 m;uniform mat3 uR;uniform vec4 uC;uniform vec2 uA;uniform vec3 uO;out vec3 lp,ln,wp;flat out vec2 k;
void main(){lp=a;ln=n;k=m;wp=uR*a+uO;float c=cos(uC.x),s=sin(uC.x);vec3 e=vec3(wp.x,wp.y*c-wp.z*s,wp.y*s+wp.z*c);float d=uC.y-e.z;gl_Position=vec4(e.x*uC.z*uA.x,(e.y+uC.w)*uC.z*uA.y,(d-uC.y)/3.*d*.9,d);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;in vec3 lp,ln,wp;flat in vec2 k;out vec4 o;uniform mat3 uR;uniform vec4 uC;uniform sampler2D uT;uniform vec4 uS[46],uQ[11];uniform float uL;
const float T=${T},REC=${REC};
float ga(float x){return exp(-x*x);}float ss(float a,float b,float x){return smoothstep(a,b,x);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
/* расстояние до края металла: плюс внутри металла, минус над панелью */
float sb(vec2 p){return ${BD};}
float sg(vec2 p){if(k.y<0.)return sb(p);float d=9.,s=1.;for(int i=0;i<46;i++){vec4 e=uS[i];vec2 a=p-e.xy,b=e.zw-e.xy;a-=0.;vec2 q=a-b*clamp(dot(a,b)/dot(b,b),0.,1.);d=min(d,dot(q,q));if((e.y>p.y)!=(e.w>p.y)&&p.x<e.x+(p.y-e.y)*b.x/b.y)s=-s;}return s*sqrt(d);}
float so(vec2 p){float d=9.;for(int i=0;i<11;i++){vec4 e=uQ[i];vec2 a=p-e.xy,b=e.zw-e.xy,q=a-b*clamp(dot(a,b)/dot(b,b),0.,1.);d=min(d,dot(q,q));}return sqrt(d);}
/* что отражает металл: два кольца ламп сверху, свет из тоннеля, мягкие тёплые отсветы ангара. w: размытость */
vec3 env(vec3 r,vec3 p,float w){
  vec3 c=vec3(.060,.034,.014)*(.7+.6*r.y);
  if(r.y>.02){float t=(1.75-p.y)/r.y;vec2 q=p.xz*1.7+r.xz*t;float d=length(q),b=.05+w*t*.34,f=1./(1.+t*t*.05);
    c+=vec3(1.,.79,.50)*(3.6*ga((d-1.05)/b)+2.6*ga((d-1.75)/b))*.060/b*f*1.35;
    c+=vec3(1.,.62,.28)*(.80*exp(-d*d/.20)+.10*ss(1.2,.5,d))*f;}
  r.x+=1e-4;r.z+=1e-4;float a=atan(r.x,r.z)+p.x*.55,e=asin(clamp(r.y,-1.,1.)),s=.10+w*.9;
  c+=vec3(1.,.70,.38)*1.15*ga((a+.42)/(s+.05))*ga((e-.20)/(s+.45));          /* левый мягкий свет */
  c+=vec3(1.,.66,.34)*.75*ga((a-.36)/(s*.7+.02))*ga((e-.15)/(s+.40));          /* правый послабее */
  float a2=atan(r.x,-r.z)+p.x*1.15-p.z*.35;c+=vec3(1.,.58,.24)*.62*(ga((a2+.38)/(s+.06))+.75*ga((a2-.62)/(s+.02)))*ga((e-.42)/(s+.34));
  c+=vec3(.30,.15,.055)*ss(.1,-.7,r.y)*.55;
  return c;}
void main(){
  float c0=cos(uC.x),s0=sin(uC.x);vec3 eye=vec3(0.,-uC.w*c0+uC.y*s0,uC.w*s0+uC.y*c0),V=normalize(eye-wp),n=normalize(ln);
  vec2 q=lp.xz;float h=lp.y*k.y,up=abs(n.y),px=max(length(fwidth(lp)),1e-5);
  vec3 t=texture(uT,vec2(q.x+.5,q.y/.59375+.5)).rgb;if(k.y<0.)t.r=0.;float d=sg(q),od=so(lp.xz);
  vec3 col;float met=step(k.x,.5);
  vec3 N=uR*n;
  if(met>.5){
    bool top=up>.5;vec3 ax=top?vec3(0,0,1):vec3(0,1,0);float al=top?q.x:lp.x+lp.z,cs=top?q.y:lp.y;
    float fade=1./(1.+px*420.),br=(vn(vec2(al*7.,cs*560.))-.5)+.7*(vn(vec2(al*16.+9.,cs*1300.))-.5);
    float big=t.b*.25,sc=t.g*(top?1.:0.);
    /* стёртые кромки: металл там светлее и глаже, с рваной границей */
    float ed=top?min(max(d,0.),od):T-abs(lp.y);float jag=vn(q*vec2(46.,46.)+3.)*.6+vn(q*170.)*.4;float rnd=1.-ss(.90,.999,up)*1.;if(!top)rnd=ss(.02,.35,up);
    float wear=.42*rnd*mix(.75,1.,jag);wear=clamp(wear,0.,1.);
    float ro=mix(.17,.30,big)+.05*br*fade-.05*wear;
    float md=k.y<0.&&up>.999&&h<T-.004?1.:0.;ro=mix(ro,.68,md);       /* середина спинки матовая: ровный свет без волн */
    vec3 nn=normalize(n+ax*br*.05*fade*(1.-.75*md)+ax*(sc*.10));
    vec3 sum=vec3(0);float sw=0.;for(int i=-3;i<=3;i++){float f=float(i)/3.,g=exp(-f*f*1.3);vec3 M=normalize(uR*normalize(nn+ax*f*.17));sum+=env(reflect(-V,M),wp*(1.-.1*md),ro*.62)*g;sw+=g;}sum/=sw;sum*=1.+md*br*.13*fade;
    vec3 F0=mix(vec3(.72,.365,.105),vec3(1.,.70,.36),wear*.75);F0*=mix(1.06,.66,ss(.25,.85,big));F0*=1.-.45*sc*(1.-wear);
    float nv=max(dot(N,V),.03);vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*.6;
    float ao=1.;if(!top&&d>-1.&&od>.004)ao=mix(.22,1.,ss(T-REC,T-.004,h));if(!top&&od<=.004)ao=mix(.62,1.,ss(-1.,.25,N.y+.4*n.y*k.y));
    col=sum*F*ao+F0*vec3(1.,.70,.38)*(.045+.075*max(N.y,0.))*ao;
    col+=vec3(1.,.74,.42)*wear*.055*(.4+.6*max(N.y,0.))*ao;
    if(top&&h>T-.0003){float bc=t.r*step(d,.1)*step(q.y,-.262);col*=1.-.86*bc;}
    if(md>.5)col*=vec3(.64,.635,.62)*mix(1.16,.80,ss(-.2,.2,q.y))*(1.-.50*exp(min(d,0.)/.0075));      /* середина спинки чуть глубже рамки */
    float lm=dot(col,vec3(.4,.5,.1));col*=pow(clamp(lm/.30,.12,4.),.70)*.98;      /* глубже тени, ярче перелив */
    /* отсвет линии света на стенках */
    if(uL>.5&&!top&&od>.004&&d>-.03)col+=F0*vec3(1.,.66,.30)*1.5*exp(-(h-(T-REC))/.0065);
  }else if(k.x<1.5){
    /* панель: матовый тёмный металл, косые полосы, утопленные надписи */
    float inn=9.;for(int i=0;i<12;i++){vec4 s=uS[i];vec2 a=q-s.xy,bb=s.zw-s.xy,z=a-bb*clamp(dot(a,bb)/dot(bb,bb),0.,1.);inn=min(inn,dot(z,z));}inn=k.y<0.?abs(sb(q)):sqrt(inn);
    float f=(q.x-.58*q.y)/.0905+.25,id=floor(f);f-=id;float aa=px/.0905*1.2,st=ss(0.,aa,f)*ss(.5+aa,.5,f)*ss(.0235,.0235+px*1.5,inn)*step(-4.5,id)*step(id,4.5);
    float tx=t.r;st*=(1.-tx)*step(0.,k.y);
    float gr=vn(q*900.)*.5+vn(q*420.)*.5,g2=mix(1.,.5+gr,1./(1.+px*900.));
    vec3 b=mix(vec3(.0015,.0012,.0010),vec3(.0056,.0043,.0031),st);b=mix(b,vec3(.034,.0235,.0135),tx*.95);b*=g2*mix(1.12,.72,t.b);b+=vec3(.05,.036,.022)*t.g*.22;
    float ln2=ss(.0012+px,.0004,abs(inn-.0105))*step(.010,-d);
    /* тень от букв и рамки: свет идёт сверху, из тоннеля */
    vec3 L=normalize(transpose(uR)*vec3(-.18,1.,-.28));L.y*=k.y;float sh=0.;for(int i=0;i<12;i++){float a=float(i)*2.4,r=sqrt((float(i)+.5)/12.)*.75;vec2 l=(L.xz+vec2(cos(a),sin(a))*r)/max(L.y+.0,.35)*REC;float z=max(sg(q+l*.45)*1.6+REC*.0,sg(q+l));sh+=ss(-.0035,.0035,z);}sh=1.-sh/12.;
    float ao=(1.-.60*exp(d/.0085))*mix(.42,1.,sh);
    vec3 nn=normalize(n+vec3(vn(q*700.)-.5,0.,vn(q*700.+40.)-.5)*.05/(1.+px*700.)),M=uR*nn;float nv=max(dot(M,V),.03);
    vec3 e=env(reflect(-V,normalize(M)),wp,mix(.42,.30,tx)),e2=env(normalize(N),wp,.9);
    col=(b*(1.15+1.6*max(N.y,0.))+b*e2*1.4)*ao+e*(.0055+.075*pow(1.-nv,5.))*(1.+1.4*tx+.6*st)*ao;
    col*=1.-.35*ln2;
    if(uL>.5){
      float li=ss(.0034+px,.0034-px*.5,inn);col+=b*vec3(1.,.66,.32)*9.*exp(-inn/.016)*ao*1.6;col=mix(col,vec3(3.0,1.62,.56),li);}
  }else{if(uL<.5)discard;float w=-d;col=vec3(.0016,.0012,.0009)+vec3(.0025,.0016,.0009)*ss(0.,.012,w);if(uL>.5)col=mix(vec3(.75,.33,.09),vec3(2.3,1.22,.40),ss(.001,.010,w));}
  col=1.-exp(-col*1.32);col=pow(col,vec3(1./2.2));float y=dot(col,vec3(.3,.55,.15));col=mix(vec3(y),col,1.06);
  col+=(h2(gl_FragCoord.xy)-.5)/255.;o=vec4(clamp(col,0.,1.),1.);}`;

function mount(cv,opt){
  opt=opt||{};const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u=n=>gl.getUniformLocation(p,n),m=mesh(),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m,gl.STATIC_DRAW);for(const[i,n,o]of[[0,3,0],[1,3,12],[2,2,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)}
  const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,paint());gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);
  gl.useProgram(p);gl.uniform4fv(u('uS'),SEG);gl.uniform4fv(u('uQ'),OSEG);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  /* v: yaw, pitch плитки, el: высота камеры, z: приближение, lamp: линия света */
  return{gl,tris:m.length/24,draw(v){const W=cv.width,H=cv.height,cy=Math.cos(v.yaw),sy=Math.sin(v.yaw),cx=Math.cos(v.pitch),sx=Math.sin(v.pitch),cz=Math.cos(v.roll||0),sz=Math.sin(v.roll||0);
    const mul=(A,B)=>{const r=[];for(let c=0;c<3;c++)for(let i=0;i<3;i++)r.push(A[i]*B[c*3]+A[3+i]*B[c*3+1]+A[6+i]*B[c*3+2]);return r},R=mul([1,0,0,0,cx,sx,0,-sx,cx],mul([cz,sz,0,-sz,cz,0,0,0,1],[cy,0,-sy,0,1,0,sy,0,cy]));
    gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const D=6,zo=v.zoom*D*1.55,fit=Math.min(1,W/H/1.5);gl.uniformMatrix3fv(u('uR'),false,R);gl.uniform3f(u('uO'),0,0,0);gl.uniform4f(u('uC'),v.el,D,zo*fit,v.dy||0);gl.uniform2f(u('uA'),H/W,1);gl.uniform1f(u('uL'),v.lamp?1:0);gl.drawArrays(gl.TRIANGLES,0,m.length/8);return gl.getError()}}}
root.UCTile={mount,mesh,paint,T,REC,OUT,INN,FS,SEG,OSEG};
})(typeof window!=='undefined'?window:globalThis);
