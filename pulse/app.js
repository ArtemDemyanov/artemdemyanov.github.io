const cats = ["Продукты", "Дом", "Транспорт", "Досуг", "Покупки", "Доход"],
  colors = ["#594cf4", "#ff9e61", "#25b698", "#f2ca42", "#af84f9", "#269d70"],
  symbols = [
    "ShoppingBasket",
    "House",
    "CarFront",
    "Ticket",
    "ShoppingBag",
    "Wallet",
  ];
const seeds = [
  "Маркет у дома",
  "Аренда",
  "Такси",
  "Кинотеатр",
  "Книжный",
  "Проект",
];
let state = loadData({
  limits: [23000, 40000, 12000, 10000, 16000],
  rows: range(66).map((i) => {
    let c = [0, 2, 5, 4, 0, 3, 2, 0, 4, 5, 3, 1, 2, 0, 5, 4, 0, 3, 2, 4, 5, 0][
      i % 22
    ];
    return {
      id: String(i),
      name: seeds[c],
      date: day(-Math.floor(i * 1.35)),
      c,
      amount:
        c === 5
          ? 18500 + i * 375
          : c === 1
            ? -28000
            : -(320 + ((i * 749 + 1060) % 3350)),
    };
  }),
});
let tab = 0,
  period = 30,
  query = "",
  filter = -1;
const within = () =>
  state.rows
    .filter((x) => x.date >= day(1 - period) && x.date <= day())
    .sort((a, b) => b.date.localeCompare(a.date));
const spent = (c) =>
  -sum(
    within().filter((x) => x.c === c),
    (x) => x.amount,
  );
