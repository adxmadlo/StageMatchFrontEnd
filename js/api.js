/* =====================================================================
   StageMatch — adaptateur API (js/api.js)
   Yo Sidaty ! C'est LE fichier que tu vas brancher. Tout le réseau passe
   par UNE seule fonction : requete(). En dessous, le routeur mock imite
   tes endpoints pour que la démo tourne sans PHP.
   Pour passer en vrai : mets USE_MOCK = false (et adapte API_BASE si besoin).
   Le fetch réel est déjà écrit plus bas, y compris le jeton CSRF de Laravel.
   Chaque fonction renvoie TOUJOURS { ok, data, message, erreurs }.
   Les noms des fonctions = ceux de tes procédures stockées.
   ===================================================================== */

window.SM = window.SM || {};

/* [SIDATY] Le seul interrupteur : true = données de démo, false = ton backend. */
const USE_MOCK = true;

/* [SIDATY] Base de tes routes Laravel. */
const API_BASE = '/api';

/* Petite latence pour que les états de chargement soient visibles en démo. */
const LATENCE_MOCK = 300;

/* Clé de sauvegarde locale de la démo (pratique pour naviguer entre les pages). */
const CLE_DEMO = 'stagematch_demo_db_v1';

var _db = (function chargerBaseDemo() {
  try {
    var brut = localStorage.getItem(CLE_DEMO);
    if (brut) return JSON.parse(brut);
  } catch (e) { /* file:// ou navigation privée : on reste en mémoire */ }
  return JSON.parse(JSON.stringify(SM.mock));
})();

function sauverBaseDemo() {
  try { localStorage.setItem(CLE_DEMO, JSON.stringify(_db)); } catch (e) { /* pas grave */ }
}

/* Accès lecture seule pour les jointures d'affichage dans les pages.
   Jamais d'écriture ici : les mutations passent par SM.api. */
Object.defineProperty(SM, 'db', { get: function () { return _db; } });

/* ------------------------------------------------------------------ */
/* Helpers internes                                                    */
/* ------------------------------------------------------------------ */
function copie(x) { return JSON.parse(JSON.stringify(x)); }
function ok(data, message) { return { ok: true, data: data === undefined ? null : data, message: message || '' }; }
function ko(message, data) { return { ok: false, data: data === undefined ? null : data, message: message || 'Une erreur est survenue.' }; }
function aujourdhui() { return new Date().toISOString().slice(0, 10); }
function maintenant() { return new Date().toISOString().slice(0, 19).replace('T', ' '); }
function nombre(v) { return Number(v); }

var CLES = {
  universite: 'id_universite', programme: 'id_programme', entreprise: 'id_entreprise',
  site_entreprise: 'id_site', accord: 'id_accord', campagne: 'id_campagne',
  competence: 'id_competence', modele_lettre: 'id_modele', utilisateur: 'id_user',
  etudiant: 'id_user', professeur: 'id_user', cohorte: 'id_cohorte', offre: 'id_offre',
  offre_competence: null, etudiant_competence: null, candidature: 'id_candidature',
  historique_candidature: 'id_historique', note_interne: 'id_note', entretien: 'id_entretien',
  choix_stage: 'id_choix', convention: 'id_convention', document: 'id_document',
  avis_pedagogique: 'id_avis', recommandation: 'id_recommandation',
  notification: 'id_notification', invitation: 'id_invitation'
};

/* Unicité côté base (UNIQUE KEY). On la rejoue pour un message propre. */
var UNIQUES = {
  utilisateur: ['email'],
  universite: ['sigle'],
  entreprise: ['nom'],
  competence: ['libelle'],
  offre: ['reference'],
  invitation: ['token']
};

/* ON DELETE RESTRICT : on refuse la suppression si c'est référencé. */
var REFERENCES = {
  universite: [['programme', 'id_universite'], ['etudiant', 'id_universite'], ['professeur', 'id_universite'], ['accord', 'id_universite']],
  programme: [['etudiant', 'id_programme'], ['offre', 'id_programme'], ['cohorte', 'id_programme']],
  entreprise: [['site_entreprise', 'id_entreprise'], ['offre', 'id_entreprise'], ['utilisateur', 'id_entreprise'], ['accord', 'id_entreprise']],
  site_entreprise: [['offre', 'id_site']],
  campagne: [['offre', 'id_campagne'], ['choix_stage', 'id_campagne']],
  competence: [['offre_competence', 'id_competence'], ['etudiant_competence', 'id_competence']],
  modele_lettre: [['candidature', 'id_modele']]
};

function trouver(table, idCle, id) {
  return (_db[table] || []).find(function (l) { return String(l[idCle]) === String(id); });
}

function suivantId(table) {
  var cle = CLES[table];
  var max = 0;
  (_db[table] || []).forEach(function (l) { if (nombre(l[cle]) > max) max = nombre(l[cle]); });
  return max + 1;
}

