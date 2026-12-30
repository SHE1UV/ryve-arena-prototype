/* Курица для раздела ПП: объёмная виниловая фигурка, собирается прямо в коде (WebGL2), файлов модели нет.
   10 000–90 000: звёзды по одной; 100 000–400 000: пиксельные очки и огонь; 500 000–700 000 подпалена; 800 000–900 000 уголь;
   1 000 000: рассыпается в пепел, собирается из искр и получает корону.
   Hen(canvas).set(тысяч ПП, сразу ли); .tick(dt) рисует кадр; .on(событие) звуки. Без WebGL2 показывает готовые картинки номиналов.
   Размеры в метрах модели: пол y=0, глаза y=1.35, вперёд это +z */
window.Hen=(()=>{
'use strict';
const {sin,cos,min,max,abs,PI,sqrt,exp,hypot,pow}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mixn=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mixn(a[0],b[0],k),mixn(a[1],b[1],k),mixn(a[2],b[2],k)];
let sd=7;const rnd=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296);

/* ---------- геометрия ---------- */
/* сетка по двум параметрам: u по кругу (замкнута), v вдоль */
function grid(nu,nv,f){const p=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++)p.push(...f(i/nu*2*PI,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;ix.push(a,b,c,b,d,c)}return nrm(p,ix)}
function nrm(p,ix,n=new Float32Array(p.length)){n.fill(0);let vol=0;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;vol+=p[a]*x+p[a+1]*y+p[a+2]*z;for(const q of[a,b,c]){n[q]+=x;n[q+1]+=y;n[q+2]+=z}}const s=vol<0?-1:1;for(let i=0;i<n.length;i+=3){const l=s/(hypot(n[i],n[i+1],n[i+2])||1);n[i]*=l;n[i+1]*=l;n[i+2]*=l}return{p,n,ix}}
const join=(...m)=>{const p=[],n=[],ix=[];for(const q of m){const o=p.length/3;for(const v of q.p)p.push(v);for(const v of q.n)n.push(v);for(const v of q.ix)ix.push(v+o)}return{p,n,ix}};
const ball=(c,r,f,nu=20,nv=14)=>grid(nu,nv,(u,v)=>{const t=v*PI,s=[sin(t)*cos(u),cos(t),sin(t)*sin(u)],q=f?f(s):s;return[c[0]+q[0]*r[0],c[1]+q[1]*r[1],c[2]+q[2]*r[2]]});
const curve=(P,t)=>{const n=P.length-1,x=cl(t)*n,i=min(n-1,x|0),f=x-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
/* колбаска вдоль кривой: R толщина, fl сплющенность вдоль направления out(точка) */
const nz=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function tubeP(P,R,fl,out,nu,nv,p=[],cp=7){let k=0;for(let j=0;j<=nv;j++){const v=j/nv,e=.5-.5*cos(v*PI),c=curve(P,e),a=curve(P,min(1,e+.02)),b=curve(P,max(0,e-.02)),t=nz([a[0]-b[0],a[1]-b[1],a[2]-b[2]]);let o=out(c);const d=o[0]*t[0]+o[1]*t[1]+o[2]*t[2];o=nz([o[0]-t[0]*d,o[1]-t[1]*d,o[2]-t[2]*d]);const s=crs(t,o),cap=sqrt(max(0,1-pow(abs(2*e-1),cp))),r=R(e)*cap;for(let i=0;i<nu;i++){const u=i/nu*2*PI,x=cos(u)*r,y=sin(u)*r*fl;p[k++]=c[0]+s[0]*x+o[0]*y;p[k++]=c[1]+s[1]*x+o[1]*y;p[k++]=c[2]+s[2]*x+o[2]*y}}return p}
const gix=(nu,nv)=>{const ix=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;ix.push(a,b,c,b,d,c)}return ix};
const tube=(P,R,fl,out,nu=16,nv=14)=>nrm(tubeP(P,R,fl,out,nu,nv),gix(nu,nv));
const box=(x0,y0,z0,x1,y1,z1)=>{const p=[],n=[],ix=[];[[0,1,2],[1,2,0],[2,0,1]].forEach(([a,b,c])=>{for(const s of[0,1]){const o=p.length/3;for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]]){const q=[];q[a]=[[x0,x1],[y0,y1],[z0,z1]][a][i];q[b]=[[x0,x1],[y0,y1],[z0,z1]][b][j];q[c]=[[x0,x1],[y0,y1],[z0,z1]][c][s];p.push(...q);const m=[0,0,0];m[c]=s?1:-1;n.push(...m)}ix.push(o,o+1,o+2,o,o+2,o+3)}});return{p,n,ix}};

const PR=[[.075,0],[.078,.16],[.095,.33],[.15,.475],[.30,.605],[.50,.650],[.74,.612],[.98,.515],[1.18,.432],[1.36,.372],[1.49,.292],[1.575,.185],[1.612,.085],[1.62,0]];
const out0=c=>[c[0],0,c[2]+.02];
const WS={/* плечо, локоть, кисть: крыло опущено, раскрыто, сложено на груди */
 dn:[[.40,1.02,.06],[.615,.86,.10],[.69,.62,.13],[.665,.40,.17]],up:[[.40,1.02,.06],[.70,1.02,.08],[.93,1.10,.10],[1.08,1.27,.12]],cr:[[.40,1.00,.08],[.655,.83,.24],[.50,.72,.575],[-.17,.80,.685]]};
