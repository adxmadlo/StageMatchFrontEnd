/* =====================================================================
   Partial — sidebar professeur (partials/sidebar-professeur.js)
   [SIDATY] En Blade : partials/sidebar-professeur.blade.php.
   ===================================================================== */
window.SM = window.SM || {};
SM.PARTIALS = SM.PARTIALS || {};

SM.PARTIALS.sidebarProfesseur = `
<nav class="sidebar-inner" aria-label="Navigation de l’espace professeur">
  <a class="brand" href="../professeur/tableau-de-bord.html">
    <span class="brand-mark" aria-hidden="true" style="background:#fff;border:1px solid rgba(15,23,42,.08)"><img src="../../img/logo.png" alt="" width="28" height="28" draggable="false" style="width:28px;height:28px;object-fit:contain;display:block"></span>
    <span>
      <span class="brand-name">StageMatch</span>
      <span class="brand-tag">Espace référent</span>
    </span>
  </a>

  <div class="sidebar-section">Suivi pédagogique</div>

  <a class="nav-link" href="../professeur/tableau-de-bord.html" data-page="tableau-de-bord">
    <i data-lucide="layout-dashboard" aria-hidden="true"></i><span>Tableau de bord</span>
  </a>
  <a class="nav-link" href="../professeur/etudiants.html" data-page="etudiants">
    <i data-lucide="users" aria-hidden="true"></i><span>Étudiants suivis</span>
  </a>
  <a class="nav-link" href="../professeur/recommander.html" data-page="recommander">
    <i data-lucide="star" aria-hidden="true"></i><span>Recommander</span>
  </a>

  <div class="sidebar-foot">
    <div class="campagne-card">
      <strong>Campagne 2027</strong>
      Dossiers à valider avant le 15 janvier 2027
    </div>
    <div id="sidebar-user"></div>
  </div>
</nav>
`;
