/* =====================================================================
   StageMatch — coquille de l'application (js/layout.js)
   Yo Sidaty ! Ce fichier monte le header + la sidebar sur chaque page,
   gère le thème clair/sombre, les notifications et le sélecteur de rôle
   de la démo. Les partials sont dans /partials (header.js + sidebar-*.js).
   [SIDATY] Pour Blade : tu remplaces l'injection JS par @include('partials.header')
   et @include('partials.sidebar-'.$role) — le HTML est identique.
   ===================================================================== */

window.SM = window.SM || {};

/* ---------------------------------------------------------------------
   Session de démonstration (localStorage). Pas d'auth réelle : c'est un
   simple id_user. [SIDATY] tu remplaces tout ça par ta session Laravel.
   --------------------------------------------------------------------- */
SM.session = {
  CLE: 'stagematch_session',
  DEMO_PAR_ROLE: { etudiant: 1, professeur: 101, entreprise: 201, administrateur: 301 },

  lireId: function () {
    try {
      var brut = localStorage.getItem(this.CLE);
      if (!brut) return null;
      var s = JSON.parse(brut);
      return s && s.id_user ? Number(s.id_user) : null;
    } catch (e) { return null; }
  },

  definir: function (idUser) {
    try { localStorage.setItem(this.CLE, JSON.stringify({ id_user: Number(idUser) })); } catch (e) { /* ok */ }
  },

  /* Renvoie un id_user cohérent avec le rôle de la page. */
  idPourRole: function (role) {
    var id = this.lireId();
    var u = (SM.db.utilisateur || []).find(function (x) { return Number(x.id_user) === Number(id); });
    if (!u || u.role !== role) {
      id = this.DEMO_PAR_ROLE[role] || 1;
      this.definir(id);
    }
    return id;
  },

  utilisateur: function () {
    var id = this.lireId();
    var u = (SM.db.utilisateur || []).find(function (x) { return Number(x.id_user) === Number(id); });
    return u || (SM.db.utilisateur || [])[0] || null;
  },

  /* Attend le chargement des données (SM.pret) puis renvoie l'utilisateur
     de la session. Renvoie null si la session a expiré ou si l'amorçage a
     échoué : les pages s'arrêtent alors au lieu de planter sur un null. */
  attendreUtilisateur: function () {
    var pret = (window.SM && SM.pret) ? SM.pret : Promise.resolve();
    return pret.catch(function () { /* amorçage en échec : traité comme une session absente */ })
      .then(function () { return SM.session.utilisateur(); });
  },

  role: function () {
    var u = this.utilisateur();
    return u ? u.role : 'etudiant';
  },

  deconnecter: function () {
    try { localStorage.removeItem(this.CLE); } catch (e) { /* ok */ }
    window.location.href = '../acces/connexion.html';
  }
};

/* ---------------------------------------------------------------------
   Thème clair / sombre
   --------------------------------------------------------------------- */
SM.theme = {
  CLE: 'stagematch_theme',
  courant: function () {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  },
  appliquer: function (nom) {
    document.documentElement.setAttribute('data-theme', nom === 'dark' ? 'dark' : 'light');
    try { localStorage.setItem(this.CLE, nom); } catch (e) { /* ok */ }
  },
  basculer: function () {
    this.appliquer(this.courant() === 'dark' ? 'light' : 'dark');
    return this.courant();
  }
};

/* ---------------------------------------------------------------------
   Mise en page
   --------------------------------------------------------------------- */
