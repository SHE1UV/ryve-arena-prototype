/* Концепты раздела ПП. Отдельная страница: магазин её не загружает.
   1 Арена: популярность это зрители, 2 Карточка: растёт профиль игрока, 3 Заряд: энергия в колбе */
'use strict';
const $=s=>document.querySelector(s),nf=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,' '),rub=n=>n.toLocaleString('ru-RU',{minimumFractionDigits:n%1?2:0}).replace(/\u00a0/g,' ')+' ₽',cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),calm=matchMedia('(prefers-reduced-motion:reduce)');
const PP=[[10,66.6],[20,131.6],[30,194.6],[40,259.1],[50,327.2],[60,389.1],[70,453.6],[80,518.3],[90,520.2],[100,648.4],[200,1297.8],[300,1942.3],[400,2590.6],[500,3237.2],[600,3884.5],[700,4531],[800,5179.5],[900,5825.9],[1000,6473.3]].map(([v,p])=>({v,p,n:nf(v*1e3)})),
 GF=[['moto','Мотоцикл',20,303.3],['plane','Обычный самолёт',25,520.2],['air','Дирижабль',50,518.3],['p125','Вертолёт',125,1123.7]].map(([g,n,v,p])=>({g,n,v,p}));
const ID={1:['Арена','Популярность это зрители. Чем больше ПП, тем больше огней зажигается на твоей арене. Подарки рисуют дроны над трибунами.'],2:['Карточка игрока','Покупатель видит, что меняется у него. Растёт счёт, рамка идёт от графита к стали, золоту и лайму.'],3:['Заряд','Количество видно с первого взгляда: колба заполняется энергией. На миллион она светится целиком.']};
const Q=new URLSearchParams(location.search),s={k:+Q.get('k')||1,m:+Q.get('m')||0,i:+Q.get('i')||(Q.has('i')?0:9),A:1240000,B:1610000};
const L=()=>s.m===2?GF:PP,cur=()=>L()[Math.min(s.i,L().length-1)],lvl=v=>v<=100?v/100*.42:.42+(v-100)/900*.58;
const card=(foe,img)=>`<div class="pc${foe?' foe':''}">${[0,1,2,3,4,5,6].map(i=>`<u style="transform:translateZ(${i*2-2}px)"></u>`).join('')}<div class="fr"><div class="in"><img src="${img}" alt=""><span class="foil"></span></div></div><div class="tx"><strong>${foe?'Соперник':'Твой профиль'}</strong><small>Популярность</small><b class="num pn"></b><div class="lv"><i></i><i></i><i></i></div></div><span class="ad num"></span><img class="gi" alt=""></div>`;
$('#cards').innerHTML=card(0,'../assets/hero/card-pubg.webp')+card(1,'../assets/hero/rampa-centr.webp');
let shown=0,num0=0,numT=0;
function draw(list){const c=cur(),b=document.body;b.className='k'+s.k+(s.m===1?' b':'')+(s.m===2?' g':'');document.querySelectorAll('[data-k]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k==s.k));document.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m==s.m));
 $('#ih').textContent=ID[s.k][0];$('#ip').textContent=ID[s.k][1];if(list)$('#it').innerHTML=L().map((x,i)=>`<button data-i="${i}"><b class="num">${x.n}</b><small class="num">${s.m===2?nf(x.v*1e3)+' ПП, ':''}${rub(x.p)}</small></button>`).join('');
 document.querySelectorAll('[data-i]').forEach(x=>x.setAttribute('aria-pressed',L()[x.dataset.i]===c));const on=$('[data-i][aria-pressed=true]'),it=$('#it');it.scrollTo({left:on.offsetLeft-it.clientWidth/2+on.offsetWidth/2,behavior:list||calm.matches?'auto':'smooth'});
 $('#pr').textContent=rub(c.p);$('#bs').textContent=s.m===2?c.n:s.k===1?'зрителей на твоей арене':'популярности';num0=shown;numT=performance.now();
 const v=s.A+c.v*1e3,d=v-s.B;$('#va').textContent=nf(v);$('#vb').textContent=nf(s.B);$('#vi').style.setProperty('--p',v/(v+s.B)*100);$('#vp').textContent=d>0?'С этим пополнением ты впереди на '+nf(d):d?'Не хватает '+nf(-d):'Счёт равный';
 if(s.m===2){$('#gift').src='../assets/sceny/g-'+c.g+'.webp';drones(c.g)}
 const T=c.v>=1000?3:c.v>=500?2:c.v>=100?1:0;document.querySelectorAll('.pc').forEach((p,i)=>{const t=i?1:T;p.dataset.t=i?'':t;p.style.setProperty('--t',t);p.querySelector('.ad').textContent='+'+nf(c.v*1e3);if(s.m===2)p.querySelector('.gi').src='../assets/sceny/g-'+c.g+'.webp';p.querySelectorAll('.lv i').forEach((x,j)=>x.style.setProperty('--w',i?[1,.6,0][j]:[cl(c.v/100),cl((c.v-100)/400),cl((c.v-500)/500)][j]))})}
addEventListener('click',e=>{const t=e.target.closest('[data-k],[data-m],[data-i],#buy');if(!t)return;if(t.id==='buy'){t.firstChild.textContent='Это концепт';setTimeout(()=>t.firstChild.textContent='Добавить',1400);return}if(t.dataset.k){s.k=+t.dataset.k;draw()}else if(t.dataset.m){s.m=+t.dataset.m;s.i=s.m===2?1:s.m?11:9;draw(1)}else{s.i=+t.dataset.i;draw()}});
addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&!e.target.closest('.sw,.md')){s.i=cl(s.i+d,0,L().length-1);draw()}});

