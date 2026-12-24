/* Данные прототипа. Цены и состав магазина сняты с ryvearena.ru, турниры, команды и чаты тестовые. */
const IMG='assets/';
const GAMES={
  pubg:{n:'PUBG Mobile',s:'PUBG',t:'PUBG MOBILE',ic:'pad',bg:'hero/pubg-bg.webp',ch:'hero/pubg-char.webp',st:'--x:min(3%,100% - 692px);--lm:158px;--lt:262px'},
  cs2:{n:'CS2',s:'CS2',t:'CS2',ic:'aim',bg:'hero/cs2-bg.webp',ch:'hero/cs2-char.webp',st:'--br:1.45;--h:342px;--x:min(4%,100% - 680px);--hm:262px;--lm:112px;--lt:212px'},
  dota:{n:'Dota 2',s:'Dota 2',t:'DOTA 2',ic:'swords',bg:'hero/dota-bg.webp',ch:'hero/dota-char.webp',st:'--h:338px;--x:min(-3%,100% - 868px);--hm:258px;--lm:128px;--lt:234px'}};
/* четвёртая игра и дальше уходят в карусель, показано в сценарии 43 */
const MORE={valorant:{n:'VALORANT',s:'VALORANT',t:'VALORANT',ic:'aim',bg:'hero/valorant.webp',ch:''},ml:{n:'Mobile Legends',s:'MLBB',t:'MOBILE LEGENDS',ic:'swords',bg:'hero/mobilelegends.webp',ch:''}};
/* off: через сколько дней, время по Москве */
const CUPS=[
 {id:'open',g:'pubg',n:'Открытый кубок RYVE',f:'Соло',off:0,at:'19:00',c:56,max:64,prize:'6 000 UC',img:'cups/drop.webp',map:'Erangel, Miramar',len:'3 карты'},
 {id:'duo',g:'pubg',n:'Вечерний дуэт',f:'Дуо',off:1,at:'21:00',c:24,max:32,prize:'3 000 UC',img:'cups/duo.webp',map:'Erangel',len:'2 карты'},
 {id:'winter',g:'pubg',n:'Зимняя серия',f:'Сквад',off:3,at:'18:00',c:12,max:16,prize:'60 000 UC',img:'cups/winter.webp',map:'Vikendi',len:'4 карты'},
 {id:'sprint',g:'pubg',n:'Ночной спринт',f:'Соло',off:5,at:'22:00',c:18,max:64,prize:'1 800 UC',img:'cups/snow.webp',map:'Livik',len:'2 карты'},
 {id:'clutch',g:'cs2',n:'CS2 Clutch Night',f:'1×1',off:1,at:'20:00',c:21,max:32,prize:'5 000 ₽',img:'cups/cs-squad.webp',map:'Карты aim',len:'До 16 раундов'},
 {id:'mirage',g:'cs2',n:'Кубок пятёрок',f:'5×5',off:4,at:'19:00',c:9,max:16,prize:'20 000 ₽',img:'cups/cs-map.webp',map:'Mirage, Inferno',len:'BO1, финал BO3'},
 {id:'aegis',g:'dota',n:'Aegis Weekend',f:'5×5',off:2,at:'16:00',c:11,max:16,prize:'25 000 ₽',img:'cups/dota-heroes.webp',map:'Captains Mode',len:'BO1 до финала'},
 {id:'mid',g:'dota',n:'Мид на мид',f:'1×1',off:6,at:'20:00',c:14,max:32,prize:'4 000 ₽',img:'cups/dota-dark.webp',map:'Solo Mid',len:'До 2 побед'}];
