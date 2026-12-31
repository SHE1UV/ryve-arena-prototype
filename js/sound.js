/* RYVE ARENA: тихая атмосфера разделов магазина. Звуки собираются на лету, без файлов.
   Каждая сцена: шум (ветер, гул), мягкий аккорд и редкие случайные детали. v выравнивает сцены примерно до -36 дБ, это тихий фон. */
const Amb=(()=>{
'use strict';
/* n: шум [фильтр, частота, добротность, громкость, глубина дыхания]; d: аккорд [частоты, волна, срез, громкость]; e: детали [вид, частоты, пауза сек, громкость] */
const SC={
 pp:{v:0.65,n:['bandpass',900,.5,.05,.5],d:[[196,246.9,293.7,392],'sine',1200,.035],e:['bell',[784,987.8,1174.7],3.4,.045]},
 sets:{v:0.76,n:['lowpass',210,.7,.17,.4],d:[[65.4,98,130.8],'triangle',420,.05],e:['metal',[310,415,520],5.2,.035]},
 miravix:{v:0.78,n:['bandpass',1700,1.1,.055,.8],d:[[220,277.2,329.6,440],'sine',1600,.028],e:['bell',[1318.5,1661.2,1975.5,2217.5],2.6,.032]},
 bentley:{v:0.62,n:['lowpass',130,1.2,.26,.2],d:[[55,82.4,110],'triangle',260,.07],e:['pass',[420],8,.05]},
 metro:{v:0.5,n:['bandpass',330,1.4,.19,.8],d:[[73.4,110],'sine',300,.055],e:['drip',[950,1180,1420],3.8,.05]},
 prime:{v:0.86,n:['lowpass',500,.5,.04,.3],d:[[174.6,220,261.6,349.2],'triangle',900,.035],e:['bell',[698.5,880,1046.5],4.2,.034]},
 home:{v:1,n:['lowpass',420,.5,.07,.4],d:[[130.8,196],'sine',500,.022],e:['fire',[1500,2600],.33,.03]},
 vp:{v:1.15,n:['bandpass',2200,.8,.02,.4],d:[[110,164.8,220],'sawtooth',520,.03],e:['bell',[880,1318.5],4.8,.026]},
 dia:{v:1,n:['highpass',4200,.4,.009,.7],d:[[261.6,329.6,392,523.3],'sine',2000,.026],e:['bell',[1568,2093,2637],2.1,.026]},
 pass:{v:0.58,n:['bandpass',700,.6,.045,.7],d:[[146.8,220,293.7],'sine',900,.045],e:['bell',[587.3,880,1174.7],3.8,.034]}
};
const noise=c=>{if(c._n)return c._n;const n=c.sampleRate*4,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const f=c.sampleRate*.5|0;for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*Math.sqrt(k)+d[n-f+i]*Math.sqrt(1-k)}const o=c.createBuffer(1,n-f,c.sampleRate);o.getChannelData(0).set(d.subarray(0,n-f));return c._n=o};
const env=(c,out,t,a,v,r)=>{const g=c.createGain();g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+r);const p=c.createStereoPanner?c.createStereoPanner():null;if(p){p.pan.value=Math.random()*1.2-.6;g.connect(p).connect(out)}else g.connect(out);return g};
const osc=(c,to,f,t,l,w='sine')=>{const o=c.createOscillator();o.type=w;o.frequency.value=f;o.connect(to);o.start(t);o.stop(t+l);return o};
const nz=(c,to,t,l,ty,f,q)=>{const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=noise(c);b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(to);s.start(t,Math.random()*2);s.stop(t+l);return b};
const EV={
 bell(c,o,f,v,t){const g=env(c,o,t,.02,v,2.6);osc(c,g,f,t,2.8);const h=env(c,o,t,.01,v*.3,1.1);osc(c,h,f*2.76,t,1.3)},
 metal(c,o,f,v,t){for(const[k,a]of[[1,1],[1.53,.5],[2.31,.3]])osc(c,env(c,o,t,.006,v*a,1.4/k),f*k,t,1.7)},
 drip(c,o,f,v,t){const s=osc(c,env(c,o,t,.004,v,.34),f,t,.5);s.frequency.setValueAtTime(f*.72,t);s.frequency.exponentialRampToValueAtTime(f*1.25,t+.09);osc(c,env(c,o,t+.21,.004,v*.35,.4),f*1.1,t+.2,.7)},
 fire(c,o,f,v,t){nz(c,env(c,o,t,.002,v*(.4+Math.random()),.03+Math.random()*.05),t,.15,'bandpass',f,1.5)},
 pass(c,o,f,v,t){const g=env(c,o,t,2.2,v,2.6),b=nz(c,g,t,4.6,'bandpass',f,.7);b.frequency.setValueAtTime(f*1.5,t);b.frequency.linearRampToValueAtTime(f*.6,t+4.6)}
};
/* короткие звуки сцен: Amb.fx(имя, через сколько секунд, число) */
const ge=(c,o,t,a,v,r)=>{const g=c.createGain();g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+r);g.connect(o);return g};
const sw=(p,a,b,t,l)=>{p.setValueAtTime(a,t);p.exponentialRampToValueAtTime(b,t+l)};
const hit=(c,o,t,v,f=95,l=.5)=>{sw(osc(c,ge(c,o,t,.004,v,l),f,t,l+.1).frequency,f,f*.4,t,l*.7);nz(c,ge(c,o,t,.003,v*.9,l*.5),t,l,'lowpass',620,.6)};
const tik=(c,o,t,v,f=2600)=>nz(c,env(c,o,t,.001,v,.05),t,.09,'bandpass',f,2);
const NT=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5,1568,1760,2093,2349.3];
const FX={
 star(c,o,t,i){EV.bell(c,o,NT[(i*3)%8]*1.5,.035,t);tik(c,o,t,.05,3200)},
 jump(c,o,t){sw(osc(c,ge(c,o,t,.02,.1,.2),240,t,.3).frequency,240,470,t,.16)},
 ko(c,o,t){hit(c,o,t,.55,110,.7);const g=ge(c,o,t+.1,.4,.2,1.6);nz(c,g,t+.1,2.2,'bandpass',950,.6)},
 fall(c,o,t,l){const b=nz(c,ge(c,o,t,l*.85,.22,.25),t,l+.4,'bandpass',300,.9);sw(b.frequency,260,1100,t,l)},
 belt(c,o,t,l){const g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=420;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.30,t+.22);g.gain.setValueAtTime(.30,t+l*.7);g.gain.exponentialRampToValueAtTime(1e-4,t+l+.15);f.connect(g).connect(o);const p=osc(c,f,46,t,l+.2,'sawtooth').frequency;p.setValueAtTime(46,t);p.linearRampToValueAtTime(74,t+.35);p.setValueAtTime(74,t+l*.65);p.linearRampToValueAtTime(40,t+l);nz(c,ge(c,o,t,.2,.05,l),t,l+.2,'bandpass',900,.7);for(let k=0;k<l*7;k++)tik(c,o,t+.12+k*.14,.05,1300);hit(c,o,t+l,.16,100,.25)},
 land(c,o,t){hit(c,o,t,.75,88,.7);EV.metal(c,o,176,.09,t+.01);EV.metal(c,o,251,.05,t+.07)},
 open(c,o,t){for(const[d,f]of[[0,300],[.05,380],[.13,260]]){tik(c,o,t+d,.3,1800);EV.metal(c,o,f,.045,t+d)}hit(c,o,t+.12,.35,120,.35);[0,2,3,5].forEach((n,i)=>EV.bell(c,o,NT[n],.05,t+.22+i*.07))},
 engine(c,o,t){const f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.Q.value=2;sw(f.frequency,900,170,t,1.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.3);g.gain.setValueAtTime(.34,t+.9);g.gain.linearRampToValueAtTime(.16,t+1.4);g.gain.exponentialRampToValueAtTime(1e-4,t+3.2);f.connect(g).connect(o);for(const[k,w,d]of[[1,'sawtooth',0],[1.5,'triangle',7],[.5,'square',-5]]){const x=osc(c,f,92*k,t,3.3,w);x.detune.value=d;sw(x.frequency,92*k,37*k,t,1.35)}
  const r=nz(c,ge(c,o,t,.5,.12,.9),t,1.6,'bandpass',700,.7);sw(r.frequency,900,240,t,1.3);const b=nz(c,ge(c,o,t+.8,.12,.1,.38),t+.8,.6,'bandpass',1500,5);sw(b.frequency,1700,1050,t+.8,.45)},
 /* вертолёт: низкие глухие хлопки винта, ближе, тише и медленнее после посадки */
 vert(c,o,t){for(let i=0,x=t;x<t+3.3;i++){const u=(x-t)/3.3,v=Math.sin(Math.min(1,u*1.15)*Math.PI)*.16+.004,a=osc(c,ge(c,o,x,.012,v,.09),62-u*8,x,.11,'triangle').frequency;sw(a,66,40,x,.09);x+=.095+Math.max(0,u-.72)*.32}},
 leave(c,o,t){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=520;f.connect(ge(c,o,t,.12,.28,.55));for(const k of[1,1.5])sw(osc(c,f,42*k,t,.8,'sawtooth').frequency,42*k,118*k,t,.55)},
 lamps(c,o,t){for(const d of[.06,.31,.42]){tik(c,o,t+d,.28,2100);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.connect(ge(c,o,t+d,.004,.09,d>.4?.9:.1));osc(c,f,100,t+d,1.1,'sawtooth')}},
 rise(c,o,t){const b=nz(c,ge(c,o,t,1,.16,.2),t,1.4,'bandpass',320,1.4);sw(b.frequency,300,2400,t,1.1);for(const f of[110,164.8])osc(c,ge(c,o,t,1,.09,.3),f,t,1.5,'triangle')},
 flash(c,o,t){hit(c,o,t,.4,130,.6);nz(c,ge(c,o,t,.004,.12,.8),t,1,'highpass',3200,.5);[5,7,8,10].forEach((n,i)=>EV.bell(c,o,NT[n],.045,t+i*.05))},
 latch(c,o,t){for(const d of[0,.07])(tik(c,o,t+d,.4,2300),EV.metal(c,o,420+d*900,.035,t+d));const b=nz(c,ge(c,o,t+.12,.18,.12,.25),t+.12,.6,'bandpass',200,7);sw(b.frequency,170,420,t+.18,.6)},
 unlock(c,o,t){for(const d of[.10,.21]){tik(c,o,t+d,.42,2100);EV.metal(c,o,d>.15?455:410,.045,t+d);hit(c,o,t+d,.12,190,.12)}},
 lid(c,o,t){nz(c,ge(c,o,t,.02,.10,.22),t,.3,'highpass',2600,.6);tik(c,o,t+.02,.16,900);const b=nz(c,ge(c,o,t+.18,.38,.10,.28),t+.18,.8,'bandpass',190,6);sw(b.frequency,170,330,t+.18,.6)},
 leaf(c,o,t){for(const[d,v]of[[0,.16],[.09,.22],[.2,.13],[.34,.08]])nz(c,ge(c,o,t+d,.015,v,.14),t+d,.2,'bandpass',2600+d*2400,.7)},
 stop(c,o,t){hit(c,o,t,.42,92,.4);EV.metal(c,o,205,.05,t+.005);tik(c,o,t+.13,.10,1500)},
 turn(c,o,t){const b=nz(c,ge(c,o,t,.16,.12,.4),t,.9,'bandpass',500,1.1);sw(b.frequency,380,1900,t,.32);EV.metal(c,o,520,.03,t+.42);[2,4].forEach((n,i)=>EV.bell(c,o,NT[n],.035,t+.5+i*.07))},
 dark(c,o,t){hit(c,o,t,.4,95,.4);tik(c,o,t,.35,1500);tik(c,o,t+.11,.2,1900)},
 shine(c,o,t){[0,2,4,5].forEach((n,i)=>EV.bell(c,o,NT[n]*.75,.05,t+i*.045));nz(c,ge(c,o,t,.05,.05,.7),t,1,'bandpass',2800,1.2)},
 gate(c,o,t,i){EV.bell(c,o,NT[Math.min(11,i)],.05,t);hit(c,o,t,.09,150,.16)},
 crown(c,o,t){[0,3,5,8].forEach((n,i)=>EV.bell(c,o,NT[n],.06,t+i*.06));for(const f of[130.8,196,261.6])osc(c,ge(c,o,t,.3,.06,1.8),f,t,2.3,'triangle')},
 token(c,o,t){EV.bell(c,o,1318.5,.04,t);sw(osc(c,ge(c,o,t+.75,.1,.09,.3),620,t+.75,.5).frequency,620,180,t+.75,.35)},
 build(c,o,t,i){hit(c,o,t,.32+i*.09,120-i*12,.45);for(let k=0;k<4;k++)nz(c,env(c,o,t+k*.07,.001,.2,.06),t+k*.07,.1,'bandpass',500+k*90,4);[0,2,3].forEach((n,k)=>EV.bell(c,o,NT[n+i]*.5,.045,t+.1+k*.05))},
 salute(c,o,t){sw(osc(c,env(c,o,t,.05,.016,.3),900,t,.45).frequency,700,1500,t,.35);nz(c,env(c,o,t+.38,.003,.17,.7),t+.38,.9,'lowpass',900,.6);for(let k=0;k<7;k++)tik(c,o,t+.55+k*.06,.03,4200)}
};
/* громкость каждого звука: чуть выше фона, без резких пиков */
const FV={vert:.5,belt:.42,jump:.6,ko:.4,fall:.8,land:.33,open:.42,engine:.13,leave:.3,lamps:1.3,rise:.36,flash:.36,shine:.6,turn:.7,dark:.6,crown:.45,token:.7,build:.4,salute:1.4};
const play=(c,o,k,t,n)=>{const g=c.createGain();g.gain.value=FV[k]||1;g.connect(o);FX[k](c,g,t,n)};
const ev=(c,o,s,t)=>{const[k,f,,v]=s.e;EV[k](c,o,f[Math.random()*f.length|0],v,t)};
/* собрать сцену в любом контексте: и для звука, и для проверки громкости */
function scene(c,id,out){const s=SC[id],m=c.createGain(),vo=c.createGain(),st=[];vo.gain.value=s.v;m.connect(vo).connect(out);
 {const[ty,f,q,v,br]=s.n,a=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),d=c.createGain();a.buffer=noise(c);a.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.value=v*(1-br/2);l.frequency.value=.09;d.gain.value=v*br/2;l.connect(d).connect(g.gain);a.connect(b).connect(g).connect(m);a.start();l.start();st.push(a,l)}
 {const[fs,w,cut,v]=s.d,b=c.createBiquadFilter();b.type='lowpass';b.frequency.value=cut;b.connect(m);fs.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),d=c.createGain();o.type=w;o.frequency.value=f;o.detune.value=(i%2?4:-4);g.gain.value=v*.6/Math.sqrt(fs.length);l.frequency.value=.05+i*.023;d.gain.value=v*.4/Math.sqrt(fs.length);l.connect(d).connect(g.gain);o.connect(g).connect(b);o.start();l.start();st.push(o,l)})}
 return{m,s,stop(t){st.forEach(x=>x.stop(t))}}}
