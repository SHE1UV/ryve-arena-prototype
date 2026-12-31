/* Курица для раздела ПП. До 100 000 она просто позирует, со 100 000 надевает очки, дальше греется от вспышек камер:
   жар, огонь, уголь. На миллионе прогорает до пепла, и на горке пепла остаются очки.
   Hen(canvas).set(тысяч ПП, сразу ли); .tick(dt) рисует кадр; .film правда, пока идёт превращение в пепел */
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
c.save();c.clearRect(0,0,180,180);c.translate(13.5,13.5);const BU=o.bu&&hen.bu,kv=()=>{if(!BU)return;const B=o.bu,w=B.w;c.save();c.setTransform(o.ba);for(const[x,y,h,q,i]of[[36,147,78,-1,0],[117,147,76,1,1],[76,149.5,66,0,2]]){const W=h*BU.width/BU.height;c.save();c.translate(x+q*4*w,y-1.5*w*(1-abs(q)));c.rotate(q*.05*w+B.r*(1-.25*i)*(i%2?-1:1));c.scale(q>0?-1:1,1-.10*w);c.drawImage(BU,-W/2,-h,W,h);c.restore()}c.restore()};const trv=()=>{c.save();c.setTransform(o.ba);for(const[x,h,q]of[[40,17,-1],[58,12,1],[80,14,-1],[101,12,1],[119,18,1]]){const W=h*1.5*BU.width/BU.height;c.save();c.translate(x,148.6);c.scale(q,1);c.drawImage(BU,-W/2,-h,W,h);c.restore()}c.restore()};if(BU)o.ba=c.getTransform();if(BU&&o.bu.z)kv();if(o.hy||o.sq){const q=o.sq||0;c.translate(76,144-(o.hy||0));c.scale(1+q*.8,1-q);c.translate(-76,-144)}c.lineJoin=c.lineCap='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
const save=()=>c.save(),pop=()=>c.restore(),move=(x,y)=>c.translate(x,y),turn=x=>c.rotate(x),scale=(x,y=x)=>c.scale(x,y),alpha=x=>c.globalAlpha*=clamp(x);
const black='#10090a';
function shape(d,fill,w=0,line=black){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size<750)paths.set(d,p)}if(fill){c.fillStyle=fill;c.fill(p)}if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}return p}
function edge(d,w=1,col=black){shape(d,null,w,col)}
function oval(x,y,rx,ry,col,w=0,r=0,line=black){c.beginPath();c.ellipse(x,y,rx,ry,r,0,pi*2);if(col){c.fillStyle=col;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke()}}
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
function light(x,y,R,...colors){let g=c.createRadialGradient(x,y,0,x,y,R);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
function shine(x,y,r,A=0){if(r<.01)return;save();move(x,y);turn(A);scale(r);shape('M0 -1 Q.06 -.07 .83 0 Q.06 .07 0 1 Q-.06 .07 -.83 0 Q-.06 -.07 0 -1','#fffadc');pop()}
const stage=o.st;
const toast=smooth(4.85,6.1,stage),scorch=smooth(6.89,8.08,stage),coal=smooth(8.12,9,stage),iris=smooth(5.1,5.9,stage)*(1-smooth(6.08,6.86,stage)),red=smooth(6,7,stage),small=0,blaze=smooth(2,5,stage);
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
blink*=1-coal;
const glance=(b,w=.43)=>bump((e-b)/w);
const alert=glance(4.98,.34)+glance(8.95,.45)*.53+glance(11.04,.24)*.74;
const crane=(glance(1.13)-.82*glance(2.94)+.98*glance(4.86)-glance(5.62)+.48*glance(6.88)-glance(10.82,.33))*(1-smooth(11.3,11.67,e));
let breath=sin(t*3.93+.36*sin(t*1.52)),hop=0;
for(let [b,w,h] of [[1.56,.35,5],[4.99,.39,8],[6.97,.41,5],[8.53,.34,4],[9.87,.32,3]])hop+=h*bump((e-b)/w)-1.9*bump((e-b+w*1.6)/.2);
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
const lw=(o.lw||0)*(1-iris)*(1-coal),gx=side*(4.26-3.54*iris)*(1-.93*focus)+look+.15*sin(t*4.8),gy=(-side*.82-.45)*(1-focus)+.3*sin(t*2.8)+4.0*(leftDown+rightDown)-4.5*(rightUp+leftUp);turn(-r);move(gx+((o.lx||0)*4.3+side*.5-gx)*lw,gy+((o.ly||0)*4.4-gy)*lw);/* окно шлема режет левый глаз выше: зрачок держим в окне */if(o.hat&&!right)move(0,-2.8*lw-1.2*(1-lw));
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
/* крыло с часами: то же крыло, что и всегда, с перьями и контуром. k=0 опущено, k=1 поднято перед грудью */
function ruka(){const k=clamp((o.wr||0)/.95),z=o.wz||0,r=.62*k+(-.046*sin(t*3.52)-flap*.9*(1-k))+sin(z*52)*.05*min(1,z*2),q=1.02;
 save();move(103+3*k,91+5*k);turn(r);scale(q);move(-102,-91);krylo(k);
 /* ремешок поперёк крыла, ось крыла идёт от плеча к перьям */move(94.2,103.6);turn(2.27);scale(1,-1);chasy(c,o.wm,0,-(2.27+r),z,o.we,9.2);pop()}
function wing(){if(o.wm!=null)return ruka();if(o.gl>.002&&o.gl<1&&!o.hat)return nadet();
const wr=o.wr||0,wk=1-min(1,abs(wr));save();move(102,91);turn(wr+(-flap*1.33-.046*sin(t*3.52)-.13*drag)*(.25+.75*wk));scale(1-.095*flap,1+.043*flap);c.transform(1,.15*drag,-.14*drag,1,0,0);move(-102,-91);krylo();pop()}
/* m: крыло поднято перед грудью. Там контур тоньше и теплее, тень слабее, чтобы оно не спорило с лицом */
function krylo(m=0){
const p='M92.6 86.6 C91.4 98 82 104 77.3 110.6 Q73.6 117.1 82.4 114.9 Q74.8 122.8 86.4 121.3 Q84 127.5 96.6 120 C105 114 111.2 104 110.4 94.6';
save();move(0,2.3);shape('M76 111 Q79 136 101 118 Q111 106 111 97 Q99 117 81 110Z',m?'#6c200826':'#6c20084d');pop();
save();let w=shape(p,grad(102,89,85,124,mix(0xff9d00,0x392826,scorch),mix(0xff9801,0x392827,scorch),mix(0xff9504,0x59311b,scorch),mix(0xab7542,0x332621,scorch)));c.clip(w);
shape('M74 112 L84 110 L85 116 L89 115 L88 119 L95 117 L89 126 L73 124Z',grad(76,110,93,123,m?'#8a4a1c77':'#503928bb','#82533544'));
shape('M94 87 Q96 96 79 113 L76 114 L84 99Z','#fff7ccbf');
if(toast){save();alpha(toast);shape('M92 101 L101 95 L98 106 L90 111 L94 105 L88 106Z M105 96 L109 103 L102 113 L99 108Z',mix(0xab4810,0x150f0e,scorch));pop()}
if(coal){save();alpha(coal);shape('M69 87 H117 V126 H66Z',grad(78,93,98,118,'#40352d','#362a26','#160f10'));edge('M78 109 L86 108 L91 99 L98 98 L102 91',1);edge('M85 106 L90 101 M98 110 L101 107',1,'#ef713f');pop()}texture(72,85,41,41,.70+.13*toast);pop();
if(m){edge('M92.6 86.6 C91.4 98 82 104 77.3 110.6 Q73.6 117.1 82.4 114.9 Q74.8 122.8 86.4 121.3 Q84 127.5 96.6 120 C105 114 111.2 104 110.4 94.6',1.5,'#5b2a0c');return}
shape('M92.7 85.4 C91.3 96.4 82 103 77.1 109.7 Q72.5 116.9 79 116.6 Q75.5 123 83.8 123 Q85 128.7 97.4 121 C107 113.8 112.6 102 110.4 94.4 C109.4 108.4 96.7 121.7 86.6 122.8 Q87.1 121 91.8 118.1 C84.9 121.3 74.4 123.6 84.4 113.9 Q72.1 116.8 80.9 108 C88.3 100.5 93.8 93.3 92.7 85.4Z',black)
}
/* пиксельные очки опускаются сверху и садятся на глаза */
/* очки: курица достаёт их из-под крыла, раскрывает на ходу, надевает и поправляет. o.gl идёт от 0 до 1, снимает она их тем же путём назад */
let gm=null,sm_=null;const pz=(a,b)=>{const u=clamp((clamp(o.gl)-a)/(b-a));return u*u*(3-2*u)};
function specs(){save();move(70.4,55.6);turn(-.08);if(o.gl>=1){ochki(c);sm_=c.getTransform()}else gm=c.getTransform();pop()}
function nadet(){const up=pz(.16,.58),dn=pz(.80,1),tap=Math.sin(pi*pz(.62,.78)),k=up*(1-dn),r=-.42*Math.sin(pi*pz(0,.20))*(1-up)+2.02*k-.13*tap,px=102-1.5*k,py=91-7*k,q=1+.05*k;
 /* очки в крыле, потом на лице: место, наклон и размер переходят плавно */
 if(o.gl>.09&&gm){const A=c.getTransform(),e=pz(.34,.62),h=.62+.38*up,vx=-20*q*h,vy=28*q*h,hx=px+vx*Math.cos(r)-vy*Math.sin(r)-10*up,hy=py+vx*Math.sin(r)+vy*Math.cos(r)-5*up,X=A.a*hx+A.c*hy+A.e,Y=A.b*hx+A.d*hy+A.f,z=Math.hypot(A.a,A.b),f=pz(.20,.56),a0=.85*(1-up),a1=Math.atan2(gm.b,gm.a),lp=(a,b)=>a+(b-a)*e;
  save();c.setTransform(1,0,0,1,0,0);move(lp(X,gm.e),lp(Y,gm.f)-z*(5*Math.sin(pi*pz(.46,.66))+1.3*tap));turn(lp(a0,a1));c.scale(z*(.24+.76*f),z*(.34+.66*f));ochki(c);pop()}
 save();move(px,py);turn(r-.03*sin(t*3.5)*(1-k));scale(q);move(-102,-91);krylo();pop()}
/* шлем третьего уровня: купол, полоса на лбу, опущенный щиток с окном напротив глаз, ремешок с чашкой под подбородком.
   helmB то, что позади клюва, helmA то, что перед лицом */
const HW='M39.5 45.4 Q70 41.6 100.5 45.4 Q103 45.7 102.8 48.2 L101.6 58 Q101.3 60.4 98.8 60.7 Q70 64.6 41.2 60.7 Q38.7 60.4 38.4 58 L37.2 48.2 Q37 45.7 39.5 45.4Z';
function helmT(y=0){save();move(70,46.5+y);turn(-.065);move(-70,-52)}
function helmB(){helmT(4);shape('M29.5 66 Q36 90 58 99.5 L82 99.5 Q104 90 110.5 66 L105.5 65 Q99 84 80 92 L60 92 Q41 84 34.5 65Z','#23272b',1.3);
 shape('M55 91.6 Q70 87.6 85 91.6 L83.6 99.6 Q70 105.4 56.4 99.6Z',grad(70,90,70,103,'#454c53','#15181b'),1.5);edge('M59 93.4 Q70 90.6 81 93.4',.8,'#8d969e88');pop()}
function helmA(eyes){helmT();
 const st=(y0,y1)=>grad(70,y0,70,y1,'#5c656e','#3d454d','#262c32');
 const sh=shape('M29.6 70.5 C24.6 34 40 3.4 70 3.4 C100 3.4 115.4 34 110.4 70.5 Q110 76.6 104.6 76.4 L35.4 76.4 Q30 76.6 29.6 70.5Z',grad(52,6,88,76,'#636e78','#414a52','#23292e'),2.3);
 save();c.clip(sh);shape('M95 6 Q113 32 108 78 L116 78 L116 6Z','#14181c66');shape('M40 30 Q45 12 64 8.4 Q52 16 47.5 31Z','#dfe6ec70');edge('M84 9.5 Q97 15 102 28',1.2,'#c9d2d944');pop();
 shape('M65.6 4.4 Q66 1 70 .9 Q74 1 74.4 4.4Z','#363e45',1.5);
 for(const q of[-1,1]){save();move(70+q*40.4,55);scale(q,1);shape('M-4 -10 L2.6 -9 Q4.6 -8.6 4.6 -6.4 L4.6 7 Q4.6 9.4 2.4 9.6 L-4 10.4Z',grad(-4,-9,4,9,'#4f5860','#272e35'),1.6);oval(1.1,-4.4,1.75,1.75,'#808b94');oval(1.1,5,1.75,1.75,'#808b94');edge('M.1 -4.4 L2.1 -4.4 M.1 5 L2.1 5',.7,'#13171b');pop()}
 const v=shape('M31.6 34.6 Q70 27.4 108.4 34.6 L110 66.4 Q109.8 70.6 105.4 71.4 Q70 78.4 34.6 71.4 Q30.2 70.6 30 66.4Z',st(30,77),2.2);
 save();c.clip(v);shape('M30 34.9 Q70 27.8 110 34.9 L110 38 Q70 31.4 30 38Z','#c3ccd377');shape('M30 65.5 Q70 72.6 110 65.5 L110 79 H30Z','#171b1f59');shape('M42 28 L52 28 L49.4 80 L38 80Z','#ffffff17');pop();
 shape('M35.2 41.2 Q70 36.6 104.8 41.2 Q107 41.6 106.8 44 L105.4 62.2 Q105.2 64.6 102.8 65 Q70 69.8 37.2 65 Q34.8 64.6 34.6 62.2 L33.2 44 Q33 41.6 35.2 41.2Z',grad(70,39,70,67,'#6c767f','#434c54','#2d343b'),1.9);
 const w=shape(HW,'#101317');save();c.clip(w);save();move(0,.6);eyes();pop();shape(HW,'#0b111852');shape('M52 40 L60.5 40 L53.5 66 L45 66Z','#eaf4ff38');shape('M63.5 40 L66.5 40 L59.5 66 L56.5 66Z','#eaf4ff2b');pop();shape(HW,0,1.7);
 edge('M36.6 42.8 Q70 38.4 103.4 42.8',.9,'#dbe3e977');edge('M36 37.4 Q40 36.4 45 35.8 M96 35.6 L101.4 36.6 M38.4 69.6 L44 70.8 M97 70.6 L101.6 69.6',.8,'#e3eaef66');
 oval(35.9,52.8,.95,.95,'#13171b');oval(104.1,52.8,.95,.95,'#13171b');pop()}
function bird(){bird0()}
function bird0(){
save();move(76+.44*sin(t*3.6),144-hop-43*down);
/* размер не меняется, пока курица горит: только уголь чуть оседает */scale((1-.010*coal-.008*breath)*(1-.17*down-.104*push+.019*knock), (1-.018*coal+.010*breath+.009*flap)*(1-.285*down-.306*push-.041*knock));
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
if(!o.hat){shape('M67 40 Q74 32 88 34 L80 23 L69 25Z','#ad4a0b88');
let crest=shape('M66.8 39.4 C61.3 36.2 65.4 21.3 75.4 15.4 C84.2 10.1 93 9.5 81.5 20.7 Q94 15.8 88.2 26.4 Q94 27.1 88 31.7 C80.4 31.8 74.4 29.1 66.8 39.4Z',grad(73,15,84,31,mix(0xdc4b3b,0x421f20,scorch),mix(0xbd2c23,0x511f23,scorch),mix(0x9a251b,0x1c1515,scorch)),1.9);
save();c.clip(crest);alpha(1-scorch);shape('M66 38 Q62 19 86 13 Q70 19 66 38Z','#ff9985');if(toast){alpha(toast);shape('M67 36 L70 25 L73 28 L79 14 L78 21 L90 20 L83 26 L88 25 L77 30Z','#fd9a13');oval(73,26,1.8,1.1,'#752409',0,-.8)}pop();save();c.clip(crest);texture(62,9,33,34,.67);pop();shape('M75.7 26 Q80.7 22.3 85 20.2 L82 19.6Z M83.2 29.1 L91 24 L88 27Z','#2e120d');pop();}
if(red){save();alpha(red);shape('M48 44 L51 35 L53 38 L58 30 L59 32 L65 26 L67 34 L70 41 L60 42Z',mix(0xf79c17,0x382928,scorch));edge('M48 44 L51 35 L53 38 L58 30 L59 32 L65 26',1.8);shape('M103 69 L108 75 L109 72 L111 80 L113 78 L115 84 L112 88 L100 73Z',mix(0xfaa51c,0x382928,scorch));edge('M103 69 L108 75 L109 72 L111 80 L113 78 L115 83 M36 80 L33 84 L32 81 L29 91',1.65);pop()}
save();move(69+crane*1.15,65-1.14*alert);turn(.051*crane);move(-69,-65);/* в шлеме глаза видны сквозь стекло щитка, поэтому рисуются вместе с ним */const eyes=()=>{eye(45.53,57.63,.41,9.41,12.85,false);eye(95.24,53.66,-.43,10.54,13.31,true);};if(o.hat){helmB();save();move(0,8.5)}else eyes();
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
/* в шлеме курица без очков */if(o.hat){pop();helmA(eyes)}else if(o.gl>.002)specs();

pop();if(BU&&!o.bu.z)kv();wing();/* трава у ног закрывает ровный низ: курица сидит на земле */if(BU&&o.bu.z&&!o.hy)trv();pop()
}
/* сила огня по ступеням: каждая следующая заметно выше и ярче, к углю огонь краснеет и садится */
const G=stage>0&&pose===undefined&&gpu();
const ogon=f=>{if(!G)return drawFire(c,t,stage,f);const p=[[0,0,0],[1.2,.10,0],[2.35,.36,.12],[3.1,.45,.22],[4.3,.53,.32],[5.2,.66,.46],[6,.82,.66],[6.9,1,.95],[7.7,.86,.86],[8.6,.50,.62],[9,.20,.34]];let k=1;while(k<p.length-1&&stage>p[k][0])k++;const a=p[k-1],b=p[k],u=clamp((stage-a[0])/(b[0]-a[0])),i=f?2:1,I=a[i]+(b[i]-a[i])*u;if(I<.02)return;save();alpha(smooth(.02,.12,I));c.drawImage(G.flow&&G.ready?G.flame(Math.min(640,main.canvas.width),t,I,smooth(7.1,8.7,stage),f):G.fire(Math.min(560,main.canvas.width),t,I,smooth(7.1,8.7,stage),f),-13.5,-13.5,180,180);pop()};
/* обугливание ложится только на саму курицу, очки остаются чистыми */
const nagar=()=>{const Q=stage>4&&!o.nm&&gpu();if(!Q)return;save();c.globalCompositeOperation='source-atop';c.drawImage(Q.char(Math.min(640,main.canvas.width),t,smooth(4.2,9,stage)*.98),-13.5,-13.5,180,180);pop();if(sm_&&o.gl>=1){save();c.setTransform(sm_);ochki(c);pop()}};
if(G&&!G.ready){const m=document.createElement('canvas');m.width=m.height=128;const x=m.getContext('2d');x.filter='blur(2px)';const y=document.createElement('canvas');y.width=y.height=256;const z=y.getContext('2d');z.setTransform(256/180,0,0,256/180,0,0);hen(z,imgs,{m:t,st:0,F:0,gl:0,bo:1,nm:1});x.drawImage(y,0,0,128,128);G.mask(m)}
const clock=time;
if(pose!==undefined){bird();nagar();pop();return}
if(G){bird();nagar();save();c.globalCompositeOperation='destination-over';ogon(false);pop();ogon(true)}else{if(stage>0)ogon(false);bird();if(stage>0)ogon(true)}
pop()}


