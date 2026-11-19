# StageMatch — Rapport de projet (front statique)

**Date :** 18 novembre 2026
**Périmètre :** front-end statique complet, sans backend, destiné à être branché sur Laravel + MySQL par Sidaty.
**État :** livré, testé sur les parcours critiques, aucun commit Git effectué.

---

## 1. Objectif et cadre

### 1.1 La demande de départ

Produire **tous les écrans** de StageMatch — une plateforme de mise en relation stage/étudiant — en HTML/CSS/JS pur, pour que la partie Laravel/MySQL puisse être développée en parallèle sans attendre l'intégration. Le front devait être **démontrable** : on clique, on crée une offre, on postule, on valide, et les données persistent d'un écran à l'autre.

### 1.2 Les contraintes imposées

| Contrainte | Pourquoi |
|---|---|
| HTML + Tailwind CDN + Alpine.js + JS vanilla + Lucide + Inter | Zéro build, donc zéro friction : `index.html` s'ouvre au double-clic |
| Une page `.html` par écran | Sidaty convertit page par page en Blade, sans démêler un routeur SPA |
| Header et sidebars en partials `.js` | Réutilisables tels quels, et transposables en `@include` Blade (pas de `fetch`, donc pas de blocage en `file://`) |
| `name` des champs = nom exact des colonnes MySQL | Le mapping formulaire → `$request->validate()` → `INSERT` est mécanique |
| Aucune colonne inventée, colonnes calculées en lecture seule | Éviter les allers-retours « ce champ n'existe pas en base » |
| Aucun `mot_de_passe` stocké côté front | Ne pas simuler une sécurité qui n'existe pas |
| Réponses toujours `{ok, data, message}` | Contrat unique, les pages n'ont qu'un seul format à gérer |
| Identité jamais envoyée par le navigateur | `id_etudiant`, `id_auteur`, `id_professeur`, `id_entreprise` dérivés côté serveur |
| Commentaires FR taggés `[SIDATY]` / `[BDD]` / `[REGLE]` | Le repérage des points de branchement se fait par recherche textuelle |

### 1.3 Ce qui était explicitement hors périmètre

Pas de vraie authentification, pas de hash, pas de token, pas de PDF réel, pas d'e-mail, pas de SMS, pas de build, pas de tests automatisés. Ce sont des **décisions assumées**, documentées dans `README_SIDATY.md`, pas des oublis.

---

## 2. Ce qui a été livré

### 2.1 Volumétrie réelle

| Élément | Quantité |
|---|---|
| Écrans HTML | **24** (`pages/`) |
| Tables mockées | **26** (`js/mock-data.js`) |
| Lignes de code au total | **11 093** |
| Tags `[SIDATY]` | 54 |
| Tags `[BDD]` | 84 |
| Tags `[REGLE]` | 20 |

Répartition des écrans :

- **Accès (4)** — connexion, inscription, activation, mot de passe oublié
- **Étudiant (7)** — tableau de bord, profil, offres, offre, candidature, candidatures, stage
- **Professeur (4)** — tableau de bord, étudiants, dossier, recommander
- **Entreprise (5)** — tableau de bord, offres, nouvelle offre, candidatures, candidat
- **Admin (4)** — vue d'ensemble, utilisateurs, référentiels, stages

### 2.2 Les fichiers et leur rôle

```
index.html                  → redirection vers la connexion (24 lignes)
css/app.css                 → design system complet, 598 lignes
js/constants.js             → tous les ENUM SQL + libellés FR (215)
js/mock-data.js             → 26 tables en dur (488)
js/api.js                   → l'adaptateur : USE_MOCK, requete(), routeur mock (736)
js/validation.js            → règles de confort FR, miroir des CHECK (137)
js/ui.js                    → dates, badges, anneau de score, toasts, dialogues (313)
js/layout.js                → header/sidebar/thème/sessions de démo (340)
partials/header.js          → header (101)
partials/sidebar-*.js       → 1 sidebar par rôle (167 au total)
README_SIDATY.md            → doc de passation (≈300 lignes)
```

Le gros du code est concentré dans `js/api.js` (736 lignes) et `css/app.css` (598 lignes) : c'est volontaire, ce sont les deux seuls fichiers que Sidaty peut ignorer ou remplacer d'un bloc.

### 2.3 Le design system

