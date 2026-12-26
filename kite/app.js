const people = [
    "Анна Ким",
    "Иван Белов",
    "Оля Зорина",
    "Лев Орлов",
    "Лиза Волкова",
  ],
  teams = ["Дизайн", "Разработка", "Маркетинг", "Контент"],
  cols = ["В планах", "В работе", "На проверке", "Готово"],
  tones = ["#8b94a7", "#f29144", "#9566e6", "#2dab88"];
const seed = [
  ["Прототип страницы коллекции", 0, 0, 0, "run18"],
  ["Тексты для рассылки", 0, 3, 2],
  ["Настроить аналитику", 0, 1, 1],
  ["Обновить визуальный язык", 1, 0, 4],
  ["Собрать лендинг студии", 1, 1, 3, "nord21"],
  ["Синхронизация избранного", 1, 1, 1],
  ["План запуска в соцсетях", 2, 2, 2],
  ["Гайд по фотостилю", 2, 0, 0, "nord4"],
  ["Исследование аудитории", 3, 2, 4],
  ["Адаптивная сетка", 3, 0, 3],
  ["Согласовать бриф", 3, 3, 2],
];
let state = loadData({
  tasks: seed.map(([name, status, tag, owner, pic], i) => ({
    id: String(210 + i),
    name,
    status,
    tag,
    owner,
    pic,
    desc: [
      "Подготовить первую версию и собрать комментарии команды.",
      "Сверить результат с брифом и показать на встрече.",
    ][i % 2],
    date: day(2 + (i % 6)),
    priority: i % 3,
  })),
  log: [],
  next: 221,
});
let view = 0,
  member = -1,
  q = "",
  drag = null;
