/* Maison Belhomme · maquette boutique · JavaScript natif, sans dépendance. */
{
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lire = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* stockage bloqué */ } };
  const euros = (n) => n.toLocaleString("fr-FR", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";

  /* Contenus à compléter : cachés par défaut, affichés sur demande. */
  const bascule = $("[data-manques]");
  const voirManques = (oui) => { doc.classList.toggle("manques", oui); if (bascule) bascule.setAttribute("aria-pressed", oui ? "true" : "false"); };
  voirManques(lire("mb-manques") === "1");
  if (bascule) bascule.addEventListener("click", () => { const oui = !doc.classList.contains("manques"); voirManques(oui); ecrire("mb-manques", oui ? "1" : "0"); });

  /* Menu mobile. */
  const menuBtn = $("[data-menu-btn]"), menu = $("#menu");
  if (menuBtn && menu) {
    const ouvrir = (oui) => { menuBtn.setAttribute("aria-expanded", String(oui)); menu.hidden = !oui; $("use", menuBtn).setAttribute("href", oui ? "#i-fermer" : "#i-menu"); };
    menuBtn.addEventListener("click", () => ouvrir(menuBtn.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { ouvrir(false); menuBtn.focus(); } });
  }

  /* Couronne : dessinée à la première visite seulement ; le contenu n’attend jamais. */
  if ($(".couronne[data-anime]") && !reduit && (lire("mb-couronne") !== "1" || /[?&]couronne/.test(location.search))) {
    doc.classList.add("dessin");
    ecrire("mb-couronne", "1");
  }

  /* Filtres par famille : l’état est dans l’adresse (?famille=floral), donc partageable. */
  const filtres = $$("[data-filtre]");
  if (filtres.length) {
    const appliquer = (f, pousser) => {
      filtres.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtre === f)));
      $$(".grille [data-familles]").forEach((c) => { c.hidden = f !== "tous" && !c.dataset.familles.split(" ").includes(f); });
      if (pousser) { const u = new URL(location.href); f === "tous" ? u.searchParams.delete("famille") : u.searchParams.set("famille", f); history.replaceState(null, "", u); }
    };
    filtres.forEach((b) => b.addEventListener("click", () => appliquer(b.dataset.filtre, true)));
    const depart = new URLSearchParams(location.search).get("famille");
    if (depart && filtres.some((b) => b.dataset.filtre === depart)) appliquer(depart, false);
  }

  /* Panier latéral (maquette : rien n’est envoyé). */
  const panier = $("#panier");
  let lignes = [];
  try { lignes = JSON.parse(lire("mb-panier") || "[]").filter((l) => l.img); } catch (e) { lignes = []; }
  const pastille = $("[data-compte]");
  const unePhoto = $('img[src*="assets/photos/"]');
  const dossier = unePhoto ? unePhoto.getAttribute("src").replace(/[^/]*$/, "") : "assets/photos/";
  const rendre = () => {
    const n = lignes.reduce((s, l) => s + l.q, 0);
    if (pastille) { pastille.textContent = n; pastille.toggleAttribute("data-vide", n === 0); }
    const lien = $("[data-ouvrir-panier] .sr-only"); if (lien) lien.textContent = "Panier, " + n + (n > 1 ? " articles" : " article");
    if (!panier) return;
    const corps = $(".panier__corps", panier);
    corps.textContent = "";
    if (!lignes.length) {
      const p = document.createElement("p"); p.className = "panier__vide"; p.textContent = "Votre panier est vide."; corps.append(p);
    }
    lignes.forEach((l, i) => {
      const li = document.createElement("div"); li.className = "ligne";
      const img = document.createElement("img"); img.className = "ligne__img"; img.alt = ""; img.width = 72; img.height = 90;
      img.src = dossier + String(l.img || "").replace(/[^a-z0-9-]/g, "") + ".jpg";
      const info = document.createElement("div");
      const nom = document.createElement("p"); nom.className = "ligne__nom"; nom.textContent = l.nom;
      const ml = document.createElement("p"); ml.className = "ligne__ml"; ml.textContent = l.ml;
      const q = document.createElement("div"); q.className = "qte";
      q.innerHTML = '<button type="button" data-moins aria-label="Retirer un"></button><span></span><button type="button" data-plus aria-label="Ajouter un">+</button>';
      $("[data-moins]", q).textContent = "−"; $("span", q).textContent = l.q;
      $("[data-moins]", q).addEventListener("click", () => { l.q -= 1; if (l.q <= 0) lignes.splice(i, 1); sauver(); });
      $("[data-plus]", q).addEventListener("click", () => { l.q += 1; sauver(); });
      info.append(nom, ml, q);
      const prix = document.createElement("p"); prix.className = "ligne__prix"; prix.textContent = euros(l.prix * l.q);
      li.append(img, info, prix); corps.append(li);
    });
    const total = $("[data-total]", panier); if (total) total.textContent = euros(lignes.reduce((s, l) => s + l.prix * l.q, 0));
  };
  const sauver = () => { ecrire("mb-panier", JSON.stringify(lignes)); rendre(); };
  const ajouter = (d, q = 1) => {
    const ex = lignes.find((l) => l.id === d.id && l.ml === d.ml);
    ex ? (ex.q += q) : lignes.push({ id: d.id, nom: d.nom, ml: d.ml, prix: Number(d.prix), img: d.img, q });
    sauver();
    if (panier && panier.showModal && !panier.open) panier.showModal();
  };
  $$("[data-ajout]").forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault();
    const q = Number(($("[data-qte-valeur]") || {}).textContent || 1);
    ajouter(b.dataset, b.id === "ajout-principal" ? q : 1);
    b.classList.add("ok"); setTimeout(() => b.classList.remove("ok"), 900);
  }));
  $$("[data-ouvrir-panier]").forEach((a) => a.addEventListener("click", (e) => { if (panier && panier.showModal) { e.preventDefault(); panier.showModal(); } }));
  if (panier) {
    $("[data-fermer]", panier).addEventListener("click", () => panier.close());
    panier.addEventListener("click", (e) => { if (e.target === panier) panier.close(); });
  }
  rendre();

  /* Fiche : contenance, quantité, galerie, barre d’achat mobile. */
  $$("[data-format]").forEach((r) => r.addEventListener("change", () => {
    $$("[data-prix-affiche]").forEach((el) => { el.textContent = euros(Number(r.dataset.prix)); });
    $$("[data-unite]").forEach((el) => { el.textContent = r.dataset.unite; });
    $$("[data-ml-affiche]").forEach((el) => { el.textContent = r.value; });
    $$("#ajout-principal, [data-barre] [data-ajout]").forEach((b) => { b.dataset.prix = r.dataset.prix; b.dataset.ml = r.value; });
  }));
  const qv = $("[data-qte-valeur]");
  if (qv) {
    $("[data-qte-moins]").addEventListener("click", () => { qv.textContent = Math.max(1, Number(qv.textContent) - 1); });
    $("[data-qte-plus]").addEventListener("click", () => { qv.textContent = Math.min(9, Number(qv.textContent) + 1); });
  }
  const piste = $(".galerie__piste");
  if (piste) {
    const marques = $$("[data-vue]");
    const actif = (i) => marques.forEach((m) => m.setAttribute("aria-current", String(Number(m.dataset.vue) === i)));
    marques.forEach((m) => m.addEventListener("click", () => { piste.children[Number(m.dataset.vue)].scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "nearest", inline: "start" }); actif(Number(m.dataset.vue)); }));
    piste.addEventListener("scroll", () => actif(Math.round(piste.scrollLeft / piste.clientWidth)), { passive: true });
    piste.addEventListener("keydown", (e) => {
      const i = Math.round(piste.scrollLeft / piste.clientWidth);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const j = Math.min(piste.children.length - 1, Math.max(0, i + (e.key === "ArrowRight" ? 1 : -1))); piste.children[j].scrollIntoView({ block: "nearest", inline: "start" }); actif(j); }
    });
  }
  const principal = $("#ajout-principal"), barre = $("[data-barre]");
  if (principal && barre && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(([e]) => {
      const passe = !e.isIntersecting && e.boundingClientRect.top < 0;
      barre.classList.toggle("visible", passe);
      barre.inert = !passe;
    });
    barre.inert = true;
    obs.observe(principal);
  }
}