SM.layout = {
  role: null,
  page: null,
  titrePage: '',
  sousTitrePage: '',

  /* Les pages sont dans /pages/<dossier>/<page>.html */
  lien: function (dossier, page) {
    var depuisRacine = window.location.pathname.indexOf('/pages/') === -1;
    return (depuisRacine ? 'pages/' : '../') + dossier + '/' + page + '.html';
  },

  monter: function (config) {
    var c = config || {};
    this.role = c.role || 'etudiant';
    this.page = c.page || '';
    this.titrePage = c.titre || '';
    this.sousTitrePage = c.sousTitre || '';

    /* Session cohérente avec le rôle de la page */
    SM.session.idPourRole(this.role);

    var header = document.getElementById('app-header');
    var sidebar = document.getElementById('app-sidebar');

    var nomsPartials = {
      etudiant: 'sidebarEtudiant',
      professeur: 'sidebarProfesseur',
      entreprise: 'sidebarEntreprise',
      administrateur: 'sidebarAdmin'
    };

    if (header && SM.PARTIALS && SM.PARTIALS.header) header.innerHTML = SM.PARTIALS.header;
    if (sidebar && SM.PARTIALS) {
      var cle = nomsPartials[this.role];
      if (SM.PARTIALS[cle]) sidebar.innerHTML = SM.PARTIALS[cle];
      sidebar.setAttribute('aria-label', 'Navigation principale — ' + SM.label('role', this.role));
    }

    /* Lien actif */
    if (sidebar) {
      var actif = sidebar.querySelector('[data-page="' + this.page + '"]');
      if (actif) actif.setAttribute('aria-current', 'page');
    }

    /* Bloc utilisateur en bas de la sidebar */
    var zoneUser = document.getElementById('sidebar-user');
    if (zoneUser) {
      var u = SM.session.utilisateur();
      if (u) {
        zoneUser.innerHTML = ''
          + '<div class="sidebar-user">'
          + '<span class="avatar" aria-hidden="true">' + SM.ui.initiales(u.prenom, u.nom) + '</span>'
          + '<div style="min-width:0;flex:1">'
          + '<div style="color:#fff;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + u.prenom + ' ' + u.nom + '</div>'
          + '<div class="tiny" style="color:#97a3c2">' + SM.label('role', u.role) + '</div>'
          + '</div>'
          + '<button type="button" class="icon-btn" style="color:#97a3c2" title="Se déconnecter" aria-label="Se déconnecter" onclick="SM.session.deconnecter()">'
          + '<i data-lucide="log-out" aria-hidden="true"></i></button>'
          + '</div>';
      }
    }

    /* Menu mobile */
    var scrim = document.createElement('div');
    scrim.className = 'sidebar-scrim';
    scrim.hidden = true;
    scrim.addEventListener('click', function () { SM.layout.fermerMenu(); });
    document.body.appendChild(scrim);

    this.monterDemo();
    if (window.lucide) lucide.createIcons();
  },

  basculerMenu: function () {
    var sidebar = document.getElementById('app-sidebar');
    var scrim = document.querySelector('.sidebar-scrim');
    if (!sidebar) return;
    var ouvert = sidebar.classList.toggle('ouvert');
    if (scrim) scrim.hidden = !ouvert;
  },

  fermerMenu: function () {
    var sidebar = document.getElementById('app-sidebar');
    var scrim = document.querySelector('.sidebar-scrim');
    if (sidebar) sidebar.classList.remove('ouvert');
    if (scrim) scrim.hidden = true;
  },

  /* =====================================================================
     [DEMO] Sélecteur de rôle flottant.
     SUPPRIME TOUT CE BLOC quand Sidaty a branché la vraie authentification :
     - la fonction monterDemo() ci-dessous
     - la fonction demoApp() en bas du fichier
     - le CSS .demo-fab / .demo-panel dans css/app.css
     Rien d'autre n'en dépend.
     ===================================================================== */
  monterDemo: function () {
    if (document.querySelector('.demo-fab')) return;

    var bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'demo-fab';
    bouton.setAttribute('aria-haspopup', 'true');
    bouton.setAttribute('aria-expanded', 'false');
    bouton.setAttribute('aria-controls', 'demo-panel');
    bouton.innerHTML = SM.ui.icone('flask-conical') + '<span>Mode démo</span>';
    bouton.addEventListener('click', function () {
      var panneau = document.getElementById('demo-panel');
      if (!panneau) return;
      var ouvert = panneau.hasAttribute('hidden');
      if (ouvert) { panneau.removeAttribute('hidden'); } else { panneau.setAttribute('hidden', ''); }
      bouton.setAttribute('aria-expanded', String(ouvert));
    });

    var panneau = document.createElement('div');
    panneau.className = 'demo-panel';
    panneau.id = 'demo-panel';
    panneau.setAttribute('hidden', '');
    panneau.setAttribute('role', 'group');
    panneau.setAttribute('aria-label', 'Changer de rôle (démonstration)');
    panneau.innerHTML = ''
      + '<h4>Changer de rôle</h4>'
      + ['etudiant', 'professeur', 'entreprise', 'administrateur'].map(function (role) {
        var idDemo = SM.session.DEMO_PAR_ROLE[role];
        var u = (SM.db.utilisateur || []).find(function (x) { return Number(x.id_user) === Number(idDemo); });
        var dossier = SM.DOSSIER_ROLE[role];
        var actif = SM.session.utilisateur() && SM.session.utilisateur().role === role;
        return '<button type="button" class="demo-role"'
          + (actif ? ' aria-current="true"' : '')
          + ' onclick="SM.layout.changerRole(\'' + role + '\', ' + idDemo + ', \'' + dossier + '\')">'
          + '<span class="avatar" aria-hidden="true">' + (u ? SM.ui.initiales(u.prenom, u.nom) : '?') + '</span>'
          + '<span><span style="display:block">' + SM.label('role', role) + '</span>'
          + '<span class="tiny text-muted">' + (u ? u.prenom + ' ' + u.nom : '') + '</span></span>'
          + '</button>';
      }).join('')
      + '<hr style="margin:8px 0">'
      + '<button type="button" class="demo-role" onclick="SM.layout.reinitialiserDemo()">'
      + SM.ui.icone('rotate-ccw') + '<span>Réinitialiser les données</span></button>'
      + '<p class="demo-note">Démo sans backend : aucun mot de passe, aucune donnée réelle. Ce bouton disparaît quand tu branches l’auth.</p>';

    document.body.appendChild(bouton);
    document.body.appendChild(panneau);
    if (window.lucide) lucide.createIcons();
  },

  changerRole: function (role, idUser, dossier) {
    SM.session.definir(idUser);
    window.location.href = this.lien(dossier, 'tableau-de-bord');
  },

  reinitialiserDemo: function () {
    SM.api.reinitialiserDemo();
    window.location.reload();
  }
};

