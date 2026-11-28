# StageMatch — le front, pour Sidaty

Yo Sidaty ! Tout le front est là, il tourne sans backend. Tu branches Laravel + MySQL derrière quand tu veux, t'as carte blanche : renomme, découpe, jette ce qui te sert pas. Le seul truc à respecter, c'est les **noms de champs** (voir plus bas), sinon le mapping casse.

## Lancer le projet

Deux façons, les deux marchent :

```bash
# option 1 : double-clic sur index.html (les partials sont en JS, donc pas de fetch)
# option 2 : un petit serveur local
npx serve
# puis http://localhost:3000
```

`index.html` redirige vers `pages/acces/connexion.html`. Aucun build, aucune dépendance à installer : Tailwind, Alpine, Lucide et Inter viennent des CDN.

Le petit `serve.json` à la racine désactive les « clean URLs » de `serve` : sans lui, `/dossier.html?id=1` est redirigé vers `/dossier` et le paramètre `id` est perdu. Si tu sers le front avec Laravel, ce fichier ne sert à rien.

## Ce qu'il y a dans le dossier

```
index.html
/css/app.css                → design system complet (thème clair/sombre, composants)
/js/constants.js            → tous les ENUM de la base + libellés FR
/js/mock-data.js            → les 26 tables du mock (le schéma SQL en compte 27 : journal n'est pas simulé)
/js/api.js                  → L'adaptateur : USE_MOCK, requete(), routeur mock, CRUD
/js/validation.js           → règles de confort en français (miroir des CHECK)
/js/ui.js                   → dates, badges, anneau de score, toasts, dialogues
/js/layout.js               → header + sidebar + thème + sessions de démo
/partials/header.js         → le header, en HTML (à convertir en Blade)
/partials/sidebar-*.js      → une sidebar par rôle
/pages/acces/*.html         → connexion, inscription, activation, mot de passe oublié
/pages/etudiant/*.html      → tableau de bord, profil, offres, offre, candidature, candidatures, stage
/pages/professeur/*.html    → tableau de bord, étudiants, dossier, recommander
/pages/entreprise/*.html    → tableau de bord, offres, nouvelle offre, candidatures, candidat
/pages/admin/*.html         → vue d'ensemble, utilisateurs, référentiels, stages
```

## LA règle d'or : les noms de colonnes

- Chaque `name="..."` d'un formulaire = **le nom exact de la colonne**.
- Chaque clé d'objet dans `mock-data.js` = **le nom exact de la colonne**.
- Les clés étrangères sont des ids : `id_programme`, `id_universite`, `id_site`, `id_campagne`, `id_offre`, `id_candidature`...
- Les `ENUM` sont dans `js/constants.js` avec **exactement** les valeurs du SQL (`en_ligne`, `a_preparer`, `corrections_demandees`, etc.). Le front envoie la valeur brute, il n'envoie jamais le libellé.
- Les colonnes calculées ne sont **jamais** éditables ni envoyées depuis un formulaire : `offre.reference`, `candidature.score`, `candidature.explication_score`, `choix_stage.etudiant_confirme`, `etudiant.taux_completude`, `invitation.date_expiration`, `offre.date_publication`. Elles s'affichent, point.

## Brancher le vrai backend

Tout passe par **une seule fonction** : `requete()` dans `js/api.js`. Tu as deux lignes à toucher :

```js
const USE_MOCK = true;        // 1) passe à false
const API_BASE = '/api';      // 2) ton préfixe de routes
```

Le `fetch` réel est **déjà écrit** (pas de bloc à décommenter) : il envoie les cookies de session (`credentials: 'same-origin'`), le jeton CSRF s'il trouve `<meta name="csrf-token">`, et remonte `json.errors` dans `res.erreurs` en cas de 422.

La convention attendue, pour toutes les réponses :

```json
{ "ok": true, "data": { }, "message": "Candidature envoyée." }
{ "ok": false, "data": null, "message": "Candidature refusée : la date limite est dépassée." }
```

Si tu renvoies du 422 Laravel classique (`{ message, errors }`), `requete()` le transforme en `{ ok: false, message, erreurs }` : les pages affichent déjà `res.message` sous le formulaire, et tu peux brancher `res.erreurs` sur les `:aria-invalid` déjà en place.