const WN=16,WV=18;
function model(){const G={};
 G.body=grid(56,54,(u,v)=>{const c=curve(PR,v),y=c[0],r=max(0,c[1]);return[cos(u)*r,y,sin(u)*r*.93]});
 G.crest=join(tube([[-.02,1.50,.07],[-.03,1.70,.07],[.05,1.86,.05],[.17,1.94,.02]],e=>.098-.03*e,.80,()=>[0,0,1]),tube([[.05,1.52,-.0],[.10,1.66,-.02],[.19,1.77,-.04],[.29,1.79,-.06]],e=>.088-.024*e,.80,()=>[0,0,1]),tube([[.08,1.50,-.07],[.15,1.59,-.09],[.23,1.65,-.11],[.31,1.645,-.12]],e=>.075-.022*e,.80,()=>[0,0,1]));
 G.tail=join(...[[[.30,.50,-.42],[.52,.62,-.52],[.68,.82,-.56],[.73,1.00,-.56]],[[.30,.46,-.42],[.55,.54,-.52],[.72,.68,-.56],[.80,.83,-.56]],[[.30,.42,-.42],[.55,.46,-.50],[.72,.55,-.54],[.80,.66,-.55]]].map(P=>tube(P,e=>.04+.055*sin(PI*min(1,e*1.05)),.45,()=>[-.35,0,1])));
 const toe=(x,z,r,l)=>ball([x,.062,z],[r,.066,l],s=>[s[0],s[1]*(s[1]<0?.86:1),s[2]]);
 G.feet=join(...[-1,1].flatMap(k=>[toe(k*.29-.115,.40,.072,.135),toe(k*.29,.44,.078,.155),toe(k*.29+.115,.40,.072,.135),ball([k*.29,.085,.27],[.12,.08,.13])]));
 const bk=(h,l,d)=>s=>{const z=s[2],w=1-.80*pow(max(0,z),1.35);return[s[0]*w,s[1]*w*(s[1]>0?1:.45)-d*max(0,z)*max(0,z),z]};
 G.beak=ball([0,0,0],[.118,.062,.185],bk(1,1,.45),24,18);G.jaw=ball([0,0,0],[.088,.046,.135],s=>{const q=bk(1,1,.1)([s[0],-s[1],s[2]]);return[q[0],-q[1],q[2]]},20,14);
 G.mouth=ball([0,0,0],[.092,.045,.07]);
 G.wat=ball([0,-.085,0],[.062,.105,.052],s=>{const k=s[1]>0?1-.55*s[1]:1;return[s[0]*k,s[1],s[2]*k]});
 G.eye=ball([0,0,0],[1,1,1],null,32,24);
 /* очки: пиксели по сетке, каждый кубик объёмный */
 {const u=.0465,X=-13.2*u,Y=1.485,B=[],W=[],b=(x,y,w,q)=>(q?W:B).push(box(X+x*u,Y-(y+1)*u,q?.045:0,X+(x+w)*u,Y-y*u,q?.054:.045));b(0,0,26.5);b(25.5,1,1);for(const n of[0,13]){b(n,1,11.5);b(n,2,11.5);b(n+1,3,10);b(n+2,4,8.2);b(n+3,5,6.2);for(const[x,y]of[[1,1],[3,1],[2,2],[4,2],[3,3],[5,3],[4,4]])b(n+x,y,1,1)}for(const x of[X,X+25.5*u])B.push(box(x,Y-u,-.36,x+u,Y,0));G.gls=join(...B);G.glw=join(...W)}
 /* корона: обруч с пятью зубцами, шарики и камни */
 {const N=100,th=.020,h=u=>{const k=((u/(2*PI)*5+1.25+5)%1),z=1-abs(2*k-1);return .085+.150*pow(z,1.25)},R=y=>.222+y*.20,P=[];const f=(u,v)=>{const H=h(u);let y,r;if(v<.45){y=v/.45*H;r=R(y)+th}else if(v<.55){y=H;const k=(v-.45)/.1;r=R(H)+th*(1-k)}else{y=(1-v)/.45*H;r=R(y)}return[cos(u)*r,y,sin(u)*r]};
  const rim=(y,q)=>grid(64,12,(u,v)=>{const a=v*2*PI,r=R(y)+.010+cos(a)*q;return[cos(u)*r,y+sin(a)*q,sin(u)*r]});G.crown=join(grid(N,24,f),rim(.012,.026),rim(.118,.011),...[0,1,2,3,4].map(i=>{const u=(i+.25)*2*PI/5;const y=.250,r=R(y)+.008;return ball([cos(u)*r,y,sin(u)*r],[.036,.036,.036])}));
  G.gems=join(...[0,1,2,3,4].map(i=>{const u=(i+.25)*2*PI/5,r=R(.075)+.022;return ball([cos(u)*r,.080,sin(u)*r],[i?.022:.030,i?.026:.036,i?.022:.026])}))}
 /* звезда: пухлая, с мягкими лучами */
 {const f=(s,k)=>(u,v)=>{const a=cos(5*(u-PI/2)),r=(.62+.38*pow(.5+.5*a,1.35))*v,w=sqrt(max(0,1-pow(v,2.6)));return[cos(u)*r,sin(u)*r,s*.30*w*(.80+.20*a*v)]};const a=grid(80,16,f(1)),b=grid(80,16,f(-1)),j=a.p.concat(b.p),o=a.p.length/3,ix=a.ix.slice();for(let i=0;i<b.ix.length;i+=3)ix.push(b.ix[i]+o,b.ix[i+2]+o,b.ix[i+1]+o);const n=nrm(j,ix);/* шов по ребру сглажен */for(let i=0;i<80;i++){const x=(16*80+i)*3,y=x+o*3,q=nz([j[x],j[x+1],0]);for(let k=0;k<3;k++)n.n[x+k]=n.n[y+k]=q[k]}G.star=n}
 G.quad={p:[-1,-1,0,3,-1,0,-1,3,0],n:[0,0,1,0,0,1,0,0,1],ix:[0,1,2]};
 /* горка пепла */
 G.mound=grid(64,26,(u,v)=>{const r=v*.80,z=.030*sin(u*3+1)+.02*sin(u*7+v*9)+.012*sin(u*13-v*20);return[cos(u)*r*(1+z),max(0,.34*pow(1-v*v,1.7)+(1-v)*v*(z*2.4))+.004,sin(u)*r*.80*(1+z)]});
 return G}

/* ---------- шейдеры ---------- */
const NZ=`uniform highp sampler3D nt;float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(nt,(i+f+.5)/32.,0.).r;}
float fb(vec3 p){return vn(p)*.55+vn(p*2.03+7.)*.29+vn(p*4.1+3.)*.16;}
float fieldA(vec3 p){return (1.95-p.y)/1.95*.74+fb(p*4.2)*.26;}float fieldB(vec3 p){return p.y/1.95*.74+fb(p*4.2+9.)*.26;}`;
const DF=`uniform vec4 pose;uniform vec4 sq;/* pose: поворот головы, наклон вбок, наклон вперёд, поворот тела; sq: высота прыжка, сжатие, покачивание, - */
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void bend(inout vec3 p,inout vec3 n){float k=smoothstep(.72,1.34,p.y);mat2 h=r2(pose.x*k);p.xz=h*p.xz;n.xz=h*n.xz;
 float y=max(0.,p.y-.08);float ax=pose.y*y*.55,az=pose.z*y*.55;p.x+=ax*y;p.z+=az*y;n.y-=(n.x*pose.y+n.z*pose.z)*y*1.1;
 float b=exp(-pow((p.y-.5)/.45,2.));float w=1.+sq.y*.55+sq.z*b;p.y*=1.-sq.y;p.xz*=w;n.y*=w;n.xz*=1.-sq.y;
 mat2 g=r2(pose.w);p.xz=g*p.xz;n.xz=g*n.xz;p.y+=sq.x;n=normalize(n);}`;