- Thème clair/sombre par attribut `data-theme` sur `<html>`, persisté en `localStorage`, appliqué **avant** le premier paint pour éviter le flash blanc.
- Accent `#4F46E5`, navy `#0B1020`, police Inter.
- Composants : cartes, tableaux, badges d'état, anneau de score (SVG), stepper, dialogues natifs `<dialog>`, toasts, états vides, squelettes de chargement.
- Accessibilité de base : `aria-invalid` sur les champs en erreur, `role="status"` sur les toasts, focus visible, navigation clavier dans les dialogues.

---

## 3. Architecture et conventions

### 3.1 Le point d'étranglement unique : `requete()`

Tout appel réseau passe par **une seule fonction** dans `js/api.js` :

```js
const USE_MOCK = true;   // → false pour brancher le vrai backend
const API_BASE = '/api'; // préfixe des routes Laravel
```

Bascule en trois lignes. Le `fetch` réel est **déjà écrit**, pas commenté : cookies de session (`credentials: 'same-origin'`), en-tête CSRF lu depuis `<meta name="csrf-token">`, transformation du 422 Laravel en `{ ok:false, message, erreurs }`.

Le mock ajoute 300 ms de latence pour que les états de chargement soient réellement visibles à la démo (et donc testables).

### 3.2 Le routeur mock

Un routeur par ressource, calqué sur REST : `GET /offre`, `GET /offre/{id}`, `POST /offre`, `PATCH /offre/{id}`, `DELETE /offre/{id}`, avec des routes métier nommées par action (`/candidature/{id}/statut`, `/invitations/{id}/renvoyer`, `/choix/{id}/confirmer`). Les règles métier qui, en base, sont des triggers ou des procédures, sont rejouées dans le mock :

- `sp_postuler` → création candidature + ligne d'historique + calcul du score
- `sp_confirmer_choix` / `sp_decliner_choix` → un seul choix confirmé, les autres déclinés, convention créée en `a_preparer`
- `sp_changer_statut` → changement de statut + historique + notification
- `sp_calculer_completude` → recalcul du taux de complétude du profil
- `trg_candidature_bi` → refus si offre non publiée ou date limite dépassée
- `uq_candidature` → une candidature par étudiant et par offre

### 3.3 La règle d'identité

C'est la règle la plus importante du projet, et celle qui a été revérifiée **à chaque flux testé** :

> Le navigateur n'envoie jamais `id_etudiant`, `id_auteur`, `id_professeur`, `id_entreprise`. Ils sont dérivés de la session — `auth()->id()` et `auth()->user()->id_entreprise` en vrai, `idSession()` dans le mock.

Concrètement, `postuler()`, `enregistrerDocument()`, `changerStatut()`, `ajouterNoteInterne()`, `envoyerAvis()`, `recommander()` et `offre.creer()` construisent l'identité à partir de la session, jamais du corps de requête. C'est exactement le genre de faille qui pourrit une démo (« l'étudiant 3 postule pour l'étudiant 1 »), et c'est vérifié empiriquement, pas seulement écrit dans un commentaire.

### 3.4 La persistance de démo

`SM.db` est sauvegardé dans `localStorage` sous `stagematch_demo_db_v1`, avec un bouton « Réinitialiser les données ». C'est ce qui permet de créer une offre sur un écran et de la voir sur un autre. Effet de bord assumé : si on modifie `mock-data.js`, il faut changer la clé ou vider le stockage, sinon l'ancien jeu reste. C'est documenté.

---

## 4. Méthode de travail (le workflow réel)

Le projet a été mené en **lots verticaux**, pas en couches horizontales. Chaque lot = un parcours utilisateur complet, testé de bout en bout avant de passer au suivant.

### 4.1 Les lots

| Lot | Contenu | Statut |
|---|---|---|
| 1 | Socle : design system, constantes, mock, `requete()`, layout, partials, 4 écrans d'accès | Livré |
| 2 | Parcours étudiant : dashboard, offres, offre, candidature, candidatures, stage | Livré + testé |
| 3 | Parcours professeur : dashboard, cohorte, dossier, recommandation | Livré |
| 4 | Parcours entreprise : dashboard, offres, candidatures, candidat | Livré + testé (statuts, recommandation) |
| 5 | Parcours admin : dashboard, utilisateurs, référentiels, stages | Livré + testé |
| 6 | Passation : `README_SIDATY.md`, `serve.json`, nettoyage | Livré |
| 7 | Campagne de tests des flux restants + correctifs | Livré |