const TEAMS=[
 {id:'north',g:'pubg',n:'North Stars',need:'Снайпер',seats:1,at:'18:00',c:['#7DD3FC','#1D4ED8'],k:0,size:4,about:'Играем сквадом пять вечеров в неделю, готовимся к «Зимней серии».'},
 {id:'black',g:'pubg',n:'Blackout',need:'Штурмовик',seats:2,at:'20:30',c:['#E5E7EB','#4B5563'],k:1,size:4,about:'Агрессивный стиль, ранние высадки. Нужен микрофон.'},
 {id:'red',g:'pubg',n:'Red Drop',need:'Поддержка',seats:1,at:'21:00',c:['#FCA5A5','#B91C1C'],k:2,size:4,about:'Спокойный состав без крика. Кастомки по выходным.'},
 {id:'shift',g:'cs2',n:'Night Shift',need:'AWP',seats:1,at:'22:00',c:['#C4B5FD','#5B21B6'],k:3,size:5,about:'Собираем пятёрку на Кубок пятёрок.'},
 {id:'smoke',g:'cs2',n:'Smoke Line',need:'Капитан',seats:2,at:'19:30',c:['#FDBA74','#C2410C'],k:1,size:5,about:'Разбираем раскиды, играем дважды в неделю.'},
 {id:'fifth',g:'dota',n:'Fifth Seat',need:'Пятая позиция',seats:1,at:'20:00',c:['#6EE7B7','#047857'],k:0,size:5,about:'3–4 тысячи MMR, вечерние паки.'},
 {id:'roshan',g:'dota',n:'Roshan Club',need:'Оффлейн',seats:1,at:'21:30',c:['#FDE68A','#B45309'],k:2,size:5,about:'Готовимся к Aegis Weekend.'}];
const MINE={n:'RYVE Wolves',c:['#E4FF94','#4D7C0F'],k:3,code:'WOLF-26',m:[['Vektor','Капитан','#3F6212'],['Mirra','Снайпер','#7C3AED'],['Osk','Поддержка','#0E7490']]};
const CHATS=[
 {id:'team',n:'RYVE Wolves',s:'4 участника',team:1,un:0,own:1,ms:[['Vektor','В 19:00 разминка, потом кастомки. Все будут?','17:05'],['Mirra','Буду к 19:10','17:22'],['Osk','Я на месте. Кто берёт снайперку?','17:40'],['Vektor','Записал нас на «Зимнюю серию». Подтверждение придёт перед стартом','18:02']]},
 {id:'cup',n:'Открытый кубок RYVE',s:'Чат турнира · 56 участников',un:4,c:'#B45309',ms:[['Судья','Комната откроется за 15 минут до старта','18:05'],['Kite','А карты те же?','18:12'],['Судья','Да, Erangel и Miramar','18:14'],['Nova','Всем удачи','18:21']]},
 {id:'lfg',n:'Поиск тиммейтов',s:'PUBG Mobile',un:3,c:'#7C3AED',ms:[['Tenzo','Собираем дуо на «Вечерний дуэт», нужен штурмовик','18:30'],['Drax','Могу после девяти','18:33']]},
 {id:'news',n:'Новости RYVE',s:'Канал',un:1,c:'#4D7C0F',ms:[['RYVE','Открыли регистрацию на «Зимнюю серию». 16 сквадов, старт в 18:00 МСК','17:45']]},
 {id:'pubg',n:'PUBG Mobile',s:'Общий чат',un:0,c:'#0E7490',ms:[['Drax','Кто пробовал новый режим?','15:20'],['Moss','Вчера играли, весело','15:22']]},
 {id:'help',n:'Поддержка',s:'Отвечаем на вопросы о заказах и турнирах',un:0,c:'#334155',ms:[['Поддержка','Привет! Опиши вопрос, и мы поможем','09:00']]}];
const EVENTS=[
 {id:'e1',k:'Турнир',n:'Открытый кубок RYVE',d:'Соло, 64 игрока',off:0,at:'19:00',to:'#/cups/open'},
 {id:'e2',k:'Событие',n:'Снежная битва',d:'PUBG Mobile, вечер зимнего режима',off:2,at:'18:00'},
 {id:'e3',k:'Турнир',n:'Зимняя серия',d:'Сквады, приз 60 000 UC',off:3,at:'18:00',to:'#/cups/winter'},
 {id:'e4',k:'Розыгрыш',n:'Итоги розыгрыша «Ледник»',d:'Прямой эфир в Telegram',off:4,at:'18:00'},
 {id:'e5',k:'Турнир',n:'Aegis Weekend',d:'Dota 2, пятёрки',off:2,at:'16:00',to:'#/cups/aegis'}];
