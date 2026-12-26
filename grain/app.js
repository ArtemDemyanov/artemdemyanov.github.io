const palettes = [
  ["#22184d", "#6144ff", "#ff87b1", "#fff4d7"],
  ["#e74a27", "#ffb223", "#451223", "#fff1d4"],
  ["#0b2427", "#409485", "#c4ff55", "#fffde3"],
  ["#eee3cf", "#f14325", "#1c2672", "#181520"],
  ["#141416", "#474952", "#fbfbf0", "#f4f4f4"],
];
const defaults = {
  title: "PHASE",
  caption: "ФЕСТИВАЛЬ НОВОЙ ФОРМЫ",
  meta: "14—18 / 09     •     МОСКВА",
  shape: 0,
  palette: 0,
  turn: 25,
  amount: 98,
  warp: 52,
  grain: 17,
  format: 0,
  seed: 42,
};
const state = loadData({ draft: defaults, saves: [] }),
  undo = [],
  redo = [],
  shapes = ["Орбита", "Волна", "Спектр", "Вихрь"],
  formats = ["Постер 4:5", "Квадрат 1:1", "История 9:16"];
let d = state.draft,
  raf;
function clone(x = d) {
  return { ...x };
}
function paint(c, params, w) {
  let p = params,
    h = Math.round(w * [1.25, 1, 16 / 9][p.format]),
    [bg, a, b, ink] = palettes[p.palette],
    ctx = c.getContext("2d", { willReadFrequently: true });
  c.width = w;
  c.height = h;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w * 0.5, h * 0.525);
  ctx.scale(w / 1000, w / 1000);
  ctx.rotate((p.turn * Math.PI) / 180);
  const pi = Math.PI,
    dist = p.warp / 100,
    count = p.amount;
  let gradient = ctx.createLinearGradient(-360, -320, 370, 360);
  gradient.addColorStop(0, b);
  gradient.addColorStop(0.52, a);
  gradient.addColorStop(1, b);
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 2.6;
  ctx.fillStyle = gradient;
  for (let j = 0; j < count; j++) {
    let t = j / count;
    ctx.beginPath();
    if (p.shape === 0) {
      ctx.ellipse(
        46 * Math.sin(t * 2 * pi),
        0,
        440 - 115 * Math.sin(t * 4 * pi),
        80 + 205 * dist,
        t * pi,
        0,
        pi * 2,
      );
      ctx.stroke();
    }
    if (p.shape === 1) {
      for (let x = -670; x < 680; x += 5) {
        let y =
          (t - 0.5) * 620 +
          Math.cos(x / 160 + t * 5) * dist * 245 +
          90 * Math.sin(x / 110 - t * 3);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (p.shape === 2) {
      ctx.save();
      ctx.rotate(t * pi * 2);
      ctx.fillRect(
        60 + 110 * dist,
        -4,
        210 + 115 * Math.sin(t * 18.85 + 1) + 80 * Math.cos(t * 31.416),
        Math.max(3, 700 / count),
      );
      ctx.restore();
    }
    if (p.shape === 3) {
      ctx.ellipse(
        200 * Math.sin(t * 2 * pi) * dist,
        185 * Math.cos(t * 2 * pi),
        400 * t + 45,
        170 * t + 35,
        t * 6,
        0,
        pi * 2,
      );
      ctx.stroke();
    }
  }
  ctx.restore();
  if (p.grain) {
    let seed = p.seed,
      data = ctx.getImageData(0, 0, w, h),
      pixels = data.data;
    for (let i = 0; i < pixels.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      let noise = (seed / 4294967296 - 0.5) * p.grain * 2;
      pixels[i] += noise;
      pixels[i + 1] += noise;
      pixels[i + 2] += noise;
    }
    ctx.putImageData(data, 0, 0);
  }
  ctx.fillStyle = ink;
  ctx.textBaseline = "top";
  const text = (s, y, size, bold) => {
    ctx.font =
      (bold ? "750 " : "550 ") +
      size * w +
      "px " +
      (bold ? "unbounded" : "onest");
    ctx.fillText(s, w * 0.053, y * h, w * 0.894);
  };
  text(p.title, 0.038, 0.181, true);
  text(p.caption, 0.902, 0.033, false);
  text(p.meta, 0.944, 0.022, false);
}
function draw() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => paint($("#art"), d, 800));
}
function record() {
  undo.push(clone());
  if (undo.length > 60) undo.shift();
  redo.length = 0;
}
function status() {
  state.draft = d;
  save(state);
  $("#undo").disabled = !undo.length;
  $("#redo").disabled = !redo.length;
}
function render() {
  app.innerHTML = `<header class="spread"><div class="row brand"><span>✳</span>grain</div><div class="row">${ib("undo", "Undo2", "Отменить", "back").replace("<button", '<button id="undo"')}${ib("redo", "Redo2", "Повторить").replace("<button", '<button id="redo"')}${ib("library", "FolderOpen", "Мои работы")}${ib("save", "Save", "Сохранить версию")}${btn("export", icon("Download") + '<span class="desk">Экспорт PNG</span>', "cta", 'aria-label="Экспорт PNG"')}</div></header>
 <section class="workspace"><aside><h3>Форма</h3><div class="forms">${shapes.map((name, i) => btn("shape:" + i, `<canvas id="sample${i}"></canvas>${name}`, i === d.shape ? "chosen" : "")).join("")}</div></aside>
 <div class="deskarea"><canvas id="art" aria-label="Предпросмотр постера"></canvas><div class="spread"><small>${formats[d.format]} · 1600 × ${[2000, 1600, 2844][d.format]}</small>${btn("random", icon("Shuffle", 16) + " Случайно")}</div></div>
 <div class="controls"><div class="spread"><h2>Параметры</h2>${ib("reset", "RotateCcw", "Начать заново")}</div>
 <div class="stack cut">${field("Формат", `<select data-key="format">${opts(formats, d.format)}</select>`)}${[
   ["Заголовок", "title", 14],
   ["Подпись", "caption", 42],
   ["Детали", "meta", 50],
 ]
   .map(([label, k, max]) =>
     field(
       label,
       `<input type="text" data-key="${k}" maxlength="${max}" value="${esc(d[k])}">`,
     ),
   )
   .join("")}</div>
 <div class="stack cut"><b>Палитра</b><div class="spread">${palettes
   .map((p, i) =>
     btn(
       "pal:" + i,
       p
         .slice(0, 3)
         .map((c) => `<i style="background:${c}"></i>`)
         .join(""),
       "swatch " + (i === d.palette ? "chosen" : ""),
       'aria-label="Палитра ' + (i + 1) + '"',
     ),
   )
   .join("")}</div></div>
 <div class="stack scales">${[
   ["Поворот", "turn", 0, 360],
   ["Плотность", "amount", 12, 180],
   ["Искажение", "warp", 0, 100],
   ["Зерно", "grain", 0, 65],
 ]
   .map(
     ([name, k, m, n]) =>
       `<label class="stack"><span class="spread">${name}<output>${d[k]}</output></span><input data-key="${k}" type="range" min="${m}" max="${n}" value="${d[k]}"></label>`,
   )
   .join("")}</div></div></section>`;
  for (let i = 0; i < 4; i++)
    paint(
      $("#sample" + i),
      {
        ...d,
        shape: i,
        format: 1,
        turn: 25,
        title: "",
        caption: "",
        meta: "",
        grain: 0,
        amount: 48,
      },
      210,
    );
  for (let el of $$("[data-key]")) {
    let previous;
    el.oninput = () => {
      if (!previous) {
        record();
        previous = true;
      }
      d[el.dataset.key] = el.type === "text" ? el.value : +el.value;
      if (el.type === "range")
        el.previousElementSibling.querySelector("output").value = el.value;
      draw();
      status();
    };
    el.onchange = () => {
      previous = false;
      if (el.tagName === "SELECT") render();
    };
  }
  draw();
  status();
}
function act(a, v) {
  if (a === "save") {
    state.saves.unshift(clone());
    state.saves = state.saves.slice(0, 24);
    save(state);
    toast("Версия сохранена в «Моих работах»");
    return;
  }
  if (a === "library") {
    show(
      "Мои работы",
      state.saves.length
        ? `<div class="saved">${state.saves.map((x, i) => btn("load:" + i, `<canvas id="save${i}"></canvas>${esc(x.title) || "Без названия"}`)).join("")}</div>`
        : empty(
            "Версий пока нет",
            "Сохрани постер кнопкой с дискетой. Здесь помещаются 24 версии.",
          ),
    );
    state.saves.forEach((s, i) => paint($("#save" + i), s, 180));
    return;
  }
  if (a === "export") {
    let c = document.createElement("canvas");
    paint(c, d, 1600);
    c.toBlob((blob) => {
      if (blob) {
        download("grain-" + uid() + ".png", blob);
        emitMetric(1600);
        toast("PNG готов");
      } else toast("Не удалось создать файл");
    });
    return;
  }
  if (a === "undo" || a === "redo") {
    let from = a === "undo" ? undo : redo,
      to = a === "undo" ? redo : undo;
    if (!from.length) return;
    to.push(clone());
    d = from.pop();
  } else {
    record();
    if (a === "load") {
      d = clone(state.saves[+v]);
      hide();
    }
    if (a === "shape") d.shape = +v;
    if (a === "pal") d.palette = +v;
    if (a === "reset") d = clone(defaults);
    if (a === "random") {
      let rand = (n) => Math.floor(Math.random() * n);
      Object.assign(d, {
        shape: rand(4),
        palette: rand(5),
        turn: rand(360),
        amount: 36 + rand(120),
        warp: rand(100),
        seed: rand(65535),
      });
    }
  }
  render();
}
document.addEventListener("keydown", (e) => {
  if (
    !modal.open &&
    (e.ctrlKey || e.metaKey) &&
    e.code === "KeyZ" &&
    !e.target.matches("input")
  ) {
    e.preventDefault();
    act(e.shiftKey ? "redo" : "undo");
  }
});
render();
Promise.all([
  document.fonts.load("750 40px unbounded", "PHASE ФАЗА"),
  document.fonts.load("550 20px onest", "ФОРМА FORM"),
]).then(draw);