/* ------------------------------------------------------------------ */
/* Score de matching — copie de sp_calculer_score                      */
/* [REGLE] Compétences 60 / disponibilité 25 / durée 15 = 100 max.     */
/* ------------------------------------------------------------------ */
function calculerDetailsScore(idEtudiant, idOffre) {
  var etudiant = trouver('etudiant', 'id_user', idEtudiant);
  var offre = trouver('offre', 'id_offre', idOffre);
  if (!etudiant || !offre) return null;

  var requises = (_db.offre_competence || []).filter(function (oc) { return nombre(oc.id_offre) === nombre(idOffre); });
  var possedees = (_db.etudiant_competence || []).filter(function (ec) { return nombre(ec.id_user) === nombre(idEtudiant); });
  var okComp = requises.filter(function (r) {
    return possedees.some(function (p) { return nombre(p.id_competence) === nombre(r.id_competence); });
  });

  var pointsComp = requises.length === 0 ? 60 : Math.round(60 * okComp.length / requises.length);

  var dispo = 0;
  if (etudiant.date_dispo_debut && etudiant.date_dispo_fin) {
    var dDeb = new Date(etudiant.date_dispo_debut), dFin = new Date(etudiant.date_dispo_fin);
    var oDeb = new Date(offre.date_debut), oFin = new Date(offre.date_fin);
    if (dDeb <= oDeb && dFin >= oFin) dispo = 25;
    else if (dDeb <= oFin && dFin >= oDeb) dispo = 12;
  }

  var pointsDuree = 0;
  if (etudiant.duree_souhaitee) {
    var ecart = Math.abs(nombre(etudiant.duree_souhaitee) - nombre(offre.duree_mois));
    pointsDuree = ecart === 0 ? 15 : (ecart === 1 ? 8 : 0);
  }

  var total = pointsComp + dispo + pointsDuree;
  var explication = 'Competences : ' + pointsComp + '/60 (' + okComp.length + ' sur ' + requises.length + ' requises)'
    + ' ; Disponibilite : ' + dispo + '/25 ; Duree : ' + pointsDuree + '/15';

  return {
    score: total,
    explication_score: explication,
    competences: { points: pointsComp, max: 60, ok: okComp.length, req: requises.length },
    disponibilite: { points: dispo, max: 25 },
    duree: { points: pointsDuree, max: 15 }
  };
}

/* Copie de sp_calculer_completude : 5 champs profil + compétences + CV, sur 7. */
function calculerCompletudeInterne(idEtudiant) {
  var e = trouver('etudiant', 'id_user', idEtudiant);
  if (!e) return 0;
  var pts = 0;
  if (e.presentation && String(e.presentation).trim() !== '') pts++;
  if (e.date_dispo_debut && e.date_dispo_fin) pts++;
  if (e.duree_souhaitee) pts++;
  if (e.zones && String(e.zones).trim() !== '') pts++;
  if (e.modalite) pts++;
  var nbComp = (_db.etudiant_competence || []).filter(function (ec) { return nombre(ec.id_user) === nombre(idEtudiant); }).length;
  if (nbComp > 0) pts++;
  var aCv = (_db.document || []).some(function (d) { return nombre(d.id_etudiant) === nombre(idEtudiant) && d.type === 'cv'; });
  if (aCv) pts++;
  var taux = Math.round(100 * pts / 7);
  e.taux_completude = taux;
  return taux;
}

/* Identité côté serveur : en démo on lit la session locale, en vrai c'est
   auth()->id() ou ton middleware qui répond. Le front ne l'envoie jamais. */
function idSession() {
  return SM.session ? SM.session.lireId() : null;
}

/* [REGLE] offre.reference est une colonne calculée : on la fabrique ici,
   jamais dans le formulaire. Un trigger MySQL peut faire pareil. */
function genererReferenceOffre(offre) {
  var ent = trouver('entreprise', 'id_entreprise', offre.id_entreprise);
  var base = ent ? ent.nom : 'OFF';
  var prefixe = base.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'OFF';
  var annee = String(offre.date_debut || aujourdhui()).slice(0, 4);
  var debut = prefixe + '-' + annee + '-';
  var numero = (_db.offre || []).filter(function (o) { return String(o.reference || '').indexOf(debut) === 0; }).length + 1;
  return debut + String(numero).padStart(3, '0');
}

function synchroniserCompetencesOffre(idOffre, ids) {
  if (!Array.isArray(ids)) return;
  _db.offre_competence = (_db.offre_competence || []).filter(function (oc) {
    return nombre(oc.id_offre) !== nombre(idOffre);
  });
  ids.forEach(function (id) {
    _db.offre_competence.push({ id_offre: nombre(idOffre), id_competence: nombre(id) });
  });
}

function ajouterNotification(idUser, evenement) {
  _db.notification.push({
    id_notification: suivantId('notification'),
    id_user: nombre(idUser),
    evenement: evenement,
    lu: 0,
    date_creation: maintenant()
  });
}

function emailExiste(email, saufId) {
  return (_db.utilisateur || []).some(function (u) {
    return String(u.email).toLowerCase() === String(email).trim().toLowerCase() && nombre(u.id_user) !== nombre(saufId);
  });
}

/* [REGLE] RG-10 : une entreprise n'écrit que sur les candidatures issues de
   SES offres. Le mock le vérifie ici comme le fera ton middleware Laravel :
   le front cache des boutons, il ne protège rien. */
