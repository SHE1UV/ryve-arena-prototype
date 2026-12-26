/* RYVE ARENA: виджет для чужих сайтов и стримов.
   widget.html?m=duel|dota|squad&v=score|line|full&t=dark|light|clear
   Счёт считается в js/sim.js, поэтому совпадает с сайтом. С настоящим сервером здесь меняется одна строка: откуда брать lvNow. */
'use strict';
const Q=new URLSearchParams(location.search),X=LV.find(x=>x.id===Q.get('m'))||LV[0],VW=['score','line','full'].includes(Q.get('v'))?Q.get('v'):'score',TH=['dark','light','clear'].includes(Q.get('t'))?Q.get('t'):'dark';
const who=n=>X.tm||X.g==='pubg'?crest(lgT(n)):ini(n,(PLAYERS.find(p=>p.n===n)||{}).c||lgT(n).c[1]);
const wb=(n,k)=>`<b class="num" data-k="${k}">${n}</b>`;
const LOGO='<img class="lg" src="assets/brand/logo-3.svg" alt="RYVE ARENA">',LIVE='<span class="ld"><i></i>В эфире</span>';
const side=(n,s)=>`<div class="tm ${s.w===n?'win':''}">${who(n)}<b>${esc(n)}</b></div>`;
const WR={
 score:s=>`<header><span>${X.n}<small>${X.st}</small></span>${LIVE}</header>${X.g==='pubg'?`<ol class="p3">${s.l.slice(0,3).map((q,i)=>`<li class="${q.al?'':'out'}"><i class="num">${i+1}</i>${crest(lgT(q.n))}<span>${q.n}</span>${wb(q.sum,q.n)}</li>`).join('')}</ol>`:`<div class="vs">${side(X.a,s)}<strong>${wb(s.a,'a')}<i>:</i>${wb(s.b,'b')}</strong>${side(X.b,s)}</div>`}<footer><span>${lvSub(X,s)}</span>${LOGO}</footer>`,
 line:s=>X.g==='pubg'?`${LOGO}<ol>${s.l.slice(0,3).map((q,i)=>`<li class="${q.al?'':'out'}"><i class="num">${i+1}</i>${crest(lgT(q.n))}<span>${q.n}</span>${wb(q.sum,q.n)}</li>`).join('')}</ol>`:`<div class="tm r ${s.w===X.a?'win':''}"><b>${X.a}</b>${who(X.a)}</div><div class="md"><strong>${wb(s.a,'a')}<i>:</i>${wb(s.b,'b')}</strong><small>${lvSub(X,s)}</small></div><div class="tm ${s.w===X.b?'win':''}">${who(X.b)}<b>${X.b}</b></div>`,
 full:s=>`<header><span>${X.n}<small>${X.g==='pubg'?lvSub(X,s):X.st}</small></span>${LIVE}</header>${X.g==='pubg'?`<ol class="tb">${s.l.map((q,i)=>`<li class="${q.al?'':'out'}"><i class="num">${i+1}</i>${crest(lgT(q.n))}<span>${q.n}</span><small class="num">${q.k} устр.</small>${wb(q.sum,q.n)}</li>`).join('')}</ol>`:`<div class="brk">${lvRd(X,s).map(y=>`<div class="bcol"><h3>${y[0]}</h3>${y[1].map(z=>lvBm(z,esc)).join('')}</div>`).join('')}</div>`}<footer><span>Обновляется само</span>${LOGO}</footer>`
};
document.documentElement.className=`w-${VW} t-${TH} g-${X.g}`;document.title=X.n+' | RYVE ARENA';
const R0=document.getElementById('w');R0.href='./#/live/'+X.id;R0.setAttribute('aria-label',`${X.n}, смотреть на RYVE ARENA`);
let was={},step=-1;
function draw(){const c=lvC();if(c===step)return;step=c;const s=lvNow(X);R0.innerHTML=WR[VW](s);R0.querySelectorAll('[data-k]').forEach(e=>{const k=e.dataset.k,v=e.textContent;if(was[k]!==undefined&&was[k]!==v)e.classList.add('pop');was[k]=v})}
draw();setInterval(()=>document.hidden||draw(),500);
