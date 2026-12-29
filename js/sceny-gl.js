/* RYVE ARENA: объёмные вещи для сцен магазина, поверх общей основы Sc3.base.
   Sc4.yashik(холст)  наборы: картинка ящика натянута на настоящую коробку, поэтому он поворачивается и у него меняется свет.
   Sc4.obraz(холст)   Миравикс: зал и образ на одном холсте, хвосты колышутся, смена формы идёт волной от центра.
   Sc4.ruka(элемент)  поворот пальцем или мышью с инерцией. Нужен WebGL2, без него сцена показывает обычные картинки. */
window.Sc4=(()=>{
'use strict';
const cl=Sc3.cl;
/* поворот: a угол, lim предел (0 без предела). Быстрый взмах листает товары, как на плитке UC. Отпустили: докручивается и встаёт лицом */
function ruka(e,lim=0){const r={a:0,v:0,on:0,used:0};let x=0,t=0,id=null,x0=0,t0=0;e.classList.add('svd');
 e.addEventListener('pointerdown',v=>{if(v.button>0||r.off)return;v.stopPropagation();id=v.pointerId;x0=v.clientX;t0=v.timeStamp;r.on=1;r.used=1;x=v.clientX;t=v.timeStamp;r.v=0;try{e.setPointerCapture(id)}catch(q){}e.classList.add('hold')});
 e.addEventListener('pointermove',v=>{if(!r.on||v.pointerId!==id)return;const d=(v.clientX-x)/Math.max(160,e.clientWidth*(lim?.34:1))*(lim?.9:3.6),h=Math.max(1,v.timeStamp-t)/1000;x=v.clientX;t=v.timeStamp;r.a+=lim?d*(1-cl(Math.abs(r.a)/lim*(r.a*d>0?1:0))):d;r.v=r.v*.6+d/h*.4});
 const z=v=>{if(v.pointerId!==id||!r.on)return;r.on=0;id=null;if(v.timeStamp-t>90)r.v=0;r.v=cl(r.v,-11,11);e.classList.remove('hold');const d=v.clientX-x0;/* быстрый взмах меняет товар, медленное движение крутит */if(v.type==='pointerup'&&v.timeStamp-t0<300&&Math.abs(d)>44&&typeof flip==='function'&&swN()){r.v=0;flip(d<0?1:-1,0)}};
 e.addEventListener('pointerup',z);e.addEventListener('pointercancel',z);e.addEventListener('lostpointercapture',z);
 r.tick=dt=>{if(r.on)return;if(!lim&&Math.abs(r.v)>1.2){r.a+=r.v*dt;r.v*=Math.exp(-dt*1.9);return}const T=lim?0:Math.round((r.a+r.v*.18)/(Math.PI*2))*Math.PI*2;/* пружина без перескока */const k=lim?26:13,c=2*Math.sqrt(k)*.92;r.v+=((T-r.a)*k-r.v*c)*dt;r.a+=r.v*dt;if(Math.abs(T-r.a)<.0005&&Math.abs(r.v)<.002){r.a=lim?0:0;r.v=0}};
 return r}

/* ---------- ящик набора ----------
   P: ближний верхний угол на картинке (где сходятся три грани), a: разворот правой грани, m: зеркально, bt: где низ предмета */
const YS={crate:{P:[.62,.36],a:.956,bt:.885,tp:.12},'set-first':{P:[.285,.24],a:.63,bt:.985,tp:.02},'set-materials':{P:[.34,.24],a:.68,bt:.985,tp:.02},'set-mythic':{P:[.31,.28],a:.63,bt:.985,tp:.02},'set-emblem':{P:[.5,.5],a:0,bt:.985,tp:.02,gem:1}};
const FI=.36;
function yashik(c){let P,m,T={},L={};const o=Sc3.base(c,g=>{const v=[],N=56;for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const[a,b]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]])v.push((x+a)/N,(y+b)/N);
 P=o.prog(`layout(location=0)in vec2 a;uniform vec4 uB;/* x,y центра, полуразмеры */uniform vec4 uR;/* поворот, крен, приплюснутость, пропорция h/w */uniform vec4 uP;/* угол P, разворот, самоцвет ли */out vec2 uv;out float vz;
float dep(vec2 q){if(uP.w>.5){vec2 k=q-vec2(.5);float r=dot(k,k)/.27;return .44*sqrt(max(0.,1.-r))-.44;}vec2 d=vec2(q.x-uP.x,-(q.y-uP.y)*uR.w);float A=uP.z,f=${FI},s=sin(f),c=cos(f);vec3 r=vec3(sin(A),-cos(A)*s,cos(A)*c),l=vec3(-cos(A),-sin(A)*s,sin(A)*c),t=vec3(0.,c,s);float z=min(-dot(r.xy,d)/r.z,-dot(l.xy,d)/l.z);return max(-1.1,min(z,-dot(t.xy,d)/t.z));}
void main(){uv=a;float z=dep(a);vz=z;vec3 p=vec3(a.x-.5,(.5-a.y)*uR.w,z+(uP.w>.5?.44:.36));vec3 V=uP.w>.5?vec3(0.,1.,0.):vec3(0.,${Math.cos(FI).toFixed(4)},${Math.sin(FI).toFixed(4)});float k=cos(uR.x),s=sin(uR.x);p=p*k+cross(V,p)*s+V*dot(V,p)*(1.-k);
 float e=cos(uR.y),h=sin(uR.y);p.xy=mat2(e,h,-h,e)*p.xy;p.y*=uR.z;p.x*=2.-uR.z;float w=1.-p.z*.16;gl_Position=vec4((uB.xy+p.xy*uB.zw/w)*1.,.5-p.z*.4,1.);}`,
 `in vec2 uv;in float vz;out vec4 o;uniform sampler2D uT;uniform vec4 uR,uP;uniform float uA;
vec3 nr(vec2 q){if(uP.w>.5){vec2 k=(q-vec2(.5))/.52;return normalize(vec3(k.x,-k.y,sqrt(max(.05,1.-dot(k,k)))));}vec2 d=vec2(q.x-uP.x,-(q.y-uP.y)*uR.w);float A=uP.z,f=${FI},s=sin(f),c=cos(f);vec3 r=vec3(sin(A),-cos(A)*s,cos(A)*c),l=vec3(-cos(A),-sin(A)*s,sin(A)*c),t=vec3(0.,c,s);float a=-dot(r.xy,d)/r.z,b=-dot(l.xy,d)/l.z,e=-dot(t.xy,d)/t.z;float w=.035;vec3 n=mix(r,l,smoothstep(w,-w,b-a));return normalize(mix(n,t,smoothstep(w,-w,e-min(a,b))));}
void main(){vec4 t=texture(uT,uv);if(t.a<.004)discard;vec3 n=nr(uv);float k=cos(uR.x),s=sin(uR.x);vec3 V=uP.w>.5?vec3(0.,1.,0.):vec3(0.,${Math.cos(FI).toFixed(4)},${Math.sin(FI).toFixed(4)});vec3 m=n*k+cross(V,n)*s+V*dot(V,n)*(1.-k);vec3 l=normalize(vec3(-.45,.7,.6));float q=1.+1.15*(dot(m,l)-dot(n,l));
 /* низ чуть темнее: свет сверху, пол тёмный */q*=mix(1.,.80,smoothstep(.55,1.,uv.y));o=vec4(t.rgb*clamp(q,.35,1.75),t.a)*uA;}`);
 m=o.buf(v,[2],2);T={};Object.keys(L).forEach(k=>T[k]=o.tex(L[k],true,true))});o.up();
 return Object.assign(o,{load(k,src){return L[k]?Promise.resolve():Sc3.img(src).then(i=>{L[k]=i;if(o.ok)T[k]=o.tex(i,true,true)})},ar:k=>L[k]?L[k].naturalHeight/L[k].naturalWidth:1,YS,
 /* l: [{k, x центр 0..1, y низ 0..1, s высота предмета в долях сцены, ry, rz, q, a}] рисуются по порядку, дальние первыми */
 draw(l){if(!o.ok)return;const g=o.g,[w,h]=o.fit(2);o.aa(w,h);g.bindFramebuffer(g.FRAMEBUFFER,o.F.a);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(P.p);const u=P.u;g.bindVertexArray(m.v);
  for(const i of l){const t=T[i.k],Y=YS[i.k];if(!t||!(i.a>.003))continue;const ar=L[i.k].naturalHeight/L[i.k].naturalWidth,H=i.s/(Y.bt-Y.tp),W=H/ar*h/w,cy=i.y-(Y.bt-.5)*H*(i.q||1);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(u.uT,0);g.uniform4f(u.uB,i.x*2-1,1-cy*2,W*2,W*2*w/h);g.uniform4f(u.uR,i.ry||0,i.rz||0,i.q||1,ar);g.uniform4f(u.uP,Y.P[0],Y.P[1],Y.a,Y.gem?1:0);g.uniform1f(u.uA,i.a);g.drawArrays(g.TRIANGLES,0,m.n)}g.disable(g.BLEND);o.out(w,h)}})}

