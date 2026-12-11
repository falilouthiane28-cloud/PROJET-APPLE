/* iStore Tech : panier, favoris, page produit.
   Tout vit dans le navigateur du visiteur. Aucun serveur, aucune donnée qui part ailleurs.
   La commande finale part sur WhatsApp, rédigée. */
(function(){
"use strict";

var WA = "221784277229";
var K_PANIER = "ist_panier_v1";
var K_FAV    = "ist_favoris_v1";
var K_LIVRAISON = "ist_livraison_v1";   // adresse de livraison, pour ne pas la retaper
/* Frais de livraison en FCFA. 0 s'affiche "Offerte", comme avant. Le jour ou la
   boutique facture la livraison, changer ce nombre suffit : le recapitulatif,
   le total et le message WhatsApp le reprennent. */
var LIVRAISON_DAKAR = 0;
/* Le plafond par article existait deja sur la fiche produit (20). Le panier
   applique le meme, sinon trois ajouts successifs le contournaient. */
var MAX_QTE = 20;

/* ---------- stockage : il peut échouer (navigation privée), jamais planter ---------- */
function lire(k, defaut){
  try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : defaut }
  catch(e){ return defaut }
}
function ecrire(k, v){
  try { localStorage.setItem(k, JSON.stringify(v)); return true }
  catch(e){ return false }
}

/* Une quantite est toujours un entier de 1 a MAX_QTE. Le stockage local peut
   contenir n'importe quoi (ancienne version, onglet concurrent, edition a la
   main) : un NaN ou un -3 y cassait le total et le message de commande. */
function borne(q){
  q = Math.floor(Number(q));
  return isFinite(q) && q >= 1 ? Math.min(q, MAX_QTE) : 1;
}
function panier(){
  var p = lire(K_PANIER, []);
  if (!Array.isArray(p)) return [];
  var out = [];
  for (var i=0;i<p.length;i++){
    var l = p[i];
    if (!l || typeof l.id !== "string") continue;
    out.push({id:l.id, couleur:String(l.couleur || ""), stockage:String(l.stockage || ""), qte:borne(l.qte)});
  }
  return out;
}
/* Les lignes dont le produit existe encore au catalogue. */
function lignesValides(){
  return panier().filter(function(l){ return !!window.CATALOGUE_INDEX[l.id] });
}
function escAttr(t){
  return String(t).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
function favoris(){ var f = lire(K_FAV, []); return Array.isArray(f) ? f : [] }

function prixDe(prod, stockage){
  var p = prod.prix;
  for (var i=0;i<prod.stockages.length;i++){
    if (prod.stockages[i][0] === stockage) p += prod.stockages[i][1];
  }
  return p;
}
function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " F" }

function cle(id, couleur, stockage){ return id + "|" + (couleur||"") + "|" + (stockage||"") }

/* ---------- panier ---------- */
function ajouter(id, couleur, stockage, qte){
  var prod = window.CATALOGUE_INDEX[id];
  if (!prod) return false;
  var p = panier(), k = cle(id, couleur, stockage), trouve = false, plafonne = false;
  qte = borne(qte);
  for (var i=0;i<p.length;i++){
    if (cle(p[i].id, p[i].couleur, p[i].stockage) === k){
      plafonne = p[i].qte + qte > MAX_QTE;
      p[i].qte = Math.min(MAX_QTE, p[i].qte + qte); trouve = true; break;
    }
  }
  if (!trouve) p.push({id:id, couleur:couleur, stockage:stockage, qte:qte});
  ecrire(K_PANIER, p);
  compteurs();
  return plafonne ? "max" : true;
}
/* Retourne la nouvelle quantite. On ne descend jamais sous 1 : retirer une
   ligne passe par le bouton Retirer, jamais par un "moins" de trop qui la
   faisait disparaitre sans prevenir. */
function changerQte(k, delta){
  var p = panier(), n = null;
  for (var i=0;i<p.length;i++){
    if (cle(p[i].id, p[i].couleur, p[i].stockage) === k){
      p[i].qte = Math.max(1, Math.min(MAX_QTE, p[i].qte + delta));
      n = p[i].qte;
      break;
    }
  }
  ecrire(K_PANIER, p); compteurs(); return n;
}
function retirer(k){
  var p = panier().filter(function(l){ return cle(l.id,l.couleur,l.stockage) !== k });
  ecrire(K_PANIER, p); compteurs(); return p;
}
function totalPanier(){
  var t = 0, p = lignesValides();
  for (var i=0;i<p.length;i++){
    var prod = window.CATALOGUE_INDEX[p[i].id];
    if (prod) t += prixDe(prod, p[i].stockage) * p[i].qte;
  }
  return t;
}
function nbArticles(){
  return lignesValides().reduce(function(a,l){ return a + l.qte }, 0);
}

/* ---------- favoris ---------- */
function estFavori(id){ return favoris().indexOf(id) !== -1 }
function basculerFavori(id){
  var f = favoris(), i = f.indexOf(id);
  if (i === -1) f.push(id); else f.splice(i,1);
  ecrire(K_FAV, f); compteurs();
  return i === -1;
}

/* ---------- compteurs dans la barre du haut ---------- */
/* La pastille est un chiffre posé sur une icône : à la lecture vocale elle
   arrive détachée de ce qu'elle compte, ou pas du tout quand elle est masquée.
   Le nombre est donc écrit dans le libellé du lien lui-même, qui est la seule
   chose qu'un lecteur d'écran annonce de façon fiable sur un bouton sans texte. */
function motArticles(n){
  return n === 0 ? "vide" : (n === 1 ? "1 article" : n + " articles");
}
function motFavoris(n){
  return n === 0 ? "aucun favori" : (n === 1 ? "1 favori" : n + " favoris");
}
function compteurs(){
  var n = nbArticles(), nf = favoris().length;
  var cp = document.querySelectorAll("[data-compteur-panier]");
  for (var i=0;i<cp.length;i++){
    cp[i].textContent = n;
    cp[i].hidden = n === 0;
    var lienP = cp[i].closest ? cp[i].closest("a") : null;
    if (lienP) lienP.setAttribute("aria-label", "Mon panier, " + motArticles(n));
  }
  var cf = document.querySelectorAll("[data-compteur-favoris]");
  for (var j=0;j<cf.length;j++){
    cf[j].textContent = nf;
    cf[j].hidden = nf === 0;
    var lienF = cf[j].closest ? cf[j].closest("a") : null;
    if (lienF) lienF.setAttribute("aria-label", "Mes favoris, " + motFavoris(nf));
  }
}

/* ---------- petit message de confirmation ---------- */
var toastT = null;
function toast(txt, lien){
  var el = document.getElementById("toast");
  if (!el){
    el = document.createElement("div");
    el.id = "toast"; el.className = "toast"; el.setAttribute("role","status");
    document.body.appendChild(el);
  }
  el.replaceChildren();
  var s = document.createElement("span"); s.textContent = txt; el.appendChild(s);
  if (lien){
    var a = document.createElement("a"); a.href = lien.href; a.textContent = lien.txt; el.appendChild(a);
  }
  el.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(function(){ el.classList.remove("on") }, 4000);
}

/* ---------- message WhatsApp depuis le panier ---------- */
function texteLivraison(){ return LIVRAISON_DAKAR > 0 ? fmt(LIVRAISON_DAKAR) : "Offerte" }

/* liv : {zone, adresse, repere, complement, tel, notes}. Seules les lignes
   remplies partent dans le message : rien d'invente, rien de vide. */
function messageCommande(paiement, liv){
  var p = lignesValides(), l = ["Bonjour iStore Tech, je voudrais commander :",""];
  liv = liv || {};
  for (var i=0;i<p.length;i++){
    var prod = window.CATALOGUE_INDEX[p[i].id];
    var d = [];
    if (p[i].couleur) d.push(p[i].couleur);
    if (p[i].stockage) d.push(p[i].stockage);
    l.push("- " + prod.nom + (d.length ? " (" + d.join(", ") + ")" : "") +
           " x" + p[i].qte + " : " + fmt(prixDe(prod, p[i].stockage) * p[i].qte));
  }
  var st = totalPanier();
  l.push("");
  l.push("Sous-total : " + fmt(st));
  l.push("Livraison : " + texteLivraison());
  l.push("Total : " + fmt(st + LIVRAISON_DAKAR));
  if (paiement) l.push("Paiement à la réception : " + paiement);
  if (liv.zone || liv.adresse){
    l.push("");
    l.push("Adresse de livraison");
    if (liv.zone) l.push("Quartier / ville : " + liv.zone);
    if (liv.adresse) l.push("Adresse : " + liv.adresse);
    if (liv.complement) l.push("Complément : " + liv.complement);
    if (liv.repere) l.push("Point de repère : " + liv.repere);
    if (liv.tel) l.push("Téléphone pour la livraison : " + liv.tel);
  }
  if (liv.notes){
    l.push("");
    l.push("Remarques : " + liv.notes);
  }
  return l.join("\n");
}

/* ---------- rendu : page produit ---------- */
function rendreProduit(){
  var hote = document.getElementById("produit");
  if (!hote) return;
  var id = new URLSearchParams(location.search).get("id");
  var prod = window.CATALOGUE_INDEX[id];

  if (!prod){
    hote.innerHTML = '<div class="vide"><h1>Ce produit n\'existe plus.</h1>' +
      '<p>Il a peut-être changé de nom ou de page.</p>' +
      '<a class="btn btn-1" href="index.html">Retour à l\'accueil</a></div>';
    return;
  }

  document.title = prod.nom + " · iStore Tech Dakar";
  var d = document.querySelector('meta[name="description"]');
  if (d) d.setAttribute("content", prod.nom + " " + prod.sub + " à Dakar. " +
      (prod.note || "") + " Livraison 24h, paiement à la réception.");

  var visuel = prod.img
    ? '<img src="assets/produits/' + prod.img + '" alt="' + prod.nom + ', ' + prod.sub + '.">'
    : '<span class="sil" role="img" aria-label="' + prod.nom + ', illustration technique en attendant la photo">' +
      (window.SILHOUETTES[prod.sil] || "") + '</span>';

  var cat = window.CATS_INDEX[prod.cat] || {nom:"Boutique", url:"index.html"};

  var h = [];
  h.push('<nav class="crumb" aria-label="Fil d\'Ariane"><a href="index.html">Accueil</a> <span aria-hidden="true">/</span> <a href="' + cat.url + '">' + cat.nom + '</a> <span aria-hidden="true">/</span> <span>' + prod.nom + '</span></nav>');
  h.push('<div class="pgrid">');
  h.push('  <div class="pvis">' + visuel + '<span class="sceau-mini" aria-hidden="true">Scellé</span></div>');
  h.push('  <div class="pinfo">');
  h.push('    <span class="badge">' + prod.badge + '</span>');
  h.push('    <h1>' + prod.nom + '</h1>');
  h.push('    <p class="psub">' + prod.sub + ' · ' + prod.etat + '</p>');
  if (prod.note) h.push('    <p class="pnote2">' + prod.note + '</p>');
  h.push('    <p class="pprix" id="pprix">' + fmt(prod.prix) + '</p>');

  if (prod.couleurs.length > 1){
    h.push('    <fieldset class="opt"><legend>Couleur</legend><div class="opts" id="opt-couleur">');
    for (var i=0;i<prod.couleurs.length;i++){
      h.push('<label class="chip2"><input type="radio" name="couleur" value="' + prod.couleurs[i] + '"' + (i===0?' checked':'') + '><span>' + prod.couleurs[i] + '</span></label>');
    }
    h.push('</div></fieldset>');
  }
  if (prod.stockages.length > 1){
    h.push('    <fieldset class="opt"><legend>Capacité</legend><div class="opts" id="opt-stockage">');
    for (var j=0;j<prod.stockages.length;j++){
      h.push('<label class="chip2"><input type="radio" name="stockage" value="' + prod.stockages[j][0] + '"' + (j===0?' checked':'') + '><span>' + prod.stockages[j][0] + '</span></label>');
    }
    h.push('</div></fieldset>');
  }

  h.push('    <div class="achat">');
  h.push('      <div class="qte" role="group" aria-label="Quantité">');
  h.push('        <button type="button" class="qbtn" id="q-moins" aria-label="Enlever un">&minus;</button>');
  h.push('        <output class="qval" id="q-val" aria-live="polite">1</output>');
  h.push('        <button type="button" class="qbtn" id="q-plus" aria-label="Ajouter un">+</button>');
  h.push('      </div>');
  h.push('      <button type="button" class="btn btn-1" id="ajout">Ajouter au panier</button>');
  h.push('      <button type="button" class="btn btn-fav" id="fav" aria-pressed="false">' + coeur() + '<span>Favori</span></button>');
  h.push('    </div>');
  h.push('    <ul class="prass">');
  h.push('      <li>Neuf, scellé d\'origine. Le film n\'a pas été ouvert.</li>');
  h.push('      <li>Tu paies à la réception : Wave, Orange Money ou espèces.</li>');
  h.push('      <li>Livraison en 24h partout au Sénégal.</li>');
  h.push('      <li>Garantie 2 ans, portée par la boutique à Sacré-Cœur 3.</li>');
  h.push('    </ul>');

  /* Les caractéristiques. Une liste de définitions et non un tableau : c'est
     une suite d'étiquettes et de valeurs, pas des données croisées, et une dl
     se lit correctement à la voix comme au doigt. */
  if (prod.fiche && prod.fiche.length){
    h.push('    <section class="specs" aria-labelledby="specs-t">');
    h.push('      <h2 id="specs-t">Caractéristiques</h2>');
    h.push('      <dl>');
    for (var f = 0; f < prod.fiche.length; f++){
      h.push('        <div><dt>' + prod.fiche[f][0] + '</dt><dd>' + prod.fiche[f][1] + '</dd></div>');
    }
    h.push('      </dl>');
    h.push('    </section>');
  }
  h.push('  </div>');
  h.push('</div>');
  hote.innerHTML = h.join("\n");

  var qte = 1;
  var qv = document.getElementById("q-val");
  function couleur(){ var e = hote.querySelector('input[name="couleur"]:checked'); return e ? e.value : (prod.couleurs[0] || "") }
  function stockage(){ var e = hote.querySelector('input[name="stockage"]:checked'); return e ? e.value : (prod.stockages.length ? prod.stockages[0][0] : "") }
  function majPrix(){ document.getElementById("pprix").textContent = fmt(prixDe(prod, stockage()) * qte) }

  // La photo suit le coloris choisi. Quand ce coloris n'a pas encore sa photo,
  // on revient a la photo par defaut ET on dit lequel est montre : laisser la
  // photo du coloris precedent ferait croire au client qu'il commande celui-la.
  function majVisuel(){
    var c = couleur();
    var imgs = prod.images || {};
    var f = imgs[c] || prod.img;
    if (!f) return;

    var boite = hote.querySelector(".pvis");
    var img = boite.querySelector("img");
    if (!img){
      var sil = boite.querySelector(".sil");
      if (sil) sil.remove();
      img = document.createElement("img");
      boite.insertBefore(img, boite.firstChild);
    }
    if (img.getAttribute("src") !== "assets/produits/" + f){
      img.setAttribute("src", "assets/produits/" + f);
    }

    // quel coloris la photo montre-t-elle vraiment
    var montre = null;
    for (var k in imgs){ if (imgs[k] === f){ montre = k; break } }
    img.setAttribute("alt", prod.nom + (montre ? ", " + montre : "") + ".");

    var note = boite.querySelector(".photonote");
    if (montre && montre !== c){
      if (!note){
        note = document.createElement("p");
        note.className = "photonote mono";
        boite.appendChild(note);
      }
      note.textContent = "Photo du coloris " + montre + ". " + c + " disponible en boutique.";
    } else if (note){
      note.remove();
    }
  }

  var bMoins = document.getElementById("q-moins"), bPlus = document.getElementById("q-plus");
  // Aux bornes, le bouton se desactive : il dit qu'il ne fera rien au lieu de
  // ne rien faire en silence.
  function majQte(){ qv.textContent = qte; bMoins.disabled = qte <= 1; bPlus.disabled = qte >= MAX_QTE; majPrix() }
  bMoins.addEventListener("click", function(){ if (qte>1){ qte--; majQte() } });
  bPlus.addEventListener("click", function(){ if (qte<MAX_QTE){ qte++; majQte() } });
  majQte();
  var radios = hote.querySelectorAll('input[type="radio"]');
  for (var r=0;r<radios.length;r++) radios[r].addEventListener("change", function(){ majPrix(); majVisuel() });
  majVisuel();

  document.getElementById("ajout").addEventListener("click", function(){
    var r = ajouter(prod.id, couleur(), stockage(), qte);
    toast(r === "max" ? "Maximum " + MAX_QTE + " par article : ton panier est au plafond."
                      : qte + " × " + prod.nom + " au panier.",
          {href:"panier.html", txt:"Voir le panier"});
  });

  var bf = document.getElementById("fav");
  function majFav(){
    var on = estFavori(prod.id);
    bf.setAttribute("aria-pressed", on ? "true" : "false");
    bf.querySelector("span").textContent = on ? "Dans les favoris" : "Favori";
  }
  majFav();
  bf.addEventListener("click", function(){
    var on = basculerFavori(prod.id); majFav();
    toast(on ? prod.nom + " ajouté aux favoris." : prod.nom + " retiré des favoris.",
          on ? {href:"favoris.html", txt:"Voir les favoris"} : null);
  });
}

function coeur(){
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20s-7-4.6-7-9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 7 3.4c0 5-7 9.6-7 9.6z"/></svg>';
}

/* ---------- rendu : panier ----------
   Le squelette (liste, formulaire de livraison, recapitulatif) est pose une
   fois. Ensuite on ne met a jour que ce qui change : la ligne touchee et les
   totaux. Tout re-ecrire a chaque "+" effacait l'adresse en cours de saisie et
   renvoyait le focus clavier en haut de page. */
var ZONES = ["Plateau","Médina","Fann","Point E","Mermoz","Sacré-Cœur","Liberté","Sicap",
  "Ouakam","Ngor","Yoff","Almadies","Grand Yoff","Parcelles Assainies","HLM","Grand Dakar",
  "Hann","Pikine","Guédiawaye","Keur Massar","Rufisque","Diamniadio",
  "Thiès","Mbour","Saly","Saint-Louis","Touba","Kaolack","Ziguinchor"];

/* Les champs de livraison : [nom, libelle, requis, longueur max]. */
var CHAMPS = [
  ["zone","Quartier ou ville",true,80],
  ["adresse","Adresse complète",true,160],
  ["complement","Complément d'adresse",false,80],
  ["repere","Point de repère",false,120],
  ["tel","Téléphone pour la livraison",false,20],
  ["notes","Remarques",false,300]
];

function propre(v){ return String(v || "").replace(/\s+/g, " ").trim() }

/* Un numero senegalais : 9 chiffres commencant par 7 (mobile) ou 3 (fixe),
   avec ou sans l'indicatif 221. Un numero etranger passe s'il commence par +. */
function telValide(v){
  var d = v.replace(/[\s.\-()]/g, "");
  if (/^(\+|00)221/.test(d)) d = d.replace(/^(\+|00)221/, "");
  else if (/^\+/.test(d)) return /^\+\d{8,15}$/.test(d);
  return /^[73]\d{8}$/.test(d);
}

/* Le message d'erreur dit quoi faire, pas seulement que c'est faux. */
function erreurChamp(nom, v){
  if (nom === "zone"){
    if (!v) return "Indique ton quartier ou ta ville.";
    if (v.length < 2) return "Nom de quartier trop court.";
  }
  if (nom === "adresse"){
    if (!v) return "Indique ton adresse, pour que le livreur te trouve.";
    if (v.length < 5) return "Adresse trop courte : ajoute la rue, la villa ou l'immeuble.";
  }
  if (nom === "tel" && v && !telValide(v))
    return "Numéro invalide. Exemple : 77 123 45 67.";
  for (var i=0;i<CHAMPS.length;i++){
    if (CHAMPS[i][0] === nom && v.length > CHAMPS[i][3])
      return "Trop long : " + CHAMPS[i][3] + " caractères au maximum.";
  }
  return "";
}

function htmlVide(){
  return '<div class="vide"><h1>Ton panier est vide.</h1>' +
    '<p>Parcours le catalogue et ajoute ce qui te plaît. Tu confirmes la commande sur WhatsApp juste après.</p>' +
    '<a class="btn btn-1" href="index.html#categories">Voir la boutique</a>' +
    (favoris().length ? '<p class="vide-2"><a href="favoris.html">Ou retrouve tes favoris</a></p>' : '') +
    '</div>';
}

function htmlLigne(l){
  var prod = window.CATALOGUE_INDEX[l.id];
  var k = escAttr(cle(l.id, l.couleur, l.stockage));
  var nom = prod.nom;
  var det = [];
  if (l.couleur) det.push(escAttr(l.couleur));
  if (l.stockage) det.push(escAttr(l.stockage));
  var unit = prixDe(prod, l.stockage);
  var vis = prod.img
    ? '<img src="assets/produits/' + prod.img + '" alt="" loading="lazy">'
    : '<span class="sil" aria-hidden="true">' + (window.SILHOUETTES[prod.sil] || "") + '</span>';
  return '<li class="panline" data-k="' + k + '">' +
    '<a class="panvis" href="produit.html?id=' + prod.id + '" tabindex="-1" aria-hidden="true">' + vis + '</a>' +
    '<div class="pantxt">' +
      '<h2><a href="produit.html?id=' + prod.id + '">' + nom + '</a></h2>' +
      '<p class="mono">' + (det.join(" · ") || prod.sub) + '</p>' +
      '<p class="panunit">' + fmt(unit) + ' l\'unité</p>' +
      '<button type="button" class="lien-sup" data-sup="' + k + '" aria-label="Retirer ' + nom + ' du panier">Retirer</button>' +
    '</div>' +
    '<div class="qte" role="group" aria-label="Quantité, ' + nom + '">' +
      '<button type="button" class="qbtn" data-moins="' + k + '" aria-label="Enlever un ' + nom + '"' + (l.qte <= 1 ? ' disabled' : '') + '>&minus;</button>' +
      '<output class="qval">' + l.qte + '</output>' +
      '<button type="button" class="qbtn" data-plus="' + k + '" aria-label="Ajouter un ' + nom + '"' + (l.qte >= MAX_QTE ? ' disabled' : '') + '>+</button>' +
    '</div>' +
    '<p class="panprix">' + fmt(unit * l.qte) + '</p>' +
  '</li>';
}

function htmlChamp(c, attrs, indice){
  var nom = c[0], id = "l-" + nom;
  var lib = c[1] + (c[2] ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="fac">facultatif</span>');
  var desc = (indice ? id + "-i " : "") + id + "-e";
  var champ = nom === "notes"
    ? '<textarea id="' + id + '" name="' + nom + '" rows="3" maxlength="' + c[3] + '" aria-describedby="' + desc + ' l-notes-c"' + attrs + '></textarea>'
    : '<input id="' + id + '" name="' + nom + '" maxlength="' + c[3] + '" aria-describedby="' + desc + '"' + (c[2] ? ' required aria-required="true"' : '') + attrs + '>';
  return '<div class="champ' + (nom === "notes" ? ' champ-large' : '') + '">' +
    '<label for="' + id + '">' + lib + '</label>' + champ +
    (indice ? '<p class="indice" id="' + id + '-i">' + indice + '</p>' : '') +
    (nom === "notes" ? '<p class="compteur mono" id="l-notes-c" aria-live="polite"><span>0</span> / ' + c[3] + '</p>' : '') +
    '<p class="err" id="' + id + '-e"></p>' +
  '</div>';
}

function squelettePanier(){
  var h = [];
  h.push('<h1 id="pan-titre" tabindex="-1">Ton panier <span class="pan-nb mono" id="pan-nb"></span></h1>');
  h.push('<p class="sr" id="pan-annonce" aria-live="polite"></p>');
  h.push('<form class="pangrid" id="pan-form" novalidate>');
  h.push('<div class="panmain">');
  h.push('  <section aria-labelledby="pan-titre"><ul class="panlist" id="panlist"></ul></section>');

  h.push('  <fieldset class="livraison" id="livraison">');
  h.push('    <legend>Où te livrer ?</legend>');
  h.push('    <p class="liv-intro">Livraison en 24h partout au Sénégal. Les champs marqués <span class="req" aria-hidden="true">*</span><span class="sr">d\'un astérisque</span> sont obligatoires.</p>');
  h.push('    <div class="champs">');
  h.push(htmlChamp(CHAMPS[0], ' type="text" list="zones" autocomplete="address-level2" placeholder="Ex. Mermoz, Parcelles Assainies, Thiès"'));
  h.push(htmlChamp(CHAMPS[1], ' type="text" autocomplete="street-address" placeholder="Rue, numéro de villa ou d\'immeuble"'));
  h.push(htmlChamp(CHAMPS[2], ' type="text" placeholder="Appartement, étage, bâtiment"'));
  h.push(htmlChamp(CHAMPS[3], ' type="text" placeholder="Ex. près de la pharmacie, en face de l\'école"'));
  h.push(htmlChamp(CHAMPS[4], ' type="tel" inputmode="tel" autocomplete="tel" placeholder="77 123 45 67"',
         'Seulement s\'il diffère du numéro WhatsApp qui envoie la commande.'));
  h.push(htmlChamp(CHAMPS[5], ' placeholder="Ex. Appelle-moi en arrivant. Disponible après 17h."',
         'Horaire préféré, accès, demande particulière.'));
  h.push('    </div>');
  h.push('    <datalist id="zones">' + ZONES.map(function(z){ return '<option value="' + z + '">' }).join("") + '</datalist>');
  h.push('    <p class="liv-note">Ces informations restent dans ton navigateur. Elles ne partent que dans ton message WhatsApp.</p>');
  h.push('  </fieldset>');
  h.push('</div>');

  h.push('<aside class="recap" aria-labelledby="recap-t">');
  h.push('  <h2 id="recap-t">Récapitulatif</h2>');
  h.push('  <dl><dt id="st-lib">Sous-total</dt><dd id="soustotal"></dd>');
  h.push('  <dt>Livraison</dt><dd>' + texteLivraison() + '</dd></dl>');
  h.push('  <p class="rectotal"><span>Total</span><b id="total"></b></p>');
  h.push('  <fieldset class="opt"><legend>Paiement à la réception</legend><div class="opts">');
  h.push('    <label class="chip2"><input type="radio" name="paiement" value="Wave" checked><span>Wave</span></label>');
  h.push('    <label class="chip2"><input type="radio" name="paiement" value="Orange Money"><span>Orange Money</span></label>');
  h.push('    <label class="chip2"><input type="radio" name="paiement" value="Espèces à la livraison"><span>Espèces</span></label>');
  h.push('  </div></fieldset>');
  h.push('  <button type="submit" class="btn btn-1 btn-full" id="commander">' +
         '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.5 14.1c-.2.7-1.3 1.3-1.8 1.3-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.5-4.1-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.5l-.3.4c-.1.1-.3.3-.1.6.1.3.6 1.1 1.4 1.8 1 .9 1.8 1.1 2 1.2.3.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.3.1.2.1.7-.1 1.4Z"/></svg>' +
         'Commander sur WhatsApp</button>');
  h.push('  <p class="err err-form" id="err-form" role="alert"></p>');
  h.push('  <p class="recnote">Tu ne paies rien maintenant. On confirme le stock et l\'heure de livraison sur WhatsApp, et tu paies quand tu as l\'appareil en main.</p>');
  h.push('</aside>');
  h.push('</form>');
  return h.join("\n");
}

function rendrePanier(){
  var hote = document.getElementById("panier");
  if (!hote) return;
  var p = lignesValides();

  if (!p.length){
    hote.innerHTML = htmlVide();
    hote.dataset.monte = "";
    return;
  }
  if (!hote.dataset.monte){
    hote.innerHTML = squelettePanier();
    hote.dataset.monte = "1";
    brancherPanier(hote);
  }
  document.getElementById("panlist").innerHTML = p.map(htmlLigne).join("");
  majTotaux();
}

function majTotaux(){
  var n = nbArticles(), st = totalPanier();
  var nb = document.getElementById("pan-nb");
  if (!nb) return;
  nb.textContent = n === 1 ? "1 article" : n + " articles";
  document.getElementById("st-lib").textContent = "Sous-total (" + nb.textContent + ")";
  document.getElementById("soustotal").textContent = fmt(st);
  document.getElementById("total").textContent = fmt(st + LIVRAISON_DAKAR);
}

function brancherPanier(hote){
  var form = document.getElementById("pan-form");
  var annonce = document.getElementById("pan-annonce");
  var touches = {};                      // champs deja quittes une fois

  function champ(nom){ return form.elements[nom] }
  function valeurs(){
    var v = {};
    for (var i=0;i<CHAMPS.length;i++) v[CHAMPS[i][0]] = propre(champ(CHAMPS[i][0]).value);
    return v;
  }
  function paiement(){ var e = form.querySelector('input[name="paiement"]:checked'); return e ? e.value : "" }

  /* --- brouillon : l'adresse survit a un rechargement et a la prochaine commande --- */
  var brouillon = lire(K_LIVRAISON, {});
  if (brouillon && typeof brouillon === "object"){
    for (var i=0;i<CHAMPS.length;i++){
      var b = brouillon[CHAMPS[i][0]];
      if (typeof b === "string") champ(CHAMPS[i][0]).value = b.slice(0, CHAMPS[i][3]);
    }
    if (brouillon.paiement){
      var r = form.querySelector('input[name="paiement"][value="' + escAttr(brouillon.paiement) + '"]');
      if (r) r.checked = true;
    }
  }
  function sauve(){
    var v = {};
    for (var i=0;i<CHAMPS.length;i++) v[CHAMPS[i][0]] = champ(CHAMPS[i][0]).value;
    v.paiement = paiement();
    ecrire(K_LIVRAISON, v);
  }

  function compteur(){
    var t = champ("notes"), c = document.getElementById("l-notes-c");
    c.firstChild.textContent = t.value.length;
    c.classList.toggle("proche", t.value.length > 270);
  }
  compteur();

  function montre(nom, msg){
    var el = champ(nom), e = document.getElementById("l-" + nom + "-e");
    e.textContent = msg;
    if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    el.closest(".champ").classList.toggle("ko", !!msg);
  }
  function verifie(nom){
    var msg = erreurChamp(nom, propre(champ(nom).value));
    montre(nom, msg);
    return !msg;
  }

  form.addEventListener("input", function(e){
    var nom = e.target.name;
    if (nom === "notes") compteur();
    // On ne harcele pas pendant la premiere saisie : l'erreur apparait a la
    // sortie du champ, puis se corrige en direct des qu'elle est reparee.
    if (touches[nom]) verifie(nom);
    sauve();
  });
  form.addEventListener("focusout", function(e){
    var nom = e.target.name;
    if (!nom || nom === "paiement") return;
    if (propre(e.target.value) || touches[nom]){ touches[nom] = true; verifie(nom) }
  });
  form.addEventListener("change", function(e){ if (e.target.name === "paiement") sauve() });

  /* --- quantites et retraits, par delegation --- */
  // Sur le formulaire, recree avec le squelette : jamais deux ecouteurs, meme
  // si le panier se vide puis se remplit depuis un autre onglet.
  form.addEventListener("click", function(e){
    var t = e.target.closest ? e.target.closest("[data-moins],[data-plus],[data-sup]") : null;
    if (!t || t.disabled) return;
    var ligne = t.closest(".panline");
    if (t.hasAttribute("data-sup")){
      var k = t.getAttribute("data-sup");
      var nom = ligne.querySelector("h2").textContent;
      var suivante = ligne.nextElementSibling || ligne.previousElementSibling;
      retirer(k);
      if (!lignesValides().length){ rendrePanier(); var h = hote.querySelector("h1"); if (h){ h.tabIndex = -1; h.focus() } return }
      ligne.remove();
      majTotaux();
      annonce.textContent = nom + " retiré du panier.";
      // Le focus ne doit pas tomber dans le vide avec la ligne supprimee.
      var cible = suivante ? suivante.querySelector(".lien-sup") : document.getElementById("pan-titre");
      if (cible) cible.focus();
      return;
    }
    var k2 = t.getAttribute(t.hasAttribute("data-moins") ? "data-moins" : "data-plus");
    var q = changerQte(k2, t.hasAttribute("data-moins") ? -1 : 1);
    if (q === null){ rendrePanier(); return }
    var l = null, lv = lignesValides();
    for (var i=0;i<lv.length;i++) if (cle(lv[i].id, lv[i].couleur, lv[i].stockage) === k2) l = lv[i];
    if (!l) return;
    ligne.querySelector(".qval").textContent = q;
    ligne.querySelector("[data-moins]").disabled = q <= 1;
    ligne.querySelector("[data-plus]").disabled = q >= MAX_QTE;
    ligne.querySelector(".panprix").textContent = fmt(prixDe(window.CATALOGUE_INDEX[l.id], l.stockage) * q);
    majTotaux();
    annonce.textContent = "Quantité : " + q + (q >= MAX_QTE ? ", maximum atteint." : ".");
    // Si le bouton vient de se desactiver, le focus reste sur la ligne.
    if (t.disabled){
      var autre = ligne.querySelector(t.hasAttribute("data-moins") ? "[data-plus]" : "[data-moins]");
      if (autre) autre.focus();
    }
  });

  /* --- validation et envoi --- */
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var premier = null, nbErr = 0;
    for (var i=0;i<CHAMPS.length;i++){
      var nom = CHAMPS[i][0];
      touches[nom] = true;
      if (!verifie(nom)){ nbErr++; if (!premier) premier = champ(nom) }
    }
    var ef = document.getElementById("err-form");
    if (premier){
      ef.textContent = nbErr === 1 ? "Une information de livraison manque ou est à corriger."
                                   : nbErr + " informations de livraison manquent ou sont à corriger.";
      premier.focus();
      if (premier.scrollIntoView) premier.scrollIntoView({block:"center"});
      return;
    }
    ef.textContent = "";
    if (!lignesValides().length){ rendrePanier(); return }
    sauve();
    var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(messageCommande(paiement(), valeurs()));
    // Nouvel onglet comme avant ; si le navigateur le bloque, on y va ici.
    var w = window.open(url, "_blank");
    if (w) { try { w.opener = null } catch(err){} }
    else location.href = url;
  });
}

