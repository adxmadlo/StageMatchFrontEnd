/* =====================================================================
   StageMatch — constantes (js/constants.js)
   Yo Sidaty ! Ici y'a TOUTES les valeurs d'enum de la base, écrites
   exactement comme dans le SQL. Le front ne traduit jamais les valeurs :
   il affiche un libellé lisible mais il envoie la valeur brute.
   [REGLE] Si tu ajoutes une valeur dans un ENUM MySQL, ajoute-la aussi ici
   sinon les selects ne la proposeront pas.
   ===================================================================== */

window.SM = window.SM || {};

/* Les 4 rôles. La valeur = colonne utilisateur.role */
SM.ENUMS = {
  /* [BDD] utilisateur.role */
  role: [
    { value: 'etudiant', label: 'Étudiant' },
    { value: 'professeur', label: 'Professeur référent' },
    { value: 'entreprise', label: 'Entreprise' },
    { value: 'administrateur', label: 'Administrateur' }
  ],

  /* [BDD] utilisateur.etat */
  etat_utilisateur: [
    { value: 'invite', label: 'Invité' },
    { value: 'actif', label: 'Actif' },
    { value: 'desactive', label: 'Désactivé' }
  ],

  /* [BDD] programme.niveaux_autorises + offre.niveau + etudiant.annee_etudes (via niveau) */
  niveau: [
    { value: 'L1', label: 'Licence 1' },
    { value: 'L2', label: 'Licence 2' },
    { value: 'L3', label: 'Licence 3' },
    { value: 'M1', label: 'Master 1' },
    { value: 'M2', label: 'Master 2' },
    { value: 'BTS1', label: 'BTS 1' },
    { value: 'BTS2', label: 'BTS 2' }
  ],

  /* [BDD] offre.modalite + etudiant.modalite */
  modalite: [
    { value: 'presentielle', label: 'Présentiel' },
    { value: 'en_ligne', label: 'En ligne' },
    { value: 'hybride', label: 'Hybride' }
  ],

  /* [BDD] offre.etat */
  etat_offre: [
    { value: 'brouillon', label: 'Brouillon' },
    { value: 'publie', label: 'Publiée' },
    { value: 'cloture', label: 'Clôturée' }
  ],

  /* [BDD] candidature.statut + historique_candidature.*_statut */
  statut_candidature: [
    { value: 'en_attente', label: 'En attente' },
    { value: 'preselectionne', label: 'Présélectionné' },
    { value: 'accepte', label: 'Accepté' },
    { value: 'refuse', label: 'Refusé' }
  ],

  /* [BDD] choix_stage.statut */
  statut_choix: [
    { value: 'en_attente', label: 'En attente de décision' },
    { value: 'confirme', label: 'Confirmé' },
    { value: 'decline', label: 'Décliné' }
  ],

  /* [BDD] convention.statut */
  statut_convention: [
    { value: 'non_preparee', label: 'Non préparée' },
    { value: 'a_preparer', label: 'À préparer' },
    { value: 'signee', label: 'Signée' }
  ],

  /* [BDD] document.type */
  type_document: [
    { value: 'cv', label: 'CV' },
    { value: 'attestation_scolarite', label: 'Attestation de scolarité' },
    { value: 'releve_semestre', label: 'Relevé de notes du semestre' }
  ],

  /* [BDD] document.statut */
  statut_document: [
    { value: 'validee', label: 'Validée' },
    { value: 'a_transmettre', label: 'À transmettre' },
    { value: 'a_valider', label: 'À valider' }
  ],

  /* [BDD] etudiant.etat_revue */
  etat_revue: [
    { value: 'a_valider', label: 'À valider' },
    { value: 'valide', label: 'Validé' },
    { value: 'corrections_demandees', label: 'Corrections demandées' }
  ],

  /* [BDD] avis_pedagogique.decision */
  decision_avis: [
    { value: 'approuve', label: 'Approuvé' },
    { value: 'corrections_demandees', label: 'Corrections demandées' }
  ],

  /* [BDD] accord.etat */
  etat_accord: [
    { value: 'actif', label: 'Actif' },
    { value: 'a_renouveler', label: 'À renouveler' },
    { value: 'expire', label: 'Expiré' }
  ],

  /* [BDD] invitation.statut */
  statut_invitation: [
    { value: 'en_attente', label: 'En attente' },
    { value: 'activee', label: 'Activée' },
    { value: 'expiree', label: 'Expirée' }
  ],

};

/* Libellé lisible depuis la valeur brute. SM.label('modalite', 'hybride') */
SM.label = function (enumName, value) {
  const list = SM.ENUMS[enumName] || [];
  const found = list.find(function (o) { return o.value === value; });
  return found ? found.label : (value || '—');
};

/* Raccourci : SM.options('modalite') pour un <select> */
SM.options = function (enumName) {
  return (SM.ENUMS[enumName] || []).slice();
};

/* Classe CSS de badge pour chaque valeur. Sert dans ui.js et les pages. */
SM.BADGES = {
  /* états offres */
  brouillon: 'badge-neutral',
  publie: 'badge-success',
  cloture: 'badge-neutral',
  /* statuts candidature */
  en_attente: 'badge-warning',
  preselectionne: 'badge-info',
  accepte: 'badge-success',
  refuse: 'badge-error',
  /* revue / avis */
  a_valider: 'badge-warning',
  valide: 'badge-success',
  corrections_demandees: 'badge-error',
  approuve: 'badge-success',
  /* documents */
  validee: 'badge-success',
  a_transmettre: 'badge-warning',
  /* choix stage */
  confirme: 'badge-success',
  decline: 'badge-error',
  /* convention */
  non_preparee: 'badge-neutral',
  a_preparer: 'badge-info',
  signee: 'badge-success',
  /* comptes */
  invite: 'badge-warning',
  actif: 'badge-success',
  desactive: 'badge-neutral',
  /* accords */
  a_renouveler: 'badge-warning',
  expire: 'badge-error',
  activee: 'badge-success',
  expiree: 'badge-error'
};

/* Icône Lucide associée aux statuts (toujours icône + texte, jamais la couleur seule) */
SM.ICONES_STATUT = {
  en_attente: 'clock',
  preselectionne: 'eye',
  accepte: 'check-circle-2',
  refuse: 'x-circle',
  brouillon: 'file-edit',
  publie: 'send',
  cloture: 'lock',
  a_valider: 'clock',
  valide: 'check-circle-2',
  corrections_demandees: 'alert-circle',
  approuve: 'check-circle-2',
  validee: 'check-circle-2',
  a_transmettre: 'upload',
  confirme: 'check-circle-2',
  decline: 'x-circle',
  non_preparee: 'file-x',
  a_preparer: 'file-clock',
  signee: 'file-check-2',
  invite: 'mail',
  actif: 'shield-check',
  desactive: 'shield-off',
  a_renouveler: 'refresh-ccw',
  expire: 'calendar-x'
};

/* Le dossier de chaque rôle dans /pages */
SM.DOSSIER_ROLE = {
  etudiant: 'etudiant',
  professeur: 'professeur',
  entreprise: 'entreprise',
  administrateur: 'admin'
};

/* ---------------------------------------------------------------------
   Règles métier recopiées côté front (contrôle de confort uniquement).
   [REGLE] La vraie vérification est en base (CHECK / trigger / procédure).
   --------------------------------------------------------------------- */
SM.REGLES = {
  dureeMin: 2,
  dureeMax: 5,
  mdpMin: 12,
  tailleMaxDoc: 5 * 1024 * 1024, // 5 Mo
  commentaireMax: 500,
  noteMin: 1,
  noteMax: 5
};
