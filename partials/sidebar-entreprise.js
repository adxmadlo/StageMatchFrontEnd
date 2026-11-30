/* =====================================================================
   Partial — sidebar entreprise (partials/sidebar-entreprise.js)
   [SIDATY] En Blade : partials/sidebar-entreprise.blade.php.
   ===================================================================== */
window.SM = window.SM || {};
SM.PARTIALS = SM.PARTIALS || {};

SM.PARTIALS.sidebarEntreprise = `
<nav class="sidebar-inner" aria-label="Navigation de l’espace entreprise">
  <a class="brand" href="../entreprise/tableau-de-bord.html">
    <span class="brand-mark" aria-hidden="true" style="background:#fff;border:1px solid rgba(15,23,42,.08)"><img src="../../img/logo.png" alt="" width="28" height="28" draggable="false" style="width:28px;height:28px;object-fit:contain;display:block"></span>
    <span>
      <span class="brand-name">StageMatch</span>
      <span class="brand-tag">Espace entreprise</span>
    </span>
  </a>

  <div class="sidebar-section">Recrutement</div>

  <a class="nav-link" href="../entreprise/tableau-de-bord.html" data-page="tableau-de-bord">
    <i data-lucide="layout-dashboard" aria-hidden="true"></i><span>Tableau de bord</span>
  </a>
  <a class="nav-link" href="../entreprise/offres.html" data-page="offres">
    <i data-lucide="briefcase" aria-hidden="true"></i><span>Mes offres</span>
  </a>
  <a class="nav-link" href="../entreprise/offre-nouvelle.html" data-page="offre-nouvelle">
    <i data-lucide="plus-circle" aria-hidden="true"></i><span>Nouvelle offre</span>
  </a>
  <a class="nav-link" href="../entreprise/candidatures.html" data-page="candidatures">
    <i data-lucide="inbox" aria-hidden="true"></i><span>Candidatures</span>
  </a>

  <div class="sidebar-foot">
    <div class="campagne-card">
      <strong>Campagne 2027</strong>
      Publication et clôture jusqu’au 20 janvier 2027
    </div>
    <div id="sidebar-user"></div>
  </div>
</nav>
`;