const SRC=['assets/sceny/hen-detali.webp','assets/sceny/pepel.webp'];let IM=null;
const load=()=>IM||(IM=Promise.all(SRC.map((s,n)=>{const i=new Image;i.src=s;const p=i.decode().then(()=>i);return n?p.catch(()=>null):p})).then(a=>{return a}).catch(e=>{IM=null;throw e}));
/* наручные часы: ремешок обхватывает руку поперёк, циферблат всегда стоит ровно. m: минуты после 20:00, x: место на руке, a: обратный поворот */
function chasy(c,m,x,a,z,e=60,w=9){c.save();c.translate(x,0);c.beginPath();c.moveTo(-4,-w-.9);c.quadraticCurveTo(0,-w-2.6,4,-w-.9);c.quadraticCurveTo(5.6,0,4,w+.9);c.quadraticCurveTo(0,w+2.6,-4,w+.9);c.quadraticCurveTo(-2.4,0,-4,-w-.9);c.fillStyle='#2b2f27';c.fill();c.lineWidth=1.5;c.strokeStyle='#120a08';c.stroke();c.scale(1,-1);c.rotate(a+Math.sin(z*60)*.13*Math.min(1,z*3));c.scale(.76,.76);
 c.beginPath();c.arc(0,0,11,0,7);c.fillStyle='#4a4f45';c.fill();c.lineWidth=1.7;c.strokeStyle='#120a08';c.stroke();c.beginPath();c.arc(0,0,8.7,0,7);c.fillStyle='#f6ecd2';c.fill();c.lineWidth=.8;c.stroke();
 /* красный кусочек: последние минуты перед концом битвы */{const E=e*Math.PI/30-Math.PI/2;c.fillStyle='#e2452f';c.beginPath();c.moveTo(0,0);c.arc(0,0,8.2,E-Math.PI/15,E);c.fill()}c.lineCap='round';c.strokeStyle='#120a08';for(let i=0;i<12;i++){const q=i*Math.PI/6;c.lineWidth=i%3?.6:1.2;c.beginPath();c.moveTo(Math.sin(q)*7.6,-Math.cos(q)*7.6);c.lineTo(Math.sin(q)*(i%3?6.7:6),-Math.cos(q)*(i%3?6.7:6));c.stroke()}
 const h=(q,l,w)=>{c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(q)*l,-Math.cos(q)*l);c.stroke()};h((8+m/60)*Math.PI/6,4.1,1.7);h(m*Math.PI/30,6.4,1.2);c.beginPath();c.arc(0,0,.95,0,7);c.fillStyle='#d13a26';c.fill();c.restore()}
