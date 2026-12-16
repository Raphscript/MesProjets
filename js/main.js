/* =========================================================
   LE CROISSANT ROSE — moteur du site
   ---------------------------------------------------------
   Normalement, pas besoin de modifier ce fichier.
   Les textes sont dans js/traductions.js,
   les horaires dans js/horaires.js, la carte dans js/carte.js.

   Astuce démo : ajouter à l'adresse  ?heure=12:30&jour=3
   pour simuler une heure et un jour (3 = mercredi).
   ========================================================= */
(function () {
  "use strict";

  var T = window.TRADUCTIONS;
  var H = window.HORAIRES;
  var CARTE = window.CARTE || [];
  var PHOTOS = window.PHOTOS || {};
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var reduceMotion = root.classList.contains("reduced-motion");
  var lang = "fr";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Outils texte ---------- */
  function get(obj, path) {
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function t(key, vars) {
    var s = get(T[lang], key);
    if (s == null) s = get(T.fr, key);
    if (typeof s !== "string") return s;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Transforme [À COMPLÉTER] / [À CONFIRMER] en étiquette visible.
  function rich(s) {
    return escapeHTML(s).replace(/\[(À COMPLÉTER|À CONFIRMER|texte à valider)\]/g, '<span class="todo">$1</span>');
  }

  /* ---------- Heure de Grasse ---------- */
  function toMin(hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }
  function parisNow() {
    var forced = params.get("heure");
    var forcedDay = params.get("jour");
    var d = new Date();
    var parts = {};
    try {
      new Intl.DateTimeFormat("en-GB", {
        timeZone: H.fuseau, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
    } catch (e) { /* très vieux navigateur : heure locale */ }
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var day = parts.weekday ? days[parts.weekday] : d.getDay();
    var min = parts.hour ? (+parts.hour % 24) * 60 + +parts.minute : d.getHours() * 60 + d.getMinutes();
    if (forced && /^\d{1,2}:\d{2}$/.test(forced)) min = toMin(forced);
    if (forcedDay && /^[0-6]$/.test(forcedDay)) day = +forcedDay;
    var date = "";
    try { date = new Intl.DateTimeFormat("en-CA", { timeZone: H.fuseau, year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
    catch (e) { date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    var forcedDate = params.get("date");
    if (forcedDate && /^\d{4}-\d{2}-\d{2}$/.test(forcedDate)) {
      date = forcedDate;
      if (!forcedDay) day = new Date(forcedDate + "T12:00:00Z").getUTCDay();
    }
    return { day: day, min: min, date: date };
  }
  function addDays(ymd, n) {
    var d = new Date(ymd + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function fermeExceptionnelle(ymd) { return (H.fermetures || []).indexOf(ymd) !== -1; }
  function horairesDu(ymd, day) { return fermeExceptionnelle(ymd) ? null : H.jours[day]; }
  // Produit de saison : affiché jusqu'à sa date « jusquAu » incluse.
  function enSaison(jusqu) { return !jusqu || parisNow().date <= jusqu; }
  function fmtTime(hhmm) {
    var p = hhmm.split(":"), h = +p[0], m = p[1];
    if (lang === "fr") return h + "h" + (m === "00" ? "" : m);
    var suffix = h >= 12 ? " pm" : " am";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + (m === "00" ? "" : ":" + m) + suffix;
  }

  function status() {
    var now = parisNow();
    var today = horairesDu(now.date, now.day);
    var res = { now: now, open: false };
    if (today && now.min >= toMin(today.ouverture) && now.min < toMin(today.fermeture)) {
      res.open = true;
      res.closes = today.fermeture;
      res.soon = toMin(today.fermeture) - now.min <= 30;
      return res;
    }
    if (today && now.min < toMin(today.ouverture)) {
      res.next = { offset: 0, day: now.day, time: today.ouverture };
      return res;
    }
    for (var i = 1; i <= 7; i++) {
      var dd = (now.day + i) % 7, h = horairesDu(addDays(now.date, i), dd);
      if (h) { res.next = { offset: i, day: dd, time: h.ouverture }; break; }
    }
    return res;
  }

  /* ---------- 1. Badge « Ouvert maintenant » ---------- */
  function renderBadge() {
    var el = $("[data-live-badge]");
    if (!el) return;
    var s = status();
    var txt;
    el.classList.remove("is-open", "is-closed", "is-soon");
    if (s.open) {
      el.classList.add(s.soon ? "is-soon" : "is-open");
      txt = "<strong>" + escapeHTML(s.soon ? t("badge.closingSoon") : t("badge.open")) + "</strong> · " +
        escapeHTML(t("badge.closesAt", { heure: fmtTime(s.closes) }));
    } else {
      el.classList.add("is-closed");
      var n = s.next, sub = "";
      if (n) {
        var h = fmtTime(n.time);
        if (n.offset === 0) sub = t("badge.opensToday", { heure: h });
        else if (n.offset === 1) sub = t("badge.opensTomorrow", { heure: h });
        else sub = t("badge.opensOn", { jour: t("jours")[n.day], heure: h });
      }
      txt = "<strong>" + escapeHTML(t("badge.closed")) + "</strong>" + (sub ? " · " + escapeHTML(sub) : "");
    }
    $(".live-badge__text", el).innerHTML = txt;
  }

  /* ---------- 2. « En ce moment » ---------- */
  var nowState = { current: "matin", selected: null };
  function currentMoment() {
    var s = status();
    if (!s.open) return { moment: "matin", closed: true, min: s.now.min };
    var m = s.now.min;
    if (m < toMin(H.moments.midi)) return { moment: "matin", min: m };
    if (m < toMin(H.moments.apresMidi)) return { moment: "midi", min: m };
    return { moment: "apresMidi", min: m };
  }
  function renderNow(animate) {
    var section = $(".now");
    if (!section) return;
    var cur = currentMoment();
    nowState.current = cur.moment;
    var m = nowState.selected || cur.moment;
    var data = t("now.moments." + m);
    section.setAttribute("data-moment", m);

    $$(".now__tabs [role=tab]").forEach(function (b) {
      var on = b.getAttribute("data-moment") === m;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle("is-current", b.getAttribute("data-moment") === cur.moment && !cur.closed);
    });
    var panel = $("#now-panel");
    panel.setAttribute("aria-labelledby", "tab-" + m);

    var content = $(".now__content");
    var fill = function () {
      $(".now__closed").hidden = !(cur.closed && !nowState.selected);
      $("[data-now-tab-label]").textContent = data.tab;
      var words = data.title.split(" & ");
      $("[data-now-title]").innerHTML = words.length === 2
        ? escapeHTML(words[0]) + " &amp; <em>" + escapeHTML(words[1]) + "</em>"
        : escapeHTML(data.title);
      $("[data-now-text]").textContent = data.text;
      $("[data-now-tags]").innerHTML = data.tags.map(function (x) { return "<li>" + escapeHTML(x) + "</li>"; }).join("");
      // Petite horloge : l'heure réelle, ou une heure typique du moment choisi.
      var mins = (nowState.selected && nowState.selected !== cur.moment) || cur.closed
        ? { matin: 8 * 60, midi: 12 * 60 + 30, apresMidi: 16 * 60 }[m] : cur.min;
      var clock = $(".now__clock");
      clock.style.setProperty("--h", ((mins / 60) % 12) * 30 + 180 + "deg");
      clock.style.setProperty("--m", (mins % 60) * 6 + 180 + "deg");
      var photoName = { matin: "cafe", midi: "salades", apresMidi: "terrasse-clients" }[m];
      renderPhoto($("[data-photo-slot]", panel), photoName, "4 / 5", data.title);
    };
    if (animate && !reduceMotion) {
      content.classList.add("is-swapping");
      setTimeout(function () { fill(); content.classList.remove("is-swapping"); }, 260);
    } else fill();
    moveInk();
  }
  function moveInk() {
    var ink = $(".now__tab-ink"), sel = $(".now__tabs [aria-selected=true]");
    if (!ink || !sel) return;
    ink.style.width = sel.offsetWidth + "px";
    ink.style.transform = "translateX(" + sel.offsetLeft + "px)";
  }
  function initTabs() {
    var tabs = $$(".now__tabs [role=tab]");
    tabs.forEach(function (b, i) {
      b.addEventListener("click", function () {
        nowState.selected = b.getAttribute("data-moment");
        renderNow(true);
      });
      b.addEventListener("keydown", function (e) {
        var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (e.key === "Home") dir = -i; if (e.key === "End") dir = tabs.length - 1 - i;
        if (!dir) return;
        e.preventDefault();
        var next = tabs[(i + dir + tabs.length) % tabs.length];
        next.focus(); next.click();
      });
    });
    window.addEventListener("resize", moveInk);
  }

  /* ---------- 3. Photos (ou emplacement élégant) ---------- */
  function renderPhoto(slot, name, ratio, alt) {
    if (!slot) return;
    var current = slot.getAttribute("data-current");
    if (current === name + "|" + lang) return;
    slot.setAttribute("data-current", name + "|" + lang);
    var info = PHOTOS[name];
    var html;
    if (info) {
      var src = "images/" + name;
      html = '<div class="photo" style="--ratio:' + ratio + '"><img src="' + src + '.webp" srcset="' + src + '-800.webp 800w, ' + src +
        '.webp 1600w" sizes="(min-width: 1200px) 40vw, (min-width: 768px) 50vw, 90vw" width="' + info.w + '" height="' + info.h +
        '" alt="' + escapeHTML(alt) + '" loading="lazy" decoding="async"></div>';
    } else {
      html = '<div class="photo" style="--ratio:' + ratio + '"><div class="photo__ph" role="img" aria-label="' + escapeHTML(t("menu.photoSoon") + " : " + alt) + '">' +
        '<svg class="ico" aria-hidden="true"><use href="#ico-camera"/></svg>' +
        '<span class="photo__ph-title" aria-hidden="true">' + escapeHTML(t("menu.photoSoon")) + '</span>' +
        '<span class="photo__ph-file" aria-hidden="true">' + escapeHTML(name) + '.jpg</span></div></div>';
    }
    slot.innerHTML = html;
  }

  /* ---------- 4. La carte ---------- */
  function renderMenu() {
    var grid = $("[data-menu-grid]");
    if (!grid) return;
    grid.innerHTML = CARTE.map(function (cat, i) {
      var items = cat.produits.filter(function (p) { return enSaison(p.jusquAu); }).map(function (p) {
        if (!p.prix) return '<li><span>' + rich(p.nom[lang] || p.nom.fr) + '</span></li>';
        return '<li><span>' + rich(p.nom[lang] || p.nom.fr) + '</span><span class="menu-card__dots" aria-hidden="true"></span>' +
          '<span class="menu-card__price"><span class="sr-only">' + escapeHTML(t("menu.price")) + " : </span>" + rich(p.prix) + "</span></li>";
      }).join("");
      return '<article class="menu-card" data-card>' +
        '<span class="menu-card__glow" aria-hidden="true"></span>' +
        '<div data-card-photo="' + escapeHTML(cat.photo) + '"></div>' +
        '<div class="menu-card__body">' +
        '<span class="menu-card__num" aria-hidden="true">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<h3 class="menu-card__title">' + rich(cat.titre[lang] || cat.titre.fr) + "</h3>" +
        '<p class="menu-card__desc">' + rich(cat.description[lang] || cat.description.fr) + "</p>" +
        '<ul class="menu-card__list">' + items + "</ul></div></article>";
    }).join("");
    $$("[data-card-photo]", grid).forEach(function (slot, i) {
      renderPhoto(slot, slot.getAttribute("data-card-photo"), "4 / 3", CARTE[i].titre[lang] || CARTE[i].titre.fr);
    });
    initCardHover();
    revealCards();
  }
  var cardTriggers = [], cardsShown = false;
  function revealCards() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || !root.classList.contains("anim-ready")) return;
    cardTriggers.forEach(function (tr) { tr.kill(); });
    if (cardsShown) { gsap.set(".menu-card", { opacity: 1 }); return; }
    cardTriggers = ST.batch(".menu-card", {
      start: "top 92%", once: true,
      onEnter: function (batch) {
        cardsShown = true;
        gsap.fromTo(batch, { opacity: 0, y: 60, rotation: function (i) { return i % 2 ? 2 : -2; } },
          { opacity: 1, y: 0, rotation: 0, duration: 1.1, stagger: 0.1, ease: "expo.out", overwrite: true });
      }
    });
  }
  function initCardHover() {
    $$("[data-card]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--gx", e.clientX - r.left + "px");
        card.style.setProperty("--gy", e.clientY - r.top + "px");
      });
    });
  }

  /* ---------- 4 bis. Carte complète des boissons ---------- */
  function renderBoissons() {
    var box = $("[data-carte-boissons]");
    if (!box || !window.CARTE_BOISSONS) return;
    box.innerHTML = window.CARTE_BOISSONS.filter(function (cat) { return enSaison(cat.jusquAu); }).map(function (cat) {
      var note = cat.note ? '<p class="carte-complete__note">' + escapeHTML(cat.note[lang] || cat.note.fr) + "</p>" : "";
      var items = cat.produits.filter(function (p) { return enSaison(p[3]); }).map(function (p) {
        if (!p[2]) return '<li><span>' + escapeHTML(lang === "en" ? p[1] : p[0]) + '</span></li>';
        return '<li><span>' + escapeHTML(lang === "en" ? p[1] : p[0]) + '</span><span class="menu-card__dots" aria-hidden="true"></span><span class="menu-card__price">' + rich(p[2]) + "</span></li>";
      }).join("");
      return '<div class="carte-complete__cat"><h3>' + escapeHTML(cat.titre[lang] || cat.titre.fr) + "</h3>" + note + '<ul class="menu-card__list">' + items + "</ul></div>";
    }).join("");
  }

  /* ---------- 4 ter. Photos de la section « L'adresse » ---------- */
  function renderLieu() {
    $$("[data-lieu-photo]").forEach(function (slot) {
      renderPhoto(slot, slot.getAttribute("data-lieu-photo"), slot.getAttribute("data-ratio"), slot.getAttribute("data-alt-" + lang) || "");
    });
  }

  /* ---------- 5. Tableau des horaires ---------- */
  function renderHours() {
    var body = $("[data-hours-body]");
    if (!body) return;
    var today = parisNow().day;
    var order = [1, 2, 3, 4, 5, 6, 0];
    body.innerHTML = order.map(function (d) {
      var h = H.jours[d];
      var cls = (d === today ? "is-today " : "") + (h ? "" : "is-closed");
      var val = h ? fmtTime(h.ouverture) + " – " + fmtTime(h.fermeture) : t("infos.closed");
      var name = t("jours")[d];
      name = name.charAt(0).toUpperCase() + name.slice(1);
      return '<tr class="' + cls + '"' + (d === today ? ' aria-current="date"' : "") + '><th scope="row"' +
        (d === today ? ' data-today="' + escapeHTML(t("infos.today")) + '"' : "") + ">" + escapeHTML(name) + "</th><td>" + escapeHTML(val) + "</td></tr>";
    }).join("");
    var c = $("[data-hours-confirm]");
    if (c) c.hidden = !H.aConfirmer;
    var note = $("[data-hours-note]");
    if (note) {
      var auj = parisNow().date;
      var aVenir = (H.fermetures || []).filter(function (d) { return d >= auj; }).sort();
      if (aVenir.length) {
        var fmt = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
        var dates = aVenir.map(function (d) { return fmt.format(new Date(d + "T12:00:00Z")); });
        var liste = dates.length > 1 ? dates.slice(0, -1).join(", ") + (lang === "en" ? " and " : " et ") + dates[dates.length - 1] : dates[0];
        note.textContent = t("infos.exceptional", { dates: liste });
        note.hidden = false;
      } else {
        note.hidden = true;
      }
    }
  }

  /* ---------- 6. Langue ---------- */
  function applyLang(l, save) {
    lang = T[l] ? l : "fr";
    root.lang = lang;
    document.title = t("meta.title");
    var md = $('meta[name="description"]');
    if (md) md.setAttribute("content", t("meta.description"));
    $$("[data-i18n]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n"));
      if (typeof v === "string") el.innerHTML = rich(v);
    });
    $$("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        el.setAttribute(p[0], t(p[1]));
      });
    });
    $$(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    $$(".croissant title").forEach(function (el) {
      el.textContent = lang === "fr" ? "Illustration d'un croissant doré" : "Illustration of a golden croissant";
    });
    var n = $("[data-count-to]");
    if (n && !n.hasAttribute("data-counting")) n.textContent = formatNote(4.6);
    renderBadge(); renderNow(false); renderMenu(); renderBoissons(); renderLieu(); renderHours();
    if (save) {
      try { localStorage.setItem("lcr-lang", lang); } catch (e) {}
      var u = new URL(location.href);
      if (lang === "en") u.searchParams.set("lang", "en"); else u.searchParams.delete("lang");
      history.replaceState(null, "", u);
    }
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  function formatNote(v) { return lang === "fr" ? v.toFixed(1).replace(".", ",") : v.toFixed(1); }
  function initialLang() {
    var p = params.get("lang");
    if (p === "en" || p === "fr") return p;
    try { var s = localStorage.getItem("lcr-lang"); if (s) return s; } catch (e) {}
    var isBot = /bot|crawl|spider|lighthouse|preview/i.test(navigator.userAgent);
    var nav = (navigator.language || "fr").toLowerCase();
    return !isBot && nav.indexOf("fr") !== 0 ? "en" : "fr";
  }

  /* ---------- 7. Carte Google (chargée au clic) ---------- */
  function initMap() {
    var btn = $("[data-map-load]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var box = $(".infos__map");
      var f = document.createElement("iframe");
      f.src = "https://www.google.com/maps?q=Le+Croissant+Rose,+24+rue+Jean+Ossola,+06130+Grasse&ll=43.65808,6.92325&z=17&output=embed&hl=" + lang;
      f.title = t("infos.mapTitle");
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.setAttribute("allowfullscreen", "");
      box.appendChild(f);
      f.addEventListener("load", function () { var fa = $("[data-map]"); if (fa) fa.remove(); f.focus(); });
    });
  }

  /* ---------- 8. En-tête, barre mobile ---------- */
  function initChrome() {
    var header = $(".site-header");
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 20); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var bar = $(".mobile-bar"), cta = $(".hero__cta");
    if (bar && cta && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle("is-hidden", entries[0].isIntersecting);
      }, { threshold: 0.1 }).observe(cta);
    }
  }

  /* ---------- 9. Pétales de rose ---------- */
  function initPetals() {
    var box = $(".hero__petals");
    if (!box || reduceMotion) return;
    var n = window.innerWidth < 768 ? 9 : 16;
    var colors = ["#F4C6CF", "#EFA9B8", "#D9577A", "#F7D5DC"];
    var html = "";
    for (var i = 0; i < n; i++) {
      var c = colors[i % colors.length];
      var style = "--x:" + (Math.random() * 100).toFixed(1) + "%;--s:" + (12 + Math.random() * 16).toFixed(0) + "px;--d:" +
        (11 + Math.random() * 10).toFixed(1) + "s;--delay:-" + (Math.random() * 20).toFixed(1) + "s;--drift:" +
        (Math.random() * 160 - 60).toFixed(0) + "px;--r:" + (Math.random() * 540 - 270).toFixed(0) + "deg;--o:" + (0.55 + Math.random() * 0.4).toFixed(2);
      html += '<span class="petal" style="' + style + '"><svg viewBox="-12 -12 24 26"><path fill="' + c +
        '" d="M0 -10 C 9 -10 13 0 1 13 C -1 13 -1 13 -1 13 C -13 0 -9 -10 0 -10 Z"/><path d="M0 -7 C 1 0 1 6 0 11" stroke="#fff" stroke-opacity=".45" stroke-width=".8" fill="none"/></svg></span>';
    }
    box.innerHTML = html;
  }

  /* ---------- 10. Découpe du titre en lettres ---------- */
  function splitTitle() {
    $$("[data-split]").forEach(function (el) {
      var txt = el.textContent;
      el.innerHTML = txt.split("").map(function (ch) { return '<span class="char">' + escapeHTML(ch) + "</span>"; }).join("");
    });
  }

  /* ---------- 11. Animations GSAP ---------- */
  function initAnimations() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || reduceMotion) { root.classList.add("is-static"); finishStatic(); return; }
    if (ST) gsap.registerPlugin(ST);
    root.classList.add("anim-ready");

    // --- Hero : la photo s'ouvre, puis le titre s'assemble ---
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    var chars = $$(".hero__title-art .char");

    tl.fromTo(".hero__photo img", { scale: 1.12, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 2.2, ease: "power2.out" }, 0)
      .fromTo(chars, {
        opacity: 0,
        x: function () { return gsap.utils.random(-70, 70); },
        y: function () { return gsap.utils.random(-90, 90); },
        rotation: function () { return gsap.utils.random(-45, 45); },
        scale: 0.3
      }, { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 1.5, stagger: { each: 0.045, from: "random" } }, 0.25)
      .fromTo(".hero .live-badge", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.9 }, 1.1)
      .fromTo([".hero__eyebrow", ".hero__tagline", ".hero__cta", ".hero__facts"], { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 1.3);

    if (!ST) { gsap.set("[data-reveal], .menu-card", { opacity: 1, y: 0 }); return; }

    // --- Parallaxe douce du hero ---
    gsap.to(".hero__photo img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__title-art", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // --- Barre de progression dorée ---
    gsap.to(".scroll-progress span", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

    // --- Lignes dorées qui se dessinent ---
    $$(".gold-thread path").forEach(function (p) {
      gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, {
        strokeDashoffset: 0, ease: "none",
        scrollTrigger: { trigger: p.closest("svg"), start: "top 95%", end: "bottom 35%", scrub: 0.6 }
      });
    });

    // --- Sections qui se révèlent ---
    $$("[data-reveal]").forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
    revealCards();

    // --- Étoiles et note qui s'animent ---
    var stars = $(".stars"), num = $("[data-count-to]");
    if (stars && num) {
      var o = { v: 0 };
      stars.style.setProperty("--fill", 0);
      ST.create({
        trigger: stars, start: "top 85%", once: true,
        onEnter: function () {
          num.setAttribute("data-counting", "");
          gsap.to(o, {
            v: 4.6, duration: 2, ease: "power3.out",
            onUpdate: function () { num.textContent = formatNote(o.v); stars.style.setProperty("--fill", o.v); },
            onComplete: function () { num.removeAttribute("data-counting"); }
          });
          gsap.fromTo(".stars__row--full svg", { scale: 0.4 }, { scale: 1, duration: 0.9, stagger: 0.12, ease: "back.out(3)" });
        }
      });
    }

    // Recalcule les positions une fois les polices chargées.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); moveInk(); });
  }
  function finishStatic() { /* tout est déjà visible grâce à la classe is-static */ }

  /* ---------- 12. Boutons magnétiques + curseur ---------- */
  function initPointer() {
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || reduceMotion || !window.gsap) return;
    var gsap = window.gsap;

    $$(".magnetic").forEach(function (el) {
      var xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
      var yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * 0.28); yTo(dy * 0.38);
        el.style.setProperty("--mx", e.clientX - r.left + "px");
        el.style.setProperty("--my", e.clientY - r.top + "px");
      });
      el.addEventListener("pointerleave", function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, .4)" });
      });
    });

    var cursor = $(".cursor");
    root.classList.add("has-cursor");
    var dot = $(".cursor__dot"), ring = $(".cursor__ring");
    var dx = gsap.quickTo(dot, "x", { duration: 0.08 }), dy = gsap.quickTo(dot, "y", { duration: 0.08 });
    var rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" }), ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });
    cursor.classList.add("is-hidden");
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      cursor.classList.remove("is-hidden");
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      var interactive = e.target.closest && e.target.closest("a, button, [data-card], [role=tab]");
      cursor.classList.toggle("is-hover", !!interactive);
    }, { passive: true });
    document.addEventListener("pointerleave", function () { cursor.classList.add("is-hidden"); });
  }

  /* ---------- Démarrage ---------- */
  function init() {
    if (!T || !H) { root.classList.add("is-static"); return; }
    splitTitle();
    initTabs();
    lang = initialLang();
    applyLang(lang, false);
    $$(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang"), true); });
    });
    initMap();
    initChrome();
    initPetals();
    initAnimations();
    initPointer();
    // Met à jour le badge et « En ce moment » chaque minute.
    setInterval(function () { renderBadge(); if (!nowState.selected) renderNow(false); }, 60000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