function candidatureDeLEntreprise(idCandidature) {
  var cand = trouver('candidature', 'id_candidature', idCandidature);
  if (!cand) return null;
  var offre = trouver('offre', 'id_offre', cand.id_offre);
  var auteur = trouver('utilisateur', 'id_user', idSession());
  if (!offre || !auteur || !auteur.id_entreprise) return null;
  return String(offre.id_entreprise) === String(auteur.id_entreprise) ? cand : null;
}

/* ------------------------------------------------------------------ */
/* LA fonction réseau — tout passe par elle                            */
/* ------------------------------------------------------------------ */
async function requete(chemin, options) {
  var opts = options || {};
  var methode = opts.methode || 'GET';
  var corps = opts.corps || null;
  var params = opts.params || null;

  if (USE_MOCK) {
    await new Promise(function (r) { setTimeout(r, LATENCE_MOCK); });
    try {
      return routeurMock(methode, chemin, corps, params);
    } catch (e) {
      console.error('[StageMatch mock]', e);
      return ko('Erreur technique pendant la démo. Regarde la console.');
    }
  }

  /* ==================================================================
     LE VRAI APPEL RÉSEAU (actif dès que USE_MOCK = false).
     Convention attendue côté Laravel : { ok, data, message }.
     - validation 422 : on remonte json.errors dans `erreurs`
     - session      : cookies Laravel + jeton CSRF si tu as la <meta>
     ================================================================== */
  var url = new URL(API_BASE + chemin, window.location.origin);
  if (params) {
    Object.keys(params).forEach(function (k) {
      if (params[k] !== null && params[k] !== undefined && params[k] !== '') url.searchParams.set(k, params[k]);
    });
  }

  var entetes = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  };
  var jeton = document.querySelector('meta[name="csrf-token"]');
  if (jeton) entetes['X-CSRF-TOKEN'] = jeton.getAttribute('content');

  var reponse;
  try {
    reponse = await fetch(url.toString(), {
      method: methode,
      headers: entetes,
      credentials: 'same-origin',
      body: corps ? JSON.stringify(corps) : undefined
    });
  } catch (e) {
    return ko('Connexion au serveur impossible. Vérifiez votre réseau.');
  }

  var json = {};
  try { json = await reponse.json(); } catch (e) { json = {}; }

  if (!reponse.ok) {
    var erreur = ko(json.message || 'Erreur serveur (' + reponse.status + ').', json.data || null);
    erreur.erreurs = json.errors || null;
    return erreur;
  }
  return ok(json.data === undefined ? null : json.data, json.message || '');
}