const VS=`layout(location=0) in vec3 a;layout(location=1) in vec3 b;uniform mat4 M,V;uniform float df;${DF}
out vec3 P,N,R,Q,L;void main(){vec3 p=(M*vec4(a,1.)).xyz,n=normalize(mat3(M)*b);L=a;R=p;Q=n;if(df>.5)bend(p,n);P=p;N=n;gl_Position=V*vec4(p,1.);}`;
const DS=`in vec3 P,N,R,Q,L;out vec4 o;uniform vec2 dis;${NZ}void main(){if(dis.x>0.&&fieldA(R)<dis.x)discard;if(dis.y>0.&&fieldB(R)>dis.y)discard;o=vec4(gl_FragCoord.z);}`;
const FSM=`in vec3 P,N,R,Q,L;out vec4 o;uniform vec3 col,eye;uniform vec4 look;uniform float mat,burn,coal,fire,t,ao1,fade;uniform vec2 dis;uniform vec4 oc[11];uniform mat4 SV;uniform highp sampler2DShadow sh;${NZ}
float sph(vec3 p,vec3 n,vec4 s){vec3 d=s.xyz-p;float l=length(d),h=l/s.w;return h<1.02?0.:max(0.,dot(n,d/l))/(h*h);}
float shd(vec3 p,vec3 n){vec4 q=SV*vec4(p+n*.022,1.);q.xyz=q.xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float s=0.,a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)*6.283;for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*.0125,k=a+float(i)*2.39996;s+=texture(sh,vec3(q.xy+vec2(cos(k),sin(k))*r,q.z-.0022));}return s/14.;}
/* студия: большой мягкий свет сверху слева, полоса справа, тёплый пол арены */
vec3 env(vec3 r,float g){float a=smoothstep(.62-g*.5,.86+g*.1,dot(r,normalize(vec3(-.55,.72,.45)))),b=smoothstep(.72-g*.55,.93,dot(r,normalize(vec3(.88,.30,.36)))),c=smoothstep(.2,1.,-r.z)*smoothstep(-.3,.4,r.y);
 return vec3(1.,.96,.9)*2.3*a+vec3(1.,.78,.55)*.95*b+vec3(1.,.5,.2)*.7*c+mix(vec3(.16,.075,.03),vec3(.10,.10,.12),smoothstep(-.4,.6,r.y));}
float crk(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),h=fract(sin(vec3(dot(i+g,vec3(127.1,311.7,74.7)),dot(i+g,vec3(269.5,183.3,246.1)),dot(i+g,vec3(113.5,271.9,124.6))))*43758.5);float d=length(g+h*.85-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
void main(){vec3 n=normalize(N),v=normalize(eye-P);float edge=0.;
 if(dis.x>0.){float d=fieldA(R)-dis.x;if(d<0.)discard;edge=smoothstep(.055,.0,d);}
 if(dis.y>0.){float d=dis.y-fieldB(R);if(d<0.)discard;edge=smoothstep(.085,.0,d);}
 vec3 c=col;float ro=.42,me=0.,cr=0.,sp=1.;vec3 em=vec3(0.);
 if(mat<.5||mat>5.5){/* винил, подпалины, уголь */
  if(mat<.5&&abs(col.r-.93)<.02)c=mix(c*vec3(.90,.70,.55),c*vec3(1.03,1.12,1.2),smoothstep(.1,1.3,R.y));
  float f=fb(R*3.1+2.),f2=vn(R*17.);
  float bias=smoothstep(.45,.80,abs(R.x))*.30+smoothstep(1.62,1.95,R.y)*.55+smoothstep(.55,.12,R.y)*.22;
  float bm=smoothstep(1.02,.72,(1.-burn)*1.15+.62-f*.62-bias*.8+(f2-.5)*.10);bm*=step(.001,burn);
  c=mix(c,c*vec3(.50,.26,.14),smoothstep(0.,.45,bm));c=mix(c,vec3(.030,.022,.019),smoothstep(.35,1.,bm)*.94);ro=mix(ro,.85,bm);sp=mix(1.,.35,bm);
  em+=vec3(1.,.22,.03)*smoothstep(.30,.42,bm)*smoothstep(.62,.46,bm)*burn*(.35+.65*vn(R*9.+t*.7))*.55*(1.-coal);
  if(coal>.001){float th=smoothstep(coal*1.25-.25,coal*1.25,1.-f*.9-.05),k=1.-th;vec3 q=R*6.4+vec3(vn(R*6.),vn(R*6.+5.),vn(R*6.+11.))*1.1;float e=crk(q),e2=.0;vec3 cc=mix(vec3(.030,.028,.029),vec3(.105,.098,.098),f*f*1.5+.18*f2);float w=smoothstep(.13,.0,e);cc*=1.-.75*w;
   vec3 dx=dFdx(P),dy=dFdy(P);float H=smoothstep(.0,.16,e)*.022+f2*.006;vec3 r1=cross(dy,n),r2_=cross(n,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2_);vec3 nb=normalize(abs(dt)*n-gr);n=normalize(mix(n,nb,k*.85));
   float hot=smoothstep(.40,.75,fb(R*2.3+vec3(0.,-t*.12,4.)))*(.65+.35*sin(t*2.2+f*14.));em+=mix(vec3(1.,.16,.02),vec3(1.,.58,.16),smoothstep(.055,.0,e))*w*hot*k*2.6;
   c=mix(c,cc,k);ro=mix(ro,.80,k);sp=mix(sp,.55,k);}
 }else if(mat<1.5){/* глаз: белок и зрачок */
  vec3 l=normalize(L),d=normalize(vec3(look.xy,1.));float a=acos(clamp(dot(l,d),-1.,1.));float aa=fwidth(a);c=mix(vec3(.012,.010,.010),vec3(.90,.89,.86),smoothstep(look.z-aa,look.z+aa,a));ro=.12;sp=1.6;
  if(a>look.z)c*=.80+.20*smoothstep(-.6,.6,l.y);
 }else if(mat<2.5){me=1.;ro=.24;c*=.92+.16*vn(R*40.);}/* золото */
 else if(mat<3.5){ro=.30;}/* чёрный и белый пластик */
 else if(mat<4.5){ro=.06;sp=2.2;em+=c*.35;}/* камень */
 else{/* пепел */float f=fb(R*7.),f2=vn(R*38.);c=mix(vec3(.050,.047,.050),vec3(.27,.25,.25),f*f*.9+f2*f2*.38);ro=.95;sp=.12;vec3 dx=dFdx(P),dy=dFdy(P);float H=f*.05+f2*.016;vec3 r1=cross(dy,n),r2_=cross(n,dx);float dt=dot(dx,r1);n=normalize(abs(dt)*n-sign(dt)*(dFdx(H)*r1+dFdy(H)*r2_));em+=vec3(1.,.25,.04)*pow(vn(R*13.+vec3(0.,t*.25,0.)),7.)*4.5*look.w;}
 float ao=1.;if(ao1>0.){float s=0.;for(int i=0;i<11;i++)s+=sph(R,Q,oc[i]);ao=1.-min(.72,s*.95*ao1);}
 ao*=mix(.42,1.,smoothstep(-.1,.42,R.y+max(0.,Q.y)*.3));
 vec3 kl=normalize(vec3(-.52,.78,.62));float nl=dot(n,kl),s=shd(P,normalize(N)),nv=max(.001,dot(n,v));
 vec3 F0=mix(vec3(.045),c,me);float fr=pow(1.-nv,5.);
 vec3 dif=vec3(1.,.95,.88)*2.25*max(0.,(nl+.22)/1.22)*mix(.24,1.,s);
 /* свет просвечивает винил на границе тени */
 dif+=c*vec3(1.5,.55,.28)*smoothstep(-.35,.15,nl)*smoothstep(.55,.05,nl)*.42*(1.-coal)*(1.-me);
 dif+=vec3(1.,.80,.60)*.62*max(0.,dot(n,normalize(vec3(.85,.25,.55)))*.6+.4)*ao;
 dif+=mix(vec3(.34,.17,.07),vec3(.36,.35,.38),n.y*.5+.5)*1.05*ao;
 float fl=fire*(.80+.12*sin(t*11.)+.08*sin(t*17.3+2.));vec3 fc=vec3(1.,.36,.07)*fl;
 dif+=fc*(2.3*exp(-max(0.,P.y)*1.5)*(.55-.45*n.y)+1.1*pow(1.-nv,2.))*mix(.6,1.,ao);
 vec3 h=normalize(kl+v);float a2=ro*ro;a2*=a2;float nh=max(0.,dot(n,h)),dd=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*dd*dd);float spc=min(D*.25,9.)*max(0.,nl)*mix(.25,1.,s);
 vec3 r=reflect(-v,n);vec3 ev=env(r,ro)*mix(.35,1.,ao)+fc*max(0.,-r.y+.35)*1.6;
 if(me>.5){vec3 g=normalize(r);float a=smoothstep(-.35,.75,g.y+g.z*.35),b=smoothstep(.55,.62,sin(g.x*3.2+g.y*2.2+.6)*.5+.5);ev=mix(vec3(.30,.20,.11),vec3(1.55,1.42,1.2),a)*mix(.72,1.45,b)*mix(.35,1.,ao)+ev*.35;}
 vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*fr;
 vec3 q=c*dif*(1.-me)*.50+(F*ev*mix(.62,1.,me)+F0*spc*2.6)*sp;
 /* контровой свет арены */q+=vec3(1.,.50,.18)*pow(1.-nv,3.2)*smoothstep(-.2,.7,-n.z*.4+n.y*.5+.35)*.55*(1.-me);
 q+=em;q+=(dis.y>0.?vec3(1.,.42,.07)*2.6:vec3(1.,.26,.03)*3.2)*edge*edge;
 q=q*(2.51*q+.03)/(q*(2.43*q+.59)+.14);q=pow(clamp(q,0.,1.),vec3(1./2.2));o=vec4(q*fade,fade);}`;
