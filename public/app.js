/* Spare Shop v2 — staff app (no build step, plain JS) */
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const rs = (p) => ((+p || 0) < 0 ? "−₹" : "₹") + (Math.abs(+p || 0) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const rupee = (p) => ((+p || 0) / 100).toString();
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  upload: '<path d="M12 15V4m0 0-4 4m4-4 4 4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .6 3.5 2.6 3.5 6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2Z"/>',
  print: '<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  box: '<path d="M3 7l9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
  store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5 11v9h14v-9"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
};
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n] || ""}</svg>`;

const S = { me: null, settings: {}, cats: [], cart: JSON.parse(localStorage.ss_cart || "[]"), route: "", enq: 0 };
const saveCart = () => (localStorage.ss_cart = JSON.stringify(S.cart));
const isAdmin = () => S.me && S.me.role === "admin";

async function api(path, body) {
  const r = await fetch("/api/" + path, body === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (r.status === 401) { S.me = null; boot(); throw Error("Please log in again"); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw Error(d.error || "Something went wrong");
  return d;
}
function toast(msg, err) {
  $$(".toast").forEach((t) => t.remove());
  const t = document.createElement("div");
  t.className = "toast" + (err ? " err" : "");
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}
const fail = (e) => toast(e.message || String(e), 1);

function sheet(html, onMount) {
  const s = document.createElement("div");
  s.className = "scrim";
  s.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
  s.addEventListener("click", (e) => { if (e.target === s || e.target.closest("[data-close]")) close(); });
  const close = () => { s.remove(); document.removeEventListener("keydown", k); };
  const k = (e) => e.key === "Escape" && close();
  document.addEventListener("keydown", k);
  document.body.append(s);
  onMount && onMount(s.firstElementChild, close);
  return close;
}

/* Resize photos in the browser so they upload fast and stay small */
function resizePhoto(file, max = 1000, q = 0.74) {
  return new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      let d = c.toDataURL("image/jpeg", q);
      if (d.length > 280000) d = c.toDataURL("image/jpeg", 0.55);
      ok(d);
    };
    img.onerror = () => no(Error("Could not read photo " + file.name));
    img.src = URL.createObjectURL(file);
  });
}

/* ---------- boot / auth ---------- */
async function boot() {
  const app = $("#app");
  let d;
  try { d = await (await fetch("/api/me")).json(); } catch { app.innerHTML = `<div class="empty"><div class="em">📡</div>No internet. Please try again.</div>`; return; }
  S.me = d.user; S.settings = d.settings || {};
  if (!S.me) return authScreen(d.setup);
  S.cats = await api("cats").catch(() => []);
  shell();
  window.onhashchange = route;
  route();
}
function authScreen(setup) {
  $("#app").innerHTML = `<div class="auth">
    <div class="art"><div class="brand" style="padding:0;position:relative;z-index:1"><div class="logo">${ic("box")}</div><div><b style="color:#fff">Spare Shop</b><small>Mobile parts manager</small></div></div>
      <h1>Every part,<br><em>found</em> in seconds.</h1>
      <p style="color:#9fc7c1;position:relative;z-index:1;margin:0;font-weight:600">Search by model · Rack & box · Sales · Accounts</p></div>
    <form id="af"><h2 class="serif" style="font-size:34px;margin:0 0 6px">${setup ? "Create admin account" : "Welcome back"}</h2>
      <p class="mute" style="margin:0 0 24px">${setup ? "First time setup — this will be the owner login." : "Log in to your shop."}</p>
      ${setup ? `<div class="field"><label class="f">Your name</label><input class="in" name="name" placeholder="Irfan"></div>` : ""}
      <div class="field"><label class="f">Username</label><input class="in" name="username" autocomplete="username" autocapitalize="none" required></div>
      <div class="field"><label class="f">Password</label><input class="in" name="password" type="password" autocomplete="${setup ? "new-password" : "current-password"}" required></div>
      <button class="btn teal lg block">${setup ? "Create & start" : "Log in"}</button>
      <p class="mute" style="text-align:center;margin-top:20px;font-size:14px">Customer page: <a href="/shop">${location.host}/shop</a></p></form></div>`;
  $("#af").onsubmit = async (e) => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.target));
    try { await api(setup ? "setup" : "login", b); boot(); } catch (x) { fail(x); }
  };
}

const NAV = [
  ["home", "Home", "home"], ["find", "Find", "search"], ["sell", "Sell", "cart"], ["add", "Add product", "plus"],
  ["racks", "Racks", "layers"], ["bulk", "Bulk add", "upload"], "-", ["purchase", "Purchase", "truck"],
  ["people", "Customers", "users"], ["enquiries", "Enquiries", "bell"], ["accounts", "Accounts", "chart", 1], ["settings", "Settings", "gear"],
];
function shell() {
  const nm = S.settings.shop_name || "Spare Shop";
  $("#app").innerHTML = `
  <aside class="side"><div class="brand"><div class="logo">${ic("box")}</div><div><b>${esc(nm)}</b><small>Spare Shop</small></div></div>
    <nav class="nav">${NAV.map((n) => n === "-" ? '<div class="sep"></div>' : n[3] && !isAdmin() ? "" :
      `<a href="#${n[0]}" data-r="${n[0]}">${ic(n[2])}${n[1]}${n[0] === "enquiries" ? '<span class="dot hide" id="enqdot"></span>' : ""}</a>`).join("")}</nav>
    <div class="me"><div class="avatar">${esc((S.me.full_name || S.me.username)[0].toUpperCase())}</div><div style="flex:1;min-width:0"><b style="color:#fff;display:block;font-size:14px">${esc(S.me.full_name || S.me.username)}</b><small style="color:#8aa3a0">${S.me.role}</small></div>
      <button class="iconbtn" style="background:transparent;border-color:rgba(255,255,255,.1);color:#cbd5e1;width:38px;height:38px" id="lo" title="Log out">${ic("logout")}</button></div></aside>
  <header class="topbar"><div class="brand" style="flex:1"><div class="logo" style="width:38px;height:38px">${ic("box")}</div><div><b>${esc(nm)}</b><small>Spare Shop</small></div></div>
    <a class="iconbtn" href="#enquiries" style="position:relative">${ic("bell")}<span class="dot hide" id="enqdot2" style="position:absolute;top:6px;right:6px;width:10px;height:10px;border-radius:50%;background:var(--rose)"></span></a>
    <a class="iconbtn" href="#more">${ic("gear")}</a></header>
  <main id="main"></main>
  <nav class="bnav">${[["home", "Home", "home"], ["find", "Find", "search"], ["sell", "", "cart"], ["racks", "Racks", "layers"], ["add", "Add", "plus"]].map((n) =>
    `<a href="#${n[0]}" data-r="${n[0]}" class="${n[0] === "sell" ? "sell" : ""}">${ic(n[2])}${n[1]}</a>`).join("")}</nav>`;
  $("#lo").onclick = async () => { await api("logout", {}).catch(() => {}); boot(); };
}
function setEnq(n) {
  S.enq = n;
  for (const id of ["enqdot", "enqdot2"]) { const d = $("#" + id); if (d) { d.classList.toggle("hide", !n); if (id === "enqdot") d.textContent = n; } }
}

const PAGES = {};
async function route() {
  const [r, qs] = (location.hash.slice(1) || "home").split("?");
  S.route = r;
  $$("[data-r]").forEach((a) => a.classList.toggle("on", a.dataset.r === r));
  const m = $("#main");
  window.scrollTo(0, 0);
  const fn = PAGES[r] || PAGES.home;
  try { await fn(m, new URLSearchParams(qs || "")); } catch (e) { m.innerHTML = `<div class="empty"><div class="em">⚠️</div>${esc(e.message)}</div>`; }
}
const head = (t, p, right = "") => `<div class="ph1"><div><h1>${t}</h1>${p ? `<p>${p}</p>` : ""}</div><div style="display:flex;gap:10px;flex-wrap:wrap">${right}</div></div>`;

/* ---------- shared product UI ---------- */
function locTicket(p) {
  if (!p.box && !p.rack) return `<span class="loc none">No location</span>`;
  const rk = [p.rack && `RACK <b>${esc(p.rack)}</b>`, p.shelf && `SHELF <b>${esc(p.shelf)}</b>`].filter(Boolean).join(" <i>›</i> ");
  return `<span class="loc" data-loc="${p.location_id || ""}" title="Open this box">${rk ? `<span class="rk">${rk}</span>` : ""}${p.box ? `<span class="bx"><small>BOX</small><b>${esc(p.box)}</b></span>` : ""}</span>`;
}
function stockBadge(p) {
  if (p.qty <= 0) return `<span class="badge out">Out of stock</span>`;
  if (p.qty <= p.min_qty) return `<span class="badge low">Low · ${p.qty} left</span>`;
  return `<span class="badge ok">${p.qty} in stock</span>`;
}
function modelChips(models, q) {
  const list = String(models || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (!list.length) return "";
  const words = String(q || "").split(/\s+/).map(norm).filter(Boolean);
  const hit = (m) => words.length && words.every((w) => norm(m).includes(w));
  return `<div class="fits">Fits these models</div><div class="models">${list.map((m, i) => `<span class="model ${hit(m) ? "hit" : i === 0 ? "main" : ""}">${esc(m)}</span>`).join("")}</div>`;
}
const photoUrl = (p) => (p.photo_v ? `/api/img/${p.id}?v=${p.photo_v}` : "");
function pcard(p, q, i = 0) {
  return `<article class="card pc" data-id="${p.id}" style="animation-delay:${Math.min(i, 8) * 30}ms">
    <div class="top"><div class="ph" data-open>${p.photo_v ? `<img loading="lazy" src="${photoUrl(p)}" alt="">` : ic("image")}</div>
      <div style="flex:1;min-width:0"><h3>${esc(p.name)}</h3><div class="sub">${esc([p.category, p.brand].filter(Boolean).join(" · "))}</div>
        ${modelChips(p.models, q)}</div></div>
    <div class="bottom">${locTicket(p)}${stockBadge(p)}</div>
    <div class="bottom"><div class="price num">${rs(p.price)}${p.cost !== undefined && isAdmin() ? `<small>cost ${rs(p.cost)}</small>` : ""}</div>
      <div class="acts"><button class="btn sm ghost" data-open>Details</button><button class="btn sm gold" data-sell ${p.qty <= 0 ? "disabled" : ""}>${ic("cart")}Sell</button></div></div>
  </article>`;
}
function wireCards(root, list, q) {
  root.onclick = (e) => {
    const card = e.target.closest(".pc");
    const locEl = e.target.closest("[data-loc]");
    if (locEl && locEl.dataset.loc) { location.hash = "find?loc=" + locEl.dataset.loc; return; }
    if (!card) return;
    const p = list.find((x) => x.id == card.dataset.id);
    if (e.target.closest("[data-sell]")) { addToCart(p); return; }
    if (e.target.closest("[data-open]")) openProduct(p.id);
  };
}
function addToCart(p) {
  const l = S.cart.find((x) => x.id === p.id);
  if (l) { if (l.qty < p.qty) l.qty++; } else S.cart.push({ id: p.id, name: p.name, price: p.price, qty: 1, stock: p.qty, box: p.box });
  saveCart();
  toast(`Added to bill · ${S.cart.reduce((a, l) => a + l.qty, 0)} item(s)`);
}
async function openProduct(id) {
  const p = await api("product?id=" + id).catch(fail);
  if (!p) return;
  sheet(`
    ${p.photo_v ? `<img src="${photoUrl(p)}" style="width:100%;max-height:340px;object-fit:contain;border-radius:20px;background:#ebe6dc;margin-bottom:16px">` : ""}
    <h2 style="margin-bottom:4px">${esc(p.name)}</h2><div class="mute" style="font-weight:600">${esc([p.category, p.brand].filter(Boolean).join(" · "))}</div>
    ${modelChips(p.models)}
    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:18px 0">${locTicket(p)}${stockBadge(p)}</div>
    <div class="grid3" style="margin-bottom:16px">
      <div class="card pad"><small class="mute" style="font-weight:800">PRICE</small><div class="price num">${rs(p.price)}</div></div>
      ${p.mrp ? `<div class="card pad"><small class="mute" style="font-weight:800">MRP</small><div class="price num">${rs(p.mrp)}</div></div>` : ""}
      ${p.cost !== undefined ? `<div class="card pad"><small class="mute" style="font-weight:800">COST</small><div class="price num">${rs(p.cost)}</div></div>` : ""}
    </div>
    <div class="card pad" style="margin-bottom:16px"><label class="f">Add or remove stock</label>
      <div style="display:flex;gap:10px"><input class="in" id="adj" type="number" placeholder="+5 or -1" style="flex:1"><input class="in" id="adjn" placeholder="Reason (optional)" style="flex:1.4"><button class="btn teal" id="adjb">Save</button></div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">
      <button class="btn gold" data-a="sell" ${p.qty <= 0 ? "disabled" : ""}>${ic("cart")}Add to bill</button>
      <a class="btn ghost" href="#add?id=${p.id}" data-close>${ic("edit")}Edit</a>
      <button class="btn ghost" data-a="dup">${ic("plus")}Duplicate</button>
      <button class="btn danger" data-a="del">${ic("trash")}Delete</button></div>
    ${p.moves.length ? `<div class="sec" style="font-size:18px">Stock history</div><div class="card pad" style="padding:6px 16px">${p.moves.map((m) =>
      `<div class="row"><div class="grow"><b>${m.change > 0 ? "+" : ""}${m.change} · ${esc(m.reason)}</b><small class="mute">${esc(m.ref || "")} ${esc(m.username || "")}</small></div><small class="mute">${esc(m.at.slice(0, 16))}</small></div>`).join("")}</div>` : ""}
  `, (el, close) => {
    $("#adjb", el).onclick = async () => {
      try { await api("product/adjust", { id: p.id, change: $("#adj", el).value, note: $("#adjn", el).value }); toast("Stock updated"); close(); route(); } catch (e) { fail(e); }
    };
    el.addEventListener("click", async (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (a === "sell") { addToCart(p); close(); }
      if (a === "dup") { close(); location.hash = "add?dup=" + p.id; }
      if (a === "del" && confirm(`Delete "${p.name}"?`)) { try { await api("product/delete", { id: p.id }); toast("Deleted"); close(); route(); } catch (x) { fail(x); } }
    });
  });
}

/* ---------- HOME ---------- */
PAGES.home = async (m) => {
  const h = new Date().getHours();
  m.innerHTML = head(`${h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}, ${esc((S.me.full_name || S.me.username).split(" ")[0])}`,
    new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })) + `<div class="skel"></div>`;
  const d = await api("home");
  setEnq(d.a.enq);
  m.innerHTML = head(`${h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}, ${esc((S.me.full_name || S.me.username).split(" ")[0])}`,
    new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }), `<a class="btn gold" href="#sell">${ic("cart")}New sale</a>`) + `
  <a class="sbox" href="#find" style="margin-bottom:18px;color:inherit">${ic("search")}<span style="flex:1;font-size:19px;color:#a3a9b5;font-weight:500;padding:12px 0">Search model, part or box…</span><span class="mic">${ic("mic")}</span></a>
  <div class="kpis">
    <div class="kpi dark"><small>Today's sales</small><b class="num">${rs(d.a.today)}</b><span style="color:#9fc7c1;font-weight:700;font-size:13px">${d.a.bills} bill(s)</span></div>
    ${d.a.profit !== undefined ? `<div class="kpi gold"><small>Today's profit</small><b class="num">${rs(d.a.profit)}</b></div>` : `<div class="kpi"><small>This month</small><b class="num">${rs(d.a.month)}</b></div>`}
    <div class="kpi"><small>Products</small><b class="num">${d.a.items.toLocaleString("en-IN")}</b><span class="mute" style="font-weight:700;font-size:13px">${d.a.units.toLocaleString("en-IN")} pieces</span></div>
    <div class="kpi"><small>Low stock</small><b class="num" style="color:${d.a.low ? "var(--rose)" : "inherit"}">${d.a.low}</b><a href="#find?low=1" style="font-weight:700;font-size:13px">View list →</a></div></div>
  <div class="quick">${[["find", "Find a part", "search"], ["add", "Add product", "plus"], ["bulk", "Bulk add", "upload"], ["racks", "Racks & boxes", "layers"]].map((x) => `<a class="qa" href="#${x[0]}"><span>${ic(x[2])}</span>${x[1]}</a>`).join("")}</div>
  <div class="two"><div class="card pad"><div class="sec">Running low</div>${d.low.length ? d.low.map((p) => `<div class="row"><div class="grow"><b>${esc(p.name)}</b><small class="mute">${esc((p.models || "").split(",").slice(0, 3).join(", "))}</small></div>${stockBadge(p)}</div>`).join("") : `<div class="empty" style="padding:20px">All stocked up ✨</div>`}</div>
    <div class="card pad"><div class="sec">Recent bills</div>${d.recent.length ? d.recent.map((s) => `<a class="row" href="#bill?id=${s.id}" style="color:inherit"><div class="grow"><b>${esc(s.invoice)}</b><small class="mute">${esc(s.date)}</small></div><b class="num">${rs(s.total)}</b></a>`).join("") : `<div class="empty" style="padding:20px">No sales yet</div>`}
    ${d.a.enq ? `<a class="btn soft block" href="#enquiries" style="margin-top:12px">${ic("bell")}${d.a.enq} new customer enquiry</a>` : ""}</div></div>`;
};

/* ---------- FIND ---------- */
let findCtl, findTimer;
const findCache = new Map();
PAGES.find = async (m, qs) => {
  const loc = qs.get("loc"), low = qs.get("low");
  m.innerHTML = `<div class="hero"><div class="sbox">${ic("search")}<input id="q" placeholder="Model, part or box no. — e.g. A53, 166" autocomplete="off" enterkeyhint="search" value="${esc(qs.get("q") || "")}">
      <button class="mic" id="mic" title="Speak">${ic("mic")}</button></div>
    <div class="chips" id="cats"><span class="chip ${!qs.get("cat") ? "on" : ""}" data-c="">All</span>${S.cats.filter((c) => c.n).map((c) => `<span class="chip ${qs.get("cat") == c.id ? "on" : ""}" data-c="${c.id}">${esc(c.name)}</span>`).join("")}
      ${low ? `<span class="chip on" style="background:var(--gold);border-color:var(--gold)">Low stock ✕</span>` : ""}${loc ? `<span class="chip on" id="clearloc">This box only ✕</span>` : ""}</div></div>
    <div class="count" id="cnt"></div><div class="plist" id="res"></div>`;
  let cat = qs.get("cat") || "";
  const q = $("#q");
  const go = async () => {
    const v = q.value.trim();
    const key = [v, cat, loc, low].join("|");
    const res = $("#res");
    if (!v && !cat && !loc && !low) { $("#cnt").textContent = ""; res.innerHTML = `<div class="empty"><div class="em">🔎</div><b style="font-size:18px;color:var(--ink)">Type or speak a phone model</b><br>Try “A53”, “Redmi Note 10” or a box number like “166”</div>`; return; }
    if (findCache.has(key)) return show(findCache.get(key), v);
    findCtl && findCtl.abort(); findCtl = new AbortController();
    $("#cnt").innerHTML = `<span class="spin" style="width:14px;height:14px;border-width:2px;vertical-align:-2px"></span> Searching…`;
    try {
      const u = `find?q=${encodeURIComponent(v)}&cat=${cat}${loc ? "&loc=" + loc : ""}${low ? "&low=1" : ""}&limit=${loc || low ? 300 : 50}`;
      const r = await fetch("/api/" + u, { signal: findCtl.signal });
      const list = await r.json();
      if (list.error) throw Error(list.error);
      findCache.set(key, list); if (findCache.size > 60) findCache.delete(findCache.keys().next().value);
      show(list, v);
    } catch (e) { if (e.name !== "AbortError") fail(e); }
  };
  const show = (list, v) => {
    $("#cnt").textContent = list.length ? `${list.length}${list.length >= 50 && !loc && !low ? "+" : ""} result${list.length > 1 ? "s" : ""}` : "";
    const res = $("#res");
    res.innerHTML = list.length ? list.map((p, i) => pcard(p, v, i)).join("") : `<div class="empty"><div class="em">🤷</div><b style="color:var(--ink)">Nothing found for “${esc(v)}”</b><br>Try fewer letters, e.g. “a53” instead of “oppo a53 5g”</div>`;
    wireCards(res, list, v);
  };
  q.oninput = () => { clearTimeout(findTimer); findTimer = setTimeout(go, 160); history.replaceState(null, "", "#find?q=" + encodeURIComponent(q.value) + (loc ? "&loc=" + loc : "") + (low ? "&low=1" : "")); };
  $("#cats").onclick = (e) => {
    if (e.target.id === "clearloc" || (low && e.target.textContent.includes("Low"))) { location.hash = "find"; return; }
    const c = e.target.closest("[data-c]"); if (!c) return;
    cat = c.dataset.c; $$("#cats [data-c]").forEach((x) => x.classList.toggle("on", x === c)); go();
  };
  $("#mic").onclick = () => voice(q, go);
  if (!matchMedia("(max-width:899px)").matches || !qs.get("q")) q.focus();
  go();
};
function voice(input, then) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast("Voice search works in Chrome", 1);
  const r = new SR(); r.lang = "en-IN"; r.interimResults = false;
  const b = $("#mic"); b && b.classList.add("live");
  r.onresult = (e) => { input.value = e.results[0][0].transcript.replace(/\.$/, ""); then(); };
  r.onend = () => b && b.classList.remove("live");
  r.onerror = () => toast("Didn't catch that — try again", 1);
  r.start();
}

/* ---------- SELL ---------- */
PAGES.sell = async (m) => {
  const custs = await api("parties?type=customer").catch(() => []);
  const draw = () => {
    const sub = S.cart.reduce((a, l) => a + l.qty * l.price, 0);
    m.innerHTML = head("New sale", "Search, tap to add, then complete the bill.") + `
    <div class="two"><div><div class="sbox" style="margin-bottom:14px">${ic("search")}<input id="sq" placeholder="Search to add item…" autocomplete="off"><button class="mic" id="mic">${ic("mic")}</button></div><div id="sres" class="plist"></div></div>
    <div><div class="card pad cart"><div class="sec">Bill</div>
      ${S.cart.length ? S.cart.map((l, i) => `<div class="line"><div style="flex:1;min-width:0"><b>${esc(l.name)}</b><div class="mute" style="font-size:13px;font-weight:600">${l.box ? "Box " + esc(l.box) + " · " : ""}<input class="in" data-pr="${i}" value="${rupee(l.price)}" inputmode="decimal" style="display:inline-block;width:100px;min-height:34px;padding:4px 8px;font-weight:700"> each</div></div>
        <div class="qty"><button data-m="${i}">−</button><input data-q="${i}" value="${l.qty}" inputmode="numeric"><button data-p="${i}">+</button></div></div>`).join("")
        : `<div class="empty" style="padding:30px 10px"><div class="em">🧾</div>Bill is empty</div>`}
      <div class="field" style="margin-top:14px"><label class="f">Discount ₹</label><input class="in" id="disc" inputmode="decimal" placeholder="0"></div>
      <div class="total"><span class="mute" style="font-weight:800">TOTAL</span><b class="num" id="tot">${rs(sub)}</b></div>
      <div class="field"><label class="f">Payment</label><div class="seg" id="meth">${["cash", "upi", "card", "credit"].map((x, i) => `<button class="${i ? "" : "on"}" data-v="${x}">${x === "upi" ? "UPI" : x[0].toUpperCase() + x.slice(1)}</button>`).join("")}</div></div>
      <div class="field"><label class="f">Customer (optional)</label><input class="in" id="cust" list="custs" placeholder="Name"><datalist id="custs">${custs.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist></div>
      <div class="field hide" id="paidf"><label class="f">Paid now ₹</label><input class="in" id="paid" inputmode="decimal" placeholder="0"></div>
      <button class="btn gold lg block" id="done" ${S.cart.length ? "" : "disabled"}>${ic("check")}Complete sale</button>
      ${S.cart.length ? `<button class="btn ghost block" id="clr" style="margin-top:10px">Clear bill</button>` : ""}</div></div></div>`;
    let method = "cash";
    const recalc = () => { $("#tot").textContent = rs(Math.max(0, S.cart.reduce((a, l) => a + l.qty * l.price, 0) - Math.round((+$("#disc").value || 0) * 100))); };
    $("#disc").oninput = recalc;
    $("#meth").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; method = b.dataset.v; $$("#meth button").forEach((x) => x.classList.toggle("on", x === b)); $("#paidf").classList.toggle("hide", method !== "credit"); };
    m.querySelector(".cart").addEventListener("click", (e) => {
      const t = e.target;
      if (t.dataset.m) { const l = S.cart[t.dataset.m]; l.qty--; if (l.qty <= 0) S.cart.splice(t.dataset.m, 1); saveCart(); draw(); }
      if (t.dataset.p) { const l = S.cart[t.dataset.p]; if (l.qty < l.stock) l.qty++; else toast("No more in stock", 1); saveCart(); draw(); }
    });
    m.querySelector(".cart").addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.q) { const l = S.cart[t.dataset.q]; l.qty = Math.max(1, Math.min(l.stock, +t.value || 1)); saveCart(); draw(); }
      if (t.dataset.pr) { S.cart[t.dataset.pr].price = Math.round((+t.value || 0) * 100); saveCart(); recalc(); }
    });
    $("#clr") && ($("#clr").onclick = () => { S.cart = []; saveCart(); draw(); });
    $("#done").onclick = async () => {
      const name = $("#cust").value.trim(), c = custs.find((x) => x.name === name);
      try {
        $("#done").disabled = true;
        const r = await api("sale", { items: S.cart.map((l) => ({ id: l.id, qty: l.qty, price: rupee(l.price) })), discount: $("#disc").value, method,
          paid: method === "credit" ? $("#paid").value || 0 : "", customer_id: c ? c.id : null, customer_name: c ? "" : name });
        S.cart = []; saveCart(); findCache.clear();
        toast("Sale saved ✓"); location.hash = "bill?id=" + r.id;
      } catch (e) { fail(e); $("#done").disabled = false; }
    };
    const sq = $("#sq");
    let tm, ctl;
    const s = async () => {
      const v = sq.value.trim(); if (!v) { $("#sres").innerHTML = ""; return; }
      ctl && ctl.abort(); ctl = new AbortController();
      try {
        const list = await (await fetch("/api/find?limit=12&q=" + encodeURIComponent(v), { signal: ctl.signal })).json();
        $("#sres").innerHTML = list.map((p, i) => pcard(p, v, i)).join("") || `<div class="empty">Nothing found</div>`;
        wireCards($("#sres"), list, v);
        $("#sres").addEventListener("click", (e) => { if (e.target.closest("[data-sell]")) setTimeout(draw, 50); }, { once: true });
      } catch (e) { if (e.name !== "AbortError") fail(e); }
    };
    sq.oninput = () => { clearTimeout(tm); tm = setTimeout(s, 160); };
    $("#mic").onclick = () => voice(sq, s);
  };
  draw();
};
PAGES.bill = async (m, qs) => {
  const d = await api("invoice?id=" + qs.get("id"));
  const s = d.s, sh = d.shop;
  const text = `*${sh.shop_name}*\nBill ${s.invoice} · ${s.date}\n` + d.items.map((i) => `${i.name} × ${i.qty} = ${rs(i.qty * i.price)}`).join("\n") + `\n*Total: ${rs(s.total)}*\nThank you! 🙏`;
  m.innerHTML = head("Bill", s.invoice, `<button class="btn ghost" onclick="print()">${ic("print")}Print</button>
    <a class="btn teal" target="_blank" href="https://wa.me/${(s.customer_phone || "").replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(text)}">${ic("wa")}Send on WhatsApp</a>`) + `
  <div class="inv" id="printme" style="max-width:560px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
    <div><div class="serif" style="font-size:28px;font-weight:700">${esc(sh.shop_name)}</div><div class="mute">${esc(sh.address || "")}${sh.phone ? " · " + esc(sh.phone) : ""}</div></div>
    <div style="text-align:right"><b>${esc(s.invoice)}</b><div class="mute">${esc(s.date)}</div></div></div>
    ${s.customer ? `<div style="margin-top:14px"><small class="mute" style="font-weight:800">BILL TO</small><div style="font-weight:700">${esc(s.customer)}</div></div>` : ""}
    <table class="t" style="margin-top:16px"><tr><th>Item</th><th class="r">Qty</th><th class="r">Amount</th></tr>
    ${d.items.map((i) => `<tr><td><b>${esc(i.name)}</b><div class="mute" style="font-size:13px">${rs(i.price)} each</div></td><td class="r">${i.qty}</td><td class="r num">${rs(i.qty * i.price)}</td></tr>`).join("")}</table>
    <div class="total" style="border-top:2px solid var(--ink);margin-top:8px"><span style="font-weight:800">TOTAL</span><b class="num">${rs(s.total)}</b></div>
    <div class="mute" style="font-weight:600">Paid ${rs(s.paid)} by ${esc(s.method.toUpperCase())}${s.total > s.paid ? ` · <b style="color:var(--rose)">Due ${rs(s.total - s.paid)}</b>` : ""}</div>
    <p class="serif" style="text-align:center;margin:24px 0 0;font-size:18px">Thank you for shopping with us</p></div>
  <a class="btn gold lg" href="#sell" style="margin-top:18px">${ic("cart")}Next sale</a>`;
};

/* ---------- ADD / EDIT ---------- */
PAGES.add = async (m, qs) => {
  const id = qs.get("id"), dup = qs.get("dup");
  let p = { name: "", models: "", qty: "", min_qty: 1, price: 0, cost: 0, mrp: 0, public: 1 };
  if (id || dup) p = await api("product?id=" + (id || dup));
  const locs = await api("racks").catch(() => []);
  const uniq = (k) => [...new Set(locs.map((l) => l[k]).filter(Boolean))];
  let photo = id ? "keep" : undefined, prev = p.photo_v ? photoUrl(p) : "";
  if (dup && p.photo_v) { photo = await fetch(photoUrl(p)).then((r) => r.blob()).then((b) => new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); })).catch(() => undefined); }
  m.innerHTML = head(id ? "Edit product" : "Add product", id ? esc(p.name) : "Tip: type compatible models separated by commas.") + `
  <form class="two" id="pf"><div class="card pad">
    <div class="field"><label class="f">Product name *</label><input class="in" name="name" required value="${esc(p.name)}" placeholder="e.g. Oppo A53 Display Combo"></div>
    <div class="grid2"><div class="field"><label class="f">Category</label><input class="in" name="category" list="catl" value="${esc(p.category || "Displays")}"><datalist id="catl">${S.cats.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist></div>
      <div class="field"><label class="f">Brand / quality</label><input class="in" name="brand" value="${esc(p.brand || "")}" placeholder="Original, Mercury…"></div></div>
    <div class="field"><label class="f">Compatible models</label><textarea class="in" name="models" placeholder="Oppo A53, Oppo A33, Realme 7i, Narzo 20">${esc(p.models || "")}</textarea><div class="models" id="mprev"></div></div>
    <div class="fits" style="margin:6px 0 10px">Location</div>
    <div class="grid3"><div class="field"><label class="f">Rack</label><input class="in" name="rack" list="rl" value="${esc(p.rack || "")}" placeholder="05"><datalist id="rl">${uniq("rack").map((x) => `<option value="${esc(x)}">`).join("")}</datalist></div>
      <div class="field"><label class="f">Shelf</label><input class="in" name="shelf" value="${esc(p.shelf || "")}" placeholder="2"></div>
      <div class="field"><label class="f">Box</label><input class="in" name="box" list="bl" value="${esc(p.box || "")}" placeholder="166"><datalist id="bl">${uniq("box").map((x) => `<option value="${esc(x)}">`).join("")}</datalist></div></div>
  </div><div class="card pad">
    <label class="f">Photo</label>
    <label class="drop" id="drop" style="display:block;margin-bottom:16px;padding:${prev ? "10px" : "28px"}">${prev ? `<img src="${prev}" style="max-height:220px;margin:auto;border-radius:14px">` : `${ic("camera")}<div style="font-weight:800;margin-top:8px">Take or choose a photo</div><div class="mute" style="font-size:14px">Box label photo works great</div>`}
      <input type="file" accept="image/*" id="pfile" hidden></label>
    ${prev ? `<button type="button" class="btn sm danger" id="rmph" style="margin:-6px 0 14px">${ic("trash")}Remove photo</button>` : ""}
    <div class="grid3">${id ? "" : `<div class="field"><label class="f">Quantity</label><input class="in" name="qty" inputmode="numeric" value="${dup ? "" : esc(p.qty)}" placeholder="0"></div>`}
      <div class="field"><label class="f">Alert below</label><input class="in" name="min_qty" inputmode="numeric" value="${esc(p.min_qty)}"></div>
      ${isAdmin() ? `<div class="field"><label class="f">Cost ₹</label><input class="in" name="cost" inputmode="decimal" value="${p.cost ? rupee(p.cost) : ""}"></div>` : ""}</div>
    <div class="grid2"><div class="field"><label class="f">Selling price ₹</label><input class="in" name="price" inputmode="decimal" value="${p.price ? rupee(p.price) : ""}"></div>
      <div class="field"><label class="f">MRP ₹</label><input class="in" name="mrp" inputmode="decimal" value="${p.mrp ? rupee(p.mrp) : ""}"></div></div>
    <label class="switch" style="margin:6px 0 20px"><input type="checkbox" name="public" ${p.public ? "checked" : ""}> Show on customer page</label>
    <button class="btn teal lg block">${ic("check")}${id ? "Save changes" : "Add product"}</button>
    ${id ? "" : `<label class="switch" style="margin-top:14px;font-size:14px"><input type="checkbox" id="again"> Keep location & add another</label>`}
  </div></form>`;
  const f = $("#pf"), mp = () => ($("#mprev").innerHTML = f.models.value.split(/[,\n;|]+|\/(?!\s*\d+\s*g\b)/i).map((x) => x.trim()).filter(Boolean).map((x, i) => `<span class="model ${i ? "" : "main"}">${esc(x)}</span>`).join(""));
  f.models.oninput = mp; mp();
  const drop = $("#drop");
  const setDrop = (src, msg) => {
    drop.style.padding = src ? "10px" : "28px";
    drop.innerHTML = (src ? `<img src="${src}" style="max-height:220px;margin:auto;border-radius:14px">` : `${ic("camera")}<div style="font-weight:800;margin-top:8px">${msg || "Take or choose a photo"}</div>`) + `<input type="file" accept="image/*" id="pfile" hidden>`;
    $("#pfile").onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      try { photo = await resizePhoto(file); setDrop(photo); } catch (x) { fail(x); }
    };
  };
  setDrop(prev);
  $("#rmph") && ($("#rmph").onclick = () => { photo = null; setDrop("", "Photo removed — tap to add"); $("#rmph").remove(); });
  f.onsubmit = async (e) => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(f));
    b.public = f.public.checked ? 1 : 0; b.id = id || 0; b.photo = photo;
    try {
      const r = await api("product/save", b);
      findCache.clear(); toast(id ? "Saved ✓" : "Product added ✓");
      if (!id && $("#again")?.checked) { const keep = { rack: b.rack, shelf: b.shelf, box: b.box }; await PAGES.add(m, new URLSearchParams()); Object.entries(keep).forEach(([k, v]) => ($(`#pf [name=${k}]`).value = v || "")); $("#again").checked = true; $("#pf [name=name]").focus(); return; }
      openProductAfter(r.id);
    } catch (x) { fail(x); }
  };
};
function openProductAfter(id) { location.hash = "find"; setTimeout(() => openProduct(id), 200); }

