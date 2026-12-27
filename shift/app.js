const products = [
  [
    "Dune 01",
    2,
    15990,
    1,
    "Песочный",
    "Мягкая пятка и сетчатая вставка в носке.",
  ],
  [
    "Vector Lime",
    5,
    12890,
    2,
    "Лайм",
    "Гибкая подошва и лёгкий верх для быстрых тренировок.",
  ],
  [
    "Courtyard",
    4,
    10490,
    1,
    "Белый",
    "Гладкая кожа, лаконичный силуэт и прочная плоская подошва.",
  ],
  [
    "Tempo Red",
    0,
    11900,
    2,
    "Алый",
    "Облегчённая пара для коротких дистанций.",
  ],
  [
    "Moss 04",
    12,
    14500,
    1,
    "Оливковый",
    "Мягкая подкладка и эластичный трикотаж.",
  ],
  [
    "Orbit 02",
    18,
    13800,
    2,
    "Ультрамарин",
    "Высокая подошва смягчает шаг на твёрдых покрытиях.",
  ],
  [
    "Street Dust",
    1,
    9900,
    1,
    "Карамель",
    "Карамельная замша и мягкий светлый кант.",
  ],
  [
    "Nova Light",
    9,
    11590,
    1,
    "Лаванда",
    "Сетчатая фактура и подошва со сквозными окнами.",
  ],
  [
    "Track Night",
    7,
    17900,
    2,
    "Графит",
    "Бесшовный верх и амортизация по всей стопе.",
  ],
];
let state = loadData({ bag: {}, favs: [], orders: [] }),
  cat = 0,
  query = "",
  sort = 0,
  fav = false,
  size = 0;
const qty = () => sum(Object.values(state.bag));
const price = (k) => products[parseInt(k)][2],
  total = () => sum(Object.keys(state.bag), (k) => price(k) * state.bag[k]);
const stock = (i, s) =>
  ((i + s) % 6 === 0 ? 0 : 3) - (cloud.inventory()[i+"-"+s]||0) - (state.bag[i + "-" + s] || 0);