/* объёмный огонь: луч идёт сквозь столб пламени вокруг фигурки, курица его заслоняет */
const FF=`in vec3 P,N,R,Q,L;out vec4 o;uniform vec3 eye;uniform mat4 IV;uniform sampler2D dp;uniform float t,fire,fg;${NZ}
void main(){vec2 u=P.xy*.5+.5;vec4 a=IV*vec4(P.xy,-1.,1.),b=IV*vec4(P.xy,1.,1.);vec3 ro=a.xyz/a.w,rd=normalize(b.xyz/b.w-ro);float zd=texture(dp,u).r;vec4 w=IV*vec4(P.xy,zd*2.-1.,1.);float tm=zd<.9999?length(w.xyz/w.w-ro):99.;
 /* пол и границы столба */if(rd.y<0.)tm=min(tm,(-.0-ro.y)/rd.y+.0);
 float Rm=1.34;vec2 oc=ro.xz;float A=dot(rd.xz,rd.xz),B=dot(oc,rd.xz),C=dot(oc,oc)-Rm*Rm,D=B*B-A*C;vec3 col=vec3(0.);float al=0.;
 float H=mix(.62,1.75,pow(fire,.8));
 if(D>0.){D=sqrt(D);float t0=max(0.,(-B-D)/A),t1=min(tm,(-B+D)/A);float st=(2.*Rm)/40.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float s=t0+st*fract(j+t*7.3);
  for(int i=0;i<42;i++){if(s>t1||al>.985)break;vec3 p=ro+rd*s;s+=st;if(p.y>2.3||p.y<-.02)continue;
   float r=length(p.xz),fz=p.z/max(r,.05);vec2 ad=p.xz/max(r,.05);
   /* каждый язык своей высоты, спереди ниже, чтобы фигурка читалась */
   float tg=vn(vec3(ad*2.6,t*.8+3.)),tg2=vn(vec3(ad*5.2+7.,t*1.5));float hh=H*(.38+1.05*tg+.42*tg2)*(1.-.40*smoothstep(-.1,.9,fz));float y=p.y/hh;
   vec3 q=p*vec3(3.1,1.25,3.1);q.y-=t*2.5;vec3 wv=vec3(vn(q*.8+3.),vn(q*.8+13.),vn(q*.8+23.))-.5;q+=wv*vec3(2.0,.8,2.0)*(.3+y);
   float n=fb(q);vec2 lk=(vec2(vn(vec3(p.y*1.7-t*2.1,ad*2.)),vn(vec3(p.y*1.7-t*2.1+9.,ad*2.)))-.5)*.34*min(1.2,y);float r3=length(p.xz+lk);
   float rr=.74-.10*y,wd=(.215+.05*fire)*max(.16,1.-.72*y);float ring=1.-abs(r3-rr)/wd;
   float dn=ring*.80+(n-.50)*2.1-y*.70-.16*y*y+.02;dn*=smoothstep(.0,.13,p.y);if(dn<=0.)continue;
   float T=clamp(dn*1.05-y*.12,0.,1.);vec3 c=mix(vec3(.55,.035,.004),vec3(1.,.20,.012),smoothstep(.02,.22,T));c=mix(c,vec3(1.,.50,.06),smoothstep(.20,.48,T));c=mix(c,vec3(1.,.86,.40),smoothstep(.48,.88,T));
   float k=1.-exp(-smoothstep(0.,.55,dn)*st*8.5);col+=(1.-al)*k*c*1.25;al+=(1.-al)*k;}}
 {vec2 e=smoothstep(vec2(1.),vec2(.80,.72),vec2(abs(P.x),P.y));al*=e.x*e.y;col*=e.x*e.y;}
 /* отсвет на полу */if(rd.y<0.){float s=-ro.y/rd.y;if(s<tm+.02){vec3 p=ro+rd*s;float r=length(p.xz*vec2(1.,1.15));col+=(1.-al)*vec3(1.,.34,.06)*fire*fg*.50*exp(-r*r*.95)*(.9+.1*sin(t*11.));}}
 o=vec4(col,al*.92);}`;
const CP=`in vec3 P,N,R,Q,L;out vec4 o;uniform sampler2D dp;uniform float fade;void main(){vec2 u=P.xy*.5+.5,e=.8/vec2(textureSize(dp,0));vec4 c=(texture(dp,u+e)+texture(dp,u-e)+texture(dp,u+vec2(e.x,-e.y))+texture(dp,u+vec2(-e.x,e.y)))*.25;c.rgb=pow(clamp(c.rgb,0.,1.),vec3(.80));c.a=max(c.a,max(c.r,max(c.g,c.b)));o=c*fade;}`;
/* хлопья: отрываются от поверхности, кружатся, ложатся в горку; потом искрами возвращаются на место */
const VP=`layout(location=0) in vec3 a;layout(location=2) in vec4 r;layout(location=1) in vec3 b;uniform mat4 V;uniform float t,asp;uniform vec4 fl;/* A: ход рассыпания, B: ход сборки, длительности */${NZ}${DF}
out vec4 C;out vec2 U;out vec3 P,N,R,Q,L;
float hill(vec2 p){float v=clamp(length(p*vec2(1.,1.25))/.80,0.,1.);return .34*pow(1.-v*v,1.7);}
void main(){int id=gl_VertexID%3;U=vec2(id==1?3.:-1.,id==2?3.:-1.);float A=fieldA(a);float ag=(fl.x-A)*fl.z;vec3 p=a;float sz=.0052+.0105*r.x*r.x*r.x;vec3 c=vec3(0.);float al=1.;
 float rad=pow(r.y,.62)*.66,an=r.z*6.2832;vec2 g=vec2(cos(an),sin(an)*.8)*rad;vec3 home=vec3(g.x,hill(g)+.006,g.y);bool drift=r.w>.70;
 if(fl.y<=0.){if(ag<=0.){gl_Position=vec4(9.);C=vec4(0.);return;}
  float fall=.50+.45*r.x+a.y*.24;float u=clamp(ag/fall,0.,1.);vec3 w=vec3(vn(a*2.+vec3(0.,ag*.9,r.x*9.)),vn(a*2.+vec3(5.,ag*.9,r.y*9.)),vn(a*2.+vec3(9.,ag*.7,r.z*9.)))-.5;
  if(drift){p=a+b*.10*(1.-exp(-ag*4.))+vec3(.50,.62,.0)*ag*ag*.42*(.6+r.x)+w*ag*1.1;al=smoothstep(1.9,.5,ag);sz*=.8;}
  else{float e=u*u;p=mix(a+b*.16*sin(u*3.14),home,vec3(smoothstep(0.,1.,u),e,smoothstep(0.,1.,u)));p+=w*.55*sin(u*3.1416);}
  float hot=exp(-ag*2.6);c=mix(mix(vec3(.030,.028,.030),vec3(.21,.195,.195),r.y*r.y*r.x),vec3(1.,.24,.02)*1.2,hot);if(u>=1.&&!drift){c*=.9;}
 }else{float B=fieldB(a);float ar=B/.98;float u=clamp((fl.y*1.0-ar+.52)/.52,0.,1.);float e=u*u*(3.-2.*u);if(fl.y-ar>.05){gl_Position=vec4(9.);C=vec4(0.);return;}
  if(drift&&u<=0.){gl_Position=vec4(9.);C=vec4(0.);return;}
  p=mix(home,a,vec3(e,1.-pow(1.-u,2.2),e));float q=(1.-e)*(1.6+r.x*2.2)*step(.0001,u);float cs=cos(q),sn=sin(q);p.xz=mat2(cs,-sn,sn,cs)*p.xz*(1.+.55*sin(u*3.14));
  float ho=smoothstep(0.,.18,u);c=mix(mix(vec3(.030,.028,.030),vec3(.21,.195,.195),r.y*r.y*r.x),mix(vec3(1.,.24,.02),vec3(1.,.50,.08),u*r.y*1.4)*(.75+.5*r.x),ho);sz*=1.-.25*u;}
 float ro=r.z*30.+t*(3.+5.*r.x)*(fl.y>0.||drift||ag<1.2?1.:0.),fl2=.45+.55*abs(sin(ro*.7+r.y*9.));vec3 nn=b;if(false)bend(p,nn);gl_Position=V*vec4(p,1.);mat2 m=r2(ro);vec2 k=m*(U*vec2(1.,fl2))*sz*2.35;gl_Position.xy+=k*vec2(1.,1.)*fl.w;C=vec4(min(c,1.),al);P=p;N=R=Q=L=p;}`;
