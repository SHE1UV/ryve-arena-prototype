/* Курица для раздела ПП: одна героиня на все количества.
   10 000–90 000: звёзды по одной; от 100 000: огонь, жар и уголь; 1 000 000: рассыпается в пепел, собирается из искр и получает корону.
   Рисунок и движение взяты из ролика pp-rebirth; здесь облик (звёзды, жар) отвязан от времени, чтобы его можно было менять выбором товара.
   Hen(canvas).set(тысяч ПП, сразу ли); .tick(dt) рисует кадр */
window.Hen=(()=>{
'use strict';

function drawFire(c,t,stage,front){
  if(stage<=0 || (front&&stage<=4.03)) return;
  const {sin,cos,min,max,PI}=Math, clamp=x=>max(0,min(1,x)), s=(l,h)=>{const a=clamp((stage-l)/(h-l));return a*a*(3-2*a)}, late=s(7,8.05), ash=s(8,9), lift=s(4,5), blaze=s(6,7);
  const a0=c.globalAlpha;
  c.save();
  function fade(k){c.globalAlpha=a0*k}
  function tint(a,b,k){return 'rgb('+[16,8,0].map(n=>Math.round((a>>n&255)*(1-k)+(b>>n&255)*k)).join(',')+')'}
  function grad(y,b,...list){const g=c.createLinearGradient(0,y,0,b);list.forEach((v,i)=>g.addColorStop(i/(list.length-1),v));return g}
  const cache=drawFire.paths||(drawFire.paths=new Map());
  let phase=0,mode=0,amp=1;
  function paint(d,color,edge){
    let p=cache.get(d);
    if(!p){
      p=d.trim().split(/(?=[MQCLZ])/).map(a=>[a[0],...a.slice(1).trim().split(/\s+/).map(Number)]);cache.set(d,p)
    }
    c.beginPath();
    for(const a of p){
      const o=a[0];if(o==='Z'){c.closePath();continue}
      const pts=[];
      for(let i=1;i<a.length;i+=2){
        let x=a[i],y=a[i+1];
        const e=(front?clamp((145-y)/34):clamp((139-y)/65)),sf=amp*e,
        r=x*.184+y*.071+phase,tt=mode===2?3.5:6.25;
        if(mode===1){
          const narrow=1-s(2,3);
          if(x<77) {
            if(mode===1&&x<18&&y===61)y-=narrow*9;
            else if(x>=18||y<55)y+=narrow*clamp((80-x)*.04)*clamp((93-y)/56)*53;
            if(x===12&&y===84)y-=narrow*18;
            if(x===26&&y===78)y+=narrow*6;
          }
          if(x>90&&x<107&&y<50)y+=narrow*25;
          if(x<77) y-=clamp((80-y)/33)*s(3,4)*2;
        }
        if(front&&mode!==3)y+=(146-y)*.57*ash;
        x+=sf*(1.9*sin(r+tt*t)+1.2*sin(x*.081-y*.095+tt*.73*t+.5));
        y+=sf*(3*sin(x*.23+y*.052+t*tt*.9+phase)+1.8*cos(.09*x-y*.14+t*tt*1.35));
        pts.push(x,y)
      }
      if(o==='M')c.moveTo(...pts);else if(o==='L')c.lineTo(...pts);else if(o==='Q')c.quadraticCurveTo(...pts);else c.bezierCurveTo(...pts)
    }
    c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=.9;c.lineJoin='round';c.stroke()}
  }
  function flick(x,y,w,h,k,color,lean){
    if(k<.005)return;
    const j=x*.17+y*.24,v=sin(6*t+j),q=cos(5*t-j),dx=(1-k)*1.3;
    c.save();c.translate(x+1.6*v+dx,y+2*q-(1-k)*6);c.scale(w*k*(1+.1*q),h*k*(1+.075*v));c.rotate(lean+.11*v);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-1.6,.01,-.74,-.45,.12+.5*v,-1);c.bezierCurveTo(-.11,-.57,1.66,-.05,0,0);c.fillStyle=color;c.fill();c.restore()
  }
  if(!front){
    const first=s(.02,.99)*(1-s(1.02,1.84)),ring=s(1.16,2)*(1-lift);
    if(first>0){
      fade(first);phase=.52;amp=.7;
      paint('M21 112 C4 108 11 80 22 58 C26 70 17 74 28 87 L31 106 Z',grad(60,102,'#ed6e21','#ff9530','#f7993b'));
      paint('M20 111 Q8 103 18 79 Q18 93 23 95 L29 102 Z','#ffbe55');
      flick(122,73,9,38,s(0,1.3)+.125,'#ef7f29',-.1)
    }
    if(ring>0){
      c.save();const h=s(1.15,2);c.translate(76,132);c.scale(.75+.25*h,.28+.72*h);c.translate(-76,-132);
      fade(ring);mode=1;amp=.86;phase=.33;
      const rust=s(3,4);
      paint('M34 140 C4 128 -3 96 12 61 C12 84 26 78 22 62 Q17 45 34 29 C29 50 51 42 51 19 Q59 31 65 50 L93 64 Q95 40 99 24 C108 49 112 58 112 19 C130 38 130 44 129 61 Q132 83 140 56 C154 75 158 116 127 136 Q76 144 34 140Z',grad(26,138,tint(0xff5905,0xa9340d,rust),tint(0xfa5102,0xbc380b,rust),'#f7710a'));
      fade(ring*(.5+.5*s(2,3)));paint('M31 136 Q2 122 14 80 C20 98 32 68 29 44 Q44 67 51 33 L87 69 Q102 43 102 37 C107 62 114 50 116 37 Q127 49 125 71 Q128 94 141 75 Q158 115 126 134 Z',grad(34,105,'#ff8b0d','#ffae14','#ffc639'));
      fade(ring*(.2+.8*s(2,3)));paint('M31 135 Q7 117 15 96 Q22 110 35 62 L42 81 L100 57 Q106 77 115 52 C112 75 123 67 124 90 Q135 105 141 87 Q150 114 123 132 Z','#ffe36b');
      mode=0;fade(ring);
      flick(22+16*s(2,3),48-22*s(2,3),4.4,22,h,grad(-1,0,'#ff680a',tint(0xff9b0a,0xb33508,rust)),.08);
      flick(14,56,3.8,17,s(2.15,3.1),'#ff8709',-.04);
      flick(113,28,4,19,s(3,4),'#f55606',-.08);
      c.restore()
    }
    if(lift>0&&late<1){
      amp=1;phase=1.1;mode=0;
      const k=lift*(1-late);
      fade(k*s(5,6));
      const outer=tint(0xd67e63,0xffac20,blaze);
      paint('M33 143 Q15 143 9 119 Q20 135 20 123 Q3 103 5 91 L14 103 Q4 85 12 67 Q9 82 19 84 Q13 62 24 48 Q18 65 26 61 Q25 40 39 36 Q53 25 49 14 L61 30 L90 40 Q105 26 107 17 Q109 33 120 33 Q124 32 124 23 Q134 37 129 54 Q133 66 144 51 Q149 62 141 74 Q150 67 149 77 Q143 83 147 91 Q146 116 131 130 Z',outer);
      fade(k);
      paint('M34 143 C21 140 12 133 11 102 L19 113 C10 90 23 86 22 67 Q26 74 24 82 C36 73 23 63 36 42 Q33 51 38 56 C36 39 60 41 54 18 Q61 22 60 29 Q72 18 67 5 Q76 6 84 17 L81 7 C99 8 96 26 101 31 Q103 26 106 21 Q101 40 112 42 L120 56 Q127 44 118 36 Q133 41 130 76 Q136 63 139 63 Q133 85 143 95 L148 84 Q149 104 139 121 L147 113 Q144 132 122 141 Z',grad(5,135,tint(0x9b320f,0xaf310a,blaze),tint(0x9d310b,0xff770c,blaze),tint(0x90270d,0xf64e01,blaze)));
      fade(k*(.65+.35*blaze));
      paint('M28 119 Q27 89 21 86 Q13 81 20 58 Q20 71 26 70 Q23 58 34 48 Q33 64 41 58 L62 75 L117 59 Q120 39 107 28 Q123 34 117 70 Q135 61 132 50 Q140 71 132 83 Q145 86 140 107 L132 131 Z',tint(0xff8127,0xff9d12,blaze));
      fade(k);phase=.8;
      paint('M30 139 Q16 133 15 116 Q19 126 24 123 Q17 116 20 104 Q26 116 29 117 C19 103 23 91 30 80 Q28 94 35 89 C27 74 43 59 40 52 Q45 57 42 64 C52 46 49 43 59 34 L56 41 Q71 30 79 16 L77 29 L87 26 Q94 37 92 17 Q104 40 99 46 L104 38 Q101 52 107 54 Q110 68 116 49 Q123 58 115 73 L123 61 Q119 75 125 85 L132 77 Q134 102 139 96 Q141 111 132 126 L140 117 Q136 133 123 139 Z',grad(15,136,tint(0xffda30,0xffce34,blaze),'#ffea64',tint(0xffcc11,0xffb211,blaze)));
      flick(46,32,1.5,8,1,'#ffbf2c',.4);flick(26,60,2.4,11,1,tint(0xab3611,0xffdb46,blaze),-.27);
      flick(112,35,1.7,7,1,'#ffe273',.1);flick(140,67,1.4,7,1,outer,.28);
      flick(87,19,1.7,11,blaze,'#ffac24',-.3);
    }
    if(late>0){
      phase=1.3;mode=2;amp=.9;fade(late);
      paint('M32 143 Q8 143 6 117 Q0 104 11 81 C15 67 2 58 24 44 Q16 53 24 59 Q39 60 35 43 Q25 23 46 11 Q42 20 51 30 Q59 37 64 25 Q65 17 78 14 L71 8 Q98 5 98 24 Q98 40 107 36 Q114 32 107 27 Q132 32 126 51 Q123 58 131 63 Q138 67 137 76 Q140 84 146 92 Q159 121 130 144Z',grad(7,141,'#77503a','#bb621f','#d8631e','#eb3d06'));
      fade(late*(1-ash));phase=1.6;
      paint('M22 135 L11 132 Q13 121 3 107 L14 115 L12 79 C22 85 20 103 33 108 L48 137Z',grad(76,139,'#f0650b','#b31708'));
      paint('M114 88 C122 74 108 65 120 53 Q124 46 118 40 Q126 26 119 21 Q132 26 125 40 Q132 50 130 62 Q147 77 137 93 Z','#6c41339c');
    }
    if(lift>0){
      const n=18;
      for(let i=0;i<n;i++){
        const w=t*(.51+(i%6)*.057)+i*.3819,v=w-Math.floor(w),x=i%2?7+13*sin(i*1.45):139+10*cos(i*.83),y=93-85*v+12*sin(i*3.23);
        const r=.55+(i%5)*.24;
        fade(lift*sin(PI*v)**2*(.9-.81*ash));
        c.beginPath();c.ellipse(x+3*sin(i+t*2.7),y,r*.58,r*(1+.9*blaze),.39*sin(i+t*4),0,2*PI);c.fillStyle=i%3?'#ffc348':'#ff7935';c.fill()
      }
    }
  }else{
    const k=s(4.03,5);
    c.translate(76,144);c.scale(.91+.09*k,.095+.905*k);c.translate(-76,-144);
    phase=.7;amp=.79;fade(k*(1-.95*ash));
    const red=tint(0x560501,0x2d0b03,ash);
    paint('M81 145 Q78 142 86 133 L89 128 L92 132 C94 123 108 120 111 111 Q115 115 114 124 L119 121 L118 127 Q131 117 125 101 Q139 115 128 131 L143 122 Q138 149 81 145Z',grad(110,145,red,tint(0x9e1705,0x540401,late),tint(0xe84809,0x4d0000,late),red),red);
    paint('M82 145 Q35 151 25 142 L21 132 Q33 139 38 138 Q32 130 36 120 L41 124 Q38 118 47 108 Q48 122 58 126 L60 117 Q61 124 72 135 L76 139 Q73 133 79 129 Q78 136 82 145Z',grad(110,145,tint(0x620101,0x450402,late),red),red);
    phase=1.22;amp=.63;fade(k*(1-ash));
    const sh=blaze*(1-late);
    if(sh>0){
      fade(k*sh);
      paint('M83 146 L90 134 L91 139 C101 132 109 127 111 118 L114 131 L118 125 Q120 129 119 132 Q126 124 127 116 Q131 127 124 138 L135 134 Q122 147 83 146 Z','#fb700f');
    }
    fade(k*(1-ash));
    paint('M43 136 L47 138 Q43 132 47 127 Q52 135 55 136 L56 132 Q64 142 61 144 Q48 145 43 136 Z','#ffcc3e');
    paint('M98 142 Q103 139 106 133 Q107 143 98 142Z M111 142 Q118 138 121 134 L119 140 L127 137 Q124 142 111 142Z','#ffd045');
    fade(k*(1-late));
    paint('M43 138 Q40 132 42 129 L45 133 Q44 128 47 122 Q54 133 59 136 L58 132 L65 142 Q58 144 54 143 Q57 140 49 136 L50 141 Z','#ff840ec0');
    fade(k*ash);mode=3;
    paint('M18 127 Q5 126 12 103 Q13 119 17 120 L16 116Z M144 126 L145 119 L146 121 Z M146 113 L149 110 L148 115 Z M18 129 L16 132 L14 127Z','#271b18')
  }
  c.restore()
}

