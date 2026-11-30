/* =====================================================================
   Partial — sidebar administrateur (partials/sidebar-admin.js)
   [SIDATY] En Blade : partials/sidebar-admin.blade.php.
   ===================================================================== */
window.SM = window.SM || {};
SM.PARTIALS = SM.PARTIALS || {};

SM.PARTIALS.sidebarAdmin = `
<nav class="sidebar-inner" aria-label="Navigation de l’administration">
  <a class="brand" href="../admin/tableau-de-bord.html">
    <span class="brand-mark" aria-hidden="true" style="background:#fff;border:1px solid rgba(15,23,42,.08)"><img src="../../img/logo.png" alt="" width="28" height="28" draggable="false" style="width:28px;height:28px;object-fit:contain;display:block"></span>
    <span>
      <span class="brand-name">StageMatch</span>
      <span class="brand-tag">Administration</span>
    </span>
  </a>

  <div class="sidebar-section">Pilotage</div>

  <a class="nav-link" href="../admin/tableau-de-bord.html" data-page="tableau-de-bord">
    <i data-lucide="layout-dashboard" aria-hidden="true"></i><span>Vue d’ensemble</span>
  </a>
  <a class="nav-link" href="../admin/utilisateurs.html" data-page="utilisateurs">
    <i data-lucide="users" aria-hidden="true"></i><span>Utilisateurs et accès</span>
  </a>
  <a class="nav-link" href="../admin/referentiels.html" data-page="referentiels">
    <i data-lucide="library" aria-hidden="true"></i><span>Référentiels</span>
  </a>
  <a class="nav-link" href="../admin/stages.html" data-page="stages">
    <i data-lucide="file-check-2" aria-hidden="true"></i><span>Stages et conventions</span>
  </a>

  <div class="sidebar-foot">
    <div class="campagne-card">
      <strong>Campagne 2027</strong>
      5 universités · 3 entreprises<br>10 accords suivis
    </div>
    <div id="sidebar-user"></div>
  </div>
</nav>
`;
