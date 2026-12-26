const PROJECT = "03-pulse",
  EVENT = "transaction",
  ICONS = {
    X: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
    Type: '<path d="M12 4v16" /><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /><path d="M9 20h6" />',
    ShoppingBasket:
      '<path d="m15 11-1 9" /><path d="m19 11-4-7" /><path d="M2 11h20" /><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" /><path d="M4.5 15.5h15" /><path d="m5 11 4-7" /><path d="m9 11 1 9" />',
    House:
      '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',
    CarFront:
      '<path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8" /><path d="M7 14h.01" /><path d="M17 14h.01" /><rect width="18" height="8" x="3" y="10" rx="2" /><path d="M5 18v2" /><path d="M19 18v2" />',
    Ticket:
      '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /><path d="M13 5v2" /><path d="M13 17v2" /><path d="M13 11v2" />',
    ShoppingBag:
      '<path d="M16 10a4 4 0 0 1-8 0" /><path d="M3.103 6.034h17.794" /><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" />',
    Wallet:
      '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />',
    Activity:
      '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />',
    LayoutGrid:
      '<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />',
    ArrowLeftRight:
      '<path d="M8 3 4 7l4 4" /><path d="M4 7h16" /><path d="m16 21 4-4-4-4" /><path d="M20 17H4" />',
    ChartPie:
      '<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" /><path d="M21.21 15.89A10 10 0 1 1 8 2.83" />',
    Plus: '<path d="M5 12h14" /><path d="M12 5v14" />',
    ArrowDownLeft: '<path d="M17 7 7 17" /><path d="M17 17H7V7" />',
    ArrowUpRight: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
    SlidersHorizontal:
      '<path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" />',
    Download:
      '<path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" />',
    ArrowRight: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
    Infinity:
      '<path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8" />',
  };
("use strict");
const $ = (s, root = document) => root.querySelector(s),
  $$ = (s, root = document) => [...root.querySelectorAll(s)],
  app = $("#app"),
  modal = $("#modal");
const esc = (x) =>
  String(x ?? "").replace(
    /[<>"'&]/g,
    (c) =>
      ({ "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "&": "&amp;" })[
        c
      ],
  );
const num = (n) => Number(n).toLocaleString("ru-RU"),
  rub = (n) => num(n) + " ₽",
  range = (n) => Array.from({ length: n }, (_, i) => i),
  sum = (a, fn = (x) => x) => a.reduce((s, v) => s + fn(v), 0);
const icon = (name, size = 19) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
const img = (file, label = "", cl = "") =>
  `<img class="${cl}" src="assets/${file}.webp" alt="${esc(label)}" decoding="async">`;
const btn = (a, t, c = "", extra = "") =>
  `<button type="button" class="${c}" data-a="${esc(a)}" ${extra}>${t}</button>`;
const ib = (a, i, label, c = "") =>
  btn(
    a,
    icon(i),
    c + " ico",
    `aria-label="${esc(label)}" title="${esc(label)}"`,
  );
const field = (label, content) =>
  `<label class="field"><span>${label}</span>${content}</label>`;
const opts = (a, v) =>
  a
    .map(
      (s, i) =>
        `<option value="${i}" ${+v === i ? "selected" : ""}>${esc(s)}</option>`,
    )
    .join("");
const day = (n = 0, d = new Date()) => {
  const x = new Date(
    typeof d === "string" && d.length === 10 ? d + "T12:00:00" : d,
  );
  x.setDate(x.getDate() + n);
  return [
    x.getFullYear(),
    String(x.getMonth() + 1).padStart(2, "0"),
    String(x.getDate()).padStart(2, "0"),
  ].join("-");
};
const dateText = (d, full = false) =>
  new Date(d + "T12:00:00").toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    ...(full ? { year: "numeric" } : {}),
  });
const uid = () => Date.now().toString(36).slice(-7).toUpperCase();
const empty = (title, desc = "") =>
  `<div class="empty"><b>${title}</b><p>${desc}</p></div>`;