/* ---------- RACKS ---------- */
PAGES.racks = async (m) => {
  m.innerHTML = head("Racks & boxes", "Tap any box to see what's inside.") + `<div class="skel"></div>`;
  const locs = await api("racks");
  const racks = {};
  for (const l of locs) ((racks[l.rack || "—"] ||= {})[l.shelf || ""] ||= []).push(l);
  m.innerHTML = head("Racks & boxes", `${Object.keys(racks).length} rack(s) · ${locs.length} box(es). Tap a box to open it.`, `<a class="btn ghost" href="#add">${ic("plus")}Add product</a>`) +
    (locs.length ? `<div class="racks">${Object.entries(racks).map(([r, shelves]) => {
      const all = Object.values(shelves).flat();
      return `<section class="card rack"><div class="rh"><div><small>RACK</small><h3>${esc(r)}</h3></div><div style="text-align:right"><b style="font-size:20px">${all.reduce((a, x) => a + x.items, 0)}</b><small style="display:block">products · ${all.reduce((a, x) => a + x.units, 0)} pcs</small></div></div>
      ${Object.entries(shelves).map(([s, boxes]) => `<div class="shelf"><div>${s ? "Shelf " + esc(s) : "Boxes"}</div><div class="boxes">${boxes.map((b) =>
        `<a class="bt ${b.low ? "lowb" : ""}" href="#find?loc=${b.id}"><small>BOX</small><b>${esc(b.box || "—")}</b><span>${b.items} item${b.items > 1 ? "s" : ""} · ${b.units} pcs</span></a>`).join("")}</div></div>`).join("")}</section>`;
    }).join("")}</div>` : `<div class="empty card"><div class="em">🗄️</div>No boxes yet. Add products with a rack and box number.</div>`);
};

