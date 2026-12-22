/* Maison Belhomme · maquettes · comportements (JavaScript natif, sans dépendance).
   Chaque fonction est autonome : si un élément manque, elle ne fait rien. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Menu mobile : bouton accessible, fermeture au clavier (Échap). */
  var btn = document.querySelector("[data-menu-btn]");
  var menu = document.getElementById("menu-mobile");
  if (btn && menu) {
    var basculer = function (ouvrir) {
      btn.setAttribute("aria-expanded", ouvrir ? "true" : "false");
      menu.hidden = !ouvrir;
      btn.querySelector("use").setAttribute("href", ouvrir ? "#i-fermer" : "#i-menu");
    };
    btn.addEventListener("click", function () { basculer(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { basculer(false); btn.focus(); }
    });
  }

  /* 2. Couronne : dessinée à la première visite seulement.
     Le texte n'attend jamais l'animation : elle se joue par-dessus un contenu déjà affiché. */
  if (document.querySelector(".couronne[data-anime]") && !reduit) {
    var vue = false;
    try { vue = localStorage.getItem("mb-couronne") === "1"; } catch (e) { /* stockage bloqué : on anime */ }
    if (!vue || /[?&]couronne/.test(location.search)) {
      doc.classList.add("dessin");
      try { localStorage.setItem("mb-couronne", "1"); } catch (e) { /* rien */ }
    }
  }

  /* 3. Barre d'achat mobile : apparaît quand le bouton principal sort de l'écran. */
  var principal = document.getElementById("ajout-principal");
  var barre = document.querySelector("[data-barre-achat]");
  if (principal && barre && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entrees) {
      var e = entrees[0];
      var passe = !e.isIntersecting && e.boundingClientRect.top < 0;
      barre.classList.toggle("est-visible", passe);
      barre.setAttribute("aria-hidden", passe ? "false" : "true");
      barre.querySelectorAll("a, button").forEach(function (el) { el.tabIndex = passe ? 0 : -1; });
    }).observe(principal);
  }

  /* 4. Contenance : met à jour le prix affiché (données de la variante). */
  document.querySelectorAll("[data-contenance] input").forEach(function (input) {
    input.addEventListener("change", function () {
      var cible = document.querySelectorAll("[data-prix-affiche]");
      cible.forEach(function (el) { el.innerHTML = input.getAttribute("data-prix"); });
      var unite = document.querySelector("[data-prix-unite]");
      if (unite) unite.innerHTML = input.getAttribute("data-unite");
    });
  });
})();