/* ---------- rendu : favoris ---------- */
function rendreFavoris(){
  var hote = document.getElementById("favoris");
  if (!hote) return;
  var f = favoris();

  if (!f.length){
    hote.innerHTML = '<div class="vide"><h1>Aucun favori pour l\'instant.</h1>' +
      '<p>Le cœur sur une fiche produit garde l\'article ici, même si tu fermes le site.</p>' +
      '<a class="btn btn-1" href="index.html">Voir la boutique</a></div>';
    return;
  }

  var h = ['<h1>Tes favoris</h1>', '<div class="grid">'];
  for (var i=0;i<f.length;i++){
    var prod = window.CATALOGUE_INDEX[f[i]];
    if (!prod) continue;
    h.push(carteHTML(prod, true));
  }
  h.push('</div>');
  hote.innerHTML = h.join("\n");

  if (!hote.dataset.lie){
    hote.dataset.lie = "1";
    hote.addEventListener("click", function(e){
      var t = e.target.closest ? e.target.closest("[data-defav]") : null;
      if (!t) return;
      basculerFavori(t.getAttribute("data-defav"));
      rendreFavoris();
    });
  }
}

function carteHTML(prod, avecRetrait){
  var vis = prod.img
    ? '<img src="assets/produits/' + prod.img + '" alt="' + prod.nom + ', ' + prod.sub + '." loading="lazy">'
    : '<span class="sil" role="img" aria-label="' + prod.nom + ', illustration technique en attendant la photo">' + (window.SILHOUETTES[prod.sil] || "") + '</span>';
  return '<article class="card">' +
    '<a class="pic" href="produit.html?id=' + prod.id + '">' + vis + '</a>' +
    '<span class="badge">' + prod.badge + '</span>' +
    '<h3><a href="produit.html?id=' + prod.id + '">' + prod.nom + '</a></h3>' +
    '<p class="var">' + prod.sub + '</p>' +
    '<p class="price">À partir de ' + fmt(prod.prix) + '</p>' +
    (avecRetrait
      ? '<button type="button" class="add add-out" data-defav="' + prod.id + '">Retirer des favoris</button>'
      : '<a class="add" href="produit.html?id=' + prod.id + '">Choisir</a>') +
    '</article>';
}

/* ---------- démarrage ---------- */
function init(){
  compteurs();
  rendreProduit();
  rendrePanier();
  rendreFavoris();
  // le panier peut changer dans un autre onglet
  window.addEventListener("storage", function(e){
    if (e.key === K_PANIER || e.key === K_FAV){ compteurs(); rendrePanier(); rendreFavoris() }
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

window.ISTORE = {ajouter:ajouter, basculerFavori:basculerFavori, estFavori:estFavori,
                 compteurs:compteurs, toast:toast, fmt:fmt, carteHTML:carteHTML};
})();