const FP=`in vec4 C;in vec2 U;in vec3 P,N,R,Q,L;out vec4 o;void main(){float d=length(U);if(d>1.)discard;float a=C.a*smoothstep(1.,.72,d);vec3 c=pow(C.rgb,vec3(1./2.2));o=vec4(c*a,a);}`;
/* угольки над огнём */
const VE=`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 r;uniform mat4 V;uniform float t,fire;uniform vec4 fl;${NZ}
out vec4 C;out vec2 U;out vec3 P,N,R,Q,L;void main(){int id=gl_VertexID%3,k=gl_VertexID/3;U=vec2(id==1?3.:-1.,id==2?3.:-1.);float l=1.6+r.x*1.4,z=fract(t/l+r.y);float an=r.z*6.283+z*1.6;float q=.80-.30*z+(vn(vec3(r.x*40.,t*.6+z*2.,1.))-.5)*.5;vec3 p=vec3(cos(an)*q,.1+z*(.9+1.15*fire),sin(an)*q*.9);float s=(.007+.008*r.w)*(1.-z*.6);gl_Position=V*vec4(p,1.);gl_Position.xy+=U*s*2.35*fl.w;C=vec4(mix(vec3(1.,.75,.3),vec3(1.,.25,.04),z),smoothstep(0.,.1,z)*smoothstep(1.,.55,z)*step(float(k),fire*26.)*smoothstep(.05,.3,fire));P=N=R=Q=L=p;}`;

/* ---------- матрицы ---------- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const lookAt=(e,c,u)=>{const z=nz([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),x=nz(crs(u,z)),y=crs(z,x),d=(a)=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1])};
const inv=m=>{const a=Array.from(m),n=[],I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let i=0;i<4;i++){let p=i;for(let r=i+1;r<4;r++)if(abs(a[i*4+r])>abs(a[i*4+p]))p=r;for(let c=0;c<4;c++){[a[c*4+i],a[c*4+p]]=[a[c*4+p],a[c*4+i]];[I[c*4+i],I[c*4+p]]=[I[c*4+p],I[c*4+i]]}const d=a[i*4+i];for(let c=0;c<4;c++){a[c*4+i]/=d;I[c*4+i]/=d}for(let r=0;r<4;r++)if(r!==i){const f=a[i*4+r];for(let c=0;c<4;c++){a[c*4+r]-=f*a[c*4+i];I[c*4+r]-=f*I[c*4+i]}}}return new Float32Array(I)};
/* сдвиг, повороты и размер детали */
const TM=(x,y,z,s=1,rx=0,ry=0,rz=0)=>{const cx=cos(rx),sx=sin(rx),cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz);const S=typeof s==='number'?[s,s,s]:s;return new Float32Array([cy*cz*S[0],(sx*sy*cz+cx*sz)*S[0],(-cx*sy*cz+sx*sz)*S[0],0,-cy*sz*S[1],(-sx*sy*sz+cx*cz)*S[1],(cx*sy*sz+sx*cz)*S[1],0,sy*S[2],-sx*cy*S[2],cx*cy*S[2],0,x,y,z,1])};
const ID=TM(0,0,0);
/* камера: квадрат, ступни на .875 высоты */
const EYE=[0,1.28,8.2],CAM=(()=>{const f=1/Math.tan(.1655),n=5,F=12,p=new Float32Array([f,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0]);return mul(p,lookAt(EYE,[0,.975,0],[0,1,0]))})(),ICAM=inv(CAM);
const SUN=(()=>{const s=1/1.5;return mul(new Float32Array([s,0,0,0,0,s,0,0,0,0,-.25,0,0,0,-1,1]),lookAt([-2.08,4.02,2.48],[0,.9,0],[0,1,0]))})();
const OR=[.93,.235,.010],RED=[.58,.022,.018],YL=[.95,.40,.018],BR=[.105,.050,.030];