const {sin,cos,PI:pi,exp,min,max,sqrt,abs}=Math;
const clamp=x=>min(1,max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),smooth=(a,b,x)=>ease((x-a)/(b-a)),bump=x=>exp(-x*x);
const mix=(a,b,p)=>'rgb('+[16,8,0].map(n=>Math.round((a>>n&255)*(1-p)+(b>>n&255)*p)).join(',')+')';
const paths=new Map();
// Slightly longer lid and return gestures. Continuous velocity at every key.
function hen(c,imgs,o){
const time=o.F||0,pose=o.bo?1:undefined;
const main=c;let layer;function layerStart(){layer=hen.layer;if(!layer||layer.width!==main.canvas.width)layer=hen.layer=typeof document==="undefined"?createCanvas(main.canvas.width,main.canvas.width):document.createElement("canvas");if(layer.width!==main.canvas.width)layer.width=layer.height=main.canvas.width;c=layer.getContext("2d");c.save();let r=layer.width/180;c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,180,180);c.translate(13.5,13.5);c.lineJoin=c.lineCap="round"}
function layerEnd(k){c.restore();c=main;c.save();c.globalAlpha=k;c.drawImage(layer,-13.5,-13.5,180,180);c.restore()}
const t=o.m,e=.3+((t%11.55)+11.55)%11.55;
c.save();c.clearRect(0,0,180,180);c.translate(13.5,13.5);if(o.hy||o.sq){const q=o.sq||0;c.translate(76,144-(o.hy||0));c.scale(1+q*.8,1-q);c.translate(-76,-144)}c.lineJoin=c.lineCap='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
const save=()=>c.save(),pop=()=>c.restore(),move=(x,y)=>c.translate(x,y),turn=x=>c.rotate(x),scale=(x,y=x)=>c.scale(x,y),alpha=x=>c.globalAlpha*=clamp(x);
const black='#10090a';
function shape(d,fill,w=0,line=black){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size<750)paths.set(d,p)}if(fill){c.fillStyle=fill;c.fill(p)}if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}return p}
function edge(d,w=1,col=black){shape(d,null,w,col)}
function oval(x,y,rx,ry,col,w=0,r=0,line=black){c.beginPath();c.ellipse(x,y,rx,ry,r,0,pi*2);if(col){c.fillStyle=col;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke()}}
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
function light(x,y,R,...colors){let g=c.createRadialGradient(x,y,0,x,y,R);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
function shine(x,y,r,A=0){if(r<.01)return;save();move(x,y);turn(A);scale(r);shape('M0 -1 Q.06 -.07 .83 0 Q.06 .07 0 1 Q-.06 .07 -.83 0 Q-.06 -.07 0 -1','#fffadc');pop()}
const stage=time>=14.5?0:o.st;
const toast=smooth(4.85,6.1,stage),scorch=smooth(6.89,8.08,stage),coal=smooth(8.12,9,stage),iris=smooth(5.1,5.9,stage)*(1-smooth(6.08,6.86,stage)),red=smooth(6,7,stage),small=smooth(4,5,stage)*(1-smooth(7,8,stage)),blaze=smooth(2,5,stage);
const ash=mix(0x3c2927,0x382f2a,coal),bodyColor=grad(50,46,49,143,mix(0xffa500,0x362827,scorch),mix(0xff9d00,0x342525,scorch),mix(0xff9307,0x3c3028,scorch),mix(0xff7c12,0x332722,scorch));
const down=0,push=0,knock=0;

function strokeAt(s){
 const events=[[ -.256,.164,.225,.48],[1.49,.4,.45,.72],[2.98,.49,.5,.21],[3.77,.34,.42,.49],[4.96,.28,.41,.81],[5.61,.3,.44,.36],[6.88,.43,.47,.63],[8.46,.39,.45,.42],[9.78,.44,.42,.24],[10.49,.31,.42,.36],[11.19,.47,.46,.17],[12.29,.34,.4,.32]];
 let v=.015+.015*sin(4.5*s-.19);
 for(let [b,l,r,a] of events){let p=(s-b)/(s<b?l:r);if(abs(p)<1)v+=a*(.5+.5*cos(pi*p))**1.36}return v
}
let flap=strokeAt(e)+(o.fl||0),farFlap=strokeAt(e-.064)+(o.fl||0)*.9,drag=strokeAt(e-.091)-flap;
let blink=0;for(let b of [.87,2.24,2.65,4.46,6.12,7.53,8.43,9.71,10.48,11.53]){
 let x=e-b;blink=max(blink,smooth(-.132,-.013,x)*(1-smooth(.019,.213,x)))
}
blink*=1-coal;blink=max(blink,time>=14.5?1-smooth(17.15,17.5,time):0);
const glance=(b,w=.43)=>bump((e-b)/w);
const alert=glance(4.98,.34)+glance(8.95,.45)*.53+glance(11.04,.24)*.74;
const crane=(glance(1.13)-.82*glance(2.94)+.98*glance(4.86)-glance(5.62)+.48*glance(6.88)-glance(10.82,.33))*(1-smooth(11.3,11.67,e));
let breath=sin(t*3.93+.36*sin(t*1.52)),hop=0;
for(let [b,w,h] of [[1.56,.35,5],[4.99,.39,8],[6.97,.41,5],[8.53,.34,4],[9.87,.32,3]])hop+=h*bump((e-b)/w)-1.9*bump((e-b+w*1.6)/.2);
function stars(front){const P=o.Ps;
/* звёзды стоят дугой над головой, как на исходных рисунках, и чуть покачиваются */
if(front)return;const AN=[42,-42,62,-62,82,-82,102,-102,-120];
for(let j=0;j<9;j++){const an=AN[j]*pi/180,x=76+(j===8?80:74)*sin(an),y=74-66*cos(an),r=9.2;
 const p=smooth(j*.515-.34,j*.515+.074,P), q=smooth(4.21+.026*j,4.91+.023*j,P);
 let k=p*(1+.117*sin(pi*p)**2)*(1-q);
 if(k<.0005)continue;
 const side=x>76?1:-1, th=t*3.13+j*.83, far=(1-p)*.55;
 const xr=x+(x-76)*far+(76-x)*q, yr=y+(y-71)*far+1.1*cos(th)+(104-y)*q;
 save();move(xr,yr);turn(-.015+.065*sin(t*4+j*.78)+.64*(1-p)+side*2.6*q);
 scale(k*r*(1+.04*cos(th)),k*r*(1-.04*cos(th)));
 let sp=shape('M0 -1 L.293 -.378 L.979 -.302 L.477 .19 L.606 .812 L0 .5 L-.627 .83 L-.49 .159 L-.98 -.317 L-.288 -.38 Z',grad(0,-1,0,1,'#fff8cd',mix(0xfff17d,0xffb330,q),mix(0xffe471,0xff6109,q)),.144);
 shape('M-.81 -.29 L-.21 -.31 L.02 -.86 L.08 -.47 L-.03 -.23Z','#fffbe7');
 save();c.clip(sp);move(-1.6+3.3*(.5+.5*sin(th*.83)),0);turn(.45);shape('M-.18 -2 H.19 V2 H-.18Z','#fffde375');pop();pop();
 shine(xr+7,yr-6,5*sin(pi*p)**2+2*k*max(0,sin(th))**8,t*.38);
 if(q>0){for(let h=0;h<3;h++){let a=q*5.2+h*2.1;shine(xr+cos(a)*8,yr+sin(a)*10,2.1*sin(pi*q)**2,a)}}
 }
}

const blend=stage<4?smooth(0,1.3,stage):stage-3;
const frame=Math.min(6,Math.floor(blend)),fraction=blend-frame;
// In the left half the wing and face are lifted from their resting positions.
// On the right each part can be sampled at its original registration.
function texture(x,y,w,h,strength,base=false){
 let u=(base?0:459)+x*3,v=frame*459+y*3;
 save();alpha(strength);c.drawImage(imgs[0],u,v,w*3,h*3,x,y,w,h);
 if(fraction>.0002&&frame<6){alpha(fraction);c.drawImage(imgs[0],u,v+459,w*3,h*3,x,y,w,h)}
 pop()
}
function stains(){
 texture(20,19,130,128,.69+.26*toast,true);
save();alpha(1-.8*scorch);
shape('M25 121 Q24 111 38 76 Q31 98 27 123 Q28 137 36 144 Q24 138 25 121Z',grad(25,112,30,113,'#ffffdaf5','#ffdfa624'));
shape('M116 88 C127 98 132 89 136 77 Q142 87 138 95 L142 90 L144 98 L141 104 L139 98 L136 99 L133 97 L133 92 Q124 95 116 88Z',grad(134,81,135,102,'#6a4228','#8e5c27','#ae711f00'));
pop();
 if(stage<7.15)return;
 save();alpha(smooth(7.15,8.77,stage));
 for(let [x,y,s] of [[37,100,1.1],[44,85,.68],[56,105,.83],[62,123,.83],[76,100,.88],[112,79,.65],[120,111,.76],[114,118,.56],[53,132,.83]]){
  let k=(.5+.5*cos(t*4.5+x*.43))**2;save();alpha(.65*k);oval(x,y,5*s,5*s,light(x,y,5*s,'#fe7828','#ff400640','#ff440000'));oval(x,y,s*.74,1.3*s,'#ff9944',0,-.3);pop()
 }
 pop()
}
function eyeTarget(a,b){return smooth(a-.025,a+.18,e)*(1-smooth(b,b+.226,e))}
function focusWeight(t){return Math.min(1,eyeTarget(.96,1.56)+eyeTarget(4.66,5.13)+eyeTarget(2.71,3.17)+eyeTarget(5.38,5.83)+eyeTarget(10.61,10.87)+eyeTarget(11.02,11.4)+eyeTarget(6.35,6.65))*(1-iris)}
function eye(x,y,r,rx,ry,right){
save();move(x,y);turn(r);scale(1+.075*alert,1+.11*alert);let side=right?1:-1;
let col=mix(0xe48020,0x3a2f28,scorch);
oval(0,1.5,rx+.2,ry+1.1,'#59200977');
edge('M-6 13 Q-1 16 6 13.7',.96,'#2a110cad');
oval(0,0,rx,ry,col);
save();c.beginPath();c.ellipse(0,0,rx,ry,0,0,pi*2);c.clip();
let a=ry*1.05*(1-blink),b=3.6*blink;
c.beginPath();c.moveTo(-13,-a);c.quadraticCurveTo(0,-a+b,13,-a);c.lineTo(13,a);c.quadraticCurveTo(0,a+b,-13,a);c.closePath();c.clip();
oval(0,0,rx+.4,ry+.4,grad(-4,-9,3,14,mix(0xffffff,0xefd1bb,scorch),mix(0xffffff,0xf4d1ba,scorch),mix(0xe8e5e3,0xbc8e7c,scorch)));
if(red>0){save();alpha(red*.71);for(let n=0;n<11;n++){save();turn(n*.571+side*.13);scale(.84+.16*abs(sin(n*9)),.98+.11*cos(n*4));edge('M0 13 L-.7 10 L.4 8.6 L-.2 6.8 M.4 8.6 L1.7 8.2',.46,'#9b4944');pop()}pop()}

const rightUp=eyeTarget(.96,1.56)+eyeTarget(4.66,5.13),leftUp=eyeTarget(2.71,3.17),leftDown=eyeTarget(5.38,5.83)+eyeTarget(10.61,10.87),rightDown=eyeTarget(11.02,11.4)+eyeTarget(6.35,6.65);
const focus=Math.min(1,rightUp+leftUp+leftDown+rightDown)*(1-iris);
let look=4.25*(rightUp+rightDown-leftUp-leftDown)*(1-iris);
const lw=(o.lw||0)*(1-iris)*(1-coal),gx=side*(4.26-3.54*iris)*(1-.93*focus)+look+.15*sin(t*4.8),gy=(-side*.82-.45)*(1-focus)+.3*sin(t*2.8)+4.0*(leftDown+rightDown)-4.5*(rightUp+leftUp);turn(-r);move(gx+((o.lx||0)*4.3+side*.5-gx)*lw,gy+((o.ly||0)*4.4-gy)*lw);
let R=1.63+iris*5.15+red*1.12-.29*alert;
oval(0,0,R,R*1.1,'#0c0907');
oval(-.48,-.77,.44,.49,'#fff9');if(iris+red>0){save();alpha(min(1,iris+red*.68));oval(0,0,R*.94,R*1.01,grad(0,-R,0,R,'#261412','#6f3d16',mix(0xfcb94f,0x612512,red)));oval(0,-R*.13,R*.64,R*.69,'#1b0e09');oval(-.33*R,-.4*R,.315*R,.315*R,'#fff');oval(.48*R,.28*R,.128*R,.128*R,'#ffe9b7');pop()}pop();
if(blink>.003){save();alpha(min(1,blink*5));let w=rx*sqrt(1-(1-blink)**2);c.beginPath();c.moveTo(-w,-a);c.quadraticCurveTo(0,b-a,w,-a);c.lineWidth=1.52;c.strokeStyle=black;c.stroke();pop()}
if(coal){save();alpha(coal);oval(0,0,rx,ry,grad(-5,-10,6,12,'#151310','#302724','#4b3732'));oval(1,-.4,rx*.74,ry*.72,right?grad(0,-9,0,9,'#0c0806','#351d17'):ash,1.16);edge('M-5 10 Q0 13 5 10',.7,'#785642');pop()}

const target=clamp(max(focusWeight(t),o.lw||0));
save();
c.beginPath();c.ellipse(0,0,rx-.6,ry-.64,0,0,pi*2);c.clip();turn(-r);move(-x,-y);
texture(x-14,y-15,28,30,(1-blink)**4*(.29+.27*toast+.16*iris)*(1-target*.999)*(.15+.85*(2*fraction-1)**6));
pop();oval(0,0,rx,ry,null,1.98+.57*toast);pop()
}
function wing(){
save();move(102,91);turn(-flap*1.33-.046*sin(t*3.52)-.13*drag);scale(1-.095*flap,1+.043*flap);c.transform(1,.15*drag,-.14*drag,1,0,0);move(-102,-91);
const p='M92.6 86.6 C91.4 98 82 104 77.3 110.6 Q73.6 117.1 82.4 114.9 Q74.8 122.8 86.4 121.3 Q84 127.5 96.6 120 C105 114 111.2 104 110.4 94.6';
save();move(0,2.3);shape('M76 111 Q79 136 101 118 Q111 106 111 97 Q99 117 81 110Z','#6c20084d');pop();
save();let w=shape(p,grad(102,89,85,124,mix(0xff9d00,0x392826,scorch),mix(0xff9801,0x392827,scorch),mix(0xff9504,0x59311b,scorch),mix(0xab7542,0x332621,scorch)));c.clip(w);
shape('M74 112 L84 110 L85 116 L89 115 L88 119 L95 117 L89 126 L73 124Z',grad(76,110,93,123,'#503928bb','#82533544'));
shape('M94 87 Q96 96 79 113 L76 114 L84 99Z','#fff7ccbf');
if(toast){save();alpha(toast);shape('M92 101 L101 95 L98 106 L90 111 L94 105 L88 106Z M105 96 L109 103 L102 113 L99 108Z',mix(0xab4810,0x150f0e,scorch));pop()}
if(coal){save();alpha(coal);shape('M69 87 H117 V126 H66Z',grad(78,93,98,118,'#40352d','#362a26','#160f10'));edge('M78 109 L86 108 L91 99 L98 98 L102 91',1);edge('M85 106 L90 101 M98 110 L101 107',1,'#ef713f');pop()}texture(72,85,41,41,.70+.13*toast);pop();
shape('M92.7 85.4 C91.3 96.4 82 103 77.1 109.7 Q72.5 116.9 79 116.6 Q75.5 123 83.8 123 Q85 128.7 97.4 121 C107 113.8 112.6 102 110.4 94.4 C109.4 108.4 96.7 121.7 86.6 122.8 Q87.1 121 91.8 118.1 C84.9 121.3 74.4 123.6 84.4 113.9 Q72.1 116.8 80.9 108 C88.3 100.5 93.8 93.3 92.7 85.4Z',black);pop()
}
/* пиксельные очки: от 100 000 до 400 000. Опускаются сверху и садятся на глаза */
function specs(){const g=clamp(o.gl),q=1-(1-g)*(1-g),u=4.06;save();alpha(g*4);move(70.4,55.6-46*(1-q));turn(-.08);move(-12*u,-2.9*u);
const b=(x,y,w,f='#08090b')=>{c.fillStyle=f;c.fillRect(x*u-.06,y*u-.06,w*u+.12,u+.12)};b(0,0,26.5);b(25.5,1,1);
for(const n of[0,13]){b(n,1,11.5);b(n,2,11.5);b(n+1,3,10);b(n+2,4,8.2);b(n+3,5,6.2);for(const[x,y]of[[1,1],[3,1],[2,2],[4,2],[3,3],[5,3],[4,4]])b(n+x,y,1,'#fff')}pop()}
/* корона на миллион: сидит на гребне и качается вместе с головой */
function crown(){save();alpha(o.cr*4);move(73+crane*1.15,39.5-1.14*alert-(o.cy||0));turn(.07+.02*sin(t*4.8));scale(.0635);move(-487,-585);
for(const d of['M300 285 L262 262 Q288 190 268 150 L304 150 Q316 214 392 262 L380 300Z','M690 285 L728 262 Q700 190 714 150 L676 150 Q664 214 598 262 L610 300Z'])shape(d,'#a8641f',26);oval(284,146,30,30,'#b87326',22);oval(692,142,30,30,'#b87326',22);
const M='M190 480 L176 330 L128 170 L156 160 Q214 292 312 302 Q420 296 468 96 L506 96 Q556 296 660 302 Q762 292 822 160 L848 172 L800 330 L786 480Z';
let b=shape(M,grad(180,0,800,0,'#f8c94a','#e2a03a','#ffe07a','#f3b830','#f0ad2c','#c98a26'),34);save();c.clip(b);shape('M190 480 L176 330 L128 170 L200 262 L268 482Z','#c9822a66');shape('M392 290 L420 290 L424 482 L396 482Z','#fff3a8cc');shape('M620 300 L800 260 L790 482 L600 482Z','#b9741f55');shape('M180 446 H800 V482 H180Z','#a8641f66');pop();c.lineWidth=16;c.strokeStyle='#120a08';c.stroke(b);
let q=shape('M190 480 Q487 520 786 480 L782 566 Q487 604 194 566Z',grad(190,0,786,0,'#e0a236','#ffe58a','#f4bb36','#b97a22'),30);save();c.clip(q);shape('M396 480 H424 V620 H396Z','#fff3a8cc');pop();
shape('M487 250 L548 312 L542 392 L487 440 L430 388 L428 312Z',grad(430,260,548,430,'#ff5a6e','#d8122c','#8c0a1e'),16);shape('M452 318 L486 274 L492 316 L456 346Z','#ffd9dc');
shape('M664 340 L694 386 L664 424 L640 386Z','#2f8f7a',12);shape('M308 344 L330 380 L308 416 L284 380Z','#2f8f7a',12);shape('M176 326 L206 356 L200 402 L172 372Z','#c4142c',14);shape('M800 326 L826 352 L808 408 L780 392Z','#c4142c',14);
oval(312,532,31,30,'#3f8f3a',13);oval(487,542,38,32,'#4f86c9',13);oval(650,534,29,28,'#3f8f3a',13);oval(476,528,10,7,'#cfe4ff');oval(302,520,9,7,'#c9f0bd');
for(const[x,y,r]of[[128,142,38],[487,52,42],[846,142,40]]){oval(x,y,r,r,'#ffdf72',22);oval(x-r*.28,y-r*.3,r*.34,r*.28,'#fff8cf')}
pop();save();shine(60,12,5*max(0,sin(t*1.7))**6,t*.3);pop()}
function bird(){bird0();if(o.cr>.002)crown()}
function bird0(){
save();move(76+1.85*small-1.9*coal+.44*sin(t*3.6),144-hop+1.24*small+.45*scorch-.78*coal-43*down);
scale((1-.107*small-.023*scorch-.008*breath)*(1-.17*down-.104*push+.019*knock), (1-.079*small+.034*scorch-.038*coal+.010*breath+.009*flap)*(1-.285*down-.306*push-.041*knock));
turn(.01*sin(t*3.04)+.019*flap-.01*drag-.045*down);move(-76,-144);
save();move(38,79);turn(farFlap*1.29-.052*sin(t*3.57));scale(.98-.096*farFlap,1+.058*farFlap);shape('M3 -6 Q-25 16 -17 34 Q-12 40 -10 32 Q-6 39 -5 30 Q1 35 1 23 L8 0Z',grad(-17,5,-11,35,mix(0xffba39,0x453636,scorch),mix(0xd0782a,0x211c1a,scorch),mix(0x71442d,0x1d1415,scorch)),2.2);edge('M-16 20 Q-12 11 -6 5',.82,'#ffc25288');pop();
let body=shape('M32 144.55 C14 131 30 98 39.9 68 Q45 43.8 65 26 C95 19.3 98 71 117 86.8 C125.7 94.4 128.1 92.4 135.9 77.3 Q140.9 84 138.3 95 L142 90.1 Q144 94 141.3 101.9 L144.2 97.4 Q150 124 126 144.5Z',bodyColor,2.55+.51*toast);
save();c.clip(body);
shape('M20 124 C36 153 136 143 145 100 L156 153 H17Z',mix(0xc4561b,0x171113,scorch));
shape('M34 144 Q16 123 43 68 L48 44 L66 24 L28 35 L11 145Z',grad(31,35,43,123,'#fff6b8','#ffedb9','#ffe0a2'));
shape('M125 92 L130 91 L133 90 L133 96 L138 98 L142 105 L148 98 L142 76 L136 75Z',grad(130,87,139,92,'#ae7131','#694627','#7b4514'));
shape('M126 92 Q132 90 136 79 Q134 89 126 92Z','#ffe4a3ab');
stains();
if(stage>0){
save();alpha(smooth(0,3,stage)*(.67+.1*sin(8*t)));
shape('M24 128 Q19 119 35 86 L40 70 Q37 94 32 107 Q29 117 32 133Z',grad(23,110,34,112,'#ffe175','#ff872d00'));
shape('M102 64 Q124 96 136 71 L139 83 Q128 102 112 83Z',grad(120,86,115,93,'#ffba4755','#ff6c1100'));pop()}
pop();c.lineWidth=1.38+.42*toast;c.strokeStyle='#120a08';c.stroke(body);
save();move(68,31);turn(.049*sin(t*4.81)+flap*.1-.071*crane+.084*sin(t*9.12)*alert+.14*drag);move(-68,-31);
shape('M67 40 Q74 32 88 34 L80 23 L69 25Z','#ad4a0b88');
let crest=shape('M66.8 39.4 C61.3 36.2 65.4 21.3 75.4 15.4 C84.2 10.1 93 9.5 81.5 20.7 Q94 15.8 88.2 26.4 Q94 27.1 88 31.7 C80.4 31.8 74.4 29.1 66.8 39.4Z',grad(73,15,84,31,mix(0xdc4b3b,0x421f20,scorch),mix(0xbd2c23,0x511f23,scorch),mix(0x9a251b,0x1c1515,scorch)),1.9);
save();c.clip(crest);alpha(1-scorch);shape('M66 38 Q62 19 86 13 Q70 19 66 38Z','#ff9985');if(toast){alpha(toast);shape('M67 36 L70 25 L73 28 L79 14 L78 21 L90 20 L83 26 L88 25 L77 30Z','#fd9a13');oval(73,26,1.8,1.1,'#752409',0,-.8)}pop();save();c.clip(crest);texture(62,9,33,34,.67);pop();shape('M75.7 26 Q80.7 22.3 85 20.2 L82 19.6Z M83.2 29.1 L91 24 L88 27Z','#2e120d');pop();
if(red){save();alpha(red);shape('M48 44 L51 35 L53 38 L58 30 L59 32 L65 26 L67 34 L70 41 L60 42Z',mix(0xf79c17,0x382928,scorch));edge('M48 44 L51 35 L53 38 L58 30 L59 32 L65 26',1.8);shape('M103 69 L108 75 L109 72 L111 80 L113 78 L115 84 L112 88 L100 73Z',mix(0xfaa51c,0x382928,scorch));edge('M103 69 L108 75 L109 72 L111 80 L113 78 L115 83 M36 80 L33 84 L32 81 L29 91',1.65);pop()}
save();move(69+crane*1.15,65-1.14*alert);turn(.051*crane);move(-69,-65);eye(45.53,57.63,.41,9.41,12.85,false);eye(95.24,53.66,-.43,10.54,13.31,true);
let open=(.21+flap*2.1+.2*sin(t*4.5)+3.1*alert)*(1-.64*scorch);
save();move(69,70+open);turn(.055*sin(t*5.25)-.131*flap-.08*drag);
let flesh=grad(2,0,9,13,mix(0x9b2518,0x2d1414,scorch),mix(0xd33c30,0x381c1c,scorch),mix(0x921b19,0x231515,scorch));
save();scale(1,1+toast*.06);shape('M-2 0 Q1 19 10.9 17 Q18 11 4 3Z','#59210c66');shape('M-1.8 .8 C-.5 11 7.1 17.8 11.5 13.6 C15 9.3 9.5 4.1 .7 .4Z',flesh,1.78);edge('M6.5 10.4 Q8 12 9.2 11.6',1.1,'#ffb5a24d');pop();
if(toast){save();scale(.03+.97*toast,toast);alpha(toast);shape('M-1 -1 C-5 5 -11 15 -4 17 Q4 19 3 8 L5 11',grad(-5,9,3,14,mix(0xac241c,0x301c19,scorch),mix(0xb13927,0x201c1a,scorch)),1.77);pop()}pop();
save();move(69,70+open);turn(.055*sin(t*5.25)-.131*flap-.08*drag);
c.clip(new Path2D('M-1.7 .6 C-.6 10 6.7 16 11.1 13.2 C14.2 9.5 9.5 4.1 .7 .8Z'));move(-69,-70);texture(65,69,20,19,.78);pop();
save();move(69,67);turn(-.025*sin(t*5));shape('M-12 0 L12 -5 L.4 5 L-7 1Z',mix(0x75230a,0x191510,scorch),1.25);
save();move(0,open*.79);shape('M-10 -.4 L10 -4 L1 4.7Z',grad(-3,-2,1,6,mix(0xffd457,0x504537,scorch),mix(0xffeb88,0x332c26,scorch)),1.46);pop();
shape('M-12.1 0 L-.4 -8.7 L13.2 -5.8 L9 -3 L-1 -.8Z',grad(0,-8,1,0,mix(0xffdd52,0x524438,scorch),mix(0xffee8e,0x453e30,scorch),mix(0xfbd253,0x312c29,scorch)),1.65);
edge('M-6 -4 L-.4 -7.4 L9 -5.5',.96,mix(0xfffee6,0x675648,scorch));if(toast){save();alpha(toast);shape('M-7 -2 L-2 -6 L-1 -3 L4 -6 L11 -5 L7 -3 L5 -4 L3 -2 L3 1 L-3 2Z','#3529209e');pop()}pop();
save();c.clip(new Path2D('M57 66.3 L68.6 58.55 L80.5 61.55 L77.8 63.6 L68 65.8Z'));texture(54,56,31,15,.8);pop();
if(o.gl>.002)specs();
pop();wing();pop()
}
const clock=time;
function smolder(){
 save();
 alpha(smooth(11.87,12.31,clock)*(1-smooth(14.55,15.88,clock)));
 for(let j=0;j<7;j++){
 let p=(clock*(.32+j*.021)+j*.371)%1,st=sin(p*pi)**2;
 let y=(j%3===0?122:128)-p*(75+j*4.2);
 save();alpha(st*(.29+.10*cos(j*5))*smooth(11.98+j*.098,12.72+j*.098,clock));
 move(51+j*8+8*sin(j*.92+p*4)+13*p*p,y);
 turn(sin(j*2.5+p*3)*.52);scale(.6+p*.82,.6+p*.71);c.transform(1,0,-.22*p,1,0,0);
 shape('M-3 15 C-14 3 12 -2 -1 -13 Q-10 -25 6 -29 Q-2 -21 7 -14 C17 1 -8 2 -3 15Z',grad(-6,-29,-3,15,'#e7e1dc00','#d6cbce','#a196a2','#827b8700'));pop()
 }
 pop()
}
if(pose!==undefined){bird();pop();return}
const reset=time>=14.5;if(o.Ps>-.42&&o.Ps<4.96)stars(false);
if(!reset&&time<=12.86&&stage>0){save();let sink=smooth(11.95,12.87,time);move(76,144);scale(1-.14*sink,1-.88*sink);move(-76,-144);alpha(1-sink);drawFire(c,t,stage,false);pop()}
if(time>11.87&&time<15.88)smolder();
function ridge(x){return .041*sin(x*.164)+.018*cos(.57*x)+.011*sin(1.38*x)+.007*cos(3.1*x)}
function grains(){
 let seed=976,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function sample(at){
  const cv=typeof document==="undefined"?createCanvas(360,360):document.createElement('canvas');
  cv.width=cv.height=360;let sc=cv.getContext('2d');sc.scale(2,2);hen(sc,imgs,{m:o.m,Ps:-1,st:at===14?9:0,F:at===14?0:15,bo:1,cr:0});
  let a=sc.getImageData(0,0,360,360).data,out=[];
  for(let j=1;j<152;j+=1.94)for(let i=1;i<152;i+=1.94){
   let x=i+rand()*1.5,y=j+rand()*1.5;
   if(a[4*(360*Math.floor(27+y*2)+Math.floor(27+x*2))+3]>122)out.push({x,y,d:y/150+ridge(x)})
  }
  return out
 }
 let src=sample(14),dst=sample(15),list=[];
 for(let i=0;i<src.length;i++){
  let h=1-sqrt(1-(i+rand())/src.length),s=rand()*2-1;
  let x=77+63*s*(1-h),y=144-36*h+1.6*cos(.18*x)+.82*sin(.47*x)+rand()*2-1;
  let depth=rand()*.63+h*.4-.13*s-.095*cos(.18*x);
  list.push({a:src[i],b:dst[Math.floor(i*dst.length/src.length)],x,y,
   hue:Math.floor(clamp(depth)*5.99),r:.84+rand()**1.5*1.14,w:rand()*2-1,spin:rand()*6.28,coal:rand()<.023})
 }
 return list
}
if(time<12.15||time>17.31)bird();
else{
 let particles=hen.dust||(hen.dust=grains()),front=reset?(17.12-time)/1.21:(time-12.15)/1.21;
 function mask(d){
  c.beginPath();c.moveTo(-14,170);
  for(let x=-14;x<=168;x+=.5)c.lineTo(x,150*(front-ridge(x))+d);
  c.lineTo(168,170);c.closePath()
 }
 if(front<1.08){
  layerStart();save();mask(0);c.clip();bird();pop();
  save();c.globalCompositeOperation="source-atop";
  for(let [width,col] of [[9,reset?'#ffab2444':'#e6491744'],[4,reset?'#ffd24eaa':'#ff793379'],[1.6,'#ffe595de']]){
   mask(width);c.rect(170,-20,-190,200);c.fillStyle=col;c.fill('evenodd')
  }
  pop();layerEnd(1)
 }
 let colors=['#211c24','#352f38','#4d444a','#645a5b','#90817a','#c2b1a2','#ee5721','#ff9d29','#ffdf77','#fff1b1'];
 let groups=colors.map(()=>new Path2D());
 for(let q of particles){
  let p=reset?q.b:q.a,u=clamp((front-p.d+.025)*1.21/(.86+.15*q.w));if(!u)continue;
  let k=ease(u),f=sin(pi*u)**2,dx=reset?-1:1;
  let x=p.x+(q.x-p.x)*k+f*(16*q.w+dx*8*sin(5*u+p.y*.05+q.spin*.33)),
      y=p.y+(q.y-p.y)*k*k-f*(5+q.w*8+4*sin(4*u+q.spin));
  let r=q.r*smooth(0,.055,u)*(1.23-.45*f-.24*k),a=q.spin+dx*q.w*7*k,
      v=r*cos(a),w=r*sin(a);
  let idx=q.hue;
  if(q.coal)idx=6+Math.floor(1.48+1.45*sin(time*6+q.spin));
  if(reset){let heat=clamp((.88+.12*q.w-u)*1.5);idx=Math.round(q.hue+(9-q.hue)*heat);}
  let path=groups[idx];path.moveTo(x-v,y-w);path.lineTo(x+w*.82-v*.25,y-v*.82-w*.25);path.lineTo(x+v*1.2,y+w*1.2);path.lineTo(x-w,y+v);path.closePath()
 }
 groups.forEach((g,i)=>{c.fillStyle=colors[i];c.fill(g)})
}
if(time<12.85&&stage>0){save();alpha(1-smooth(11.9,12.69,time));drawFire(c,t,stage,true);pop()}
if(o.Ps>-.42&&o.Ps<4.96)stars(true);
pop()}


