/* Курица для раздела ПП: рисованная 2D-анимация. Каждый кадр рисуется кодом на обычном холсте: контур, два тона и блик, файлов нет.
   10 000–90 000: звёзды по одной; 100 000–400 000: пиксельные очки и огонь; 500 000–700 000 подпалена; 800 000–900 000 уголь;
   1 000 000: рассыпается в пепел, вспыхивает заново и получает корону.
   Hen(canvas).set(тысяч ПП, сразу ли); .tick(dt) рисует кадр; .on(событие) звуки.
   Размеры в долях роста: пол y=0, вверх минус, глаза y=-1.38. Курица стоит на .875 высоты холста */
window.Hen=(()=>{
'use strict';
const {sin,cos,min,max,abs,PI,sqrt,exp,hypot,pow}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mixn=(a,b,k)=>a+(b-a)*k;
let sd=7;const rnd=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296);
const hx3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mc=(a,b,k)=>k<=0?a:k>=1?b:'#'+hx3(a).map((v,i)=>Math.round(v+(hx3(b)[i]-v)*k).toString(16).padStart(2,'0')).join('');

/* ---------- палитры: обычная, подпалённая, уголь, вспышка ---------- */
const PAL={
 a:{ink:'#3A1406',body:'#FFC02B',sh:'#F0880F',rim:'#FFEFA6',bel:'#FFD65E',red:'#EE3326',redS:'#AE1524',redH:'#FF8A6B',beak:'#FF8A1C',beakS:'#C9500B',eye:'#FFFFFF',eyeS:'#D3DCEB'},
 b:{ink:'#1D0A05',body:'#B4611C',sh:'#6E3110',rim:'#F0A24A',bel:'#C97A30',red:'#A9261C',redS:'#661015',redH:'#D8624A',beak:'#B25A17',beakS:'#74330C',eye:'#FFF6E6',eyeS:'#D6C2AE'},
 c:{ink:'#0B0708',body:'#3A3234',sh:'#1E191C',rim:'#8E7A74',bel:'#463C3D',red:'#5A2320',redS:'#321114',redH:'#8E4A3E',beak:'#5A4138',beakS:'#33231F',eye:'#FFF1DC',eyeS:'#D8B99C'},
 g:{ink:'#FF7A14',body:'#FFE27A',sh:'#FFB733',rim:'#FFFBE0',bel:'#FFF0AE',red:'#FFC04A',redS:'#FF9A2A',redH:'#FFF0AE',beak:'#FFD05A',beakS:'#FFA22E',eye:'#FFFBE0',eyeS:'#FFE9A0'}};
const pal=(b,c,g)=>{const o={};for(const k in PAL.a){let v=mc(PAL.a[k],PAL.b[k],cl(b*1.25));v=mc(v,PAL.c[k],c);o[k]=mc(v,PAL.g[k],g)}return o};

/* точки тела: из них сыплются хлопья и в них слетаются искры */
const FL=(()=>{const L=[];while(L.length<340){const y=-rnd()*1.95,h=-y,w=h<.6?.40+.28*sin(cl(h/.6)*PI/2):h<1.3?mixn(.68,.43,sm(.6,1.3,h)):h<1.72?.43*sqrt(max(0,1-pow((h-1.3)/.42,2))):.12,x=(rnd()*2-1)*w;L.push({x,y,r:.012+rnd()*rnd()*.052,a:rnd()*7,s:rnd()*2-1,q:rnd(),m:(rnd()+rnd()+rnd()-1.5)*1.05,e:rnd()<.13})}return L})();
/* языки огня: место, высота, ширина, фаза */
const TG=(()=>{const L=[];for(let i=0;i<15;i++){const x=(i-7)/7,a=abs(x);L.push({x:x*1.10,h:(1.22-.86*pow(a,4))*(i%2?.70:1),w:.30-.13*a*a,p:rnd()*7,s:.62+rnd()*.3})}return L})();
const TF=(()=>{const L=[];for(let i=0;i<13;i++){const x=(i-6)/6,a=abs(x);L.push({x:x*1.02,h:(.40+.62*a*a)*(i%2?.66:1)*(a>.95?.62:1),w:.17-.03*a*a,p:rnd()*7,s:.72+rnd()*.3})}return L})();
const GL=['###################','.########.########.','.########.########.','..######...######..','...####.....####...'],GG=[[2,1],[4,1],[3,2],[5,2],[4,3],[6,3]];

function Stage(cv){const o={ok:true};let g=cv.getContext('2d'),D,U,C,fx,sx,sy,ox,oy;
 /* точка тела с приседанием, наклоном и колыханием */
 const X=(x,y)=>{const h=-y;return(x*(1+D.sq*1.15*(1-.25*h)+D.jg*(h<1?1:.3))+D.lx*h*(.55+.25*h)+sin(D.yaw)*.05*h)},Y=(x,y)=>y*(1-D.sq*1.05)-oy+D.lx*x*.35;
 const mk=c=>{const p=new Path2D();for(const q of c){const a=[];for(let i=1;i<q.length;i+=2)a.push(X(q[i],q[i+1]),Y(q[i],q[i+1]));q[0]==='M'?p.moveTo(...a):q[0]==='L'?p.lineTo(...a):q[0]==='Q'?p.quadraticCurveTo(...a):q[0]==='C'?p.bezierCurveTo(...a):p.closePath()}return p};
 const poly=a=>{/* один обход у всех деталей, чтобы склейка была без просветов */let z=0;a.forEach((q,i)=>{const n=a[(i+1)%a.length];z+=q[0]*n[1]-n[0]*q[1]});if(z<0)a=[...a].reverse();const p=new Path2D();a.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p};
 const dot=(x,y,r,r2=r,a=0)=>{const p=new Path2D();p.ellipse(x,y,r,r2,a,0,2*PI);return p};
 /* деталь мультфильма: контур, тень снизу справа, основной тон, светлая кромка слева сверху */
 const part=(p,base,sh,{rim,lw=.026,dx=.05,dy=.055,r=.020,ink=C.ink}={})=>{g.lineJoin=g.lineCap='round';g.strokeStyle=ink;g.lineWidth=lw*2;g.stroke(p);g.save();g.translate(.010,.014);g.stroke(p);g.restore();g.save();g.clip(p);g.fillStyle=rim||base;g.fill(p);if(rim){g.translate(r,r);g.clip(p)}g.fillStyle=sh;g.fill(p);g.translate(-dx-(rim?r:0),-dy-(rim?r:0));g.fillStyle=base;if(rim){g.translate(r,r)}g.fill(p);g.restore()};
 const line=(a,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();a.forEach((q,i)=>i?g.lineTo(X(...q),Y(...q)):g.moveTo(X(...q),Y(...q)));g.stroke()};

 /* ---- огонь: силуэты языков в четыре цвета, общий контур у каждого слоя ---- */
 const flame=(L,H,k,yb,t,fr)=>{const p=new Path2D();for(const q of L){const h=q.h*H*k*(.80+.13*sin(t*5.1*q.s+q.p)+.10*sin(t*8.7*q.s+q.p*2.3)),w=q.w*(.55+.45*k)*(fr?.92:1),x=q.x*(1-(1-k)*.12),b=yb+(fr?.085:.045)*sqrt(max(0,1-q.x*q.x/1.3))-.05-(1-k)*(fr?.05:.07);if(h<.03)continue;const s1=.085*sin(t*4.3*q.s+q.p)*h,s2=(.16*sin(t*4.3*q.s+q.p-1.1)-q.x*.10)*h;
   const v=x<0?1:-1;p.moveTo(x-w,b);p.bezierCurveTo(x-w*1.30,b-h*.26,x-w*(.95-.25*v)+s1,b-h*.44,x-w*(.55-.30*v)+s1,b-h*.64);p.bezierCurveTo(x-w*(.25-.25*v)+s1,b-h*.82,x+s2-w*.10*v,b-h*.90,x+s2,b-h);p.bezierCurveTo(x+s2+w*(.10+.10*v),b-h*.84,x+w*(.75+.30*v)+s1,b-h*.62,x+w*(.85+.12*v)+s1*.6,b-h*.40);p.bezierCurveTo(x+w*1.25,b-h*.26,x+w*1.2,b-h*.12,x+w,b);/* круглое дно, чтобы низ огня был живым, а не ровной полосой */p.bezierCurveTo(x+w*.86,b+w*.40,x-w*.86,b+w*.40,x-w,b);p.closePath()}
  return p};
 const FC=[['#D92A12',1],['#FF6A12',.80],['#FFB21E',.56],['#FFF0A0',.30]];
 const fire=(L,f,yb,t,fr)=>{const H=(fr?.74+.40*f:1.02+.72*f)*sm(0,.10,f);FC.forEach(([c,k],i)=>{if(fr&&i===3)return;g.fillStyle=c;g.fill(flame(L,H,k,yb-(1-k)*.015,t-i*.05,fr))})};
 /* оторвавшиеся язычки летят вверх и тают */
 const licks=(f,t)=>{const H=1.02+.72*f,n=Math.round(4+7*f);for(let i=0;i<n;i++){const u=(t*.62+i*.618)%1,q=TG[(i*5+2)%13],x=q.x*(1-.25*u)+.07*sin(u*9+i),y=-.05-H*q.h*.72-u*.62,r=.060*(1-u)*sin(min(1,u*5)*PI/2)*(.7+.6*f);if(r<.004)continue;for(const[c,k]of[['#FF6A12',1],['#FFC23A',.55]]){g.fillStyle=c;g.beginPath();g.moveTo(x-r*k,y);g.quadraticCurveTo(x-r*k,y-r*1.2*k,x+r*.4*sin(t*7+i),y-r*2.7*k);g.quadraticCurveTo(x+r*k,y-r*1.2*k,x+r*k,y);g.arc(x,y,r*k,0,PI);g.fill()}}};
 const glow=(x,y,r,c,a)=>{if(a<=0)return;const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c+'00');g.save();g.globalAlpha=a;g.globalCompositeOperation='lighter';g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};

 /* ---- звезда ---- */
 const star=s=>{if(s.s<.004)return;const x=s.x,y=-s.y,R=s.s*1.16,w=.72+.28*abs(cos(s.ry)),a=s.rz,p=[];for(let i=0;i<10;i++){const q=i*PI/5-PI/2+a,r=i%2?R*.54:R;p.push([x+cos(q)*r*w,y+sin(q)*r])}const z=new Path2D();p.forEach((q,i)=>{const n=p[(i+1)%10],m=[(q[0]+n[0])/2,(q[1]+n[1])/2];i?z.quadraticCurveTo(...q,...m):(z.moveTo((p[9][0]+q[0])/2,(p[9][1]+q[1])/2),z.quadraticCurveTo(...q,...m))});z.closePath();
  const k=cl((s.z+.9)/1.2)*.35+.65;part(z,mc('#7A3E08','#FFD23A',k),mc('#5A2A06','#F39A12',k),{rim:mc('#9A6A20','#FFF6C0',k),lw:.017,dx:R*.24,dy:R*.26,r:R*.10})};

 /* ---- крыло: от плеча через локоть к кисти, сложенное ложится на грудь ---- */
 const wing=(s,lift,co)=>{const a=-s*lift*2.05,R=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)],S0=[s*(.485-.03*co)+sin(D.yaw)*.05,-1.0+.03*co],e0=R(s*.145,.20),t0=R(s*.12,.53),e1=[s*.13,.30],t1=[-s*.60,s>0?.30:.235],E=[S0[0]+mixn(e0[0],e1[0],co),S0[1]+mixn(e0[1],e1[1],co)],T=[S0[0]+mixn(t0[0],t1[0],co),S0[1]+mixn(t0[1],t1[1],co)-.12*sin(co*PI)];
  const pt=u=>{const q=1-u;return[q*q*S0[0]+2*q*u*(E[0]*1.5-(S0[0]+T[0])*.25)+u*u*T[0],q*q*S0[1]+2*q*u*(E[1]*1.5-(S0[1]+T[1])*.25)+u*u*T[1]]},L=[],Rr=[];let N=12,dr;for(let i=0;i<=N;i++){const u=i/N,p=pt(u),n=pt(min(1,u+.02)),m=pt(max(0,u-.02));let dx=n[0]-m[0],dy=n[1]-m[1],l=hypot(dx,dy)||1;dx/=l;dy/=l;dr=[dx,dy];const w=mixn(.070+.085*sin(PI*(.16+.66*u)),.105+.018*sin(PI*u),co);L.push([p[0]-dy*w,p[1]+dx*w]);Rr.unshift([p[0]+dy*w,p[1]-dx*w])}
  const M=q=>[X(...q),Y(...q)],p=poly([...L,...Rr].map(M));p.addPath(dot(...M(pt(0)),mixn(.115,.11,co)));
  /* три пера-пальца */const f=mixn(.098,.085,co);for(let i=-1;i<2;i++){const c=pt(1),z=.62*i,dx=dr[0]*cos(z)-dr[1]*sin(z),dy=dr[0]*sin(z)+dr[1]*cos(z),q=M([c[0]+dx*f*(i?.92:1.15)-dr[1]*0,c[1]+dy*f*(i?.92:1.15)]);p.addPath(dot(q[0],q[1],f*.62,f*.62))}p.addPath(dot(...M(pt(1)),f*.95));
  part(p,C.body,C.sh,{rim:C.rim,lw:.022,dx:.035,dy:.045,r:.016});
  /* складки между перьями */const c=pt(1);for(const i of[-.31,.31]){const dx=dr[0]*cos(i)-dr[1]*sin(i),dy=dr[0]*sin(i)+dr[1]*cos(i);line([[c[0]+dx*f*.75,c[1]+dy*f*.75],[c[0]+dx*f*1.45,c[1]+dy*f*1.45]],.017,C.ink)}};

 const chick=()=>{const t=D.t,yw=sin(D.yaw),fy=D.lz*.30,F=x=>x*(.94+.06*cos(D.yaw*2))+yw*.24+D.ex*.05,G=y=>y+fy-D.ey*.03;
  /* хвост */{const p=new Path2D();for(let i=0;i<3;i++){const a=-.95+i*.42+D.sw*.35+.04*sin(t*1.6+i),l=.40-.05*i,x=.50-yw*.45,y=-.46;const q=[[x,y],[x+cos(a-.35)*l*.6,y+sin(a-.35)*l*.6],[x+cos(a)*l,y+sin(a)*l],[x+cos(a+.35)*l*.6,y+sin(a+.35)*l*.6]].map(v=>[X(...v),Y(...v)]);const z=new Path2D();z.moveTo(...q[0]);z.quadraticCurveTo(q[1][0],q[1][1],...q[2]);z.quadraticCurveTo(q[3][0],q[3][1],...q[0]);p.addPath(z);p.addPath(dot(q[2][0]-cos(a)*.05,q[2][1]-sin(a)*.05,.055))}part(p,C.sh,mc(C.sh,C.ink,.35),{lw:.022})}
  /* лапы */for(const s of[-1,1]){const dn=min(.05,oy*.35),x=s*.235+D.lx*.05,y=-.035-oy+dn,p=new Path2D(),w=oy>.02?.4:0;for(let i=-1;i<2;i++)p.addPath(dot(x+i*.085+s*.02,y+.012-abs(i)*.016+w*.03,.062,.050,i*.35));p.addPath(dot(x,y-.045,.075,.075));part(p,C.beak,C.beakS,{lw:.022,dx:.02,dy:.03})}
  /* гребень позади головы */{const p=new Path2D(),bx=yw*.09;for(const[a,l,r]of[[-.62,.25,.085],[-.04,.36,.098],[.56,.25,.085]]){const z=a+D.sw*.55+D.jg*1.2,x0=bx+a*.16,y0=-1.62,n=16;for(let i=0;i<=n;i++){const u=i/n,q=z*(.55+.45*u);p.addPath(dot(X(x0+sin(q)*l*u,y0),Y(x0,y0-cos(q)*l*u),r*(.74+.26*u)))}}part(p,C.red,C.redS,{rim:C.redH,lw:.024,dx:.034,dy:.036,r:.018})}
  /* тело */const hs=yw*.05,bd=mk([['M',0,-.05],['C',.44,-.03,.72,-.20,.70,-.58],['C',.68,-.90,.47,-1.02,.44+hs,-1.30],['C',.42+hs,-1.58,.25+hs,-1.71,hs,-1.71],['C',-.25+hs,-1.71,-.42+hs,-1.58,-.44+hs,-1.30],['C',-.47,-1.02,-.68,-.90,-.70,-.58],['C',-.72,-.20,-.44,-.03,0,-.05],['Z']]);
  part(bd,C.body,C.sh,{rim:C.rim,lw:.030,dx:.11,dy:.085,r:.026});
  g.save();g.clip(bd);g.fillStyle=C.bel;g.fill(dot(X(-.10+yw*.2,-.50),Y(0,-.50),.40,.36));
  /* подпалины с рваным краем снизу вверх, потом светящиеся трещины */
  const b=D.burn;if(b>.02&&D.coal<1){g.globalAlpha=1-D.coal;const n=16,p=[[-.9,.2]];for(let i=0;i<=n;i++){const x=-.85+1.7*i/n;p.push([x,-(b*.80)-.035*(i%2?1:-1)-.05*sin(i*1.3)])}p.push([.9,.2]);g.fillStyle=mc(C.body,'#1A0C08',.62);g.fill(poly(p.map(q=>[X(...q),Y(...q)])));p[0][1]=p[n+2][1]=.2;for(let i=1;i<=n+1;i++)p[i][1]=min(.1,p[i][1]+.13);g.fillStyle=mc(C.body,'#1A0C08',.82);g.fill(poly(p.map(q=>[X(...q),Y(...q)])));g.globalAlpha=1}
  if(D.coal>.05){const k=.62+.38*sin(t*2.6);for(const[w,c]of[[.034,mc('#7A1D08','#D8380C',k)],[.014,mc('#FF7A1A','#FFD25A',k)]]){g.globalAlpha=D.coal;line([[-.62,-.44],[-.47,-.52],[-.40,-.40],[-.25,-.46],[-.18,-.30],[-.22,-.12]],w,c);line([[-.40,-.40],[-.42,-.24],[-.52,-.14]],w,c);line([[.66,-.70],[.52,-.62],[.50,-.46],[.36,-.38],[.33,-.20],[.40,-.08]],w,c);line([[.36,-.38],[.20,-.42],[.12,-.30]],w,c);line([[-.42,-1.34],[-.33,-1.18],[-.37,-1.08]],w,c);line([[.10,-1.70],[.17,-1.60],[.12,-1.53]],w,c);line([[.44,-1.16],[.35,-1.10],[.37,-1.0]],w,c)}g.globalAlpha=1}
  g.restore();
  /* пёрышки на груди */if(D.co<.5&&D.coal<.4){g.globalAlpha=(1-D.co*2)*(1-D.coal*2.5)*(1-b*.6);for(const[x,y]of[[-.13,-.70],[.10,-.62],[-.02,-.46]])line([[x-.045+yw*.16,y],[x-.02+yw*.16,y+.032],[x+.02+yw*.16,y+.032],[x+.045+yw*.16,y]],.018,C.sh);g.globalAlpha=1}
  /* щёки */if(b<.3){g.globalAlpha=.55*(1-b*3);g.fillStyle='#FF7A3C';for(const s of[-1,1])g.fill(dot(X(F(s*.315),G(-1.20)),Y(F(s*.315),G(-1.20)),.058,.034));g.globalAlpha=1}
  /* глаза */if(D.gl<1){for(const s of[-1,1]){const x=X(F(s*.195),G(-1.40)),y=Y(F(s*.195),G(-1.40)),R=.158*(1+.10*D.al),k=1-.06*s*yw,p=dot(x,y,R*k,R*1.06);part(p,C.eye,C.eyeS,{lw:.022,dx:.024,dy:.030});const px=x+cl(D.ex,-1,1)*.072+(-s*.016),py=y-cl(D.ey,-1,1)*.075,pr=.066+.020*(1-D.al);
    g.save();g.clip(p);g.fillStyle='#170A08';g.fill(dot(px,py,pr,pr*1.08));g.fillStyle='#fff';g.fill(dot(px-pr*.34,py-pr*.40,pr*.36));g.fill(dot(px+pr*.34,py+pr*.38,pr*.16));
    if(D.lid>.02){const h=R*2.3*D.lid;g.fillStyle=C.body;g.fillRect(x-R*1.3,y-R*1.15,R*2.6,h);g.fillStyle=C.ink;g.fillRect(x-R*1.3,y-R*1.15+h-.011,R*2.6,.024)}g.restore();
    /* бровь ловит настроение */if(D.al>.1){g.globalAlpha=cl(D.al);line([[F(s*.30),G(-1.62-.03*D.al)],[F(s*.20),G(-1.66-.05*D.al)],[F(s*.11),G(-1.64-.05*D.al)]],.026,C.ink);g.globalAlpha=1}}}
  /* серёжка и клюв */{const x=F(0),y=G(-1.20),j=D.jaw*.15,w=X(x,y+.12+j)+D.sw*.05,q=Y(x,y+.10+j);const p=new Path2D();p.moveTo(w-.028,q);p.bezierCurveTo(w-.075,q+.10,w-.062,q+.185,w,q+.185);p.bezierCurveTo(w+.062,q+.185,w+.075,q+.10,w+.028,q);p.closePath();part(p,C.red,C.redS,{lw:.019,dx:.020,dy:.024});
   const lo=mk([['M',x-.085,y+.035],['Q',x,y+.155+j*1.5,x+.085,y+.035],['Z']]);part(lo,j>.03?'#7A1420':C.beakS,C.beakS,{lw:.019});if(j>.03){g.save();g.clip(lo);g.fillStyle=C.red;g.fill(dot(X(x,y+.10+j),Y(x,y+.10+j),.045,.035));g.restore()}
   const up=mk([['M',x-.125,y+.030],['Q',x-.075,y-.085,x+yw*.03,y-.098],['Q',x+.075,y-.085,x+.125,y+.030],['Q',x+yw*.05,y+.098,x-.125,y+.030],['Z']]);part(up,C.beak,C.beakS,{rim:mc(C.beak,'#FFE2A0',.55),lw:.021,dx:.022,dy:.036,r:.012});g.fillStyle=C.ink;for(const s of[-1,1])g.fill(dot(X(x+s*.026+yw*.03,y-.045),Y(x,y-.045),.0085,.0055))}
  /* очки съезжают сверху и садятся */if(D.gl>.01){const e=1-pow(1-D.gl,2.4),z=.0505,x0=F(0)-9.5*z,y0=G(-1.50)-(1-e)*.95,p=new Path2D(),q=(a,b)=>[X(x0+a*z,y0+b*z),Y(x0+a*z,y0+b*z)];g.globalAlpha=cl(D.gl*4);
   GL.forEach((r,j)=>{for(let i=0;i<19;){if(r[i]!=='#'){i++;continue}let k=i;while(r[k]==='#')k++;const c=[q(i,j),q(k,j),q(k,j+1.02),q(i,j+1.02)];p.addPath(poly(c));i=k}});g.lineJoin='miter';g.strokeStyle='#000';g.lineWidth=.012;g.stroke(p);g.fillStyle=mc('#15131A','#FF8A1A',D.gg);g.fill(p);g.save();g.clip(p);g.fillStyle='#34303F';g.fill(poly([q(0,0),q(19,0),q(19,.34),q(0,.34)]));g.fillStyle='#fff';for(const s of[0,9])for(const[a,b]of GG)g.fill(poly([q(a+s,b),q(a+s+1,b),q(a+s+1,b+1),q(a+s,b+1)]));
   /* раз в несколько секунд по стеклу проходит блик */const u=(t*.24)%1;if(u<.14&&D.gg<.1){const m=-3+25*u/.14;g.globalAlpha=.55;g.fill(poly([q(m,0),q(m+2,0),q(m-1,5),q(m-3,5)]))}g.restore();g.globalAlpha=1}
  /* крылья */wing(1,D.fr,D.co);wing(-1,D.fl,D.co);
  /* корона */if(D.cr>0&&D.cy<.5){g.globalAlpha=cl((.5-D.cy)*7);const bx=yw*.09+D.sw*.02,by=-1.60-D.cy,W=.30,M=(x,y)=>[X(bx+x,by)+ (y<0?D.sw*.05*-y:0),Y(bx+x,by)+y];const p=new Path2D(),v=[[-1,0],[-1.16,-.36],[-.58,-.15],[0,-.50],[.58,-.15],[1.16,-.36],[1,0]].map(([x,y])=>M(x*W,y));p.moveTo(...v[0]);v.slice(1).forEach(q=>p.lineTo(...q));p.quadraticCurveTo(...M(0,.10),...v[0]);p.closePath();for(const i of[1,3,5])p.addPath(dot(v[i][0],v[i][1]-.012,i===3?.050:.040));
   part(p,'#FFC928','#E07F0C',{rim:'#FFF6C4',lw:.024,dx:.055,dy:.030,r:.016,ink:'#4A1F04'});const bn=new Path2D();bn.moveTo(...M(-W,-.075));bn.quadraticCurveTo(...M(0,.03),...M(W,-.075));bn.lineTo(...M(W,.005));bn.quadraticCurveTo(...M(0,.105),...M(-W,.005));bn.closePath();part(bn,'#FFDB57','#E8930F',{rim:'#FFF9D8',lw:.013,dx:.05,dy:.012,r:.010,ink:'#4A1F04'});
   for(const[x,c,c2,r]of[[0,'#FF3B3B','#A60F24',.042],[-.62,'#3FC9FF','#0F6BB0',.029],[.62,'#3FC9FF','#0F6BB0',.029]]){const q=M(x*W,.015-abs(x)*.028);part(poly([[q[0],q[1]-r],[q[0]+r*.9,q[1]],[q[0],q[1]+r],[q[0]-r*.9,q[1]]]),c,c2,{rim:'#fff',lw:.010,dx:r*.4,dy:r*.4,r:r*.18,ink:'#4A1F04'})}
   const s=(t*.42)%1;if(s<.30){const a=sin(s/.30*PI)*.085,q=M(-.45*W,-.19);g.fillStyle='#fff';g.fill(poly([[0,-a],[a*.16,-a*.16],[a,0],[a*.16,a*.16],[0,a],[-a*.16,a*.16],[-a,0],[-a*.16,-a*.16]].map(z=>[q[0]+z[0],q[1]+z[1]])))}g.globalAlpha=1}};

 /* ---- горка пепла ---- */
 const mound=(k,hot,t)=>{if(k<=.01)return;const w=1.02*(.45+.55*k),h=.46*k,p=new Path2D();p.moveTo(-w,.03);p.bezierCurveTo(-w*.72,.0,-w*.52,-h*.52,-w*.30,-h*.78);p.bezierCurveTo(-w*.14,-h*1.02,w*.10,-h*1.08,w*.26,-h*.82);p.bezierCurveTo(w*.48,-h*.48,w*.70,-.02,w,.03);p.quadraticCurveTo(0,.12,-w,.03);p.closePath();
  part(p,mc('#6E6668','#B4502A',hot*.55),mc('#3C3538','#5A1D12',hot*.6),{rim:mc('#A79C9A','#FFC45A',hot),lw:.026,ink:'#120C0E',dx:.16,dy:.07,r:.022});g.save();g.clip(p);for(let i=0;i<30;i++){const a=FL[i*7],x=a.x*1.35*w,y=-h*a.q*.86+.03,e=i%4===0,r=.012+a.r*.36,z=e?.55+.45*sin(t*3+i):0;g.fillStyle=e?mc('#8A2408','#FFB03A',cl(z*.5+hot)):i%2?'#575053':'#8B8280';g.fill(poly([[x-r,y],[x-r*.2,y-r*.8],[x+r,y-r*.1],[x+r*.3,y+r*.7]]))}g.restore()};
 /* рваная линия, по которой фигура осыпается или растёт */
 const cut=(y,t,top)=>{const p=[[-2,top?-4:.4]];for(let i=0;i<=24;i++)p.push([-1.2+i*.1,y+.05*sin(i*1.9+t*3)+.035*sin(i*4.1-t*5)]);p.push([2,top?-4:.4]);return poly(p)};
 const flake=(x,y,r,a,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<5;i++){const q=a+i*2*PI/5,z=r*(i%2?.72:1.1);g[i?'lineTo':'moveTo'](x+cos(q)*z,y+sin(q)*z*.72)}g.fill()};

 o.free=()=>{};o.draw=d=>{D=d;const S=cv.width;U=S*.357;oy=d.up*1.7;d.gg=0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);g.setTransform(U,0,0,U,S/2,S*.875);g.globalAlpha=1;
  const t=d.t,f=d.fire,A=d.fA,B=d.fB,ash=A>0||B>0,k=f>0?sm(0,.10,f):0;C=pal(d.burn,d.coal,0);
  if(k>0){const z=.86+.14*sin(t*7)*sin(t*4.3);glow(0,-.55,1.38,'#FF6A14',(d.fg?.34:.22)*k*z*(.7+.5*f));fire(TG,f,.045,t,0);if(d.fg)licks(f,t)}
  d.stars.filter(s=>s.z<0).sort((a,b)=>a.z-b.z).forEach(star);
  const wv=ash&&B>0?-2.3*B:0;
  if(!ash)chick();
  else if(!B){/* осыпается сверху вниз */const y=-2.18+2.3*A;if(A<1.02){g.save();g.clip(cut(y,t));chick();g.restore()}
   mound(d.mo,cl((A-1.7)*1.2)*.5,t);
   for(const p of FL){const a=(A-(p.y+2.18)/2.3)*1.45-p.q*.10;if(a<=0)continue;const T=.55+.42*p.q+(-p.y)*.16,u=a/T;if(u>1.15)continue;const e=u*u,x=mixn(p.x,p.m*.85,min(1,u*.9))+.05*sin(a*7+p.a)*(1-u),q=mixn(p.y,-.10-.26*d.mo*(1-abs(p.m)),min(1,e));flake(x,q,p.r*(1-.5*cl((u-.9)/.25)),p.a+a*4*p.s,p.e?'#FF8A2A':p.q<.5?'#2A2426':'#5C5355')}}
  else{/* новая фигура встаёт из пепла: сначала чистый свет, потом цвет */const G=1-sm(.80,1.04,B);
   glow(0,-.7,1.38,'#FF9A2A',.62*sm(0,.25,B)*(1-sm(.8,1.05,B)));C=pal(0,0,G);d.gg=0;g.save();if(B<1)g.clip(cut(wv,t));d.burn=d.coal=0;chick();g.restore();
   if(B<.98){g.save();g.lineWidth=.045;g.strokeStyle='#FFF3B0';g.lineJoin='round';const h=B*2.3,w=h<.6?.42+.28*h/.6:h<1.25?mixn(.86,.44,sm(.75,1.25,h)):h<1.7?.44*sqrt(max(.05,1-pow((h-1.25)/.5,2))):.12;g.globalAlpha=1-sm(1.85,2.0,h);g.beginPath();for(let i=0;i<=16;i++){const x=-w+2*w*i/16;g[i?'lineTo':'moveTo'](x,wv+.05*sin(((x+1.2)/.1)*1.9+t*3))}g.stroke();g.restore()}
   mound(d.mo,1,t);for(const p of FL){const at=(-p.y)/2.3,a=(B-at+.34)/.34;if(a<=0||a>=1)continue;const e=a*a*(3-2*a),z=1-e,an=p.a+a*5,x=mixn(p.m*.7,p.x,e)+cos(an)*.42*z*a,q=mixn(-.05,p.y,e);flake(x,q,p.r*.8*sin(a*PI),an,p.q<.3?'#FFF3B0':p.q<.7?'#FFC23A':'#FF7A1A')}}
  if(k>0)fire(TF,f,.075,t+3,1);
  d.stars.filter(s=>s.z>=0).sort((a,b)=>a.z-b.z).forEach(star);
  /* сажа и дымок у подпалённой */if((d.burn>.2||d.coal>.2)&&!ash&&d.fg){for(let i=0;i<3;i++){const u=(t*.34+i/3)%1,x=(i-1)*.16+.10*sin(u*6+i),y=-1.95-oy-u*.30,r=.035+.075*u;g.globalAlpha=.55*sin(u*PI)*max(d.burn,d.coal);g.fillStyle='#4A4446';g.fill(dot(x,y,r));g.fillStyle='#6A6264';g.fill(dot(x-r*.22,y-r*.22,r*.66))}g.globalAlpha=1}
 };return o}