const PROMO=[
 {id:'crate',n:'Новый ящик «Ледник»',d:'Уже в магазине PUBG Mobile',cta:'Посмотреть',to:'#/shop/pubg/sets',bg:'promo/ice-gold-bg.webp',pos:'50% 60%',ob:'promo/crate.webp',st:'--oh:158px;--ob:-6px'},
 {id:'cup',n:'Открытый кубок RYVE',d:'Сегодня в 19:00 МСК, осталось 8 мест',cta:'К турниру',to:'#/cups/open',bg:'hero/pubg-bg.webp',pos:'30% 62%',ob:'promo/trophy.webp',st:'--oh:150px'},
 {id:'ice',n:'Розыгрыш ящика «Ледник»',d:'Участвуй до 31 декабря',cta:'Условия',ev:'give',bg:'cups/winter.webp',pos:'50% 34%',ob:'promo/ice-crate.webp',st:'--oh:140px'},
 {id:'car',n:'Коллекция Bentley',d:'14 машин в гараж PUBG Mobile',cta:'Смотреть',to:'#/shop/pubg/bentley',bg:'promo/car-bg.webp',pos:'50% 60%',ob:'promo/car.webp',st:'--oh:118px;--ob:2px;--or:8%'}];

/* ---------- магазин ---------- */
const uc=(n)=>'uc-pack-v1-'+(n<=240?'01':n<=565?'02':n<=1320?'03':n<=2460?'04':n<=5650?'05':n<=11950?'06':n<=16200?'07':n<=24300?'08':n<=32400?'09':n<=40500?'10':n<=56700?'11':'12');
const pair=s=>s.trim().split(/\s+/).map(x=>x.split(':').map(Number));
const UCID=pair('60:78 120:154 180:232 240:308 325:396 385:474 445:553 505:631 565:711 660:786 720:865 780:943 985:1181 1320:1571 1800:1961 1920:2118 1980:2198 2125:2357 2460:2747 3850:3900 3910:3979 4175:4295 4510:4685 5650:5861 8100:7798 8425:8193 8760:8584 9900:9759 11950:11697 16200:15595 24300:23393 32400:31190 40500:38986 48600:46783 56700:54580 64800:62377 72900:70174 81000:77971');
const UCCODE=pair('60:75 325:399 660:799 1800:1999 3850:3590 8100:7149');
const PP=pair('10:66.6 20:131.6 30:194.6 40:259.1 50:327.2 60:389.1 70:453.6 80:518.3 90:520.2 100:648.4 125:1123.7 200:1297.8 300:1942.3 400:2590.6 500:3237.2 600:3884.5 700:4531 800:5179.5 900:5825.9 1000:6473.3');
const nf=n=>n.toLocaleString('ru-RU').replace(/[\u00a0\u202f]/g,' ');
const COND={
 id:['UC на игровой ID','Для пополнения нужен PUBG ID. Ник игрока его не заменяет.',[['user','Проверь получателя','Скопируй PUBG ID из профиля и сверь его перед оформлением.'],['box','Сверь номинал','Проверь количество UC и число паков в заказе.'],['ok','Проверь зачисление','После выдачи открой PUBG Mobile и посмотри баланс UC.']]],
 code:['UC кодом','Код появится в заказе после оплаты. Его можно подарить.',[['box','Сверь номинал','Код действует на один выбранный номинал.'],['ok','Активируй код','Введи код на странице активации PUBG Mobile и проверь зачисление.']]],
 gift:['Условия получения','Товар приходит на игровой аккаунт по PUBG ID.',[['user','Проверь получателя','Скопируй PUBG ID из профиля и сверь его.'],['ok','Дождись выдачи','Статус видно в заказе. При расхождении напиши в поддержку.']]],
 hand:['Как купить','Этот товар передаёт оператор вручную.',[['box','Оформи заказ','Оператор свяжется с тобой в чате заказа.'],['ok','Проверь предмет','Подтверди получение после того, как увидишь предмет в игре.']]]};
