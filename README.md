# StageMatch

Front statique (HTML + Tailwind CDN + Alpine.js + JS vanilla) de la plateforme
**StageMatch** — gestion des stages étudiants (UCAO / Sidaty).  
Aucun build, aucun backend : les données viennent de `js/mock-data.js` et
les appels passent par `js/api.js` (`USE_MOCK = true`), prêt à être branché
sur Laravel/MySQL.

## Lancer

```bash
npx serve -l 4173 .
# puis ouvrir http://localhost:4173
```

Ou ouvrir `index.html` directement dans le navigateur.

## Comptes de démonstration

| Rôle | Identifiant (e-mail) |
|---|---|
| Étudiant | `aissatou.ndiaye@ucao.edu.sn` |
| Professeur | `a.diene@ucao.edu.sn` |
| Entreprise | `a.traore@sonatel.sn` |
| Admin | `admin@stagematch.sn` |

Le mot de passe n'est pas vérifié en démo (le mock ignore `mot_de_passe`) : 
n'importe quelle valeur fonctionne, pourvu que l'e-mail existe. Un sélecteur de 
rôle est aussi disponible sur la page de connexion. Les identifiants numériques 
internes sont `1`, `101`, `201`, `301` (`DEMO_PAR_ROLE` dans `js/layout.js`). 
Aucun `mot_de_passe` ne circule côté front.

## Documentation

- `README_SIDATY.md` — passation complète : écrans → endpoints → tables, conventions.
- `RAPPORT.md` — historique du projet, décisions, limites, tests des flux.

## Dépôt

https://github.com/adxmadlo/StageMatchFrontEnd — branche `master`.
