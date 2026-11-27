/* =====================================================================
   StageMatch — utilitaires d'interface (js/ui.js)
   Yo Sidaty ! Ici y'a les petits outils réutilisés par toutes les pages :
   formatage des dates, anneau de score, badges, toasts, boîte de dialogue
   de confirmation, et quelques jointures d'affichage.
   Rien à brancher : c'est purement visuel.
   ===================================================================== */

window.SM = window.SM || {};

SM.ui = (function () {

  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_ABBR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  function versDate(valeur) {
    if (!valeur) return null;
    var d = (valeur instanceof Date) ? valeur : new Date(String(valeur).replace(' ', 'T'));
    return isNaN(d.getTime()) ? null : d;
  }

  /* 2027-02-01 -> "1 février 2027" */
  function fmtDate(valeur) {
    var d = versDate(valeur);
    if (!d) return '—';
    return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* 2027-02-01 -> "01/02/2027" */
  function fmtDateCourt(valeur) {
    var d = versDate(valeur);
    if (!d) return '—';
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  /* 2026-11-18 10:12 -> "18 nov. 2026, 10:12" */
  function fmtDateHeure(valeur) {
    var d = versDate(valeur);
    if (!d) return '—';
    return d.getDate() + ' ' + MOIS_ABBR[d.getMonth()] + ' ' + d.getFullYear() + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  /* "il y a 2 h", "hier", sinon date courte */
  function depuis(valeur) {
    var d = versDate(valeur);
    if (!d) return '';
    var diff = Date.now() - d.getTime();
    var minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'à l’instant';
    if (minutes < 60) return 'il y a ' + minutes + ' min';
    var heures = Math.floor(minutes / 60);
    if (heures < 24) return 'il y a ' + heures + ' h';
    var jours = Math.floor(heures / 24);
    if (jours === 1) return 'hier';
    if (jours < 7) return 'il y a ' + jours + ' jours';
    return fmtDateCourt(d);
  }

  /* Enlève les accents et la casse : "Développeur" devient "developpeur". */
  function normaliser(valeur) {
    return String(valeur == null ? '' : valeur).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
  }

  /* Vrai si `texte` contient `terme`, accents et casse ignorés.
     Un terme vide correspond à tout : les filtres n'ont pas à tester la saisie. */
  function contient(texte, terme) {
    return normaliser(texte).indexOf(normaliser(terme)) !== -1;
  }

  function initiales(prenom, nom) {
    return ((prenom || '?')[0] + (nom || '')[0] || '').toUpperCase();
  }

  function icone(nom, classe) {
    return '<i data-lucide="' + nom + '"' + (classe ? ' class="' + classe + '"' : '') + ' aria-hidden="true"></i>';
  }

  /* --------------------- Jointures d'affichage --------------------- */
  function dans(table, predicate) {
    return (SM.db && SM.db[table] ? SM.db[table] : []).find(predicate);
  }
  function par(table, cle, id) {
    return dans(table, function (l) { return String(l[cle]) === String(id); });
  }

  var lookup = {
    utilisateur: function (id) { return par('utilisateur', 'id_user', id); },
    etudiant: function (id) { return par('etudiant', 'id_user', id); },
    professeur: function (id) { return par('professeur', 'id_user', id); },
    universite: function (id) { return par('universite', 'id_universite', id); },
    programme: function (id) { return par('programme', 'id_programme', id); },
    entreprise: function (id) { return par('entreprise', 'id_entreprise', id); },
    site: function (id) { return par('site_entreprise', 'id_site', id); },
    campagne: function (id) { return par('campagne', 'id_campagne', id); },
    competence: function (id) { return par('competence', 'id_competence', id); },
    offre: function (id) { return par('offre', 'id_offre', id); },
    candidature: function (id) { return par('candidature', 'id_candidature', id); },
    cohorte: function (id) { return par('cohorte', 'id_cohorte', id); },
    modele: function (id) { return par('modele_lettre', 'id_modele', id); }
  };

  function nomComplet(idUser) {
    var u = lookup.utilisateur(idUser);
    return u ? (u.prenom + ' ' + u.nom) : 'Utilisateur inconnu';
  }

  function competencesOffre(idOffre) {
    return (SM.db.offre_competence || [])
      .filter(function (oc) { return String(oc.id_offre) === String(idOffre); })
      .map(function (oc) { return lookup.competence(oc.id_competence); })
      .filter(Boolean);
  }

  function competencesEtudiant(idEtudiant) {
    return (SM.db.etudiant_competence || [])
      .filter(function (ec) { return String(ec.id_user) === String(idEtudiant); })
      .map(function (ec) { return lookup.competence(ec.id_competence); })
      .filter(Boolean);
  }

  /* Niveau (L3, M1, BTS2...) déduit de annee_etudes + niveaux du programme. */
  var ANNEE_PAR_NIVEAU = { L1: 1, L2: 2, L3: 3, M1: 4, M2: 5, BTS1: 1, BTS2: 2 };

  function niveauEtudiant(idEtudiant) {
    var e = lookup.etudiant(idEtudiant);
    if (!e) return null;
    var p = lookup.programme(e.id_programme);
    if (!p) return null;
    return (p.niveaux_autorises || []).find(function (n) { return ANNEE_PAR_NIVEAU[n] === Number(e.annee_etudes); }) || null;
  }

  function documentsEtudiant(idEtudiant) {
    return (SM.db.document || []).filter(function (d) { return String(d.id_etudiant) === String(idEtudiant); });
  }

  /* Les 7 critères de sp_calculer_completude, écrits une seule fois.
     [SIDATY] Le taux affiché vient de etudiant.taux_completude (colonne
     calculée) : cette liste ne sert qu'à montrer ce qui manque. */
  function criteresCompletude(e) {
    var etu = e || {};
    var docs = documentsEtudiant(etu.id_user);
    var comps = competencesEtudiant(etu.id_user);
    return [
      { cle: 'presentation', label: 'Présentation rédigée', fait: !!(etu.presentation && etu.presentation.trim()) },
      { cle: 'dispo', label: 'Dates de disponibilité', fait: !!(etu.date_dispo_debut && etu.date_dispo_fin) },
      { cle: 'duree', label: 'Durée souhaitée', fait: !!etu.duree_souhaitee },
      { cle: 'zones', label: 'Zones souhaitées', fait: !!(etu.zones && etu.zones.trim()) },
      { cle: 'modalite', label: 'Modalité de stage', fait: !!etu.modalite },
      { cle: 'competences', label: 'Au moins une compétence', fait: comps.length > 0 },
      { cle: 'cv', label: 'CV déposé (PDF)', fait: docs.some(function (d) { return d.type === 'cv'; }) }
    ];
  }

  /* --------------------- Badges --------------------- */
  function badgeClasse(valeur) { return SM.BADGES[valeur] || 'badge-neutral'; }
  function badgeIcone(valeur) { return SM.ICONES_STATUT[valeur] || 'circle'; }

  /* badge() renvoie du HTML injecté via x-html : on échappe le libellé. */
  function echapper(texte) {
    return String(texte).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function badge(enumName, valeur) {
    if (valeur === null || valeur === undefined || valeur === '') return '<span class="badge badge-neutral">—</span>';
    return '<span class="badge ' + badgeClasse(valeur) + '">' + icone(badgeIcone(valeur)) + echapper(SM.label(enumName, valeur)) + '</span>';
  }

  /* --------------------- Anneau de score --------------------- */
  function classeScore(score) {
    if (score >= 75) return 'ring-bon';
    if (score >= 50) return 'ring-moyen';
    return 'ring-faible';
  }

  /* Renvoie du SVG prêt à injecter avec x-html */
  function anneau(score, taille) {
    var s = Math.max(0, Math.min(100, Number(score) || 0));
    var t = taille || 64;
    var trait = t >= 100 ? 8 : (t >= 60 ? 6 : 4);
    var r = (t / 2) - trait;
    var circonference = 2 * Math.PI * r;
    var offset = circonference * (1 - s / 100);
    return '<div class="ring ' + classeScore(s) + '" style="width:' + t + 'px;height:' + t + 'px" role="img" aria-label="Score de correspondance : ' + s + ' sur 100">'
      + '<svg width="' + t + '" height="' + t + '" aria-hidden="true">'
      + '<circle class="ring-track" cx="' + t / 2 + '" cy="' + t / 2 + '" r="' + r + '" fill="none" stroke-width="' + trait + '"></circle>'
      + '<circle class="ring-bar" cx="' + t / 2 + '" cy="' + t / 2 + '" r="' + r + '" fill="none" stroke-width="' + trait + '" stroke-linecap="round" stroke-dasharray="' + circonference.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"></circle>'
      + '</svg><span class="ring-val">' + s + '</span></div>';
  }

  function classeTaux(taux) {
    if (taux >= 80) return 'progress-success';
    if (taux >= 50) return '';
    return 'progress-warn';
  }

  /* --------------------- Toasts --------------------- */
  function toast(message, type) {
    if (!message) return;
    var conteneur = document.querySelector('.toasts');
    if (!conteneur) {
      conteneur = document.createElement('div');
      conteneur.className = 'toasts';
      conteneur.setAttribute('aria-live', 'polite');
      conteneur.setAttribute('aria-atomic', 'true');
      document.body.appendChild(conteneur);
    }
    var variante = type === 'success' ? 'toast-success' : (type === 'error' ? 'toast-error' : 'toast-info');
    var nomIcone = type === 'success' ? 'check-circle-2' : (type === 'error' ? 'alert-circle' : 'info');
    var el = document.createElement('div');
    el.className = 'toast ' + variante;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = icone(nomIcone) + '<div>' + message + '</div>';
    conteneur.appendChild(el);
    if (window.lucide) lucide.createIcons();
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(function () { el.remove(); }, 260);
    }, 4600);
  }

  /* --------------------- Confirmation (dialogue natif) --------------------- */
  function confirmer(opts) {
    var o = opts || {};
    return new Promise(function (resolve) {
      var dlg = document.createElement('dialog');
      dlg.className = 'dialog';
      dlg.setAttribute('aria-labelledby', 'dlg-titre');
      dlg.innerHTML = ''
        + '<div class="dialog-head"><h2 class="dialog-title" id="dlg-titre">' + (o.titre || 'Confirmer l’action') + '</h2></div>'
        + '<div class="dialog-body">' + (o.message || '') + '</div>'
        + '<div class="dialog-foot">'
        + '<button type="button" class="btn btn-secondary" data-annuler>' + (o.annuler || 'Annuler') + '</button>'
        + '<button type="button" class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-ok>' + (o.confirmer || 'Confirmer') + '</button>'
        + '</div>';
      document.body.appendChild(dlg);

      /* La promesse se résout au clic, pas seulement sur l'événement `close` :
         certains navigateurs (et les onglets en arrière-plan) diffèrent `close`,
         ce qui laissait la confirmation bloquée pour toujours. */
      var terminee = false;
      function terminer(valeur) {
        if (terminee) return;
        terminee = true;
        try { if (dlg.open) dlg.close(valeur); } catch (e) { /* déjà fermé */ }
        dlg.remove();
        resolve(valeur === 'ok');
      }

      dlg.querySelector('[data-annuler]').addEventListener('click', function () { terminer('annuler'); });
      dlg.querySelector('[data-ok]').addEventListener('click', function () { terminer('ok'); });
      /* Filet de sécurité : Échap, clic sur le fond ou fermeture programmée. */
      dlg.addEventListener('close', function () { terminer(dlg.returnValue); });
      if (window.lucide) lucide.createIcons();
      dlg.showModal();
      dlg.querySelector('[data-ok]').focus();
    });
  }

  /* --------------------- Lettre : variables --------------------- */
  var VARIABLES_LETTRE = ['nom', 'entreprise', 'poste', 'competences'];

  /* Construit '{{nom}}' par concaténation : aucune accolade littérale dans
     le HTML, donc Blade ne tente pas de l'évaluer. */
  function varLettre(nom) {
    return '{' + '{' + nom + '}' + '}';
  }

  function lettreRendue(contenu, donnees) {
    var d = donnees || {};
    return String(contenu || '')
      .replace(/\{\{\s*nom\s*\}\}/gi, d.nom || '')
      .replace(/\{\{\s*entreprise\s*\}\}/gi, d.entreprise || '')
      .replace(/\{\{\s*poste\s*\}\}/gi, d.poste || '')
      .replace(/\{\{\s*competences\s*\}\}/gi, d.competences || '');
  }

  /* Le presse-papiers est refusé hors contexte sécurisé, quand l'onglet n'a pas
     le focus ou sans geste utilisateur. On retombe alors sur la zone de texte
     classique, sinon le lien serait perdu. */
  function copierViaZoneTexte(texte) {
    try {
      var zone = document.createElement('textarea');
      zone.value = texte;
      zone.setAttribute('readonly', '');
      zone.style.position = 'fixed';
      zone.style.top = '-1000px';
      zone.style.opacity = '0';
      document.body.appendChild(zone);
      zone.select();
      var okCopie = document.execCommand('copy');
      zone.remove();
      return okCopie;
    } catch (e) {
      return false;
    }
  }

  function copier(texte) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texte)
        .then(function () { return true; })
        .catch(function () { return copierViaZoneTexte(texte); });
    }
    return Promise.resolve(copierViaZoneTexte(texte));
  }

  return {
    fmtDate: fmtDate,
    fmtDateCourt: fmtDateCourt,
    fmtDateHeure: fmtDateHeure,
    depuis: depuis,
    initiales: initiales,
    icone: icone,
    badge: badge,
    badgeClasse: badgeClasse,
    badgeIcone: badgeIcone,
    classeScore: classeScore,
    anneau: anneau,
    classeTaux: classeTaux,
    toast: toast,
    confirmer: confirmer,
    lettreRendue: lettreRendue,
    varLettre: varLettre,
    VARIABLES_LETTRE: VARIABLES_LETTRE,
    copier: copier,
    contient: contient,
    nomComplet: nomComplet,
    competencesOffre: competencesOffre,
    competencesEtudiant: competencesEtudiant,
    niveauEtudiant: niveauEtudiant,
    ANNEE_PAR_NIVEAU: ANNEE_PAR_NIVEAU,
    documentsEtudiant: documentsEtudiant,
    criteresCompletude: criteresCompletude,
    utilisateur: lookup.utilisateur,
    etudiant: lookup.etudiant,
    professeur: lookup.professeur,
    universite: lookup.universite,
    programme: lookup.programme,
    entreprise: lookup.entreprise,
    site: lookup.site,
    campagne: lookup.campagne,
    competence: lookup.competence,
    offre: lookup.offre,
    candidature: lookup.candidature,
    cohorte: lookup.cohorte
  };
})();
