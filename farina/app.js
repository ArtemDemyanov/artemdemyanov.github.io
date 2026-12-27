const dishes = [
    [
      "Маргарита",
      5,
      640,
      1,
      "Томаты, моцарелла, базилик, оливковое масло",
      420,
      1,
    ],
    [
      "Пенне аль помодоро",
      1,
      560,
      2,
      "Пенне, томаты, чеснок, пармезан",
      330,
      1,
    ],
    [
      "Фарфалле песто",
      0,
      610,
      2,
      "Паста, базилик, кедровый орех, черри, пармезан",
      310,
      1,
    ],
    ["Неаполитана", 4, 750, 1, "Томаты, анчоусы, базилик, моцарелла", 450, 0],
    [
      "Тальятелле с грибами",
      2,
      740,
      2,
      "Шампиньоны, свежая паста, сливки, пармезан, тимьян",
      350,
      1,
    ],
    ["Диавола", 6, 780, 1, "Острая салями, чили, томаты, моцарелла", 470, 0],
    [
      "Спагетти болоньезе",
      17,
      690,
      2,
      "Рагу из говядины, томаты, спагетти, пармезан",
      360,
      0,
    ],
    ["Тирамису", 11, 390, 3, "Савоярди, эспрессо, маскарпоне, какао", 140, 1],
    [
      "Клубника и крем",
      23,
      350,
      3,
      "Йогуртовый крем, миндаль, свежая клубника",
      150,
      1,
    ],
    ["Цитрусовый тоник", 12, 320, 4, "Грейпфрут, апельсин, тоник, лёд", 300, 1],
    [
      "Лайм и мята",
      13,
      270,
      4,
      "Свежая мята, лайм, содовая, тростниковый сахар",
      300,
      1,
    ],
  ],
  extras = [
    ["Моцарелла", 120],
    ["Песто", 80],
    ["Масло чили", 50],
  ];
let state = loadData({ items: [], orders: [] }),
  cat = 0,
  veg = false;
const total = () => sum(state.items, (x) => x.cost * x.qty),
  count = () => sum(state.items, (x) => x.qty);
