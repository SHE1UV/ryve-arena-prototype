/* Киберспортивные игры RYVE ARENA сверх трёх основных, выбор игры и регионы магазина.
   Ладдеры, серии и статистика игроков есть у PUBG Mobile, CS2 и Dota 2, у остальных игр турниры, команды и новости. */
'use strict';
/* свои знаки игр: рисунок RYVE ARENA, контуры в квадрате 24×24 */
Object.assign(GLG,{
 ryve:'M1.00 4.56L20.67 4.56L22.35 6.33L22.35 10.62L21.09 11.89L1.03 13.23zM4.82 7.06L4.82 10.34L18.37 10.34L18.65 10.06L18.65 7.37L18.34 7.06zM1.03 13.96L4.82 13.71L4.84 19.44L1.06 19.44zM9.95 13.32L16.38 12.90L23.00 19.44L16.18 19.44z',
 ml:'M12 1.400l8.600 3.400v8.300c0 4.700-3.600 7.900-8.600 9.500-5-1.600-8.600-4.800-8.600-9.500V4.800zM6.900 16.300h2.500v-4.200l2.600 3.900 2.600-3.900v4.200h2.500V7.600h-2.600L12 11.700 9.500 7.600H6.900z',
 r6:'M12 1.200l9.200 3.300v8.800c0 4.700-3.900 7.700-9.200 9.500-5.300-1.800-9.200-4.800-9.200-9.500V4.500zM15 6h-3.300C9.200 6 7.700 7.600 7.700 10.200v4c0 2.700 1.600 4.300 4.300 4.300s4.300-1.500 4.300-3.900-1.500-3.800-3.900-3.800c-.8 0-1.500.2-2.100.5V10.200c0-1.200.6-1.800 1.700-1.800h3zM12 12.900c1.200 0 1.800.6 1.800 1.700s-.6 1.700-1.800 1.700-1.700-.6-1.700-1.700.5-1.700 1.700-1.700z',
 apex:'M12 1.500l10.800 20.300h-6.200L12 12.600l-4.600 9.200H1.200zM12 15.600l3 5.600-3-1.300-3 1.300z',
 so2:'M10.800.8h2.400v3.300a8 8 0 0 1 6.700 6.700h3.300v2.400h-3.300a8 8 0 0 1-6.700 6.700v3.300h-2.400v-3.300a8 8 0 0 1-6.700-6.700H.8v-2.400h3.300a8 8 0 0 1 6.700-6.700zM12 6.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM12 9.700a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z',
 fortnite:'M6.600 1.300h11.200l-.5 4.900h-5.200v3.900h4.500l-.4 4.700h-4.100v7.400l-5.500.6z',
 fc:'M12 1.200a10.800 10.800 0 1 1 0 21.600 10.800 10.800 0 0 1 0-21.600zM12 7.400L7.600 10.600l1.700 5.200h5.400l1.700-5.200zM12 4.900l3-2.200a9.800 9.800 0 0 0-6 0zM18.800 9.800l3 2.200a9.800 9.800 0 0 0-1.900-5.700zM16.200 17.800l-1.100 3.500a9.800 9.800 0 0 0 4.800-3.500zM7.800 17.800H4.100a9.800 9.800 0 0 0 4.800 3.500zM5.200 9.800L4.100 6.300A9.800 9.800 0 0 0 2.200 12z',
 ff:'M13.200.9c.5 4.200 6.500 6.300 6.500 13.100 0 5-3.300 8.900-7.700 8.900s-7.700-3.500-7.700-7.900c0-3.300 1.800-5.500 3.300-7.200.2 1.900.9 3 2 3.500-.3-4 .6-7.700 3.600-10.400zM12.300 12.800c-1.700 1.600-2.900 2.900-2.900 4.700a2.700 2.700 0 0 0 5.400 0c0-1.800-1.200-3-2.500-4.700z',
 brawl:'M12 1l3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 17.800l-6.600 3.700 1.400-7.500L1.300 8.800l7.500-.9zM9.700 9.900a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM14.300 9.900a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9.600 14.200v1.300h4.800v-1.300z',
 clash:'M1.300 6.200l5.400 4.300L12 2.800l5.300 7.700 5.400-4.300-2 11.300H3.300zM3.600 19.100h16.800v2.700H3.600zM12 10.700l-2 2.500 2 2.500 2-2.500z',
 codm:'M12 1.300l10 6.500v4.600l-10-6.500-10 6.500V7.800zM12 9.300l10 6.500v4.600l-10-6.500-10 6.500v-4.600zM12 17.600l3.500 2.500L12 22.700l-3.500-2.600z',
 ow2:'M12 1.200a10.800 10.800 0 1 1 0 21.600 10.800 10.800 0 0 1 0-21.600zM12 4.200a7.800 7.800 0 0 0-5.600 2.400l1.500 1.700a5.900 5.900 0 0 1 8.200 0l1.500-1.700A7.800 7.800 0 0 0 12 4.200zM5 8.600A7.800 7.800 0 0 0 5.700 16.600L10.900 11.700V8.900zM19 8.600L13.100 8.900v2.800l5.200 4.900A7.800 7.800 0 0 0 19 8.600zM7 18a7.800 7.800 0 0 0 10 0l-5-4.300z'});
