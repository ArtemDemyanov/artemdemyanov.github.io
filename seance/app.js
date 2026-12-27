const films = [
  [
    "Неон после дождя",
    0,
    "Неонуар",
    "Япония",
    107,
    "Последний поезд ушёл. Пока город спит, ночная курьерка ищет адрес, которого нет ни на одной карте.",
    "Аки Мори",
  ],
  [
    "За горизонтом",
    11,
    "Фантастика",
    "Исландия",
    94,
    "На затопленной станции радистка ловит сигнал из собственного детства. До рассвета ей нужно найти источник.",
    "Элина Берг",
  ],
  [
    "Белый шум",
    1,
    "Документальный",
    "Норвегия",
    82,
    "Четыре зимы у кромки воды. Полевой дневник исследователей, которые записывают дыхание океана.",
    "Пер Холм",
  ],
  [
    "Три поворота",
    18,
    "Роуд-муви",
    "США",
    116,
    "Братья отправляются в путь на машине отца. У них неделя до аукциона, полбака бензина и старый атлас.",
    "Майя Коул",
  ],
  [
    "Там, где тихо",
    4,
    "Драма",
    "Финляндия",
    99,
    "Лесничий замечает на привычной тропе чужие следы. Каждый день они подходят всё ближе к дому.",
    "Ада Ниеми",
  ],
  [
    "До открытия",
    14,
    "Драма",
    "Япония",
    89,
    "Сёстры встречаются в семейной лавке за час до её продажи и впервые за десять лет остаются наедине.",
    "Рэй Сато",
  ],
];
const times = ["12:00", "14:30", "17:00", "19:30", "22:00", "23:30"];
let state = loadData({ tickets: [], saved: [] }),
  hero = 0,
  d = 0,
  favorites = false,
  film = 0,
  picked = [];
const base = day(1),
  date = () => day(d, base),
  dayNo = (j) => cloud.live ? Date.parse(day(j,base))/86400000 : j,
  slot = (i) => times[(i + dayNo(d) + 3) % 6],
  key = () => date() + "_" + film + "_" + slot(film);
function render() {
  let [title, id, genre, country, min, desc] = films[hero];
  app.innerHTML = `<header class="spread"><a class="brand row" href="#">▰▰ СЕАНС</a><nav class="row">${btn("schedule", "Расписание", "desk")}${ib("favs", "Bookmark", "Сохранённые фильмы", favorites ? "selected" : "")}${btn("tickets", icon("Ticket") + " Мои билеты", "ghost")}</nav></header>
 <section class="feature">${img("film" + id, title)}<div class="copy"><div class="kicker"><i></i> ФЕСТИВАЛЬ НОВОГО КИНО</div><h1>${title}</h1><p class="meta">${country} &nbsp; / &nbsp; ${genre} &nbsp; / &nbsp; ${min} мин &nbsp; / &nbsp; 16+</p><p class="story">${desc}</p><div class="row">${btn("book:" + hero, icon("Ticket") + " Выбрать места", "cta")}${btn("info:" + hero, "О фильме", "ghost")}</div></div><div class="controls row"><span>0${hero + 1} / 06</span>${ib("prev", "ArrowLeft", "Назад", "ghost")}${ib("next", "ArrowRight", "Вперёд", "ghost")}</div></section>
 <section id="schedule"><div class="spread wrap"><h2>${favorites ? "Сохранённые фильмы" : "Расписание"}</h2>${btn(favorites ? "schedule" : "favs", favorites ? "Вся афиша" : icon("Bookmark") + " Сохранённые", "link")}</div>
 <div class="tabstrip">${range(5)
   .map((i) =>
     btn(
       "day:" + i,
       dateText(day(i, base)) +
         " · " +
         new Date(day(i, base) + "T12:00").toLocaleDateString("ru-RU", {
           weekday: "short",
         }),
       i === d ? "cta" : "ghost",
     ),
   )
   .join("")}</div>
 <div id="program">${
   range(6)
     .sort((a, b) => slot(a).localeCompare(slot(b)))
     .map((i) => {
       let [title, id, g, c, m] = films[i];
       return favorites && !state.saved.includes(i)
         ? ""
         : `<div class="film cut"><button class="details" data-a="info:${i}">${img("film" + id, title)}<div class="stack"><h3>${title}</h3><small>${c} · ${g} · ${m} мин</small></div></button><span class="desk muted">Зал ${1 + (i % 2)} · 2D · 16+</span>${ib("save:" + i, "Bookmark", state.saved.includes(i) ? "Убрать из сохранённых" : "Сохранить", state.saved.includes(i) ? "selected" : "")}${btn("book:" + i, slot(i) + " " + icon("ArrowUpRight", 17), "ghost")}</div>`;
     })
     .join("") || empty("Список пуст", "Нажми закладку в расписании.")
 }</div></section><footer>СЕАНС &nbsp; / &nbsp; Киноцентр «Вектор» · Садовая, 12</footer>`;
}
const seatName = (i) =>
  Math.floor(i / 10) + 1 + " ряд, место " + ((i % 10) + 1);
const cost = (i) => (i >= 40 ? 750 : 500);
const locked = (i) =>
  (i * 7 + film * 2 + dayNo(d) * 3) % 17 < 4 ||
  !!cloud.inventory()[key()+"_"+i] ||
  state.tickets.some((t) => (!t.until || t.until>Date.now())&&t.key === key() && t.picked.includes(i));
