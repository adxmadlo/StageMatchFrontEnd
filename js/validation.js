/* =====================================================================
   StageMatch — validation côté client (js/validation.js)
   Yo Sidaty ! Tout ici ne fait que RECOPIER les règles de la base pour le
   confort de l'utilisateur. Chaque fonction renvoie un message d'erreur
   en français, ou null si c'est bon.
   [REGLE] Le vrai contrôle reste chez toi : CHECK, triggers, procedures.
   Si quelqu'un contourne le front, c'est ta base qui doit dire non.
   ===================================================================== */

window.SM = window.SM || {};

SM.valid = (function () {

  function vide(v) {
    return v === null || v === undefined || String(v).trim() === '';
  }

  /* Champ obligatoire (NOT NULL en base) */
  function requis(valeur, libelle) {
    if (vide(valeur)) return (libelle || 'Ce champ') + ' est obligatoire.';
    return null;
  }

  /* [BDD] utilisateur.email VARCHAR(190) UNIQUE */
  function email(valeur) {
    if (vide(valeur)) return 'L’adresse e-mail est obligatoire.';
    var re = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    if (!re.test(String(valeur).trim())) return 'Format d’e-mail invalide (exemple : prenom.nom@ucao.edu.sn).';
    if (String(valeur).trim().length > 190) return 'L’adresse e-mail ne peut pas dépasser 190 caractères.';
    return null;
  }

  /* Téléphone sénégalais : 9 chiffres, espaces tolérés */
  function telephone(valeur) {
    if (vide(valeur)) return null; // colonne NULL autorisée
    var chiffres = String(valeur).replace(/[\s.\-]/g, '');
    if (!/^(\+221)?[0-9]{9}$/.test(chiffres)) return 'Numéro invalide : 9 chiffres, par exemple 77 123 45 67.';
    return null;
  }

  /* [REGLE] RG-12 : 12 caractères minimum, au moins une lettre et un chiffre.
     Le hash se fait côté serveur, jamais ici (pas de faux sécurité). */
  function motDePasse(valeur) {
    if (vide(valeur)) return 'Le mot de passe est obligatoire.';
    if (String(valeur).length < SM.REGLES.mdpMin) return 'Le mot de passe doit contenir au moins ' + SM.REGLES.mdpMin + ' caractères.';
    if (!/[A-Za-z]/.test(valeur)) return 'Le mot de passe doit contenir au moins une lettre.';
    if (!/[0-9]/.test(valeur)) return 'Le mot de passe doit contenir au moins un chiffre.';
    return null;
  }

  function confirmation(motDePasse, confirmation) {
    if (vide(confirmation)) return 'Merci de confirmer le mot de passe.';
    if (motDePasse !== confirmation) return 'Les deux mots de passe ne sont pas identiques.';
    return null;
  }

  function maxLen(valeur, max, libelle) {
    if (!vide(valeur) && String(valeur).length > max) {
      return (libelle || 'Ce champ') + ' ne peut pas dépasser ' + max + ' caractères.';
    }
    return null;
  }

  function date(valeur, libelle) {
    if (vide(valeur)) return (libelle || 'La date') + ' est obligatoire.';
    if (isNaN(new Date(valeur).getTime())) return 'Date invalide.';
    return null;
  }

  /* fin >= debut (CHECK ck_etudiant_dispo, ck_offre_dates, ck_convention_dates) */
  function dateApres(fin, debut, libelleFin, libelleDebut) {
    if (vide(fin) || vide(debut)) return null;
    if (new Date(fin) < new Date(debut)) {
      return (libelleFin || 'La date de fin') + ' doit être postérieure ou égale à ' + (libelleDebut || 'la date de début').toLowerCase() + '.';
    }
    return null;
  }

  /* [REGLE] ck_offre_limite : la date limite doit être strictement avant le début */
  function dateLimiteAvant(limite, debut) {
    if (vide(limite) || vide(debut)) return null;
    if (new Date(limite) >= new Date(debut)) return 'La date limite doit être antérieure à la date de début du stage.';
    return null;
  }

  function nombreEntre(valeur, min, max, libelle) {
    if (vide(valeur)) return (libelle || 'Ce champ') + ' est obligatoire.';
    var n = Number(valeur);
    if (isNaN(n)) return 'Merci de saisir un nombre.';
    if (n < min || n > max) return (libelle || 'La valeur') + ' doit être comprise entre ' + min + ' et ' + max + '.';
    return null;
  }

  /* [REGLE] ck_recommandation_note : note BETWEEN 1 AND 5 */
  function note(valeur) {
    return nombreEntre(valeur, SM.REGLES.noteMin, SM.REGLES.noteMax, 'La note');
  }

  /* [BDD] avis_pedagogique.commentaire VARCHAR(500) */
  function commentaire(valeur, obligatoire) {
    if (obligatoire && vide(valeur)) return 'Le commentaire est obligatoire.';
    return maxLen(valeur, SM.REGLES.commentaireMax, 'Le commentaire');
  }

  /* [REGLE] RG-13 : PDF uniquement, 5 Mo maximum */
  function fichierPdf(fichier) {
    if (!fichier) return 'Merci de choisir un fichier.';
    var nom = String(fichier.name || '');
    if (!/\.pdf$/i.test(nom)) return 'Seuls les fichiers PDF sont acceptés.';
    if (fichier.type && fichier.type !== 'application/pdf') return 'Seuls les fichiers PDF sont acceptés.';
    if (fichier.size > SM.REGLES.tailleMaxDoc) return 'Le fichier dépasse 5 Mo.';
    return null;
  }

  /* Utilitaire : renvoie true si le formulaire n'a aucune erreur */
  function estValide(erreurs) {
    return !Object.keys(erreurs || {}).some(function (k) { return !!erreurs[k]; });
  }

  return {
    vide: vide,
    requis: requis,
    email: email,
    telephone: telephone,
    motDePasse: motDePasse,
    confirmation: confirmation,
    maxLen: maxLen,
    date: date,
    dateApres: dateApres,
    dateLimiteAvant: dateLimiteAvant,
    nombreEntre: nombreEntre,
    note: note,
    commentaire: commentaire,
    fichierPdf: fichierPdf,
    estValide: estValide
  };
})();