/* ------------------------------------------------------------------ */
/* Routeur mock — imite les endpoints Laravel                          */
/* ------------------------------------------------------------------ */
function routeurMock(methode, chemin, corps, params) {
  var morceaux = String(chemin).replace(/^\/+|\/+$/g, '').split('/');
  var ressource = morceaux[0];
  var id = morceaux[1];
  var action = morceaux[2];
  var c = corps || {};

  /* ---------------- Authentification ---------------- */
  if (ressource === 'auth') {
    /* Cartes de démonstration : le backend expose /api/auth/demo (sans mot de passe, en local).
       Le mock imite ce comportement : on ne vérifie que l'existence du compte. */
    if (action === undefined && id === 'demo') {
      var ud = (_db.utilisateur || []).find(function (x) { return String(x.email).toLowerCase() === String(c.email || '').trim().toLowerCase(); });
      if (!ud) return ko('Ce compte de démonstration n’existe pas dans le jeu de données.');
      if (ud.etat === 'desactive') return ko('Ce compte est désactivé. Contactez l’administrateur.');
      return ok({ utilisateur: copie(ud) }, 'Connexion réussie. Bienvenue ' + ud.prenom + ' !');
    }

    if (action === undefined && id === 'connexion') {
      var u = (_db.utilisateur || []).find(function (x) { return String(x.email).toLowerCase() === String(c.email || '').trim().toLowerCase(); });
      /* [SIDATY] Ici on ne vérifie pas le mot de passe : pas de hash dans le front.
         Ton endpoint renverra 401 si les identifiants sont faux. */
      if (!u) return ko('E-mail ou mot de passe incorrect.');
      if (u.etat === 'invite') return ko('Compte non activé. Utilisez le lien reçu par e-mail.');
      if (u.etat === 'desactive') return ko('Ce compte est désactivé. Contactez l’administrateur.');
      return ok({ utilisateur: copie(u) }, 'Connexion réussie. Bienvenue ' + u.prenom + ' !');
    }

    if (id === 'inscription') {
      var eMail = String(c.email || '').trim();
      if (emailExiste(eMail)) return ko('Cette adresse e-mail est déjà utilisée.');
      var idUser = suivantId('utilisateur');
      var nouvelUtilisateur = {
        id_user: idUser, id_entreprise: null, email: eMail, nom: c.nom, prenom: c.prenom,
        telephone: c.telephone || null, role: 'etudiant', etat: 'actif',
        tentatives_echec: 0, bloque_jusqua: null, date_creation: maintenant()
      };
      _db.utilisateur.push(nouvelUtilisateur);
      _db.etudiant.push({
        id_user: idUser, id_universite: nombre(c.id_universite), id_programme: nombre(c.id_programme),
        id_cohorte: null, matricule: c.matricule, filiere: c.filiere || null, classe: c.classe || null,
        annee_etudes: nombre(c.annee_etudes), presentation: c.presentation || null,
        date_dispo_debut: c.date_dispo_debut || null, date_dispo_fin: c.date_dispo_fin || null,
        duree_souhaitee: c.duree_souhaitee ? nombre(c.duree_souhaitee) : null,
        zones: c.zones || null, modalite: c.modalite || null,
        etat_revue: 'a_valider', taux_completude: 0,
        consentement_partage: c.consentement_partage ? 1 : 0,
        date_consentement: c.consentement_partage ? maintenant() : null
      });
      (c.competences || []).forEach(function (idComp) {
        _db.etudiant_competence.push({ id_user: idUser, id_competence: nombre(idComp) });
      });
      calculerCompletudeInterne(idUser);
      ajouterNotification(idUser, 'Bienvenue sur StageMatch : complétez votre profil et déposez votre CV');
      sauverBaseDemo();
      return ok({ utilisateur: copie(nouvelUtilisateur) }, 'Compte créé. Votre dossier est en attente de validation pédagogique.');
    }

    if (id === 'activation') {
      var inv = (_db.invitation || []).find(function (i) { return i.token === c.token; });
      if (!inv) return ko('Lien d’activation invalide.');
      if (inv.statut === 'activee') return ko('Cette invitation a déjà été utilisée.');
      if (new Date(inv.date_expiration) < new Date()) {
        inv.statut = 'expiree';
        sauverBaseDemo();
        return ko('Cette invitation a expiré (7 jours). Demandez-en une nouvelle à l’administrateur.');
      }
      var uInvite = trouver('utilisateur', 'id_user', inv.id_user);
      if (!uInvite) return ko('Compte introuvable.');
      uInvite.etat = 'actif';
      inv.statut = 'activee';
      sauverBaseDemo();
      return ok({ utilisateur: copie(uInvite) }, 'Compte activé. Vous pouvez vous connecter.');
    }

    if (id === 'mot-de-passe-oublie') {
      /* [SIDATY] Ton endpoint envoie le mail de réinitialisation. On répond
         toujours OK pour ne pas révéler si l'adresse existe (bonne pratique). */
      return ok(null, 'Si un compte existe avec cette adresse, un e-mail de réinitialisation vient d’être envoyé.');
    }
  }

  /* ---------------- Candidatures : sp_postuler / sp_changer_statut ---------------- */
  if (ressource === 'candidatures') {
    if (methode === 'POST' && !id) {
      var idEtudiant = idSession();
      if (!idEtudiant) return ko('Session expirée : reconnectez-vous.');
      var offre = trouver('offre', 'id_offre', c.id_offre);
      if (!offre) return ko('Offre introuvable.');
      /* [REGLE] trg_candidature_bi : offre publiée + date limite non dépassée. */
      if (offre.etat !== 'publie') return ko('Candidature refusée : cette offre n’est pas publiée.');
      if (new Date(offre.date_limite) < new Date(aujourdhui())) return ko('Candidature refusée : la date limite est dépassée.');
      var deja = (_db.candidature || []).some(function (x) {
        return nombre(x.id_etudiant) === nombre(idEtudiant) && nombre(x.id_offre) === nombre(c.id_offre);
      });
      /* [REGLE] uq_candidature (id_etudiant, id_offre) : une seule candidature par offre. */
      if (deja) return ko('Vous avez déjà candidaté à cette offre.');

      var idCand = suivantId('candidature');
      var nouvelle = {
        id_candidature: idCand, id_etudiant: nombre(idEtudiant), id_offre: nombre(c.id_offre),
        id_modele: c.id_modele ? nombre(c.id_modele) : null,
        reference: 'CAN-2027-' + String(idCand).padStart(5, '0'),
        date_envoi: maintenant(), score: 0, explication_score: null,
        statut: 'en_attente', lettre: c.lettre || null
      };
      _db.candidature.push(nouvelle);
      var details = calculerDetailsScore(nouvelle.id_etudiant, nouvelle.id_offre);
      nouvelle.score = details.score;
      nouvelle.explication_score = details.explication_score;
      /* [REGLE] trg_candidature_ai : l'historique démarre tout seul. */
      _db.historique_candidature.push({
        id_historique: suivantId('historique_candidature'), id_candidature: idCand,
        id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente',
        date_changement: maintenant(), commentaire: 'Candidature déposée'
      });
      if (offre.id_entreprise) {
        var recruteur = (_db.utilisateur || []).find(function (x) { return nombre(x.id_entreprise) === nombre(offre.id_entreprise) && x.role === 'entreprise'; });
        if (recruteur) ajouterNotification(recruteur.id_user, 'Nouvelle candidature — ' + offre.intitule);
      }
      ajouterNotification(nouvelle.id_etudiant, 'Candidature envoyée — ' + offre.intitule + ' (score ' + nouvelle.score + '/100)');
      sauverBaseDemo();
      return ok(copie(nouvelle), 'Candidature envoyée. Référence ' + nouvelle.reference + '.');
    }

    if (methode === 'PATCH' && action === 'statut') {
      var cand = trouver('candidature', 'id_candidature', id);
      if (!cand) return ko('Candidature introuvable.');
      var valeurs = SM.ENUMS.statut_candidature.map(function (s) { return s.value; });
      if (valeurs.indexOf(c.statut) === -1) return ko('Statut inconnu.');
      var ancien = cand.statut;
      if (ancien === c.statut) return ok(copie(cand), 'Statut inchangé.');

      cand.statut = c.statut;
      /* [REGLE] trg_candidature_au : une ligne d'historique par changement. */
      _db.historique_candidature.push({
        id_historique: suivantId('historique_candidature'), id_candidature: cand.id_candidature,
        id_auteur: idSession(), ancien_statut: ancien, nouveau_statut: c.statut,
        date_changement: maintenant(), commentaire: c.commentaire || null
      });

      /* [REGLE] si accepté, la bdd crée la ligne choix_stage (INSERT IGNORE). */
      if (c.statut === 'accepte') {
        var existeChoix = (_db.choix_stage || []).some(function (ch) { return nombre(ch.id_candidature) === nombre(cand.id_candidature); });
        if (!existeChoix) {
          var offreCand = trouver('offre', 'id_offre', cand.id_offre);
          _db.choix_stage.push({
            id_choix: suivantId('choix_stage'), id_candidature: cand.id_candidature,
            id_etudiant: cand.id_etudiant, id_campagne: offreCand.id_campagne,
            statut: 'en_attente', date_decision: null
          });
        }
      }
      var libelle = SM.label('statut_candidature', c.statut);
      ajouterNotification(cand.id_etudiant, 'Nouveau statut de votre candidature : ' + libelle);
      sauverBaseDemo();
      return ok(copie(cand), 'Statut mis à jour : ' + libelle + '.');
    }
  }

  /* ---------------- Choix de stage ---------------- */
  if (ressource === 'choix' && action === 'confirmer') {
    var choix = trouver('choix_stage', 'id_choix', id);
    if (!choix) return ko('Choix introuvable.');
    /* [REGLE] sp_confirmer_choix : un choix déjà traité ne se rejoue pas. */
    if (choix.statut !== 'en_attente') return ko('Ce choix a déjà été traité.');

    /* Les autres choix en attente de la même campagne sont déclinés. */
    (_db.choix_stage || []).forEach(function (ch) {
      if (nombre(ch.id_etudiant) === nombre(choix.id_etudiant) && nombre(ch.id_campagne) === nombre(choix.id_campagne)
        && nombre(ch.id_choix) !== nombre(choix.id_choix) && ch.statut === 'en_attente') {
        ch.statut = 'decline';
        ch.date_decision = maintenant();
      }
    });
    choix.statut = 'confirme';
    choix.date_decision = maintenant();

    /* [REGLE] la convention est créée en 'a_preparer' avec les dates de l'offre. */
    var candChoix = trouver('candidature', 'id_candidature', choix.id_candidature);
    var offreChoix = trouver('offre', 'id_offre', candChoix.id_offre);
    var convention = (_db.convention || []).find(function (cv) { return nombre(cv.id_choix) === nombre(choix.id_choix); });
    if (!convention) {
      convention = {
        id_convention: suivantId('convention'), id_choix: choix.id_choix, statut: 'a_preparer',
        date_signature: null, date_debut_stage: offreChoix.date_debut, date_fin_stage: offreChoix.date_fin
      };
      _db.convention.push(convention);
    }
    var admin = (_db.utilisateur || []).find(function (x) { return x.role === 'administrateur'; });
    if (admin) ajouterNotification(admin.id_user, 'Choix confirmé : convention à préparer (' + offreChoix.reference + ')');
    ajouterNotification(choix.id_etudiant, 'Stage confirmé — ' + offreChoix.intitule + '. Votre convention est en préparation.');
    sauverBaseDemo();
    return ok({ choix: copie(choix), convention: copie(convention) }, 'Stage confirmé. La convention va être préparée.');
  }

  if (ressource === 'choix' && action === 'decliner') {
    var choixD = trouver('choix_stage', 'id_choix', id);
    if (!choixD) return ko('Choix introuvable.');
    if (choixD.statut !== 'en_attente') return ko('Ce choix a déjà été traité.');
    choixD.statut = 'decline';
    choixD.date_decision = maintenant();
    ajouterNotification(choixD.id_etudiant, 'Vous avez décliné la proposition de stage.');
    sauverBaseDemo();
    return ok(copie(choixD), 'Proposition déclinée.');
  }

  /* ---------------- Score / complétude ---------------- */
  /* Aperçu avant candidature (lecture seule, rien n'est écrit). */
  if (ressource === 'scores') {
    var det = calculerDetailsScore(c.id_etudiant, c.id_offre);
    if (!det) return ko('Impossible de calculer le score.');
    return ok({ score: det.score, explication_score: det.explication_score, details: det }, '');
  }

  if (ressource === 'completude') {
    var taux = calculerCompletudeInterne(id);
    sauverBaseDemo();
    return ok({ taux_completude: taux }, 'Profil mis à jour.');
  }

  /* ---------------- Documents ---------------- */
  if (ressource === 'documents' && methode === 'POST') {
    var idDocEtudiant = idSession();
    if (!idDocEtudiant) return ko('Session expirée : reconnectez-vous.');
    var nouveauDoc = {
      id_document: suivantId('document'), id_etudiant: nombre(idDocEtudiant), type: c.type,
      chemin_fichier: '/uploads/' + idDocEtudiant + '/' + (c.nom_fichier || 'document.pdf'),
      statut: 'a_valider', date_depot: maintenant()
    };
    _db.document.push(nouveauDoc);
    calculerCompletudeInterne(idDocEtudiant);
    var prof = (_db.professeur || [])[0];
    if (prof) ajouterNotification(prof.id_user, 'Pièce reçue à examiner — ' + SM.label('type_document', c.type));
    sauverBaseDemo();
    return ok(copie(nouveauDoc), 'Document déposé. Il sera validé par votre référent.');
  }

  /* ---------------- Invitations ---------------- */
  if (ressource === 'invitations' && methode === 'POST' && !action) {
    if (emailExiste(c.email)) return ko('Cette adresse e-mail est déjà utilisée.');
    var idNouveau = suivantId('utilisateur');
    var nouvelU = {
      id_user: idNouveau, id_entreprise: c.id_entreprise ? nombre(c.id_entreprise) : null,
      email: String(c.email).trim(), nom: c.nom, prenom: c.prenom, telephone: c.telephone || null,
      role: c.role, etat: 'invite', tentatives_echec: 0, bloque_jusqua: null, date_creation: maintenant()
    };
    _db.utilisateur.push(nouvelU);
    if (c.role === 'professeur') {
      _db.professeur.push({
        id_user: idNouveau, id_universite: nombre(c.id_universite), matricule: c.matricule || ('PROF-' + idNouveau),
        specialite: c.specialite || null, annee_experience: 0
      });
    }
    var token = 'inv-' + Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 6);
    var dateExp = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
    var invNew = {
      id_invitation: suivantId('invitation'), id_user: idNouveau, token: token,
      date_creation: maintenant(), date_expiration: dateExp, statut: 'en_attente'
    };
    _db.invitation.push(invNew);
    sauverBaseDemo();
    return ok({ utilisateur: copie(nouvelU), invitation: copie(invNew) }, 'Invitation créée pour ' + c.email + '.');
  }

  /* Renvoi : on rafraîchit l'invitation existante, on n'en crée pas une deuxième. */
  if (ressource === 'invitations' && action === 'renvoyer') {
    var invRenvoi = trouver('invitation', 'id_invitation', id);
    if (!invRenvoi) return ko('Invitation introuvable.');
    invRenvoi.token = 'inv-' + Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 6);
    invRenvoi.date_creation = maintenant();
    invRenvoi.date_expiration = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
    invRenvoi.statut = 'en_attente';
    sauverBaseDemo();
    return ok(copie(invRenvoi), 'Invitation renvoyée.');
  }

  /* ---------------- Entretien (entreprise) ---------------- */
  if (ressource === 'entretien' && methode === 'POST') {
    var candEnt = candidatureDeLEntreprise(c.id_candidature);
    if (!candEnt) return ko('Candidature introuvable pour votre entreprise.');
    var dateHeure = String(c.date_heure || '').trim();
    if (!dateHeure) return ko('La date et l’heure de l’entretien sont obligatoires.');
    if (!String(c.lieu || '').trim()) return ko('Le lieu de l’entretien est obligatoire.');
    if (new Date(dateHeure.replace(' ', 'T')) <= new Date()) {
      return ko('Planifiez l’entretien à une date future.');
    }
    var entretienCree = {
      id_entretien: suivantId('entretien'), id_candidature: nombre(candEnt.id_candidature),
      date_heure: dateHeure, lieu: String(c.lieu).trim(),
      intervenants: c.intervenants ? String(c.intervenants).trim() : null
    };
    _db.entretien.push(entretienCree);
    /* [REGLE] L'étudiant est notifié par le serveur, jamais par le front. */
    ajouterNotification(candEnt.id_etudiant,
      'Entretien planifié le ' + dateHeure.slice(8, 10) + '/' + dateHeure.slice(5, 7) + ' à ' + dateHeure.slice(11, 16) + ' — ' + entretienCree.lieu);
    sauverBaseDemo();
    return ok(copie(entretienCree), 'Entretien planifié. L’étudiant est notifié.');
  }

  /* ---------------- Notes internes (entreprise) ---------------- */
  if (ressource === 'note_interne' && methode === 'POST') {
    var candNote = candidatureDeLEntreprise(c.id_candidature);
    if (!candNote) return ko('Candidature introuvable pour votre entreprise.');
    if (!String(c.contenu || '').trim()) return ko('La note ne peut pas être vide.');
    var noteCreee = {
      id_note: suivantId('note_interne'), id_candidature: nombre(candNote.id_candidature),
      contenu: String(c.contenu).trim(), id_auteur: nombre(idSession()), date_creation: maintenant()
    };
    _db.note_interne.push(noteCreee);
    sauverBaseDemo();
    return ok(copie(noteCreee), 'Note ajoutée.');
  }

  /* ---------------- CRUD générique par table ---------------- */
  var table = ressource;
  if (!_db[table]) return ko('Ressource inconnue : ' + chemin);

  var cle = CLES[table];

  if (methode === 'GET') {
    var lignes = copie(_db[table] || []);
    if (id) {
      var ligne = lignes.find(function (l) { return String(l[cle]) === String(id); });
      return ligne ? ok(ligne) : ko('Élément introuvable.');
    }
    if (params) {
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
          lignes = lignes.filter(function (l) { return String(l[k]) === String(params[k]); });
        }
      });
    }
    return ok(lignes);
  }

  /* Tables d'association : clé composite, pas d'id auto. */
  if (!cle) {
    if (methode === 'POST') {
      var dejaLie = _db[table].some(function (l) {
        return Object.keys(c).every(function (k) { return String(l[k]) === String(c[k]); });
      });
      if (dejaLie) return ko('Ce lien existe déjà.');
      _db[table].push(copie(c));
      sauverBaseDemo();
      return ok(copie(c), 'Lien ajouté.');
    }
    if (methode === 'DELETE') {
      var avantLien = _db[table].length;
      _db[table] = _db[table].filter(function (l) {
        return !Object.keys(params || {}).every(function (k) { return String(l[k]) === String(params[k]); });
      });
      if (_db[table].length === avantLien) return ko('Lien introuvable.');
      sauverBaseDemo();
      return ok(null, 'Lien supprimé.');
    }
    return ko('Méthode non gérée pour cette table d’association.');
  }

  if (methode === 'POST') {
    /* Unicité simple */
    var colsUniques = UNIQUES[table] || [];
    for (var i = 0; i < colsUniques.length; i++) {
      var col = colsUniques[i];
      if (c[col] !== undefined && _db[table].some(function (l) {
        return String(l[col]).toLowerCase() === String(c[col]).toLowerCase();
      })) {
        return ko('Cette valeur est déjà utilisée (' + col + ').');
      }
    }
    if (table === 'utilisateur' && emailExiste(c.email)) return ko('Cette adresse e-mail est déjà utilisée.');

    var nouvelleLigne = copie(c);
    /* Les colonnes calculées ne viennent jamais du formulaire. */
    delete nouvelleLigne.reference;
    delete nouvelleLigne.date_publication;
    delete nouvelleLigne.competences;
    nouvelleLigne[cle] = suivantId(table);
    _db[table].push(nouvelleLigne);

    if (table === 'offre') {
      /* L'entreprise vient de la session, pas du formulaire. */
      var auteur = trouver('utilisateur', 'id_user', idSession());
      if (auteur && auteur.id_entreprise) nouvelleLigne.id_entreprise = nombre(auteur.id_entreprise);
      nouvelleLigne.reference = genererReferenceOffre(nouvelleLigne);
      if (nouvelleLigne.etat === 'publie') nouvelleLigne.date_publication = maintenant();
      synchroniserCompetencesOffre(nouvelleLigne.id_offre, c.competences);
    }
    if (table === 'etudiant') calculerCompletudeInterne(nouvelleLigne.id_user);
    sauverBaseDemo();
    return ok(copie(nouvelleLigne), 'Élément créé.');
  }

  if (methode === 'PATCH') {
    var aModifier = trouver(table, cle, id);
    if (!aModifier) return ko('Élément introuvable.');
    var colsUniquesPatch = UNIQUES[table] || [];
    for (var j = 0; j < colsUniquesPatch.length; j++) {
      var colP = colsUniquesPatch[j];
      if (c[colP] !== undefined && _db[table].some(function (l) {
        return String(l[colP]).toLowerCase() === String(c[colP]).toLowerCase() && String(l[cle]) !== String(id);
      })) { return ko('Cette valeur est déjà utilisée (' + colP + ').'); }
    }
    var champs = copie(c);
    delete champs.reference;
    delete champs.date_publication;
    delete champs.competences;
    Object.keys(champs).forEach(function (k) { if (k !== cle) aModifier[k] = champs[k]; });

    if (table === 'offre') {
      if (aModifier.etat === 'publie' && !aModifier.date_publication) aModifier.date_publication = maintenant();
      synchroniserCompetencesOffre(aModifier.id_offre, c.competences);
    }
    if (table === 'etudiant') {
      /* [REGLE] la date de consentement est horodatée par le serveur. */
      if (aModifier.consentement_partage && !aModifier.date_consentement) aModifier.date_consentement = maintenant();
      calculerCompletudeInterne(aModifier.id_user);
    }
    sauverBaseDemo();
    return ok(copie(aModifier), 'Modifications enregistrées.');
  }

  if (methode === 'DELETE') {
    var refs = (REFERENCES[table] || []).filter(function (r) {
      return (_db[r[0]] || []).some(function (l) { return String(l[r[1]]) === String(id); });
    });
    if (refs.length) return ko('Suppression impossible : des enregistrements liés existent (' + refs.map(function (r) { return r[0]; }).join(', ') + ').');
    var avant = _db[table].length;
    _db[table] = _db[table].filter(function (l) { return String(l[cle]) !== String(id); });
    if (_db[table].length === avant) return ko('Élément introuvable.');
    sauverBaseDemo();
    return ok(null, 'Élément supprimé.');
  }

  return ko('Méthode non gérée par le mock.');
}