const balance = () => 135000 + sum(state.rows, (x) => x.amount);
function render() {
  let data = within(),
    expenses = sum(range(5), spent),
    income = sum(
      data.filter((x) => x.c === 5),
      (x) => x.amount,
    ),
    names = ["Обзор", "Операции", "Бюджет"],
    pos = 0,
    grad = range(5)
      .map(
        (i) =>
          colors[i] +
          " " +
          pos +
          "% " +
          (pos += expenses ? (spent(i) / expenses) * 100 : 0) +
          "%",
      )
      .join(",");
  app.innerHTML = `<aside><div class="brand row"><div>${icon("Activity", 26)}</div>пульс</div><nav>${names.map((name, i) => btn("tab:" + i, icon(["LayoutGrid", "ArrowLeftRight", "ChartPie"][i]) + name, i === tab ? "sel" : "")).join("")}</nav><div class="profile desk"><div class="row"><span aria-hidden="true" class="avatar monogram">А</span><span><b>Алексей</b><br><small class="muted">Демо-профиль</small></span></div></div></aside>
 <section><header class="spread wrap"><h1>${names[tab]}</h1><div class="row"><select id="period" aria-label="Период">${[7, 30, 90].map((d) => `<option value="${d}" ${period === d ? "selected" : ""}>${d} дней</option>`).join("")}</select>${btn("add", icon("Plus") + " Операция", "cta")}</div></header>
 ${
   tab
     ? ""
     : `<div class="stats">${[
         ["Текущий баланс", balance(), "Wallet"],
         ["Доходы", income, "ArrowDownLeft"],
         ["Расходы", expenses, "ArrowUpRight"],
       ]
         .map(
           ([label, val, ic], i) =>
             `<div class="panel"><div class="spread"><span>${label}</span><i class="c${i}">${icon(ic)}</i></div><strong>${rub(val)}</strong></div>`,
         )
         .join("")}</div>
 <div class="graphs"><div class="panel"><div class="spread"><h2>Динамика баланса</h2><small class="muted">${dateText(day(1 - period))} – ${dateText(day())}</small></div>${chart(data)}</div>
 <div class="panel"><div class="spread"><h2>Расходы</h2>${ib("tab:2", "ArrowUpRight", "К бюджету")}</div><div class="breakdown"><div class="donut" style="background:${expenses ? "conic-gradient(" + grad + ")" : "#eee"}"><b>${period} дн.</b></div><div class="stack">${range(
   5,
 )
   .map(
     (i) =>
       `<button class="spread" data-a="filter:${i}"><span><em style="background:${colors[i]}"></em>${cats[i]}</span><b>${Math.round((spent(i) * 100) / (expenses || 1))}%</b></button>`,
   )
   .join("")}</div></div></div></div>`
 }
 ${
   tab === 2
     ? `<div class="panel stack"><div class="spread wrap"><h2>Лимиты на 30 дней</h2>${btn("limits", icon("SlidersHorizontal") + " Изменить", "ghost")}</div>${range(
         5,
       )
         .map(
           (i) =>
             `<div class="cut stack"><div class="spread wrap"><b>${cats[i]}</b><span>${rub(spent(i))} из ${rub(state.limits[i])}</span></div><div class="bar"><div style="width:${Math.min(100, (spent(i) / state.limits[i]) * 100)}%;background:${colors[i]}"></div></div><small class="${spent(i) > state.limits[i] ? "danger" : "muted"}">${spent(i) > state.limits[i] ? "Превышение на " : "Осталось "}${rub(Math.abs(spent(i) - state.limits[i]))}</small></div>`,
         )
         .join("")}</div>`
     : `<div class="panel"><div class="spread wrap"><h2>${tab ? "История" : "Последние операции"}</h2>${tab ? btn("csv", icon("Download") + " CSV", "ghost") : btn("tab:1", "Все операции " + icon("ArrowRight", 17), "link")}</div>${tab ? `<div class="row tools"><input type="search" class="grow" placeholder="Поиск по названию" aria-label="Поиск по названию"><select aria-label="Категория"><option value="-1">Все категории</option>${opts(cats, filter)}</select></div>` : ""}<div id="rows"></div></div>`
 }</section>`;
  $("#period").disabled = tab === 2;
  $("#period").onchange = (e) => {
    period = +e.target.value;
    render();
  };
  if (tab === 1) {
    $(".tools input").oninput = (e) => {
      query = e.target.value;
      list();
    };
    $(".tools select").onchange = (e) => {
      filter = +e.target.value;
      list();
    };
  }
  if (tab !== 2) list();
  if (!tab) {
    const slider = $("#cursor");
    slider.oninput = () => cursor(+slider.value);
    slider.onpointermove = (e) =>
      cursor(
        Math.max(
          0,
          Math.min(
            period - 1,
            Math.round(
              ((e.clientX - slider.getBoundingClientRect().left) /
                slider.clientWidth) *
                (period - 1),
            ),
          ),
        ),
      );
    cursor(period - 1);
  }
}
let values = [];
function chart(data) {
  let v = balance() - sum(data, (x) => x.amount);
  values = range(period).map(
    (i) =>
      (v += sum(
        data.filter((x) => x.date === day(1 - period + i)),
        (x) => x.amount,
      )),
  );
  let low = Math.min(...values),
    high = Math.max(...values),
    pts = values.map((p, i) => [
      (i / (period - 1)) * 600,
      178 - ((p - low) / (high - low || 1)) * 154,
    ]);
  return `<div class="plot"><div id="tip"></div><svg viewBox="0 0 600 200" preserveAspectRatio="none"><defs><linearGradient id="t" x2="0" y2="1"><stop stop-color="#6554fa" stop-opacity=".29"/><stop offset="1" stop-color="#6554fa" stop-opacity="0"/></linearGradient></defs>${[25, 80, 135, 190].map((y) => `<path d="M0 ${y}H600" stroke="#e5e5ed" stroke-dasharray="4 4"/>`).join("")}<path fill="url(#t)" d="M${pts.join(" L")} L600 200 H0Z"/><polyline fill="none" stroke="#6150ef" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="${pts.join(" ")}"/></svg><input aria-label="Баланс по дням" id="cursor" type="range" min="0" max="${period - 1}" value="${period - 1}"><div class="spread muted sm">${range(
    4,
  )
    .map(
      (i) =>
        "<span>" +
        dateText(day(Math.round((i / 3 - 1) * (period - 1)))) +
        "</span>",
    )
    .join("")}</div></div>`;
}
function cursor(i) {
  $("#tip").textContent =
    dateText(day(1 - period + i)) + " · " + rub(values[i]);
  $("#cursor").value = i;
  $("#cursor").setAttribute("aria-valuetext", $("#tip").textContent);
}
const filtered = () =>
  within().filter(
    (x) =>
      (filter === -1 || x.c === filter) &&
      x.name.toLowerCase().includes(query.toLowerCase()),
  );
