/* RYVE ARENA: что включено на сайте. Этот файл отдаёт сервер, сайт читает его до первой отрисовки.
   false выключает раздел, игру или товар вместе со всеми ссылками на него. Чего здесь нет, то включено.
   Собрать такой файл можно на странице #/admin. */
window.RYVE_CONFIG={
 version:1,
 /* разделы: cups, league, ladder, live, clips, calendar, orgs, teams, battles, plan, clans, picks, recap, players, chat, news, events, stories,
    shop, bonus, friends, services, pass, promo, help, support */
 sections:{
  services:false /* игровые услуги пока закрыты, true вернёт их */
 },
 /* игры целиком или по частям, например cs2:{on:true,shop:false,ladder:false}.
    Части: cups, teams, news, ladder, live, shop */
 games:{},
 /* разделы магазина, например 'pubg/uc-code':false */
 shop:{}
};