const UCF=[['Основные',i=>[60,325,660,1800,3850,8100].includes(i.v)],['До 1 000',i=>i.v<1000],['1 000–8 000',i=>i.v>=1000&&i.v<8100],['8 100+',i=>i.v>=8100],['Все',()=>1]];
const it=(id,n,p,img,x)=>Object.assign({id,n,p,img:'shop/'+img+'.webp'},x);
const CARS=[['Bentayga Azure','Magnetic',14990,'01_black_suv'],['Bentayga','White',16490,'02_white_suv'],['Flying Spur','Blue',17990,'03_blue_sedan'],['Continental GTC Mulliner','Holocrystal',19490,'04_crystal_cabrio'],['Continental GTC Mulliner','Black & Silver',20990,'05_black_glitter_cabrio'],['Flying Spur Mulliner','Gold',22490,'06_purple_gold_sedan'],['Batur','Pearlescent Silver',23990,'07_silver_coupe'],['Continental GTC Mulliner','Purple',25490,'08_purple_cabrio'],['Flying Spur Mulliner','Nebula',26990,'09_silver_blue_nebula_sedan'],['Bentayga Azure','Galaxy',28490,'10_black_galaxy_suv'],['Continental GTC','Green',29990,'11_green_cabrio'],['Flying Spur Mulliner','Damson over Silver',31490,'12_damson_silver_sedan'],['Bentayga Mulliner','White & Gold',32990,'13_white_gold_suv'],['Batur','Holoprism',34490,'14_holoprism_coupe']];
const PR=(k,a)=>[['1m','1 месяц'],['3m','3 месяца'],['6m','6 месяцев'],['12m','12 месяцев']].map((m,i)=>it(k+m[0],m[1],a[i],k+'-'+m[0],{full:(k==='prime'?'Prime, ':'Prime Plus, ')+m[1]}));
const SHOP={
 pubg:{n:'PUBG Mobile',idl:'PUBG ID',cats:[
  {id:'uc-id',n:'UC по ID',ic:'uc-pack-v1-01',stage:'uc',cond:'id',flt:UCF,build:1,items:UCID.map(([v,p])=>it('i'+v,nf(v)+' UC',p,uc(v),{v}))},
  {id:'uc-code',n:'UC кодом',ic:'uc-pack-v1-03',stage:'uc',cond:'code',noid:1,build:1,items:UCCODE.map(([v,p])=>it('c'+v,nf(v)+' UC',p,uc(v),{v,sub:'Код'}))},
  {id:'pp',n:'Популярность',ic:'pp-10k',cond:'gift',extra:'pp',modes:[['Номиналы',PP.map(([v,p])=>it('p'+v,nf(v*1000)+' ПП',p,v===125?'pp-heli':v===1000?'pp-1m':'pp-'+v+'k',{v,full:nf(v*1000)+' популярности'})),[['Основные',i=>i.v<=60],['До 100 000',i=>i.v<100],['100 000+',i=>i.v>=100],['Все',()=>1]]],
    ['Подарки',[it('moto','Мотоцикл',303.3,'pp-moto',{sub:'20 000 ПП'}),it('plane','Обычный самолёт',520.2,'pp-plane',{sub:'25 000 ПП'}),it('air','Дирижабль',518.3,'pp-airship',{sub:'50 000 ПП'})]]]},
  {id:'sets',n:'Наборы',ic:'set-first',cond:'gift',items:[it('ice','Кейс «Ледник»',137,'crate',{qv:[['×10',137],['×100',1356],['×1 000',13550]]}),it('first','Набор первой покупки',120.6,'set-first'),it('mat','Набор материалов',301.4,'set-materials'),it('emb','Мифическая эмблема',386.5,'set-emblem'),it('myth','Набор миф. эмблем',430.2,'set-mythic')]},
  {id:'miravix',n:'Миравикс',ic:'mira-ice',cond:'gift',items:[it('mi','Ледяная форма',3445,'mira-ice'),it('mf','Алая форма',3445,'mira-fire'),it('mc','Кристальная форма',3445,'mira-crystal')]},
  {id:'bentley',n:'Bentley',ic:'13_white_gold_suv',cond:'hand',wide:1,items:CARS.map(([n,s,p,g],i)=>it('b'+i,n,p,g,{sub:s,full:n+', '+s}))},
  {id:'metro',n:'Metro Royale',ic:'karambit',cond:'hand',items:[it('kar','Керамбит',7560,'karambit'),it('sw','Меч + Ф6',12000,'sword'),it('bt','Нож-бабочка',2997.6,'butterfly')]},
  {id:'prime',n:'Подписки',ic:'prime-1m',cond:'gift',modes:[['Prime',PR('prime',[104.3,311.5,661.4,1097.6])],['Prime Plus',PR('prime-plus',[821.7,2350.4,4666.2,9288.9])]]},
  {id:'home',n:'Дом',ic:'house',cond:'gift',items:pair('20:35.7 40:70 50:86.7 100:173.4 200:346.6 500:866.4 1000:1732.6').map(([v,p])=>it('h'+v,nf(v*1000)+' голосов',p,'house'))}]},
 valorant:{n:'VALORANT',idl:'Riot ID',region:'Россия и СНГ',cats:[{id:'vp',n:'VP',cond:'code',noid:1,ic:'vp-pair',flt:[['Основные',i=>[240,475,1000,2050,3650,5350].includes(i.v)],['До 1 000',i=>i.v<1000],['1 000–4 999',i=>i.v>=1000&&i.v<5000],['5 000+',i=>i.v>=5000],['Все',()=>1]],
   items:pair('240:225 325:298 475:397 1000:802 1520:1203 1750:1522 2050:1603 2575:1976 3650:2805 5350:3951 8700:6335 11000:8011').map(([v,p])=>it('v'+v,nf(v)+' VP',p,v<300?'vp-single':v<500?'vp-pair':v<1600?'vp-small':v<2100?'vp-medium':v<4000?'vp-large':v<9000?'vp-stack':'vp-pile',{v}))}]},
 ml:{n:'Mobile Legends',idl:'User ID и Zone ID',region:'Россия, СНГ, Беларусь',cats:[
   {id:'dia',n:'Алмазы',cond:'gift',ic:'ml-diamonds-2',items:[[50,5,85],[150,15,252],[250,25,418],[500,65,841],[1000,155,1685],[1500,265,2578],[2500,475,4301],[5000,1000,8592]].map(([a,b,p],i)=>it('d'+a,nf(a)+' + '+nf(b),p,'ml-diamonds-'+(i+1),{full:nf(a)+' + '+nf(b)+' алмазов'}))},
   {id:'pass',n:'Пропуски',cond:'gift',ic:'ml-weekly',items:[it('wk','Алмазный пропуск',168,'ml-weekly')]}]}};