/* очки отдельно: их видно и на курице, и на пепле */
function ochki(c){const u=4.06;c.save();c.translate(-13.25*u,-2.9*u);const b=(x,y,w,f='#08090b')=>{c.fillStyle=f;c.fillRect(x*u-.06,y*u-.06,w*u+.12,u+.12)};b(0,0,26.5);b(25.5,1,1);
 for(const n of[0,13]){b(n,1,11.5);b(n,2,11.5);b(n+1,3,10);b(n+2,4,8.2);b(n+3,5,6.2);for(const[x,y]of[[1,1],[3,1],[2,2],[4,2],[3,3],[5,3],[4,4]])b(n+x,y,1,'#fff')}c.restore()}
/* ---------- пепел ----------
   Уголь сереет, по нему идёт тонкая тлеющая кромка, и всё, что она прошла, рассыпается: тело режет один шейдер, пепел летит вторым.
   У каждой крупинки своё место в рисунке, свой миг отрыва и свой вес: лёгкие сносит струями, тяжёлые осыпаются в горку.
   Q: сторона рабочего кадра, шаг крупинок 2 точки */
const Q=480,K=Q/180;
const NOI=`float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
/* трещины угля: расстояние до границы соседних кусков, как на прогоревшем дереве */
float vo(vec2 p){p+=vec2(n(p*1.3)-.5,n(p*1.3+7.)-.5)*.75;vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+vec2(h(i+g),h(i+g+31.7))*.86-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
float fb(vec2 p){return n(p)*.5+n(p*2.03+7.)*.26+n(p*4.1+3.)*.15+n(p*8.7)*.09;}
/* когда прогорает точка: сверху и с подветренной стороны раньше, край рваный */
float bt(vec2 u){vec2 X=u*180.;float v=clamp((X.y-20.)/138.,0.,1.),e=clamp((X.x-24.)/130.,0.,1.);return clamp(.50*v+.20*(1.-e)+.74*(fb(X*.062)-.5)+.10*(n(X*.9)-.5)+.17,0.,1.);}`;
const V1=`#version 300 es
in vec2 a;out vec2 u;void main(){u=a;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0,1);}`;
const F1=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform float T,F;${NOI}
void main(){vec2 q=vec2(u.x,u.y);float sl=.10*smoothstep(1.4,3.8,T);q.y=.875-(.875-u.y)/(1.-sl);vec4 c=texture(s,q);if(c.a<.02)discard;vec3 k=c.rgb/c.a;float d=bt(q)-F;if(d<0.)discard;
 float l=dot(k,vec3(.3,.5,.2)),g=smoothstep(0.,1.3,T)*clamp(1.3-d*1.5,0.,1.),gr=fb(q*70.);
 vec3 ash=vec3(.205,.19,.185)*(.55+1.05*gr)+l*.34;k=mix(k,ash,g*.92);
 /* трещины с жаром внутри, у самой кромки тёмный нагар и тонкий свет */
 float cr=vo(q*180.*.085)*.16,cs=vo(q*180.*.21+4.)*.14,pu=.72+.28*sin(T*7.+q.y*22.);k+=(vec3(.95,.27,.04)*smoothstep(.022,.0,cr)+vec3(1.,.55,.18)*.8*smoothstep(.006,.0,cr)+vec3(.8,.18,.03)*.22*smoothstep(.014,.0,cs))*pu*smoothstep(.0,1.0,T)*(1.-.45*smoothstep(1.,2.6,T))*mix(1.,smoothstep(.62,.03,d),smoothstep(.5,2.2,T));
 k*=1.-.55*smoothstep(.075,.02,d)*step(.001,F);float e=smoothstep(.012,.002,d)*step(.001,F);k=mix(k,vec3(.95,.40,.10)+vec3(.05,.40,.30)*smoothstep(.006,.0,d),e*.85);
 o=vec4(k*c.a,c.a);}`;
const V2=`#version 300 es
in vec2 a;out vec4 vc;out vec2 rt;uniform sampler2D s;uniform float T,F,S;${NOI}
/* время, когда кромка дошла до крупинки: F растёт равномерно от .75 с */
void main(){vec2 r=vec2(h(a*917.),h(a*631.+4.)),r2=vec2(h(a*413.+9.),h(a*271.+2.));vec4 c=texture(s,a);float t0=.75+bt(a)/1.12*3.0,t=T-t0-r.x*.16,L=mix(1.3,3.0,r.y*r.y);
 if(c.a<.4||t<=0.||t>L){gl_Position=vec4(9.);gl_PointSize=0.;vc=vec4(0.);rt=vec2(0.);return;}
 float u=t/L,hv=step(.58,r2.x);vec2 p=a*180.;
 /* сперва крупинка только отходит от тела, потом её подхватывает воздух */
 float k=1.-exp(-t*1.5),go=t-k/1.5;vec2 w=vec2(17.+15.*r.x,-6.-17.*r2.y);
 vec2 q=p*.022+vec2(-T*.22,T*.10);vec2 cu=vec2(n(q+vec2(0,.35))-n(q-vec2(0,.35)),n(q-vec2(.35,0))-n(q+vec2(.35,0)));
 vec2 q2=p*.075+vec2(-T*.5,r.x);cu+=.42*vec2(n(q2+vec2(0,.35))-n(q2-vec2(0,.35)),n(q2-vec2(.35,0))-n(q2+vec2(.35,0)));
 vec2 li=p+w*go*(.8+.5*go)+cu*58.*go+(r-.5)*3.*t;
 float g=min(t,1.4);vec2 he=p+vec2((89.-p.x)*.20*smoothstep(0.,1.1,t)+(r.x-.5)*7.*t,34.*g*g*(.6+.6*r.y));he+=cu*13.*t;float md=exp(-pow((he.x-89.)/36.,2.))*smoothstep(1.2,4.2,T),fl=157.5-2.5*r2.y-17.*md*r.y;if(he.y>fl)he.y=fl;
 p=mix(li,he,hv);float hot=smoothstep(.55,.05,t)*step(.84,r2.y),v=.10+.26*r.y*r.y+.07*r.x+.16*dot(c.rgb,vec3(.33));
 vec3 col=mix(vec3(v,v*.96,v*.93),mix(vec3(.95,.24,.04),vec3(1.,.66,.24),hot),hot);float al=smoothstep(0.,.05,t)*(1.-smoothstep(.45,1.,u))*mix(.72,.92,hv);al*=smoothstep(180.,158.,p.x)*smoothstep(0.,14.,p.y)*smoothstep(0.,10.,p.x);
 vc=vec4(col*al,al);rt=vec2(r.x*6.28+t*(r.y-.5)*7.,.45+.55*abs(sin(t*3.+r.x*9.)));
 gl_Position=vec4(p.x/90.-1.,1.-p.y/90.,0,1);gl_PointSize=S*mix(.62,2.1,pow(r.y,5.)*.8+.18*r2.x+.2*hv*r2.y)*(1.-.5*u);}`;
const F2=`#version 300 es
precision highp float;in vec4 vc;in vec2 rt;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float c=cos(rt.x),s=sin(rt.x);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);p.y/=rt.y;float d=dot(p,p);if(d>1.)discard;o=vc*smoothstep(1.,.55,d);}`;
/* мельчайшая пыль, которую глаз видит дымкой: берётся с того места, где только что было тело, и уходит по ветру */
const F3=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform float T,F;${NOI}
void main(){float A=0.;for(int i=0;i<9;i++){float a=.08+float(i)*.17+.10*h(u*431.+float(i));vec2 w=vec2(.10,-.075)*a*(.7+.5*a),c=vec2(n(u*5.+T*.3)-.5,n(u*5.+9.-T*.3)-.5)*.16*a;vec2 q=u-w-c;float b=texture(s,q).a,d=bt(q),k=F-d;A+=b*smoothstep(0.,.03,k)*smoothstep(.10+.05*a,.0,abs(k-a*.36))*(1.-a*.55);}
 float x=fb(u*9.+vec2(-T*.35,T*.12));A*=.085*smoothstep(.22,.72,x)*2.;A*=smoothstep(1.,.86,u.x)*smoothstep(0.,.08,u.y);A=min(A,.42);o=vec4(vec3(.60,.575,.55)*A,A);}`;
