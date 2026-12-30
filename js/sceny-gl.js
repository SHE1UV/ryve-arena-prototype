/* RYVE ARENA: объёмные вещи для сцен магазина, поверх общей основы Sc3.base.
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

/* ---------- Миравикс ----------
   Образ в полный рост, картинка 2:3, все формы стоят в одной позе. Хвосты и край юбки чуть колышутся, лицо и тело на месте.
   Пол под ногами отражает образ. OB: середина тела и её полуширина */
const OB={ice:[.5,.15],fire:[.5,.15],crystal:[.5,.15]};
function obraz(c){let P,m,T={},L={};const o=Sc3.base(c,g=>{P=o.prog(`layout(location=0)in vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`,
 `in vec2 q;out vec4 o;uniform sampler2D uHa,uHb,uFa,uFb;uniform vec4 uS;/* волна 0..1, время, мышь x,y */uniform vec4 uF;/* верх, высота, ширина образа, низ */uniform vec2 uMa,uMb;uniform vec3 uCa,uCb;const float A=1.7775;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec4 fig(sampler2D t,vec2 b,vec2 p){vec2 l=(p-vec2(.5-uF.z*.5,uF.x))/vec2(uF.z,uF.y);l.x+=uS.z*.006;if(l.x<0.||l.x>1.||l.y<0.||l.y>1.)return vec4(0.);
 /* k: хвосты за спиной, z: край юбки */float ax=abs(l.x-b.x),k=smoothstep(b.y,b.y*2.1,ax)*(1.-smoothstep(.47,.53,l.y)),z=smoothstep(.58,.84,l.y)*(1.-smoothstep(.905,.925,l.y))*smoothstep(.03,.20,ax),tm=uS.y;
 vec2 v=(l-vec2(b.x,.40))*vec2(1.,1.5);float r=length(v)+1e-4,sd=v.x<0.?1.7:0.;vec2 n=vec2(-v.y,v.x)/r;float w=sin(r*8.-tm*1.55+sd)+.45*sin(r*15.-tm*2.3+v.y*6.+sd*2.),am=.0125*k*smoothstep(.10,.42,r);
 vec2 s=l+n*w*am+vec2(sin(l.y*15.-tm*1.5+l.x*7.)*.0062+sin(l.y*31.-tm*2.1)*.0018,sin(l.x*22.+tm*1.2)*.0016)*z-vec2(uS.z*.010*k,uS.w*.006*k);
 /* край картинки пустой: за ним ничего не растягиваем, иначе при движении мыши видна полоса */vec2 e=smoothstep(vec2(0.),vec2(.012),s)*smoothstep(vec2(0.),vec2(.012),1.-s);vec4 x=texture(t,clamp(s,0.,1.))*e.x*e.y;float lt=smoothstep(.25,1.,sin(r*7.-tm*1.55+sd*1.3)*.5+.5)*k;x.rgb*=1.+.16*lt;return x;}
vec3 one(sampler2D h,sampler2D f,vec2 b,vec3 ac){vec3 c=texture(h,(q-.5)*.985+.5-uS.zw*vec2(.005,.003)).rgb;vec2 d=(q-vec2(.5,.50))*vec2(A,1.);c+=ac*.17*exp(-dot(d,d)*7.);
 /* пол: тень у ног и отражение, которое гаснет к зрителю */float ft=uF.x+uF.y*.968,dy=q.y-ft;vec2 sh=(q-vec2(.5,ft+.004))*vec2(A,1.)/vec2(.25,.036);c*=1.-.62*exp(-dot(sh,sh)*1.4);vec2 s2=(q-vec2(.5,ft))*vec2(A,1.)/vec2(.10,.011);c*=1.-.70*exp(-dot(s2,s2)*1.3);
 if(dy>-.02){float dd=dy+.014,j=sin(q.y*420.+uS.y*.8)*.0011*smoothstep(0.,.08,dd);vec4 m=fig(f,b,vec2(q.x+j,ft-.010-dd*1.15))*.6+fig(f,b,vec2(q.x-j*2.,ft-.014-dd*1.15))*.4;c+=m.rgb*.30*exp(-max(dd,0.)*11.)*smoothstep(-.004,.012,dd);}
 vec4 x=fig(f,b,q);return c*(1.-x.a)+x.rgb;}
void main(){float u=uS.x;vec2 d=(q-vec2(.5,.56))*vec2(A,1.);float D=length(d)+(ns(q*vec2(A,1.)*6.+u*1.5)-.5)*.16+(ns(q*vec2(A,1.)*22.)-.5)*.035,R=u*1.42-.06;vec3 c;
 if(u<=0.)c=one(uHa,uFa,uMa,uCa);else if(u>=1.)c=one(uHb,uFb,uMb,uCb);else{float m=smoothstep(R,R-.030,D);c=mix(one(uHa,uFa,uMa,uCa),one(uHb,uFb,uMb,uCb),m);float e=exp(-pow((D-R+.012)/.020,2.)),e2=exp(-pow((D-R+.02)/.075,2.));c+=(mix(uCb,vec3(1.),.55)*e*.95+uCb*e2*.38)*smoothstep(0.,.08,u)*(1.-smoothstep(.72,1.,u));}
 o=vec4(c,1.);}`);m=o.buf([-1,-1,3,-1,-1,3],[2],2);T={};Object.keys(L).forEach(k=>T[k]=o.tex(L[k],true,/^f/.test(k)))});o.up();
 return Object.assign(o,{OB,load(k,src){return L[k]?Promise.resolve():Sc3.img(src).then(i=>{L[k]=i;if(o.ok)T[k]=o.tex(i,true,/^f/.test(k))})},has:k=>!!T[k],
 draw(q){if(!o.ok||!T['f'+q.b])return;const g=o.g,[w,h]=o.fit(1.6),u=P.u,a=T['f'+q.a]?q.a:q.b;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.useProgram(P.p);[['uHa','h'+a],['uHb','h'+q.b],['uFa','f'+a],['uFb','f'+q.b]].forEach(([n,k],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,T[k]);g.uniform1i(u[n],i)});
  g.uniform4f(u.uS,q.u,q.t,q.mx,q.my);g.uniform4f(u.uF,q.y,q.h,q.h*2/3/1.7775,q.y+q.h);g.uniform2f(u.uMa,...OB[a]);g.uniform2f(u.uMb,...OB[q.b]);g.uniform3f(u.uCa,...q.ca);g.uniform3f(u.uCb,...q.cb);g.bindVertexArray(m.v);g.drawArrays(g.TRIANGLES,0,3)}})}
return{ruka,obraz}})();