function render() {
  app.innerHTML = `<header class="spread"><a href="#" class="logo">farina<span>✳</span></a><div class="row desk">${icon("MapPin")}Покровка, 18 &nbsp; · &nbsp; 11:00 – 22:00</div><nav class="row">${btn("orders", "Мои заказы")}${btn("cart", icon("ShoppingBasket") + " " + (count() || "Корзина"), "cta", 'id="bag"')}</nav></header>
 <section class="special"><div><span class="over">TRATTORIA &nbsp; / &nbsp; МОСКВА</span><h1>Паста <i>дня</i></h1><p>Тальятелле с грибами и пармезаном</p>${btn("dish:4", "Попробовать · 740 ₽ " + icon("ArrowUpRight"), "cta")}</div>${img("food2", "Тальятелле с грибами")}<div class="stamp">fatto<br>a mano<small>✦ ✦ ✦</small></div></section>
 <div id="menu"><div class="spread wrap"><h2>Меню</h2><label class="check"><input type="checkbox" id="veg" ${veg ? "checked" : ""}>Без мяса и рыбы</label></div>
 <div class="tabstrip">${["Все блюда", "Пицца", "Паста", "Десерты", "Напитки"].map((t, i) => btn("cat:" + i, t, i === cat ? "cta" : "ghost")).join("")}</div><div class="dishes" id="dishes"></div></div><footer class="spread wrap"><b>farina ✳</b><span>Самовывоз · Покровка, 18 · ежедневно</span>${btn("info", "О кухне " + icon("ArrowUpRight"))}</footer>`;
  $("#veg").onchange = (e) => {
    veg = e.target.checked;
    list();
  };
  list();
}
function list() {
  $("#dishes").innerHTML =
    dishes
      .map(([name, p, price, c, copy, g, v], i) =>
        (cat && cat !== c) || (veg && !v)
          ? ""
          : `<button class="dish" data-a="dish:${i}">${img("food" + p, name)}<div class="spread"><h3>${name}</h3><small>${g} ${c === 4 ? "мл" : "г"}</small></div><p>${copy}</p><div class="spread"><b>${rub(price)}</b><span class="ico">${icon("Plus")}</span></div></button>`,
      )
      .join("") ||
    empty(
      "Нет подходящих блюд",
      "Отключите фильтр или выберите другую категорию.",
    );
}
async function act(a, v, w) {
  let i = +v;
  if (a === "info")
    show(
      "Наша кухня",
      `<div class="stack">${img("food19", "Зал бистро")}<p>Раскатываем пасту каждое утро. Тесто для пиццы выдерживаем 36 часов. Забирайте заказ у стойки с красной вывеской.</p><p>На кухне используются орехи, яйца, глютен и молочные продукты. Состав каждого блюда указан в меню.</p></div>`,
    );
  if (a === "cat") {
    cat = i;
    $$(".tabstrip button").forEach(
      (el, j) => (el.className = j === i ? "cta" : "ghost"),
    );
    list();
  }
  if (a === "dish") {
    let [name, p, price, c, copy, g] = dishes[i];
    show(
      name,
      `<form id="dish" class="stack">${img("food" + p, name, "detail")}<p>${copy} · ${g} ${c === 4 ? "мл" : "г"}</p><input type="hidden" name="i" value="${i}">${c < 3 ? "<div><b>Добавки</b>" + extras.map(([name, price], j) => `<label class="check"><input type="checkbox" name="x${j}"><span class="grow">${name}</span>+${rub(price)}</label>`).join("") + "</div>" : ""}<button class="cta" id="add">Добавить · ${rub(price)}</button></form>`,
    );
    $("#dish").onchange = () =>
      ($("#add").textContent =
        "Добавить · " +
        rub(cost(i, Object.fromEntries(new FormData($("#dish"))))));
  }
  if (a === "qty") {
    if(+w>0 && (state.items[i].qty>=30 ||count()>=50))return toast("До 30 порций блюда и 50 в заказе");
    state.items[i].qty += +w;
    state.items = state.items.filter((x) => x.qty > 0);
    save(state);
    render();
    act("cart");
  }
  if (a === "cart")
    show(
      "Ваша корзина",
      count()
        ? `<div class="stack">${state.items.map((x, j) => `<div class="row cut">${img("food" + dishes[x.i][1], "", "thumb")}<div class="grow"><b>${dishes[x.i][0]}</b><p class="sm">${x.extras}</p><div class="spread"><div class="row">${ib("qty:" + j + ":-1", "Minus", "Убрать")}${x.qty}${ib("qty:" + j + ":1", "Plus", "Ещё")}</div>${rub(x.cost * x.qty)}</div></div></div>`).join("")}${btn("pay", "К оформлению · " + rub(total()), "cta")}${btn("close", "Добавить блюда")}</div>`
        : empty("Корзина пуста", "Добавьте что-нибудь из меню."),
    );
  if (a === "pay") {
    const times = [];
    for (let d = 0; d < 3; d++)
      for (let m = 660; m <= 1290; m += 30) {
        const dt =
          (cloud.live?new Date(Date.now()+10800000+d*86400000).toISOString().slice(0,10):day(d)) +
          "T" +
          String(Math.floor(m / 60)).padStart(2, "0") +
          ":" +
          String(m % 60).padStart(2, "0");
        if (Date.parse(dt+(cloud.live?"+03:00":"")) > Date.now() + 1800000 && (cloud.inventory()[dt]||0)<10)
          times.push([dt,dateText(dt.slice(0,10)) + " · " + dt.slice(-5)]);
      }
    show(
      "Самовывоз",
      `<form class="stack" id="pickup"><p>Москва, Покровка, 18 · оплата при получении</p>${field("Время самовывоза", `<select name="time">${times.map(([v,t]) => '<option value="'+(cloud.live?v:t)+'">' + t + (cloud.live?' мск':'') + "</option>").join("")}</select>`)}${field("Приборы", '<select name="sets">' + opts(["Без приборов", "1 комплект", "2 комплекта", "3 комплекта", "4 комплекта"], 1) + "</select>")}<div class="notice">${cloud.live?'Демо-резерв на один час.':'Локальный демо-заказ.'} Кухня не получит заявку.</div><button class="cta">Заказать · ${rub(total())}</button>${btn("cart", "Назад")}</form>`,
    );
  }
  if (a === "again") {
    state.items = structuredClone(state.orders[i].items);
    save(state);
    render();
    act("cart");
  }
  if (a === "cancelOrder" && cloud.live) return show("Отменить заказ?",'<div class="stack">'+btn("removeOrder:"+v,"Да, отменить","cta")+btn("orders","Назад","ghost")+'</div>')
  if(a==="removeOrder" && cloud.live){if(await cloud.commit('cancel',{id:v})){render();act('orders')}return}
  if (a === "orders")
    show(
      "Мои заказы",
      state.orders
        .map(
          (o, j) =>
            `<div class="stack cut"><h3>Заказ № ${o.id}</h3><b>${o.time} · Покровка, 18</b>${o.items.map((x) => `<p>${x.qty} × ${dishes[x.i][0]} · ${rub(x.qty * x.cost)}<br><small>${x.extras}</small></p>`).join("")}<small>Приборы × ${o.sets} · ${cloud.titleOrder(o)}</small>${cloud.live&&cloud.canCancel(o)?btn("cancelOrder:"+o.id,o.status?"Скрыть":"Отменить заказ","ghost"):""}<h3>Итого ${rub(o.total)}</h3><div class="spread">${btn("again:" + j, "Повторить", "ghost", count() ? 'disabled title="Сначала освободите корзину"' : "")}${btn("print", "Печать " + icon("Printer"))}</div></div>`,
        )
        .join("") || empty("Здесь будут ваши заказы"),
    );
}
function cost(i, f) {
  return (
    dishes[i][2] +
    sum(
      extras.filter((_, j) => f["x" + j]),
      (x) => x[1],
    )
  );
}
async function submit(id, f) {
  if (id === "dish") {
    let i = +f.i,
      add = extras
        .filter((_, j) => f["x" + j])
        .map((x) => x[0])
        .join(", "),
      entry = state.items.find((x) => x.i === i && x.extras === add);
    if(entry?.qty>=30 ||count()>=50)return toast("До 30 порций блюда и 50 в заказе");
    if (entry) entry.qty++;
    else state.items.push({ i, extras: add, qty: 1, cost: cost(i, f) });
    save(state);
    render();
    hide();
    toast("Добавлено в корзину · " + rub(total()));
  } else if (count()) {
    if(cloud.live){
      if(!await cloud.commit('place',{time:f.time,sets:+f.sets}))return;
      emitMetric(state.orders[0].total);render();act("orders");return;
    }
    state.orders.unshift({
      ...f,
      id: uid(),
      items: state.items,
      total: total(),
    });
    emitMetric(total());
    state.items = [];
    save(state);
    render();
    act("orders");
  }
}
render();