GLG.mlbb=GLG.ml;for(const k of['mlbb','ml','r6','apex'])delete GLT[k];

/* t: крупное имя, h: зачем заходить, cur: чем платим за победу */
Object.assign(MORE,Object.fromEntries([
 ['valorant','VALORANT','VALORANT','VALORANT'],['ml','Mobile Legends','MLBB','MOBILE LEGENDS'],['so2','Standoff 2','Standoff 2','STANDOFF 2'],['lol','League of Legends','LoL','LEAGUE OF LEGENDS'],
 ['fortnite','Fortnite','Fortnite','FORTNITE'],['fc','EA SPORTS FC','EA FC','EA SPORTS FC'],['apex','Apex Legends','Apex','APEX LEGENDS'],['r6','Rainbow Six Siege','R6 Siege','RAINBOW SIX'],
 ['ff','Free Fire','Free Fire','FREE FIRE'],['brawl','Brawl Stars','Brawl Stars','BRAWL STARS'],['clash','Clash Royale','Clash R.','CLASH ROYALE'],['codm','Call of Duty: Mobile','CoD Mobile','CALL OF DUTY'],['ow2','Overwatch 2','OW 2','OVERWATCH 2']]
 .map(([k,n,s,t])=>[k,{n,s,t,ic:k,bg:`hero/${k}.webp`}])));