Le mock simule une latence de 300 ms pour que les états de chargement soient visibles. En vrai, tu peux supprimer `LATENCE_MOCK`.

### Tableau des écrans → endpoints → tables / procédures

| Écran | Endpoint suggéré | Table(s) / procédure |
|---|---|---|
| `acces/connexion` | `POST /auth/connexion` | `utilisateur` (email, mot_de_passe haché) |
| `acces/inscription` | `POST /auth/inscription` | `utilisateur` + `etudiant` |
| `acces/activation` | `POST /auth/activation` | `invitation` + `utilisateur.etat` |
| `acces/mot-de-passe-oublie` | `POST /auth/mot-de-passe-oublie` | `utilisateur` + mail |
| `etudiant/tableau-de-bord` | `GET /etudiant/{id}`, `GET /offre?etat=publie`, `GET /candidature?id_etudiant=`, `GET /choix_stage?id_etudiant=`, `GET /notification?id_user=` | `etudiant`, `offre`, `candidature`, `choix_stage`, `notification` |
| `etudiant/profil` | `PATCH /utilisateur/{id}`, `PATCH /etudiant/{id}`, `POST /documents`, `POST/DELETE /etudiant_competence`, `POST /completude/{id}` | `utilisateur`, `etudiant`, `document`, `etudiant_competence`, `sp_calculer_completude` |
| `etudiant/offres` | `GET /offre?etat=publie` + score par offre | `offre`, `offre_competence` |
| `etudiant/offre` | `GET /offre/{id}`, `POST /scores/apercu`, `GET /candidature?...` | `offre`, `offre_competence`, `candidature` |
| `etudiant/candidature` | `POST /candidatures` | `sp_postuler` (`candidature` + historique + score) |
| `etudiant/candidatures` | `GET /candidature?id_etudiant=`, `GET /historique_candidature?id_candidature=`, `GET /entretien` | `candidature`, `historique_candidature`, `entretien` |
| `etudiant/stage` | `POST /choix/{id}/confirmer`, `POST /choix/{id}/decliner`, `GET /convention?id_choix=` | `sp_confirmer_choix`, `sp_decliner_choix`, `convention` |
| `professeur/tableau-de-bord` | `GET /cohorte?id_professeur=`, `GET /document`, `GET /avis_pedagogique?id_professeur=` | `cohorte`, `etudiant`, `document`, `avis_pedagogique` |
| `professeur/etudiants` | `GET /professeur/{id}/etudiants` | `cohorte` + `etudiant` + `document` |
| `professeur/dossier` | `GET /etudiant/{id}`, `PATCH /document/{id}`, `POST /avis_pedagogique` | `document`, `avis_pedagogique`, `etudiant.etat_revue` |
| `professeur/recommander` | `POST /recommandation` | `recommandation` (CHECK note 1..5) |
| `entreprise/tableau-de-bord` | `GET /offre?id_entreprise=`, `GET /candidature`, `GET /entretien` | `offre`, `candidature`, `entretien` |
| `entreprise/offres` | `PATCH /offre/{id}` (état) | `offre` |
| `entreprise/offre-nouvelle` | `POST /offre`, `PATCH /offre/{id}` (le corps porte `competences: [id]`) | `offre`, `offre_competence` |
| `entreprise/candidatures` | `GET /candidature` (filtré sur ses offres) | `candidature`, `etudiant`, `utilisateur` |
| `entreprise/candidat` | `POST /candidature/{id}/statut`, `POST /note_interne`, `POST /entretien` | `sp_changer_statut`, `note_interne`, `entretien` |
| `admin/tableau-de-bord` | agrégats `COUNT` maison | `utilisateur`, `offre`, `candidature`, `choix_stage`, `convention`, `accord`, `invitation` |
| `admin/utilisateurs` | `GET /utilisateur`, `GET /invitation`, `POST /invitations`, `POST /invitations/{id}/renvoyer`, `PATCH /utilisateur/{id}` | `utilisateur`, `invitation`, `professeur` |
| `admin/referentiels` | CRUD `/universite`, `/programme`, `/entreprise`, `/site_entreprise`, `/accord`, `/campagne`, `/competence`, `/modele_lettre` | ces 8 tables |
| `admin/stages` | `GET /choix_stage`, `GET /convention`, `POST/PATCH /convention` | `choix_stage`, `convention` |