/* ---------- WebGL ---------- */
const cv=$('#gl'),gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
const pr=(v,f)=>{const p=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const CAM=`uniform vec2 R;uniform float T,ya,pi_,ds,sy;vec4 proj(vec3 p){float c=cos(ya),s=sin(ya);p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);p.y-=.42;c=cos(pi_);s=sin(pi_);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);float z=ds-p.z,f=1.9*min(1.,.52+.48*R.x/R.y);return vec4(p.x*f*R.y/R.x,p.y*f+sy*z,z*.9-.2,z);}`;
/* трибуны: каждая точка это зритель с фонариком */
const SEAT=(()=>{const o=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let r=0;r<34;r++){const ti=r>16?1:0,R=1.02+r*.040+ti*.10,y=.03+r*.026+ti*.13+r*r*.0004,n=Math.round(300*R);for(let i=0;i<n;i++){const a=(i+rn()*.5)/n*Math.PI*2;/* проходы между секторами */if(Math.abs(((a/(Math.PI/12))%1)-.5)>.468)continue;o.push(Math.cos(a)*R*1.42,y+rn()*.006,Math.sin(a)*R*.98,rn(),rn(),a)}}return new Float32Array(o)})();
const pS=pr(`layout(location=0)in vec3 a;layout(location=1)in vec3 b;uniform float lv,lf,bt,wv;out vec4 c;${CAM}
void main(){vec3 p=a;float my=a.x<0.?1.:0.,L=mix(lv,my>.5?lv:lf,bt);float on=smoothstep(b.x-.03,b.x+.02,L*1.03);/* волна: каждый ряд вспыхивает по очереди */float d=length(a.xz*vec2(.7,1.))-1.,w=exp(-pow((d-wv*1.6)*7.,2.))*step(wv,1.2);
p.y+=on*.010*(.5+.5*sin(T*(3.+b.y*2.)+b.y*40.));gl_Position=proj(p);float z=gl_Position.w,tw=.62+.38*sin(T*(1.2+b.y*3.)+b.x*90.);vec3 li=mix(vec3(.72,.95,.30),vec3(1.,1.,.88),pow(b.y,2.));li=mix(li,mix(vec3(1.,.38,.17),vec3(1.,.80,.62),pow(b.y,3.)),bt*(1.-my));
/* ближний борт не закрывает поле */float nr=1.-.86*smoothstep(1.35,.55,z-(ds-1.75));c=vec4(mix(vec3(.115,.13,.165)*(.6+.6*b.y),li*tw*1.25+w*.6*li,on)*nr,1.);gl_PointSize=R.y*mix(.0062,.0082+.004*b.y+.006*w,on)*3./z;}`,
`in vec4 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;float k=exp(-d*4.5);o=vec4(c.rgb*k*1.5,1.);}`);
const vS=gl.createVertexArray();gl.bindVertexArray(vS);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,SEAT,gl.STATIC_DRAW);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}}
/* дроны складывают подарок над ареной */
const ND=5200,DR=new Float32Array(ND*9),pD=pr(`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 k;uniform float u,al;out vec4 c;${CAM}
void main(){float h=fract(sin(float(gl_VertexID)*12.9898)*43758.5453),e=smoothstep(h*.35,h*.35+.65,u);vec3 p=mix(a,b,e);p+=sin(e*3.1416)*vec3(sin(h*40.),cos(h*30.)*.5,sin(h*70.))*.22;p.y+=.012*sin(T*1.3+p.x*3.);p.z+=.02*sin(T+h*6.);gl_Position=proj(p);c=vec4(k*(.85+.25*sin(T*2.+h*50.)),al);gl_PointSize=R.y*.0078*3./gl_Position.w;}`,
`in vec4 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;o=vec4(c.rgb*c.a*(exp(-d*3.)*1.25),1.);}`);
const vD=gl.createVertexArray(),bD=gl.createBuffer();gl.bindVertexArray(vD);gl.bindBuffer(gl.ARRAY_BUFFER,bD);gl.bufferData(gl.ARRAY_BUFFER,DR,gl.DYNAMIC_DRAW);for(const i of[0,1,2]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
let dU=0,dG='';const DC={};
function drones(g){if(dG===g)return;dG=g;const go=P=>{if(dG!==g)return;for(let i=0;i<ND;i++){const q=P[i%P.length];for(let j=0;j<3;j++){DR[i*9+j]=dU?DR[i*9+3+j]:[(Math.random()-.5)*3,.05,(Math.random()-.5)*2][j];DR[i*9+3+j]=q[j];DR[i*9+6+j]=q[3+j]}}gl.bindBuffer(gl.ARRAY_BUFFER,bD);gl.bufferData(gl.ARRAY_BUFFER,DR,gl.DYNAMIC_DRAW);dU=calm.matches?1:.0001};if(DC[g])return go(DC[g]);const im=new Image();im.onload=()=>{const W=150,H=Math.round(W*im.height/im.width),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data,P=[],A=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[(j*W+i)*4+3];for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(A(i,j)<140)continue;const o=(j*W+i)*4,l=(d[o]+d[o+1]*1.4+d[o+2]*.7)/3/255,e=A(i-2,j)<140||A(i+2,j)<140||A(i,j-2)<140||A(i,j+2)<140;if(!e&&l<.20&&(i+j)%3)continue;const s=2.05/W,b=e&&l<.35?[.80,.95,.55]:[d[o]/255,d[o+1]/255,d[o+2]/255].map(v=>Math.pow(v,1.5)*1.15+.03);P.push([(i-W/2)*s,1.22+(H/2-j)*s,(Math.random()-.5)*.05,...b])}for(let i=P.length;i-->1;){const j=Math.random()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}DC[g]=P;go(P)};im.src='../assets/sceny/g-'+g+'.webp'}
/* поле арены и лучи прожекторов */
const QV=`layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}`,vQ=gl.createVertexArray();gl.bindVertexArray(vQ);{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
const pF=pr(QV,`in vec2 q;out vec4 o;uniform vec2 R;uniform float T,ya,pi_,ds,sy,lv,bt,wv;
void main(){float f=1.9*min(1.,.52+.48*R.x/R.y);vec3 d=normalize(vec3(q.x*R.x/R.y,(q.y-sy),-f)),c=vec3(0,0,ds);float C=cos(-pi_),S=sin(-pi_);d.yz=vec2(C*d.y-S*d.z,S*d.y+C*d.z);c.yz=vec2(C*c.y-S*c.z,S*c.y+C*c.z);C=cos(-ya);S=sin(-ya);d.xz=vec2(C*d.x-S*d.z,S*d.x+C*d.z);c.xz=vec2(C*c.x-S*c.z,S*c.x+C*c.z);c.y+=.42;
vec3 li=vec3(.81,1.,.26),fo=vec3(1.,.42,.24),k=vec3(.006,.008,.013)*(1.2-abs(q.y)*.7);float t=-c.y/d.y;if(t>0.){vec3 p=c+d*t;vec2 e=p.xz/vec2(1.42,.98);float r=length(e),px=t/R.y*1.4;vec3 g=mix(li,p.x<0.?li:fo,bt);if(r<1.){k+=vec3(.020,.024,.032)*(1.1-r);
 #define LN(x,w) smoothstep(w+px,w,abs(x))
 k+=g*(.95*LN(r-.93,.004)+.35*LN(r-.60,.0022)+.25*LN(max(abs(p.x)-.56,abs(p.z)-.30),.0025))*(.35+.65*lv);k+=g*.9*exp(-pow((r-wv)*9.,2.))*step(wv,1.)*.35;float sp=exp(-dot(e,e)*2.6);k+=mix(vec3(.9,1.,.75),g,.5)*sp*(.035+.16*lv);float h=abs(fract(atan(e.y,e.x)*3.8197)-.5);k+=g*LN(r-.965,.012)*step(.30,h)*.5;}}
/* лучи: идут от бортов вверх и сходятся над полем */float n=2.+floor(lv*8.);for(float i=0.;i<10.;i++){if(i>=n)break;float a=i/n*6.2832+.5+.10*sin(T*.4+i);vec3 b=vec3(cos(a)*1.55,.95,sin(a)*1.1),u=normalize(vec3(-cos(a)*.55+.22*sin(T*.5+i*2.),1.35,-sin(a)*.5));vec3 w=b-c;float uu=dot(d,u),dd=1.-uu*uu,t1=(dot(w,d)-dot(w,u)*uu)/dd,s1=(dot(w,d)*uu-dot(w,u))/dd;if(s1<0.||t1<0.)continue;float m=length(c+d*t1-b-u*s1),wd=.012+s1*.05;vec3 g=mix(li,b.x<0.?li:fo,bt);k+=mix(g,vec3(1),.35)*exp(-m*m/(wd*wd))*exp(-s1*.9)*(.10+.22*lv);}
o=vec4(pow(k,vec3(.4545*1.6)),1.);}`);
/* колба с зарядом: металл ищем шагами, стекло и жидкость считаем по лучу */
const pC=pr(QV,`in vec2 q;out vec4 o;uniform vec2 R;uniform float T,ya,lv,lf,bt,sy,wv;
float rb(vec3 p,vec3 b,float r){p=abs(p)-b;return length(max(p,0.))+min(max(p.x,max(p.y,p.z)),0.)-r;}
float cy(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
vec2 sd(vec3 p){float a=atan(p.z,p.x),s6=3.14159/3.;float A=mod(a+s6*.5,s6)-s6*.5,r=length(p.xz);vec3 k=vec3(r*cos(A),p.y,r*sin(A));
 float b=cy(p-vec3(0,-.02,0),.60,.05,.018);b=min(b,cy(p-vec3(0,.085,0),.50,.07,.02));float g=max(abs(k.x-.50)-.03,max(abs(p.y-.085)-.018,abs(k.z)-.12));
 float c=cy(p-vec3(0,1.98,0),.45,.085,.03);c=min(c,cy(p-vec3(0,2.10,0),.30,.05,.02));c=max(c,-(cy(p-vec3(0,2.15,0),.20,.05,.01)));
 float po=rb(k-vec3(.435,1.03,0),vec3(.012,.92,.032),.012);float cl=rb(k-vec3(.42,1.80,0),vec3(.035,.08,.07),.014);cl=min(cl,rb(k-vec3(.42,.26,0),vec3(.035,.08,.07),.014));
 float m=min(min(b,c),min(po,cl));return g<m?vec2(g,2.):vec2(m,1.);}
float fl(vec3 p){return p.y;}
vec3 N(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(sd(p+e.xyy).x-sd(p-e.xyy).x,sd(p+e.yxy).x-sd(p-e.yxy).x,sd(p+e.yyx).x-sd(p-e.yyx).x));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 #define H(a) fract(sin(dot(a,vec2(127.1,311.7)))*43758.55)
 return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
vec3 env(vec3 d){float s=smoothstep(.55,.95,d.y)*.7;s+=smoothstep(.06,.0,abs(d.x-.62))*smoothstep(-.1,.4,d.y)*.9+smoothstep(.10,.0,abs(d.x+.70))*smoothstep(-.2,.3,d.y)*.55;return vec3(.03,.035,.045)+vec3(.86,.92,1.)*s;}
vec4 one(vec3 c,vec3 d,float L,vec3 li,float z0){vec3 col=vec3(0);float al=0.;float r=.385,y0=.17,y1=1.90,Y=mix(y0+.05,y1,L);
 float t=0.;vec2 h;bool hit=false;float B=dot(c,d),Cq=dot(c-vec3(0,1.,0),c-vec3(0,1.,0));float b1=dot(c-vec3(0,1.,0),d),D=b1*b1-Cq+1.75;if(D>0.){t=max(0.,-b1-sqrt(D));float te=-b1+sqrt(D);for(int i=0;i<72;i++){h=sd(c+d*t);if(h.x<.0009*t){hit=true;break;}t+=h.x*.92;if(t>te)break;}}
 float tm=hit?t:1e3;if(hit){vec3 p=c+d*t,n=N(p),rf=reflect(d,n);float F=pow(1.-max(0.,dot(n,-d)),4.);if(h.y>1.5)col=li*(1.1+.3*sin(T*2.));else{float br=.5+.5*ns(vec2(p.y*160.,atan(p.z,p.x)*3.));col=env(rf)*(.30+.7*F)*(.75+.25*br)+vec3(.010,.011,.014)+vec3(.62,.66,.74)*pow(max(0.,dot(n,normalize(vec3(-.55,.75,.6)))),2.)*.34+vec3(.8)*pow(max(0.,dot(rf,normalize(vec3(-.5,.7,.5)))),24.)*.8;
   /* свет заряда ложится на металл */float gy=clamp(p.y,y0,Y);vec3 lp=vec3(0,gy,0)-p;col+=li*max(0.,dot(n,normalize(lp))+.25)*.16*(.4+L)/(.25+dot(lp,lp)*2.);col+=li*.5*smoothstep(.03,.0,abs(p.y-1.88))*step(length(p.xz),.44)*L;}al=1.;}
 /* стекло */float a=dot(d.xz,d.xz),b=dot(c.xz,d.xz),e=b*b-a*(dot(c.xz,c.xz)-r*r);if(e>0.){float s=sqrt(e),ta=(-b-s)/a,tb=min((-b+s)/a,tm);vec3 p=c+d*ta;if(ta<tm&&p.y>y0&&p.y<y1){vec3 n=vec3(p.x/r,0,p.z/r);vec3 pb=c+d*tb;float an=atan(p.z,p.x);
   float wy=Y+.010*sin(p.x*14.+T*3.)+.008*sin(p.z*17.-T*2.3);float in0=p.y<wy?0.:1.,ib=pb.y<wy?0.:1.;/* сколько луч идёт в жидкости */float ts=(wy-c.y)/d.y,l0=in0<.5?ta:(d.y<0.&&ts>ta?ts:1e3),l1=ib<.5?tb:(d.y>0.?ts:-1.);float len=clamp(l1-l0,0.,.8);
   vec3 g=vec3(0);if(len>0.){float f=ns(vec2(an*2.2,p.y*3.4-T*.55))*.6+ns(vec2(an*5.-T*.2,p.y*8.-T*1.1))*.4;float co=pow(len/.77,.8);g=li*(.18+.95*co*co)*(.55+.75*f);g+=mix(li,vec3(1.),.6)*pow(co,5.)*.42*(.6+.6*f);/* пузырьки */vec2 u=vec2(an*4.5,p.y*7.-T*.9),iu=floor(u);float hh=H(iu),bd=length((fract(u)-vec2(.3+.4*hh,.5))*vec2(.62,1.));g+=vec3(1.,1.,.9)*smoothstep(.10,.07,bd)*smoothstep(.03,.075,bd)*step(.62,hh)*.55*step(p.y,wy);}
   if(in0>.5&&ts>ta&&ts<tb&&d.y<0.)g+=mix(li,vec3(1),.5)*.9;g+=li*exp(-pow((p.y-wy)*34.,2.))*.9;
   /* риски на стекле, каждая десятая доля */float mk=fract((p.y-y0-.05)/(y1-y0-.05)*10.);float fr=abs(mod(an+1.5708+3.14159,6.28318)-3.14159);g+=vec3(.75)*smoothstep(.022,.0,min(mk,1.-mk))*step(fr,.16)*.45;
   vec3 rf=reflect(d,n);float F=.05+.95*pow(1.-max(0.,dot(n,-d)),4.);col=mix(col,col*.35,min(1.,len*2.))+g;col+=env(rf)*F*.55+vec3(.02,.024,.03);al=max(al,.35+min(.65,len*3.)+F*.4);}}
 return vec4(col,min(al,1.));}
void main(){float as=R.x/R.y,f=2.15*min(1.,.40+.75*as)*(1.-bt*.16);vec3 d0=normalize(vec3(q.x*as,q.y-sy,-f)),c0=vec3(0,1.32,5.2);float a=-.075;d0.yz=vec2(cos(a)*d0.y-sin(a)*d0.z,sin(a)*d0.y+cos(a)*d0.z);c0.y=1.36;
 vec3 li=vec3(.66,1.,.12),fo=vec3(1.,.30,.10);vec3 k=vec3(.0016,.002,.003);vec2 bg=q*vec2(as,1.);k+=li*exp(-dot(bg-vec2(0,.05),bg-vec2(0,.05))*2.2)*.022*(.3+lv)*(1.-bt*.5);
 float tf=(-.07-c0.y)/d0.y;vec3 col=k;for(int m=0;m<2;m++){vec3 c=c0,d=d0;float w=1.;if(m==0){if(tf<0.)continue;vec3 p=c0+d0*tf;/* пол: круг света и отражение */float r1=length(p.xz-vec2(bt*-.85,0.)),r2=length(p.xz-vec2(.85,0.));col+=li*(.32*exp(-r1*r1*.9)*(.25+lv)+.5*smoothstep(.012,.0,abs(r1-.80)));if(bt>.5)col+=fo*(.32*exp(-r2*r2*.9)*(.25+lf)+.5*smoothstep(.012,.0,abs(r2-.80)));col+=vec3(.006)*exp(-length(p.xz)*.9);c=p+vec3(0,.002,0);d=vec3(d0.x,-d0.y,d0.z);c.y=-.069;w=.34*exp(-max(0.,length(p.xz)-.9)*.5);}
  for(float j=0.;j<=bt;j++){vec3 c2=c-vec3(bt>.5?(j<.5?-.85:.85):0.,0,0);vec3 d2=d;float y=ya*.8,C=cos(y),S=sin(y);c2.xz=vec2(C*c2.x-S*c2.z,S*c2.x+C*c2.z);d2.xz=vec2(C*d2.x-S*d2.z,S*d2.x+C*d2.z);vec4 g=one(c2,d2,j<.5?lv:lf,j<.5?li:fo,0.);if(m==0)col+=g.rgb*g.a*w*.6;else col=mix(col,g.rgb,g.a);}}
 col=col/(1.+col*.28);o=vec4(pow(max(col,0.),vec3(.4545)),1.);}`);

/* ---------- кадр ---------- */
let ya=0,yv=0,px=0,py=0,dn=0,lv=0,lf=0,wv=9,T=0,last=0,q=1,slow=0,tgt=-1;
const st=$('#st');st.addEventListener('pointerdown',e=>{dn=1;px=e.clientX;st.setPointerCapture(e.pointerId)});st.addEventListener('pointermove',e=>{if(dn){yv=(e.clientX-px)*.004;ya+=yv;px=e.clientX}else if(e.pointerType==='mouse'){py=e.clientX/innerWidth*2-1}});for(const n of['pointerup','pointercancel'])st.addEventListener(n,()=>dn=0);
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1e3||.016);last=now;if(document.hidden)return;const cm=calm.matches,c=cur();if(!cm)T+=dt;
 /* если устройство не успевает, снижаем чёткость колбы, а не плавность */if(s.k===3){slow+=((dt>.024?1:-.5)-slow)*.03;if(slow>.6&&q>.5){q-=.12;slow=0}}
 const dp=Math.min(devicePixelRatio||1,2)*(s.k===3?Math.min(1,q*(innerWidth>900?.72:.8)):1),W=Math.round(innerWidth*dp),H=Math.round(innerHeight*dp);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);
 if(!dn){ya+=yv;yv*=.94;ya+=(0-ya)*dt*.35}const L1=s.m===1?lvl(300)*.72+lvl(c.v)*.4:lvl(c.v),L2=s.m===1?.62:0;if(tgt!==c.v+s.m*1e4){tgt=c.v+s.m*1e4;wv=cm?9:0}wv+=dt*.95;const e=cm?1:1-Math.exp(-dt*3.4);lv+=(L1-lv)*e;lf+=(L2-lf)*e;
 {const u=cm?1:cl((now-numT)/900),z=1-(1-u)**3;shown=num0+(c.v*1e3-num0)*z;$('#bn').textContent=nf(shown)}
 const mob=innerWidth<=860&&innerHeight>560,sw=cm?0:Math.sin(T*.16)*.16+py*.10,U=(p,o)=>{gl.useProgram(p.p);for(const k in o)if(p.u[k]!==undefined)Array.isArray(o[k])?gl.uniform2f(p.u[k],...o[k]):gl.uniform1f(p.u[k],o[k])};
 const bt=s.m===1?1:0,A={R:[W,H],T,ya:ya+sw,pi_:s.m===2?.30:.46,ds:s.m===2?4.5:mob?4.4:3.75,sy:s.m===2?-.30:mob?-.10:bt?-.12:-.02,lv,lf,bt,wv};
 gl.disable(gl.BLEND);gl.bindVertexArray(vQ);
 if(s.k===1){U(pF,A);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);U(pS,A);gl.bindVertexArray(vS);gl.drawArrays(gl.POINTS,0,SEAT.length/6);if(s.m===2&&dU){dU=Math.min(1,dU+dt*.55);U(pD,{...A,u:dU,al:1});gl.bindVertexArray(vD);gl.drawArrays(gl.POINTS,0,ND)}st.style.setProperty('--by',s.m===2?'70%':mob?'53%':'49%')}
 else if(s.k===3){U(pC,{...A,sy:bt?(mob?-.10:innerHeight<=560?-.20:-.13):mob?-.02:.10});gl.drawArrays(gl.TRIANGLES,0,3);st.style.setProperty('--by',mob?'25%':'44%')}
 else{U(pF,{...A,pi_:.10,ds:3.4,sy:-.35,lv:lv*.6,wv:9});gl.drawArrays(gl.TRIANGLES,0,3);const a=ya*40+(cm?0:Math.sin(T*.7)*9)+py*12;document.querySelectorAll('.pc').forEach((p,i)=>{p.style.setProperty('--ry',(cl(a,-34,34)+(bt?(i?-14:14):-8)).toFixed(2)+'deg');p.style.setProperty('--rx',(cm?2:2+Math.sin(T*.9)*2.5).toFixed(2)+'deg');p.style.setProperty('--sx',(a/30).toFixed(3));p.querySelector('.pn').textContent=nf(i?s.B:s.A+shown)})}}
draw(1);requestAnimationFrame(frame);
