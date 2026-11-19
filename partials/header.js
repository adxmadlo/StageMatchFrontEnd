/* =====================================================================
   Partial — en-tête (partials/header.js)
   Yo Sidaty ! Le HTML ci-dessous est du HTML normal, juste rangé dans un
   fichier .js pour que ça marche aussi en double-cliquant index.html
   (pas de fetch, donc pas de serveur obligatoire).
   Pour Blade : tu copies ce qui est entre les backticks dans
   resources/views/partials/header.blade.php, et tu remplaces les x-data
   par tes variables ($utilisateur, $nonLues...). Le CSS ne change pas.
   ===================================================================== */

window.SM = window.SM || {};
SM.PARTIALS = SM.PARTIALS || {};

SM.PARTIALS.header = `
<header class="header" x-data="enteteApp()" @keydown.escape="fermer()">
  <button class="icon-btn" type="button" onclick="SM.layout.basculerMenu()"
          aria-label="Ouvrir ou fermer la navigation" aria-controls="app-sidebar">
    <i data-lucide="menu" aria-hidden="true"></i>
  </button>

  <div class="hide-sm" style="min-width:0">
    <div class="strong" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis" x-text="titre"></div>
    <div class="tiny text-muted" x-text="sousTitre"></div>
  </div>

  <div class="spacer"></div>

  <form class="header-search" role="search" @submit.prevent="rechercher()">
    <i data-lucide="search" aria-hidden="true"></i>
    <label class="sr-only" for="recherche-globale">Recherche rapide</label>
    <input id="recherche-globale" type="search" x-model="q" autocomplete="off"
           placeholder="Recherche rapide…">
  </form>

  <button class="icon-btn" type="button" @click="basculerTheme()"
          :aria-label="theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'"
          :title="theme === 'dark' ? 'Thème clair' : 'Thème sombre'">
    <span x-show="theme === 'dark'"><i data-lucide="sun" aria-hidden="true"></i></span>
    <span x-show="theme !== 'dark'"><i data-lucide="moon" aria-hidden="true"></i></span>
  </button>

  <div class="header-menu">
    <button class="icon-btn" type="button" @click="basculerNotifs()"
            aria-haspopup="true" :aria-expanded="notifsOuvert"
            :aria-label="'Notifications : ' + nonLues + ' non lues'">
      <i data-lucide="bell" aria-hidden="true"></i>
      <span class="notif-count" x-show="nonLues > 0" x-text="nonLues" x-cloak></span>
    </button>

    <div class="header-popover" x-show="notifsOuvert" x-cloak @click.outside="notifsOuvert = false"
         role="dialog" aria-label="Notifications">
      <h4>Notifications</h4>
      <template x-if="notifications().length === 0">
        <p class="small text-muted" style="padding:6px 10px">Aucune notification pour le moment.</p>
      </template>
      <template x-for="n in notifications()" :key="n.id_notification">
        <button type="button" class="notif-item"
                style="width:100%;background:none;border:0;text-align:left;cursor:pointer;color:inherit;font:inherit"
                @click="lire(n)">
          <span class="dot" x-show="!n.lu" x-cloak></span>
          <span style="flex:1" :class="n.lu ? 'text-muted' : ''">
            <span style="display:block" x-text="n.evenement"></span>
            <span class="tiny text-muted" x-text="depuis(n.date_creation)"></span>
          </span>
        </button>
      </template>
    </div>
  </div>

  <div class="header-menu">
    <button type="button" class="btn btn-ghost" style="padding:0 6px;height:40px"
            @click="basculerProfil()" aria-haspopup="true" :aria-expanded="profilOuvert"
            :aria-label="'Mon compte — ' + utilisateur.prenom + ' ' + utilisateur.nom">
      <span class="avatar" aria-hidden="true" x-text="initiales"></span>
      <span class="header-user hide-sm">
        <span class="strong" x-text="utilisateur.prenom + ' ' + utilisateur.nom"></span>
        <span class="tiny text-muted" x-text="roleLabel"></span>
      </span>
      <i data-lucide="chevron-down" aria-hidden="true"></i>
    </button>

    <div class="header-popover" style="width:264px" x-show="profilOuvert" x-cloak
         @click.outside="profilOuvert = false">
      <div style="padding:10px">
        <div class="strong" x-text="utilisateur.prenom + ' ' + utilisateur.nom"></div>
        <div class="tiny text-muted" x-text="utilisateur.email"></div>
        <div style="margin-top:8px"><span class="role-pill" x-text="roleLabel"></span></div>
      </div>
      <hr style="margin:6px 0">
      <a class="notif-item" :href="lienProfil" x-show="role !== 'entreprise'" style="text-decoration:none;color:inherit">
        <i data-lucide="user-circle" aria-hidden="true"></i> Mon espace
      </a>
      <button type="button" class="notif-item"
              style="width:100%;background:none;border:0;text-align:left;cursor:pointer;color:inherit;font:inherit"
              @click="deconnexion()">
        <i data-lucide="log-out" aria-hidden="true"></i> Se déconnecter
      </button>
    </div>
  </div>
</header>
`;
