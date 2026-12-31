/* QR-код для любой ссылки до 230 байт, без сторонних библиотек. qrOf(текст) возвращает [размер, путь для svg] */
'use strict';
const QRM={};
function qrOf(text){if(QRM[text])return QRM[text];
 const T=[26,44,70,100,134,172,196,242,292],K=[7,10,15,20,26,18,20,24,30],AL=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46]],d=[...new TextEncoder().encode(text)];
 let v=0;while(v<9&&T[v]-K[v]*(v<5?1:2)<d.length+2)v++;if(v>8)return null;const B=v<5?1:2,N=17+4*(v+1),cap=T[v]-K[v]*B,bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};
 put(4,4);put(d.length,8);d.forEach(x=>put(x,8));put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);const by=[];for(let i=0;i<bits.length;i+=8)by.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=0;by.length<cap;p^=1)by.push(p?17:236);
 /* поправочные байты по Риду и Соломону */
 const E=[],L=[];for(let i=0,x=1;i<255;i++){E[i]=x;L[x]=i;x<<=1;if(x>255)x^=285}const mul=(a,b)=>a&&b?E[(L[a]+L[b])%255]:0;let g=[1];for(let i=0;i<K[v];i++){const n=Array(g.length+1).fill(0);g.forEach((c,j)=>{n[j]^=c;n[j+1]^=mul(c,E[i])});g=n}
 const S_=cap/B,bl=Array.from({length:B},(_,i)=>by.slice(i*S_,(i+1)*S_)),ec=bl.map(b=>{const r=[...b,...Array(K[v]).fill(0)];for(let i=0;i<b.length;i++){const c=r[i];if(c)g.forEach((x,j)=>{r[i+j]^=mul(x,c)})}return r.slice(b.length)}),out=[];
 for(let i=0;i<S_;i++)bl.forEach(b=>out.push(b[i]));for(let i=0;i<K[v];i++)ec.forEach(b=>out.push(b[i]));
 const M=Array.from({length:N},()=>Array(N).fill(0)),F=Array.from({length:N},()=>Array(N).fill(0)),set=(y,x,z)=>{if(y>=0&&x>=0&&y<N&&x<N){M[y][x]=z?1:0;F[y][x]=1}};
 for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const[a,b]of[[0,0],[0,N-7],[N-7,0]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){const r=Math.max(Math.abs(y-3),Math.abs(x-3));set(a+y,b+x,r!==2&&r!==4)}
 const A_=AL[v],e=A_.length-1;A_.forEach((a,i)=>A_.forEach((b,j)=>{if(i===0&&j===0||i===0&&j===e||i===e&&j===0)return;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(a+y,b+x,Math.max(Math.abs(y),Math.abs(x))!==1)}));
 const fmt=m=>{let z=8|m,r=z;for(let i=0;i<10;i++)r=r<<1^(r>>9)*1335;const f=(z<<10|r)^21522,b=i=>f>>i&1;for(let i=0;i<6;i++)set(i,8,b(i));set(7,8,b(6));set(8,8,b(7));set(8,7,b(8));for(let i=9;i<15;i++)set(8,14-i,b(i));for(let i=0;i<8;i++)set(8,N-1-i,b(i));for(let i=8;i<15;i++)set(N-15+i,8,b(i));set(N-8,8,1)};
 fmt(0);if(v>5){let r=v+1;for(let i=0;i<12;i++)r=r<<1^(r>>11)*7973;const w=(v+1)<<12|r;for(let i=0;i<18;i++){const z=w>>i&1,a=N-11+i%3,b=i/3|0;set(a,b,z);set(b,a,z)}}
 let n=0;for(let x=N-1;x>0;x-=2){if(x===6)x=5;for(let i=0;i<N;i++)for(let j=0;j<2;j++){const X=x-j,y=(x+1&2)===0?N-1-i:i;if(!F[y][X]){M[y][X]=n<out.length*8?out[n>>3]>>7-(n&7)&1:0;n++}}}
 const MK=[(y,x)=>(y+x)%2,(y,x)=>y%2,(y,x)=>x%3,(y,x)=>(y+x)%3,(y,x)=>((x/3|0)+(y/2|0))%2,(y,x)=>x*y%2+x*y%3,(y,x)=>(x*y%2+x*y%3)%2,(y,x)=>((x+y)%2+x*y%3)%2],flip=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&!MK[m](y,x))M[y][x]^=1};
 const pen=()=>{let p=0,k=0;for(let y=0;y<N;y++){let a=1,b=1;for(let x=0;x<N;x++){k+=M[y][x];if(x){a=M[y][x]===M[y][x-1]?a+1:1;b=M[x][y]===M[x-1][y]?b+1:1;p+=(a===5?3:a>5?1:0)+(b===5?3:b>5?1:0);if(y&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])p+=3}}}return p+Math.floor(Math.abs(k/N/N-.5)*20)*10};
 let best=0,lo=1e9;for(let m=0;m<8;m++){flip(m);fmt(m);const p=pen();if(p<lo){lo=p;best=m}flip(m)}flip(best);fmt(best);
 let s='';for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(M[y][x]){let w=1;while(x+w<N&&M[y][x+w])w++;s+=`M${x} ${y}h${w}v1h-${w}z`;x+=w-1}return QRM[text]=[N,s]}