### 4.2 La boucle de test, concrètement

Le front n'a pas de tests automatisés (choix assumé), donc la validation s'est faite **dans le navigateur, en pilotant Alpine depuis la console** :

1. Serveur local : `npx --yes serve -l 4173 .` en arrière-plan, logs dans `.serve.log`.
2. Attente du chargement différé d'Alpine (~2–3 s) avant toute manipulation.
3. Récupération de l'état de la page : `Alpine.$data(document.getElementById('contenu'))`.
4. Appel direct de la méthode de page (soumettre, enregistrer, publier…), puis confirmation du dialogue par clic sur `[data-ok]`.
5. **Vérification dans `SM.db`**, pas dans le DOM : on lit la ligne réellement écrite, ses clés étrangères, ses colonnes calculées.
6. Réinitialisation des données de seed en fin de lot.

Cette méthode a un avantage décisif : elle teste **la logique et les écritures**, pas le rendu. Elle a un angle mort : elle ne prouve pas que le bouton est cliquable par un humain. Les deux sont complémentaires, et c'est précisément là qu'un bug a été trouvé (voir 5.1).

### 4.3 Pourquoi des lots verticaux

Parce qu'un écran isolé ne prouve rien. Le vrai risque d'un front mocké, c'est le **décalage entre l'écran et les données** : un formulaire qui envoie `duree` au lieu de `duree_mois`, une offre publiée sans `date_publication`, une compétence dupliquée à chaque édition. Ces bugs n'apparaissent qu'en suivant un parcours jusqu'à la ligne en base.

---

## 5. Problèmes rencontrés et correctifs

### 5.1 Le bug des dialogues de confirmation (le seul bug de code du dernier lot)

**Symptôme.** Les actions destructrices (supprimer une université, clôturer une offre, retirer une compétence) ne faisaient rien. Le dialogue s'ouvrait, on cliquait « Confirmer », le dialogue se fermait… et la promesse de `SM.ui.confirmer()` restait `pending` pour toujours. Aucune erreur en console : le pire type de bug.

**Diagnostic.** La fonction résolvait la promesse uniquement sur l'événement `close` du `<dialog>`. Or dans ce navigateur, le `<dialog>` se fermait bien (`open=false`, `returnValue='ok'`) **sans émettre `close`**. La preuve a été faite en inspectant l'état du dialogue après clic : fermé, valeur correcte, aucun listener déclenché. La logique reposait sur un comportement natif non garanti.

**Correctif.** Résolution **au clic** sur le bouton de confirmation, via une fonction `terminer(valeur)` protégée par un garde `terminee` (pour éviter une double résolution). Le listener `close` est conservé en filet pour Échap et les fermetures programmées. Neuf lignes, dans `js/ui.js` uniquement.

**La leçon.** Un `await` qui ne revient jamais ne lève pas d'erreur : il fige silencieusement une fonctionnalité. Sur un front sans tests, ce genre de bug ne se voit qu'en vérifiant **l'effet en base**, pas en regardant l'écran. C'est l'argument le plus fort en faveur du test par état plutôt que par apparence.

### 5.2 Le piège du serveur `serve` et des « clean URLs »

`npx serve` redirige `/dossier.html?id=1` vers `/dossier`, **en perdant le paramètre `id`**. Symptôme : un dossier de professeur s'ouvrait vide. Correctif : `serve.json` à la racine qui désactive les clean URLs. À noter pour la passation : ce fichier ne sert à rien une fois le front servi par Laravel.

### 5.3 Le chargement différé d'Alpine

Alpine vient d'un CDN et s'initialise après le DOM. Toute manipulation trop précoce échoue en `ReferenceError: Alpine is not defined`. La parade : attendre explicitement que `Alpine` existe avant de toucher à `$data`. C'est un détail de méthode de test, mais il a coûté du temps au début.

### 5.4 Le pont d'aperçu et les promesses longues

Les évaluations contenant un `await` long (> ~10 s) renvoient parfois `Preview bridge error (cdp_error): Promise was collected`. Ce n'est pas un bug du front, c'est une limite de l'outil. Parade : découper en petites évaluations indépendantes. C'était la bonne réponse — en tirer la conclusion « le code est cassé » aurait envoyé la chasse au mauvais bug.

