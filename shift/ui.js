const PROJECT = "02-street",
  EVENT = "purchase",
  ICONS = {
    X: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
    Type: '<path d="M12 4v16" /><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /><path d="M9 20h6" />',
    Orbit:
      '<path d="M20.341 6.484A10 10 0 0 1 10.266 21.85" /><path d="M3.659 17.516A10 10 0 0 1 13.74 2.152" /><circle cx="12" cy="12" r="3" /><circle cx="19" cy="5" r="2" /><circle cx="5" cy="19" r="2" />',
    Package:
      '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /><path d="M12 22V12" /><polyline points="3.29 7 12 12 20.71 7" /><path d="m7.5 4.27 9 5.15" />',
    Heart:
      '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />',
    ShoppingBag:
      '<path d="M16 10a4 4 0 0 1-8 0" /><path d="M3.103 6.034h17.794" /><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" />',
    ArrowUpRight: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
    Search: '<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />',
    Plus: '<path d="M5 12h14" /><path d="M12 5v14" />',
    Trash2:
      '<path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',
    Minus: '<path d="M5 12h14" />',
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