/* огонь: d это высота над самой курицей, h это рост языка в этом месте. Языки острые, гнутся волной снизу вверх,
   вытягиваются и опадают каждый в своём темпе, а цвет идёт слоями от тела к краю. От кончиков отрываются лоскуты, вокруг лежит свет.
   I сила, C насколько он остыл до тлеющего, B=1 передние языки у пола */
const F4=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform float T,I,C,B;${NOI}
float ce(float x,float c,float q,float sp){float X=x/c+q,i=floor(X),m=0.;for(float j=-1.;j<2.;j++){float k=i+j,r=h(vec2(k,q*7.+1.)),r2=h(vec2(k,q*3.+5.)),t=T*sp*(.8+.5*r)+r*9.,l=.22+.90*n(vec2(t,k*3.7));l*=.82+.18*sin(t*2.7+r2*6.);float e=abs(X-k-.5-(r2-.5)*.5)/(.66+.24*r);m=max(m,l*pow(max(0.,1.-e),1.12));}return m;}
/* рост языков: крупные, средние и мелкие */
float hg(float x,float y){float w=sin(y*.060+T*5.4+x*.03)*3.4+(n(vec2(x*.028,y*.040+T*2.4))-.5)*17.;float X=x+w;return max(max(ce(X,30.,.17,1.15),ce(X+4.,18.,.53,1.7)*.82),ce(X,10.,.81,2.5)*.5);}
/* гладкая основа под курицей: туловище и голова. Языки растут от неё, поэтому нет ни каймы по контуру, ни ступенек */
float ba(float x){float a=(x-90.)/76.,q=(x-81.)/36.,b1=a*a<1.?158.-72.*pow(1.-a*a,.62):158.,b2=q*q<1.?104.-58.*sqrt(1.-q*q):158.,k=16.,m=clamp(.5+.5*(b2-b1)/k,0.,1.);return mix(b2,b1,m)-k*m*(1.-m)*.5;}
void main(){vec2 p=u*180.;float d=2.,H,h0,w=n(vec2(p.x*.05,p.y*.04+T*1.7))-.5,ed=1.,si=9.;
 if(B<.5){H=mix(30.,92.,I);float up=clamp((150.-p.y)/150.,0.,1.),x=89.5+(p.x-89.5)*(1.+.13*up)+w*7.*up;float y0=ba(x);d=max(0.,(y0-p.y)/H);
  /* слабый огонь держится у пола и растёт вверх вместе с силой */
  float top=mix(120.,-40.,smoothstep(.2,.72,I));h0=.05+hg(p.x,p.y)*mix(.85,1.12,I);h0*=1.-.92*smoothstep(top+58.,top,y0+w*30.);h0*=smoothstep(75.,58.,abs(x-90.));{float m=max(.01,(y0-5.)/H);h0=min(h0,m*(1.-exp(-h0*1.25/m)));}ed=smoothstep(160.,152.,p.y+w*5.);si=(1.-(abs(x-90.)+w*16.+(n(vec2(p.x*.1,p.y*.09+T*4.))-.5)*9.)/(62.+13.*smoothstep(157.,128.,p.y)))*1.6;}
 else{float X=(p.x-89.5)/mix(58.,70.,I),e=1.-X*X;if(e<=.03)discard;H=mix(24.,66.,I);float b=157.5+2.4*e;d=(b-p.y)/H;if(d<-.03)discard;d=max(d,0.);h0=max(0.,hg(p.x*1.2+63.,p.y*1.3)*1.12-.13)*pow(e,.4);h0*=.50+.50*smoothstep(.10,.75,abs(X+.06));}
 /* живой край: мелкая рябь, которая уходит вверх */
 float rp=(n(vec2(p.x*.16,p.y*.11+T*5.))-.5)*.10+(n(vec2(p.x*.37,p.y*.24+T*8.))-.5)*.04;float f=h0+rp*smoothstep(.0,.25,d)-d;f=min(f,si);float aa=max(fwidth(f),.006);if(d>1.5)f=-1.;
 float A=smoothstep(-aa,aa,f)*smoothstep(.015,.05,h0);
 /* лоскуты, оторвавшиеся от кончиков */
 if(B<.5&&d<1.5){float q=n(vec2(p.x*.115+w*2.,p.y*.062+T*3.1))*.7+n(vec2(p.x*.25,p.y*.13+T*5.6))*.3,g=smoothstep(.0,.10,-f)*smoothstep(.40,.12,-f),x=smoothstep(.70,.735,q)*g*smoothstep(.25,.6,I);A=max(A,x);if(x>.01&&f<0.)f=.10*x;}
 float v=clamp(f/max(h0,.12),0.,1.)*mix(.88,.70,B)+(n(vec2(p.x*.085+w,p.y*.042+T*2.7))-.5)*.34+(n(vec2(p.x*.2,p.y*.085+T*4.4))-.5)*.16;/* снизу передний огонь мягко уходит в пол */if(B>.5)A*=smoothstep(-.02,.10,d);
 vec3 c0=mix(vec3(.66,.075,.012),vec3(.24,.025,.012),C),c1=mix(vec3(.93,.235,.015),vec3(.55,.075,.015),C),c2=mix(vec3(1.,.49,.035),vec3(.86,.22,.03),C),c3=mix(vec3(1.,.77,.19),vec3(1.,.46,.11),C),c4=mix(vec3(1.,.95,.66),vec3(1.,.66,.28),C);
 vec3 k=mix(c0,c1,smoothstep(.04,.13,v));k=mix(k,c2,smoothstep(.20,.34,v));k=mix(k,c3,smoothstep(.44,.62,v));k=mix(k,c4,smoothstep(.74,.98,v)*.8*(B<.5?smoothstep(66.,34.,abs(p.x-86.)):1.));
 A*=mix(1.,.90,C)*ed*mix(.93,1.,smoothstep(0.,.3,v));float fr=smoothstep(0.,7.,p.x)*smoothstep(180.,173.,p.x)*smoothstep(0.,5.,p.y);
 /* свет вокруг пламени прибавляется к фону, а не закрывает его */
 float gl=B<.5&&d<1.6?exp(-max(-f,0.)*5.5)*.26*I*(1.-A)*(1.-.5*C)*smoothstep(168.,150.,p.y):0.;
 A*=fr;gl*=fr*smoothstep(0.,26.,p.y)*smoothstep(0.,22.,p.x)*smoothstep(180.,158.,p.x);if(A+gl<.004)discard;o=vec4(k*A+vec3(1.,.34,.06)*gl,A);}`;
/* живой огонь: на маленькой сетке считается поток горячего воздуха. Жар рождается вдоль контура курицы, поднимается сам,
   закручивается и остывает, поэтому языки тянутся, рвутся и гаснут как настоящие. Сетка смотрит вниз по y, как рисунок */
const V0=`#version 300 es
in vec2 a;out vec2 u;void main(){u=a;gl_Position=vec4(a*2.-1.,0,1);}`,HD=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D A,E;uniform float N,D,T,I;${NOI}
`;
const S1=HD+`/* перенос скорости и жара: x,y скорость, z жар, w дым */
void main(){vec2 q=u-D*texture(A,u).xy;vec4 v=texture(A,q);v.xy*=1.-D*.9;v.z=max(0.,v.z-D*(mix(3.3,1.9,I)+.8*v.z+3.2*smoothstep(62.,6.,u.y*180.)));v.w=max(0.,v.w-D*(mix(4.2,2.5,I)+.9*v.w));
 vec2 p=u*180.;float m=texture(E,u).a,rim=smoothstep(.03,.30,m)*smoothstep(1.,.55,m)+.55*smoothstep(.55,1.,m);
 /* слабый огонь держится у пола, сильный охватывает всю курицу */
 float top=mix(138.,6.,smoothstep(.06,.62,I)),lo=smoothstep(top-14.,top+20.,p.y+(n(vec2(p.x*.05,T*.7))-.5)*46.*(1.-I));
 float w=n(vec2(p.x*.115+3.,p.y*.070+T*2.4))*.55+n(vec2(p.x*.26,p.y*.15+T*4.4+7.))*.45,s=rim*lo*smoothstep(mix(.46,.30,I),.72,w)*mix(.85,1.12,I);
 v.z=max(v.z,s);
 vec2 fl=(p-vec2(88.,156.))/vec2(64.,4.5);float fw=n(vec2(p.x*.16,T*2.6))*.6+n(vec2(p.x*.34+5.,T*4.1))*.4;v.w=max(v.w,exp(-fl.y*fl.y)*smoothstep(1.,.80,abs(fl.x))*smoothstep(mix(.60,.44,I),.78,fw)*1.2);
 /* подъём и рябь воздуха */
 v.y-=D*7.6*max(v.z,v.w*.8)*mix(.72,1.1,I);v.x+=D*(88.-p.x)*.022*v.z*smoothstep(150.,40.,p.y);vec2 k=p*.050+vec2(0,T*1.5);v.xy+=D*(.9+2.6*v.z)*vec2(n(k+vec2(0,.4))-n(k-vec2(0,.4)),n(k-vec2(.4,0))-n(k+vec2(.4,0)))*1.7;
 float e=smoothstep(0.,.05,u.x)*smoothstep(1.,.95,u.x)*smoothstep(.0,.03,u.y);if(p.y>158.)v=vec4(0.);o=vec4(clamp(v.xy,-2.5,2.5),v.z*e,v.w*e);}`;
