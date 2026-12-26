const lessons = [
  [
    "Цветовой тон",
    "Тон определяет, какой цвет мы видим. В модели HSL он задаётся углом на круге. Сдвиг на 120° переводит красный в зелёный, ещё на 120° — в синий.",
    "Поймай синий тон",
    "Передвинь регулятор в диапазон от 230° до 250°.",
    "Какой угол соответствует зелёному в HSL?",
    ["60°", "120°", "240°"],
    1,
    0,
    360,
    18,
    230,
    250,
    "°",
    "На круге зелёный расположен на трети оборота.",
  ],
  [
    "Насыщенность",
    "Насыщенность задаёт интенсивность цвета. При 0% любой тон превращается в оттенок серого. При 100% и средней светлоте цвет становится сочным.",
    "Приглуши краски",
    "Уменьши насыщенность до 15% или ниже.",
    "Как получить серый при светлоте 50%?",
    ["Насыщенность 0%", "Тон 0°", "Насыщенность 100%"],
    0,
    0,
    100,
    92,
    0,
    15,
    "%",
    "Нулевой тон даёт красный. За переход к серому отвечает насыщенность.",
  ],
  [
    "Светлота",
    "Светлота в HSL описывает путь от чёрного к белому. В крайних точках тон перестаёт влиять на результат.",
    "Осветли фон",
    "Установи светлоту от 85% до 95%.",
    "Что получится при светлоте 100%?",
    ["Исходный цвет", "Чёрный", "Белый"],
    2,
    0,
    100,
    32,
    85,
    95,
    "%",
    "При 0% получается чёрный. Верхняя граница даёт белый.",
  ],
  [
    "Цветовая пара",
    "Дополнительные цвета лежат на противоположных сторонах круга. Прибавь к тону 180°. Если сумма не меньше 360°, вычти 360°.",
    "Найди пару оранжевому",
    "Базовый тон равен 30°. Выбери противоположный с точностью до 3°.",
    "Какой тон противоположен 300°?",
    ["120°", "90°", "180°"],
    0,
    0,
    360,
    70,
    207,
    213,
    "°",
    "Прибавь пол-оборота и убери полный оборот из суммы.",
  ],
];
let state = loadData({
  index: 0,
  done: [],
  values: lessons.map((l) => l[9]),
  notes: {},
  student: "",
});
const mark = `<svg viewBox="0 0 100 100" width="38" height="38" aria-hidden="true">${range(
  10,
)
  .map(
    (i) =>
      `<ellipse rx="12" ry="28" cx="50" cy="28" transform="rotate(${36 * i} 50 50)" fill="hsl(${i * 36} 88% 60%)"/>`,
  )
  .join("")}<circle cx="50" cy="50" r="13" fill="#fff"/></svg>`;
