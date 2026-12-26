const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
let current = 0,
  phone = false,
  category = "Все",
  order = projects,
  focusElement,
  active = false;
const pages = [
  "#20201e",
  "#fb5429",
  "#eeeae1",
  "#ff966a",
  "#21211f",
  "#f6f4ea",
  "#fb5429",
  "#ffad8b",
  "#21211f",
  "#ff562b",
];
$("#pages").innerHTML = pages
  .map(
    (c, i) =>
      `<g transform="translate(${22 + i * 23} ${93 - i * 7}) skewY(-21)"><rect width="135" height="152" stroke="#181817" stroke-width="2" rx="9" fill="${c}"/><path d="M0 22H135" stroke="#181817" stroke-width="2"/><circle cx="11" cy="12" r="3" fill="${c === "#20201e" ? "white" : "#222"}"/>${i === 9 ? '<path d="M37 118 98 57M43 57H98V112" fill="none" stroke="#141414" stroke-width="10"/>' : ""}</g>`,
  )
  .join("");
const symbol=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2"/></svg>`;
const homepage="https://artemdemyanov.github.io/";
const isHosted=location.hostname==="artemdemyanov.github.io"||document.documentElement.hasAttribute("data-release")
const pathFor=p=>isHosted?p.slug+"/":p.id+"/index.html";
let hideMessage;
async function shareLink(p){
 const url=homepage+(p?p.slug+'/':'')
 const title=p?p.title+' — '+p.sub:'Артём Демьянов · Веб-портфолио'
 try{
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title,url});return}
  await navigator.clipboard.writeText(url);
  const el=$('.copied');el.textContent=p?'Ссылка на '+p.title+' скопирована':'Ссылка на портфолио скопирована';el.hidden=false;
  clearTimeout(hideMessage);hideMessage=setTimeout(()=>el.hidden=true,2300)
 }catch(e){if(e.name==='AbortError')return
  const d=$('#copy-dialog');const input=d.querySelector('input');input.value=url;d.showModal();input.select()}
}
$('.copy-close').onclick=()=>$('#copy-dialog').close()
$('.share-root').innerHTML=symbol
$('.share-root').onclick=()=>shareLink()
$('#share-case').innerHTML=symbol
$('#share-case').onclick=()=>shareLink(order[current])
function draw() {
  const cats = ["Все", ...new Set(projects.map((p) => p.category))];
  order = projects.filter((p) => category === "Все" || p.category === category);
  $("nav").innerHTML = cats
    .map(
      (c) =>
        `<button class="${category === c ? "on" : ""}" aria-pressed="${category === c}">${c}${c === "Все" ? " 10" : ""}</button>`,
    )
    .join("");
  all("nav button").forEach(
    (el, i) =>
      (el.onclick = () => {
        category = cats[i];
        draw();
        all("nav button")[i].scrollIntoView({
          block: "nearest",
          inline: "nearest",
        });
      }),
  );
  $("#grid").className = phone ? "phone" : "";
  $("#grid").innerHTML = order
    .map(
      (p, i) =>
        `<article class="project"><a class="card" href="${pathFor(p)}" style="--back:${p.color}"><div class="preview"><img alt="${p.title}, ${phone ? "телефон" : "компьютер"}" src="gallery/${p.id}-${phone ? 390 : 1440}.jpg" ${i > 1 ? 'loading="lazy"' : ""}></div><div class="line"><div><span class="number">${p.id.slice(0, 2)}</span><b>${p.title}</b><span class="sub">${p.sub}</span></div><span class="arrow">↗</span></div><div class="action"><strong>${p.target}.</strong> ${p.goal}</div></a><div class="project-foot"><div class="features">${p.features}</div><button class="share-one" type="button" aria-label="Поделиться проектом ${p.title}" title="Поделиться проектом">${symbol}<span>Поделиться</span></button></div></article>`,
    )
    .join("");
  all(".share-one").forEach((el,i)=>el.onclick=()=>shareLink(order[i]))
  all(".card").forEach(
    (a, i) =>
      (a.onclick = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        start(i, a);
      }),
  );
  $("#desktop").classList.toggle("on", !phone);
  $("#mobile").classList.toggle("on", phone);
}
function resize(flag) {
  $("#frame").classList.toggle("narrow", flag);
  $("#toggle").textContent = flag ? "Компьютер" : "Телефон";
}
function start(i, opener) {
  focusElement = opener;
  resize(phone && innerWidth > 700);
  $("#viewer").hidden = false;
  active = true;
  for (let el of all("header,main,footer")) el.inert = true;
  show(i);
  $("#exit").focus();
}
function show(i) {
  const profile=$("#profile")
  profile.hidden=location.hostname!=="artemdemyanov.github.io"
  profile.disabled=!profile.hidden
  $("#flow").disabled=!profile.hidden
  profile.title=profile.disabled?"Сайт загружается":"Профиль проекта"
  profile.classList.remove("attention")
  current = (i + order.length) % order.length;
  let p = order[current],
    path = pathFor(p);
  $("#name").textContent = p.id.slice(0, 2) + " / " + p.title;
  $("#prompt").textContent = p.desc;
  $("#open").href = path;
  $("#frame").innerHTML =
    `<iframe title="${p.title}" src="${path}" allow="fullscreen"></iframe>`;
}
function exit() {
  active = false;
  $("#frame").replaceChildren();
  $("#viewer").hidden = true;
  for (let el of all("header,main,footer")) el.inert = false;
  focusElement?.focus({ preventScroll: true });
}
$("#start").onclick = () => start(0, $("#start"));
$("#info").onclick = () => $("#about").showModal();
$("#dismiss").onclick = () => $("#about").close();
$("#exit").onclick = exit;
$("#prev").onclick = () => show(current - 1);
$("#next").onclick = () => show(current + 1);
$("#tip").onclick = () => {
  $("#prompt").hidden = !$("#prompt").hidden;
  $("#tip").classList.toggle("on", !$("#prompt").hidden);
};
$("#toggle").onclick = () => resize(!$("#frame").classList.contains("narrow"));
$("#desktop").onclick = () => {
  phone = false;
  draw();
};
$("#mobile").onclick = () => {
  phone = true;
  draw();
};
$("#flow").onclick = () =>
  $("iframe").contentWindow.postMessage("portfolio:workflow", "*");
document.addEventListener("keydown", (e) => {
  if (!active) return;
  if (e.key === "Escape") exit();
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
});
draw();

$("#profile").onclick=()=>$("#frame iframe")?.contentWindow.postMessage("portfolio:profile",location.origin)
window.addEventListener("message",e=>{
  if(e.origin!==location.origin||e.source!==$("#frame iframe")?.contentWindow||e.data?.kind!=="portfolio:sync")return
  const p=$("#profile")
  p.disabled=false
  $("#flow").disabled=false
  p.title="Профиль · "+e.data.title;p.setAttribute("aria-label",p.title);p.classList.toggle("attention",!!e.data.error)
})