const S2=HD+`/* завихрения, чтобы кончики закручивались, и расширение горячего газа */
float cu(vec2 q){float d=1./N;return texture(A,q+vec2(d,0)).y-texture(A,q-vec2(d,0)).y-texture(A,q+vec2(0,d)).x+texture(A,q-vec2(0,d)).x;}
void main(){float d=1./N,c=cu(u);vec2 g=vec2(abs(cu(u+vec2(d,0)))-abs(cu(u-vec2(d,0))),abs(cu(u+vec2(0,d)))-abs(cu(u-vec2(0,d))));g/=length(g)+1e-4;vec4 v=texture(A,u);v.xy+=D*4.5*vec2(g.y,-g.x)*c;o=v;}`;
const S3=HD+`void main(){float d=1./N;o=vec4(.5*(texture(A,u+vec2(d,0)).x-texture(A,u-vec2(d,0)).x+texture(A,u+vec2(0,d)).y-texture(A,u-vec2(0,d)).y)-.0045*texture(A,u).z*(192./N),0,0,1);}`;
const S4=HD+`void main(){float d=1./N;o=vec4((texture(A,u+vec2(d,0)).x+texture(A,u-vec2(d,0)).x+texture(A,u+vec2(0,d)).x+texture(A,u-vec2(0,d)).x-texture(E,u).x)*.25,0,0,1);}`;
const S5=HD+`void main(){float d=1./N;vec4 v=texture(A,u);v.xy-=.5*vec2(texture(E,u+vec2(d,0)).x-texture(E,u-vec2(d,0)).x,texture(E,u+vec2(0,d)).x-texture(E,u-vec2(0,d)).x);o=v;}`;
/* цвет пламени слоями: тёмно-красный край, рыжий, жёлтая сердцевина. B=1 передние языки у самого пола */
const S6=HD+`uniform float B,C;
float g(vec2 q){float d=.75/N;return(texture(A,q+vec2(d,d)).z+texture(A,q+vec2(-d,d)).z+texture(A,q+vec2(d,-d)).z+texture(A,q-vec2(d,d)).z)*.25;}
float fr(vec2 q){float d=.75/N;return(texture(A,q+vec2(d,d)).w+texture(A,q+vec2(-d,d)).w+texture(A,q+vec2(d,-d)).w+texture(A,q-vec2(d,d)).w)*.25;}
void main(){vec2 p=u*180.,q=u;q+=vec2(n(vec2(p.x*.16,p.y*.10+T*4.2))-.5,n(vec2(p.x*.15+9.,p.y*.11+T*4.6))-.5)*.020;float f;
 if(B>.5)f=fr(q)*smoothstep(-1.,5.,158.-p.y+1.);
 else f=g(q);
 /* к верху и к бокам рисунка языки истончаются сами, рваной кромкой, а не обрезаются */
 {float j=(n(vec2(p.x*.085,p.y*.05+T*2.2))-.5)*34.,t=clamp((44.-p.y+j)/44.,0.,1.),b=clamp((abs(p.x-90.)-68.+j*.3)/22.,0.,1.);f-=.95*t*t+.8*b*b;}f*=smoothstep(0.,6.,p.y);
 float a=smoothstep(.075,.135,f),v=clamp((f-.07)/mix(.80,.95,I),0.,1.);
 vec3 c0=mix(vec3(.62,.06,.01),vec3(.26,.025,.01),C),c1=mix(vec3(.95,.22,.015),vec3(.60,.075,.012),C),c2=mix(vec3(1.,.47,.03),vec3(.88,.22,.03),C),c3=mix(vec3(1.,.76,.17),vec3(1.,.46,.10),C),c4=mix(vec3(1.,.95,.68),vec3(1.,.68,.30),C);
 vec3 k=mix(c0,c1,smoothstep(.02,.13,v));k=mix(k,c2,smoothstep(.15,.34,v));k=mix(k,c3,smoothstep(.38,.62,v));k=mix(k,c4,smoothstep(.70,1.,v)*.85);
 a*=mix(.94,.86,C);float gl=B<.5?smoothstep(.0,.10,f)*.16*(1.-a):0.;if(a+gl<.004)discard;o=vec4(k*a+vec3(1.,.32,.05)*gl,a);}`;