/* ---------- BULK ADD ---------- */
function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const hd = (rows.shift() || []).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return rows.filter((r) => r.some((x) => x.trim())).map((r) => Object.fromEntries(hd.map((h, i) => [h, (r[i] || "").trim()])));
}
/* ---------- UPDATE PRICES (from CSV) ---------- */
// Excel changes box 05 to 5, so leading zeros, capital letters and extra spaces are ignored when matching.
const boxKey = (x) => String(x ?? "").trim().toLowerCase().replace(/^0+(?=\d)/, "");
const nameKey = (x) => String(x ?? "").trim().toLowerCase().replace(/\s+/g, " ");
// "" or 0 = keep old price (null). Wrong text = NaN. Result is in paise.
const csvPrice = (v) => {
  const s = String(v ?? "").replace(/₹|rs\.?|,|\s/gi, "");
  if (!s) return null;
  return /^\d+(\.\d+)?$/.test(s) ? Math.round(+s * 100) || null : NaN;
};
function matchPrices(rows, products) {
  const map = new Map(), used = new Set(), out = { change: [], same: 0, bad: [] };
  for (const p of products) { const k = nameKey(p.name) + "|" + boxKey(p.box); map.has(k) ? map.get(k).push(p) : map.set(k, [p]); }
  for (const r of rows) {
    const bad = (why) => out.bad.push({ r, why });
    let c = map.get(nameKey(r.name) + "|" + boxKey(r.box)) || [];
    if (c.length > 1) c = c.filter((p) => boxKey(p.rack) === boxKey(r.rack) && boxKey(p.shelf) === boxKey(r.shelf));
    if (!c.length) { bad("Not found: name or box is different"); continue; }
    if (c.length > 1) { bad("Same name and box is in the app more than once"); continue; }
    const p = c[0];
    if (used.has(p.id)) { bad("This product is in the CSV twice"); continue; }
    used.add(p.id);
    const n = { cost: csvPrice(r.purchase_price ?? r.cost), price: csvPrice(r.selling_price ?? r.price), mrp: csvPrice(r.mrp) };
    if (Object.values(n).some(Number.isNaN)) { bad("A price is not a number"); continue; }
    for (const k in n) if (n[k] === p[k]) n[k] = null;
    if (n.cost === null && n.price === null && n.mrp === null) { out.same++; continue; }
    out.change.push({ p, n, loss: (n.price ?? p.price) > 0 && (n.price ?? p.price) < (n.cost ?? p.cost) });
  }
  return out;
}
PAGES.prices = async (m) => {
  if (!isAdmin()) throw Error("Only the admin can do this");
  m.innerHTML = head("Update prices", "Change many prices at once. Stock, names, boxes and photos stay the same.", `<a class="btn ghost" href="#bulk">Back to Bulk add</a>`) + `
  <div class="two"><div class="card pad"><div class="sec">1 · Download your products</div>
    <a class="btn teal" href="/api/export">${ic("download")}Download CSV</a>
    <div class="sec" style="margin-top:22px">2 · Upload it with new prices</div>
    <label class="drop">${ic("upload")}<div style="font-weight:800;font-size:18px;margin-top:8px">Choose the CSV</div><div class="mute">You will see old and new prices before anything is saved</div>
      <input type="file" id="pf" accept=".csv,text/csv" hidden></label></div>
  <div class="card pad"><div class="sec">How it works</div><ol style="margin:0;padding-left:20px;line-height:1.8;font-weight:500">
    <li>Open the CSV in Excel or Google Sheets</li><li>Change only <b>purchase_price</b>, <b>selling_price</b> and <b>mrp</b></li>
    <li>Do not change <b>name</b> or <b>box</b>: they find the right product</li><li>Empty or 0 = keep the old price</li><li>Save as <b>CSV</b> and upload it here</li></ol></div></div>
  <div id="pp" style="margin-top:18px"></div>`;
  $("#pf").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    const box = $("#pp");
    try {
      const rows = parseCSV(await f.text());
      if (!rows.length || !("name" in rows[0]) || !("box" in rows[0])) throw Error("This file needs name and box columns. Save it as CSV, not Excel.");
      if (!["purchase_price", "cost", "selling_price", "price", "mrp"].some((k) => k in rows[0])) throw Error("No price columns found in this file");
      show(matchPrices(rows, await api("pricelist")));
    } catch (x) { box.innerHTML = ""; fail(x); }
  };
  const cell = (p, n, k) => n[k] === null ? `<td class="r mute">${rs(p[k])}</td>` : `<td class="r"><small class="mute" style="text-decoration:line-through">${rs(p[k])}</small><br><b>${rs(n[k])}</b></td>`;
  const show = ({ change, same, bad }) => {
    const loss = change.filter((x) => x.loss).length;
    $("#pp").innerHTML = `<div class="card pad"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px"><div class="sec" style="margin:0">3 · Check & save</div>
      ${change.length ? `<button class="btn gold lg" id="psave">${ic("check")}Update ${change.length} products</button>` : ""}</div><div id="pmsg"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><span class="badge ok">${change.length} will change</span><span class="badge">${same} no change</span>${bad.length ? `<span class="badge out">${bad.length} not updated</span>` : ""}${loss ? `<span class="badge low">${loss} selling below purchase price</span>` : ""}</div>
      ${bad.length ? `<details style="margin-bottom:14px"><summary style="font-weight:800;cursor:pointer">See the ${bad.length} rows that will not be updated</summary>${bad.slice(0, 300).map((x) => `<div class="row"><div class="grow"><b>${esc(x.r.name || "(no name)")}</b><small class="mute">Box ${esc(x.r.box || "—")} · ${esc(x.why)}</small></div></div>`).join("")}</details>` : ""}
      ${change.length ? `<div style="overflow:auto"><table class="t"><tr><th>Product</th><th class="r">Purchase</th><th class="r">Selling</th><th class="r">MRP</th></tr>
      ${[...change].sort((a, b) => b.loss - a.loss).slice(0, 300).map(({ p, n, loss }) => `<tr${loss ? ' style="background:#fdecef"' : ""}><td><b>${esc(p.name)}</b><div class="mute" style="font-size:13px">Box ${esc(p.box || "—")}${loss ? " · selling below purchase" : ""}</div></td>${cell(p, n, "cost")}${cell(p, n, "price")}${cell(p, n, "mrp")}</tr>`).join("")}</table></div>${change.length > 300 ? `<p class="mute">Showing 300 of ${change.length}. All will be updated.</p>` : ""}` : ""}</div>`;
    const btn = $("#psave"); if (!btn) return;
    let done = 0;
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        while (done < change.length) {
          const part = change.slice(done, done + 100);
          await api("prices", { rows: part.map(({ p, n }) => ({ id: p.id, ...n })) });
          done += part.length;
          btn.textContent = `Saving ${done} / ${change.length}`;
        }
        findCache.clear();
        btn.remove();
        $("#pmsg").innerHTML = `<div class="badge ok" style="font-size:15px;padding:10px 14px;margin-bottom:12px">${done} products updated</div>`;
        toast(`${done} products updated`);
      } catch (x) { fail(x); btn.disabled = false; btn.textContent = `Try again (${change.length - done} left)`; }
    };
  };
};
PAGES.bulk = async (m) => {
  let rows = [], files = new Map();
  m.innerHTML = head("Bulk add", "Add many products at once from a CSV file — with box photos.", `${isAdmin() ? `<a class="btn gold" href="#prices">${ic("upload")}Update prices</a>` : ""}<a class="btn ghost" id="tpl" href="#">${ic("download")}CSV template</a>`) + `
  <div class="two"><div class="card pad"><div class="sec">1 · Choose files</div>
    <label class="drop" id="dz">${ic("upload")}<div style="font-weight:800;font-size:18px;margin-top:8px">Drop CSV + photos here</div><div class="mute">or tap to choose · select the CSV and all box_XXX.jpg photos together</div>
      <input type="file" id="bf" multiple accept=".csv,text/csv,image/*" hidden></label>
    <div id="fsum" style="margin-top:14px"></div></div>
  <div class="card pad"><div class="sec">How it works</div><ol style="margin:0;padding-left:20px;line-height:1.8;font-weight:500">
    <li>Columns: <b>name, category, brand, models, rack, shelf, box, qty, purchase_price, selling_price, mrp, photo</b></li>
    <li><b>models</b> = compatible models, separated by commas</li><li><b>photo</b> = file name like <b>box_166.jpg</b> (or leave empty — a photo named box_166.jpg is matched to box 166 automatically)</li>
    <li>Photos are made smaller automatically before upload</li></ol>
    <div class="sec" style="margin-top:18px;font-size:18px">Already added? Attach photos by box</div>
    <p class="mute" style="margin-top:0">Choose photos named <b>box_166.jpg</b>, <b>box_167.jpg</b>… Each photo is added to every product in that box.</p>
    <label class="btn soft">${ic("image")}Choose box photos<input type="file" id="bp" multiple accept="image/*" hidden></label><div id="bpst" style="margin-top:10px"></div></div></div>
  <div id="prev" style="margin-top:18px"></div>`;
  $("#tpl").onclick = (e) => { e.preventDefault(); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿name,category,brand,models,rack,shelf,box,qty,purchase_price,selling_price,mrp,photo\nOppo A53 Display,Displays,Original,\"Oppo A53, Oppo A33, Realme 7i\",05,2,166,3,520,650,900,box_166.jpg\n"], { type: "text/csv" })); a.download = "spare-shop-template.csv"; a.click(); };
  const boxOf = (name) => (String(name).toLowerCase().match(/box[_\s-]*([a-z0-9-]+)\.(jpe?g|png|webp|heic)$/) || [])[1];
  const photoFor = (r) => files.get(String(r.photo || "").toLowerCase()) || (r.box && [...files.entries()].find(([n]) => boxOf(n) === String(r.box).toLowerCase())?.[1]);
  const take = async (list) => {
    for (const f of list) {
      if (/\.csv$/i.test(f.name) || f.type === "text/csv") { rows = parseCSV(await f.text()); status = []; }
      else if (f.type.startsWith("image/")) files.set(f.name.toLowerCase(), f);
    }
    draw();
  };
  const draw = () => {
    const withPh = rows.filter(photoFor).length;
    $("#fsum").innerHTML = `<div class="row"><div class="grow"><b>${rows.length} products in CSV</b><small class="mute">${files.size} photo(s) selected · ${withPh} product(s) matched to a photo</small></div></div>`;
    if (!rows.length) { $("#prev").innerHTML = ""; return; }
    $("#prev").innerHTML = `<div class="card pad"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px"><div class="sec" style="margin:0">2 · Check & import</div>
      <button class="btn gold lg" id="imp">${ic("upload")}Import ${rows.length} products</button></div><div id="pbar"></div>
      <div style="overflow:auto"><table class="t"><tr><th></th><th>Product</th><th>Models</th><th>Location</th><th class="r">Qty</th><th class="r">Price</th></tr>
      ${rows.slice(0, 300).map((r, i) => `<tr id="br${i}"><td>${photoFor(r) ? `<span class="badge ok" title="Photo matched">📷</span>` : `<span class="mute">—</span>`}</td><td><b>${esc(r.name)}</b><div class="mute" style="font-size:13px">${esc(r.category || "Other")}</div></td>
        <td style="max-width:360px"><div class="models" style="margin:0">${(r.models || "").split(",").filter((x) => x.trim()).slice(0, 6).map((x) => `<span class="model" style="font-size:13px;padding:3px 8px">${esc(x.trim())}</span>`).join("")}</div></td>
        <td>${esc([r.rack && "R" + r.rack, r.shelf && "S" + r.shelf, r.box && "Box " + r.box].filter(Boolean).join(" · "))}</td><td class="r">${esc(r.qty || 0)}</td><td class="r">${r.selling_price ? "₹" + esc(r.selling_price) : ""}</td></tr>`).join("")}</table></div></div>`;
    $("#imp").onclick = run;
  };
  let status = [];
  const send = async (idx) => {
    const payload = [];
    for (const i of idx) {
      const r = rows[i], f = photoFor(r);
      payload.push({ name: r.name, category: r.category, brand: r.brand, models: r.models, rack: r.rack, shelf: r.shelf, box: r.box, qty: r.qty,
        cost: r.purchase_price || r.cost, price: r.selling_price || r.price, mrp: r.mrp, min_qty: r.min_qty || 1, photo: f ? await resizePhoto(f).catch(() => undefined) : undefined });
    }
    return api("bulk", { rows: payload });
  };
  const mark = (i, ok, err) => {
    status[i] = ok ? "ok" : "bad";
    const tr = $("#br" + i); if (!tr) return;
    tr.style.background = ok ? "#effaf3" : "#fdecef";
    tr.title = err || "";
    let m = tr.querySelector(".err"); if (!m) { m = document.createElement("div"); m.className = "err"; m.style.cssText = "color:var(--rose);font-size:12px;font-weight:700"; tr.children[1].append(m); }
    m.textContent = ok ? "" : "Failed: " + (err || "unknown error");
  };
  const run = async () => {
    $("#imp").disabled = true;
    const todo = rows.map((_, i) => i).filter((i) => status[i] !== "ok");
    const bar = $("#pbar");
    let n = 0, skipped = 0;
    for (let k = 0; k < todo.length; k += 4) {
      const idx = todo.slice(k, k + 4);
      try {
        const res = await send(idx);
        res.forEach((x, j) => { mark(idx[j], x.ok, x.error); if (x.skipped) skipped++; });
      } catch (e) {
        // whole group failed: try each row on its own
        for (const i of idx) {
          try { const [x] = await send([i]); mark(i, x.ok, x.error); if (x.skipped) skipped++; } catch (e2) { mark(i, false, e2.message); }
        }
      }
      n += idx.length;
      bar.innerHTML = `<div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:6px"><span>Importing…</span><span>${n} / ${todo.length}</span></div><div class="bar"><i style="width:${(n / todo.length) * 100}%"></i></div>`;
    }
    findCache.clear();
    const done = status.filter((x) => x === "ok").length, bad = status.filter((x) => x === "bad").length;
    bar.innerHTML = `<div class="badge ${bad ? "low" : "ok"}" style="font-size:15px;padding:10px 14px;margin-bottom:12px">${done - skipped} added${skipped ? ` · ${skipped} already there (skipped)` : ""}${bad ? ` · ${bad} failed — see red rows` : " — all done!"}</div>`;
    const btn = $("#imp");
    if (bad) { btn.disabled = false; btn.innerHTML = `${ic("upload")}Retry ${bad} failed`; } else btn.innerHTML = `${ic("check")}Done`;
    toast(bad ? `${bad} failed — tap Retry` : `${done} products added`, !!bad);
  };
  const dz = $("#dz");
  $("#bf").onchange = (e) => take([...e.target.files]);
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("over"); };
  dz.ondragleave = () => dz.classList.remove("over");
  dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove("over"); take([...e.dataTransfer.files]); };
  $("#bp").onchange = async (e) => {
    const list = [...e.target.files]; let ok = 0, n = 0, skipped = [];
    for (const f of list) {
      const box = boxOf(f.name);
      if (!box) { skipped.push(f.name); continue; }
      try { const r = await api("photo/bybox", { box, photo: await resizePhoto(f) }); n += r.updated; ok++; } catch (x) { fail(x); }
      $("#bpst").innerHTML = `<div class="badge ok">${ok}/${list.length} photos · ${n} products updated</div>`;
    }
    findCache.clear();
    if (skipped.length) toast(`Skipped (name must be like box_166.jpg): ${skipped.slice(0, 3).join(", ")}`, 1);
  };
};

