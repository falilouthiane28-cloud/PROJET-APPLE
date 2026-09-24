# -*- coding: utf-8 -*-
"""Corps des deux pages legales, rendues par build-pages.py dans l'en-tete et le
   pied partages. Texte en francais clair, cadre Loi n 2008-12 du 25 janvier 2008
   (Senegal), aligne sur le RGPD pour les visiteurs europeens.

   Les [A COMPLETER] doivent etre remplis par le proprietaire, et le tout relu
   par un juriste avant mise en ligne. Voir la liste dans la reponse.
"""

MAJ = u"17 septembre 2026"

# ------------------------------------------------------------ confidentialite
CONFIDENTIALITE = u"""<main id="main" tabindex="-1">
<section class="phead phead-court">
  <div class="wrap">
    <nav class="crumb" aria-label="Fil d'Ariane">
      <a href="index.html">Accueil</a> <span aria-hidden="true">/</span> <span>Politique de confidentialite</span>
    </nav>
  </div>
</section>
<section class="sec sec-paper">
  <div class="wrap legal">
    <p class="legal-maj mono">Derniere mise a jour : {maj}</p>
    <h1>Politique de confidentialite</h1>
    <p class="legal-intro">iStore Tech tient a un principe simple : on collecte le strict minimum, on
    ne revend rien, et on te dit exactement ce qu'on fait de tes donnees. Cette page decrit
    comment tes informations sont traitees, dans le cadre de la loi senegalaise sur les donnees
    personnelles, et en respectant les standards europeens (RGPD) pour les visiteurs concernes.</p>

    <nav class="legal-toc" aria-label="Sommaire">
      <ol>
        <li><a href="#responsable">1. Qui est responsable</a></li>
        <li><a href="#donnees">2. Donnees collectees</a></li>
        <li><a href="#finalites">3. Finalites et bases legales</a></li>
        <li><a href="#destinataires">4. Destinataires et sous-traitants</a></li>
        <li><a href="#durees">5. Durees de conservation</a></li>
        <li><a href="#droits">6. Tes droits</a></li>
        <li><a href="#cdp">7. Reclamation aupres de la CDP</a></li>
        <li><a href="#securite">8. Securite</a></li>
        <li><a href="#mineurs">9. Mineurs</a></li>
        <li><a href="#modifs">10. Modifications</a></li>
      </ol>
    </nav>

    <h2 id="responsable">1. Qui est responsable</h2>
    <p>Le responsable du traitement de tes donnees est :</p>
    <ul>
      <li><b>Raison sociale :</b> [A COMPLETER]</li>
      <li><b>Adresse :</b> [A COMPLETER], Sacre-Coeur 3, Dakar, Senegal</li>
      <li><b>Email de contact :</b> [A COMPLETER]</li>
      <li><b>Telephone :</b> [A COMPLETER]</li>
    </ul>

    <h2 id="donnees">2. Donnees collectees</h2>
    <p>Aujourd'hui, iStore Tech est un site vitrine : il n'y a ni compte client, ni paiement
    en ligne. La commande se termine sur WhatsApp. Selon la maniere dont tu utilises le site,
    les donnees suivantes peuvent etre concernees.</p>
    <h3>Donnees de compte</h3>
    <p>Aucune. Le site ne propose pas de creation de compte. Si un espace client est ajoute
    plus tard, il collectera au minimum : email, nom, telephone.</p>
    <h3>Donnees de commande</h3>
    <p>Quand tu valides ton panier, un message pre-redige s'ouvre dans <b>ton</b> application
    WhatsApp. Tu choisis de l'envoyer ou non. Les informations que tu communiques alors
    (nom, adresse de livraison, produits) sont echangees dans WhatsApp, soumis a la
    politique de confidentialite de WhatsApp. iStore Tech les conserve le temps de traiter
    la commande et la garantie.</p>
    <h3>Donnees techniques</h3>
    <p>Le site est heberge sur GitHub Pages. Comme tout serveur web, l'hebergeur peut
    journaliser des donnees techniques de connexion : adresse IP, type de navigateur
    (user-agent), date et heure. iStore Tech n'exploite pas ces journaux et n'y a pas
    forcement acces. Aucun identifiant de session serveur n'est cree par le site lui-meme.</p>
    <h3>Donnees de navigation</h3>
    <p>Le site utilise uniquement un stockage local strictement necessaire (panier, favoris,
    adresse de livraison saisie dans le panier, theme) et un cookie de consentement. Le detail complet est sur la
    <a href="politique-cookies.html">politique de cookies</a>. Aucun traceur publicitaire ni
    outil de mesure d'audience n'est actif.</p>

    <h2 id="finalites">3. Finalites et bases legales</h2>
    <p>Chaque traitement a une finalite precise et une base legale.</p>
    <div class="legal-table-wrap">
    <table class="legal-table">
      <thead>
        <tr><th>Donnee</th><th>Finalite</th><th>Base legale</th><th>Conservation</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>Panier, favoris, adresse de livraison, theme (stockage local)</td>
          <td>Faire fonctionner la boutique dans ton navigateur</td>
          <td>Interet legitime / execution de la relation</td>
          <td>Jusqu'a effacement par toi</td>
        </tr>
        <tr>
          <td>Choix de cookies (cookie de consentement)</td>
          <td>Memoriser ta decision et la respecter</td>
          <td>Obligation legale</td>
          <td>6 mois</td>
        </tr>
        <tr>
          <td>Informations de commande (via WhatsApp)</td>
          <td>Traiter la commande, la livraison et la garantie</td>
          <td>Execution du contrat</td>
          <td>Duree de la garantie, soit 2 ans</td>
        </tr>
        <tr>
          <td>Journaux techniques de l'hebergeur</td>
          <td>Securite et bon fonctionnement du serveur</td>
          <td>Interet legitime</td>
          <td>Selon l'hebergeur (voir GitHub)</td>
        </tr>
      </tbody>
    </table>
    </div>

    <h2 id="destinataires">4. Destinataires et sous-traitants</h2>
    <p>Tes donnees ne sont ni vendues, ni louees. Interviennent uniquement :</p>
    <ul>
      <li><b>GitHub Pages</b> (hebergement du site) : les fichiers et les journaux techniques
      sont heberges sur les serveurs de GitHub, situes hors du Senegal, notamment aux
      Etats-Unis. Un transfert de donnees hors du Senegal peut donc avoir lieu.</li>
      <li><b>WhatsApp / Meta</b> : quand tu envoies ton message de commande, l'echange passe
      par WhatsApp, soumis a sa propre politique.</li>
      <li><b>[A COMPLETER si un backend est ajoute]</b> : si un espace client ou un
      enregistrement de consentement cote serveur est mis en place (par exemple Supabase),
      il sera nomme ici, avec sa localisation d'hebergement.</li>
    </ul>

    <h2 id="durees">5. Durees de conservation</h2>
    <ul>
      <li>Cookie de consentement : <b>6 mois</b>, puis on te redemande.</li>
      <li>Panier, favoris, adresse de livraison, theme : jusqu'a ce que tu vides le stockage de ton navigateur.</li>
      <li>Informations de commande : <b>2 ans</b> (duree de la garantie), sauf obligation
      comptable plus longue. [A COMPLETER : duree comptable applicable].</li>
    </ul>

    <h2 id="droits">6. Tes droits</h2>
    <p>Tu disposes des droits suivants sur tes donnees : <b>acces, rectification, effacement,
    opposition, portabilite, limitation</b> du traitement.</p>
    <p>Pour les exercer, ecris a <b>[A COMPLETER : email de contact]</b> en precisant ta
    demande. Une reponse te sera apportee dans un delai d'<b>un mois</b>. Une preuve d'identite
    peut etre demandee pour eviter qu'un tiers agisse a ta place.</p>

    <h2 id="cdp">7. Reclamation aupres de la CDP</h2>
    <p>Si tu estimes que tes droits ne sont pas respectes, tu peux saisir la
    <b>Commission de Protection des Donnees Personnelles (CDP)</b> du Senegal, autorite
    de controle competente. Les visiteurs situes dans l'Union europeenne peuvent, eux, saisir
    leur autorite nationale (par exemple la CNIL en France).</p>

    <h2 id="securite">8. Securite</h2>
    <p>Le site est servi en HTTPS. Les donnees fonctionnelles restent dans ton navigateur et
    ne transitent pas vers un serveur iStore Tech. Aucun mot de passe ni donnee de paiement
    n'est saisi sur le site : le paiement se fait a la livraison.</p>

    <h2 id="mineurs">9. Mineurs</h2>
    <p>Le site s'adresse a une clientele majeure. Un mineur ne doit pas passer commande sans
    l'accord de la personne qui exerce l'autorite parentale.</p>

    <h2 id="modifs">10. Modifications</h2>
    <p>Cette politique peut evoluer. La date de derniere mise a jour, en haut de page, fait foi.
    En cas de changement de fond, le bandeau de cookies reapparait pour recueillir un nouveau choix.</p>

    <p class="legal-retour"><a href="index.html">&larr; Retour a l'accueil</a></p>
  </div>
</section>
</main>
"""