function list() {
  $("#rows").innerHTML =
    filtered()
      .slice(0, tab ? Infinity : 5)
      .map(
        (x) =>
          `<button data-a="edit:${x.id}" class="cut wide"><i style="color:${colors[x.c]};background:${colors[x.c]}19">${icon(symbols[x.c])}</i><b class="grow">${esc(x.name)}</b><span class="muted desk">${cats[x.c]}</span><small class="muted">${dateText(x.date)}</small><b class="amount ${x.c === 5 ? "positive" : ""}">${x.amount > 0 ? "+" : ""}${rub(x.amount)}</b></button>`,
      )
      .join("") ||
    empty("Нет операций", "Измени период или добавь новую запись.");
}
function act(a, v) {
  if (a === "tab" || a === "filter") {
    query = "";
    filter = a === "filter" ? +v : -1;
    tab = a === "filter" ? 1 : +v;
    if (tab === 2) period = 30;
    render();
    window.scrollTo(0, 0);
  }
  if (a === "add" || a === "edit") {
    let x = state.rows.find((r) => r.id === v) || {
      date: day(),
      name: "",
      c: 0,
    };
    show(
      v ? "Изменить операцию" : "Новая операция",
      `<form id="op" class="stack">${cloud.live?'<small>Демо-профиль в облаке. Вводи только вымышленные операции.</small>':""}<input type="hidden" name="id" value="${v || ""}">${field("Название", `<input name="name" maxlength="60" required pattern=".*\\S.*" value="${esc(x.name)}" placeholder="Например, обед">`)}${field(
        "Категория",
        '<select name="c">' +
          opts(
            cats.map((s, i) => (i === 5 ? "+ Доход" : "− " + s)),
            x.c,
          ) +
          "</select>",
      )}${field("Сумма, ₽", `<input type="number" step="1" name="amount" required min="1" max="100000000" value="${Math.abs(x.amount) || ""}">`)}${field("Дата", `<input type="date" name="date" value="${x.date}" required max="${day()}" min="${day(-89)}">`)}<button class="cta">Сохранить</button>${v ? btn("delete:" + v, "Удалить", "danger") : ""}</form>`,
    );
  }
  if (a === "delete")
    show(
      "Удалить запись?",
      btn("remove:" + v, "Подтвердить удаление", "cta wide"),
    );
  if (a === "remove") {
    state.rows = state.rows.filter((x) => x.id !== v);
    save(state);
    hide();
    render();
  }
  if (a === "limits")
    show(
      "Лимиты, ₽",
      `<form class="stack" id="limits">${range(5)
        .map((i) =>
          field(
            cats[i],
            `<input type="number" min="1" required max="100000000" name="${i}" value="${state.limits[i]}">`,
          ),
        )
        .join("")}<button class="cta">Сохранить</button></form>`,
    );
  if (a === "csv")
    download(
      "pulse.csv",
      "\ufeffДата;Название;Категория;Сумма\r\n" +
        filtered()
          .map((x) =>
            [
              x.date,
              '"' +
                x.name.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') +
                '"',
              cats[x.c],
              x.amount,
            ].join(";"),
          )
          .join("\r\n"),
      "text/csv;charset=utf-8",
    );
}
function submit(id, f) {
  if (id === "limits") state.limits = range(5).map((i) => +f[i]);
  else {
    const x = {
      ...f,
      id: f.id || uid(),
      name: f.name.trim(),
      amount: +f.amount * (+f.c === 5 ? 1 : -1),
      c: +f.c,
    };
    if (!x.name) return;
    state.rows = [x, ...state.rows.filter((y) => y.id !== x.id)];
    emitMetric(x.amount);
    query = "";
    filter = -1;
    if (x.date < day(1 - period)) period = 90;
    if (tab === 2 && period !== 30) tab = 1;
  }
  save(state);
  hide();
  render();
  toast(cloud.live?"Изменения внесены":"Изменения сохранены");
}
render();