/* ---------- характер: прыжки, взгляд, жесты, переходы между обликами ---------- */
const near=(a,b,s)=>a<b?min(b,a+s):max(b,a-s);
const spr=(k,c)=>{const o={x:0,v:0,go(T,d){o.v+=((T-o.x)*k-o.v*c)*d;o.x+=o.v*d;return o.x}};return o};
function Hen(cv){const K=Stage(cv);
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
  free(){},wink(k=.0001){bl=k},
  tick(dt){const d=min(dt,.05);t+=d;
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
   K.draw({t,fl:max(-.05,fl.x)+.02*sin(t*1.7)*sway,fr:max(-.05,fl.x)*.96+.02*sin(t*1.7+.6)*sway,co:NF?0:sm(0,1,c.co),gl:c.gl,cr:c.cr,cy:c.cy,burn:c.burn,coal:c.coal,fire:NF?0:c.fire,fg:still?0:1,al,jaw:still?.10:jaw+c.coal*.05,lid,ex:lk.x,ey:lk.y,pu:.36-.09*al-.05*c.burn,yaw:yw.x,lx:ln.x,lz:fw.x,turn:still?0:yw.x*.22,up,sq:sq.x-.008*sin(t*2.4)*sway,jg:jg.x*.05+.007*sin(t*2.4)*sway,sw:sw.x,stars:S,fA,fB,fT:1.45,mo,moh:f<0?0:f<3?1:1.8})}};
 return o}
Hen.load=()=>Promise.resolve();return Hen})();
