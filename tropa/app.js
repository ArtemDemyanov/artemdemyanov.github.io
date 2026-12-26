const routes = [
  {
    name: "Гребень ветров",
    img: 0,
    level: "Средний",
    km: 12.4,
    base: 1260,
    up: 780,
    points: [
      "Лесная опушка",
      "Каменный мост",
      "Сосновый бор",
      "Перевал ветров",
      "Верхнее озеро",
    ],
    xy: [
      [100, 436],
      [228, 295],
      [390, 343],
      [510, 152],
      [704, 196],
    ],
    h: [
      0, 50, 120, 190, 170, 260, 300, 355, 310, 350, 460, 570, 640, 760, 710,
      655, 580, 545, 480, 460, 400,
    ],
  },
  {
    name: "Долина туманов",
    img: 4,
    level: "Лёгкий",
    km: 6.8,
    base: 520,
    points: ["Долина", "Ручей", "Нижний луг", "Смотровая", "Приют"],
    xy: [
      [84, 135],
      [220, 240],
      [363, 158],
      [480, 350],
      [684, 410],
    ],
    h: [
      0, 15, 60, 40, 45, 65, 85, 110, 115, 130, 150, 180, 160, 110, 100, 80, 65,
      88, 110, 80, 70,
    ],
  },
  {
    name: "К леднику",
    img: 11,
    level: "Сложный",
    km: 18.2,
    base: 930,
    points: [
      "Кордон",
      "Старый лес",
      "Морена",
      "Ледниковый цирк",
      "Высокий лагерь",
    ],
    xy: [
      [130, 420],
      [300, 360],
      [300, 190],
      [475, 248],
      [677, 95],
    ],
    h: [
      0, 115, 170, 140, 270, 380, 475, 590, 700, 780, 890, 850, 860, 970, 1080,
      1100, 1180, 1200, 1310, 1260, 1330,
    ],
  },
];
const gear = [
  "Вода и перекус",
  "Ветровка",
  "Треккинговая обувь",
  "Аптечка",
  "Фонарь",
  "Офлайн-карта",
  "Внешний аккумулятор",
];
let state = loadData({ index: 0, plans: {}, star: [] }),
  r,
  plan,
  point = 0,
  zoom = 1;