const AG=Object.assign({},GAMES,MORE),gmO=g=>AG[g]||{n:g,s:g,t:g,ic:'pad'};
/* точка кадра баннера: широкий экран, телефон */
const HP={cs2:['100% 50%','88% 50%'],dota:['100% 30%','64% 40%'],valorant:['100% 20%','48% 50%'],ml:['100% 30%','62% 40%'],so2:['100% 40%','62% 50%'],lol:['100% 22%','68% 40%'],fortnite:['100% 40%','82% 50%'],fc:['100% 50%','77% 50%'],apex:['100% 30%','94% 50%'],r6:['100% 50%','77% 50%'],ff:['100% 24%','74% 40%'],brawl:['100% 60%','36% 50%'],clash:['100% 45%','52% 50%'],codm:['100% 40%','34% 50%'],ow2:['100% 40%','48% 50%']};
/* обещание игры на главной */
const GH={pubg:'Падай в лобби, забирай UC',cs2:'Дуэли и турниры пятёрок с призами',dota:'Мид на мид и командные турниры',valorant:'Собери пятёрку и забери сайт',ml:'Пять на пять, прямо с телефона',so2:'Быстрые матчи с телефона',lol:'Турниры Ущелья для своей пятёрки',fortnite:'Последний на острове берёт приз',fc:'Один на один, без случайных команд',apex:'Тройками за титул чемпионов',r6:'Штурм и защита за призы',ff:'Десять минут до победы',brawl:'Три на три, матч за три минуты',clash:'Дуэли колод каждый вечер',codm:'Пятёрки, карты и быстрые раунды',ow2:'Своя пятёрка против всех'};
/* королевские битвы играют сериями карт, без сетки */
const BRS=new Set(['pubg','fortnite','apex','ff']),isBR=g=>BRS.has(g);
/* турниры: игра, код, имя, формат, день, время, занято, мест, приз, карта, матчи, победитель */
/* свои обложки у турниров, остальным достаётся общая картинка игры */
const XCI={v1:'val-team',v2:'val-duel',v0:'val-team',m1:'ml-tower',m2:'ml-duel',m3:'ml-five'};
const XC=[
 ['valorant','v1','VALORANT Open','5×5',1,'19:00',11,16,'20 000 ₽','Ascent, Haven','BO1, финал BO3'],['valorant','v2','Дуэль на Bind','1×1',0,'21:30',23,32,'2 500 ₽','Bind','До 13 раундов'],['valorant','v3','Турнир выходного дня','5×5',6,'17:00',5,16,'15 000 ₽','Lotus, Split','BO3'],['valorant','v0','VALORANT Open, выпуск 1','5×5',-6,'19:00',16,16,'20 000 ₽','Ascent','BO1','Night Shift'],
 ['ml','m1','Land of Dawn Night','5×5',2,'19:00',10,16,'15 000 ₽','Draft Pick','BO1, финал BO3'],['ml','m2','Дуэль героев','1×1',0,'20:00',19,32,'1 500 ₽','Режим 1 на 1','До 2 побед'],['ml','m3','Вечерние пятёрки','5×5',8,'20:00',4,16,'10 000 ₽','Draft Pick','BO3'],
 ['so2','s1','Standoff Night','5×5',1,'20:30',12,16,'12 000 ₽','Sandstone, Rust','BO1, финал BO3'],['so2','s2','Дуэли на Rust','1×1',0,'19:30',27,32,'1 500 ₽','Rust','До 10 побед'],['so2','s3','Пары на Province','2×2',4,'21:00',14,32,'4 000 ₽','Province','До 8 раундов'],
 ['lol','l1','Турнир Ущелья','5×5',3,'19:00',9,16,'18 000 ₽','Ущелье призывателей','BO1, финал BO3'],['lol','l2','Дуэль на миду','1×1',1,'21:00',16,32,'2 000 ₽','Воющая бездна','До 2 побед'],
 ['fortnite','f1','Остров в одиночку','Соло',0,'20:00',61,100,'6 000 ₽','Battle Royale','3 карты'],['fortnite','f2','Дуо без строительства','Дуо',5,'19:00',22,50,'8 000 ₽','Zero Build','4 карты'],
 ['fc','c1','RYVE ARENA Champions','1×1',2,'20:00',25,32,'5 000 ₽','Матч 2×6 минут','До 2 побед'],['fc','c2','Быстрый турнир FC','1×1',0,'22:00',13,16,'1 500 ₽','Матч 2×4 минуты','Один матч'],
 ['apex','a1','Битва троек','Трио',4,'19:00',13,20,'12 000 ₽','World’s Edge, Olympus','4 карты'],['apex','a2','Последний отряд','Трио',11,'18:00',6,20,'9 000 ₽','Storm Point','3 карты'],
 ['r6','r1','Siege Clash','5×5',5,'20:00',7,16,'16 000 ₽','Clubhouse, Oregon','BO1, финал BO3'],['r6','r2','Дуэль оперативников','1×1',3,'21:00',15,32,'2 000 ₽','House','До 5 раундов'],
 ['ff','i1','Booyah Night','Сквад',2,'18:00',9,12,'9 000 ₽','Bermuda, Purgatory','4 карты'],['ff','i2','Соло на Bermuda','Соло',0,'21:00',37,48,'1 800 ₽','Bermuda','2 карты'],
 ['brawl','b1','Звёздный турнир','3×3',1,'18:00',21,32,'6 000 ₽','Броубол, Захват кристаллов','BO3'],['brawl','b2','Нокаут вечером','3×3',4,'19:30',12,32,'3 000 ₽','Нокаут','BO3'],
 ['clash','k1','Королевская дуэль','1×1',0,'19:00',41,64,'3 000 ₽','Своя колода','До 2 побед'],['clash','k2','Битва колод','1×1',3,'20:00',26,64,'4 500 ₽','Четыре разные колоды','До 3 побед'],
 ['codm','d1','Nuketown Night','5×5',3,'19:30',8,16,'10 000 ₽','Nuketown, Standoff','BO3'],['codm','d2','Перестрелка','1×1',1,'22:00',18,32,'1 500 ₽','Shipment','До 20 устранений'],
 ['ow2','o1','Overwatch Weekend','5×5',6,'18:00',6,16,'14 000 ₽','Контроль, сопровождение','BO3'],['ow2','o2','Дуэль на Ecopoint','1×1',2,'21:30',11,32,'1 500 ₽','Ecopoint','До 5 побед']];