### 5.5 Les données de démo périmées

Le mock persiste dans `localStorage`. Après une modification de `mock-data.js`, l'ancien jeu de données reste et les tests valident un état qui n'existe plus dans le code. Parade : `SM.api.reinitialiserDemo()` en début et fin de campagne, et vérification systématique de la version des données avant de conclure.

### 5.6 Le faux positif de la console

Un avertissement Tailwind CDN subsiste (« should not be used in production »). Il est **normal et attendu** : c'est le prix du zéro-build. Il ne faut pas le confondre avec une erreur applicative. La console a été vérifiée propre à chaque lot, hors cet avertissement.

---

## 6. Les reculs (ce qu'on a changé d'avis, et pourquoi)

Un rapport honnête doit nommer les décisions revues en cours de route.

### 6.1 « Tester le rendu » → « tester l'état »

Première intention : cliquer dans l'interface comme un utilisateur. Très vite, ça ne prouve presque rien sur un front mocké : le DOM peut afficher une réussite alors que la ligne n'a pas été écrite correctement. Le pivot a été de **valider les écritures dans `SM.db`** et de considérer le rendu comme secondaire. Ça a directement mené à la découverte du bug 5.1.

### 6.2 « Identité dans le formulaire » → « identité dérivée de la session »

Le réflexe naturel, pour un mock, est d'envoyer `id_etudiant` en champ caché. C'est exactement ce qu'il ne fallait pas faire : ça aurait validé un pattern dangereux que Sidaty aurait pu recopier. On a préféré écrire `idSession()` et forcer la contrainte dès le mock. **Le mock devient alors un garde-fou, pas une facilité.**

### 6.3 « Afficher un score » → « reproduire la procédure »

Le score étudiant/offre (compétences 60 / disponibilité 25 / durée 15) est calculé en base par `sp_calculer_score`. Le tenter côté front était un pari : deux implémentations à maintenir. Décision : le reproduire **fidèlement**, en le documentant comme une copie à resynchroniser si la procédure change. C'est un compromis assumé : la démo a besoin de scores crédibles, mais la duplication est un risque de divergence à signaler explicitement à Sidaty.

### 6.4 « Faire joli » → « faire testable »

Des animations et transitions ont été limitées. Chaque état de chargement, chaque erreur, chaque état vide a été prévu, parce que ce sont les états qu'on teste et que Sidaty doit brancher. Un écran qui ne montre jamais d'erreur ne permet pas de vérifier la gestion des 422.

### 6.5 Le slogan

Un slogan a été proposé (« Le stage qui vous correspond. ») mais **n'a pas été intégré** : la demande portait sur les écrans, pas sur l'identité de marque. Il reste une proposition en attente.

---

## 7. Ce qui a été testé, précisément

### 7.1 Parcours couverts

| Parcours | Vérifications clés | Résultat |
|---|---|---|
| Connexion / démo | 4 rôles, session, redirection | OK |
| Dashboard entreprise | Agrégats, offres, candidatures | OK |
| Liste candidatures entreprise | Filtres, accès au candidat | OK |
| Accepter / refuser une candidature | `sp_changer_statut`, historique, notification | OK |
| Recommander un candidat (entreprise) | Ligne `recommandation` | OK |
| Stage étudiant : confirmer | `sp_confirmer_choix`, autres choix déclinés, convention `a_preparer` | OK |
| Stage étudiant : décliner | Statut, notification | OK |
| Activation de compte | `invitation` + `utilisateur.etat` | OK |
| **Offres entreprise : création** | `id_entreprise` depuis session, `reference` `SON-2027-004`, pas de `date_publication`, 3 compétences liées | OK |
| **Offres entreprise : édition + publication** | Référence conservée, `date_publication` posée, compétences remplacées sans doublon (1,5,3) | OK |
| **Offres : clôture puis publication depuis la liste** | Nouvelle référence `SON-2027-005` | OK |
| **Admin référentiels : CRUD université** | Création, édition, suppression, doublon de sigle refusé | OK |
| **Admin référentiels : RESTRICT** | Suppression bloquée tant qu'un programme référence, puis passe | OK |
| **Admin référentiels : compétences** | Création/suppression via dialogue de page, 1 seul DELETE, 1 toast, doublon `php`/`PHP` refusé | OK |
| **Admin référentiels : validations** | Accord en double et campagne aux dates inversées rejetés par `valider()` | OK |
| **Admin invitations** | `etat='invite'`, ligne `professeur` liée, token `inv-…`, expiration +7 j, aucun `mot_de_passe` | OK |
| **Admin invitations : e-mail existant** | Refusé sans création | OK |
| **Admin invitations : renvoi** | Même `id_invitation`, nouveau token, expiration rafraîchie | OK |
| **Admin utilisateurs : désactivation/réactivation** | `utilisateur.etat` | OK |
| **Étudiant profil** | `PATCH utilisateur` + `PATCH etudiant`, complétude recalculée, `date_consentement` d'origine préservée | OK |
| **Étudiant compétences** | Retrait puis remise | OK |
| **Étudiant documents** | `.txt` refusé, PDF accepté, `id_etudiant=1` depuis session, `statut='a_valider'`, notification au prof 101 | OK |
| **Inscription** | E-mail, mot de passe 12 car., confirmation ; e-mail existant refusé ; `utilisateur`+`etudiant` liés, `etat_revue='a_valider'`, 57 %, consentement horodaté, session ouverte, aucun mot de passe stocké | OK |

