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
const ev=(c,o,s,t)=>{const[k,f,,v]=s.e;EV[k](c,o,f[Math.random()*f.length|0],v,t)};
/* собрать сцену в любом контексте: и для звука, и для проверки громкости */
function scene(c,id,out){const s=SC[id],m=c.createGain(),vo=c.createGain(),st=[];vo.gain.value=s.v;m.connect(vo).connect(out);
 {const[ty,f,q,v,br]=s.n,a=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),d=c.createGain();a.buffer=noise(c);a.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.value=v*(1-br/2);l.frequency.value=.09;d.gain.value=v*br/2;l.connect(d).connect(g.gain);a.connect(b).connect(g).connect(m);a.start();l.start();st.push(a,l)}
 {const[fs,w,cut,v]=s.d,b=c.createBiquadFilter();b.type='lowpass';b.frequency.value=cut;b.connect(m);fs.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),d=c.createGain();o.type=w;o.frequency.value=f;o.detune.value=(i%2?4:-4);g.gain.value=v*.6/Math.sqrt(fs.length);l.frequency.value=.05+i*.023;d.gain.value=v*.4/Math.sqrt(fs.length);l.connect(d).connect(g.gain);o.connect(g).connect(b);o.start();l.start();st.push(o,l)})}
 return{m,s,stop(t){st.forEach(x=>x.stop(t))}}}
let c=null,bus=null,out=null,lvl=1,cur=null,id='',iv=0;
const make=()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;c=new AC();bus=c.createDynamicsCompressor();bus.threshold.value=-24;bus.ratio.value=6;out=c.createGain();out.gain.value=lvl;bus.connect(out).connect(c.destination);return true};
const plan=()=>{clearTimeout(iv);if(!cur)return;const p=cur.s.e[2];iv=setTimeout(()=>{if(cur&&c.state==='running'&&!document.hidden)ev(c,cur.m,cur.s,c.currentTime+.02);plan()},p*(500+Math.random()*1000))};
function kill(){clearTimeout(iv);if(!cur)return;const t=c.currentTime,o=cur;cur=null;o.m.gain.cancelScheduledValues(t);o.m.gain.setTargetAtTime(0,t,.25);o.stop(t+1.6);setTimeout(()=>o.m.disconnect(),2200)}
function go(){if(!id||cur||document.hidden)return;if(!c&&!(navigator.userActivation?navigator.userActivation.hasBeenActive:0))return;if(!c&&!make())return;c.resume();cur=scene(c,id,bus);cur.id=id;cur.m.gain.value=0;cur.m.gain.setTargetAtTime(1,c.currentTime,.7);plan()}
const wake=()=>{if(!id)return;if(c&&c.state!=='running')c.resume();go()};
addEventListener('pointerup',wake);addEventListener('keydown',wake);
document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden)c.suspend();else if(id){c.resume();go()}});
return{SC,scene,ev,get on(){return cur?cur.id:''},
 vol(v){lvl=v;if(out)out.gain.setTargetAtTime(v,c.currentTime,.05)},
 set(v){v=SC[v]?v:'';if(v===id)return;id=v;if(cur)kill();if(v)go()},
 /* тихий шорох при перелистывании, чуть теплее при добавлении в корзину */
 tap(add){if(!cur||c.state!=='running')return;const t=c.currentTime,g=env(c,cur.m,t,.03,.06,.22);nz(c,g,t,.3,'bandpass',add?700:1300,.8);if(add){osc(c,env(c,cur.m,t,.01,.05,.5),523.3,t,.6);osc(c,env(c,cur.m,t+.09,.01,.045,.6),784,t+.09,.8)}}}
})();