const climb = () => sum(r.h.slice(1).map((v, i) => Math.max(0, v - r.h[i])));
const duration = () => Math.round((r.km / plan.pace + climb() / 600) * 60);
const time = (m) => Math.floor(m / 60) + " ч " + (m % 60) + " мин";
function render() {
  r = routes[state.index];
  plan = state.plans[state.index] ??= { checked: [], date: day(3), pace: 4 };
  app.innerHTML = `<header class="spread"><div class="brand row">${icon("MountainSnow", 35)}тропа</div><div class="row">${btn("routes", icon("Compass") + " Маршруты", "link")}${ib("saved", "Bookmark", "Сохранённые маршруты", "ghost")}</div></header>
 <div class="layout"><aside class="stack"><div class="cover">${img("hike" + r.img, r.name)}${ib("star", "Heart", state.star.includes(state.index) ? "Убрать из избранного" : "Сохранить маршрут", state.star.includes(state.index) ? "heart" : "")}</div><div class="info stack">
 <div class="spread"><span class="tag">${r.level}</span><small>Пешком · 1 день</small></div><h1>${r.name}</h1>
 <div class="spread nums">${[
   ["Route", r.km + " км", "длина"],
   ["TrendingUp", climb() + " м", "набор"],
   ["Clock3", time(duration()), "в пути"],
 ]
   .map(([ic, v, t]) => `<div>${icon(ic)}<b>${v}</b><small>${t}</small></div>`)
   .join("")}</div>
 ${btn("plan", "Спланировать поход " + icon("ArrowUpRight"), "cta")}
 <div class="spread"><b>Точки маршрута</b><small>${dateText(plan.date)}</small></div><div class="stops">${r.points.map((label, i) => btn("pt:" + i, `<i>${i + 1}</i><span class="grow">${label}</span><small>${((i * r.km) / 4).toFixed(1)} км</small>`, "stop wide")).join("")}</div></div></aside>
 <section class="stack"><div class="terrain"><canvas id="topo" width="1600" height="1060"></canvas><svg id="map" viewBox="0 0 800 530" aria-label="Схема маршрута"></svg><div class="layer">${icon("Layers3", 16)} Схема рельефа</div><div class="zoom stack">${ib("zoom:1", "Plus", "Приблизить")}${ib("zoom:-1", "Minus", "Отдалить")}${ib("zoom:0", "LocateFixed", "Весь маршрут")}</div><span class="caption">Вымышленный маршрут · не для навигации</span></div>
 <div class="profile"><div class="spread wrap"><h2>Профиль высот</h2><b id="spot"></b></div><div class="elev"><svg viewBox="0 0 800 105" preserveAspectRatio="none"><defs><linearGradient id="e" x2="0" y2="1"><stop stop-color="#268864" stop-opacity=".5"/><stop offset="1" stop-color="#54c495" stop-opacity=".06"/></linearGradient></defs><path d="M0 105 L${r.h.map((x, i) => [i * 40, 96 - (85 * x) / Math.max(...r.h)]).join(" L")} V105Z" fill="url(#e)" stroke="#14704b" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><i id="line"></i><input aria-label="Положение на маршруте" type="range" min="0" max="20" value="0" id="position"></div><div class="spread muted sm">${r.points.map((_, i) => "<span>" + ((i * r.km) / 4).toFixed(1) + " км</span>").join("")}</div></div></section></div>`;
  draw();
  $("#position").oninput = (e) => {
    point = +e.target.value;
    trace();
  };
  trace();
}
// Процедурный рельеф. Высота определяет окраску, штрихи горизонталей и тень склона.
function draw() {
  const ctx = $("#topo").getContext("2d"),
    w = 1600,
    h = 1060,
    data = ctx.createImageData(w, h),
    pixels = data.data,
    S = Math.sin,
    C = Math.cos;
  let prev = new Float32Array(w);
  for (let y = 0; y < h; y++) {
    let last = 0;
    for (let x = 0; x < w; x++) {
      let a = x / 169 + state.index * 9,
        b = y / 158,
        u = a + 0.28 * S(2 * b) + 0.09 * C(3.2 * a + b),
        v = b + 0.3 * C(a + b) + 0.05 * S(a * 4 + b);
      let z =
        50 +
        18 * S(u + v) +
        15 * C(1.7 * u - 0.7 * v) +
        12 * S(2.1 * v) +
        5 * C(4 * u + 2 * v) +
        2 * S(6 * u - 5 * v) +
        0.55 * C(18 * u + 11 * v);
      let shade = (last - z) * 39 + (prev[x] - z) * 22,
        contour = Math.abs(z / 4 - Math.round(z / 4)) < 0.055,
        river =
          Math.abs(
            b - 2.6 - 0.8 * S(a * 0.9) - 0.22 * C(2.9 * a) - 0.06 * S(a * 8),
          ) < 0.04;
      let base =
        z < 52
          ? [176 + z * 0.55, 205 + z * 0.36, 166 + z * 0.61]
          : [234, 232, 210];
      let k = (y * w + x) * 4,
        t = shade + (contour ? -27 : 0) + (((x * 13 + y * 23) % 11) - 5) * 0.8;
      if (river) base = [125, 190, 205];
      for (let j = 0; j < 3; j++) pixels[k + j] = base[j] + t;
      pixels[k + 3] = 255;
      prev[x] = last = z;
    }
  }
  ctx.putImageData(data, 0, 0);
}
function trace() {
  let a = Math.min(3, Math.floor(point / 5)),
    f = (point - a * 5) / 5,
    x = 0,
    y = 0;
  let coords = r.h.map((_, i) => {
    let j = Math.min(3, Math.floor(i / 5)),
      t = (i - j * 5) / 5;
    return r.xy[j].map(
      (p, k) =>
        p +
        (r.xy[j + 1][k] - p) * t +
        (i % 5 ? Math.sin(i * 3.7 + k * 6) * 16 : 0),
    );
  });
  [x, y] = coords[point];
  let path = coords.join(" ");
  $("#map").innerHTML =
    `<polyline points="${path}" fill="none" stroke="white" stroke-width="11" stroke-linejoin="round"/><polyline points="${path}" fill="none" stroke="#f55c27" stroke-width="6" stroke-linejoin="round"/>${r.xy.map(([cx, cy], i) => `<g data-a="pt:${i}" style="cursor:pointer" transform="translate(${cx} ${cy})"><circle r="16" stroke="white" stroke-width="3" fill="#144d39"/><text y="6" fill="white" text-anchor="middle" font-weight="800" font-size="17">${i + 1}</text><text text-anchor="middle" y="-25" font-size="16" stroke="#fff" stroke-width="4" paint-order="stroke" font-weight="800" fill="#273826">${r.points[i]}</text></g>`).join("")}<circle cx="${x}" cy="${y}" r="22" stroke="#f35622" fill="none" stroke-width="4" pointer-events="none"/>`;
  for (let el of [$("#topo"), $("#map")]) {
    el.style.transformOrigin = x / 8 + "% " + y / 5.3 + "%";
    el.style.transform = "scale(" + zoom + ")";
  }
  $("#line").style.left = point * 5 + "%";
  $("#spot").textContent =
    ((r.km * point) / 20).toFixed(1) + " км · " + (r.base + r.h[point]) + " м";
  $("#position").value = point;
  $$(".stop").forEach((el, i) =>
    el.classList.toggle("sel", i === Math.round(point / 5)),
  );
}
function act(a, v) {
  if (a === "star") {
    state.star = state.star.includes(state.index)
      ? state.star.filter((i) => i !== state.index)
      : [...state.star, state.index];
    save(state);
    render();
  }
  if (a === "pt") {
    point = +v * 5;
    trace();
    if (innerWidth < 851) $(".terrain").scrollIntoView();
  }
  if (a === "zoom") {
    zoom = +v ? Math.max(1, Math.min(3, zoom + Number(v) * 0.5)) : 1;
    trace();
  }
  if (a === "routes" || a === "saved")
    show(
      a === "routes" ? "Маршруты" : "Избранное",
      routes
        .map((item, i) =>
          a === "saved" && !state.star.includes(i)
            ? ""
            : btn(
                "choose:" + i,
                img("hike" + item.img, "", "mini") +
                  `<div class="grow"><b>${item.name}</b><p>${item.km} км · ${item.level}</p></div>` +
                  icon("ArrowRight"),
                "wide cut",
              ),
        )
        .join("") ||
        empty("Нет избранных маршрутов", "Нажми на сердечко на обложке."),
    );
  if (a === "choose") {
    state.index = +v;
    point = 0;
    zoom = 1;
    save(state);
    hide();
    render();
  }
  if (a === "plan") {
    show(
      "План похода",
      `<form id="plan" class="stack"><h3>${r.name}</h3>${field("Дата выхода", `<input type="date" name="date" min="${day()}" value="${plan.date}" required>`)}${field("Темп на равнине", `<select name="pace">${[3, 4, 5].map((x) => `<option value="${x}" ${plan.pace === x ? "selected" : ""}>${x} км/ч</option>`).join("")}</select>`)}<div><div class="spread"><b>Снаряжение</b><span id="packed"></span></div>${gear.map((t, i) => `<label class="check"><input name="gear" type="checkbox" value="${i}" ${plan.checked.includes(i) ? "checked" : ""}>${t}</label>`).join("")}</div><button class="cta">Сохранить маршрутный лист</button></form>`,
    );
    const update = () =>
      ($("#packed").textContent =
        $$("#plan input:checked").length + " из " + gear.length);
    $("#plan").onchange = update;
    update();
  }
}
function submit(id, f, form) {
  plan.pace = +f.pace;
  plan.date = f.date;
  plan.checked = new FormData(form).getAll("gear").map(Number);
  save(state);
  emitMetric(r.km * 1000);
  render();
  show(
    "Маршрутный лист",
    `<div class="stack"><h3>${r.name} · ${dateText(plan.date, true)}</h3><b>${r.km} км · набор ${climb()} м · ${time(duration())}</b>${mapSheet()}<p>${r.points.join(" → ")}</p><p>Собрано ${plan.checked.length} из ${gear.length}.<br>${gear.filter((_, i) => !plan.checked.includes(i)).join(", ") || "Всё на месте."}</p><small>Расчёт без остановок, плюс час на 600 м подъёма. Учебная схема, не для навигации.</small>${btn("print", "Печать / PDF", "cta")}</div>`,
  );
}
render();

function mapSheet() {
  const map = $("#map").cloneNode(true);
  map.removeAttribute("id");
  map.removeAttribute("style");
  map.querySelectorAll("[data-a]").forEach((label) => {
    label.removeAttribute("data-a");
    label.removeAttribute("style");
  });
  map.lastElementChild.remove();
  return `<figure class="print-figure"><img src="${$("#topo").toDataURL("image/jpeg", 0.84)}" alt="Рельеф">${map.outerHTML}</figure>`;
}