/* ---------------------------------------------------------------------
   Composant Alpine du header (menus, thème, recherche, notifications)
   --------------------------------------------------------------------- */
function enteteApp() {
  return {
    q: '',
    notifsOuvert: false,
    profilOuvert: false,
    theme: 'light',

    init: function () {
      this.theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var self = this;
      this.$watch('notifsOuvert', function (v) { if (v) self.profilOuvert = false; });
      this.$watch('profilOuvert', function (v) { if (v) self.notifsOuvert = false; });
    },

    get utilisateur() { return SM.session.utilisateur() || { prenom: '', nom: '', email: '', role: 'etudiant' }; },
    get role() { return this.utilisateur.role; },
    get initiales() { return SM.ui.initiales(this.utilisateur.prenom, this.utilisateur.nom); },
    get roleLabel() { return SM.label('role', this.role); },
    get titre() { return SM.layout.titrePage; },
    get sousTitre() { return SM.layout.sousTitrePage; },

    get lienProfil() {
      var page = { etudiant: 'profil', professeur: 'etudiants', administrateur: 'utilisateurs', entreprise: 'tableau-de-bord' };
      return SM.layout.lien(SM.DOSSIER_ROLE[this.role], page[this.role] || 'tableau-de-bord');
    },

    notifications: function () {
      var id = this.utilisateur.id_user;
      return (SM.db.notification || [])
        .filter(function (n) { return Number(n.id_user) === Number(id); })
        .sort(function (a, b) { return new Date(b.date_creation) - new Date(a.date_creation); })
        .slice(0, 6);
    },

    get nonLues() {
      var id = this.utilisateur.id_user;
      return (SM.db.notification || []).filter(function (n) { return Number(n.id_user) === Number(id) && !n.lu; }).length;
    },

    depuis: function (v) { return SM.ui.depuis(v); },

    basculerNotifs: function () { this.notifsOuvert = !this.notifsOuvert; },
    basculerProfil: function () { this.profilOuvert = !this.profilOuvert; },
    fermer: function () { this.notifsOuvert = false; this.profilOuvert = false; },

    lire: function (n) {
      if (!n.lu) {
        n.lu = 1;
        SM.api.notification.modifier(n.id_notification, { lu: 1 });
      }
    },

    basculerTheme: function () {
      this.theme = SM.theme.basculer();
    },

    rechercher: function () {
      var q = String(this.q || '').trim();
      if (!q) return;
      var cibles = {
        etudiant: ['etudiant', 'offres'],
        professeur: ['professeur', 'etudiants'],
        entreprise: ['entreprise', 'candidatures'],
        administrateur: ['admin', 'utilisateurs']
      };
      var cible = cibles[this.role] || cibles.etudiant;
      window.location.href = SM.layout.lien(cible[0], cible[1]) + '?q=' + encodeURIComponent(q);
    },

    deconnexion: function () { SM.session.deconnecter(); }
  };
}

/* Petit bouton de thème réutilisable (pages d'accès notamment) */
function themeBouton() {
  return {
    theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    basculer: function () { this.theme = SM.theme.basculer(); }
  };
}

/* Icônes : on les redessine quand Alpine a fini de rendre le DOM. */
document.addEventListener('alpine:initialized', function () {
  if (window.lucide) lucide.createIcons();
});

(function surveillerIcones() {
  if (!window.MutationObserver) return;
  var timer = null;
  var observateur = new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (window.lucide && document.querySelector('i[data-lucide]')) lucide.createIcons();
    }, 60);
  });
  document.addEventListener('DOMContentLoaded', function () {
    observateur.observe(document.body, { childList: true, subtree: true });
  });
})();
