

export const WA_NUMBER = "27XXXXXXXXX";
export const MAX_QTY = 12;
export const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const BAKES = {
  cookies:  { name: "Choc chip cookies", unit: "a dozen",  price: 90,  one: "dozen choc chip cookies", many: "dozen choc chip cookies" },
  bread:    { name: "Banana bread",      unit: "a loaf",   price: 85,  one: "banana bread loaf",       many: "banana bread loaves" },
  brownies: { name: "Fudgy brownies",    unit: "box of 6", price: 95,  one: "box of 6 brownies",       many: "boxes of 6 brownies" },
  donuts:   { name: "Glazed donuts",     unit: "box of 6", price: 110, one: "box of 6 glazed donuts",  many: "boxes of 6 glazed donuts" }
};

export function clampQty(n) {
  n = Math.round(Number(n));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, MAX_QTY);
}

export function rand(n) {
  return "R" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function describe(key, qty) {
  const b = BAKES[key];
  return qty + " " + (qty === 1 ? b.one : b.many);
}

export function summarize(cart) {
  const lines = [];
  let total = 0, count = 0;
  for (const key of Object.keys(BAKES)) {
    const qty = clampQty(cart && cart[key]);
    if (!qty) continue;
    const sum = qty * BAKES[key].price;
    lines.push({ key, qty, label: describe(key, qty), sum });
    total += sum;
    count += qty;
  }
  return { lines, total, count };
}

export function validate({ cart, day, name }) {
  const errors = {};
  if (!summarize(cart).count) errors.items = "Add at least one bake to your box.";
  if (!DAYS.includes(day)) errors.day = "Pick the day you want to collect.";
  if (!String(name || "").trim()) errors.name = "Tell us whose box it is.";
  return errors;
}

export function buildMessage({ cart, day, name, note }) {
  const { lines, total } = summarize(cart);
  const out = ["Hi Koekie Club, I'd like to order:"];
  lines.forEach((l) => out.push("- " + l.label + " (" + rand(l.sum) + ")"));
  out.push("Total: " + rand(total));
  if (DAYS.includes(day)) out.push("Collect: " + day);
  const who = String(name || "").trim();
  if (who) out.push("Name: " + who);
  const extra = String(note || "").trim();
  if (extra) out.push("Note: " + extra);
  return out.join("\n");
}

export function waLink(message, number = WA_NUMBER) {
  return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
}
