/* RYVE ARENA: что включено на сайте. Этот файл отдаёт сервер, сайт читает его до первой отрисовки.
   false выключает раздел, игру или товар вместе со всеми ссылками на него. Чего здесь нет, то включено.
   Собрать такой файл можно на странице #/admin. */
window.RYVE_CONFIG={
 version:1,
 /* разделы: cups, league, ladder, live, clips, calendar, orgs, payouts, teams, battles, plan, subs, clans, picks, recap, players, medals, chat, news, events, stories,
    shop, bonus, friends, wheel, services, pass, promo, help, support, demo */
 sections:{
  services:false, /* игровые услуги пока закрыты, true вернёт их */
  /* включить, когда появится живая аудитория */
  pass:false,  /* RYVE Pass */
  wheel:false, /* колесо оформления и бонус дня */
  clips:false, /* клипы */
  picks:false, /* прогнозы на войны и матчи */
  medals:false /* медали в профиле и на карточке игрока */
  /* перед запуском добавить demo:false: уйдут кнопки «Сценарии» и «Управление» внизу сайта */
 },
 /* игры целиком или по частям, например cs2:{on:true,shop:false,ladder:false}.
    Части: cups, teams, news, ladder, live, shop */
 games:{},
 /* разделы магазина, например 'pubg/uc-code':false */
 shop:{}
};