let timer;
function toast(t) {
  const el = $("#feedback");
  el.textContent = t;
  el.classList.add("on");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("on"), 3000);
}
function show(title, html, cl = "") {
  modal.className = cl;
  modal.innerHTML = `<div class="dialogbar"><h2>${title}</h2>${ib("close", "X", "Закрыть")}</div><div class="dialogbody">${html}</div>`;
  modal.setAttribute("aria-label", modal.querySelector("h2").textContent);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function hide() {
  modal.close();
}
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      hide();
  }
});
function loadData(defaults) {
  if (cloud.live) return cloud.start(defaults);
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(PROJECT)) };
  } catch {
    return defaults;
  }
}
function save(state) {
  if (cloud.live) { cloud.local(state);return true; }
  try {
    localStorage.setItem(PROJECT, JSON.stringify(state));
    return true;
  } catch {
    toast(
      "Браузер не разрешил сохранить данные. Изменения действуют до закрытия страницы.",
    );
    return false;
  }
}
// Для экспорта события достаточно числовой метрики. Выгрузка в n8n запускается вручную.
function emitMetric(value) {
  const data = {
    project: PROJECT,
    event: EVENT,
    value: Math.round(value),
    at: new Date().toISOString(),
  };
  try {
    localStorage.setItem(PROJECT + ".event", JSON.stringify(data));
  } catch {}
  if (
    document.querySelector("meta[name=portfolio-log]") &&
    location.hostname === "127.0.0.1"
  ) {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((r) => {
        if (!r.ok) throw Error();
      })
      .catch(() => toast("Событие осталось только в этом браузере"));
  }
  return data;
}
function download(name, data, type = "text/plain;charset=utf-8") {
  const link = document.createElement("a"),
    url = URL.createObjectURL(
      data instanceof Blob ? data : new Blob([data], { type }),
    );
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
document.addEventListener("click", (e) => {
  let target = e.target.closest("[data-a]");
  if (!target || target.disabled) return;
  let [a, ...args] = target.dataset.a.split(":");
  if (a === "close") return hide();
  if (a === "print") return window.print();
  if (a === "event") {
    let json;
    try {
      json = localStorage.getItem(PROJECT + ".event");
    } catch {}
    return json
      ? download(PROJECT + ".json", json, "application/json")
      : toast("Сначала выполни действие в проекте");
  }
  if (a === "jump") return $("#" + args[0])?.scrollIntoView();
  act(a, ...args);
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  if (!form.reportValidity()) return;
  submit(form.getAttribute("id"), Object.fromEntries(new FormData(form)), form);
});

function openWorkflow() {
  let last = null;
  try {
    last = JSON.parse(localStorage.getItem(PROJECT + ".event"));
  } catch {}
  const event = last && processEvent(last).ok ? last : flowConfig.sample;
  const result = processEvent(event);
  const view = document.createElement("dialog");
  view.className = "workflow";
  view.setAttribute("aria-label", "Сценарий автоматизации");
  view.innerHTML = `<div class="dialogbar"><h2>${esc(flowConfig.name)}</h2><button class="ico" aria-label="Закрыть сценарий">${icon("X")}</button></div><div class="dialogbody stack"><b>${event === flowConfig.sample ? "Пример входных данных" : "Последнее событие в этом браузере"}</b><p>${esc(flowConfig.desc)}</p><div class="notice stack"><span>${esc(result.unit)} · ${num(event.value)}</span><b>${esc(result.status)}</b><span>${esc(result.metric)} · ${num(result.result)}</span></div><small>${esc(flowConfig.notes)}</small><button class="cta" id="downloadEvent">Скачать событие JSON</button><a class="ghost" style="text-align:center" href="workflows/${EVENT}.n8n.json" download>Скачать workflow n8n</a><small>Расчёт выполнен в браузере. Сценарий n8n можно импортировать отдельно.</small></div>`;
  document.body.append(view);
  view.querySelector("button").onclick = () => view.close();
  view.querySelector("#downloadEvent").onclick = () =>
    download(
      PROJECT + "-event.json",
      JSON.stringify(event, null, 2),
      "application/json",
    );
  view.onclose = () => view.remove();
  view.showModal();
}
window.addEventListener("message", (e) => {
  if (
    e.source === window.parent &&
    e.data === "portfolio:workflow" &&
    !$("dialog.workflow")
  )
    openWorkflow();
});
window.addEventListener("keydown", (e) => {
  if (e.code === "KeyW" && e.altKey && e.shiftKey && !$("dialog.workflow")) {
    e.preventDefault();
    openWorkflow();
  }
});