const PTS={solo:[[0,6],[2500,10],[5000,14],[8000,16],[15000,20],[50000,24],[120000,28],[260000,32],[500000,36],[900000,40],[2000000,42]],team:[[0,6],[5800,10],[15000,14],[25000,16],[50000,20],[124000,24],[200000,28],[400000,32],[500000,34],[600000,38],[2100000,40],[5100000,42]]};
const BATTLE=[['За 10 минут',990],['За 5 минут',1190],['За 3 минуты',1390],['За 1 минуту',1690],['За 10 секунд',2690]];

/* ---------- 42 сценария из ТЗ: роль, турниры, набор, особое ---------- */
const ROLES=['solo','guest','member','captain'];
const SCN=['Без команды и набора','Гость без набора','Участник без турниров','Капитан без турниров','Игрок ищет команду','Гость смотрит набор','Участник при чужом наборе','Капитан при чужом наборе','Турниры без набора','Гость смотрит турниры','Участник выбирает турнир','Капитан выбирает турнир','Турниры и поиск команды','Гость видит обе подборки','Участник, полное расписание','Капитан, полное расписание','Нет публикаций у игрока','Нет публикаций у гостя','Своя команда без публикаций','Капитан без публикаций']
 .map((n,i)=>({n,r:ROLES[i%4],cups:i>7&&i<16,rec:(i>3&&i<8)||(i>11&&i<16)}))
 .concat([['Заявка на рассмотрении','solo',0,1,'pending'],['Игрок записан на турнир','solo',1,1,'joined'],['Подтверждение участия','member',0,0,'check'],['Матч уже идёт','member',0,0,'live'],['Опубликован результат','solo',0,0,'result'],['Данные загружаются','solo',0,0,'loading'],['Полная ошибка загрузки','solo',0,0,'error'],['Подписка включена','solo',0,0,'notify'],['Открыт набор в свою команду','captain',0,0,'open'],['Участие подтверждено','member',0,0,'ready'],['День с турнирами','solo',1,1,'day'],['День без турниров','guest',1,1,'noday'],['Право создать турнир','member',1,0,'org'],['У игрока нет игр','solo',0,0,'nogames'],['У гостя нет игр','guest',0,0,'nogames'],['Одно объявление','guest',1,0,'one'],['Нет баннера','solo',1,1,'nobanner'],['Ошибка только в календаре','captain',0,0,'calerr'],['Полный состав у капитана','captain',1,0,'full'],['Розыгрыш в баннере','solo',1,1,'p-ice'],['Турнир в баннере','solo',1,1,'p-cup'],['Событие в баннере','guest',0,0,'p-ice']].map(([n,r,c,q,x])=>({n,r,cups:!!c,rec:!!q,x})));