/* ---------- Миравикс ----------
   Хвосты и край ткани чуть колышутся, лицо и тело стоят на месте. Середина тела и её ширина у каждого образа свои */
const OB={ice:[.53,.19],fire:[.5,.23],crystal:[.53,.22]};
function obraz(c){let P,m,T={},L={};const o=Sc3.base(c,g=>{P=o.prog(`layout(location=0)in vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`,
 `in vec2 q;out vec4 o;uniform sampler2D uHa,uHb,uFa,uFb;uniform vec4 uS;/* волна 0..1, время, мышь x,y */uniform vec4 uF;/* верх, высота, ширина образа, низ */uniform vec2 uMa,uMb;uniform vec3 uCa,uCb;const float A=1.7775;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec4 fig(sampler2D t,vec2 b,vec3 ac){vec2 l=(q-vec2(.5-uF.z*.5,uF.x))/vec2(uF.z,uF.y);l.x+=uS.z*.006;if(l.x<-.05||l.x>1.05||l.y<-.05||l.y>1.)return vec4(0.);
 vec2 v=l-vec2(b.x,.60);float r=length(v)+1e-4,k=smoothstep(b.y*.75,b.y*1.75,abs(l.x-b.x)),z=smoothstep(.70,.98,l.y)*(1.-k)*.45,sd=v.x<0.?1.7:0.,tm=uS.y;
 vec2 n=vec2(-v.y,v.x)/r;float w=sin(r*8.-tm*1.55+sd)+.45*sin(r*15.-tm*2.3+v.y*6.+sd*2.);float am=.0125*k*smoothstep(.10,.55,r);l+=n*w*am+vec2(sin(l.y*9.-tm*1.3)*.0035*z,0.)-vec2(uS.z*.010*k,uS.w*.006*k);
 vec4 x=texture(t,l);float lt=smoothstep(.25,1.,sin(r*7.-tm*1.55+sd*1.3)*.5+.5)*k;x.rgb*=1.+.16*lt;x*=1.-smoothstep(.72,.97,l.y);return x;}
vec3 one(sampler2D h,sampler2D f,vec2 b,vec3 ac){vec3 c=texture(h,(q-.5)*.985+.5-uS.zw*vec2(.005,.003)).rgb;vec2 d=(q-vec2(.5,.50))*vec2(A,1.);c+=ac*.17*exp(-dot(d,d)*7.);vec4 x=fig(f,b,ac);return c*(1.-x.a)+x.rgb;}
void main(){float u=uS.x;vec2 d=(q-vec2(.5,.56))*vec2(A,1.);float D=length(d)+(ns(q*vec2(A,1.)*6.+u*1.5)-.5)*.16+(ns(q*vec2(A,1.)*22.)-.5)*.035,R=u*1.42-.06;vec3 c;
 if(u<=0.)c=one(uHa,uFa,uMa,uCa);else if(u>=1.)c=one(uHb,uFb,uMb,uCb);else{float m=smoothstep(R,R-.030,D);c=mix(one(uHa,uFa,uMa,uCa),one(uHb,uFb,uMb,uCb),m);float e=exp(-pow((D-R+.012)/.020,2.)),e2=exp(-pow((D-R+.02)/.075,2.));c+=(mix(uCb,vec3(1.),.55)*e*.95+uCb*e2*.38)*smoothstep(0.,.08,u)*(1.-smoothstep(.72,1.,u));}
 o=vec4(c,1.);}`);m=o.buf([-1,-1,3,-1,-1,3],[2],2);T={};Object.keys(L).forEach(k=>T[k]=o.tex(L[k],true,/^f/.test(k)))});o.up();
 return Object.assign(o,{OB,load(k,src){return L[k]?Promise.resolve():Sc3.img(src).then(i=>{L[k]=i;if(o.ok)T[k]=o.tex(i,true,/^f/.test(k))})},has:k=>!!T[k],
 draw(q){if(!o.ok||!T['f'+q.b])return;const g=o.g,[w,h]=o.fit(1.6),u=P.u,a=T['f'+q.a]?q.a:q.b;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.useProgram(P.p);[['uHa','h'+a],['uHb','h'+q.b],['uFa','f'+a],['uFb','f'+q.b]].forEach(([n,k],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,T[k]);g.uniform1i(u[n],i)});
  g.uniform4f(u.uS,q.u,q.t,q.mx,q.my);g.uniform4f(u.uF,q.y,q.h,q.h/1.7775,q.y+q.h);g.uniform2f(u.uMa,...OB[a]);g.uniform2f(u.uMb,...OB[q.b]);g.uniform3f(u.uCa,...q.ca);g.uniform3f(u.uCb,...q.cb);g.bindVertexArray(m.v);g.drawArrays(g.TRIANGLES,0,3)}})}
return{ruka,yashik,obraz}})();