CUPS.push(...XC.map(([g,id,n,f,off,at,c,max,prize,map,len,win])=>Object.assign({id:'x-'+id,g,n,f,off,at,c,max,prize,map,len,img:`cups/${XCI[id]||'g-'+g}.webp`},win?{win}:{})));
TEAMS.push(...[
 ['ascend','valorant','Ascend Five','Капитан',1,'Опытные','20:00',['#FDA4AF','#9F1239'],1,5,'Готовимся к VALORANT Open, играем четыре вечера в неделю.'],
 ['dawn','ml','Dawn Riders','Поддержка',1,'Средний','19:00',['#93C5FD','#1E3A8A'],0,5,'Играем драфт, разбираем матчи голосом.'],
 ['spike','valorant','Spike Rush Hour','Контроллер',2,'Средний','20:30',['#FCA5A5','#881337'],3,5,'Нужны двое на вечерние пятёрки, играем с голосом.'],
 ['ember','valorant','Ember Squad','Любая роль',1,'Новички','18:00',['#FDBA74','#9A3412'],0,5,'Учимся вместе, ошибки разбираем спокойно.'],
 ['abyss','ml','Abyss Guard','Капитан',1,'Опытные','21:00',['#C4B5FD','#4C1D95'],2,5,'Готовимся к Land of Dawn Night, нужен лидер драфта.'],
 ['lane3','ml','Third Lane','Любая роль',2,'Новички','18:30',['#6EE7B7','#065F46'],1,5,'Играем с телефона после учёбы и работы.'],
 ['sand2','so2','Sandstone Crew','Снайпер',2,'Средний','18:30',['#FDE68A','#92400E'],2,5,'Собираемся на Standoff Night.'],
 ['rift','lol','Rift Keepers','Поддержка',1,'Опытные','20:30',['#A5F3FC','#155E75'],3,5,'Ищем пятого на Турнир Ущелья.'],
 ['trio','apex','Third Party','Любая роль',1,'Средний','21:00',['#FCA5A5','#7F1D1D'],1,3,'Нужен третий, играем спокойно и вдумчиво.'],
 ['breach','r6','Breach Unit','Любая роль',2,'Опытные','21:00',['#E5E7EB','#374151'],2,5,'Учим карты и раскидки, нужны двое.'],
 ['booyah','ff','Booyah Boys','Штурмовик',1,'Средний','18:00',['#FDBA74','#C2410C'],0,4,'Три друга, нужен четвёртый.'],
 ['gems','brawl','Gem Grabbers','Любая роль',1,'Новички','17:30',['#FDE047','#A16207'],3,3,'Играем после учёбы, рады новичкам.'],
 ['nuke','codm','Nuketown Five','Штурмовик',2,'Средний','20:00',['#BBF7D0','#166534'],1,5,'Собираем пятёрку на Nuketown Night.'],
 ['payload','ow2','Payload Pals','Поддержка',1,'Средний','19:30',['#C4B5FD','#5B21B6'],0,5,'Есть два танка, нужна поддержка.']]
 .map(([id,g,n,need,seats,lv,at,c,k,size,about])=>({id,g,n,need,seats,lv,mic:1,at,c,k,size,about})));

/* ---------- главная: чем игра продаёт себя ---------- */
const gSum=(l,z)=>l.filter(c=>c.prize.includes(z)).reduce((s,c)=>s+money(c.prize),0);
const gNext=g=>nextOf(g).find(c=>!joined(c.id)&&c.c<c.max&&sdFit(c)&&ownCup(c));
function gFacts(g){const l=nextOf(g);if(!l.length)return'';const uc=gSum(l,'UC'),rb=gSum(l,'₽'),c=gNext(g)||l[0];
 return`<div class="gfx"><a href="#/cups"><b class="num">${l.length}</b><span>${plw(l.length,'турнир открыт','турнира открыто','турниров открыто')}</span></a><a href="#/cups"><b class="num">${uc?nf(uc)+' UC':nf(rb)+' ₽'}</b><span>призовой фонд</span></a><a href="#/cups/${c.id}"><b class="num">${c.off<2?c.at:dm(c.off).replace(/ (...).*/,' $1')}</b><span>${c.off===0?'старт сегодня':c.off===1?'старт завтра':'ближайший'}</span></a></div>`}