/* обугливание: чернота ползёт снизу и от краёв, по её кромке тлеет жар, внутри светятся трещины. K от 0 до 1 */
const S7=HD+`uniform float K;
void main(){vec2 p=u*180.;float y=clamp((158.-p.y)/140.,0.,1.),x=abs(p.x-88.)/70.;float d=.86*y+.10*(1.-x)+.22*(fb(p*.030)-.5)+.075*(n(p*.13)-.5)+.022*(n(p*.42)-.5)+.06-K*1.22;/* d<0 уже обуглено */
 float ch=smoothstep(.015,-.03,d),rim=smoothstep(-.085,-.01,d)*smoothstep(.022,.0,d),pul=.55+.45*sin(T*3.1+fb(p*.03+T*.12)*16.),w=fb(p*.075+vec2(0,-T*.05));
 float cr=vo(p*.085)*.16,cf=vo(p*.21+4.)*.14,heat=smoothstep(.36,.60,fb(p*.035+vec2(T*.10,T*.16)))*ch;
 float g1=smoothstep(.030,.0,cr)*heat,g2=smoothstep(.016,.0,cf)*heat*.5;
 vec3 co=vec3(.085,.062,.055)*(.7+.9*fb(p*.35));float sg=smoothstep(.16,.0,d)*(1.-ch);/* перед чернотой перо буреет */
 float a=max(ch*.90,sg*.55);vec3 k=mix(vec3(.30,.11,.02),co,ch);vec3 em=(vec3(1.,.27,.03)*rim*1.1+vec3(1.,.72,.26)*smoothstep(-.035,-.006,d)*smoothstep(.012,.0,d))*(.55+.45*pul)*(.45+.75*w*1.4)+(vec3(.95,.20,.02)*g1+vec3(1.,.62,.20)*smoothstep(.010,.0,cr)*heat*.8+vec3(.75,.14,.02)*g2)*(.6+.4*pul);
 o=vec4(min(k*a+em,vec3(1.)),max(a,min(1.,max(em.r,0.))));}`;
/* жар внутри горки пепла: дышит и медленно перебегает по трещинам */
const S8=HD+`uniform float K;
void main(){vec2 p=u*180.;float br=.5+.5*sin(T*.9+n(p*.05)*9.),zo=smoothstep(.42,.68,fb(p*vec2(.055,.075)+vec2(T*.05,-T*.03))),dp=smoothstep(126.,150.,p.y)*smoothstep(161.,152.,p.y)*smoothstep(62.,30.,abs(p.x-89.));
 float cr=vo(p*vec2(.13,.20))*.17,g=zo*dp*K*(.35+.65*br);vec3 k=vec3(.90,.17,.02)*smoothstep(.055,.0,cr)*g+vec3(1.,.62,.20)*smoothstep(.018,.0,cr)*g*.9+vec3(.55,.08,.01)*g*.22;o=vec4(k,max(k.r,0.)*.55);}`;