## Tous les [SIDATY]

Cherche `[SIDATY]` dans le code, tout est taggé. Les principaux :

**Le réseau**
- `js/api.js` — `USE_MOCK`, `API_BASE`, la fonction `requete()` (fetch réel + CSRF) et le contrat `{ok, data, message}`.
- `js/api.js` — mock de `seConnecter` : aucun mot de passe n'est vérifié côté front (normal, on ne stocke pas de hash ici). Ton endpoint renvoie 401 si c'est faux.
- `js/api.js` — **l'identité n'est jamais dans le corps de la requête** : `postuler`, `enregistrerDocument`, `changerStatut`, `ajouterNoteInterne`, `envoyerAvis`, `recommander` et `offre.creer` la prennent côté serveur (`auth()->id()`, `auth()->user()->id_entreprise`). Le mock la lit dans `SM.session` via `idSession()`.

**Les écritures métier (une par procédure)**
- `pages/etudiant/candidature.html` → `POST /api/candidatures` (`sp_postuler`)
- `pages/entreprise/candidat.html` → `POST /api/candidature/{id}/statut` (`sp_changer_statut`), `POST /api/note_interne`, `POST /api/entretien`
- `pages/etudiant/stage.html` → `confirmer` / `decliner` (`sp_confirmer_choix`, `sp_decliner_choix`)
- `pages/etudiant/profil.html` → deux `PATCH` (utilisateur puis étudiant), upload de documents (multipart), compétences, `sp_calculer_completude`
- `pages/professeur/dossier.html` → `POST /api/avis_pedagogique` + mise à jour de `etudiant.etat_revue`
- `pages/professeur/recommander.html` → `POST /api/recommandation`
- `pages/entreprise/offre-nouvelle.html` → `POST/PATCH /api/offre` ; les compétences partent dans le même corps (`competences: [...]`), pas en N appels
- `pages/admin/utilisateurs.html` → `POST /api/invitations`, renvoi d'invitation, désactivation
- `pages/admin/stages.html` → `POST/PATCH /api/convention`
- `pages/acces/*.html` → les 4 routes d'accès

**La coquille**
- `partials/*.js` → conversion en Blade (`@include('partials.header')`, `@include('partials.sidebar-'.$role)`)
- `js/layout.js` → remplacer `SM.session` par la session Laravel et retirer le sélecteur de démo
- `partials/sidebar-*.js` → les `href` des liens si tu passes aux routes nommées (un fichier par rôle)

## Le mode démo (à supprimer quand t'as l'auth)

Il y a un bouton flottant « Mode démo » en bas à droite (4 rôles + réinitialisation des données). Tout est isolé :

1. `js/layout.js` → la fonction `monterDemo()` (bloc commenté `[DEMO]`) ;
2. `js/layout.js` → l'appel `this.monterDemo();` dans `monter()` ;
3. `css/app.css` → les classes `.demo-fab` / `.demo-panel` (à la fin) ;
4. `pages/acces/connexion.html` → l'appel `SM.layout.monterDemo()`.

Rien d'autre n'en dépend, tu peux tout virer d'un coup.

Les comptes de démo (n'importe quel mot de passe fait l'affaire) :

| Rôle | E-mail | id_user |
|---|---|---|
| Étudiant | `aissatou.ndiaye@ucao.edu.sn` | 1 |
| Professeur | `a.diene@ucao.edu.sn` | 101 |
| Entreprise | `a.traore@sonatel.sn` | 201 |
| Administrateur | `admin@stagematch.sn` | 301 |

## La démo écrit dans localStorage

Pour que tu puisses créer une candidature sur une page et la voir sur une autre, le mock sauvegarde `SM.db` dans `localStorage` sous la clé `stagematch_demo_db_v1`. Le bouton « Réinitialiser les données » remet le jeu de départ. Si tu changes `mock-data.js`, pense à changer la clé (ou à vider le localStorage), sinon l'ancien jeu reste.

## Ce que le front refait « pour le confort »