/* на главной всегда видны три игры, выбранная среди них, остальные листаются */
let gmAt='',gmEl=null;
function gmRow(){const t=$('.many .games');if(!t)return;const a=[...t.children].filter(x=>x.matches('button'));if(!a.length)return;const i=Math.max(0,a.findIndex(x=>x.getAttribute('aria-pressed')==='true')),m=Math.min(3,a.length),s=Math.max(0,Math.min(Math.max(0,i-1),a.length-m)),x0=a[0].offsetLeft;
 t.style.setProperty('--three',a[s+m-1].offsetLeft+a[s+m-1].offsetWidth-a[s].offsetLeft+'px');const k=S.game+innerWidth;if(gmAt!==k||gmEl!==t){gmAt=k;gmEl=t;t.scrollLeft=a[s].offsetLeft-x0}rowMark(t)}
addEventListener('resize',()=>typeof $==='function'&&gmRow());
/* ---------- регионы магазина ---------- */
const FLG={
 ru:'<path fill="#fff" d="M0 0h24v8H0z"/><path fill="#1C57C4" d="M0 8h24v8H0z"/><path fill="#E0322F" d="M0 16h24v8H0z"/>',
 tr:'<path fill="#E30A17" d="M0 0h24v24H0z"/><circle cx="10" cy="12" r="6" fill="#fff"/><circle cx="11.700" cy="12" r="4.800" fill="#E30A17"/><path fill="#fff" d="M14.300 12l3.300-1.100-2 2.800V10.300l2 2.800z"/>',
 us:'<path fill="#fff" d="M0 0h24v24H0z"/><path fill="#C8283C" d="M0 0h24v3.430H0zM0 6.860h24v3.430H0zM0 13.710h24v3.430H0zM0 20.570h24V24H0z"/><path fill="#27408B" d="M0 0h13v13.710H0z"/><path fill="#fff" d="M3 2.600l.6 1.300H5L4 4.800l.4 1.400L3 5.400l-1.400.8.4-1.400-1-.9h1.400zM9 2.600l.6 1.300H11l-1 .9.4 1.400L9 5.400l-1.400.8.4-1.400-1-.9h1.400zM6 7.400l.6 1.300H8l-1 .9.4 1.400-1.400-.8-1.400.8.4-1.400-1-.9h1.400z"/>',
 gl:'<path fill="#123A6B" d="M0 0h24v24H0z"/><g fill="none" stroke="#8FD0FF" stroke-width="1.500"><circle cx="12" cy="12" r="7.500"/><path d="M4.500 12h15M12 4.500c4.600 4.700 4.600 10.300 0 15M12 4.500c-4.600 4.700-4.600 10.300 0 15"/></g>'};
const flg=k=>`<span class="flg" aria-hidden="true"><svg viewBox="0 0 24 24">${FLG[k]}</svg></span>`;
const REG={
 valorant:[{id:'ru',fl:'ru',n:'Россия и СНГ',d:'Для аккаунтов региона Россия',img:'reg/rg-ru.webp',bg:'reg/bg-ru.webp'},{id:'tr',fl:'tr',n:'Турция',d:'Только для турецкого аккаунта',img:'reg/rg-tr.webp',bg:'reg/bg-tr.webp'},{id:'us',fl:'us',n:'США',d:'Для аккаунтов региона США',img:'reg/rg-us.webp',bg:'reg/bg-us.webp',soon:1}],
 ml:[{id:'ru',fl:'ru',n:'Россия, СНГ, Беларусь',s:'Россия и СНГ',d:'Для аккаунтов этого региона',img:'reg/rg-mlru.webp',bg:'reg/bg-mlru.webp',pos:'82% 50%'},{id:'gl',fl:'gl',n:'Global, без СНГ',s:'Global',d:'Для аккаунтов других регионов',img:'reg/rg-mlgl.webp',bg:'reg/bg-mlgl.webp',pos:'86% 50%'}]};
