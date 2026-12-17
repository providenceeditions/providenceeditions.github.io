/* LUMIÈRE : moteur d'animation de la librairie. Décoratif uniquement : s'il échoue, tout reste visible et l'achat fonctionne. */
(() => {
  "use strict";
  const D = document, H = D.documentElement, actif = H.classList.contains("mvt"), $ = (s, r = D) => [...r.querySelectorAll(s)];
  const FL = '<span class="fl" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></span>';
  /* Dégradés peints une fois sur de très petites toiles, agrandies par la carte graphique */
  const toile = (n, f) => { const c = D.createElement("canvas"); c.width = c.height = n; c.setAttribute("aria-hidden", "true"); const x = c.getContext("2d"); f(x, n); x.fillRect(0, 0, n, n); return c; };
  const lueur = (rvb, a) => toile(96, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(${rvb},${a * (1 - i / 8)})`); x.fillStyle = g; });
  const ruban = l => toile(160, (x, n) => { if (!x.createConicGradient) { x.fillStyle = l[0][1]; return; } const g = x.createConicGradient(0, n / 2, n / 2); l.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; });
  const B = "#1450D2", J = "#FFC928", O = "#FF8500", C = "#35C4F0", P = "#DCE7FF";
  const PETITS = ".carte,.lo-item,.carte-video,.aide-livre,.aide-offre,.paiement-livre,.video-fin,.merci-livres,.entete";

  function boutons(r = D) {
    $(".btn-principal", r).forEach(b => {
      if (b.closest(PETITS)) { if (!b.style.getPropertyValue("--k")) b.style.setProperty("--k", Math.floor(Math.random() * 6)); return; }
      if (b.getAttribute("aria-busy") === "true" || b.querySelector(".tour")) return;
      const t = ruban([[0, B], [.46, B], [.6, C], [.74, J], [.86, O], [.96, B], [1, B]]); t.className = "tour";
      const f = D.createElement("span"); f.className = "fond"; f.setAttribute("aria-hidden", "true"); b.prepend(t, f);
      if (b.classList.contains("btn-appel")) b.insertAdjacentHTML("beforeend", FL);
      b.classList.add("btn-lum");
    });
  }
  const veille = "IntersectionObserver" in window ? new IntersectionObserver(l => {
    /* Section quittée : le navigateur ne la calcule plus, mais garde sa hauteur exacte */
    const h = l.map(x => { if (x.isIntersecting || x.target.parentElement !== vue || x.target.classList.contains("repos")) return 0; const c = getComputedStyle(x.target); return x.target.offsetHeight - ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce((t, k) => t + parseFloat(c[k]), 0); });
    l.forEach((x, i) => { x.target.classList.toggle("dort", !x.isIntersecting); if (h[i]) { x.target.style.containIntrinsicSize = "auto " + h[i] + "px"; x.target.classList.add("repos"); } });
  }, { rootMargin: "120px 0px" }) : null;
  const vue = D.getElementById("vue"); let largeur = innerWidth;
  addEventListener("resize", () => { if (innerWidth === largeur) return; largeur = innerWidth; $(".repos").forEach(x => { x.classList.remove("repos"); x.style.containIntrinsicSize = ""; }); });
  function lumieres(r) {
    const tete = r.id === "vue" && r.querySelector(":scope>section"); if (tete && !tete.matches(".fond-bleu")) tete.dataset.aurore = "";
    $(".hero,.fiche,.collection,.pied-appel,[data-aurore]", r).forEach(s => { if (s.querySelector(":scope>.aurore")) return; s.classList.add("scene"); const d = D.createElement("div"); d.className = "aurore"; d.setAttribute("aria-hidden", "true");
      d.append(lueur("20,80,210", .26), lueur("8,164,214", .3), lueur("255,201,40", .32), lueur("255,133,0", .17)); s.prepend(d); });
    $(".assistant", r).forEach(a => { if (a.parentElement.classList.contains("cadre-lum")) return; const c = D.createElement("div"), n = D.createElement("div"); c.className = "cadre-lum"; n.className = "anneau"; n.setAttribute("aria-hidden", "true"); n.append(ruban([[0, P], [.5, P], [.64, B], [.76, C], [.87, J], [.95, O], [1, P]])); a.before(c); c.append(n, a); c.style.marginBottom = "28px"; });
  }

  /* Textes */
  const origine = new WeakMap();
  const rendre = el => { if (origine.has(el)) { el.innerHTML = origine.get(el); origine.delete(el); el.removeAttribute("aria-label"); } };
  const span = (c, t) => { const s = D.createElement("span"); if (c) s.className = c; if (t) s.textContent = t; return s; };
  const decouper = (el, fab) => { if (origine.has(el)) return; origine.set(el, el.innerHTML); if (/^H\d$/.test(el.tagName)) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    const w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode); let i = 0;
    l.forEach(n => { const f = D.createDocumentFragment(); n.textContent.split(/([ \n]+)/).forEach(m => { if (m) f.append(/^[ \n]+$/.test(m) ? " " : fab(m, i++)); }); n.replaceWith(f); });
    el.style.setProperty("--n", i); if (/^H\d$/.test(el.tagName)) [...el.children].forEach(c => c.setAttribute("aria-hidden", "true")); };
  const lettres = el => decouper(el, m => { const s = span("mot"); [...m].forEach(c => s.append(span("lt", c))); return s; });
  const mots = el => decouper(el, (m, i) => { const o = span("masque"), s = span("", m); s.style.setProperty("--i", i); o.append(s); return o; });
  const ecrire = el => { const L = $(".lt", el), c = span("curseur-e"), pas = Math.max(16, Math.min(42, 1400 / L.length)); let n = 0, t0 = 0; c.setAttribute("aria-hidden", "true");
    const tic = t => { if (!origine.has(el) || !el.isConnected) return; t0 = t0 || t; const v = Math.min(L.length, Math.floor((t - t0) / pas) + 1); while (n < v) L[n++].classList.add("on"); if (n) L[n - 1].after(c); n < L.length ? requestAnimationFrame(tic) : setTimeout(() => rendre(el), 1400); }; requestAnimationFrame(tic); };
  const voir = e => {
    if (e.hasAttribute("data-app")) { e.classList.add("on"); const ic = $(".pe-ico,.et-ico,.pico", e); ic.forEach(i => { $("svg *", i).forEach(p => { if (p.getAttribute("fill") !== "currentColor") p.setAttribute("pathLength", "1"); }); if (!i.matches(".pico")) i.classList.add("trace"); }); setTimeout(() => { e.removeAttribute("data-app"); e.classList.remove("on"); ic.forEach(i => i.classList.remove("trace")); }, 1900); }
    else if (e._ecrit) ecrire(e); else { e.classList.add("est-vu"); setTimeout(() => { rendre(e); e.classList.remove("est-vu"); }, 2600); }
  };
  const oeil = "IntersectionObserver" in window ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { oeil.unobserve(x.target); voir(x.target); } }), { threshold: .06, rootMargin: "0px 0px -6% 0px" }) : null;

  function apparitions(r, tete) {
    const poser = (sel, a) => $(sel, r).forEach(e => { if (e._fait || e.hasAttribute("data-app") || e.closest("[data-app]") || e.closest(".defileur,dialog")) return; e.classList.remove("revele"); e.setAttribute("data-app", a); e.style.setProperty("--d", Math.max(0, [...e.parentElement.children].indexOf(e)) % 4); oeil.observe(e); });
    $(".hero h1,.collection h2,.auteur-bande h2,.pied-appel h2", r).forEach(h => { if (!h._fait) { h._fait = h._ecrit = true; lettres(h); oeil.observe(h); } });
    $("h1,.section-tete h2,.bv-tete h2,.bloc>h2,.note-editeur h2,.mf-grand,.pied-editeur h2,.panneau h2", r).forEach(h => { if (h._fait || h.closest("#merci,dialog,[data-app]")) return; h._fait = true; mots(h); oeil.observe(h); });
    poser(".hero-lead,.h-acte,.atouts-bande li,.mf-texte,.section-tete .chapeau,.chapeau,.carte,.etape,.lot,.offre-ensemble,.ne-reperes li,.fiche-contact,.faq details,.confiance li,.carte-video,.offre,.pour,.infos,.reco>a,.partage,.pe-services li,.page-texte>*,.points li,.bandes li,.art", "haut");
    poser(".cadre-lum,.note-editeur:not(.court),.citation", "haut"); poser(".cles li", "gauche"); poser(".portrait", "gauche"); poser(".pe-visuels", "droite");
    poser(".fonctions span,.mini-galerie img,.galerie img,.mur", "zoom");
  }
  const reparer = e => { console.error(e); $("[data-app]").forEach(x => x.removeAttribute("data-app")); $(".lt").forEach(x => x.classList.add("on")); $(".masque>span").forEach(x => { x.style.transform = "none"; }); };
  let deja = false, attente = 0;
  function page() {
    try {
      boutons(vue); lumieres(vue); $(":scope>section,.carte,.lot", vue).forEach(s => veille && veille.observe(s));
      if (!actif || !oeil) { deja = true; return; }
      if (deja) { vue.classList.remove("change"); void vue.offsetWidth; vue.classList.add("change"); setTimeout(() => vue.classList.remove("change"), 600); apparitions(vue); }
      else { const t = H.classList.contains("ouvre") ? Math.max(0, 1000 - performance.now()) : 0; setTimeout(() => { try { apparitions(vue); } catch (e) { reparer(e); } }, t); }
      deja = true;
    } catch (e) { reparer(e); }
  }
  /* Contenus ajoutés ensuite : filtres, assistant, fenêtre d'achat, remise des livres */
  const guetteur = new MutationObserver(() => { if (!attente) attente = requestAnimationFrame(() => { attente = 0; try { boutons(); $("#grille>.carte").forEach(x => veille && veille.observe(x)); } catch (e) { reparer(e); } }); });
  [vue, D.getElementById("achat"), D.getElementById("lecteur")].forEach(z => z && guetteur.observe(z, { childList: true, subtree: true }));
  const pied = D.querySelector(".pied-page");
  try { boutons(); if (pied) { lumieres(pied); [".pied-appel", ".pied-editeur"].forEach(s => { const z = pied.querySelector(s); if (z && veille) veille.observe(z); });
    const pe = D.getElementById("pied-editeur"), faire = () => { boutons(pe); if (actif && oeil) apparitions(pe); }; new MutationObserver((l, o) => { o.disconnect(); faire(); }).observe(pe, { childList: true });
    if (actif && oeil) apparitions(pied.querySelector(".pied-appel")); } } catch (e) { reparer(e); }

  D.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".btn"); if (!b || !actif) return; const r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); b.classList.remove("touche"); void b.offsetWidth; b.classList.add("touche"); setTimeout(() => b.classList.remove("touche"), 700); });
  if (actif) {
    setTimeout(() => { H.classList.remove("ouvre"); const o = D.querySelector(".ouverture"); if (o) o.remove(); }, 2600);
    const p = D.createElement("div"); p.className = "progres"; p.setAttribute("aria-hidden", "true"); D.body.append(p); let w = 0;
    addEventListener("scroll", () => { if (w) return; w = requestAnimationFrame(() => { w = 0; p.style.transform = `scaleX(${H.scrollTop / Math.max(1, H.scrollHeight - H.clientHeight)})`; }); }, { passive: true });
  }
  window.Lumiere = { page };
})();