/* ------------------------------------------------------------------ */
/* Surface publique de l'API                                          */
/* ------------------------------------------------------------------ */

/* CRUD pour chaque table : SM.api.offre.lister({ etat: 'publie' }) */
var crud = {};
SM.TABLES.forEach(function (table) {
  crud[table] = {
    lister: function (params) { return requete('/' + table, { params: params }); },
    lire: function (id) { return requete('/' + table + '/' + id); },
    creer: function (data) { return requete('/' + table, { methode: 'POST', corps: data }); },
    modifier: function (id, data) { return requete('/' + table + '/' + id, { methode: 'PATCH', corps: data }); },
    supprimer: function (id) { return requete('/' + table + '/' + id, { methode: 'DELETE' }); }
  };
});

SM.api = Object.assign({

  /* ---- Accès / comptes ---- */
  seConnecter: function (identifiants) { return requete('/auth/connexion', { methode: 'POST', corps: identifiants }); },
  /* Cartes de démonstration : connexion sans mot de passe, endpoint local du backend. */
  seConnecterDemo: function (email) { return requete('/auth/demo', { methode: 'POST', corps: { email: email } }); },
  sInscrire: function (donnees) { return requete('/auth/inscription', { methode: 'POST', corps: donnees }); },
  activerInvitation: function (donnees) { return requete('/auth/activation', { methode: 'POST', corps: donnees }); },
  demanderReinitialisation: function (donnees) { return requete('/auth/mot-de-passe-oublie', { methode: 'POST', corps: donnees }); },

  /* ---- Procédures stockées ---- */
  /* [SIDATY] Aucune de ces fonctions n'envoie l'identité de l'auteur :
     le serveur la prend dans la session (auth()->id()), pas dans le body. */
  postuler: function (donnees) { return requete('/candidatures', { methode: 'POST', corps: donnees }); },
  changerStatut: function (idCandidature, donnees) {
    return requete('/candidatures/' + idCandidature + '/statut', { methode: 'PATCH', corps: donnees });
  },
  confirmerChoix: function (idChoix) { return requete('/choix/' + idChoix + '/confirmer', { methode: 'POST' }); },
  declinerChoix: function (idChoix) { return requete('/choix/' + idChoix + '/decliner', { methode: 'POST' }); },

  /* Aperçu du score avant candidature : { id_etudiant, id_offre }. */
  calculerScore: function (p) {
    return requete('/scores/apercu', { methode: 'POST', corps: { id_etudiant: p.id_etudiant, id_offre: p.id_offre } });
  },
  /* sp_calculer_completude : c'est une commande, donc POST. */
  calculerCompletude: function (idEtudiant) { return requete('/completude/' + idEtudiant, { methode: 'POST' }); },

  /* ---- Tables d'association (clé composite) ---- */
  lier: function (table, donnees) { return requete('/' + table, { methode: 'POST', corps: donnees }); },
  delier: function (table, params) { return requete('/' + table, { methode: 'DELETE', params: params }); },

  /* ---- Écritures métier ---- */
  enregistrerDocument: function (donnees) { return requete('/documents', { methode: 'POST', corps: donnees }); },
  inviterUtilisateur: function (donnees) { return requete('/invitations', { methode: 'POST', corps: donnees }); },
  renvoyerInvitation: function (idInvitation) { return requete('/invitations/' + idInvitation + '/renvoyer', { methode: 'POST' }); },
  envoyerAvis: function (donnees) {
    var corps = Object.assign({}, donnees, { id_professeur: idSession() });
    return requete('/avis_pedagogique', { methode: 'POST', corps: corps }).then(function (r) {
      if (!r.ok || !donnees.decision) return r;
      /* [REGLE] décision -> etudiant.etat_revue. Chez toi, un trigger le fait. */
      return SM.api.etudiant.modifier(donnees.id_etudiant, {
        etat_revue: donnees.decision === 'approuve' ? 'valide' : 'corrections_demandees'
      }).then(function (maj) {
        return maj.ok ? r : ko(maj.message);
      });
    });
  },
  recommander: function (donnees) {
    return requete('/recommandation', { methode: 'POST', corps: Object.assign({}, donnees, { id_professeur: idSession() }) });
  },
  planifierEntretien: function (donnees) { return requete('/entretien', { methode: 'POST', corps: donnees }); },
  ajouterNoteInterne: function (donnees) {
    return requete('/note_interne', { methode: 'POST', corps: Object.assign({}, donnees, { id_auteur: idSession() }) });
  },

  /* ---- Outil de démo : remet les données d'origine ---- */
  reinitialiserDemo: function () {
    _db = JSON.parse(JSON.stringify(SM.mock));
    try { localStorage.removeItem(CLE_DEMO); } catch (e) { /* ok */ }
    return ok(null, 'Données de démonstration réinitialisées.');
  }

}, crud);
