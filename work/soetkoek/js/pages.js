
(function () {
  "use strict";
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  var items = $$(".item");
  if (items.length) {
    var shots = $$(".shot__img"), price = $("#shotPrice"), unit = $("#shotUnit"), tag = $(".shot__tag");
    var on = function (item) {
      if (item.classList.contains("is-on")) return;
      items.forEach(function (i) { i.classList.toggle("is-on", i === item); });
      shots.forEach(function (s) { s.classList.toggle("is-on", s.dataset.bake === item.dataset.bake); });
      price.textContent = item.dataset.price;
      unit.textContent = item.dataset.unit;
      tag.classList.remove("bump"); void tag.offsetWidth; tag.classList.add("bump");
    };
    items.forEach(function (item) {
      item.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") on(item); });
      item.addEventListener("focusin", function () { on(item); });
    });
  }

  var dawn = $(".dawn");
  if (dawn && "IntersectionObserver" in window) {
    var time = $("#dawnTime");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        dawn.dataset.sky = t.dataset.sky;
        if (time.textContent !== t.dataset.time) {
          time.textContent = t.dataset.time;
          time.classList.remove("tick"); void time.offsetWidth; time.classList.add("tick");
        }
      });
    }, { rootMargin: "-48% 0px -48% 0px" });
    $$(".dawn__intro, .beat").forEach(function (el) { io.observe(el); });
  }

  var sign = $("#sign");
  if (sign && window.Intl) {
    var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var parts = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Johannesburg", weekday: "short", hour: "numeric", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var d = DAYS.indexOf(parts.weekday), h = parseInt(parts.hour, 10);
    var openDay = d >= 2 && d <= 6, isOpen = openDay && h >= 7 && h < 14;
    var line;
    if (isOpen) line = "Until 2pm today";
    else if (openDay && h < 7) line = "Opens at 7am today";
    else if (d >= 1 && d <= 5) line = "Opens tomorrow at 7am";
    else line = "Opens Tuesday at 7am";
    $("#signWord").textContent = isOpen ? "Open" : "Closed";
    $("#signLine").textContent = line;
    sign.classList.add(isOpen ? "is-open" : "is-closed");
    $$(".hours [data-days]").forEach(function (row) {
      row.classList.toggle("is-today", row.dataset.days.split(",").indexOf(String(d)) > -1);
    });
  }
})();