const sizes = range(9).map((i) => i + 37);
function render() {
  app.innerHTML = `<div class="tape">Бесплатный самовывоз &nbsp; / &nbsp; Москва · Санкт-Петербург</div><header class="spread"><a class="word" href="#">SHIFT</a><nav class="row desk">${btn("cat:0", "Коллекция")}${btn("cat:2", "Для бега")}${btn("help", "Размерная сетка")}</nav><div class="row icons">${ib("orders", "Package", "Мои заказы")}${ib("fav", "Heart", "Избранное", fav ? "liked" : "")}${btn("bag", icon("ShoppingBag") + " " + qty(), "bag")}</div></header>
 <section class="banner"><div><span class="mono">SHIFT &nbsp; / &nbsp; DROP 01</span><h1>RED LINE<span>.</span></h1>${btn("item:3", "Смотреть модель " + icon("ArrowUpRight"), "cta")}</div>${img("campaign", "Красные кроссовки Tempo Red")}<span class="vertical desk">PERFORMANCE SERIES · 01 — 09</span></section>
 <section id="catalog"><div class="spread wrap"><h2>${fav ? "Избранное" : "Коллекция"} <sup id="count"></sup></h2><label class="find row">${icon("Search")}<input placeholder="Найти модель" aria-label="Найти модель" value="${esc(query)}" type="search"></label></div>
 <div class="spread filters wrap"><div class="tabstrip">${["Все", "Город", "Бег"].map((t, i) => btn("cat:" + i, t, cat === i && !fav ? "active" : "")).join("")}${btn("fav", icon("Heart", 16), "mobile " + (fav ? "active" : ""), 'aria-label="Избранное"')}</div><div class="row"><select id="size" aria-label="Размер EU"><option value="0">Размер EU</option>${sizes.map((s) => `<option ${s === size ? "selected" : ""}>${s}</option>`).join("")}</select><select id="sort" aria-label="Сортировка">${opts(["По популярности", "Сначала дешевле", "Сначала дороже"], sort)}</select></div></div>
 <div class="catalog" id="list"></div></section><footer class="spread"><a class="word" href="#">SHIFT</a>${btn("help", "Размеры и получение " + icon("ArrowUpRight"))}</footer>`;
  $(".find input").oninput = (e) => {
    query = e.target.value;
    list();
  };
  $("#sort").onchange = (e) => {
    sort = +e.target.value;
    list();
  };
  $("#size").onchange = (e) => {
    size = +e.target.value;
    list();
  };
  list();
}
function list() {
  const ids = range(products.length).filter(
    (i) =>
      (!cat || products[i][3] === cat) &&
      (!fav || state.favs.includes(i)) &&
      (!size || stock(i, size) > 0) &&
      products[i].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (sort)
    ids.sort(
      (a, b) => (products[a][2] - products[b][2]) * (sort === 1 ? 1 : -1),
    );
  $("#count").textContent = ids.length;
  $("#list").innerHTML =
    ids
      .map((i) => {
        let [name, p, price, , color] = products[i];
        return `<article><button class="product stack" data-a="item:${i}">${img("run" + p, name)}<span class="spread wide"><strong>${name}</strong><b>${rub(price)}</b></span><small class="muted">${color}</small></button>${ib("love:" + i, "Heart", state.favs.includes(i) ? "Убрать из избранного" : "В избранное", state.favs.includes(i) ? "liked" : "")}</article>`;
      })
      .join("") ||
    empty("Моделей пока нет", btn("clear", "Вернуть все модели", "ghost"));
}
async function act(a, v, w) {
  let i = +v;
  if (a === "clear" || a === "cat" || a === "fav") {
    fav = a === "fav" && !fav;
    cat = a === "cat" ? i : 0;
    if (a === "clear") {
      query = "";
      size = 0;
      sort = 0;
    }
    render();
    $("#catalog").scrollIntoView();
  }
  if (a === "love") {
    state.favs = state.favs.includes(i)
      ? state.favs.filter((j) => j !== i)
      : [...state.favs, i];
    save(state);
    list();
  }
  if (a === "help")
    show(
      "Размеры и получение",
      `<p>Длина стопы в сантиметрах. Если вы между размерами, выбирайте больший.</p>${sizes.map((s) => `<div class="spread cut"><b>EU ${s}</b>${(23.5 + (s - 37) * 0.65).toFixed(1)} см</div>`).join("")}<p class="notice">Бесплатный самовывоз. Пара ждёт вас три дня. Оплата после примерки.</p>`,
    );
  if (a === "item") {
    const [name, p, price, , color, copy] = products[i];
    show(
      name,
      `<div class="two">${img("run" + p, name, "detail")}<form id="add" class="stack"><input type="hidden" name="id" value="${i}"><h3>${rub(price)}</h3><p>${color} · ${copy}</p><b>Выберите размер EU</b><div class="sizes">${sizes.map((s) => `<label><input type="radio" name="eu" required value="${s}" ${s === size ? "checked" : ""} ${stock(i, s) <= 0 ? "disabled" : ""}><span>${s}</span></label>`).join("")}</div><button class="cta" ${sizes.every((s) => stock(i, s) <= 0) ? "disabled" : ""}>В корзину ${icon("Plus")}</button></form></div>`,
      "large",
    );
  }
  if (a === "change") {
    state.bag[v] += +w;
    if (state.bag[v] <= 0) delete state.bag[v];
    save(state);
    render();
    act("bag");
  }
  if (a === "bag")
    show(
      "Корзина · " + qty(),
      qty()
        ? `<div class="stack">${Object.entries(state.bag)
            .map(([k, n]) => {
              let [j, s] = k.split("-"),
                [name, p] = products[j];
              return `<div class="row cut">${img("run" + p, name, "thumb")}<div class="grow stack"><div class="spread wrap"><b>${name} · ${s}</b>${rub(price(k) * n)}</div><div class="row">${ib("change:" + k + ":-1", n === 1 ? "Trash2" : "Minus", "Уменьшить")}${n}${btn("change:" + k + ":1", icon("Plus"), "ico", (n >= 3 || stock(+j,+s)<=0) ? 'disabled aria-label="Лимит"' : 'aria-label="Увеличить"')}</div></div></div>`;
            })
            .join(
              "",
            )}<div class="spread"><h3>Итого</h3><h3>${rub(total())}</h3></div>${btn("checkout", "Оформить заказ →", "cta")}${btn("close", "Продолжить покупки", "ghost")}</div>`
        : empty(
            "Корзина пуста",
            btn("close", "Вернуться к коллекции", "ghost"),
          ),
    );
  if (a === "checkout")
    show(
      "Самовывоз",
      `<form class="stack" id="order">${field("Пункт выдачи", '<select name="city"><option>Москва · Тверская, 7</option><option>Санкт-Петербург · Невский, 30</option></select>')}<p>Возможные даты самовывоза с ${dateText(day(1))} по ${dateText(day(3))}.</p><div class="notice">${cloud.live?'Тестовый заказ. Сервер резервирует товары на один час без списаний и выдачи.':'Демо магазина. Заказ сохраняется локально.'}</div><button class="cta">Подтвердить · ${rub(total())}</button>${btn("bag", "Назад")}</form>`,
    );
  if (a === "cancelOrder" && cloud.live) return show("Отменить заказ?",'<div class="stack">'+btn("removeOrder:"+v,"Да, отменить","cta")+btn("orders","Назад","ghost")+'</div>')
  if(a==="removeOrder" && cloud.live){if(await cloud.commit('cancel',{id:v})){render();act('orders')}return}
  if (a === "orders")
    show(
      "Мои заказы",
      state.orders
        .map(
          (o) =>
            `<div class="stack cut"><h3>№ ${o.id} · ${rub(o.total)}</h3>${o.items.join("<br>")}<small>${o.city} · до ${o.date} · ${cloud.titleOrder(o)}</small>${cloud.live&&cloud.canCancel(o)?btn("cancelOrder:"+o.id,o.status?"Скрыть":"Отменить заказ","ghost"):""}</div>`,
        )
        .join("") || empty("Заказов ещё нет"),
    );
}
async function submit(id, f) {
  if (id === "add") {
    let k = f.id + "-" + f.eu;
    if (!f.eu || stock(+f.id, +f.eu) <= 0) return;
    state.bag[k] = (state.bag[k] || 0) + 1;
    save(state);
    render();
    act("bag");
  }
  if (id === "order" && qty()) {
    if(cloud.live){
      if(!await cloud.commit('place',{city:f.city}))return;
      emitMetric(state.orders[0].total);render();act("orders");return;
    }
    state.orders.unshift({
      id: uid(),
      city: f.city,
      date: dateText(day(3), true),
      total: total(),
      items: Object.entries(state.bag).map(
        ([k, n]) =>
          products[parseInt(k)][0] + " · EU " + k.split("-")[1] + " × " + n,
      ),
    });
    emitMetric(total());
    state.bag = {};
    save(state);
    render();
    act("orders");
  }
}
render();
