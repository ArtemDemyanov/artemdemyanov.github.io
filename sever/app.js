const houses = [
  [
    "Сосна",
    1,
    18,
    2,
    8400,
    "Укрытие для двоих среди сосен. Кровать у окна, печь и своя веранда.",
  ],
  [
    "Лагуна",
    2,
    20,
    4,
    12500,
    "Дом у самой кромки воды. Две спальни, гостиная с камином и причал.",
  ],
  [
    "Крона",
    21,
    19,
    6,
    16800,
    "Для большой компании. Три спальни, панорамная столовая и костровая чаша.",
  ],
];
let state = loadData({ trips: [] }),
  start = day(5),
  end = day(7),
  guests = 2,
  slide = 0,
  selected = 0;
const nights = () =>
  Math.round((Date.parse(end) - Date.parse(start)) / 86400000);
const free = (i) =>
  houses[i][3] >= guests &&
  !state.trips.some((t) => (!t.until||t.until>Date.now())&&t.i === i && start < t.end && end > t.start) &&
    !Object.keys(cloud.inventory()).some(k=>k.startsWith(i+'_')&&k.slice(2)>=start&&k.slice(2)<end);
function render() {
  app.innerHTML = `<section class="hero" id="home"><div id="view"></div><header class="spread"><a class="brand row" href="#home"><svg width="51" height="42" viewBox="0 0 52 42" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M1 34 21 5l19 29M12 34 31 5l20 29M7 39h38"/></svg>СЕВЕР</a><nav class="row desk"><a href="#stay">Дома</a><a href="#rest">Впечатления</a><a href="#faq">Вопросы</a></nav>${btn("trips", icon("Bookmark") + " Мои поездки", "my")}</header>
 <div class="motto"><div class="eyebrow">${icon("MapPin", 16)} Озёрный край · Альпы</div><h1>Время замедлиться</h1><p>Три дома на берегу озера. Только лес, вода и вы.</p></div>
 <div class="spread slides"><span id="counter"></span><div class="row">${ib("slide:-1", "ArrowLeft", "Предыдущий вид")}${ib("slide:1", "ArrowRight", "Следующий вид")}</div></div>
 <form id="search">${field("Заезд", `<input type="date" name="start" min="${day()}" value="${start}" required>`)}${field("Выезд", `<input type="date" name="end" min="${day(1, start)}" value="${end}" required>`)}${field("Гости", `<select name="guests">${opts(["", "1 гость", "2 гостя", "3 гостя", "4 гостя", "5 гостей", "6 гостей"], guests).replace('<option value="0" > </option>', "")}</select>`)}<button class="cta">Найти дом ${icon("ArrowUpRight")}</button></form></section>
 <section class="pad" id="stay"></section><section id="rest" class="two"><div class="stack"><div class="eyebrow">Впечатления</div><h2>После заката</h2><p>Баня на дровах у берега и ужин на открытом огне. Встречаемся у костра в 19:00 каждую пятницу. Ужин и чай из лесных трав входят в проживание.</p>${btn("jump:home", "Выбрать даты " + icon("ArrowUp"), "ghost")}</div>${img("nord13", "Вечер у костра")}</section>
 <section class="pad" id="faq"><h2>Перед поездкой</h2>${[
   [
     "Как добраться?",
     "От станции Озёрная до посёлка идёт автобус. От остановки — 400 метров по деревянному настилу. На территории есть парковка.",
   ],
   [
     "Во сколько заезд и выезд?",
     "Ждём вас после 15:00. В день отъезда освободите дом до 12:00.",
   ],
   [
     "Можно ли взять собаку?",
     "Да, один питомец до 15 кг без доплаты. На общих тропах нужен поводок.",
   ],
   [
     "Как изменить поездку?",
     "Откройте «Мои поездки», отмените бронь и выберите новые даты. Это демонстрация, деньги не списываются.",
   ],
 ]
   .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
   .join(
     "",
   )}</section><footer class="spread"><b>СЕВЕР</b><a href="#home">Наверх ↑</a></footer>`;
  const f = $("#search");
  f.guests.options[0].remove();
  if(cloud.live){
    const today=new Date(Date.now()+10800000).toISOString().slice(0,10)
    f.start.min=today; f.start.max=day(365,today); f.end.max=day(30,start)
  }
  f.start.onchange = () => {
    if (!f.start.value) return;
    f.end.min = day(1, f.start.value);
    if(cloud.live){ f.end.max=day(30,f.start.value); if(f.end.value>f.end.max)f.end.value=day(2,f.start.value) }
    if (f.end.value <= f.start.value) f.end.value = day(2, f.start.value);
  };
  scenery();
  results();
}
function scenery() {
  $("#view").innerHTML = img(
    "nord" + [0, 15, 4][slide],
    "Пейзаж Озёрного края",
  );
  $("#counter").innerHTML =
    `0${slide + 1} <i></i> 03 &nbsp; / &nbsp; ${["У воды", "В лесу", "У подножия"][slide]}`;
}
function results() {
  $("#stay").innerHTML =
    `<div class="spread wrap"><h2>Наши дома</h2><div>${dateText(start)} — ${dateText(end)} · гостей ${guests} &nbsp; ${btn("jump:home", "Изменить", "ghost")}</div></div><div class="three">${houses.map(([name, p, , max, price], i) => `<article>${img("nord" + p, name)}<div class="spread"><h3>${name}</h3><span>до ${max} чел.</span></div><div class="spread"><span>${rub(price)} / ночь</span>${btn("house:" + i, free(i) ? "Подробнее ↗" : max < guests ? "Мало мест" : "Занято", "ghost", free(i) ? "" : "disabled")}</div></article>`).join("")}</div>${houses.some((_, i) => free(i)) ? "" : empty("На эти даты нет свободных домов", "Измените даты или число гостей в поиске.")}`;
}
async function submit(id, f) {
  if (id === "search") {
    if(cloud.live && Date.parse(f.end)-Date.parse(f.start)>30*86400000)return toast('Выбери до 30 ночей в ближайшие 12 месяцев');
    start = f.start;
    end = f.end;
    guests = +f.guests;
    results();
    $("#stay").scrollIntoView();
    return;
  }
  if (!free(selected)) return;
  const trip = {
    i: selected,
    start,
    end,
    guests,
    spa: !!f.spa,
    total: nights() * houses[selected][4] + (f.spa ? 3000 : 0),
    id: uid(),
  };
  if(cloud.live){
    if(!await cloud.commit('place',{i:selected,start,end,guests,spa:!!f.spa}))return;
    emitMetric(state.trips[0].total);results();act('trips');return;
  }
  state.trips.unshift(trip);
  save(state);
  emitMetric(trip.total);
  results();
  act("trips");
}
async function act(a, v) {
  if (a === "slide") {
    slide = (slide + Number(v) + 3) % 3;
    scenery();
  }
  if (a === "house") {
    selected = +v;
    let [name, p, inside, max, price, copy] = houses[selected],
      total = price * nights();
    show(
      "Дом «" + name + "»",
      `<form id="book" class="stack"><div class="photos">${img("nord" + p, name)}${img("nord" + inside, "Интерьер")}</div><p>${copy}</p><div class="spread cut"><b>${dateText(start)} — ${dateText(end)}</b>${guests} гост. · ночей ${nights()}</div><label class="check"><input type="checkbox" name="spa"> Баня на двоих, 2 часа (+3 000 ₽)</label><div class="spread"><b>К оплате при заезде</b><h3 id="cost">${rub(total)}</h3></div><p class="notice">${cloud.live?'Демо-резерв на сервере действует один час. Без списаний.':'Демо-бронирование на этом устройстве.'}</p><button class="cta">Забронировать</button></form>`,
      "large",
    );
    $("#book").spa.onchange = (e) =>
      ($("#cost").textContent = rub(total + (e.target.checked ? 3000 : 0)));
  }
  if (a === "trips")
    show(
      "Мои поездки",
      state.trips.length
        ? state.trips
            .map(
              (t) =>
                `<div class="stack cut"><h3>${houses[t.i][0]} · ${rub(t.total)}</h3><p>${dateText(t.start, true)} — ${dateText(t.end, true)}<br>Гостей ${t.guests}${t.spa ? " · Баня включена" : ""} · ${cloud.titleOrder(t)} № ${t.id}</p><div class="spread">${btn("cal:" + t.id, icon("CalendarPlus") + " В календарь", "ghost")}${cloud.canCancel(t)?btn("cancel:" + t.id, t.status?"Скрыть":"Отменить", "danger"):""}</div></div>`,
            )
            .join("")
        : empty("Здесь появятся бронирования", "Выберите дом и даты заезда."),
    );
  if (a === "cancel")
    show(
      "Отменить бронь?",
      `<div class="stack"><p>Дом станет доступен для новых поездок.</p>${btn("remove:" + v, "Да, отменить", "cta")}${btn("trips", "Назад")}</div>`,
    );
  if (a === "remove") {
    if(cloud.live){if(await cloud.commit('cancel',{id:v})){results();act('trips')}return}
    state.trips = state.trips.filter((t) => t.id !== v);
    save(state);
    results();
    act("trips");
  }
  if (a === "cal") {
    let t = state.trips.find((t) => t.id === v);
    download(
      "sever.ics",
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Sever//RU",
        "BEGIN:VEVENT",
        "UID:" + t.id + "@sever.local",
        "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""),
        "DTSTART:" + t.start.replaceAll("-", "") + "T150000",
        "DTEND:" + t.end.replaceAll("-", "") + "T120000",
        "SUMMARY:Север • " + houses[t.i][0] + " (демо)",
        "END:VEVENT",
        "END:VCALENDAR",
        "",
      ].join("\r\n"),
      "text/calendar",
    );
  }
}
render();
