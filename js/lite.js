/* RYVE ARENA: лёгкая графика и события для статистики.
   Lite.on: сцены магазина рисуются мельче и с более простым сглаживанием. Режим задаёт graphics в config.js.
   В режиме auto она включается на Android с памятью до 4 ГБ, при экономии трафика или если сцена три секунды идёт медленнее 24 кадров. */
'use strict';
const Lite=(()=>{const m=(window.RYVE_CONFIG||{}).graphics||'auto',nv=navigator,mem=nv.deviceMemory||8,and=/Android/i.test(nv.userAgent);
 let was=0;try{was=+sessionStorage.getItem('ryve-lite')||0}catch(e){}
 const o={on:m==='lite'||m==='auto'&&!!(was||and&&(mem<=4||(nv.hardwareConcurrency||8)<=4)||(nv.connection||{}).saveData),t:0,n:0};
 /* кадр сцены: долгие паузы при загрузке и в скрытой вкладке не считаем */
 o.see=dt=>{if(m!=='auto'||o.on||document.hidden)return;if(dt>=.12||dt<=0){o.t=o.n=0;return}o.t+=dt;o.n++;if(o.t<3)return;if(o.n/o.t<24){o.on=true;try{sessionStorage.setItem('ryve-lite',1)}catch(e){}dispatchEvent(new Event('resize'))}o.t=o.n=0};
 return o})();
/* событие для статистики: имя и данные без ников, почты и игровых ID. Выключено, пока track не true */
const track=(name,data={})=>{if((window.RYVE_CONFIG||{}).track!==true)return;dispatchEvent(new CustomEvent('ryve:track',{detail:{name,data,page:(location.hash.split('/')[1]||'home'),at:Date.now()}}))};