let GP=null;
const gpu=()=>{if(GP!==null)return GP;const cv=document.createElement('canvas'),g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!g)return GP=0;
 const pr=(v,f)=>{const p=g.createProgram();for(const[t,c]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const s=g.createShader(t);g.shaderSource(s,c);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(p,s)}g.bindAttribLocation(p,0,'a');g.linkProgram(p);return{p,u:n=>g.getUniformLocation(p,n)}};
 try{const A=pr(V1,F1),B=pr(V2,F2),C=pr(V1,F3),Z=pr(V1,F4),fl=(()=>{/* нет дробных кадров у видеокарты: остаётся прежний огонь */if(!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))return 0;try{const N=matchMedia('(pointer:coarse)').matches?160:224,R=[S1,S2,S3,S4,S5].map(f=>pr(V0,f)),sh=pr(V1,S6),mk=(i,f,t)=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,i,N,N,0,f,g.HALF_FLOAT,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);const b=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,b);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,x,0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw 0;g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);return{x,b}},st=[0,0].map(()=>mk(g.RGBA16F,g.RGBA)),pp=[0,0].map(()=>mk(g.R16F,g.RED)),dv=mk(g.R16F,g.RED);g.bindFramebuffer(g.FRAMEBUFFER,null);return{N,R,sh,st,pp,dv,t:-9}}catch(e){g.bindFramebuffer(g.FRAMEBUFFER,null);return 0}})(),H7=pr(V1,S7),H8=pr(V1,S8),mt=g.createTexture(),buf=d=>{const v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);return v},qd=buf(new Float32Array([0,0,1,0,0,1,1,1])),P=[];
  for(let y=18;y<160;y+=.62)for(let x=14;x<166;x+=.62)P.push((x+Math.random()*.6)/180,(y+Math.random()*.6)/180);const pt=buf(new Float32Array(P)),tx=g.createTexture();const put=(t,src)=>{g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v)};
  const bd=(p,A,E,D,T,I)=>{g.useProgram(p.p);g.uniform1i(p.u('A'),0);g.uniform1i(p.u('E'),1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,E);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A);g.uniform1f(p.u('N'),fl?fl.N:1);g.uniform1f(p.u('D'),D);g.uniform1f(p.u('T'),T%600);g.uniform1f(p.u('I'),I)},go=b=>{g.bindFramebuffer(g.FRAMEBUFFER,b);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
  const step=(D,T,I)=>{const F=fl,R=F.R,sw=()=>F.st.reverse();g.viewport(0,0,F.N,F.N);g.disable(g.BLEND);g.bindVertexArray(qd);
   bd(R[0],F.st[0].x,mt,D,T,I);go(F.st[1].b);sw();bd(R[1],F.st[0].x,mt,D,T,I);go(F.st[1].b);sw();bd(R[2],F.st[0].x,mt,D,T,I);go(F.dv.b);
   for(let i=0;i<14;i++){bd(R[3],F.pp[0].x,F.dv.x,D,T,I);go(F.pp[1].b);F.pp.reverse()}bd(R[4],F.st[0].x,F.pp[0].x,D,T,I);go(F.st[1].b);sw();g.bindFramebuffer(g.FRAMEBUFFER,null)};
  const scr=W=>{if(cv.width!==W||cv.height!==W)cv.width=cv.height=W;g.viewport(0,0,W,W);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.BLEND);g.bindVertexArray(qd)};
  const one=(p,W,T,K)=>{scr(W);bd(p,mt,mt,0,T,0);g.uniform1f(p.u('K'),K);g.drawArrays(g.TRIANGLE_STRIP,0,4);return cv};
  return GP={cv,get flow(){return!!fl},/* силуэт курицы, от которого рождается жар */mask(src){if(!mt.on){mt.on=1;put(mt,src)}},get ready(){return!!mt.on},
   char:(W,T,K)=>one(H7,W,T,K),ember:(W,T,K)=>one(H8,W,T,K),
   /* пламя: первый вызов в кадре двигает поток, второй рисует передние языки из него же */
   flame(W,T,I,C,Fr){if(!Fr){let d=T-fl.t;if(d<0||d>1.2){/* огонь появился сразу: даём потоку разгореться */for(let i=0;i<46;i++)step(.022,T-1+i*.022,I)}else for(let n=Math.max(1,Math.min(3,Math.ceil(d/.022))),i=0;i<n&&d>0;i++)step(Math.min(d,.066)/n,T-d+d*(i+1)/n,I);fl.t=T}
    scr(W);bd(fl.sh,fl.st[0].x,mt,0,T,I);g.uniform1f(fl.sh.u('B'),Fr?1:0);g.uniform1f(fl.sh.u('C'),C);g.drawArrays(g.TRIANGLE_STRIP,0,4);return cv},
   load(src){put(tx,src)},
   fire(W,T,I,C_,Fr){if(cv.width!==W||cv.height!==W)cv.width=cv.height=W;g.viewport(0,0,W,W);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.BLEND);g.useProgram(Z.p);g.uniform1f(Z.u('T'),T%600);g.uniform1f(Z.u('I'),I);g.uniform1f(Z.u('C'),C_);g.uniform1f(Z.u('B'),Fr?1:0);g.bindVertexArray(qd);g.drawArrays(g.TRIANGLE_STRIP,0,4);return cv},
   draw(W,T,F){if(cv.width!==W||cv.height!==W)cv.width=cv.height=W;g.viewport(0,0,W,W);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindTexture(g.TEXTURE_2D,tx);
    if(F<1.02){g.useProgram(A.p);g.uniform1f(A.u('T'),T);g.uniform1f(A.u('F'),F);g.bindVertexArray(qd);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
    if(F>0){g.useProgram(C.p);g.uniform1f(C.u('T'),T);g.uniform1f(C.u('F'),F);g.bindVertexArray(qd);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.useProgram(B.p);g.uniform1f(B.u('T'),T);g.uniform1f(B.u('S'),W/180);g.bindVertexArray(pt);g.drawArrays(g.POINTS,0,P.length/2)}return cv}}}catch(e){return GP=0}};