const SRC=['assets/sceny/hen-detali.webp'];let IM=null;
const load=()=>IM||(IM=Promise.all(SRC.map(s=>{const i=new Image;i.src=s;return i.decode().then(()=>i)})).then(a=>{return a}).catch(e=>{IM=null;throw e}));
const Hen_=cv=>{const c=cv.getContext('2d'),o={m:1.9,Ps:-.45,st:0,F:0,cr:0,gl:0,o:0,hy:0,sq:0,fl:0,lx:0,ly:0,lw:0},T={Ps:-.45,st:0,ml:0};let im=null,sp=1,v=0,hold=0,J=-1,JA=8,sv=0,ct=0,ev=()=>0;load().then(a=>im=a).catch(()=>0);
 const near=(a,b,s)=>a<b?Math.min(b,a+s):Math.max(b,a-s);
 /* прыжок: присела, взлетела, приземлилась и спружинила. Корона падает сверху и дважды подскакивает */
 const body=d=>{if(J>=0){J+=d;const u=(J-.10)/.40;if(u<0)o.sq=.11*Math.sin(J/.10*Math.PI/2);else if(u<1){o.hy=JA*4*u*(1-u);o.sq=.11*(1-u*9)*(u<.11)-.05*Math.sin(Math.PI*u);o.fl=.62*Math.sin(Math.PI*Math.min(1,u*1.05))*(.65+.35*Math.cos(u*19))}else{J=-1;o.hy=o.fl=0;sv=2.7}}
  else{sv+=(-430*o.sq-17*sv)*d;o.sq+=sv*d;if(Math.abs(o.sq)+Math.abs(sv)<.002)o.sq=sv=0}};
 const cap=d=>{const a=ct;ct+=d;const F=.42;if(ct<F){const u=ct/F;o.cy=44*(1-u*u);o.cr=Math.min(1,ct*5)}else{if(a<F){sv=2.1;ev('crown')}o.cr=1;const b=ct-F;o.cy=b<.26?6*4*(b/.26)*(1-b/.26):b<.42?1.8*4*((b-.26)/.16)*(1-(b-.26)/.16):0}};
 return{rdy:load,on(f){ev=f},get film(){return o.F>0},get up(){return o.hy},hop(a=7){if(!o.F&&J<0){JA=a;J=0}},
  /* взгляд: x и y от -1 до 1, w насколько курица увлечена */
  look(x,y,w){o.lx=x;o.ly=y;o.lw=w},
  set(k,now){const w=v;v=k;T.ml=k>=1000;T.st=k>=1000?9:k>=100?Math.min(8.6,k/100*.955):0;T.Ps=k>=100?5.2:(k/10-1)*.515+.12;T.gl=k>=100&&k<500?1:0;hold=0;sp=1;
   if(o.F){o.F=0;o.st=0;o.Ps=-.45;hen.dust=null}if(!T.ml||o.cr)o.cr=0;ct=0;o.cy=0;if(T.ml&&T.dn)o.Ps=4.21;
   if(now){Object.assign(o,{gl:T.gl,Ps:T.ml?4.21:T.Ps,st:T.ml?0:T.st,cr:T.ml?1:0,hy:0,sq:0});ct=9;T.dn=T.ml}else{T.dn=0;if(w)this.hop(k>w?9:6)}},
  size(px){const S=Math.max(300,Math.min(1200,Math.round(px)));if(cv.width!==S||cv.height!==S){cv.width=cv.height=S}},
  tick(dt){if(!im)return;const d=Math.min(dt,.05);
   if(o.F){o.F+=d*(o.F>13.4&&o.F<14.5?1.6:1);sp=o.F<14.5?Math.max(0,sp-d*4):smooth(17.05,17.7,o.F);if(o.F>=17.75){o.F=0;o.st=0;o.Ps=-.4;T.dn=1;sp=1;hen.dust=null}}
   else if(T.dn){if(d)cap(d);if(ct>.7)o.Ps=near(o.Ps,4.21,d*3)}
   else{const up=T.st>0;if(up){o.Ps=near(o.Ps,5.2,d*4.4);if(o.Ps>4.5){const a=o.st;o.st=near(o.st,T.st,d*3.2);if(Math.floor(o.st)>Math.floor(a))ev('fire',Math.floor(o.st))}}else{o.st=near(o.st,0,d*9);if(!o.st){const a=Math.ceil((o.Ps-.07)/.515);o.Ps=o.Ps>T.Ps+1?near(o.Ps,T.Ps,d*9):near(o.Ps,T.Ps,d*2.6);const b=Math.ceil((o.Ps-.07)/.515);if(b>a)ev('star',b)}}
    if(T.ml&&o.st>=9){hold+=d;if(hold>.7)sp=Math.max(0,sp-d*2.4);if(sp<=0){hen.dust=null;o.F=12;ev('ash')}}}
   if(!T.gl||o.st>.6)o.gl=near(o.gl,T.gl||0,d*(T.gl?1.7:4));
   if(!o.F)body(d);else o.hy=o.sq=o.fl=0;
   o.m+=d*sp;c.setTransform(cv.width/180,0,0,cv.width/180,0,0);hen(c,im,o)}}};
Hen_.load=load;return Hen_})();
