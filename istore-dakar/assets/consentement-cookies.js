/* iStore Tech : consentement aux cookies, ecrit a la main, zero dependance.
   Aucun cookie non essentiel, aucun script de mesure ou de marketing ne se
   declenche avant un choix explicite du visiteur.

   Etat du site au moment de l'ecriture : il n'existe AUCUN cookie de mesure
   d'audience ni de marketing. Les seules donnees stockees sont fonctionnelles
   (panier, favoris, theme) et strictement necessaires. Les deux categories non
   essentielles sont donc pretes mais vides : le jour ou une analytics est
   ajoutee, on la declare dans REGISTRE_SCRIPTS / REGISTRE_COOKIES et elle sera
   gatee automatiquement, sans toucher a ce moteur. */
(function(){
"use strict";

/* ---------------------------------------------------------------- reglages */

// A incrementer des que le contenu de la politique change de fond : un numero
// different force le bandeau a reapparaitre pour recueillir un nouveau choix.
var VERSION_POLITIQUE = "2026-09-17";

var CLE_COOKIE  = "istore_consentement";   // cookie premier niveau
var CLE_MIROIR  = "istore_consentement";   // miroir localStorage (meme nom)
var DUREE_MOIS  = 6;

// Les categories. « necessaires » est toujours vrai et non desactivable.
var CATEGORIES = [
  { cle:"necessaires", titre:"Strictement necessaires",
    desc:"Indispensables au fonctionnement du site : memoriser ton panier, tes favoris et le theme choisi. Sans eux, la boutique ne marche pas. Ils ne servent a rien d'autre et ne partent sur aucun serveur.",
    obligatoire:true },
  { cle:"mesure-audience", titre:"Mesure d'audience",
    desc:"Compter les visites pour comprendre ce qui interesse, de facon anonyme. Aucun outil de ce type n'est actif aujourd'hui : la case est prete pour l'avenir.",
    obligatoire:false },
  { cle:"marketing", titre:"Marketing",
    desc:"Mesurer l'efficacite des publicites et proposer des offres pertinentes. Aucun outil de ce type n'est actif aujourd'hui.",
    obligatoire:false }
];

// Cookies/cles a supprimer quand une categorie est refusee ou retiree.
// Vides aujourd'hui pour audience et marketing (rien n'est pose). On y met des
// noms exacts ou des prefixes (ex. "_ga") quand un outil est ajoute.
var REGISTRE_COOKIES = {
  "mesure-audience": [],   // ex. plus tard : ["_ga", "_gid", "_ga_XXXX"]
  "marketing":       []    // ex. plus tard : ["_fbp", "_fbc"]
};

/* ---------------------------------------------------------------- stockage */

function maintenantISO(){ return new Date().toISOString(); }

function nouvelId(){
  try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(e){}
  return "c-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2,10);
}

function ecrireCookie(nom, valeur, mois){
  var d = new Date();
  d.setTime(d.getTime() + mois*30*24*60*60*1000);
  var secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = nom + "=" + encodeURIComponent(valeur) +
    "; Expires=" + d.toUTCString() + "; Path=/; SameSite=Lax" + secure;
}

function lireCookie(nom){
  var parts = document.cookie ? document.cookie.split("; ") : [];
  for (var i=0;i<parts.length;i++){
    var p = parts[i].split("=");
    if (p[0] === nom) { try { return decodeURIComponent(p.slice(1).join("=")); } catch(e){ return null; } }
  }
  return null;
}

// Sauvegarde le choix : cookie premier niveau + miroir localStorage.
function sauverConsentement(etat){
  var brut = JSON.stringify(etat);
  ecrireCookie(CLE_COOKIE, brut, DUREE_MOIS);
  try { localStorage.setItem(CLE_MIROIR, brut); } catch(e){}
}

// Relit le choix, cookie d'abord puis miroir. null si aucun choix valable.
function lireConsentement(){
  var brut = lireCookie(CLE_COOKIE);
  if (!brut){ try { brut = localStorage.getItem(CLE_MIROIR); } catch(e){} }
  if (!brut) return null;
  try {
    var etat = JSON.parse(brut);
    if (!etat || etat.version !== VERSION_POLITIQUE) return null;  // version changee : on redemande
    return etat;
  } catch(e){ return null; }
}

/* --------------------------------------------------- suppression de cookies */

// Supprime reellement les cookies d'une categorie, sur le domaine courant et le
// domaine parent (utile si un sous-domaine a pose un cookie de tracking).
function supprimerCookiesCategorie(categorie){
  var noms = REGISTRE_COOKIES[categorie] || [];
  var hote = location.hostname;
  var parent = hote.replace(/^[^.]+\./, "");      // sous.domaine.tld -> domaine.tld
  var domaines = [null, hote, "." + hote];
  if (parent && parent !== hote){ domaines.push(parent, "." + parent); }

  var existants = document.cookie ? document.cookie.split("; ").map(function(c){ return c.split("=")[0]; }) : [];
  existants.forEach(function(nom){
    var vise = noms.some(function(motif){ return nom === motif || nom.indexOf(motif) === 0; });
    if (!vise) return;
    domaines.forEach(function(dom){
      var base = nom + "=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/";
      document.cookie = dom ? base + "; Domain=" + dom : base;
    });
  });
}

/* ------------------------------------------------ activation des scripts gates */

// Un script non essentiel s'ecrit :
//   <script type="text/plain" data-categorie="mesure-audience" src="..."></script>
// Il ne s'execute pas tant que la categorie n'est pas accordee. Ici on le
// remplace par un vrai <script> une fois le consentement donne.
function activerScripts(categoriesAccordees){
  var gates = document.querySelectorAll('script[type="text/plain"][data-categorie]');
  Array.prototype.forEach.call(gates, function(vieux){
    var cat = vieux.getAttribute("data-categorie");
    if (categoriesAccordees.indexOf(cat) === -1) return;
    if (vieux.dataset.actif === "1") return;
    var neuf = document.createElement("script");
    for (var i=0;i<vieux.attributes.length;i++){
      var a = vieux.attributes[i];
      if (a.name === "type" || a.name === "data-categorie") continue;
      neuf.setAttribute(a.name, a.value);
    }
    neuf.type = "text/javascript";
    if (!vieux.src && vieux.textContent) neuf.textContent = vieux.textContent;
    vieux.parentNode.insertBefore(neuf, vieux.nextSibling);
    vieux.dataset.actif = "1";
  });
}

/* ---------------------------------------------------- application d'un etat */

var etatCourant = null;

function categoriesAccordees(etat){
  var out = [];
  CATEGORIES.forEach(function(c){
    if (c.obligatoire || (etat.categories && etat.categories[c.cle])) out.push(c.cle);
  });
  return out;
}

function appliquer(etat){
  etatCourant = etat;
  var accordees = categoriesAccordees(etat);

  // Supprime les cookies des categories refusees, tout de suite.
  CATEGORIES.forEach(function(c){
    if (!c.obligatoire && accordees.indexOf(c.cle) === -1) supprimerCookiesCategorie(c.cle);
  });

  activerScripts(accordees);

  // Previent les autres modules du site.
  var detail = {};
  CATEGORIES.forEach(function(c){ detail[c.cle] = accordees.indexOf(c.cle) !== -1; });
  document.dispatchEvent(new CustomEvent("consentement:modifie", { detail:detail }));

  journaliser(etat);   // optionnel, non bloquant
}

// Helper public : consentementAccorde('marketing') -> booleen.
function consentementAccorde(categorie){
  if (!etatCourant) return categorie === "necessaires";
  return categoriesAccordees(etatCourant).indexOf(categorie) !== -1;
}

/* ---------------------------------------- journalisation optionnelle (Supabase) */

// Non branchee par defaut : le site n'a pas de backend. Si un jour tu ajoutes
// Supabase, expose l'URL et la cle publique et decommente. L'appel reste non
// bloquant et tolerant a l'echec : un consentement enregistre localement ne
// depend jamais du reseau.
function journaliser(etat){
  var cfg = window.CONSENTEMENT_JOURNAL;   // { url, cle } a definir toi-meme
  if (!cfg || !cfg.url) return;
  try {
    fetch(cfg.url, {
      method:"POST",
      headers:{ "Content-Type":"application/json", "apikey":cfg.cle||"", "Authorization":"Bearer "+(cfg.cle||"") },
      body:JSON.stringify({
        consentement_id:etat.id, version:etat.version, date:etat.date,
        categories:etat.categories, agent:navigator.userAgent
      }),
      keepalive:true
    }).catch(function(){});
  } catch(e){}
}

/* ------------------------------------------------------------ construction UI */

var fond = null;         // fond de la modale
var modale = null;
var bandeau = null;
var focusAvant = null;   // element a re-focaliser a la fermeture

function el(tag, cls, html){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

function etatParDefaut(){
  var cats = {};
  CATEGORIES.forEach(function(c){ cats[c.cle] = !!c.obligatoire; });   // rien de coche sauf necessaires
  return cats;
}

function enregistrer(cats){
  var etat = { version:VERSION_POLITIQUE, date:maintenantISO(), id:nouvelId(), categories:cats };
  sauverConsentement(etat);
  appliquer(etat);
}

/* ----- bandeau premier niveau ----- */

function afficherBandeau(){
  if (bandeau) return;
  focusAvant = document.activeElement;

  bandeau = el("section", "cc-bandeau");
  bandeau.setAttribute("role", "region");
  bandeau.setAttribute("aria-label", "Consentement aux cookies");
  bandeau.setAttribute("tabindex", "-1");

  var texte = el("div", "cc-bandeau-texte");
  texte.appendChild(el("p", "cc-bandeau-titre", "Cookies"));
  texte.appendChild(el("p", null,
    "On utilise seulement des cookies necessaires au fonctionnement du site. " +
    "Rien de publicitaire, rien qui parte ailleurs. " +
    '<a href="politique-cookies.html">En savoir plus</a>.'));

  var actions = el("div", "cc-actions");
  var bAcc = el("button", "cc-btn cc-btn-accepter", "Tout accepter");
  var bRef = el("button", "cc-btn cc-btn-refuser", "Tout refuser");
  var bPer = el("button", "cc-btn cc-btn-personnaliser", "Personnaliser");
  bAcc.type = bRef.type = bPer.type = "button";

  bAcc.addEventListener("click", function(){
    var cats = {}; CATEGORIES.forEach(function(c){ cats[c.cle] = true; });
    enregistrer(cats); fermerBandeau();
  });
  bRef.addEventListener("click", function(){
    enregistrer(etatParDefaut()); fermerBandeau();
  });
  bPer.addEventListener("click", ouvrirModale);

  actions.appendChild(bAcc); actions.appendChild(bRef); actions.appendChild(bPer);
  bandeau.appendChild(texte); bandeau.appendChild(actions);
  document.body.appendChild(bandeau);

  requestAnimationFrame(function(){ try { bandeau.focus(); } catch(e){} });
}

function fermerBandeau(){
  if (!bandeau) return;
  bandeau.parentNode.removeChild(bandeau);
  bandeau = null;
  if (focusAvant && focusAvant.focus){ try { focusAvant.focus(); } catch(e){} }
}

/* ----- modale « Personnaliser » ----- */

function ouvrirModale(){
  if (modale) return;
  if (!focusAvant) focusAvant = document.activeElement;

  var choixInitial = etatCourant ? etatCourant.categories : etatParDefaut();

  fond = el("div", "cc-modale-fond");
  modale = el("div", "cc-modale");
  modale.setAttribute("role", "dialog");
  modale.setAttribute("aria-modal", "true");
  modale.setAttribute("aria-labelledby", "cc-modale-titre");

  modale.appendChild(el("h2", "cc-modale-titre", "Tes preferences de cookies")).id = "cc-modale-titre";
  modale.appendChild(el("p", "cc-modale-intro",
    "Choisis ce que tu autorises. Les cookies strictement necessaires ne peuvent pas etre desactives : sans eux le panier et les favoris ne fonctionnent pas."));

  var switches = {};
  CATEGORIES.forEach(function(c){
    var ligne = el("div", "cc-cat");
    var t = el("div", "cc-cat-texte");
    t.appendChild(el("h3", null, c.titre));
    t.appendChild(el("p", null, c.desc));
    if (c.obligatoire) t.appendChild(el("span", "cc-cat-note", "Toujours actif"));

    var sw = el("button", "cc-switch");
    sw.type = "button";
    sw.setAttribute("role", "switch");
    var actif = c.obligatoire ? true : !!choixInitial[c.cle];
    sw.setAttribute("aria-checked", actif ? "true" : "false");
    sw.setAttribute("aria-label", c.titre);
    if (c.obligatoire){ sw.disabled = true; }
    else {
      sw.addEventListener("click", function(){
        var v = sw.getAttribute("aria-checked") === "true";
        sw.setAttribute("aria-checked", v ? "false" : "true");
      });
    }
    switches[c.cle] = sw;

    ligne.appendChild(t); ligne.appendChild(sw);
    modale.appendChild(ligne);
  });

  var pied = el("div", "cc-modale-pied");
  var bAnnuler = el("button", "cc-btn cc-btn-secondaire", "Annuler");
  var bSauver  = el("button", "cc-btn cc-btn-accepter", "Enregistrer mes choix");
  bAnnuler.type = bSauver.type = "button";
  bAnnuler.addEventListener("click", function(){ fermerModale(false); });
  bSauver.addEventListener("click", function(){
    var cats = {};
    CATEGORIES.forEach(function(c){
      cats[c.cle] = c.obligatoire ? true : switches[c.cle].getAttribute("aria-checked") === "true";
    });
    enregistrer(cats);
    fermerModale(true);
    fermerBandeau();
  });
  pied.appendChild(bAnnuler); pied.appendChild(bSauver);
  modale.appendChild(pied);

  fond.appendChild(modale);
  fond.addEventListener("mousedown", function(e){ if (e.target === fond) fermerModale(false); });
  document.body.appendChild(fond);

  modale.addEventListener("keydown", pieger);
  document.addEventListener("keydown", echap);

  requestAnimationFrame(function(){ try { switches[CATEGORIES[1].cle].focus(); } catch(e){ try{ bSauver.focus(); }catch(e2){} } });
}

function fermerModale(){
  if (!modale) return;
  document.removeEventListener("keydown", echap);
  fond.parentNode.removeChild(fond);
  fond = null; modale = null;
  if (bandeau){ try { bandeau.focus(); } catch(e){} }
  else if (focusAvant && focusAvant.focus){ try { focusAvant.focus(); } catch(e){} }
}

// Echap ferme la modale SANS accorder de consentement.
function echap(e){ if (e.key === "Escape"){ e.preventDefault(); fermerModale(false); } }

// Piege le focus dans la modale.
function pieger(e){
  if (e.key !== "Tab") return;
  var focusables = modale.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
  if (!focusables.length) return;
  var premier = focusables[0], dernier = focusables[focusables.length-1];
  if (e.shiftKey && document.activeElement === premier){ e.preventDefault(); dernier.focus(); }
  else if (!e.shiftKey && document.activeElement === dernier){ e.preventDefault(); premier.focus(); }
}

/* --------------------------------------------------------- points d'entree */

// Reouverture depuis le pied de page ou n'importe ou.
window.ouvrirPreferencesCookies = function(){ ouvrirModale(); };
window.consentementAccorde = consentementAccorde;
window.supprimerCookiesCategorie = supprimerCookiesCategorie;

function demarrer(){
  var etat = lireConsentement();
  if (etat){ appliquer(etat); }        // choix deja fait et a jour : on applique en silence
  else { afficherBandeau(); }          // premiere visite ou version changee : on demande
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
else demarrer();

})();
