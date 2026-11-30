/* =====================================================================
   Partial — sidebar étudiant (partials/sidebar-etudiant.js)
   [SIDATY] En Blade : partials/sidebar-etudiant.blade.php.
   Les href sont relatifs à /pages/etudiant/. Si tu passes aux routes
   Laravel, remplace-les par {{ route('etudiant.offres') }} etc.
   ===================================================================== */
window.SM = window.SM || {};
SM.PARTIALS = SM.PARTIALS || {};

SM.PARTIALS.sidebarEtudiant = `
<nav class="sidebar-inner" aria-label="Navigation de l’espace étudiant">
  <a class="brand" href="../etudiant/tableau-de-bord.html">
    <span class="brand-mark" aria-hidden="true" style="background:#fff;border:1px solid rgba(15,23,42,.08)"><img src="../../img/logo.png" alt="" width="28" height="28" draggable="false" style="width:28px;height:28px;object-fit:contain;display:block"></span>
    <span>
      <span class="brand-name">StageMatch</span>
      <span class="brand-tag">Espace étudiant</span>
    </span>
  </a>

  <div class="sidebar-section">Mon espace</div>

  <a class="nav-link" href="../etudiant/tableau-de-bord.html" data-page="tableau-de-bord">
    <i data-lucide="layout-dashboard" aria-hidden="true"></i><span>Tableau de bord</span>
  </a>
  <a class="nav-link" href="../etudiant/offres.html" data-page="offres">
    <i data-lucide="briefcase" aria-hidden="true"></i><span>Offres et matching</span>
  </a>
  <a class="nav-link" href="../etudiant/candidatures.html" data-page="candidatures">
    <i data-lucide="file-text" aria-hidden="true"></i><span>Mes candidatures</span>
  </a>
  <a class="nav-link" href="../etudiant/stage.html" data-page="stage">
    <i data-lucide="building-2" aria-hidden="true"></i><span>Mon stage</span>
  </a>
  <a class="nav-link" href="../etudiant/profil.html" data-page="profil">
    <i data-lucide="user-circle" aria-hidden="true"></i><span>Mon profil</span>
  </a>

  <div class="sidebar-foot">
    <div class="campagne-card">
      <strong>Campagne 2027</strong>
      Janvier – Juin 2027<br>
      Stages de 2 à 5 mois à Dakar
    </div>
    <div id="sidebar-user"></div>
  </div>
</nav>
`;