function pepel(im,m){const G=gpu(),cv=document.createElement('canvas');cv.width=cv.height=Q*2;let gk=null;const ug=Array.from({length:11},(_,i)=>{const a=(i*.618)%1,b=.35+.65*((i*.377)%1);return[89+(a-.5)*74*(1-b*.5),156-b*13,.5+1.1*((i*.291)%1),i*1.7]});const g=cv.getContext('2d');g.setTransform(K*2,0,0,K*2,0,0);hen(g,im,{m,st:8.95,F:0,gl:0,bo:1});if(G)G.load(cv);
 let t=G?0:9,lit=0;const GY=139.5,L={y:55.6+13.5,v:0,r:-.08,w:0,x:70.4+13.5,n:0,on:G?0:2};if(!G){L.y=GY;L.r=-.10;L.x=89}
 return{get t(){return t},end(){t=9;L.y=GY;L.r=-.10;L.x=89;L.on=2},
 tick(c,dt,W,im0){t+=dt;if(im0&&!gk){gk=document.createElement('canvas');gk.width=im0.width;gk.height=im0.height;const x=gk.getContext('2d');x.drawImage(im0,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(24,17,15,.46)';x.fillRect(0,0,gk.width,gk.height)}const img=gk;const s=W/180,f=clamp((t-.75)/3.0)*1.12;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,W);
  /* горка растёт, пока сыплется пепел */const pk=ease((t-1.2)/3.0),w=132*s,h=img?w*img.height/img.width:0,px=89*s-w/2,py=160*s-h,pile=()=>{c.save();c.globalAlpha=clamp(pk*2.4);c.translate(89*s,160*s);c.scale(.45+.55*pk,.05+.95*pk);c.translate(-89*s,-160*s);c.drawImage(img,px,py,w,h);c.restore()};
  if(pk>0&&img)pile();
  /* угольки тлеют в глубине горки, за очками: перед стёклами огня нет */if(pk>.35){c.save();c.setTransform(s,0,0,s,0,0);c.globalCompositeOperation='lighter';for(const[x,y,r,q]of ug){const k=clamp((pk-.35)*2)*(.12+.5*(.5+.5*sin(t*1.1+q))**2)*(1-.35*clamp((t-7)/4)),R=r*3.4,z=c.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,`rgba(255,128,50,${.7*k})`);z.addColorStop(.3,`rgba(235,70,20,${.3*k})`);z.addColorStop(1,'rgba(235,50,10,0)');c.fillStyle=z;c.fillRect(x-R,y-R,R*2,R*2)}c.restore()}
  /* очки держатся на голове, потом падают, подскакивают и увязают в пепле */if(L.on<2&&t>2.05){L.on=1;L.v+=330*dt;L.y+=L.v*dt;L.r+=L.w*dt;L.x+=(89-L.x)*dt*2.4;if(L.y>GY&&L.v>0){L.y=GY;L.n++;if(L.n===1)lit=1;L.v*=-.20;L.w=L.n===1?-.6:0;if(L.n>2||Math.abs(L.v)<14){L.on=2;L.v=0}}}if(L.on===2)L.r+=(-.10-L.r)*Math.min(1,dt*9);
  const og=()=>{c.save();c.setTransform(s,0,0,s,0,0);c.translate(L.x,L.y);c.rotate(L.r);ochki(c);c.restore()};
  const fl=t<1.9&&G&&G.flow&&G.ready?.20*(1-ease(t/1.8)):0;if(fl>.01){c.globalAlpha=clamp((1.9-t)*1.4);c.drawImage(G.flame(Math.min(640,W),m+t,fl,1),0,0,W,W);c.globalAlpha=1}if(t<6.6&&G)c.drawImage(G.draw(W,t,f),0,0);if(fl>.01){c.globalAlpha=clamp((1.9-t)*1.4);c.drawImage(G.flame(Math.min(640,W),m+t,fl,1,1),0,0,W,W);c.globalAlpha=1}
  if(G&&pk>.5){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp((pk-.5)*2)*(1-.45*clamp((t-9)/8));c.drawImage(G.ember(Math.min(640,W),t,1),0,0,W,W);c.restore()}og();if(L.on){
   /* передний край горки лежит поверх очков: они утонули в пепле, а не наклеены */if(img&&pk>.2&&L.n){c.save();c.beginPath();c.moveTo(0,W);for(let x=0;x<=180;x+=3)c.lineTo(x*s,(150.2+1.5*sin(x*.31)+1.1*sin(x*.83+2)+.6*sin(x*1.9))*s);c.lineTo(W,W);c.closePath();c.clip();pile();c.restore()}
   }
  /* тонкий дым над пеплом */c.setTransform(s,0,0,s,0,0);if(t>2.6)for(let j=0;j<4;j++){const p=(t*.13+j*.25)%1,x=80+j*7+7*sin(p*5+j*2+t*.3)+12*p*p,y=147-78*p,R=4+17*p,a=.10*sin(p*pi)*clamp((t-2.6)/1.5);const G=c.createRadialGradient(x,y,0,x,y,R);G.addColorStop(0,`rgba(190,184,178,${a})`);G.addColorStop(1,'rgba(190,184,178,0)');c.fillStyle=G;c.fillRect(x-R,y-R,R*2,R*2)}
  const q=lit;lit=0;return q}}}

const Hen_=cv=>{const c=cv.getContext('2d'),o={m:1.9,st:0,F:0,gl:0,hy:0,sq:0,fl:0,lx:0,ly:0,lw:0,jo:0};let im=null,T={st:0,gl:0,ml:0},hold=0,J=-1,JA=8,JN=0,wv=0,WV=0,en=0,sv=0,v=0,B=null,heat=0,ev=()=>0;load().then(a=>im=a).catch(()=>0);
 const near=(a,b,s)=>a<b?Math.min(b,a+s):Math.max(b,a-s);
 /* прыжок: присела, взлетела, приземлилась и спружинила */
 const body=d=>{if(J>=0){J+=d;const u=(J-.10)/.40;if(u<0)o.sq=.11*Math.sin(J/.10*Math.PI/2);else if(u<1){o.hy=JA*4*u*(1-u);o.sq=.11*(1-u*9)*(u<.11)-.05*Math.sin(Math.PI*u);o.fl=.62*Math.sin(Math.PI*Math.min(1,u*1.05))*(.65+.35*Math.cos(u*19))}else{J=-1;o.hy=o.fl=0;sv=2.7;if(JN>0){JN--;J=0;JA*=.82}}}
  else{sv+=(-430*o.sq-17*sv)*d;o.sq+=sv*d;if(Math.abs(o.sq)+Math.abs(sv)<.002)o.sq=sv=0}};
 /* сколько жара на каждом количестве, тысячи ПП */
 const ST=k=>k<200?0:k>=1000?9:[[200,2.35],[300,3.1],[400,4.3],[500,5.2],[600,6],[700,6.9],[800,7.7],[900,8.6]].reduce((a,[x,s])=>k>=x?s:a,0);
 return{rdy:load,on(f){ev=f},get film(){return!!B},get up(){return o.hy},/* сколько огня сейчас и насколько прогорела */get heat(){return o.st},get ash(){return B?clamp((B.t-.6)/2.6):0},hat(h){o.hat=h;if(h)o.gl=T.gl=0},hop(a=7){if(!B&&J<0){JA=a;J=0}},
  /* сидит тихо: без прыжков и взмахов */still(){JN=WV=0;J=-1;o.hy=0},
  look(x,y,w){/* сквозь окно шлема зрачки видно всегда */if(o.hat)y*=.3;o.lx=x;o.ly=y;o.lw=w},
  /* крыло: угол, минуты на часах (null: часов нет) и дрожь звонка *//* куст: null убрать, иначе {z: позади ли он, w: насколько раздвинут, r: дрожь} */bush(b){o.bu=b;if(b&&!hen.bu&&!hen.bl){hen.bl=1;const i=new Image;i.src='assets/sceny/k/h-kust.webp';i.decode().then(()=>{/* уменьшаем один раз, чтобы не мельчил */const q=document.createElement('canvas');q.width=560;q.height=Math.round(560*i.height/i.width);const g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,q.width,q.height);hen.bu=q}).catch(()=>0)}},
  wing(a,m,z,e=60){o.wr=a;o.wm=m;o.wz=z;o.we=e},
  /* вспышка камеры добавляет жара */flash(){heat=Math.min(1,heat+.5)},
  get hot(){return T.st>0&&o.st<T.st-.05},
  set(k,now){if(o.hat)k=Math.min(k,700);const w=v;v=k;T={ml:k>=1000?1:0,st:ST(k),gl:k>=100&&!o.hat?1:0};hold=0;if(B){B=null;o.st=0;o.gl=0}
   /* чем больше очков, тем живее курица: темп, прыжки и взмах крылом */en=k<100?k/100:k<200?.6:.35;JN=k<100?(k>=50)+(k>=80):0;WV=k<100&&k>=20?1.1+k/60:0;wv=0;if(now){JN=WV=0;o.gl=T.gl;o.st=T.ml?9:T.st;o.hy=o.sq=0;heat=1;if(T.ml&&im){B=pepel(im,o.m);B.end()}}else if(w)this.hop(k<100?(k>w?6+k/14:5):k>w?9:6)},
  size(px){const S=Math.max(300,Math.min(1200,Math.round(px)));if(cv.width!==S||cv.height!==S){cv.width=cv.height=S}},
  tick(dt){if(!im)return;const d=Math.min(dt,.05);if(B){if(B.tick(c,d,cv.width,im[1]))ev('drop');return}
   {const g=o.gl;o.gl=near(o.gl,T.gl,d*(T.gl?.62:1.5));/* очки сели на место: тело чуть пружинит */if(g<.62&&o.gl>=.62&&J<0)sv=1.5}if(T.gl&&o.gl>=1||!T.gl){const a=o.st;heat=Math.max(0,heat-d*.35);o.st=near(o.st,T.st,d*(T.st<a?9:1.0+heat*2.6));if(o.st>a&&Math.floor(o.st)>Math.floor(a))ev('fire',Math.floor(o.st))}
   if(T.ml&&o.st>=9){hold+=d;if(hold>.45){B=pepel(im,o.m);ev('ash');return}}
   body(d);if(WV>0&&o.wm==null){wv+=d;const u=clamp(wv/WV);o.wr=-(1.15+.35*en)*Math.sin(Math.PI*Math.min(1,u*1.0))**.6*(1+.22*Math.sin(wv*(13+7*en)));if(u>=1){WV=0;o.wr=0}}o.m+=d*(1+.55*en);c.setTransform(cv.width/180,0,0,cv.width/180,0,0);hen(c,im,o)}}};
Hen_.load=load;return Hen_})();