function Stage(cv){const FR=matchMedia('(pointer:coarse)').matches?300:440,o={ok:false,bad:false};let g,G,pr={},vao={},tx={},ni=0;const MD=Stage.md||(Stage.md=model());
 const prog=(a,b)=>{const p=g.createProgram(),s=(k,x)=>{const q=g.createShader(k);g.shaderSource(q,'#version 300 es\nprecision highp float;precision highp sampler2D;precision highp sampler3D;\n'+x);g.compileShader(q);g.attachShader(p,q);return q},x=s(g.VERTEX_SHADER,a),y=s(g.FRAGMENT_SHADER,b);g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error((g.getShaderInfoLog(x)||'')+(g.getShaderInfoLog(y)||'')+g.getProgramInfoLog(p));const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const m=g.getActiveUniform(p,i).name;u[m.replace('[0]','')]=g.getUniformLocation(p,m)}return{p,u}};
 const mesh=(m,dyn)=>{const v=g.createVertexArray();g.bindVertexArray(v);const b=[];[m.p,m.n].forEach((d,i)=>{b[i]=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b[i]);g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),dyn?g.DYNAMIC_DRAW:g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,0,0)});const e=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.ix),g.STATIC_DRAW);g.bindVertexArray(null);return{v,n:m.ix.length,b}};
 const rt=(w,h,depth)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(depth)g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,w,h);else g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,w,h);const f=depth===2?g.LINEAR:depth?g.NEAREST:g.LINEAR;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);if(depth===2){g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL)}const f2=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f2);g.framebufferTexture2D(g.FRAMEBUFFER,depth?g.DEPTH_ATTACHMENT:g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);if(depth){g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)}g.bindFramebuffer(g.FRAMEBUFFER,null);return{t,f:f2,w,h}};
 const wing=()=>({p:new Float32Array(WN*(WV+1)*3+3*8*7*3),n:null,ix:null});
 function up(){g=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance',preserveDrawingBuffer:!!Hen.keep});if(!g)throw 0;
  pr.main=prog(VS,FSM);pr.dep=prog(VS,DS);const QV='layout(location=0) in vec3 a;out vec3 P,N,R,Q,L;void main(){P=N=R=Q=L=a;gl_Position=vec4(a.xy,0.,1.);}';pr.fire=prog(QV,FF);pr.cp=prog(QV,CP);pr.fl=prog(VP,FP);pr.em=prog(VE,FP);
  for(const k in MD)vao[k]=mesh(MD[k]);
  /* шум: кубик 32×32×32 */sd=11;const d=new Uint8Array(32768);for(let i=0;i<32768;i++)d[i]=rnd()*256;tx.n=g.createTexture();g.bindTexture(g.TEXTURE_3D,tx.n);g.texImage3D(g.TEXTURE_3D,0,g.R8,32,32,32,0,g.RED,g.UNSIGNED_BYTE,d);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_3D,k,g.LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])g.texParameteri(g.TEXTURE_3D,k,g.REPEAT);
  tx.sh=rt(1024,1024,2);tx.dp=rt(FR,FR,1);tx.fi=rt(FR,FR,0);
  /* крылья двигаются, их точки обновляются каждый кадр */for(const s of['wl','wr'])vao[s]=mesh({p:new Float32Array(WN*(WV+1)*3),n:new Float32Array(WN*(WV+1)*3),ix:gix(WN,WV)},1);
  for(const s of['fl','fr'])for(let i=0;i<3;i++)vao[s+i]=mesh({p:new Float32Array(10*9*3),n:new Float32Array(10*9*3),ix:gix(10,8)},1);
  /* хлопья: точки на поверхности */{sd=5;const L=[MD.body,MD.body,MD.crest,MD.feet,nrm(tubeP(WS.dn,wR,.62,out0,WN,WV),gix(WN,WV)),nrm(tubeP(WS.dn.map(q=>[-q[0],q[1],q[2]]),wR,.62,out0,WN,WV),gix(WN,WV))],W=[.42,.72,.80,.86,.93,1],N=11000,p=[],n=[],r=[];const AR=L.map(m=>{let s=0;return Array.from({length:m.ix.length/3},(_,i)=>{const[a,b,c]=[0,1,2].map(k=>m.ix[i*3+k]*3),q=crs([0,1,2].map(k=>m.p[b+k]-m.p[a+k]),[0,1,2].map(k=>m.p[c+k]-m.p[a+k]));return s+=hypot(...q)})});
   for(let i=0;i<N;i++){const z=rnd(),k=W.findIndex(w=>z<=w),m=L[k],A=AR[k],x=rnd()*A[A.length-1];let lo=0,hi=A.length-1;while(lo<hi){const q=lo+hi>>1;A[q]<x?lo=q+1:hi=q}let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const[a,b,c]=[0,1,2].map(j=>m.ix[lo*3+j]*3),f=(s,j)=>s[a+j]*(1-u-v)+s[b+j]*u+s[c+j]*v,q=[rnd(),rnd(),rnd(),rnd()];for(let w=0;w<3;w++){p.push(f(m.p,0),f(m.p,1),f(m.p,2));n.push(f(m.n,0),f(m.n,1),f(m.n,2));r.push(...q)}}
   const v=g.createVertexArray();g.bindVertexArray(v);[[p,3],[n,3],[r,4]].forEach(([q,s],i)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(q),g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,s,g.FLOAT,false,0,0)});g.bindVertexArray(null);vao.dust={v,n:N*3}}
  o.ok=true}
 const wR=e=>.055+.105*pow(sin(PI*min(1,e*.86+.10)),.8);
 try{up()}catch(e){o.bad=true;if(e&&e.message)console.warn('Hen: '+e.message)}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();o.ok=false});cv.addEventListener('webglcontextrestored',()=>{vao={};tx={};try{up()}catch(e){o.bad=true}});
 const put=(k,p,ix)=>{const n=nrm(p,ix).n,v=vao[k];g.bindBuffer(g.ARRAY_BUFFER,v.b[0]);g.bufferSubData(g.ARRAY_BUFFER,0,new Float32Array(p));g.bindBuffer(g.ARRAY_BUFFER,v.b[1]);g.bufferSubData(g.ARRAY_BUFFER,0,n)};
 const IX=gix(WN,WV),IF=gix(10,8);
 /* s: всё состояние кадра */
 o.draw=s=>{if(!o.ok||g.isContextLost())return;const W=cv.width,t=s.t,TT=s.t%512;
  /* крылья: смешиваем позы, сложенные ложатся одно на другое */
  const mid=[];for(const[k,f,sg,hi]of[['wl','fl',-1,0],['wr','fr',1,1]]){const flp=k==='wl'?s.fl:s.fr,P=WS.dn.map((d,i)=>{let q=mix3(d,WS.up[i],flp);const c=WS.cr[i].slice();if(i>1){c[1]+=hi?.045:-.055;c[2]+=hi?.045:-.01}/* по пути к груди крыло обходит живот спереди */const via=mix3(d,c,s.co);via[2]+=sin(s.co*PI)*.10*(i/3);q=mix3(q,via,s.co>0?1:0);q[0]*=sg;return q});
   put(k,tubeP(P,wR,.62,out0,WN,WV),IX);const a=curve(P,.86),b=curve(P,1),d=nz([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),O=nz(out0(b)),S=crs(d,O);
   for(let i=0;i<3;i++){const w=(i-1)*.066,l=[.03,.06,.025][i];const q=j=>[0,1,2].map(m=>a[m]+S[m]*w*(.7+.4*j)+d[m]*(j*(.15+l)-.05));put(f+i,tubeP([q(0),q(.5),q(1)],()=>.064,.82,()=>O,10,8,[],2.3),IF)}
   mid.push([...curve(P,.35),.13],[...curve(P,.75),.12])}
  const E=.215,EY=1.352,EZ=.232,er=.134,ex=1+s.al*.06;
  const D=[],add=(k,M,m,c,x={})=>D.push({k,M,m,c,...x});const live=!(s.fA>=1&&s.fB<=0);
  if(live){const sh=s.sw;add('body',ID,0,OR,{ao:1});add('crest',TM(-sh*.25,0,0,1,0,0,sh*.16),0,RED,{ao:.6});add('tail',ID,0,BR,{ao:.8});add('feet',ID,0,YL,{fx:1});
   for(const k of['wl','wr','fl0','fl1','fl2','fr0','fr1','fr2'])add(k,ID,0,OR,{ao:.55,w:1});
   const hy=1.205,hz=.375;add('mouth',TM(0,hy-.012,hz-.03),3,[.05,.008,.006]);add('jaw',TM(0,hy-.028,hz-.015,1,.10+s.jaw*.55),0,[.85,.38,.03],{ao:.4});add('beak',TM(0,hy+.012,hz,1,-.04-s.jaw*.12),0,YL,{ao:.4});add('wat',TM(0,hy-.065-s.jaw*.03,hz+.045,1,-.10,0,sh*.5),0,RED,{ao:.5});
   for(const q of[-1,1]){add('eye',TM(q*E,EY,EZ,[er*ex,er*ex*1.03,er*ex*.92],0,q*.20),1,[1,1,1],{q});if(s.lid>.01)add('eye',TM(q*E,EY,EZ,[er*1.055,er*1.085,er*1.0],-.95+s.lid*2.0,q*.20),6,OR,{lid:1})}
   if(s.gl>.002){const e=1-pow(1-s.gl,2),y=(1-e)*1.0,M=TM(0,y+.012,.405+(1-e)*.12,1,(1-e)*.6,0,(1-e)*.35);add('gls',M,3,[.012,.012,.014],{fd:min(1,s.gl*5)});add('glw',M,3,[.86,.86,.88],{fd:min(1,s.gl*5)})}
   if(s.cr>.002){const M=TM(.015+s.sw*-.2,1.478+s.cy,.0,[1.33,1.22,1.33],.09+s.cy*.5,s.cy*1.6,-.07+s.cy*.4);add('crown',M,2,[1.,.61,.16],{fd:min(1,s.cr)});add('gems',M,4,[.72,.02,.03],{fd:min(1,s.cr)})}}
  for(const q of s.stars)add('star',TM(q.x,q.y,q.z,q.s,0,q.ry,q.rz),0,[.96,.36,.014],{st:1});
  if(s.mo>.001)add('mound',TM(0,0,0,[.45+.55*s.mo,s.mo,.45+.55*s.mo]),5,[1,1,1],{st:1});
  const U=(p,x)=>{const u=p.u;for(const k in x){const v=x[k];if(!u[k])continue;if(typeof v==='number')g.uniform1f(u[k],v);else if(v.length===16)g.uniformMatrix4fv(u[k],false,v);else if(k==='oc')g.uniform4fv(u[k],v);else g['uniform'+v.length+'fv'](u[k],v)}};
  const tex=(i,T,t)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(T,t)};
  tex(0,g.TEXTURE_3D,tx.n);const pose=[s.yaw,s.lx,s.lz,s.turn],sq=[s.up,s.sq,s.jg,0],dis=[s.fB>0?0:s.fA,s.fB>0?s.fB:0];
  g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.disable(g.CULL_FACE);
  const deps=(rt,V)=>{g.bindFramebuffer(g.FRAMEBUFFER,rt.f);g.viewport(0,0,rt.w,rt.h);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(pr.dep.p);g.uniform1i(pr.dep.u.nt,0);U(pr.dep,{V,pose,sq});for(const d of D){if(d.lid||d.fd<.5)continue;U(pr.dep,{M:d.M,df:d.st?0:1,dis:d.st?[0,0]:dis});g.bindVertexArray(vao[d.k].v);g.drawElements(g.TRIANGLES,vao[d.k].n,g.UNSIGNED_SHORT,0)}};
  deps(tx.sh,SUN);const fire=s.fire>.01;if(fire){deps(tx.dp,CAM);g.bindFramebuffer(g.FRAMEBUFFER,tx.fi.f);g.viewport(0,0,FR,FR);g.disable(g.DEPTH_TEST);g.useProgram(pr.fire.p);tex(2,g.TEXTURE_2D,tx.dp.t);g.uniform1i(pr.fire.u.nt,0);g.uniform1i(pr.fire.u.dp,2);U(pr.fire,{IV:ICAM,eye:EYE,t:TT,fire:s.fire,fg:s.fg});g.bindVertexArray(vao.quad.v);g.drawElements(g.TRIANGLES,3,g.UNSIGNED_SHORT,0);g.enable(g.DEPTH_TEST)}
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,W);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const p=pr.main;g.useProgram(p.p);tex(1,g.TEXTURE_2D,tx.sh.t);g.uniform1i(p.u.nt,0);g.uniform1i(p.u.sh,1);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  const oc=new Float32Array([...[[-E,EY,EZ,er],[E,EY,EZ,er],[0,1.20,.44,.085],[-.29,.07,.38,.15],[.29,.07,.38,.15],[.05,1.62,.02,s.cr>.5?.2:.10],[0,1.36,s.gl>.9?.43:9,.16]],...mid].flat());
  U(p,{V:CAM,SV:SUN,eye:EYE,pose,sq,oc,t:TT,fire:s.fire*s.fk,burn:s.burn,coal:s.coal});
  for(const d of D){U(p,{M:d.M,df:d.st?0:1,dis:d.st?[0,0]:dis,col:d.c,mat:d.m===6?0:d.m,ao1:d.w?0:d.ao||0,fade:d.fd??1,look:d.m===1?[s.ex-.10*d.q,s.ey,s.pu,0]:[0,0,0,s.moh]});if(d.lid){/* веко: половина чуть большей сферы */U(p,{ao1:0});g.enable(g.SCISSOR_TEST);g.disable(g.SCISSOR_TEST)}g.bindVertexArray(vao[d.lid?'lid':d.k].v);g.drawElements(g.TRIANGLES,vao[d.lid?'lid':d.k].n,g.UNSIGNED_SHORT,0)}
  if(s.fA>0&&(s.fB<1.06)){const q=pr.fl;g.useProgram(q.p);g.uniform1i(q.u.nt,0);U(q,{V:CAM,t:TT,fl:[s.fA,s.fB,s.fT,8.2/1.4]});g.bindVertexArray(vao.dust.v);g.depthMask(false);g.drawArrays(g.TRIANGLES,0,vao.dust.n);g.depthMask(true)}
  if(fire){g.disable(g.DEPTH_TEST);g.useProgram(pr.cp.p);tex(2,g.TEXTURE_2D,tx.fi.t);g.uniform1i(pr.cp.u.dp,2);U(pr.cp,{fade:1});g.bindVertexArray(vao.quad.v);g.drawElements(g.TRIANGLES,3,g.UNSIGNED_SHORT,0);g.enable(g.DEPTH_TEST);
   const q=pr.em;g.useProgram(q.p);g.uniform1i(q.u.nt,0);U(q,{V:CAM,t:TT,fire:s.fire*s.fk,fl:[0,0,0,8.2/1.4]});g.bindVertexArray(vao.dust.v);g.depthMask(false);g.drawArrays(g.TRIANGLES,0,78);g.depthMask(true)}
  g.bindVertexArray(null)};
 o.free=()=>g&&g.getExtension('WEBGL_lose_context')?.loseContext();
 MD.lid||(MD.lid=grid(32,14,(u,v)=>{const t=v*PI*.5;return[sin(t)*cos(u),cos(t),sin(t)*sin(u)]}),0);if(o.ok&&!vao.lid)vao.lid=mesh(MD.lid);
 return o}