SCN.push({n:'Больше трёх игр, карусель',r:'solo',cups:true,rec:true,x:'more'});
/* авторы 3D-моделей живого фона, лицензия CC BY 4.0 */
const AUTHORS=[["Crate", "https://sketchfab.com/3d-models/crate-33c52648a2ad4ec080de32b7e48f1cba", "Rohit3DAsset"], ["M416", "https://sketchfab.com/3d-models/m416-c4af2388345b47b995cd5daa8531bde2", "KisameBR"], ["PUBG MOBILE Shop Market Machine", "https://sketchfab.com/3d-models/pubg-mobile-shop-market-machine-3ac4612af8cd454087ed32617726782f", "zaxo"], ["PUBG Mobile Energy Drink", "https://sketchfab.com/3d-models/pubg-mobile-energy-drink-fafa4b8a64d9422c962803b4cf14c9f6", "Rex"], ["Pubg_mobile_grenade", "https://sketchfab.com/3d-models/pubg-mobile-grenade-31c552b7f75c4797b0b881a81c219846", "Christofer"], ["pubg_mobile_smoke_grenade", "https://sketchfab.com/3d-models/pubg-mobile-smoke-grenade-7fcb0e170d7d4a12a4939c7f59747686", "b4_cobra"], ["pubg_mobile_molotov", "https://sketchfab.com/3d-models/pubg-mobile-molotov-22b264ba8bd54b208a3afded416e37af", "b4_cobra"], ["Stun Grenade", "https://sketchfab.com/3d-models/stun-grenade-3c826eab745c4f30abb76d767f6afe67", "Panther5"], ["Pubg_mobile_painkiller", "https://sketchfab.com/3d-models/pubg-mobile-painkiller-60969bb76d4b4516b889b4a9d888bebb", "Christofer"], ["pubg_mobile_bandage", "https://sketchfab.com/3d-models/pubg-mobile-bandage-4298b32f4fb54195a8d40708f8415773", "b4_cobra"], ["pubg_mobile_adrenaline_syringe", "https://sketchfab.com/3d-models/pubg-mobile-adrenaline-syringe-32634fdf4e7c4f488060a29c2d165719", "b4_cobra"], ["PUBG Mobile Med Kit", "https://sketchfab.com/3d-models/pubg-mobile-med-kit-77c024e6e76b4b95a9e8101225f50071", "Rex"], ["Basic Crate 2", "https://sketchfab.com/3d-models/basic-crate-2-e96b7cf6caf8431ea1e26a3d8ea0a5e6", "Blender3D"], ["PUBG Mobile First Aid Kit", "https://sketchfab.com/3d-models/pubg-mobile-first-aid-kit-7790bf59c43e47f99d8c538ccf2ac6f8", "Rex"], ["Pan", "https://sketchfab.com/3d-models/pan-164c6ec5890f4e349b277e05ca7a5057", "Mark.Arthur, CC BY-ND 4.0"], ["Nintendo GAMEBOY - PUBG edition", "https://sketchfab.com/3d-models/nintendo-gameboy-pubg-edition-fd59a416ba304868a57b3d368287d178", "Trinitite_Studio"], ["wood box", "https://sketchfab.com/3d-models/wood-box-e77ad5f736e24e049ca69341a302b3a2", "DZs"], ["Recall Tower - PUBG MOBILE", "https://sketchfab.com/3d-models/recall-tower-pubg-mobile-dc2c2381baf3455a9f69fa848da8356f", "zaxo"], ["Portable Radio – Walkie Talkie (Dual Band)", "https://sketchfab.com/3d-models/portable-radio-walkie-talkie-dual-band-0b44c0e7c01c4ba883d748640c022d8e", "oblivionhero"], ["Crates And Barrels", "https://sketchfab.com/3d-models/crates-and-barrels-5ae3c72285474862a89d69c2f2ad2246", "Mateusz Woliński"]];
