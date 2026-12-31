/* RYVE ARENA: что включено на сайте. Этот файл отдаёт сервер, сайт читает его до первой отрисовки.
   false выключает раздел, игру или товар вместе со всеми ссылками на него. Чего здесь нет, то включено.
   Собрать такой файл можно на странице #/admin. Что и почему выключено, записано в docs/01-chto-vyklyucheno.md. */
window.RYVE_CONFIG={
 version:1,
 /* графика в магазине: 'auto' сама облегчает сцены на слабых телефонах, 'full' всегда полная, 'lite' всегда лёгкая */
 graphics:'auto',
 /* события для статистики: true, и сайт отправляет их через ryve:track (см. docs/06-statistika.md) */
 track:false,
 /* адрес своего сервера, например 'https://api.ryvearena.ru'. Пусто: проверка ID, выдача и активация кода работают как пример */
 api:'',
 /* обычное время выдачи присылает сервер: середина по заказам за 7 дней, m минуты, n сколько заказов. Меньше 20 заказов сайт ничего не обещает.
    Пример: delivery:{id:{m:4,n:212},code:{m:1,n:90}} */
 delivery:{},
 sections:{
  /* ждут живой аудитории */
  league:false,  /* большие серии */
  clans:false,   /* кланы, войны и рейтинг кланов */
  recap:false,   /* итоги месяца */
  pass:false,    /* RYVE Pass */
  wheel:false,   /* колесо оформления и бонус дня */
  clips:false,   /* клипы */
  picks:false,   /* прогнозы на войны и матчи */
  medals:false,  /* медали игроков */
  /* выключены на время запуска, решит владелец */
  bonus:false,   /* бонусы и розыгрыши: счёт, кешбэк, розыгрыши. Промокоды в корзине остаются */
  friends:false, /* пригласи друга: награда приходит бонусами */
  weekly:false,  /* недельные наборы PUBG Mobile. Готовы, осталось утвердить цены */
  services:false /* игровые услуги */
  /* перед запуском добавить demo:false: уйдут кнопки «Сценарии» и «Управление» внизу сайта */
 },
 /* новости и мировые турниры идут по всем играм. Чтобы оставить только включённые игры, добавь в sections worldnews:false */
 /* игры целиком или по частям, например cs2:{on:true,shop:false,ladder:false}.
    Части: cups, teams, news, ladder, live, shop.
    На запуске работает только PUBG Mobile. Чтобы вернуть игру, поставь ей on:true */
 games:{
  cs2:{on:false},dota:{on:false},ml:{on:false},valorant:{on:false},
  so2:{on:false},lol:{on:false},fortnite:{on:false},fc:{on:false},apex:{on:false},r6:{on:false},
  ff:{on:false},brawl:{on:false},clash:{on:false},codm:{on:false},ow2:{on:false}
 },
 /* разделы магазина, например 'pubg/uc-code':false */
 shop:{}
};