/* ---------- характер: прыжки, взгляд, жесты, переходы между обликами ---------- */
const near=(a,b,s)=>a<b?min(b,a+s):max(b,a-s);
const spr=(k,c)=>{const o={x:0,v:0,go(T,d){o.v+=((T-o.x)*k-o.v*c)*d;o.x+=o.v*d;return o.x}};return o};
function Hen(cv){let K=null,flat=null,ctx2=null;try{K=Stage(cv);if(K.bad)K=null}catch(e){K=null}
 let ev=()=>0,v=0,t=2,J=-1,JA=.12,up=0,NF=0,film=-1,hold=0,crT=-1,dn=0,cool=0,ges=null,gT=2.2,still=0,L={x:0,y:0,w:0},lk={x:0,y:0},bl=0,bT=1.6;
 const c={n:0,st:0,gl:0,co:0,burn:0,coal:0,fire:0,cr:0,cy:0,sn:[0,0,0,0,0,0,0,0,0],orb:0},T={n:0,fire:0,gl:0,burn:0,coal:0,ml:0},yw=spr(70,13),ln=spr(60,10),fw=spr(60,11),sw=spr(150,7),jg=spr(260,9),sq=spr(420,16),fl=spr(120,13);
 const tg=k=>{T.ml=k>=1000;T.n=k<100?Math.round(k/10):0;T.fire=k<100||T.ml?0:k/900;T.gl=k>=100&&k<500?1:0;T.burn=k<500?0:k<600?.34:k<700?.62:.92;T.coal=k<800?0:k<900?.78:1;if(T.ml){T.fire=1;T.burn=.92;T.coal=1}};
 const hop=(a=.11)=>{if(film<0&&J<0){JA=a;J=0}};
 const o={rdy:()=>Promise.resolve(),on(f){ev=f},get film(){return film>=0},get up(){return up*55},hop(a=7){hop(a*.0155)},look(x,y,w){L.x=x;L.y=y;L.w=w},
  set(k,now){const was=v;v=k;tg(k);hold=0;cool=0;still=0;if(film>=0){film=-1;c.coal=c.burn=c.fire=0}crT=-1;dn=0;if(c.cr&&!now)c.cr=0;c.cy=0;
   if(now){dn=T.ml;Object.assign(c,{gl:T.gl,co:T.gl,burn:T.ml?0:T.burn,coal:T.ml?0:T.coal,fire:T.ml?0:T.fire,cr:T.ml?1:0});const n=T.ml?9:T.n;c.sn=c.sn.map((_,i)=>i<n?1:0);J=-1;up=0;if(T.ml)crT=9}else if(was)hop(k>was?.13:.09)},
  /* неподвижный кадр для картинок товаров: взгляд прямо, звёзды стоят симметрично */
  still(k,nf){still=k;NF=nf;t=3.1;const n=k>=100?9:max(1,k/10);c.orb=n<2?-.55:PI/n-PI/2;if(k>=1000)c.sn.fill(0)},
  size(px){const S=max(300,min(1100,Math.round(px)));if(cv.width!==S||cv.height!==S){cv.width=cv.height=S}},
  free(){K&&K.free()},wink(k=.0001){bl=k},
  tick(dt){const d=min(dt,.05);if(!K){pic();return}t+=d;
   /* ---- облик ---- */
   if(film>=0){film+=d;c.fire=near(c.fire,0,d*1.5);const E=5.6;if(film>=2.6){c.coal=c.burn=0}if(film>=E){film=-1;dn=1;crT=0;hop(.10)}}
   else if(dn){c.fire=near(c.fire,0,d);if(crT>=0){const a=crT;crT+=d;const F=.46;c.cr=1;if(crT<F){const u=crT/F;c.cy=.95*(1-u*u)}else{if(a<F){sq.v+=1.5;ev('crown')}const b=crT-F;c.cy=b<.24?.055*4*(b/.24)*(1-b/.24):b<.38?.014*4*((b-.24)/.14)*(1-(b-.24)/.14):0}if(crT>.9)for(let i=0;i<9;i++)if(crT>.9+i*.09||crT>8)c.sn[i]=near(c.sn[i],still?0:1,d*4)}}
   else{let bz=0;for(let i=8;i>=0;i--){const w=i<T.n?1:0,a=c.sn[i];if(w&&!a){if((i&&c.sn[i-1]<.55)||c.fire>.05)continue;ev('star',i+1)}c.sn[i]=near(a,w,d*(w?3.4:7));if(c.sn[i]>.02&&!w)bz=1}
    if(T.fire){if(!bz){const a=c.fire;c.fire=near(a,T.fire,d*(T.ml?.42:.55));if(Math.floor(c.fire*9+.01)>Math.floor(a*9+.01)||(!a&&c.fire))ev('fire',max(1,Math.floor(c.fire*9+.01)))}}else c.fire=near(c.fire,0,d*1.6);
    const hot=c.fire>=T.fire*.55;c.burn=near(c.burn,hot?T.burn:min(c.burn,T.burn),d*(T.burn>c.burn?.75:2.2));c.coal=near(c.coal,c.burn>.8&&hot?T.coal:min(c.coal,T.coal),d*(T.coal>c.coal?.8:2.2));
    /* очки сели: подпрыгивает и складывает крылья. Снимает в обратном порядке */
    if(T.gl){if(c.fire>.03)c.gl=near(c.gl,1,d*1.8);if(c.gl>=1){if(!c.co)hop(.09);c.co=near(c.co,1,d*2.6)}}else{c.co=near(c.co,0,d*3.4);if(c.co<.25)c.gl=near(c.gl,0,d*3)}
    if(T.ml&&c.coal>=1&&c.fire>=1){hold+=d;if(hold>.55){film=0;ev('ash')}}}
   /* ---- движение ---- */
   up=0;let sT=0,fT=0;const alive=film<0;
   if(J>=0&&!still){J+=d;const u=(J-.12)/.42;if(u<0){sT=.13*sin(cl(J/.12)*PI/2);fT=-.05}else if(u<1){up=JA*4*u*(1-u);sT=-.055*sin(PI*u);fT=.85*sin(PI*min(1,u*1.05))*(.62+.38*cos(u*21))*(1-c.co)}else{J=-1;sq.v+=3.1*JA/.12;jg.v+=1.5;sw.v+=(rnd()-.5)*3}}
   if(still){sq.x=sq.v=jg.x=jg.v=sw.x=sw.v=fl.x=fl.v=0}
   /* сама придумывает, чем заняться */
   if(alive&&!still){gT-=d;if(gT<0&&!ges&&J<0){const R=rnd(),A=c.coal>.5?['look','look','shiver']:c.co>.5?['nod','look','puff']:c.burn>.2?['look','hot','flap']:['look','look','flap','tilt','hop'];ges={k:A[R*A.length|0],t:0,s:rnd()<.5?-1:1};gT=2.2+rnd()*3.2}if(ges){ges.t+=d;if(ges.t>1.7)ges=null}}
   let gy=0,gl_=0,gf=0,px=0,py=.02,jaw=.10+.05*sin(t*2.1),al=0;const q=ges?sm(0,.35,ges.t)*(1-sm(1.25,1.7,ges.t)):0;
   if(ges&&!still)switch(ges.k){case'look':gy=.52*ges.s*q;px=.42*ges.s*q;break;case'tilt':gl_=.20*ges.s*q;py+=.12*q;break;case'flap':fT+=max(0,sin(ges.t*15))*.42*q*(1-c.co);jaw+=.5*q;al=q;break;case'hop':if(ges.t<d*1.5)hop(.07);break;case'nod':gf=.16*max(0,sin(ges.t*7))*q;break;case'puff':sT-=.03*q;gf=-.12*q;break;case'hot':gl_=.07*sin(ges.t*26)*q;fT+=.18*abs(sin(ges.t*13))*q;jaw+=.6*q;al=q;break;case'shiver':gl_=.035*sin(ges.t*48)*q;al=.6*q}
   const w=still?1:L.w,hx=cl(L.x,-1,1),hy=cl(L.y,-1,1);if(still){L.x=L.y=0}
   const sway=still?0:1,yT=mixn(gy,still?0:hx*.55,w)+.03*sin(t*.7)*sway,lT=gl_+.045*sin(t*1.25)*sway*(1-.4*c.co),zT=mixn(gf,still?0:-hy*-.10,w)-.05*c.co;
   const oy=yw.x;yw.go(yT,d);ln.go(lT,d);fw.go(zT,d);sw.go(-(yw.x-oy)/max(d,.001)*.16-ln.v*.5,d);sq.go(sT,d);jg.go(0,d);fl.go(fT,d);if(still){yw.x=ln.x=fw.x=0}
   lk.x+=(mixn(px,hx*.50,w)-lk.x)*min(1,d*12);lk.y+=(mixn(py,-hy*.42,w)-lk.y)*min(1,d*12);if(still){lk.x=0;lk.y=.01}
   bT-=d;if(bT<0){bT=rnd()<.2?.24:1.8+rnd()*3.4;bl=.0001}if(bl>0){bl+=d;if(bl>.19)bl=0}const lid=still?0:max(bl?sin(cl(bl/.19)*PI):0,c.coal>.5&&alive?.18:0,c.co>.5?0:0);
   /* ---- звёзды по наклонной орбите ---- */
   if(!still)c.orb+=d*.5;const S=[],nn=still?(T.ml?9:T.n):max(1,c.sn.reduce((a,b)=>a+b,0));for(let i=0;i<9;i++){const k=c.sn[i];if(k<.01)continue;const a=c.orb+i*2*PI/nn,e=k<1?k*k*(3-2*k):1,rr=.99+.55*(1-e);S.push({x:cos(a)*rr,y:.94-sin(a)*.50+.02*sin(t*2+i)*sway,z:sin(a)*.86,s:.142*e*(1+.16*sin(PI*e)),ry:still?0:.35*sin(t*1.4+i*1.7)+(1-e)*5,rz:still?0:.12*sin(t*1.1+i)})}
   /* ---- рассыпание и сборка ---- */
   const f=film,fA=max(0,f/1.45*1.02),fB=f<3?0:.001+cl((f-3.05)/2.2)*1.05,mo=f<0?0:f<2.6?sm(.5,2.3,f):1-sm(3.2,4.9,f);
   K.draw({t,fl:max(-.05,fl.x)+.02*sin(t*1.7)*sway,fr:max(-.05,fl.x)*.96+.02*sin(t*1.7+.6)*sway,co:NF?0:sm(0,1,c.co),gl:c.gl,cr:c.cr,cy:c.cy,burn:c.burn,coal:c.coal,fire:NF?0:c.fire,fk:1,fg:still?0:1,al,jaw:still?.10:jaw+c.coal*.05,lid,ex:lk.x,ey:lk.y,pu:.36-.09*al-.05*c.burn,yaw:yw.x,lx:ln.x,lz:fw.x,turn:still?0:yw.x*.22,up,sq:sq.x-.008*sin(t*2.4)*sway,jg:jg.x*.05+.007*sin(t*2.4)*sway,sw:sw.x,stars:S,fA,fB,fT:1.45,mo,moh:f<0?0:f<3?1:1.8})}};
 /* запасной вид без WebGL2 */
 const pic=()=>{ctx2=ctx2||cv.getContext('2d');if(!ctx2)return;const k=v>=1000?'1m':max(10,v)+'k',s='assets/shop/hd/pp-'+k+'.webp';if(flat&&flat.k===k&&flat.w===cv.width)return;const i=new Image;flat={k,w:cv.width};i.onload=()=>{if(flat.k!==k)return;const S=cv.width,z=min(S*.86/i.width,S*.78/i.height);ctx2.clearRect(0,0,S,S);ctx2.drawImage(i,(S-i.width*z)/2,S*.885-i.height*z,i.width*z,i.height*z)};i.src=s};
 return o}
Hen.load=()=>Promise.resolve();return Hen})();
