/* RYVE ARENA: что включено на сайте. Этот файл отдаёт сервер, сайт читает его до первой отрисовки.
   false выключает раздел, игру или товар вместе со всеми ссылками на него. Чего здесь нет, то включено.
   Собрать такой файл можно на странице #/admin. Что и почему выключено, записано в docs/01-chto-vyklyucheno.md. */
window.RYVE_CONFIG={
 version:1,
 /* графика в магазине: 'auto' сама облегчает сцены на слабых телефонах, 'full' всегда полная, 'lite' всегда лёгкая */
 graphics:'auto',
 /* события для статистики: true, и сайт отправляет их через ryve:track (см. docs/06-statistika.md) */
 track:false,
 sections:{
  /* ждут живой аудитории */
  league:false,  /* сезонные лиги */
  clans:false,   /* кланы, войны и лига кланов */
  recap:false,   /* итоги месяца */
  pass:false,    /* RYVE Pass */
  wheel:false,   /* колесо оформления и бонус дня */
  clips:false,   /* клипы */
  picks:false,   /* прогнозы на войны и матчи */
  medals:false,  /* медали игроков */
  /* ждут решения */
  services:false /* игровые услуги */
  /* перед запуском добавить demo:false: уйдут кнопки «Сценарии» и «Управление» внизу сайта */
 },
 /* игры целиком или по частям, например cs2:{on:true,shop:false,ladder:false}.
    Части: cups, teams, news, ladder, live, shop.
    На запуске работают PUBG Mobile, CS2, Dota 2, Mobile Legends и VALORANT */
 games:{
  so2:{on:false},lol:{on:false},fortnite:{on:false},fc:{on:false},apex:{on:false},r6:{on:false},
  ff:{on:false},brawl:{on:false},clash:{on:false},codm:{on:false},ow2:{on:false}
 },
 /* разделы магазина, например 'pubg/uc-code':false */
 shop:{}
};
