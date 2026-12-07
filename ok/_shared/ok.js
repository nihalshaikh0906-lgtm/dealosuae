/* Shared engine for the OK Group demo sites: opening animation, EN/FR, scroll effects, 5-question enquiry. */
(function () {
  var d = document, b = d.body, root = d.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Opening animation */
  var ld = d.getElementById("ld");
  var dur = reduce ? 600 : +(ld && ld.dataset.dur || 4800);
  function open() { if (b.classList.contains("ready")) return; b.classList.add("ready"); setTimeout(function () { ld && ld.remove(); }, 1200); splitIn(); }
  if (ld) { ld.addEventListener("click", open); setTimeout(open, dur); var sk = ld.querySelector(".skip"); sk && sk.addEventListener("click", open); } else b.classList.add("ready");

  /* Language */
  var lang = "en";
  try { lang = localStorage.getItem("oklang") || "en"; } catch (e) {}
  function setLang(l) {
    lang = l; root.lang = l;
    d.querySelectorAll("[data-fr]").forEach(function (el) {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = l === "fr" ? el.dataset.fr : el.dataset.en;
    });
    d.querySelectorAll("[data-fr-ph]").forEach(function (el) {
      if (el.dataset.enPh === undefined) el.dataset.enPh = el.placeholder;
      el.placeholder = l === "fr" ? el.dataset.frPh : el.dataset.enPh;
    });
    d.querySelectorAll(".lang b").forEach(function (x) { x.classList.toggle("on", x.dataset.l === l); });
    try { localStorage.setItem("oklang", l); } catch (e) {}
    if (window.__cf) window.__cf.render();
  }
  d.querySelectorAll(".lang").forEach(function (btn) { btn.addEventListener("click", function () { setLang(lang === "en" ? "fr" : "en"); }); });
  setLang(lang);

  /* Split headline letters */
  function splitIn() {
    d.querySelectorAll(".split").forEach(function (el) {
      if (el.dataset.done) return; el.dataset.done = 1;
      var i = 0;
      el.querySelectorAll(".w").forEach(function (w) { w.style.setProperty("--i", i++); });
    });
  }

  /* Reveal on scroll */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  d.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });

  /* Counters */
  var co = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      var el = e.target, to = +el.dataset.count, t0 = performance.now();
      (function tick(t) { var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(tick); })(t0);
    });
  }, { threshold: 0.5 });
  d.querySelectorAll("[data-count]").forEach(function (el) { co.observe(el); });

  /* Parallax, progress, sticky horizontal rails */
  var par = d.querySelectorAll("[data-par]"), rails = d.querySelectorAll(".hs"), bar = d.getElementById("pg"), nav = d.querySelector(".nav");
  function onScroll() {
    var y = scrollY, h = innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (y / Math.max(1, root.scrollHeight - h)) + ")";
    if (nav) nav.classList.toggle("solid", y > 40);
    if (reduce) return;
    par.forEach(function (el) { var r = el.getBoundingClientRect(); el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - h / 2) * -(+el.dataset.par)) + "px,0)"; });
    rails.forEach(function (s) {
      var track = s.querySelector(".track"), r = s.getBoundingClientRect();
      var max = track.scrollWidth - innerWidth + 64, p = Math.min(1, Math.max(0, -r.top / (s.offsetHeight - h)));
      track.style.transform = "translate3d(" + (-max * p) + "px,0,0)";
    });
  }
  function sizeRails() { rails.forEach(function (s) { var t = s.querySelector(".track"); s.style.height = (t.scrollWidth - innerWidth + h0()) + "px"; }); }
  function h0() { return innerHeight; }
  if (!reduce && innerWidth > 760) { sizeRails(); addEventListener("resize", sizeRails); } else rails.forEach(function (s) { s.classList.add("flat"); });
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Tilt cards */
  if (!reduce && matchMedia("(hover:hover)").matches) d.querySelectorAll(".tilt").forEach(function (c) {
    c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = "perspective(900px) rotateY(" + x * 8 + "deg) rotateX(" + -y * 8 + "deg) translateY(-4px)"; });
    c.addEventListener("mouseleave", function () { c.style.transform = ""; });
  });

  /* Mobile menu */
  var mb = d.querySelector(".mbtn"); mb && mb.addEventListener("click", function () { b.classList.toggle("menu"); });
  d.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { b.classList.remove("menu"); }); });

  /* Filters (group listing) */
  d.querySelectorAll("[data-filter]").forEach(function (f) {
    f.addEventListener("click", function () {
      d.querySelectorAll("[data-filter]").forEach(function (x) { x.classList.toggle("on", x === f); });
      var v = f.dataset.filter;
      d.querySelectorAll("[data-cat]").forEach(function (c, i) {
        var show = v === "all" || c.dataset.cat.indexOf(v) > -1;
        c.classList.toggle("hide", !show);
        if (show) { c.classList.remove("in"); c.style.setProperty("--d", (i % 6) * 60 + "ms"); requestAnimationFrame(function () { c.classList.add("in"); }); }
      });
    });
  });

  /* 5-question enquiry, sent on WhatsApp */
  var cfEl = d.getElementById("cf"), cfData = d.getElementById("cfdata");
  if (cfEl && cfData) {
    var Q = JSON.parse(cfData.textContent), ans = {}, step = 0, wa = cfEl.dataset.wa, brand = cfEl.dataset.brand;
    function L(o) { return typeof o === "string" ? o : (o[lang] || o.en); }
    function render() {
      var total = Q.length + 1, h = '<div class="cf-top"><span>' + (step + 1) + " / " + total + '</span><i style="--p:' + ((step + 1) / total) + '"></i></div>';
      if (step < Q.length) {
        var q = Q[step];
        h += '<h3 class="cf-q">' + L(q.q) + "</h3>" + (q.hint ? '<p class="cf-h">' + L(q.hint) + "</p>" : "") + '<div class="chips">';
        q.o.forEach(function (o, i) { var on = q.multi ? (ans[step] || []).indexOf(i) > -1 : ans[step] === i; h += '<button type="button" class="chip' + (on ? " on" : "") + '" data-i="' + i + '">' + L(o) + "</button>"; });
        h += '</div><div class="cf-nav">' + (step ? '<button type="button" class="cf-back">' + (lang === "fr" ? "Retour" : "Back") + "</button>" : "<span></span>") +
          '<button type="button" class="btn cf-next"' + (ans[step] === undefined || (q.multi && !ans[step].length) ? " disabled" : "") + ">" + (lang === "fr" ? "Continuer" : "Continue") + " →</button></div>";
      } else {
        h += '<h3 class="cf-q">' + (lang === "fr" ? "Où pouvons-nous vous répondre ?" : "Where can we reply?") + '</h3><div class="fields"><label><span>' + (lang === "fr" ? "Votre nom" : "Your name") + '</span><input id="cfn" autocomplete="name" required></label><label><span>' + (lang === "fr" ? "Téléphone / WhatsApp" : "Phone / WhatsApp") + '</span><input id="cfp" type="tel" autocomplete="tel" required placeholder="+243 …"></label></div><p class="cf-err" id="cfe" role="alert"></p><div class="cf-nav"><button type="button" class="cf-back">' + (lang === "fr" ? "Retour" : "Back") + '</button><button type="button" class="btn cf-send">' + (lang === "fr" ? "Envoyer sur WhatsApp" : "Send on WhatsApp") + "</button></div>";
      }
      cfEl.innerHTML = h;
      cfEl.querySelectorAll(".chip").forEach(function (c) {
        c.onclick = function () {
          var i = +c.dataset.i, q = Q[step];
          if (q.multi) { var a = ans[step] || []; var k = a.indexOf(i); k > -1 ? a.splice(k, 1) : a.push(i); ans[step] = a; render(); }
          else { ans[step] = i; step++; render(); }
        };
      });
      var nx = cfEl.querySelector(".cf-next"); nx && (nx.onclick = function () { step++; render(); });
      var bk = cfEl.querySelector(".cf-back"); bk && (bk.onclick = function () { step--; render(); });
      var sd = cfEl.querySelector(".cf-send"); sd && (sd.onclick = function () {
        var n = d.getElementById("cfn").value.trim(), p = d.getElementById("cfp").value.trim(), e = d.getElementById("cfe");
        if (n.length < 2 || p.replace(/\D/g, "").length < 7) { e.textContent = lang === "fr" ? "Indiquez votre nom et un numéro valide." : "Please add your name and a valid number."; return; }
        var msg = "Hello " + brand + ",\n\n";
        Q.forEach(function (q, i) { var a = ans[i]; msg += "• " + q.q.en + " " + (q.multi ? a.map(function (j) { return q.o[j].en; }).join(", ") : q.o[a].en) + "\n"; });
        msg += "\nName: " + n + "\nPhone: " + p;
        window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
        cfEl.innerHTML = '<div class="cf-done"><h3>' + (lang === "fr" ? "Merci, " : "Thank you, ") + n.split(" ")[0] + '.</h3><p>' + (lang === "fr" ? "WhatsApp s’est ouvert avec votre message. Appuyez sur envoyer et nous vous répondrons aujourd’hui." : "WhatsApp opened with your message. Tap send and we will reply today.") + "</p></div>";
      });
    }
    window.__cf = { render: render }; render();
  }
})();