function seats() {
  show(
    films[film][0],
    `<div class="stack"><div class="spread"><b>${dateText(date())} · ${slot(film)} · Зал ${1 + (film % 2)}</b>${btn("info:" + film, "Сменить день", "link")}</div><div class="screen">ЭКРАН</div><div class="seats">${range(
      60,
    )
      .map((i) =>
        btn(
          "seat:" + i,
          (i % 10) + 1,
          (i >= 40 ? "premium " : "") + (picked.includes(i) ? "chosen" : ""),
          `${locked(i) ? "disabled" : ""} aria-label="${seatName(i)} · ${rub(cost(i))}" aria-pressed="${picked.includes(i)}"`,
        ),
      )
      .join(
        "",
      )}</div><div class="wrap legend"><span>□ 500 ₽</span><span>◇ 750 ₽</span><span class="muted">■ Занято</span><span class="link">■ Выбрано</span></div><div id="selection" class="sm"></div><small class="muted">До 6 мест. ${cloud.live?"Резерв на один час. ":""}Демо-билет без оплаты и доступа в кинотеатр.</small>${btn("confirm", "Выбери места", "cta", 'id="confirm" disabled')}</div>`,
  );
  update();
}
function update() {
  $("#selection").textContent = picked.map(seatName).join(" · ");
  $("#confirm").disabled = !picked.length;
  $("#confirm").textContent = picked.length
    ? "Получить билет · " + rub(sum(picked, cost))
    : "Выбери места";
  $$(".seats button").forEach((el, i) => {
    el.classList.toggle("chosen", picked.includes(i));
    el.setAttribute("aria-pressed", String(picked.includes(i)));
    el.disabled = locked(i) || (picked.length === 6 && !picked.includes(i));
  });
}
async function act(a, v, w) {
  let i = +v;
  if (a === "prev" || a === "next") {
    hero = (hero + (a === "next" ? 1 : 5)) % 6;
    render();
  }
  if (a === "favs" || a === "schedule" || a === "day") {
    if (a === "day") d = i;
    else favorites = a === "favs";
    render();
    $("#schedule").scrollIntoView();
  }
  if (a === "save") {
    state.saved = state.saved.includes(i)
      ? state.saved.filter((j) => j !== i)
      : [...state.saved, i];
    save(state);
    render();
  }
  if (a === "info") {
    let [name, p, g, c, m, desc, dir] = films[i];
    show(
      name,
      `<div class="stack">${img("film" + p, name, "poster")}<b>${dir} · ${c} · ${g} · ${m} мин</b><p>${desc}</p><h3>Сеансы</h3>${range(
        5,
      )
        .map((j) =>
          btn(
            "book:" + i + ":" + j,
            dateText(day(j, base)) + " · " + times[(i + dayNo(j) + 3) % 6],
            "ghost",
          ),
        )
        .join("")}</div>`,
    );
  }
  if (a === "book") {
    film = i;
    if (w !== undefined) {
      d = +w;
      render();
    }
    picked = [];
    seats();
  }
  if (a === "seat" && !locked(i)) {
    picked = picked.includes(i)
      ? picked.filter((j) => j !== i)
      : picked.length < 6
        ? [...picked, i]
        : picked;
    update();
  }
  if (a === "confirm" && picked.length && !picked.some(locked)) {
    if(cloud.live){
      if(!await cloud.commit('place',{i:film,date:date(),picked}))return;
      emitMetric(picked.length);picked=[];act("tickets");return;
    }
    state.tickets.unshift({
      key: key(),
      id: uid(),
      i: film,
      date: date(),
      time: slot(film),
      picked,
    });
    emitMetric(picked.length);
    save(state);
    picked = [];
    act("tickets");
  }
  if (a === "tickets")
    show(
      "Мои билеты",
      state.tickets
        .map(
          (t, j) =>
            `<div class="ticket stack"><small>СЕАНС · ${cloud.titleOrder(t)} &nbsp; / &nbsp; № ${t.id}</small><h3>${films[t.i][0]}</h3><b>${dateText(t.date, true)} · ${t.time} · Зал ${1 + (t.i % 2)}</b><small>Киноцентр «Вектор» · Садовая, 12</small>${seatSheet(t)}<p>${t.picked.map(seatName).join("<br>")}</p><div class="spread"><b>${rub(sum(t.picked, cost))}</b>${cloud.canCancel(t)?btn("revoke:" + j, t.status?"Скрыть":"Вернуть места"):""}${ib("print", "Printer", "Распечатать билеты")}</div></div>`,
        )
        .join("") ||
        empty("У тебя пока нет билетов", "Выбери сеанс в расписании."),
    );
  if (a === "revoke")
    show(
      "Освободить места?",
      btn("remove:" + i, "Да, вернуть билет", "cta wide"),
    );
  if (a === "remove") {
    if(cloud.live){if(await cloud.commit('cancel',{id:state.tickets[i].id}))act("tickets");return}
    state.tickets.splice(i, 1);
    save(state);
    act("tickets");
  }
}
render();

function seatSheet(ticket) {
  return `<figure class="print-figure" aria-label="Схема выбранных мест"><svg viewBox="0 0 240 140"><path d="M25 14Q120 0 215 14" stroke="#483067" fill="none" stroke-width="2"/><text x="120" y="21" font-size="8" text-anchor="middle" fill="#36294b">ЭКРАН</text>${range(
    60,
  )
    .map((i) => {
      const x = (i % 10) * 22 + 13,
        y = Math.floor(i / 10) * 18 + 27,
        hit = ticket.picked.includes(i);
      return `<rect x="${x}" y="${y}" width="16" height="13" rx="3" fill="${hit ? "#251344" : "#eee6fc"}"/>${hit ? `<text x="${x + 8}" y="${y + 10}" fill="white" text-anchor="middle" font-size="9">${(i % 10) + 1}</text>` : ""}`;
    })
    .join("")}</svg></figure>`;
}
