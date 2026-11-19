/* =====================================================================
   StageMatch — données de démonstration (js/mock-data.js)
   Yo Sidaty ! Chaque objet ci-dessous = UNE LIGNE d'une table MySQL.
   Les clés sont les noms de colonnes EXACTS, l'ordre ne change rien mais
   les noms, si. Ne renomme jamais une clé : le mapping front <-> bdd casse.
   Les id sont cohérents entre les tables (id_universite, id_programme...).
   ⚠️ Aucune donnée réelle, aucun mot de passe : la colonne mot_de_passe
   n'existe PAS côté front (le hash reste chez toi, bro).
   ===================================================================== */

window.SM = window.SM || {};

SM.mock = {

  /* [BDD] universite — les 5 établissements partenaires de Dakar */
  universite: [
    { id_universite: 1, nom: 'Université Catholique de l’Afrique de l’Ouest', sigle: 'UCAO' },
    { id_universite: 2, nom: 'BEM Dakar', sigle: 'BEM' },
    { id_universite: 3, nom: 'Institut Africain de Management', sigle: 'IAM' },
    { id_universite: 4, nom: 'Université DUNIS', sigle: 'DUNIS' },
    { id_universite: 5, nom: 'Institut Supérieur de Management', sigle: 'ISM' }
  ],

  /* [BDD] programme — une filière par université.
     niveaux_autorises = SET MySQL, donc un tableau de valeurs de SM.ENUMS.niveau */
  programme: [
    { id_programme: 1, id_universite: 1, nom: 'Licence Informatique', niveaux_autorises: ['L1', 'L2', 'L3'] },
    { id_programme: 2, id_universite: 1, nom: 'Licence Gestion des entreprises', niveaux_autorises: ['L1', 'L2', 'L3'] },
    { id_programme: 3, id_universite: 2, nom: 'Programme Grande École — Management', niveaux_autorises: ['L3', 'M1', 'M2'] },
    { id_programme: 4, id_universite: 2, nom: 'Licence Marketing et Communication', niveaux_autorises: ['L2', 'L3'] },
    { id_programme: 5, id_universite: 3, nom: 'Master Data & Intelligence Artificielle', niveaux_autorises: ['M1', 'M2'] },
    { id_programme: 6, id_universite: 3, nom: 'Licence Réseaux et Télécoms', niveaux_autorises: ['L2', 'L3'] },
    { id_programme: 7, id_universite: 4, nom: 'BTS Réseaux Informatiques', niveaux_autorises: ['BTS1', 'BTS2'] },
    { id_programme: 8, id_universite: 4, nom: 'Licence Développement Web', niveaux_autorises: ['L2', 'L3'] },
    { id_programme: 9, id_universite: 5, nom: 'Master Marketing Digital', niveaux_autorises: ['M1', 'M2'] },
    { id_programme: 10, id_universite: 5, nom: 'Licence Comptabilité & Finance', niveaux_autorises: ['L2', 'L3'] }
  ],

  /* [BDD] entreprise */
  entreprise: [
    { id_entreprise: 1, nom: 'Sonatel (Orange)' },
    { id_entreprise: 2, nom: 'CBAO Groupe Attijariwafa bank' },
    { id_entreprise: 3, nom: 'Senelec' }
  ],

  /* [BDD] site_entreprise — les adresses à Dakar, une offre vise UN site */
  site_entreprise: [
    { id_site: 1, id_entreprise: 1, adresse: 'Siège Sonatel, 46 boulevard de la République, Dakar' },
    { id_site: 2, id_entreprise: 1, adresse: 'Orange Digital Center, route de la Corniche Ouest, Dakar' },
    { id_site: 3, id_entreprise: 1, adresse: 'Direction Technique, Sacré-Cœur 3, Dakar' },
    { id_site: 4, id_entreprise: 2, adresse: 'Siège CBAO, 1 place de l’Indépendance, Dakar' },
    { id_site: 5, id_entreprise: 2, adresse: 'Agence Plateau, 12 avenue Léopold Sédar Senghor, Dakar' },
    { id_site: 6, id_entreprise: 3, adresse: 'Siège Senelec, 28 rue Vincens, Dakar' },
    { id_site: 7, id_entreprise: 3, adresse: 'Centre de formation Senelec, route du Front de Terre, Dakar' }
  ],

  /* [BDD] accord — classe d'association entreprise <-> universite */
  accord: [
    { id_accord: 1, id_entreprise: 1, id_universite: 1, etat: 'actif', date_echeance: '2027-12-31' },
    { id_accord: 2, id_entreprise: 1, id_universite: 3, etat: 'actif', date_echeance: '2028-06-30' },
    { id_accord: 3, id_entreprise: 1, id_universite: 4, etat: 'a_renouveler', date_echeance: '2027-01-15' },
    { id_accord: 4, id_entreprise: 2, id_universite: 1, etat: 'actif', date_echeance: '2027-09-30' },
    { id_accord: 5, id_entreprise: 2, id_universite: 2, etat: 'actif', date_echeance: '2028-03-31' },
    { id_accord: 6, id_entreprise: 2, id_universite: 4, etat: 'a_renouveler', date_echeance: '2026-12-20' },
    { id_accord: 7, id_entreprise: 2, id_universite: 5, etat: 'actif', date_echeance: '2027-08-31' },
    { id_accord: 8, id_entreprise: 3, id_universite: 3, etat: 'actif', date_echeance: '2027-10-31' },
    { id_accord: 9, id_entreprise: 3, id_universite: 4, etat: 'actif', date_echeance: '2028-01-31' },
    { id_accord: 10, id_entreprise: 3, id_universite: 5, etat: 'expire', date_echeance: '2026-06-30' }
  ],

  /* [BDD] campagne — la campagne courante + une ancienne pour l'historique */
  campagne: [
    { id_campagne: 1, libelle: 'Campagne stages janvier – juin 2027', date_debut: '2027-01-04', date_fin: '2027-06-30' },
    { id_campagne: 2, libelle: 'Campagne stages juillet – décembre 2026', date_debut: '2026-07-01', date_fin: '2026-12-18' }
  ],

  /* [BDD] competence — référentiel utilisé par le score de matching */
  competence: [
    { id_competence: 1, libelle: 'PHP' },
    { id_competence: 2, libelle: 'Laravel' },
    { id_competence: 3, libelle: 'JavaScript' },
    { id_competence: 4, libelle: 'React' },
    { id_competence: 5, libelle: 'SQL' },
    { id_competence: 6, libelle: 'Python' },
    { id_competence: 7, libelle: 'Data analyse' },
    { id_competence: 8, libelle: 'Réseaux' },
    { id_competence: 9, libelle: 'Cybersécurité' },
    { id_competence: 10, libelle: 'Support informatique' },
    { id_competence: 11, libelle: 'Comptabilité' },
    { id_competence: 12, libelle: 'Analyse financière' },
    { id_competence: 13, libelle: 'Marketing digital' },
    { id_competence: 14, libelle: 'Communication' },
    { id_competence: 15, libelle: 'Gestion de projet' },
    { id_competence: 16, libelle: 'Excel avancé' }
  ],

  /* [BDD] modele_lettre — les variables {{nom}} {{entreprise}} {{poste}}
     {{competences}} sont remplacées par l'aperçu dans candidature.html */
  modele_lettre: [
    {
      id_modele: 1,
      titre: 'Candidature — développement web et logiciel',
      contenu: "Madame, Monsieur,\n\nJe m'appelle {{nom}} et je prépare actuellement mon diplôme d'informatique. Votre offre de {{poste}} chez {{entreprise}} correspond très exactement au projet professionnel que je construis depuis deux ans.\n\nAu fil de ma formation, j'ai travaillé avec {{competences}}. J'ai notamment mené plusieurs projets en équipe, de la conception à la mise en ligne, avec une attention particulière à la qualité du code et à l'expérience utilisateur.\n\nRejoindre {{entreprise}} serait pour moi l'occasion de confronter ces acquis au terrain, dans un environnement exigeant et à fort impact. Je suis disponible pour un entretien technique à votre convenance.\n\nJe vous remercie de l'attention portée à ma candidature et vous prie d'agréer, Madame, Monsieur, l'expression de ma considération distinguée.\n\n{{nom}}"
    },
    {
      id_modele: 2,
      titre: 'Candidature — réseaux, télécoms et cybersécurité',
      contenu: "Madame, Monsieur,\n\nActuellement en formation aux métiers des réseaux, je souhaite rejoindre {{entreprise}} pour un stage sur le poste de {{poste}}.\n\nJ'ai acquis des bases solides en {{competences}}, que j'ai pu mettre en pratique lors de travaux dirigés et de projets d'administration de systèmes. La rigueur et la méthode sont, je crois, les qualités premières de ce métier.\n\nTravailler chez {{entreprise}} me permettrait de découvrir des infrastructures à grande échelle et de progresser aux côtés de professionnels expérimentés.\n\nJe me tiens à votre disposition pour un entretien.\n\nVeuillez agréer, Madame, Monsieur, l'expression de ma considération distinguée.\n\n{{nom}}"
    },
    {
      id_modele: 3,
      titre: 'Candidature — comptabilité, finance et gestion',
      contenu: "Madame, Monsieur,\n\nVotre offre de {{poste}} chez {{entreprise}} a retenu toute mon attention. Étudiant en comptabilité et finance, je souhaite mettre mes connaissances au service de votre équipe.\n\nMa formation m'a permis de travailler sur {{competences}}, notamment à travers des cas pratiques de reporting et d'analyse. Je maîtrise les tableurs et je suis habitué au travail en équipe sur des échéances courtes.\n\nUn stage chez {{entreprise}} représenterait pour moi une première expérience exigeante, au contact direct des réalités du métier.\n\nJe vous remercie de l'intérêt que vous porterez à ma candidature et vous prie d'agréer, Madame, Monsieur, mes salutations respectueuses.\n\n{{nom}}"
    },
    {
      id_modele: 4,
      titre: 'Candidature — marketing, communication et digital',
      contenu: "Madame, Monsieur,\n\nJe m'appelle {{nom}} et je suis à la recherche d'un stage sur le poste de {{poste}} chez {{entreprise}}.\n\nMa formation en marketing digital m'a donné l'occasion de travailler sur {{competences}} : création de contenus, animation de communautés, analyse de campagnes. J'aime comprendre les audiences et transformer une idée en dispositif concret.\n\nRejoindre {{entreprise}}, c'est pour moi l'opportunité d'apprendre sur des marques fortes et de confronter ma créativité à des objectifs réels.\n\nJe serais heureux de vous présenter mes travaux lors d'un entretien.\n\nJe vous prie d'agréer, Madame, Monsieur, l'expression de ma considération distinguée.\n\n{{nom}}"
    }
  ],

  /* [BDD] utilisateur — 4 rôles. etat : invite | actif | desactive.
     mot_de_passe volontairement absent : il ne circule jamais côté front. */
  utilisateur: [
    { id_user: 1, id_entreprise: null, email: 'aissatou.ndiaye@ucao.edu.sn', nom: 'Ndiaye', prenom: 'Aïssatou', telephone: '77 123 45 67', role: 'etudiant', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-12 09:14:00' },
    { id_user: 2, id_entreprise: null, email: 'mamadou.ba@bem.edu.sn', nom: 'Ba', prenom: 'Mamadou', telephone: '76 208 31 22', role: 'etudiant', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-14 15:02:00' },
    { id_user: 3, id_entreprise: null, email: 'fatou.sarr@iam.edu.sn', nom: 'Sarr', prenom: 'Fatou', telephone: '78 441 09 76', role: 'etudiant', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-15 11:31:00' },
    { id_user: 4, id_entreprise: null, email: 'cheikh.diop@dunis.edu.sn', nom: 'Diop', prenom: 'Cheikh', telephone: '70 775 12 40', role: 'etudiant', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-20 10:08:00' },
    { id_user: 5, id_entreprise: null, email: 'ndeye.gueye@ism.edu.sn', nom: 'Gueye', prenom: 'Ndèye', telephone: '77 610 55 89', role: 'etudiant', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-22 16:45:00' },
    { id_user: 6, id_entreprise: null, email: 'ousmane.sow@ucao.edu.sn', nom: 'Sow', prenom: 'Ousmane', telephone: '76 004 88 17', role: 'etudiant', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-10-02 08:52:00' },
    { id_user: 101, id_entreprise: null, email: 'a.diene@ucao.edu.sn', nom: 'Diène', prenom: 'Abdoulaye', telephone: '77 555 21 04', role: 'professeur', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-08-28 10:00:00' },
    { id_user: 102, id_entreprise: null, email: 'awa.ndiaye@iam.edu.sn', nom: 'Ndiaye', prenom: 'Awa', telephone: '78 320 47 61', role: 'professeur', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-08-28 10:05:00' },
    { id_user: 103, id_entreprise: null, email: 'i.kane@ism.edu.sn', nom: 'Kane', prenom: 'Ibrahima', telephone: '70 912 33 58', role: 'professeur', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-08-28 10:10:00' },
    { id_user: 201, id_entreprise: 1, email: 'a.traore@sonatel.sn', nom: 'Traoré', prenom: 'Awa', telephone: '33 839 00 00', role: 'entreprise', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-01 09:00:00' },
    { id_user: 202, id_entreprise: 2, email: 'm.fall@cbao.sn', nom: 'Fall', prenom: 'Moussa', telephone: '33 823 40 00', role: 'entreprise', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-01 09:05:00' },
    { id_user: 203, id_entreprise: 3, email: 'k.sarr@senelec.sn', nom: 'Sarr', prenom: 'Khady', telephone: '33 839 33 33', role: 'entreprise', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-09-01 09:10:00' },
    { id_user: 301, id_entreprise: null, email: 'admin@stagematch.sn', nom: 'Diop', prenom: 'Administrateur', telephone: '33 800 11 22', role: 'administrateur', etat: 'actif', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-08-20 08:00:00' },
    { id_user: 302, id_entreprise: null, email: 'm.cisse@bem.edu.sn', nom: 'Cissé', prenom: 'Mariama', telephone: '77 145 90 12', role: 'professeur', etat: 'invite', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-11-16 14:22:00' },
    { id_user: 303, id_entreprise: 2, email: 's.mbaye@cbao.sn', nom: 'Mbaye', prenom: 'Sokhna', telephone: '33 823 41 12', role: 'entreprise', etat: 'invite', tentatives_echec: 0, bloque_jusqua: null, date_creation: '2026-11-02 09:40:00' }
  ],

  /* [BDD] etudiant — PK = id_user.
     etat_revue et taux_completude sont pilotés par la bdd (procedure). */
  etudiant: [
    {
      id_user: 1, id_universite: 1, id_programme: 1, id_cohorte: 1,
      matricule: 'UCAO-2024-0137', filiere: 'Informatique', classe: 'L3 Info A', annee_etudes: 3,
      presentation: "Étudiante en troisième année d'informatique, intéressée par le développement web et les bases de données. J'aime construire des interfaces simples et accessibles, et travailler en équipe avec des méthodes agiles.",
      date_dispo_debut: '2027-02-01', date_dispo_fin: '2027-05-31', duree_souhaitee: 4,
      zones: 'Dakar, Plateau, Sacré-Cœur', modalite: 'hybride',
      etat_revue: 'valide', taux_completude: 100, consentement_partage: 1, date_consentement: '2026-10-20 09:30:00'
    },
    {
      id_user: 2, id_universite: 2, id_programme: 3, id_cohorte: 2,
      matricule: 'BEM-2024-0451', filiere: 'Management', classe: 'L3 Gestion B', annee_etudes: 3,
      presentation: "Étudiant en management, attiré par le marketing et la relation client. J'ai encadré deux associations étudiantes et j'aime coordonner des projets concrets.",
      date_dispo_debut: '2027-01-15', date_dispo_fin: '2027-05-15', duree_souhaitee: 4,
      zones: 'Dakar', modalite: 'presentielle',
      etat_revue: 'valide', taux_completude: 86, consentement_partage: 1, date_consentement: '2026-10-22 12:10:00'
    },
    {
      id_user: 3, id_universite: 3, id_programme: 5, id_cohorte: 3,
      matricule: 'IAM-2025-0088', filiere: 'Data & IA', classe: 'M1 Data', annee_etudes: 4,
      presentation: "Étudiante en master data, je travaille sur l'analyse de données et la visualisation. J'ai participé à un projet de prédiction de consommation télécom avec Python et SQL.",
      date_dispo_debut: '2027-02-15', date_dispo_fin: '2027-06-30', duree_souhaitee: 5,
      zones: 'Dakar, Almadies', modalite: 'hybride',
      etat_revue: 'valide', taux_completude: 100, consentement_partage: 1, date_consentement: '2026-10-18 17:05:00'
    },
    {
      id_user: 4, id_universite: 4, id_programme: 7, id_cohorte: 4,
      matricule: 'DUNIS-2024-0212', filiere: 'Réseaux informatiques', classe: 'BTS2 Réseaux', annee_etudes: 2,
      presentation: "Passionné par les réseaux et la sécurité, je prépare un BTS. J'ai monté un petit laboratoire chez moi pour pratiquer la configuration de routeurs et la supervision.",
      date_dispo_debut: '2027-01-05', date_dispo_fin: '2027-04-30', duree_souhaitee: 3,
      zones: 'Dakar', modalite: 'presentielle',
      etat_revue: 'a_valider', taux_completude: 57, consentement_partage: 1, date_consentement: '2026-10-25 08:40:00'
    },
    {
      id_user: 5, id_universite: 5, id_programme: 9, id_cohorte: 5,
      matricule: 'ISM-2025-0345', filiere: 'Marketing digital', classe: 'M2 Marketing', annee_etudes: 5,
      presentation: "En master marketing digital, je m'intéresse aux contenus et à l'analyse de campagnes. J'ai animé les réseaux sociaux de deux petites marques dakaroises.",
      date_dispo_debut: '2027-03-01', date_dispo_fin: '2027-06-30', duree_souhaitee: 4,
      zones: 'Dakar', modalite: 'hybride',
      etat_revue: 'valide', taux_completude: 71, consentement_partage: 1, date_consentement: '2026-10-28 11:20:00'
    },
    {
      id_user: 6, id_universite: 1, id_programme: 1, id_cohorte: 1,
      matricule: 'UCAO-2025-0298', filiere: 'Informatique', classe: 'L2 Info B', annee_etudes: 2,
      presentation: "Étudiant en deuxième année, je découvre le développement web. J'ai réalisé un site vitrine pour l'entreprise de ma mère.",
      date_dispo_debut: '2027-01-10', date_dispo_fin: '2027-04-10', duree_souhaitee: 3,
      zones: 'Dakar, Pikine', modalite: 'presentielle',
      etat_revue: 'corrections_demandees', taux_completude: 43, consentement_partage: 0, date_consentement: null
    }
  ],

  /* [BDD] professeur — PK = id_user */
  professeur: [
    { id_user: 101, id_universite: 1, matricule: 'PROF-UCAO-004', specialite: 'Génie logiciel et bases de données', annee_experience: 12 },
    { id_user: 102, id_universite: 3, matricule: 'PROF-IAM-011', specialite: 'Data science et cybersécurité', annee_experience: 9 },
    { id_user: 103, id_universite: 5, matricule: 'PROF-ISM-006', specialite: 'Marketing digital et communication', annee_experience: 7 }
  ],

  /* [BDD] cohorte — en démo un prof peut suivre deux cohortes de suite,
     en prod l'administrateur attribue les référents (RG-10). */
  cohorte: [
    { id_cohorte: 1, id_programme: 1, id_professeur: 101, nom: 'L3 Informatique A — 2026/2027', annee_universitaire: '2026-2027' },
    { id_cohorte: 2, id_programme: 3, id_professeur: 101, nom: 'L3 Management B — 2026/2027', annee_universitaire: '2026-2027' },
    { id_cohorte: 3, id_programme: 5, id_professeur: 102, nom: 'M1 Data & IA — 2026/2027', annee_universitaire: '2026-2027' },
    { id_cohorte: 4, id_programme: 7, id_professeur: 102, nom: 'BTS2 Réseaux — 2026/2027', annee_universitaire: '2026-2027' },
    { id_cohorte: 5, id_programme: 9, id_professeur: 103, nom: 'M2 Marketing digital — 2026/2027', annee_universitaire: '2026-2027' }
  ],

  /* [BDD] offre — reference et date_publication sont générés côté bdd/back.
     Ici on les met pour l'affichage uniquement (read-only dans l'IHM). */
  offre: [
    {
      id_offre: 1, id_entreprise: 1, id_site: 2, id_programme: 1, id_campagne: 1,
      reference: 'SON-2027-001', intitule: 'Stagiaire développeur web (React)',
      modalite: 'hybride', niveau: 'L3', duree_mois: 4,
      date_debut: '2027-02-01', date_fin: '2027-05-31', nombre_places: 2, date_limite: '2027-01-10',
      missions: "Vous rejoignez l'équipe produit de l'Orange Digital Center pour construire des interfaces de démonstration destinées aux partenaires.\n\n• Développer des composants React réutilisables avec Tailwind CSS\n• Connecter les écrans aux API internes (REST)\n• Participer aux revues de code et aux points produit hebdomadaires\n• Documenter les composants livrés",
      etat: 'publie', date_publication: '2026-11-05 09:00:00'
    },
    {
      id_offre: 2, id_entreprise: 1, id_site: 1, id_programme: 3, id_campagne: 1,
      reference: 'SON-2027-002', intitule: 'Stage marketing digital & réseaux sociaux',
      modalite: 'presentielle', niveau: 'L3', duree_mois: 4,
      date_debut: '2027-02-15', date_fin: '2027-06-15', nombre_places: 1, date_limite: '2027-01-20',
      missions: "Au sein de la direction communication, vous accompagnez l'animation des communautés Orange Sénégal.\n\n• Préparer le calendrier éditorial mensuel\n• Rédiger et publier des contenus (FR/Wolof)\n• Suivre les indicateurs d'engagement et produire un reporting hebdomadaire\n• Participer aux activations terrain",
      etat: 'publie', date_publication: '2026-11-06 10:30:00'
    },
    {
      id_offre: 3, id_entreprise: 1, id_site: 3, id_programme: 5, id_campagne: 1,
      reference: 'SON-2027-003', intitule: 'Stagiaire Data Analyst — qualité de réseau',
      modalite: 'hybride', niveau: 'M1', duree_mois: 5,
      date_debut: '2027-02-01', date_fin: '2027-06-30', nombre_places: 1, date_limite: '2027-01-15',
      missions: "La direction technique vous confie l'analyse des indicateurs de qualité réseau.\n\n• Extraire et nettoyer les données de supervision (SQL, Python)\n• Construire des tableaux de bord de suivi\n• Identifier les zones de dégradation et proposer des pistes\n• Présenter les résultats à l'équipe exploitation",
      etat: 'publie', date_publication: '2026-11-07 11:15:00'
    },
    {
      id_offre: 4, id_entreprise: 2, id_site: 4, id_programme: 10, id_campagne: 1,
      reference: 'CBA-2027-001', intitule: 'Stagiaire comptabilité et reporting',
      modalite: 'presentielle', niveau: 'L3', duree_mois: 3,
      date_debut: '2027-03-01', date_fin: '2027-05-31', nombre_places: 2, date_limite: '2027-02-10',
      missions: "Au sein de la direction financière de la CBAO :\n\n• Participer aux travaux de clôture mensuelle\n• Préparer des états de rapprochement bancaire\n• Mettre à jour les tableaux de bord de reporting\n• Classer et archiver les pièces comptables",
      etat: 'publie', date_publication: '2026-11-08 08:45:00'
    },
    {
      id_offre: 5, id_entreprise: 2, id_site: 5, id_programme: 3, id_campagne: 1,
      reference: 'CBA-2027-002', intitule: 'Stagiaire chargé d’accueil et opérations',
      modalite: 'presentielle', niveau: 'L3', duree_mois: 2,
      date_debut: '2027-01-15', date_fin: '2027-03-15', nombre_places: 1, date_limite: '2027-01-05',
      missions: "Vous accompagnez l'équipe de l'agence Plateau :\n\n• Accueillir et orienter la clientèle\n• Appuyer la préparation des dossiers d'ouverture de compte\n• Participer au suivi des opérations courantes\n• Contribuer à la satisfaction client",
      etat: 'publie', date_publication: '2026-11-09 14:00:00'
    },
    {
      id_offre: 6, id_entreprise: 3, id_site: 6, id_programme: 7, id_campagne: 1,
      reference: 'SEN-2027-001', intitule: 'Stagiaire administration réseaux et support',
      modalite: 'presentielle', niveau: 'BTS2', duree_mois: 3,
      date_debut: '2027-01-05', date_fin: '2027-04-05', nombre_places: 2, date_limite: '2026-12-20',
      missions: "Au sein de la direction des systèmes d'information de la Senelec :\n\n• Assurer le support de proximité des utilisateurs\n• Participer à l'administration du réseau local\n• Suivre les incidents et documenter les procédures\n• Contribuer au déploiement des postes de travail",
      etat: 'publie', date_publication: '2026-11-04 09:20:00'
    },
    {
      id_offre: 7, id_entreprise: 3, id_site: 7, id_programme: 5, id_campagne: 1,
      reference: 'SEN-2027-002', intitule: 'Stagiaire cybersécurité — supervision SOC',
      modalite: 'hybride', niveau: 'M1', duree_mois: 4,
      date_debut: '2027-02-01', date_fin: '2027-05-31', nombre_places: 1, date_limite: '2027-01-10',
      missions: "Vous rejoignez le centre de supervision sécurité :\n\n• Analyser les alertes remontées par les sondes\n• Qualifier les incidents et rédiger les comptes rendus\n• Participer aux campagnes de sensibilisation interne\n• Contribuer à la mise à jour des procédures",
      etat: 'brouillon', date_publication: null
    },
    {
      id_offre: 8, id_entreprise: 2, id_site: 4, id_programme: 10, id_campagne: 2,
      reference: 'CBA-2026-014', intitule: 'Stagiaire analyse financière',
      modalite: 'presentielle', niveau: 'M2', duree_mois: 5,
      date_debut: '2026-08-01', date_fin: '2026-12-31', nombre_places: 1, date_limite: '2026-07-15',
      missions: "Analyse des états financiers, suivi des ratios prudentiels et préparation des comités de crédit.",
      etat: 'cloture', date_publication: '2026-06-20 10:00:00'
    }
  ],

  /* [BDD] offre_competence — clé composite (id_offre, id_competence) */
  offre_competence: [
    { id_offre: 1, id_competence: 3 },
    { id_offre: 1, id_competence: 4 },
    { id_offre: 1, id_competence: 5 },
    { id_offre: 2, id_competence: 13 },
    { id_offre: 2, id_competence: 14 },
    { id_offre: 2, id_competence: 16 },
    { id_offre: 3, id_competence: 5 },
    { id_offre: 3, id_competence: 6 },
    { id_offre: 3, id_competence: 7 },
    { id_offre: 4, id_competence: 11 },
    { id_offre: 4, id_competence: 12 },
    { id_offre: 4, id_competence: 16 },
    { id_offre: 5, id_competence: 14 },
    { id_offre: 5, id_competence: 16 },
    { id_offre: 6, id_competence: 8 },
    { id_offre: 6, id_competence: 10 },
    { id_offre: 7, id_competence: 9 },
    { id_offre: 7, id_competence: 8 },
    { id_offre: 7, id_competence: 5 },
    { id_offre: 8, id_competence: 11 },
    { id_offre: 8, id_competence: 12 }
  ],

  /* [BDD] etudiant_competence — clé composite (id_user, id_competence) */
  etudiant_competence: [
    { id_user: 1, id_competence: 2 }, { id_user: 1, id_competence: 3 },
    { id_user: 1, id_competence: 4 }, { id_user: 1, id_competence: 5 },
    { id_user: 1, id_competence: 15 },
    { id_user: 2, id_competence: 13 }, { id_user: 2, id_competence: 14 },
    { id_user: 2, id_competence: 15 }, { id_user: 2, id_competence: 16 },
    { id_user: 3, id_competence: 5 }, { id_user: 3, id_competence: 6 },
    { id_user: 3, id_competence: 7 }, { id_user: 3, id_competence: 8 },
    { id_user: 4, id_competence: 8 }, { id_user: 4, id_competence: 9 },
    { id_user: 4, id_competence: 10 }, { id_user: 4, id_competence: 16 },
    { id_user: 5, id_competence: 13 }, { id_user: 5, id_competence: 14 },
    { id_user: 5, id_competence: 15 }, { id_user: 5, id_competence: 16 },
    { id_user: 6, id_competence: 3 }, { id_user: 6, id_competence: 5 },
    { id_user: 6, id_competence: 10 }
  ],

  /* [BDD] candidature — score et explication_score sont calculés par
     sp_calculer_score côté bdd. Ici on les pré-remplit pour l'affichage. */
  candidature: [
    {
      id_candidature: 1, id_etudiant: 1, id_offre: 1, id_modele: 1,
      reference: 'CAN-2027-00001', date_envoi: '2026-11-06 10:12:00', score: 100,
      explication_score: 'Competences : 60/60 (3 sur 3 requises) ; Disponibilite : 25/25 ; Duree : 15/15',
      statut: 'accepte',
      lettre: "Madame, Monsieur,\n\nJe m'appelle Aïssatou Ndiaye et je prépare actuellement mon diplôme d'informatique. Votre offre de Stagiaire développeur web (React) chez Sonatel (Orange) correspond très exactement au projet professionnel que je construis depuis deux ans.\n\nAu fil de ma formation, j'ai travaillé avec React, JavaScript, SQL, Laravel, Gestion de projet. J'ai notamment mené plusieurs projets en équipe, de la conception à la mise en ligne.\n\nRejoindre Sonatel (Orange) serait pour moi l'occasion de confronter ces acquis au terrain.\n\nAïssatou Ndiaye"
    },
    {
      id_candidature: 2, id_etudiant: 2, id_offre: 2, id_modele: 4,
      reference: 'CAN-2027-00002', date_envoi: '2026-11-07 16:40:00', score: 100,
      explication_score: 'Competences : 60/60 (3 sur 3 requises) ; Disponibilite : 25/25 ; Duree : 15/15',
      statut: 'preselectionne', lettre: "Madame, Monsieur,\n\nJe m'appelle Mamadou Ba et je suis à la recherche d'un stage sur le poste de Stage marketing digital & réseaux sociaux chez Sonatel (Orange).\n\nMamadou Ba"
    },
    {
      id_candidature: 3, id_etudiant: 3, id_offre: 3, id_modele: 2,
      reference: 'CAN-2027-00003', date_envoi: '2026-11-05 09:05:00', score: 87,
      explication_score: 'Competences : 60/60 (3 sur 3 requises) ; Disponibilite : 12/25 ; Duree : 15/15',
      statut: 'accepte', lettre: "Madame, Monsieur,\n\nActuellement en formation aux métiers de la data, je souhaite rejoindre Sonatel (Orange) pour un stage.\n\nFatou Sarr"
    },
    {
      id_candidature: 4, id_etudiant: 4, id_offre: 6, id_modele: 2,
      reference: 'CAN-2027-00004', date_envoi: '2026-11-14 11:22:00', score: 100,
      explication_score: 'Competences : 60/60 (2 sur 2 requises) ; Disponibilite : 25/25 ; Duree : 15/15',
      statut: 'en_attente', lettre: "Madame, Monsieur,\n\nActuellement en BTS Réseaux, je souhaite rejoindre Senelec.\n\nCheikh Diop"
    },
    {
      id_candidature: 5, id_etudiant: 6, id_offre: 1, id_modele: 1,
      reference: 'CAN-2027-00005', date_envoi: '2026-11-09 18:30:00', score: 60,
      explication_score: 'Competences : 40/60 (2 sur 3 requises) ; Disponibilite : 12/25 ; Duree : 8/15',
      statut: 'refuse', lettre: "Madame, Monsieur,\n\nJe m'appelle Ousmane Sow et je candidate au poste de Stagiaire développeur web (React).\n\nOusmane Sow"
    },
    {
      id_candidature: 6, id_etudiant: 5, id_offre: 2, id_modele: 4,
      reference: 'CAN-2027-00006', date_envoi: '2026-11-08 14:12:00', score: 87,
      explication_score: 'Competences : 60/60 (3 sur 3 requises) ; Disponibilite : 12/25 ; Duree : 15/15',
      statut: 'preselectionne', lettre: "Madame, Monsieur,\n\nJe m'appelle Ndèye Gueye et je candidate au poste de Stage marketing digital.\n\nNdèye Gueye"
    },
    {
      id_candidature: 7, id_etudiant: 5, id_offre: 5, id_modele: 3,
      reference: 'CAN-2027-00007', date_envoi: '2026-11-16 09:48:00', score: 72,
      explication_score: 'Competences : 60/60 (2 sur 2 requises) ; Disponibilite : 12/25 ; Duree : 0/15',
      statut: 'en_attente', lettre: "Madame, Monsieur,\n\nJe candidate au poste de chargée d'accueil à l'agence Plateau.\n\nNdèye Gueye"
    },
    {
      id_candidature: 8, id_etudiant: 2, id_offre: 5, id_modele: 3,
      reference: 'CAN-2027-00008', date_envoi: '2026-11-04 10:00:00', score: 85,
      explication_score: 'Competences : 60/60 (2 sur 2 requises) ; Disponibilite : 25/25 ; Duree : 0/15',
      statut: 'accepte', lettre: "Madame, Monsieur,\n\nJe candidate au poste de chargé d'accueil et opérations.\n\nMamadou Ba"
    },
    {
      id_candidature: 9, id_etudiant: 1, id_offre: 3, id_modele: 1,
      reference: 'CAN-2027-00009', date_envoi: '2026-11-17 08:15:00', score: 40,
      explication_score: 'Competences : 20/60 (1 sur 3 requises) ; Disponibilite : 12/25 ; Duree : 8/15',
      statut: 'en_attente', lettre: "Madame, Monsieur,\n\nVotre offre de Data Analyst m'intéresse beaucoup.\n\nAïssatou Ndiaye"
    }
  ],

  /* [BDD] historique_candidature — écrit par les triggers trg_candidature_ai / _au.
     Lecture seule dans l'IHM : on ne modifie jamais une ligne d'historique. */
  historique_candidature: [
    { id_historique: 1, id_candidature: 1, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-06 10:12:00', commentaire: 'Candidature déposée' },
    { id_historique: 2, id_candidature: 1, id_auteur: 201, ancien_statut: 'en_attente', nouveau_statut: 'preselectionne', date_changement: '2026-11-08 09:30:00', commentaire: 'Profil retenu pour un entretien technique' },
    { id_historique: 3, id_candidature: 1, id_auteur: 201, ancien_statut: 'preselectionne', nouveau_statut: 'accepte', date_changement: '2026-11-12 15:00:00', commentaire: 'Entretien concluant, proposition envoyée' },
    { id_historique: 4, id_candidature: 2, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-07 16:40:00', commentaire: 'Candidature déposée' },
    { id_historique: 5, id_candidature: 2, id_auteur: 201, ancien_statut: 'en_attente', nouveau_statut: 'preselectionne', date_changement: '2026-11-09 10:05:00', commentaire: 'Dossier présélectionné' },
    { id_historique: 6, id_candidature: 3, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-05 09:05:00', commentaire: 'Candidature déposée' },
    { id_historique: 7, id_candidature: 3, id_auteur: 201, ancien_statut: 'en_attente', nouveau_statut: 'preselectionne', date_changement: '2026-11-07 11:20:00', commentaire: 'Présélectionnée' },
    { id_historique: 8, id_candidature: 3, id_auteur: 201, ancien_statut: 'preselectionne', nouveau_statut: 'accepte', date_changement: '2026-11-10 09:00:00', commentaire: 'Proposition envoyée' },
    { id_historique: 9, id_candidature: 4, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-14 11:22:00', commentaire: 'Candidature déposée' },
    { id_historique: 10, id_candidature: 5, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-09 18:30:00', commentaire: 'Candidature déposée' },
    { id_historique: 11, id_candidature: 5, id_auteur: 201, ancien_statut: 'en_attente', nouveau_statut: 'refuse', date_changement: '2026-11-11 16:00:00', commentaire: 'Profil trop junior pour le poste' },
    { id_historique: 12, id_candidature: 6, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-08 14:12:00', commentaire: 'Candidature déposée' },
    { id_historique: 13, id_candidature: 6, id_auteur: 201, ancien_statut: 'en_attente', nouveau_statut: 'preselectionne', date_changement: '2026-11-13 10:40:00', commentaire: 'Présélectionnée' },
    { id_historique: 14, id_candidature: 7, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-16 09:48:00', commentaire: 'Candidature déposée' },
    { id_historique: 15, id_candidature: 8, id_auteur: 202, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-04 10:00:00', commentaire: 'Candidature déposée' },
    { id_historique: 16, id_candidature: 8, id_auteur: 202, ancien_statut: 'en_attente', nouveau_statut: 'preselectionne', date_changement: '2026-11-06 09:10:00', commentaire: 'Présélectionné' },
    { id_historique: 17, id_candidature: 8, id_auteur: 202, ancien_statut: 'preselectionne', nouveau_statut: 'accepte', date_changement: '2026-11-12 11:00:00', commentaire: 'Proposition envoyée' },
    { id_historique: 18, id_candidature: 9, id_auteur: null, ancien_statut: null, nouveau_statut: 'en_attente', date_changement: '2026-11-17 08:15:00', commentaire: 'Candidature déposée' }
  ],

  /* [BDD] note_interne — jamais visible par l'étudiant (RG-10) */
  note_interne: [
    { id_note: 1, id_candidature: 1, id_auteur: 201, contenu: 'Portfolio solide, code lisible. À voir sur un exercice React en live.', date_creation: '2026-11-08 09:35:00' },
    { id_note: 2, id_candidature: 1, id_auteur: 201, contenu: 'Entretien technique très concluant. Proposer le stage.', date_creation: '2026-11-12 14:45:00' },
    { id_note: 3, id_candidature: 2, id_auteur: 201, contenu: 'Bonne connaissance des réseaux sociaux, à confirmer en entretien.', date_creation: '2026-11-09 10:10:00' },
    { id_note: 4, id_candidature: 4, id_auteur: 203, contenu: 'Profil motivé, laboratoire personnel intéressant. Entretien à planifier.', date_creation: '2026-11-15 09:00:00' }
  ],

  /* [BDD] entretien — 1 candidature peut avoir plusieurs entretiens */
  entretien: [
    { id_entretien: 1, id_candidature: 1, date_heure: '2026-11-12 10:00:00', lieu: 'Orange Digital Center, Dakar', intervenants: 'Awa Traoré, Mamadou Sène (tech lead)' },
    { id_entretien: 2, id_candidature: 2, date_heure: '2026-11-20 15:30:00', lieu: 'Sonatel Siège, salle 3', intervenants: 'Awa Traoré' },
    { id_entretien: 3, id_candidature: 6, date_heure: '2026-11-22 09:00:00', lieu: 'Visioconférence', intervenants: 'Awa Traoré, Ndèye Diouf' }
  ],

  /* [BDD] choix_stage — un seul choix 'confirme' par étudiant et par campagne
     (index uq_un_choix_confirme). etudiant_confirme est une colonne générée :
     read-only, on ne l'écrit jamais. */
  choix_stage: [
    { id_choix: 1, id_candidature: 1, id_etudiant: 1, id_campagne: 1, statut: 'en_attente', date_decision: null },
    { id_choix: 2, id_candidature: 3, id_etudiant: 3, id_campagne: 1, statut: 'confirme', date_decision: '2026-11-10 12:00:00' },
    { id_choix: 3, id_candidature: 8, id_etudiant: 2, id_campagne: 1, statut: 'decline', date_decision: '2026-11-12 16:30:00' }
  ],

  /* [BDD] convention — créée par sp_confirmer_choix en 'a_preparer' */
  convention: [
    { id_convention: 1, id_choix: 2, statut: 'signee', date_signature: '2026-11-14', date_debut_stage: '2027-02-01', date_fin_stage: '2027-06-30' }
  ],

  /* [BDD] document — chemin_fichier = chemin de stockage côté serveur,
     ici on met un faux chemin relatif pour la démo (aucun fichier réel). */
  document: [
    { id_document: 1, id_etudiant: 1, type: 'cv', chemin_fichier: '/uploads/1/cv-aissatou-ndiaye.pdf', statut: 'validee', date_depot: '2026-10-20 09:45:00' },
    { id_document: 2, id_etudiant: 1, type: 'attestation_scolarite', chemin_fichier: '/uploads/1/attestation-scolarite.pdf', statut: 'validee', date_depot: '2026-10-20 09:50:00' },
    { id_document: 3, id_etudiant: 1, type: 'releve_semestre', chemin_fichier: '/uploads/1/releve-s5.pdf', statut: 'a_valider', date_depot: '2026-11-15 18:02:00' },
    { id_document: 4, id_etudiant: 6, type: 'cv', chemin_fichier: '/uploads/6/cv-ousmane-sow.pdf', statut: 'a_valider', date_depot: '2026-11-10 12:20:00' },
    { id_document: 5, id_etudiant: 6, type: 'attestation_scolarite', chemin_fichier: '/uploads/6/attestation.pdf', statut: 'a_transmettre', date_depot: '2026-11-10 12:25:00' },
    { id_document: 6, id_etudiant: 3, type: 'cv', chemin_fichier: '/uploads/3/cv-fatou-sarr.pdf', statut: 'validee', date_depot: '2026-10-18 17:15:00' },
    { id_document: 7, id_etudiant: 3, type: 'attestation_scolarite', chemin_fichier: '/uploads/3/attestation-scolarite.pdf', statut: 'validee', date_depot: '2026-10-18 17:18:00' },
    { id_document: 8, id_etudiant: 3, type: 'releve_semestre', chemin_fichier: '/uploads/3/releve-s3.pdf', statut: 'validee', date_depot: '2026-10-18 17:22:00' },
    { id_document: 9, id_etudiant: 4, type: 'cv', chemin_fichier: '/uploads/4/cv-cheikh-diop.pdf', statut: 'a_valider', date_depot: '2026-10-25 08:45:00' },
    { id_document: 10, id_etudiant: 2, type: 'cv', chemin_fichier: '/uploads/2/cv-mamadou-ba.pdf', statut: 'validee', date_depot: '2026-10-22 12:15:00' },
    { id_document: 11, id_etudiant: 5, type: 'cv', chemin_fichier: '/uploads/5/cv-ndeye-gueye.pdf', statut: 'a_valider', date_depot: '2026-10-28 11:30:00' }
  ],

  /* [BDD] avis_pedagogique — décision du référent sur le dossier */
  avis_pedagogique: [
    { id_avis: 1, id_professeur: 101, id_etudiant: 1, id_document: 3, decision: 'approuve', commentaire: 'Dossier complet et cohérent. Le relevé du semestre 5 confirme les compétences déclarées. Avis favorable.', date_avis: '2026-11-16 10:15:00' },
    { id_avis: 2, id_professeur: 101, id_etudiant: 6, id_document: 4, decision: 'corrections_demandees', commentaire: 'Le CV doit être mis en page (une seule page, pas de photo) et l’attestation de scolarité manque. À redéposer avant le 30 novembre.', date_avis: '2026-11-12 15:40:00' },
    { id_avis: 3, id_professeur: 102, id_etudiant: 3, id_document: null, decision: 'approuve', commentaire: 'Profil sérieux, projet de stage aligné avec la filière data.', date_avis: '2026-11-09 09:20:00' }
  ],

  /* [BDD] recommandation — note de 1 à 5 (CHECK en base) */
  recommandation: [
    { id_recommandation: 1, id_professeur: 101, id_etudiant: 1, note: 5, commentaire: 'Très bonne autonomie sur les projets web, sérieuse et ponctuelle. Je recommande sans réserve.', periode: '2025-2026' },
    { id_recommandation: 2, id_professeur: 102, id_etudiant: 3, note: 4, commentaire: 'Bonne maîtrise de Python et SQL. Doit encore gagner en assurance à l’oral.', periode: '2025-2026' },
    { id_recommandation: 3, id_professeur: 101, id_etudiant: 6, note: 3, commentaire: 'Étudiant motivé mais dossier encore incomplet. Progrès réguliers.', periode: '2024-2025' }
  ],

  /* [BDD] notification — lu = booléen (0/1) */
  notification: [
    { id_notification: 1, id_user: 1, evenement: 'Candidature acceptée — Sonatel (Orange), Stagiaire développeur web (React)', lu: 0, date_creation: '2026-11-12 15:02:00' },
    { id_notification: 2, id_user: 1, evenement: 'Votre relevé de notes est en attente de validation', lu: 0, date_creation: '2026-11-16 10:20:00' },
    { id_notification: 3, id_user: 1, evenement: 'Entretien planifié le 12 novembre à 10 h — Orange Digital Center', lu: 1, date_creation: '2026-11-09 11:30:00' },
    { id_notification: 4, id_user: 2, evenement: 'Votre candidature CBAO est présélectionnée', lu: 0, date_creation: '2026-11-06 09:12:00' },
    { id_notification: 5, id_user: 201, evenement: 'Nouvelle candidature — Stage marketing digital & réseaux sociaux', lu: 0, date_creation: '2026-11-07 16:41:00' },
    { id_notification: 6, id_user: 202, evenement: 'Nouvelle candidature — Stagiaire chargé d’accueil et opérations', lu: 0, date_creation: '2026-11-16 09:49:00' },
    { id_notification: 7, id_user: 101, evenement: 'Relevé de notes à valider — Aïssatou Ndiaye', lu: 0, date_creation: '2026-11-15 18:03:00' },
    { id_notification: 8, id_user: 301, evenement: 'Choix confirmé : convention à préparer (Fatou Sarr — Sonatel)', lu: 0, date_creation: '2026-11-10 12:01:00' },
    { id_notification: 9, id_user: 301, evenement: 'Accord Sonatel / DUNIS à renouveler avant le 15 janvier 2027', lu: 0, date_creation: '2026-11-16 07:00:00' }
  ],

  /* [BDD] invitation — token d'activation, expiration +7 jours par trigger.
     En démo : token "inv-7f3c9a2e1b4d" pour tester la page d'activation. */
  invitation: [
    { id_invitation: 1, id_user: 302, token: 'inv-7f3c9a2e1b4d', date_creation: '2026-11-16 14:22:00', date_expiration: '2026-11-23 14:22:00', statut: 'en_attente' },
    { id_invitation: 2, id_user: 303, token: 'inv-2b8e4f7a9c10', date_creation: '2026-11-02 09:40:00', date_expiration: '2026-11-09 09:40:00', statut: 'expiree' }
  ]
};

/* [SIDATY] Liste des tables exposées par l'adaptateur CRUD (js/api.js).
   Ajoute-en une ici si tu crées une nouvelle table, le CRUD suivra tout seul. */
SM.TABLES = Object.keys(SM.mock);