/* ---------- PURCHASE ---------- */
PAGES.purchase = async (m) => {
  const sups = await api("parties?type=supplier");
  let items = [];
  const draw = () => {
    const tot = items.reduce((a, l) => a + l.qty * (+l.cost || 0), 0);
    m.innerHTML = head("Purchase", "Stock coming in from a supplier. Quantity is added to the product.") + `
    <div class="two"><div><div class="sbox" style="margin-bottom:14px">${ic("search")}<input id="pq" placeholder="Search product to add…" autocomplete="off"></div><div id="pres"></div></div>
    <div class="card pad"><div class="field"><label class="f">Supplier</label><div style="display:flex;gap:8px"><select class="in" id="sup"><option value="">Choose…</option>${sups.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select><button class="btn ghost" id="ns">${ic("plus")}</button></div></div>
      <div class="field"><label class="f">Supplier bill no.</label><input class="in" id="pinv" placeholder="optional"></div>
      ${items.length ? items.map((l, i) => `<div class="line"><div style="flex:1;min-width:0"><b>${esc(l.name)}</b></div><input class="in" data-q="${i}" value="${l.qty}" inputmode="numeric" style="width:70px"><input class="in" data-c="${i}" value="${l.cost}" placeholder="cost ₹" inputmode="decimal" style="width:96px"><button class="iconbtn" data-x="${i}" style="width:38px;height:38px">${ic("x")}</button></div>`).join("") : `<div class="empty" style="padding:20px">Search and tap products to add</div>`}
      <div class="total"><span class="mute" style="font-weight:800">TOTAL</span><b class="num">₹${tot.toLocaleString("en-IN")}</b></div>
      <div class="field"><label class="f">Payment</label><div class="seg" id="pm">${["cash", "upi", "credit"].map((x, i) => `<button class="${i ? "" : "on"}" data-v="${x}">${x === "upi" ? "UPI" : x[0].toUpperCase() + x.slice(1)}</button>`).join("")}</div></div>
      <button class="btn teal lg block" id="psave" ${items.length ? "" : "disabled"}>${ic("check")}Save purchase</button></div></div>`;
    let method = "cash";
    $("#pm").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; method = b.dataset.v; $$("#pm button").forEach((x) => x.classList.toggle("on", x === b)); };
    $("#ns").onclick = () => partyForm("supplier", () => PAGES.purchase(m));
    m.addEventListener("change", (e) => { const t = e.target; if (t.dataset.q) items[t.dataset.q].qty = +t.value || 1; if (t.dataset.c) items[t.dataset.c].cost = t.value; });
    m.addEventListener("click", (e) => { const x = e.target.closest("[data-x]"); if (x) { items.splice(x.dataset.x, 1); draw(); } });
    $("#psave").onclick = async () => {
      try { await api("purchase", { supplier_id: $("#sup").value, invoice: $("#pinv").value, method, items: items.map((l) => ({ id: l.id, qty: l.qty, cost: l.cost })) }); findCache.clear(); toast("Purchase saved ✓"); items = []; draw(); } catch (e) { fail(e); }
    };
    let tm;
    $("#pq").oninput = (e) => { clearTimeout(tm); tm = setTimeout(async () => {
      const list = await api("find?limit=10&q=" + encodeURIComponent(e.target.value));
      $("#pres").innerHTML = list.map((p) => `<div class="card row" data-id="${p.id}" style="padding:14px 16px;margin-bottom:8px;cursor:pointer"><div class="grow"><b>${esc(p.name)}</b><small class="mute">${esc((p.models || "").slice(0, 60))}</small></div>${stockBadge(p)}<span class="btn sm soft">${ic("plus")}</span></div>`).join("");
      $("#pres").onclick = (ev) => { const r = ev.target.closest("[data-id]"); if (!r) return; const p = list.find((x) => x.id == r.dataset.id); if (!items.find((x) => x.id === p.id)) items.push({ id: p.id, name: p.name, qty: 1, cost: p.cost ? rupee(p.cost) : "" }); draw(); };
    }, 180); };
  };
  draw();
};