let fxo=null,c=null,bus=null,out=null,lvl=1,cur=null,id='',iv=0;
const make=()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;c=new AC();bus=c.createDynamicsCompressor();bus.threshold.value=-24;bus.ratio.value=6;out=c.createGain();out.gain.value=lvl;bus.connect(out).connect(c.destination);return true};
const plan=()=>{clearTimeout(iv);if(!cur)return;const p=cur.s.e[2];iv=setTimeout(()=>{if(cur&&c.state==='running'&&!document.hidden)ev(c,cur.m,cur.s,c.currentTime+.02);plan()},p*(500+Math.random()*1000))};
function kill(){clearTimeout(iv);if(!cur)return;const t=c.currentTime,o=cur;cur=null;o.m.gain.cancelScheduledValues(t);o.m.gain.setTargetAtTime(0,t,.25);o.stop(t+1.6);setTimeout(()=>o.m.disconnect(),2200)}
function go(){if(!id||cur||document.hidden)return;if(!c&&!(navigator.userActivation?navigator.userActivation.hasBeenActive:0))return;if(!c&&!make())return;c.resume();cur=scene(c,id,bus);cur.id=id;cur.m.gain.value=0;cur.m.gain.setTargetAtTime(1,c.currentTime,.7);plan()}
const wake=()=>{if(!id)return;if(c&&c.state!=='running')c.resume();go()};
addEventListener('pointerup',wake);addEventListener('keydown',wake);
document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden)c.suspend();else if(id){c.resume();go()}});
return{SC,scene,ev,FX,play,get on(){return cur?cur.id:''},
 fx(k,d=0,n){if(!cur||!c||c.state!=='running'||document.hidden)return;if(!fxo){fxo=c.createGain();fxo.connect(bus)}play(c,fxo,k,c.currentTime+.01+d,n)},
 /* сменился товар или раздел: прошлые звуки сцены быстро уходят */
 hush(){if(!fxo)return;const o=fxo;fxo=null;o.gain.setTargetAtTime(0,c.currentTime,.06);setTimeout(()=>o.disconnect(),600)},
 vol(v){lvl=v;if(out)out.gain.setTargetAtTime(v,c.currentTime,.05)},
 set(v){v=SC[v]?v:'';if(v===id)return;id=v;if(cur)kill();if(v)go()},
 /* тихий шорох при перелистывании, чуть теплее при добавлении в корзину */
 tap(add){if(!cur||c.state!=='running')return;const t=c.currentTime,g=env(c,cur.m,t,.03,.06,.22);nz(c,g,t,.3,'bandpass',add?700:1300,.8);if(add){osc(c,env(c,cur.m,t,.01,.05,.5),523.3,t,.6);osc(c,env(c,cur.m,t+.09,.01,.045,.6),784,t+.09,.8)}}}
})();
