
import { BAKES, MAX_QTY, clampQty, rand, summarize, validate, buildMessage, waLink } from "./order-core.mjs";

const form = document.getElementById("orderForm");
if (form) {
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const G = !REDUCE && typeof gsap !== "undefined" ? gsap : null;
  const cart = {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const lines = $("#slipLines"), empty = $("#slipEmpty"), totalEl = $("#slipTotal"),
        dayEl = $("#slipDay"), say = $("#slipSay");
  let shown = new Set();

  const bar = $("#bar"), slip = $(".slip");
  let barHas = false, slipSeen = false;
  function syncBar() { if (bar) bar.hidden = !barHas || slipSeen; }
  if (bar && "IntersectionObserver" in window) {
    new IntersectionObserver((es) => { slipSeen = es[0].isIntersecting; syncBar(); }, { threshold: 0.25 }).observe(slip);
  }

  function setErr(id, msg) {
    const el = document.getElementById("err-" + id);
    if (!el) return;
    el.textContent = msg || "";
    el.hidden = !msg;
  }

  const crate = $("#crateIn"), PER = 5;
  function syncCrate() {
    if (!crate) return;
    Object.keys(BAKES).forEach((key) => {
      let g = crate.querySelector('[data-k="' + key + '"]');
      if (!g) { g = document.createElement("span"); g.className = "crate__g"; g.dataset.k = key; crate.appendChild(g); }
      const want = Math.min(clampQty(cart[key]), PER);
      const live = $$(".crate__item:not(.out)", g);
      for (let i = live.length; i < want; i++) {
        const it = document.createElement("img");
        it.className = "crate__item"; it.src = "img/t-" + key + ".webp"; it.alt = "";
        it.style.setProperty("--r", (Math.random() * 40 - 20).toFixed(0) + "deg");
        g.appendChild(it);
        if (G) G.from(it, { y: -90, opacity: 0, rotation: -60, duration: 0.75, ease: "bounce.out" });
      }
      live.slice(want).forEach((it) => {
        if (!G) { it.remove(); return; }
        it.classList.add("out");
        G.to(it, { y: -70, opacity: 0, duration: 0.35, ease: "power2.in", onComplete: () => it.remove() });
      });
    });
    crate.parentNode.classList.toggle("has", summarize(cart).count > 0);
  }

  function render(changed) {
    syncCrate();
    const s = summarize(cart);
    $$(".pick").forEach((row) => {
      const q = clampQty(cart[row.dataset.key]);
      $(".step__n", row).textContent = q;
      $('[data-d="-1"]', row).disabled = q === 0;
      $('[data-d="1"]', row).disabled = q === MAX_QTY;
      row.classList.toggle("is-in", q > 0);
    });
    lines.innerHTML = "";
    const now = new Set();
    s.lines.forEach((l) => {
      const li = document.createElement("li");
      li.innerHTML = "<span></span><i></i><b></b>";
      li.firstChild.textContent = l.label;
      li.lastChild.textContent = rand(l.sum);
      lines.appendChild(li);
      now.add(l.key);
      if (G && !shown.has(l.key)) G.from(li, { x: 24, opacity: 0, duration: 0.6, ease: "expo.out" });
    });
    shown = now;
    empty.hidden = s.lines.length > 0;
    totalEl.textContent = rand(s.total);
    if (G && changed) G.fromTo(totalEl, { scale: 1.25 }, { scale: 1, duration: 0.6, ease: "elastic.out(1,.5)" });
    $("#barCount").textContent = s.count + (s.count === 1 ? " item" : " items");
    $("#barTotal").textContent = rand(s.total);
    barHas = s.count > 0; syncBar();
    if (s.count) setErr("items", "");
    if (changed) say.textContent = changed + ". Total " + rand(s.total) + ".";
  }

  function bump(key, d) {
    cart[key] = clampQty((cart[key] || 0) + d);
    const b = BAKES[key];
    render(b.name + ", " + cart[key]);
  }

  $$(".pick").forEach((row) => {
    $$(".step__b", row).forEach((btn) => btn.addEventListener("click", () => bump(row.dataset.key, Number(btn.dataset.d))));
  });

  $$('input[name="day"]').forEach((r) => r.addEventListener("change", () => {
    dayEl.textContent = "Collect: " + r.value;
    setErr("day", "");
  }));
  $("#name").addEventListener("input", (e) => { if (e.target.value.trim()) setErr("name", ""); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const day = ($('input[name="day"]:checked') || {}).value || "";
    const name = $("#name").value, note = $("#note").value;
    const errors = validate({ cart, day, name });
    ["items", "day", "name"].forEach((k) => setErr(k, errors[k]));
    const first = Object.keys(errors)[0];
    if (first) {
      const target = first === "items" ? $(".pick .step__b[data-d='1']") : first === "day" ? $('input[name="day"]') : $("#name");
      target.focus();
      if (G) G.fromTo(document.getElementById("err-" + first), { x: -6 }, { x: 0, duration: 0.5, ease: "elastic.out(1,.3)" });
      return;
    }
    window.open(waLink(buildMessage({ cart, day, name, note })), "_blank", "noopener");
  });

  const add = new URLSearchParams(location.search).get("add");
  if (add && BAKES[add]) { cart[add] = 1; render(BAKES[add].name + ", 1"); } else render();
}
