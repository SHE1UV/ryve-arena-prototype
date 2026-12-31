/* Каталог, лимиты и промокоды сервер читает из тех же файлов, что и сайт: js/data.js и config.js.
   Поэтому цена на сайте и в заказе всегда одна, а подменить её из браузера нельзя. */
import vm from 'node:vm';
import fs from 'node:fs';
const root=new URL('../',import.meta.url);
const read=f=>fs.readFileSync(new URL(f,root),'utf8');
const box=vm.createContext({window:{},matchMedia:()=>({matches:false})});
vm.runInContext(read('config.js'),box);
vm.runInContext(read('js/data.js')+';globalThis.OUT={SHOP,LIMS,PRC}',box);
export const CFG=box.window.RYVE_CONFIG;
export const configText=read('config.js');
const {SHOP,LIMS,PRC}=box.OUT;
export {LIMS,PRC};
const gameOn=g=>{const x=(CFG.games||{})[g];return !(x===false||x&&(x.on===false||x.shop===false))};
const weekOn=()=>(CFG.sections||{}).weekly!==false;
/* 'pubg/sets/ice@2' → товар, цена, способ выдачи. Выключенного на сайте товара для сервера нет */
export function item(k){
 const m=/^([a-z0-9]+)\/([a-z0-9-]+)\/([a-z0-9-]+)(?:@(\d))?$/i.exec(String(k));if(!m)return null;
 const[,g,c,i,v]=m,G=Object.hasOwn(SHOP,g)&&SHOP[g],C=G&&G.cats.find(x=>x.id===c);
 if(!C||!gameOn(g)||(CFG.shop||{})[g+'/'+c]===false)return null;
 const base=C.items||C.modes.flatMap(x=>x[1]),it=base.concat(C.week&&weekOn()?C.week:[]).find(x=>x.id===i);if(!it)return null;
 const q=it.qv?it.qv[+(v||0)]:null;if(it.qv&&!q||!it.qv&&v)return null;
 return{k:String(k),base:`${g}/${c}/${i}`,g,name:it.full||it.n,sub:q?q[0]:it.in||it.sub||C.n,p:Math.round((q?q[1]:it.p)*100),img:it.img,
  kind:C.cond==='code'?'code':C.cond==='hand'?'hand':'id',noid:!!C.noid,last:!!it.last,units:q?+q[0].replace(/\D/g,''):1}}