### 7.2 Vérifications statiques

- `node --check` sur les 8 fichiers JS et les 5 partials → OK.
- Console navigateur → propre, hors l'avertissement Tailwind CDN attendu.
- Données de démo réinitialisées, session effacée, aperçu laissé sur `connexion.html`.

### 7.3 Ce qui n'est PAS testé (à dire clairement)

- **La copie du lien d'invitation dans le presse-papiers** (`navigator.clipboard` dépend des permissions du navigateur).
- **La planification d'entretien** (formulaire présent, flux non exercé de bout en bout).
- **Les notes internes entreprise** (même remarque).
- **Les filtres, un par un**, sur les listes.
- **Le rendu visuel des dialogues** (testés fonctionnellement, pas esthétiquement).
- **Aucun test sur mobile / responsive réel**, seulement des classes Tailwind responsive.
- **Aucun test d'accessibilité automatisé** (pas de Lighthouse, pas d'axe).

Ces points ne sont pas des dettes cachées : ils sont listés ici pour être tranchés, pas découverts.

---

## 8. Limites structurelles du livrable

1. **Le front ne protège rien.** Il cache des liens, il ne vérifie aucune autorisation. RG-10 (autorisation par rôle et par périmètre) est **entièrement à la charge du serveur**. C'est écrit dans le README, mais ça mérite d'être répété : un étudiant qui tape l'URL d'un autre dossier doit être bloqué par Laravel, pas par le HTML.
2. **Le mock duplique de la logique métier.** Procédures, triggers et score sont rejoués en JS. Toute divergence future entre le mock et le SQL produira des écrans qui « marchent » en démo et cassent en prod. C'est le risque numéro un de cette approche.
3. **Pas de tests automatisés.** La couverture repose sur des campagnes manuelles documentées ci-dessus. Une régression peut réapparaître sans être détectée.
4. **`localStorage` comme base.** Pas de transactions, pas de concurrence, pas de contraintes réelles. Les `DELETE` en cascade et les `RESTRICT` sont simulés.
5. **Tailwind CDN.** Pratique pour la démo, inacceptable en production (poids, JIT absent, avertissement console). À remplacer par un build Tailwind au moment du passage en Blade.
6. **Pas de vrais fichiers.** Les `chemin_fichier` sont fictifs ; l'upload réel (multipart, validation, stockage) est à faire côté serveur.
7. **Aucun commit Git.** Le travail existe sur disque, pas dans l'historique. C'est le point le plus fragile de l'état actuel.

---

## 9. Améliorations proposées

### 9.1 Prioritaires (avant la passation)

| # | Action | Pourquoi |
|---|---|---|
| 1 | **Committer** l'état actuel (front + `README_SIDATY.md` + `RAPPORT.md`) | Aujourd'hui, tout repose sur un dossier local non versionné |
| 2 | Tester les 4 flux non couverts (presse-papiers, entretien, notes internes, filtres) | Ce sont les seules zones grises restantes |
| 3 | Ajouter un `AGENTS.md` / `CONTRIBUTING.md` court | Les conventions (noms de colonnes, identité serveur) sont le vrai contrat ; elles doivent survivre au départ du front |
| 4 | Intégrer le slogan retenu | Décision en attente, coût quasi nul |