const RGH={valorant:['Регион виден в настройках аккаунта Riot. Код другого региона не активируется.','Где посмотреть регион Riot'],ml:['Регион привязан к игровому аккаунту. Выдача идёт по User ID и Zone ID.','Как узнать свой регион']};
SHOP.valorant.cats[0].rg='ru';
SHOP.valorant.cats.push({id:'vp-tr',as:'vp',rg:'tr',n:'VP',cond:'code',noid:1,ic:'vp-pair',items:[[825,540,'vp-small'],[2925,1827,'vp-pile'],[4325,2645,'vp-large'],[8900,5296,'vp-stack']].map(([v,p,i])=>it('t'+v,nf(v)+' VP',p,i,{v}))});
SHOP.ml.cats.forEach(c=>c.rg='ru');
SHOP.ml.cats.push({id:'dia-gl',as:'dia',rg:'gl',n:'Алмазы',cond:'gift',ic:'ml-diamonds-2',items:[[50,5,95],[150,15,262],[250,25,428],[500,65,851],[1000,155,1695],[1500,265,2588],[2500,475,4311],[5000,1000,8602]].map(([a,b,p],i)=>it('g'+a,nf(a)+' + '+nf(b),p,'ml-diamonds-'+(i+1),{full:nf(a)+' + '+nf(b)+' алмазов'}))},
 {id:'pass-gl',as:'pass',rg:'gl',n:'Пропуски',cond:'gift',ic:'ml-weekly',items:[it('gwk','Алмазный пропуск',178,'ml-weekly'),it('gtw','Сумеречный пропуск',708,'ml-twilight')]});