const face = i=>`<span class="avatar monogram member${i}" title="${people[i]}" aria-label="${people[i]}">${people[i].split(' ').map(s=>s[0]).join('')}</span>`;
function render() {
  app.innerHTML = `<header class="spread"><div class="row"><b class="brand">◈ kite</b><div class="row desk"><span class="muted">/</span>Студия North<span class="muted">/</span><b>Запуск сайта</b></div></div><div class="row">${btn("log", icon("History") + " История")}${ib("team", "Users", "Команда")}${face(0)}</div></header>
 <section><div class="top spread wrap"><div class="row"><div class="badge">${icon("Layers", 25)}</div><h1>Запуск сайта</h1></div><div class="row"><button data-a="team" class="faces" aria-label="Команда">${people.map((_, i) => face(i)).join("")}</button>${btn("new:0", icon("Plus") + " Задача", "cta")}</div></div>
 <div class="spread wrap tools"><div class="row">${["Доска", "Список"].map((t, i) => btn("view:" + i, icon(["Columns3", "List"][i], 17) + t, view === i ? "sel" : "")).join("")}</div>
 <div class="row filter"><label class="row">${icon("Search", 17)}<input type="search" placeholder="Поиск задач" aria-label="Поиск задач" value="${esc(q)}"></label><select aria-label="Исполнитель"><option value="-1">Все участники</option>${opts(people, member)}</select></div></div>
 <div id="board"></div></section>`;
  $(".filter input").oninput = (e) => {
    q = e.target.value;
    board();
  };
  $(".filter select").onchange = (e) => {
    member = +e.target.value;
    board();
  };
  board();
}
function board() {
  let tasks = state.tasks.filter(
    (x) =>
      (member === -1 || x.owner === member) &&
      (x.name + " " + x.desc + " " + x.id)
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  $("#board").className = view ? "table" : "board";
  $("#board").innerHTML = cols
    .map((title, i) => {
      const items = tasks.filter((x) => x.status === i);
      return `<article data-col="${i}"><div class="spread coltop"><div class="row"><i style="background:${tones[i]}"></i>${title}<small>${items.length}</small></div>${ib("new:" + i, "Plus", "Добавить в " + title)}</div>${items.map((t) => `<button class="card" data-a="edit:${t.id}" draggable="true" data-id="${t.id}">${!view && t.pic ? img(t.pic, "", "cover") : ""}<div class="spread"><span class="tag t${t.tag}">${teams[t.tag]}</span><small class="muted">K-${t.id}</small></div><b>${esc(t.name)}</b>${!view && !t.pic ? "<p>" + esc(t.desc) + "</p>" : ""}<div class="spread meta"><span class="row"><span class="p${t.priority}">${icon("Flag", 15)}</span><small class="row ${t.date < day() && i !== 3 ? "danger" : ""}">${icon("CalendarDays", 15)} ${dateText(t.date)}</small></span>${face(t.owner)}</div></button>`).join("") || '<small class="muted none">Нет задач</small>'}${btn("new:" + i, icon("Plus", 16) + " Добавить задачу", "more wide")}</article>`;
    })
    .join("");
  for (const el of $$("[draggable]")) {
    el.ondragstart = (e) => {
      drag = el.dataset.id;
      e.dataTransfer.setData("text/plain", drag);
      el.classList.add("drag");
    };
    el.ondragend = () => {
      drag = null;
      el.classList.remove("drag");
      $$("article").forEach((x) => x.classList.remove("over"));
    };
  }
  for (const el of $$("article")) {
    el.ondragover = (e) => {
      if (drag) {
        e.preventDefault();
        el.classList.add("over");
      }
    };
    el.ondragleave = (e) => {
      if (!el.contains(e.relatedTarget)) el.classList.remove("over");
    };
    el.ondrop = (e) => {
      e.preventDefault();
      let x = state.tasks.find((t) => t.id === drag);
      if (x && x.status !== +el.dataset.col) {
        x.status = +el.dataset.col;
        commit(x, cols[x.status]);
      }
      drag = null;
      el.classList.remove("over");
    };
  }
}
function commit(x, what) {
  state.log.unshift({
    text: "K-" + x.id + " · " + x.name + " → " + what,
    time: new Date().toLocaleString("ru-RU"),
  });
  state.log = state.log.slice(0, 100);
  save(state);
  emitMetric(state.tasks.filter((t) => t.status === 3).length);
  hide();
  board();
  toast(what);
}
function act(a, v) {
  if (a === "view") {
    view = +v;
    render();
  }
  if (a === "team")
    show(
      "Участники",
      people
        .map((p, i) =>
          btn(
            "member:" + i,
            face(i) +
              "<b>" +
              p +
              '</b><span class="grow"></span>' +
              state.tasks.filter((t) => t.owner === i && t.status !== 3)
                .length +
              " открыто",
            "wide cut",
          ),
        )
        .join(""),
    );
  if (a === "member") {
    member = +v;
    hide();
    render();
  }
  if (a === "log")
    show(
      "История изменений",
      state.log
        .map(
          (x) =>
            `<div class="cut"><b>${esc(x.text)}</b><p class="muted sm">${esc(x.time)}</p></div>`,
        )
        .join("") ||
        empty(
          "История пуста",
          "Создайте задачу или перенесите её в другую колонку.",
        ),
    );
  if (a === "new" || a === "edit") {
    const edit = a === "edit",
      x = edit
        ? state.tasks.find((t) => t.id === v)
        : {
            name: "",
            desc: "",
            tag: 0,
            status: +v,
            owner: Math.max(member, 0),
            priority: 1,
            date: day(3),
          };
    show(
      edit ? "Задача K-" + v : "Новая задача",
      `<form class="stack" id="task"><input type="hidden" name="id" value="${x.id || ""}">${field("Название", `<input autofocus name="name" required pattern=".*\\S.*" maxlength="90" value="${esc(x.name)}">`)}${field("Описание", `<textarea rows="3" maxlength="1500" name="desc">${esc(x.desc)}</textarea>`)}<div class="two">${[
        ["Статус", "status", cols],
        ["Исполнитель", "owner", people],
        ["Направление", "tag", teams],
        ["Приоритет", "priority", ["Высокий", "Средний", "Низкий"]],
      ]
        .map(([l, k, o]) =>
          field(l, `<select name="${k}">${opts(o, x[k])}</select>`),
        )
        .join(
          "",
        )}</div>${field("Срок", `<input type="date" name="date" required value="${x.date}">`)}<button class="cta">${edit ? "Сохранить" : "Создать задачу"}</button>${edit ? btn("del:" + v, "Удалить задачу", "danger") : ""}</form>`,
    );
  }
  if (a === "del")
    show(
      "Удалить задачу?",
      btn("remove:" + v, "Подтвердить удаление", "cta wide"),
    );
  if (a === "remove") {
    let x = state.tasks.find((t) => t.id === v);
    state.tasks = state.tasks.filter((t) => t !== x);
    commit(x, "Удалена");
  }
}
function submit(id, f) {
  const x = state.tasks.find((t) => t.id === f.id) || {
    id: String(state.next++),
  };
  if (!f.id) state.tasks.unshift(x);
  Object.assign(x, {
    name: f.name.trim(),
    desc: f.desc,
    status: +f.status,
    owner: +f.owner,
    tag: +f.tag,
    priority: +f.priority,
    date: f.date,
  });
  q = "";
  member = -1;
  commit(x, f.id ? "Обновлена · " + cols[x.status] : "Создана");
  render();
}
render();