### 9.2 Utiles à moyen terme

5. **Un jeu de tests de fumée** (Playwright ou simple script Node) sur les 6 parcours critiques : inscription, postuler, changer statut, confirmer un choix, créer une offre, inviter un professeur. Même 6 tests changeraient la nature du projet.
6. **Un contrat OpenAPI** dérivé du tableau écrans → endpoints déjà présent dans le README. Sidaty pourrait générer ses routes et valider ses réponses contre le contrat.
7. **Centraliser le score** : exposer un endpoint `/api/scores/apercu` et supprimer la copie JS, ou générer la copie depuis la procédure SQL.
8. **Remplacer Tailwind CDN par un build** au moment du passage en Blade, et purger le CSS.
9. **Un vrai `FormData`** pour l'upload, dès que le backend existe.
10. **Vérifier le responsive** sur 2–3 largeurs réelles (mobile, tablette, desktop), pas seulement par les classes.

### 9.3 Ce qu'il ne faut PAS ajouter

- Pas de framework JS, pas de bundler, pas de TypeScript rétroactif : la valeur du livrable est justement sa transparence et sa convertibilité en Blade.
- Pas de fausse auth « pour faire genre » : ça donnerait une fausse impression de sécurité et compliquerait le remplacement.
- Pas de nouvelles tables inventées : le schéma est la source de vérité.

---

## 10. Bilan de méthode

### Ce qui a bien marché

- **Le contrat `{ok, data, message}`.** Une seule forme de réponse, donc un seul chemin de code par page. C'est ce qui rend la reprise par Laravel quasi mécanique.
- **Les noms de colonnes comme interface.** Le front et la base se parlent sans traduction. C'est la décision qui a le plus réduit les frictions.
- **L'identité dérivée de la session, dès le mock.** Le mock est devenu un exemple correct plutôt qu'un raccourci à corriger plus tard.
- **Les lots verticaux.** Chaque parcours testé jusqu'à la ligne en base a révélé des incohérences invisibles à l'œil.
- **Les tags `[SIDATY]` / `[BDD]` / `[REGLE]`.** 158 marqueurs : la passation se fait par recherche, pas par relecture intégrale.

### Ce qui a coûté du temps

- **Le bug `close` du `<dialog>`.** Un comportement natif supposé garanti ne l'était pas. Sans vérification de l'effet en base, il serait passé inaperçu.
- **Les clean URLs de `serve`.** Un paramètre d'URL silencieusement perdu.
- **Le chargement différé d'Alpine.** Chaque test commence par une attente.
- **Les limites du pont d'aperçu.** Elles ont d'abord ressemblé à des bugs applicatifs.
- **L'absence de tests automatisés.** Chaque campagne est manuelle et non rejouable à l'identique.

### La leçon centrale

Sur un front mocké, **la preuve n'est pas l'écran, c'est la donnée écrite**. Un bouton qui semble marcher, un dialogue qui se ferme, un toast qui s'affiche : rien de tout ça ne prouve qu'une ligne correcte a été insérée avec la bonne clé étrangère et la bonne colonne calculée. Les trois bugs réels trouvés dans ce projet ont tous été trouvés en lisant `SM.db`, jamais en regardant la page.

---

## 11. Pour reprendre le projet

```bash
# servir le front
npx serve            # http://localhost:3000
# ou double-clic sur index.html

# comptes de démo (n'importe quel mot de passe)
aissatou.ndiaye@ucao.edu.sn   # étudiant, id 1
a.diene@ucao.edu.sn           # professeur, id 101
a.traore@sonatel.sn           # entreprise, id 201
admin@stagematch.sn           # admin, id 301
```

Points d'entrée pour la suite :

- `README_SIDATY.md` — passation complète, tableau écrans → endpoints → tables.
- `js/api.js` — `USE_MOCK`, `API_BASE`, `requete()`, `idSession()`.
- `js/ui.js` — `confirmer()` (correctif du dernier lot).
- Ce rapport — historique, décisions, limites, pistes.

**État Git :** aucun commit, aucun push. Le correctif `js/ui.js` et ce rapport sont non versionnés.