# ------------------------------------------------------------------- cookies
COOKIES = u"""<main id="main" tabindex="-1">
<section class="phead phead-court">
  <div class="wrap">
    <nav class="crumb" aria-label="Fil d'Ariane">
      <a href="index.html">Accueil</a> <span aria-hidden="true">/</span> <span>Politique de cookies</span>
    </nav>
  </div>
</section>
<section class="sec sec-paper">
  <div class="wrap legal">
    <p class="legal-maj mono">Derniere mise a jour : {maj}</p>
    <h1>Politique de cookies</h1>
    <p class="legal-intro">Un cookie, ou une cle de stockage local, est une petite information
    deposee dans ton navigateur. iStore Tech n'en utilise que le strict necessaire : rien de
    publicitaire, rien qui parte sur un serveur tiers. Voici la liste reelle et complete.</p>

    <h2 id="liste">Ce qui est reellement depose</h2>
    <div class="legal-table-wrap">
    <table class="legal-table">
      <thead>
        <tr><th>Nom</th><th>Finalite</th><th>Categorie</th><th>Duree</th><th>Editeur</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>ist_panier_v1</code></td>
          <td>Memorise les articles de ton panier</td>
          <td>Strictement necessaire</td>
          <td>Jusqu'a effacement (stockage local)</td>
          <td>iStore Tech</td>
        </tr>
        <tr>
          <td><code>ist_livraison_v1</code></td>
          <td>Memorise l'adresse et les remarques saisies dans le panier, pour ne pas les retaper. Elles ne quittent ton navigateur que dans le message WhatsApp que tu choisis d'envoyer.</td>
          <td>Strictement necessaire</td>
          <td>Jusqu'a effacement (stockage local)</td>
          <td>iStore Tech</td>
        </tr>
        <tr>
          <td><code>ist_favoris_v1</code></td>
          <td>Memorise les produits mis en favori</td>
          <td>Strictement necessaire</td>
          <td>Jusqu'a effacement (stockage local)</td>
          <td>iStore Tech</td>
        </tr>
        <tr>
          <td><code>theme</code></td>
          <td>Memorise le theme clair ou sombre choisi</td>
          <td>Strictement necessaire</td>
          <td>Jusqu'a effacement (stockage local)</td>
          <td>iStore Tech</td>
        </tr>
        <tr>
          <td><code>istore_consentement</code></td>
          <td>Memorise ton choix de cookies pour le respecter</td>
          <td>Strictement necessaire</td>
          <td>6 mois</td>
          <td>iStore Tech</td>
        </tr>
      </tbody>
    </table>
    </div>

    <h2 id="categories">Les categories</h2>
    <p><b>Strictement necessaires.</b> Indispensables au fonctionnement du site. Ils ne
    peuvent pas etre desactives. Ce sont les seuls actifs aujourd'hui.</p>
    <p><b>Mesure d'audience.</b> Compter les visites de facon anonyme. <b>Aucun outil de ce
    type n'est actif.</b> La categorie existe dans le bandeau pour le jour ou ce serait ajoute :
    elle ne se declencherait qu'apres ton accord.</p>
    <p><b>Marketing.</b> Publicite et offres ciblees. <b>Aucun outil de ce type n'est actif.</b></p>

    <h2 id="gerer">Gerer ton choix</h2>
    <p>Tu peux revenir sur ta decision a tout moment :
    <button type="button" class="cc-lien-gerer" onclick="ouvrirPreferencesCookies()">Gerer mes cookies</button>.
    Retirer une categorie supprime immediatement les cookies correspondants. Tu peux aussi
    vider le stockage de ton navigateur dans ses reglages.</p>

    <p class="legal-retour"><a href="index.html">&larr; Retour a l'accueil</a></p>
  </div>
</section>
</main>
"""

# (fichier de sortie, titre, meta, corps)
PAGES = [
  ("politique-confidentialite.html", u"Politique de confidentialite",
   u"Comment iStore Tech Dakar traite tes donnees : collecte minimale, aucun traceur publicitaire, tes droits et comment les exercer.",
   CONFIDENTIALITE),
  ("politique-cookies.html", u"Politique de cookies",
   u"La liste reelle et complete des cookies et cles de stockage utilises par iStore Tech Dakar. Aucun traceur publicitaire.",
   COOKIES),
]