function render() {
  let i = state.index,
    l = lessons[i];
  app.innerHTML = `<header class="spread"><a class="brand row" href="#">${mark}хрома</a><div class="row">${btn("notes", icon("NotebookPen") + " Заметки")}${ib("cert", "Award", "Сертификат", "award")}</div></header>
 <section class="layout"><aside class="stack"><div class="course"><small>МИНИ-КУРС</small><h2>Азбука цвета</h2><div class="progress"><div style="width:${state.done.length * 25}%"></div></div><div class="spread"><span>${state.done.length} из 4 уроков</span><b>${state.done.length * 25}%</b></div></div>
 <nav>${lessons.map(([name], j) => btn("lesson:" + j, `<i>${state.done.includes(j) ? icon("Check", 18) : "0" + (j + 1)}</i><b>${name}</b>`, j === i ? "current" : "")).join("")}</nav>
 ${btn("cert", icon(state.done.length === 4 ? "Award" : "LockKeyhole") + " Сертификат", "ghost desk")}</aside>
 <article><div class="spread"><span class="step">УРОК 0${i + 1} &nbsp; / &nbsp; 04</span><small class="row">${icon("Clock3", 15)} 3 мин</small></div><h1>${l[0]}</h1><p class="lead">${l[1]}</p>
 <div class="lab"><div class="picture" id="picture"></div><div class="stack settings"><span>ПРАКТИКА</span><h2>${l[2]}</h2><p>${l[3]}</p><label class="stack"><b class="spread">${i === 3 ? "Второй тон" : l[0]} <output></output></b><input type="range" min="${l[7]}" max="${l[8]}" value="${state.values[i]}" id="mix"></label><div class="row result" aria-live="polite"></div></div></div>
 <div class="quiz"><span class="step">САМОПРОВЕРКА</span><h2>${l[4]}</h2><div class="answers">${l[5].map((t, j) => btn("answer:" + j, t, "ghost")).join("")}</div><div id="feedbackQuiz" aria-live="polite"></div></div></article></section>`;
  $("#mix").oninput = (e) => {
    state.values[i] = +e.target.value;
    save(state);
    update();
    $("#feedbackQuiz").textContent = "";
  };
  update();
}
function good() {
  let l = lessons[state.index],
    x = state.values[state.index];
  return x >= l[10] && x <= l[11];
}
function update() {
  let i = state.index,
    x = state.values[i],
    l = lessons[i];
  $("output").textContent = x + l[12];
  const hsl = (h, s, b) => "hsl(" + h + " " + s + "% " + b + "%)",
    color = [hsl(x, 90, 54), hsl(325, x, 52), hsl(251, 92, x), hsl(x, 90, 50)][
      i
    ];
  $("#picture").innerHTML =
    i === 0 || i === 3
      ? `<div class="wheel"><i style="transform:rotate(${x}deg)"></i><div class="spot" style="background:${i === 3 ? "linear-gradient(90deg,#ff8000 50%," + color + " 50%)" : color}"><div class="eyes">••</div><div class="smile"></div></div></div>`
      : `<div class="tiles">${range(9)
          .map(
            (_, j) =>
              `<i style="background:${j === 4 ? color : i === 1 ? hsl(325, (x * j) / 8, 55) : hsl(251, 90, Math.max(1, Math.min(99, x + (j - 4) * 9)))};border-radius:${["50% 50% 0 0", "0 55%", "50%"][j % 3]}"></i>`,
          )
          .join("")}</div>`;
  $("#mix").style.background = [
    `linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)`,
    "linear-gradient(90deg,#888,#ff009d)",
    "linear-gradient(90deg,black,#522afa,white)",
    "linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)",
  ][i];
  $(".result").innerHTML = good()
    ? icon("CircleCheck") + " Получилось! Ответь на вопрос."
    : icon("SlidersHorizontal") + " Попробуй сдвинуть ползунок";
  $(".result").classList.toggle("good", good());
}
async function act(a, v) {
  let i = state.index,
    l = lessons[i];
  if (a === "lesson") {
    state.index = +v;
    save(state);
    render();
    window.scrollTo(0, 0);
  }
  if (a === "answer") {
    if (!good()) {
      $("#feedbackQuiz").textContent =
        "Сначала выполни задание в блоке практики.";
      $("#mix").focus();
      return;
    }
    if (+v !== l[6]) {
      $("#feedbackQuiz").textContent = "Пока не так. " + l[13];
      return;
    }
    if(cloud.live){
      if(!await cloud.commit('answer',{lesson:i,answer:+v,level:state.values[i]}))return;
    }else{
      if (!state.done.includes(i)) state.done.push(i);
      save(state);
    }
    emitMetric(state.done.length);
    render();
    let next = lessons.findIndex((_, j) => !state.done.includes(j));
    show(
      "Верно!",
      `<div class="stack"><p>${l[13]}</p><p>Пройдено ${state.done.length} из 4 уроков.</p>${btn(next < 0 ? "cert" : "next:" + next, next < 0 ? "Получить сертификат" : "Следующий урок →", "cta")}</div>`,
    );
  }
  if (a === "next") {
    hide();
    act("lesson", v);
  }
  if (a === "notes")
    show(
      "Мои заметки",
      `<form id="note" class="stack">${field(l[0], `<textarea name="note" rows="5" maxlength="1600" placeholder="Что запомнилось?">${esc(state.notes[i])}</textarea>`)}<button class="cta">Сохранить</button>${Object.entries(
        state.notes,
      )
        .filter(([k, t]) => +k !== i && t)
        .map(
          ([k, t]) => "<p><b>" + lessons[k][0] + "</b><br>" + esc(t) + "</p>",
        )
        .join("")}</form>`,
    );
  if (a === "cert") {
    if (state.done.length < 4)
      return show(
        "Сертификат",
        `<div class="stack"><p>Пройди четыре практических задания и ответь на вопросы. Осталось уроков — ${4 - state.done.length}.</p>${btn("next:" + lessons.findIndex((_, j) => !state.done.includes(j)), "Продолжить курс", "cta")}</div>`,
      );
    show(
      "Сертификат",
      `<form class="stack" id="cert">${field("Псевдоним на сертификате", `<input name="name" required pattern=".*\\S.*" maxlength="60" value="${esc(state.student)}">`)}<button class="cta">Создать</button></form>`,
    );
  }
}
async function submit(id, f) {
  if (id === "note") {
    state.notes[state.index] = f.note.trim();
    save(state);
    hide();
    toast("Заметка сохранена");
  }
  if (id === "cert") {
    state.student = f.name.trim();
    save(state);
    show(
      "Хрома",
      `<div class="certificate stack">${mark}<span>СЕРТИФИКАТ УЧАСТНИКА</span><h2>${esc(state.student)}</h2><p>Курс «Азбука цвета» завершён.<br>4 практических задания · 4 верных ответа</p><b>${dateText(day(), true)}</b></div>${btn("print", icon("Printer") + " Печать / PDF", "cta wide")}`,
      "large",
    );
  }
}
render();
