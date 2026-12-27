/* Заставка: ролик, потом логотип улетает в шапку, а под ним проявляется сайт.
   Подключается сразу после #intro, до остальных скриптов, чтобы страница не мелькнула раньше заставки. */
(function(){
  const el=document.getElementById('intro');if(!el)return;
  const v=el.querySelector('video'),skip=el.querySelector('button'),root=document.documentElement,$1=s=>document.querySelector(s);
  let seen=0;try{seen=sessionStorage.getItem('intro');sessionStorage.setItem('intro',1)}catch(e){}
  const net=navigator.connection||{}; // экономия трафика и совсем слабая сеть: сразу сайт
  if(seen||net.saveData||/2g/.test(net.effectiveType||'')||matchMedia('(prefers-reduced-motion:reduce)').matches){el.remove();return}

  // ролики: файл, размер, масштаб логотипа в кадре. Берётся ближайший по пропорциям экрана
  const FILES=[['wide',3440,1440,.5],['pc',1920,1080,.48],['tablet',2048,1536,.42],['tablet-v',1536,2048,.26],['phone',1080,1920,.39],['phone-tall',1080,2464,.39]];
  const box0=()=>{const r=el.getBoundingClientRect();return{w:r.width||innerWidth,h:r.height||innerHeight}};
  // рамки слов [x0,x1,y0,y1] в макете логотипа; LOGO_AT: с этой секунды логотип в ролике уже стоит
  const RY=[.26146,.77214,.325,.43981],AR=[.18932,.81641,.5088,.64259],LOGO_AT=2.25;
  let F,done=false,t,t0;
  const place=b=>{const S=box0(),s=Math.max(S.w/F[1],S.h/F[2]),m=F[3]/.3125*(F[1]>F[2]?F[2]/2:F[1]/1.12)*s,X=x=>S.w/2+(x-.502)*m,Y=y=>S.h/2+(y-.4835)*m*.5625;
    return{x:X(b[0]),y:Y(b[2]),w:X(b[1])-X(b[0]),h:Y(b[3])-Y(b[2])}};
  const finish=()=>{el.remove();root.classList.remove('intro-on')};
  const fade=()=>{const i=$1('#top .logo img');if(i)i.style.visibility='';el.classList.add('out');reveal(0);setTimeout(finish,400)};

  // сайт проявляется снизу вверх, блок за блоком
  function reveal(d){
    const up=(n,i,y)=>n&&n.animate(y?[{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}]:[{opacity:0},{opacity:1}],/* без сдвига не ставим и transform: с ним закреплённая сцена магазина считает место от блока, а не от экрана, и потом прыгает */{duration:700,delay:d+i*70,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
    root.classList.remove('intro-on');setTimeout(()=>dispatchEvent(new Event('ryve-shown')),d);
    up($1('#scb'),0,0);
    document.querySelectorAll('#top>div>:not(.logo)').forEach(n=>up(n,1,0));
    [...document.querySelectorAll('#main>*')].filter(n=>n.getBoundingClientRect().top<innerHeight).forEach((n,i)=>up(n,1+i,document.body.classList.contains('shop')?0:34)); // в магазине в это время включается ангар, поэтому там ничего не ездит
    up($1('#foot'),4,0);const tabs=$1('#tabs');tabs&&tabs.animate([{opacity:0},{opacity:1}],{duration:600,delay:d+260,easing:'ease-out',fill:'backwards'});
  }

  async function land(){
    // сайт мог ещё не загрузиться: ждём шапку на последнем кадре
    let img;for(let i=0;i<50&&!((img=$1('#top .logo img'))&&img.complete&&img.getBoundingClientRect().width);i++)await new Promise(f=>setTimeout(f,60));
    if(!img||!img.getBoundingClientRect().width||v.currentTime<LOGO_AT)return fade();
    let svg;try{svg=new DOMParser().parseFromString(await(await fetch(img.src)).text(),'image/svg+xml').documentElement}catch(e){return fade()}
    if(svg.querySelectorAll('path').length<2)return fade();
    const mark=document.createElement('div');mark.className='intro-mark';el.append(mark);
    const o=el.getBoundingClientRect(),r=img.getBoundingClientRect(),q=r.width/svg.viewBox.baseVal.width;
    const words=[...svg.querySelectorAll('path')].slice(0,2).map((p,i)=>{
      const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),g=document.createElementNS(s.namespaceURI,'g');
      s.setAttribute('fill-rule','evenodd');g.append(document.importNode(p,true));s.append(g);mark.append(s);
      const b=g.getBBox(),a=place(i?AR:RY),to={x:r.x-o.x+b.x*q,y:r.y-o.y+b.y*q,w:b.width*q,h:b.height*q};
      s.setAttribute('viewBox',`${b.x} ${b.y} ${b.width} ${b.height}`);s.setAttribute('preserveAspectRatio','none');
      s.style.cssText=`left:0;top:0;width:${a.w}px;height:${a.h}px;transform:translate(${a.x}px,${a.y}px)`;
      return{s,a,to}});
    await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f)));
    img.style.visibility='hidden';v.style.visibility='hidden';skip.remove();el.style.pointerEvents='none';
    // слова летят по одной кривой; ARENA поднимается на строку последней, чтобы не задеть RYVE ARENA
    const D=860,E=t=>{t=Math.min(1,t);const a=t**2.6;return a/(a+(1-t)**3.4)},mix=(a,b,p)=>a+(b-a)*p;
    const fl=words.map(({s,a,to},i)=>s.animate([...Array(49)].map((_,n)=>{const p=E(n/48/.84),y=i?E(n/48):p;
      return{transform:`translate(${mix(a.x,to.x,p)}px,${mix(a.y,to.y,y)}px) scale(${mix(1,to.w/a.w,p)},${mix(1,to.h/a.h,p)})`}}),{duration:D,fill:'both'}));
    el.animate([{backgroundColor:'#000'},{backgroundColor:'#0000'}],{duration:420,delay:330,easing:'ease-out',fill:'both'});
    reveal(400);
    await Promise.all(fl.map(x=>x.finished)).catch(()=>{});
    [img,$1('#top .logo img')].forEach(n=>n&&(n.style.visibility=''));
    requestAnimationFrame(finish);
  }
  const end=()=>{if(done)return;done=true;clearTimeout(t);clearTimeout(t0);removeEventListener('keydown',esc);land().catch(fade)},esc=e=>{if(e.key==='Escape')end()};

  root.classList.add('intro-on');el.hidden=false;
  const S=box0(),R=Math.log(S.w/S.h);F=FILES.reduce((a,b)=>Math.abs(Math.log(b[1]/b[2])-R)<Math.abs(Math.log(a[1]/a[2])-R)?b:a);
  // большой или плотный экран: ролик для ПК в 2K
  v.src=`assets/brand/intro/${F[0]==='pc'&&S.w*devicePixelRatio>2200?'pc-2k':F[0]}.mp4`;
  t=setTimeout(end,5500);t0=setTimeout(()=>{if(!v.currentTime)end()},2200); // ролик не успевает загрузиться: не держим человека на чёрном экране
  v.onended=end;v.onerror=end;skip.onclick=end;addEventListener('keydown',esc);const p=v.play();p&&p.catch(end);
})();
