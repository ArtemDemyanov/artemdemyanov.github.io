const finishes = [
    ["Дуб", 0xc39766, 1],
    ["Орех", 0x835336, 1.32],
    ["Мел", 0xf3ebdb, 1.12],
    ["Графит", 0x3e454c, 1.18],
  ],
  colors = ["#e3d6c5", "#314866", "#a0482a", "#77846a"];
const preset = {
  cols: 4,
  rows: 4,
  depth: 36,
  finish: 0,
  accent: 1,
  doors: [0, 1, 3, 7, 9],
  deco: true,
};
let state = loadData({ project: structuredClone(preset), library: [] }),
  p = state.project;
let scene,
  cam,
  renderer,
  model,
  rot = -0.37,
  elev = 0.19,
  zoom = 1,
  observer;
const width = () => p.cols * 44 + 2,
  height = () => p.rows * 38 + 14;
function lines() {
  let f = finishes[p.finish][2];
  return [
    [
      "Горизонтали " + width() + " × " + p.depth + " см",
      p.rows + 1,
      Math.round(width() * p.depth * 0.24 * f),
    ],
    [
      "Перегородки 36 × " + p.depth + " см",
      (p.cols + 1) * p.rows,
      Math.round(p.depth * 12 * f),
    ],
    ["Фасады 41 × 35 см", p.doors.length, 1640],
    ["Ножки и крепёж", 1, 2200],
    ["Сборка", 1, Math.round(p.rows * p.cols * 210)],
  ];
}
const total = () => sum(lines(), (x) => x[1] * x[2]);
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
function render() {
  observer?.disconnect();
  app.innerHTML = `<header class="spread"><a class="brand row" href="#"><span></span>MODUL</a><span class="desk muted">Серия Grid &nbsp; / &nbsp; Стеллаж 01</span><div class="row">${btn("library", icon("FolderOpen") + " Проекты")}${ib("save", "Save", "Сохранить проект", "ghost")}</div></header>
 <section class="layout"><div class="stage"><div class="spread overline"><div><small>GRID &nbsp; / &nbsp; ${p.cols} × ${p.rows}</small><h2 id="dim"></h2></div>${ib("camera", "Scan", "Исходный ракурс", "ghost")}</div><div id="canvas"></div><div class="spread bottom"><span class="row" id="hint">${icon("Rotate3d")} Потяни, чтобы повернуть</span><div class="row">${ib("zoom:-1", "Minus", "Уменьшить", "ghost")}${ib("zoom:1", "Plus", "Увеличить", "ghost")}</div></div></div>
 <aside><div class="spread"><h1>Конфигуратор</h1>${ib("reset", "RotateCcw", "Вернуть исходную модель")}</div>
 <div class="cut stack"><h3>Размеры</h3>${[
   ["Ширина", "cols", 2, 6],
   ["Высота", "rows", 2, 6],
 ]
   .map(
     ([label, key, min, max]) =>
       `<div class="spread"><span>${label}</span><div class="row step">${btn("step:" + key + ":-1", icon("Minus", 16), "ico", `aria-label="${label} меньше" ${p[key] <= min ? "disabled" : ""}`)}<b>${key === "cols" ? width() : height()} см</b>${btn("step:" + key + ":1", icon("Plus", 16), "ico", `aria-label="${label} больше" ${p[key] >= max ? "disabled" : ""}`)}</div></div>`,
   )
   .join(
     "",
   )}<div class="spread"><span>Глубина</span><div class="row depth">${[30, 36, 42].map((x) => btn("depth:" + x, x + " см", p.depth === x ? "active" : "")).join("")}</div></div></div>
 <div class="cut stack"><div class="spread"><h3>Отделка</h3><span>${finishes[p.finish][0]}</span></div><div class="row">${finishes.map(([name, color], i) => btn("finish:" + i, "", "chip " + (i === p.finish ? "picked" : ""), `style="background:${hex(color)}" aria-label="${name}" title="${name}"`)).join("")}</div></div>
 <div class="cut stack"><div class="spread"><h3>Фасады · ${p.doors.length}</h3><div class="row">${colors.map((color, i) => btn("accent:" + i, "", "chip small " + (i === p.accent ? "picked" : ""), `style="background:${color}" aria-label="Цвет фасада ${i + 1}"`)).join("")}</div></div>
 <div class="spread"><p class="muted sm">Нажми на ячейку, чтобы добавить или убрать дверцу</p><div class="grid" style="grid-template-columns:repeat(${p.cols},1fr)">${range(
   p.rows,
 )
   .reverse()
   .map((y) =>
     range(p.cols)
       .map((x) => {
         let k = y * p.cols + x;
         return btn(
           "door:" + k,
           "",
           p.doors.includes(k) ? "filled" : "",
           `aria-label="Ячейка ${k + 1}" aria-pressed="${p.doors.includes(k)}" style="--fill:${colors[p.accent]}"`,
         );
       })
       .join(""),
   )
   .join("")}</div></div>
 <label class="check"><input id="decor" type="checkbox" ${p.deco ? "checked" : ""}>Показать декор</label></div>
 <div class="spread total"><div><small class="muted">Сборка включена</small><h2>${rub(total())}</h2></div>${btn("quote", "Смета " + icon("ArrowUpRight"), "cta")}</div></aside></section>`;
  $("#dim").textContent = width() + " × " + height() + " × " + p.depth + " см";
  $("#decor").onchange = (e) => {
    p.deco = e.target.checked;
    save(state);
    build();
  };
  build();
  observer = new ResizeObserver(resize);
  observer.observe($("#canvas"));
}
function init() {
  try {
    const T = THREE;
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2500);
    scene.add(new T.HemisphereLight(0xfffcf4, 0xf6e5d4, 1.85));
    const sun = new T.DirectionalLight(0xfffbf4, 2.1);
    sun.position.set(-250, 460, 320);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -320,
      right: 320,
      top: 320,
      bottom: -320,
      far: 1200,
    });
    sun.shadow.normalBias = 0.38;
    sun.shadow.bias = -0.00015;
    sun.shadow.radius = 4;
    scene.add(sun);
    const fill = new T.DirectionalLight(0xdce9ff, 0.6);
    fill.position.set(260, 100, 75);
    scene.add(fill);
    const floor = new T.Mesh(
      new T.PlaneGeometry(1800, 1800),
      new T.ShadowMaterial({ opacity: 0.16 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    let drag;
    const canvas = renderer.domElement;
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, rot, elev];
    };
    canvas.onpointermove = (e) => {
      if (drag) {
        rot = drag[2] - (e.clientX - drag[0]) * 0.009;
        elev = Math.max(
          0.02,
          Math.min(0.85, drag[3] + (e.clientY - drag[1]) * 0.006),
        );
        resize();
      }
    };
    canvas.onlostpointercapture = () => (drag = null);
    canvas.tabIndex = 0;
    canvas.setAttribute(
      "aria-label",
      "3D-модель. Стрелки вправо и влево поворачивают стеллаж.",
    );
    canvas.onkeydown = (e) => {
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        rot += e.key === "ArrowRight" ? 0.2 : -0.2;
        resize();
      }
    };
  } catch {
    renderer = null;
  }
}
function build() {
  if (!renderer) {
    $("#hint").textContent = "Чертёж · вид спереди";
    $("#canvas").innerHTML =
      `<div class="fallback" style="background:${hex(finishes[p.finish][1])};grid-template-columns:repeat(${p.cols},1fr);aspect-ratio:${width()}/${height()};width:${Math.min(85, (65 * width()) / height())}%">${range(
        p.rows,
      )
        .reverse()
        .map((y) =>
          range(p.cols)
            .map((x) =>
              btn(
                "door:" + (y * p.cols + x),
                "",
                "",
                `aria-label="Секция ${x + 1} ряд ${y + 1}" style="background:${p.doors.includes(y * p.cols + x) ? colors[p.accent] : "#faf8f3"}"`,
              ),
            )
            .join(""),
        )
        .join("")}</div>`;
    $$(".stage button.ghost").forEach((b) => (b.hidden = true));
    return;
  }
  const T = THREE;
  $("#canvas").replaceChildren(renderer.domElement);
  if (model) {
    scene.remove(model);
    model.traverse((x) => {
      x.geometry?.dispose();
      x.material?.map?.dispose();
      x.material?.dispose();
    });
  }
  model = new T.Group();
  scene.add(model);
  const wood = new T.MeshStandardMaterial({
    color: finishes[p.finish][1],
    roughness: 0.69,
  });
  if (p.finish < 2) {
    let surface = document.createElement("canvas");
    surface.width = 512;
    surface.height = 128;
    let g = surface.getContext("2d");
    g.fillStyle = "#fffbf6";
    g.fillRect(0, 0, 512, 128);
    for (let y = 0; y < 180; y++) {
      g.beginPath();
      g.strokeStyle =
        "rgba(78,41,17," + (0.03 + (0.1 * (1 + Math.sin(y * 17))) / 2) + ")";
      g.lineWidth = 0.2 + (y % 5) * 0.16;
      for (let x = 0; x <= 512; x += 8)
        g.lineTo(
          x,
          y * 0.74 +
            2 * Math.sin(x / 64 + y / 12) +
            0.7 * Math.cos(x / 22 + y / 6),
        );
      g.stroke();
    }
    wood.map = new T.CanvasTexture(surface);
    wood.map.colorSpace = T.SRGBColorSpace;
  }
  const material = (color) =>
    new T.MeshStandardMaterial({ color, roughness: 0.78 });
  const piece = (geo, mat, x, y, z) => {
    let mesh = new T.Mesh(geo, typeof mat === "object" ? mat : material(mat));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    model.add(mesh);
    return mesh;
  };
  const box = (w, h, d, x, y, z, mat) =>
    piece(new T.BoxGeometry(w, h, d), mat, x, y, z);
  let W = width(),
    D = p.depth,
    H = height();
  for (let x of [-1, 1])
    for (let z of [-1, 1])
      piece(
        new T.CylinderGeometry(2.1, 1.65, 12, 16),
        wood,
        x * (W / 2 - 6),
        6,
        z * (D / 2 - 5),
      );
  for (let i = 0; i <= p.rows; i++) box(W, 2, D, 0, 13 + 38 * i, 0, wood);
  for (let x = 0; x <= p.cols; x++)
    for (let y = 0; y < p.rows; y++)
      box(2, 36, D, -W / 2 + 1 + x * 44, 32 + y * 38, 0, wood);
  for (let j = 0; j < p.cols * p.rows; j++) {
    let x = -W / 2 + 23 + 44 * (j % p.cols),
      y = 14 + 38 * Math.floor(j / p.cols);
    if (p.doors.includes(j)) {
      box(41.45, 35.5, 1.8, x, y + 18, D / 2 - 0.9, colors[p.accent]);
      piece(
        new T.CylinderGeometry(1.05, 1.05, 1.4, 18),
        0xccad73,
        x + 16,
        y + 29,
        D / 2 + 0.6,
      ).rotation.x = Math.PI / 2;
    } else if (p.deco) {
      if (j % 4 === 0 || j % 5 === 1)
        for (let k = 0; k < 5; k++) {
          let h = 17 + ((j * 7 + k * 3) % 11);
          box(
            3.2,
            h,
            15,
            x - 15 + k * 3.4,
            y + h / 2,
            4,
            [0xd8c6a9, 0x76504a, 0xe8e5d7, 0x536052, 0xe3954a][k],
          );
        }
      else if (j % 3 === 0) {
        let curve = [
          [0, 0],
          [6, 0],
          [8, 4],
          [9, 9],
          [7, 15],
          [3, 18],
          [3, 23],
          [2, 23],
          [2, 18],
          [0, 17],
        ].map((a) => new T.Vector2(...a));
        piece(
          new T.LatheGeometry(curve, 48),
          j % 2 ? 0xa95232 : 0xf8ecda,
          x - 3,
          y,
          2,
        );
      } else if (j % 4 === 2)
        for (let k = 0; k < 3; k++)
          box(
            24 - k * 1.5,
            2.8,
            16,
            x + 5,
            y + 1.4 + k * 2.9,
            3,
            [0x485f66, 0xe8d7b6, 0x9b6242][k],
          );
    }
  }
  resize();
}
function resize() {
  if (!renderer) return;
  let { clientWidth: w, clientHeight: h } = $("#canvas");
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  let aspect = w / h,
    scale =
      Math.max(height() * 1.34, ((width() + p.depth * 0.55) * 1.24) / aspect) /
      2 /
      zoom;
  Object.assign(cam, {
    left: -scale * aspect,
    right: scale * aspect,
    top: scale,
    bottom: -scale,
  });
  cam.position.set(
    650 * Math.sin(rot),
    height() / 2 + 650 * Math.tan(elev),
    650 * Math.cos(rot),
  );
  cam.lookAt(0, height() / 2, 0);
  cam.updateProjectionMatrix();
  renderer.render(scene, cam);
}
function act(a, v, w) {
  if (a === "zoom") {
    zoom = Math.max(0.65, Math.min(1.6, zoom + Number(v) * 0.15));
    return resize();
  }
  if (a === "camera") {
    rot = -0.37;
    elev = 0.19;
    zoom = 1;
    return resize();
  }
  if (a === "save") {
    state.library.unshift({ id: uid(), p: structuredClone(p), total: total() });
    state.library = state.library.slice(0, 30);
    save(state);
    return toast("Модель добавлена в проекты");
  }
  if (a === "library")
    return show(
      "Проекты",
      state.library
        .map((o, i) =>
          btn(
            "load:" + i,
            `<div>Grid ${o.p.cols} × ${o.p.rows} · ${finishes[o.p.finish][0]}<p class="sm muted">№ ${o.id} · ${rub(o.total)}</p></div>` +
              icon("ArrowUpRight"),
            "wide cut spread",
          ),
        )
        .join("") ||
        empty(
          "Нет сохранённых моделей",
          "Нажми значок дискеты рядом с проектами.",
        ),
    );
  if (a === "quote") {
    emitMetric(total());
    return show(
      "Спецификация Grid",
      `<div class="stack"><b>${$("#dim").textContent} · ${finishes[p.finish][0]} · фасады ${colors[p.accent]}</b>${frontView()}${lines()
        .map(
          ([title, count, cost]) =>
            `<div class="spread cut"><span>${title}<br><small>${count} × ${rub(cost)}</small></span><b>${rub(count * cost)}</b></div>`,
        )
        .join(
          "",
        )}<h3>Итого ${rub(total())}</h3><small>Демонстрационная смета без доставки и декора. Не является рабочим чертежом.</small>${btn("print", "Печать / PDF", "cta")}${btn("json", "Скачать модель JSON", "ghost")}</div>`,
    );
  }
  if (a === "json")
    return download(
      "modul.json",
      JSON.stringify(
        { configuration: p, components: lines(), total: total() },
        null,
        2,
      ),
      "application/json",
    );
  if (a === "load") {
    p = structuredClone(state.library[+v].p);
    hide();
  }
  if (a === "reset") p = structuredClone(preset);
  if (a === "step") {
    let old = p.cols;
    p[v] += +w;
    p.doors = p.doors
      .filter((i) => i % old < p.cols && Math.floor(i / old) < p.rows)
      .map((i) => Math.floor(i / old) * p.cols + (i % old));
  }
  if (a === "door")
    p.doors = p.doors.includes(+v)
      ? p.doors.filter((i) => i !== +v)
      : [...p.doors, +v];
  if (["finish", "depth", "accent"].includes(a)) p[a] = +v;
  state.project = p;
  save(state);
  render();
}
init();
render();

function frontView() {
  let w = width(),
    h = height();
  return `<figure class="print-figure"><svg viewBox="-4 -4 ${w + 8} ${h + 8}" role="img" aria-label="Вид спереди, фасадов ${p.doors.length}"><g fill="${hex(finishes[p.finish][1])}" stroke="#423729" stroke-width=".34"><rect width="${w}" height="${h - 12}"/><rect x="4" y="${h - 12}" width="4" height="12"/><rect x="${w - 8}" y="${h - 12}" width="4" height="12"/></g>${range(
    p.rows * p.cols,
  )
    .map((i) => {
      let x = 2 + (i % p.cols) * 44,
        y = 2 + (p.rows - 1 - Math.floor(i / p.cols)) * 38,
        door = p.doors.includes(i);
      return `<rect x="${x}" y="${y}" width="42" height="36" fill="${door ? colors[p.accent] : "#faf9f7"}" stroke="#453c35" stroke-width=".3"/>${door ? `<circle cx="${x + 37}" cy="${y + 7}" r="1.25" fill="#cfaa64"/>` : ""}`;
    })
    .join(
      "",
    )}</svg><figcaption>Вид спереди · ${p.cols} × ${p.rows} · фасадов ${p.doors.length}</figcaption></figure>`;
}