/* ---------- PEOPLE ---------- */
function partyForm(type, after, x = {}) {
  sheet(`<h2>${x.id ? "Edit" : "New"} ${type}</h2><form id="pf2"><div class="field"><label class="f">Name</label><input class="in" name="name" required value="${esc(x.name || "")}"></div>
    <div class="field"><label class="f">Phone</label><input class="in" name="phone" inputmode="tel" value="${esc(x.phone || "")}"></div><button class="btn teal lg block">Save</button></form>`, (el, close) => {
    $("#pf2", el).onsubmit = async (e) => { e.preventDefault(); try { await api("party", { ...Object.fromEntries(new FormData(e.target)), type, id: x.id }); close(); after(); } catch (z) { fail(z); } };
  });
}
PAGES.people = async (m, qs) => {
  const type = qs.get("t") === "supplier" ? "supplier" : "customer";
  const list = await api("parties?type=" + type);
  const due = list.reduce((a, x) => a + Math.max(0, x.due), 0);
  m.innerHTML = head(type === "customer" ? "Customers" : "Suppliers", `${list.length} ${type}s · ${type === "customer" ? "to collect" : "to pay"} <b style="color:var(--rose)">${rs(due)}</b>`,
    `<div class="seg" style="min-width:240px"><button class="${type === "customer" ? "on" : ""}" onclick="location.hash='people'">Customers</button><button class="${type === "supplier" ? "on" : ""}" onclick="location.hash='people?t=supplier'">Suppliers</button></div><button class="btn teal" id="np">${ic("plus")}Add</button>`) +
    `<div class="card pad" style="padding:6px 18px">${list.length ? list.map((x) => `<div class="row" data-id="${x.id}" style="cursor:pointer"><div class="avatar" style="background:linear-gradient(135deg,#f6dc94,var(--gold));color:#2b1d03">${esc(x.name[0].toUpperCase())}</div>
      <div class="grow"><b>${esc(x.name)}</b><small class="mute">${esc(x.phone || "no phone")} · total ${rs(x.spent)}</small></div>
      ${x.due > 0 ? `<span class="badge out">Due ${rs(x.due)}</span>` : `<span class="badge ok">Clear</span>`}</div>`).join("") : `<div class="empty">No ${type}s yet</div>`}</div>`;
  $("#np").onclick = () => partyForm(type, () => route());
  m.querySelector(".card").onclick = async (e) => {
    const r = e.target.closest("[data-id]"); if (!r) return;
    const h = await api("party/history?id=" + r.dataset.id), x = list.find((y) => y.id == r.dataset.id);
    sheet(`<h2 style="margin-bottom:4px">${esc(x.name)}</h2><div class="mute" style="margin-bottom:16px">${esc(x.phone || "")}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">${x.phone ? `<a class="btn ghost" href="tel:${esc(x.phone)}">${ic("phone")}Call</a><a class="btn ghost" target="_blank" href="https://wa.me/${esc(x.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1"))}">${ic("wa")}WhatsApp</a>` : ""}<button class="btn ghost" data-ed>${ic("edit")}Edit</button></div>
      <div class="kpi ${x.due > 0 ? "gold" : ""}" style="margin-bottom:16px"><small>${type === "customer" ? "They owe you" : "You owe them"}</small><b class="num">${rs(x.due)}</b></div>
      <form id="payf" class="card pad" style="margin-bottom:16px"><label class="f">${type === "customer" ? "Receive payment" : "Pay supplier"} ₹</label><div style="display:flex;gap:8px"><input class="in" name="amount" inputmode="decimal" required><select class="in" name="method" style="width:110px"><option value="cash">Cash</option><option value="upi">UPI</option></select><button class="btn teal">Save</button></div></form>
      <div class="card pad" style="padding:6px 16px">${h.rows.map((y) => `<div class="row"><div class="grow"><b>${y.kind === "bill" ? "Bill " + esc(y.ref) : "Payment · " + esc(y.ref)}</b><small class="mute">${esc(y.date)}</small></div><b class="num" style="color:${y.kind === "payment" ? "var(--green)" : "inherit"}">${y.kind === "payment" ? "−" : ""}${rs(y.total)}</b></div>`).join("") || `<div class="empty">No history</div>`}</div>`, (el, close) => {
      $("[data-ed]", el).onclick = () => { close(); partyForm(type, () => route(), x); };
      $("#payf", el).onsubmit = async (e) => { e.preventDefault(); try { await api("payment", { ...Object.fromEntries(new FormData(e.target)), party_id: x.id }); toast("Saved ✓"); close(); route(); } catch (z) { fail(z); } };
    });
  };
};

/* ---------- ENQUIRIES ---------- */
PAGES.enquiries = async (m) => {
  const list = await api("enquiries");
  setEnq(list.filter((x) => !x.done).length);
  m.innerHTML = head("Customer enquiries", "Requests from your customer page.", `<a class="btn ghost" href="/shop" target="_blank">${ic("store")}Open customer page</a>`) +
    `<div class="card pad" style="padding:6px 18px">${list.length ? list.map((x) => `<div class="row" style="opacity:${x.done ? 0.5 : 1}"><div class="grow"><b>${esc(x.name || "Customer")} · ${esc(x.phone)}</b>
      <small class="mute">${esc(x.product ? "About: " + x.product + " — " : "")}${esc(x.message || "")}</small><small class="mute" style="display:block">${esc(x.at)}</small></div>
      <a class="iconbtn" href="tel:${esc(x.phone)}">${ic("phone")}</a><a class="iconbtn" target="_blank" href="https://wa.me/${esc(x.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1"))}">${ic("wa")}</a>
      ${x.done ? "" : `<button class="btn sm soft" data-done="${x.id}">${ic("check")}Done</button>`}</div>`).join("") : `<div class="empty"><div class="em">📭</div>No enquiries yet. Share your customer page link!</div>`}</div>`;
  m.onclick = async (e) => { const b = e.target.closest("[data-done]"); if (b) { await api("enquiry/done", { id: b.dataset.done }).catch(fail); route(); } };
};

/* ---------- ACCOUNTS ---------- */
PAGES.accounts = async (m) => {
  if (!isAdmin()) { m.innerHTML = `<div class="empty">Only the admin can see accounts.</div>`; return; }
  const d = await api("accounts");
  const cur = d.months[0] || { sales: 0, cogs: 0, expenses: 0 };
  const mx = Math.max(1, ...d.days.map((x) => x.t));
  m.innerHTML = head("Accounts", "Sales, profit and money owed.", `<button class="btn teal" id="ne">${ic("plus")}Add expense</button>`) + `
  <div class="kpis"><div class="kpi dark"><small>Sales this month</small><b class="num">${rs(cur.sales)}</b></div>
    <div class="kpi gold"><small>Net profit this month</small><b class="num">${rs(cur.sales - cur.cogs - cur.expenses)}</b></div>
    <div class="kpi"><small>To collect</small><b class="num" style="color:var(--rose)">${rs(d.due.receivable)}</b></div>
    <div class="kpi"><small>Stock value</small><b class="num">${rs(d.due.stock_value)}</b><span class="mute" style="font-size:13px;font-weight:700">You owe suppliers ${rs(d.due.payable)}</span></div></div>
  <div class="two"><div class="card pad"><div class="sec">Last 14 days</div><div class="chart">${d.days.length ? d.days.map((x) => `<div title="${esc(x.d)} · ${rs(x.t)}"><i style="height:${(x.t / mx) * 100}%"></i><span>${x.d.slice(8)}</span></div>`).join("") : `<div class="empty" style="width:100%">No sales yet</div>`}</div></div>
    <div class="card pad"><div class="sec">This month by payment</div>${d.methods.map((x) => `<div class="row"><div class="grow"><b>${esc(x.method.toUpperCase())}</b></div><b class="num">${rs(x.amt)}</b></div>`).join("") || `<div class="empty" style="padding:20px">—</div>`}</div></div>
  <div class="card pad" style="margin-top:18px;overflow:auto"><div class="sec">Monthly profit & loss</div><table class="t"><tr><th>Month</th><th class="r">Sales</th><th class="r">Cost of goods</th><th class="r">Gross profit</th><th class="r">Expenses</th><th class="r">Net profit</th></tr>
    ${d.months.map((x) => `<tr><td><b>${esc(x.month)}</b></td><td class="r num">${rs(x.sales)}</td><td class="r num">${rs(x.cogs)}</td><td class="r num">${rs(x.sales - x.cogs)}</td><td class="r num">${rs(x.expenses)}</td><td class="r num"><b style="color:${x.sales - x.cogs - x.expenses < 0 ? "var(--rose)" : "var(--green)"}">${rs(x.sales - x.cogs - x.expenses)}</b></td></tr>`).join("") || `<tr><td colspan="6" class="mute">No data yet</td></tr>`}</table></div>
  <div class="card pad" style="margin-top:18px"><div class="sec">Recent expenses</div>${d.expenses.map((x) => `<div class="row"><div class="grow"><b>${esc(x.category)}</b><small class="mute">${esc(x.date)} · ${esc(x.note || "")}</small></div><b class="num">${rs(x.amount)}</b></div>`).join("") || `<div class="empty" style="padding:20px">No expenses</div>`}</div>`;
  $("#ne").onclick = () => sheet(`<h2>Add expense</h2><form id="ef"><div class="field"><label class="f">Category</label><input class="in" name="category" list="ecat" required><datalist id="ecat">${["Rent", "Electricity", "Salary", "Transport", "Tea & food", "Internet", "Other"].map((x) => `<option value="${x}">`).join("")}</datalist></div>
    <div class="grid2"><div class="field"><label class="f">Amount ₹</label><input class="in" name="amount" inputmode="decimal" required></div><div class="field"><label class="f">Paid by</label><select class="in" name="method"><option value="cash">Cash</option><option value="upi">UPI</option></select></div></div>
    <div class="field"><label class="f">Note</label><input class="in" name="note"></div><button class="btn teal lg block">Save</button></form>`, (el, close) => {
    $("#ef", el).onsubmit = async (e) => { e.preventDefault(); try { await api("expense", Object.fromEntries(new FormData(e.target))); close(); route(); } catch (z) { fail(z); } };
  });
};

/* ---------- SETTINGS / MORE ---------- */
PAGES.more = (m) => {
  m.innerHTML = head("More", "") + `<div class="quick" style="grid-template-columns:1fr 1fr">${NAV.filter((n) => n !== "-" && (!n[3] || isAdmin())).map((n) => `<a class="qa" href="#${n[0]}"><span>${ic(n[2])}</span>${n[1]}</a>`).join("")}
    <a class="qa" href="#" id="lo2"><span style="background:var(--rosebg);color:var(--rose)">${ic("logout")}</span>Log out</a></div>`;
  $("#lo2").onclick = async (e) => { e.preventDefault(); await api("logout", {}).catch(() => {}); boot(); };
};
PAGES.settings = async (m) => {
  const shopUrl = location.origin + "/shop";
  m.innerHTML = head("Settings", "") + `<div class="two"><div>
    <div class="card pad" style="margin-bottom:18px;background:radial-gradient(120% 140% at 100% 0%,#145c56,var(--ink) 60%);color:#fff"><div class="sec" style="color:#fff">Your customer page</div>
      <p style="color:#9fc7c1;margin-top:0">Share this link on WhatsApp, Google Maps and your shop board. Customers can search parts & send enquiries.</p>
      <div style="background:rgba(255,255,255,.08);padding:12px 14px;border-radius:14px;font-weight:700;word-break:break-all">${esc(shopUrl)}</div>
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><a class="btn gold" href="/shop" target="_blank">${ic("store")}Open</a><button class="btn ghost" id="cp">${ic("link")}Copy link</button>
      <a class="btn ghost" target="_blank" href="https://wa.me/?text=${encodeURIComponent("Find mobile spare parts at our shop: " + shopUrl)}">${ic("wa")}Share</a></div></div>
    ${isAdmin() ? `<form class="card pad" id="sf"><div class="sec">Shop details</div>
      ${[["shop_name", "Shop name"], ["tagline", "Tagline"], ["phone", "Phone"], ["whatsapp", "WhatsApp number (with 91)"], ["address", "Address"]].map(([k, l]) => `<div class="field"><label class="f">${l}</label><input class="in" name="${k}" value="${esc(S.settings[k] || "")}"></div>`).join("")}
      <label class="switch" style="margin:6px 0 18px"><input type="checkbox" name="show_price" ${S.settings.show_price === "1" ? "checked" : ""}> Show prices on customer page</label>
      <button class="btn teal block">Save</button></form>` : ""}</div>
  <div>${isAdmin() ? `<div class="card pad" style="margin-bottom:18px"><div class="sec">Staff logins</div><div id="ul"></div><button class="btn soft block" id="nu" style="margin-top:10px">${ic("plus")}Add staff login</button></div>
    <div class="card pad" style="margin-bottom:18px"><div class="sec">Backup</div><p class="mute" style="margin-top:0">Download all products as a CSV (you can re-import it in Bulk add).</p><a class="btn ghost" href="/api/export">${ic("download")}Download products CSV</a></div>` : ""}
    <form class="card pad" id="pwf"><div class="sec">Change my password</div><div class="field"><input class="in" type="password" name="old" placeholder="Old password" required></div><div class="field"><input class="in" type="password" name="password" placeholder="New password (6+)" required></div><button class="btn ghost block">Change password</button></form></div></div>`;
  $("#cp").onclick = () => navigator.clipboard.writeText(shopUrl).then(() => toast("Link copied ✓"));
  $("#pwf").onsubmit = async (e) => { e.preventDefault(); try { await api("password", Object.fromEntries(new FormData(e.target))); toast("Password changed ✓"); e.target.reset(); } catch (z) { fail(z); } };
  if (!isAdmin()) return;
  $("#sf").onsubmit = async (e) => { e.preventDefault(); const b = Object.fromEntries(new FormData(e.target)); b.show_price = e.target.show_price.checked ? "1" : "0"; try { S.settings = await api("settings", b); toast("Saved ✓"); shell(); route(); } catch (z) { fail(z); } };
  const users = await api("users");
  $("#ul").innerHTML = users.map((u) => `<div class="row"><div class="avatar">${esc(u.username[0].toUpperCase())}</div><div class="grow"><b>${esc(u.full_name || u.username)}</b><small class="mute">@${esc(u.username)} · ${u.role}</small></div>
    ${u.id === S.me.id ? `<span class="badge ok">You</span>` : `<button class="btn sm ${u.active ? "danger" : "soft"}" data-u="${u.id}" data-a="${u.active ? 0 : 1}" data-role="${u.role}">${u.active ? "Disable" : "Enable"}</button>`}</div>`).join("");
  $("#ul").onclick = async (e) => { const b = e.target.closest("[data-u]"); if (!b) return; try { await api("user", { id: b.dataset.u, active: +b.dataset.a, role: b.dataset.role }); route(); } catch (z) { fail(z); } };
  $("#nu").onclick = () => sheet(`<h2>New staff login</h2><form id="uf"><div class="field"><label class="f">Name</label><input class="in" name="name" placeholder="e.g. Papa"></div>
    <div class="field"><label class="f">Username</label><input class="in" name="username" autocapitalize="none" required></div><div class="field"><label class="f">Password</label><input class="in" name="password" required></div>
    <div class="field"><label class="f">Role</label><select class="in" name="role"><option value="staff">Staff — find, sell, add (no costs / accounts)</option><option value="admin">Admin — everything</option></select></div><button class="btn teal lg block">Create</button></form>`, (el, close) => {
    $("#uf", el).onsubmit = async (e) => { e.preventDefault(); try { await api("user", Object.fromEntries(new FormData(e.target))); toast("Login created ✓"); close(); route(); } catch (z) { fail(z); } };
  });
};

boot();