Ces règles existent en base, le front les rejoue juste pour éviter des allers-retours. **Le vrai contrôle reste chez toi**, un utilisateur peut toujours contourner le navigateur :

- `trg_candidature_bi` : offre publiée + date limite non dépassée → bloqué aussi dans `candidature.html` et dans le mock.
- `uq_candidature` : une candidature par étudiant et par offre → vérifié dans le front.
- `ck_offre_duree` (2–5), `ck_offre_places` (> 0), `ck_offre_dates`, `ck_offre_limite` (`date_limite < date_debut`) → validés dans `offre-nouvelle.html`.
- `ck_etudiant_duree`, `ck_etudiant_dispo` → validés dans l'inscription et le profil.
- `ck_recommandation_note` (1–5), `commentaire` ≤ 500 → validés dans `recommander.html` et `dossier.html`.
- `ck_convention_dates` + `date_signature` obligatoire si « signée » → validés dans `admin/stages.html`.
- `RG-12` mot de passe 12 caractères avec lettre + chiffre → `js/validation.js`.
- `RG-13` PDF ≤ 5 Mo → `js/validation.js` + `profil.html`.
- `sp_confirmer_choix` : un seul choix confirmé par campagne, les autres passent en `decline`, la convention est créée en `a_preparer` → le mock imite, mais c'est ta procédure qui fait foi.

À vérifier absolument côté serveur, en plus : l'autorisation par rôle et par périmètre (RG-10). Un étudiant ne doit lire que `son` id, un prof que `ses` cohortes, une entreprise que `ses` offres et les candidatures associées. Le front cache des liens, il ne protège rien.

## Le score (compétences 60 / dispo 25 / durée 15)

`js/api.js` contient `calculerDetailsScore()`, la copie de `sp_calculer_score` :

- compétences : `round(60 × compétences_matchées / compétences_requises)`, 60 si l'offre n'a aucune compétence ;
- disponibilité : 25 si la période étudiante couvre tout le stage, 12 en cas de chevauchement partiel, 0 sinon ;
- durée : 15 si `duree_souhaitee = duree_mois`, 8 si l'écart est de 1 mois, 0 sinon.

C'est aussi ce qui produit `explication_score` (« Competences : 60/60 (3 sur 3 requises) ; ... »). Si tu changes la procédure, change cette copie ou expose un endpoint de score, sinon les valeurs affichées ne correspondront plus.

## Passer en Blade, concrètement

1. Copie `css/app.css` dans `public/css/`, les `js/*.js` dans `public/js/`.
2. Le HTML des partials est du HTML normal : copie-le dans `resources/views/partials/*.blade.php`, remplace les `x-data` par tes variables (`$utilisateur`, `$nonLues`, `$campagne`...).
3. Garde Alpine pour les interactions locales (filtres, dialogues, aperçu de lettre) : ça t'évite de réécrire les pages.
4. Remplace `SM.api.*` par des appels à tes routes ; le format `{ok, data, message}` te permet de garder les pages quasi telles quelles.
5. Ajoute `<meta name="csrf-token" content="{{ csrf_token() }}">` dans ton layout : `requete()` le lit tout seul.
6. Pour les erreurs 422, mappe `res.erreurs` sur l'objet `erreurs` de la page : les champs ont déjà `:aria-invalid` et un `<p class="erreur">`.
7. Upload : `profil.html` envoie pour l'instant `{ type, nom_fichier }`. En vrai, c'est un `FormData` avec le fichier ; le reste (validation PDF, 5 Mo, `chemin_fichier`, `statut = 'a_valider'`) est chez toi.

## Ce qui n'est pas fait (volontairement)

- Aucune vraie authentification, aucun hash, aucun token : on ne simule pas la sécurité.
- Aucun PDF réel : les `chemin_fichier` du mock sont des faux chemins, il n'y a pas de fichier téléchargeable.
- Pas de génération de PDF de convention, pas d'e-mail, pas de SMS : ce sont des notifications dans l'interface.
- Pas de tests automatisés ni de build : c'est un front de démonstration.

Si un écran ne correspond pas à ce que tu attends côté API, change-le, c'est ton terrain maintenant. Le seul filet de sécurité, c'est le nom des colonnes.