const regOf=(g,id)=>(REG[g]||[]).find(x=>x.id===id);
const regCur=g=>regOf(g,(S.reg||{})[g]);
/* имя региона товара для корзины и заказа */
const regNm=(g,C)=>C.rg&&regOf(g,C.rg)?(regOf(g,C.rg).s||regOf(g,C.rg).n):'';
/* витрина игры в выбранном регионе */
const shopG=(g,c)=>{const G=SHOP[g];if(!REG[g])return G;const cc=G.cats.find(x=>x.id===c),r=cc&&cc.rg||regCur(g)&&regCur(g).id||'ru';return Object.assign({},G,{rg:r,cats:G.cats.filter(x=>x.rg===r)})};
const regFrom=(g,id)=>{const l=SHOP[g].cats.filter(c=>c.rg===id).flatMap(all);return l.length?[l.length,Math.min(...l.map(i=>i.p))]:null};
/* нужен ли сначала выбор региона */
const regAsk=r=>r[0]==='shop'&&!!REG[r[1]]&&(r[2]==='region'||!regCur(r[1])&&!SHOP[r[1]].cats.some(c=>c.id===r[2]));
const regChip=(g,rg)=>{const x=regOf(g,rg);return x?`<a class="rgc" href="#/shop/${g}/region" aria-label="Регион аккаунта: ${x.n}. Сменить">${flg(x.fl)}<span><small>Регион аккаунта</small><b>${x.s||x.n}</b></span><em>Сменить</em>${ic('d')}</a>`:''};
/* выбор региона: фон на весь экран меняется вместе с регионом, портрет рассечён, по разрезу проходит луч */
const rgRune=`<svg class="rgu" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="94" stroke-width="2.500"/><circle cx="100" cy="100" r="80" stroke-width="7" stroke-dasharray="2 10.560" opacity=".8"/><path d="M100 14 186 100 100 186 14 100zM39.200 39.200h121.600v121.600H39.200z" stroke-width="1.800" opacity=".7"/><circle cx="100" cy="100" r="44" stroke-width="1.800"/></g></svg>`;
const rgMl=x=>`<span class="rgb"><i class="rf">${pic(x.img)}</i>${rgRune}<span class="rgp1" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--a:${i*36}deg;--i:${i%3}"></i>`).join('')}</span></span>`;
const rgArt=x=>`<span class="rgb"><i class="ra1">${pic(x.img)}</i><i class="ra2">${pic(x.img)}</i><span class="rgm" aria-hidden="true"><s><u></u><b></b><em></em></s><q></q>${[0,1,2,3,4,5,6].map(i=>`<i style="--i:${i};--d:${i%2?1:-1}"></i>`).join('')}</span></span>`;
function regPage(g){const cur=regCur(g),G=SHOP[g],l=REG[g].filter(x=>x.soon||regFrom(g,x.id)),on=cur||l[0];
 return`<div class="ph rgh"><a class="ib box" href="${cur?'#/shop/'+g:'#/shop'}" aria-label="Назад">${ic('l')}</a><h1>${G.n}</h1></div>
 <section class="rgp" data-g="${g}"><div class="rgw" data-keep data-key="rgw-${g}" aria-hidden="true">${l.map(x=>`<img src="${IMG+x.bg}" alt="" data-r="${x.id}"${x===on?' class="on"':''}${x.pos?` style="object-position:${x.pos}"`:''}>`).join('')}</div>
 <div class="rgx"><h2>Выбери свой регион</h2><p>Регион аккаунта ${g==='ml'?'Mobile Legends':'Riot'}</p><div class="rgl" role="group" aria-label="Регион аккаунта">${l.map(x=>{const f=regFrom(g,x.id),c=cur&&cur.id===x.id;return`<button class="rgo ${c?'on':''}" data-a="reg" data-v="${g}|${x.id}" data-r="${x.id}" data-key="rg-${x.id}"${x.soon?' disabled':''} aria-pressed="${!!c}"><span class="rga">${g==='ml'?rgMl(x):rgArt(x)}${g==='valorant'?`<i class="fla">${pic('reg/flag-'+x.fl+'.png','','st')}${x.soon?'':pic('reg/flag-'+x.fl+'.apng','','mv')}</i>`:flg(x.fl)}</span><span class="rgt"><b>${x.n}</b><small>${x.d}</small><em>${x.soon?'Скоро в продаже':`${pl(f[0],'номинал','номинала','номиналов')}, от ${rub(f[1])}`}</em></span>${x.soon?'':`<span class="go-a">${ic(c?'ok':'r')}</span>`}</button>`}).join('')}</div>
 <p class="rgq">${RGH[g][0]} <a href="#/help/new/shop">Помочь с выбором</a></p></div></section>`}
{const f=e=>{const b=e.target.closest&&e.target.closest('.rgo:not([disabled])');if(!b)return;const r=b.dataset.r,p=b.closest('.rgp');for(const i of p.querySelectorAll('.rgw img'))i.classList.toggle('on',i.dataset.r===r);for(const x of p.querySelectorAll('.rgo'))x.classList.toggle('pv',x===b)};document.addEventListener('pointerover',f);document.addEventListener('focusin',f)}
/* выбор: портрет расходится по разрезу (VALORANT) или загорается руна (Mobile Legends), потом так же открывается весь экран */
let rgT=0;
const rgOpen=(g,id,x,y)=>{const r=REG[g].find(r=>r.id===id),e=document.createElement('div');e.className='rgv '+(g==='ml'?'ml':'val');e.setAttribute('aria-hidden','true');e.style.cssText=`--x:${x}px;--y:${y}px;--im:url("${new URL(IMG+r.bg,document.baseURI).href}");--op:${r.pos||'50% 50%'}`;e.innerHTML=g==='ml'?'<i></i><u></u>':'<i></i><i></i><b></b>';document.body.append(e);return()=>{e.classList.add('go');setTimeout(()=>e.remove(),1150)}};
const regGo=(v,b)=>{const[g,id]=v.split('|'),go=()=>{rgT=0;(S.reg=S.reg||{})[g]=id;save();const h='#/shop/'+g;if(location.hash===h)render(),scrollTo(0,0);else location.hash=h};
 if(rgT)return;if(!b||calm.matches)return go();b.blur();b.classList.remove('pv');void b.offsetWidth;b.classList.add('pick');b.closest('.rgl').classList.add('off');
 rgT=setTimeout(()=>{if(route()[0]!=='shop')return rgT=0;const q=b.querySelector('.rgb').getBoundingClientRect(),f=rgOpen(g,id,q.left+q.width/2,q.top+q.height/2);setTimeout(()=>{go();setTimeout(f,160)},180)},g==='ml'?760:680)};
