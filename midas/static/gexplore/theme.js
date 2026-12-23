/*
 * En-tête, pied de page et thème clair / sombre GExplore des data stories (comme gexplore.ch).
 * À charger dans <head> sans defer, pour appliquer le thème avant l'affichage :
 *   <script src="static/gexplore/theme.js" data-story="midas"></script>
 * data-story : midas | vidas | pollen (data story en cours, marquée dans le menu).
 * L'en-tête remplace l'élément .header de la page ; le pied de page est ajouté à la fin de <body>.
 * Le choix du thème est gardé dans un cookie de .gexplore.ch (partagé avec le tableau de bord et
 * les autres data stories) et dans localStorage ; sans choix, le thème suit celui du système.
 * Même fichier dans les trois data stories : le modifier dans les trois.
 */
(function () {
  'use strict';

  var SITE = 'https://gexplore.ch';
  var STORIES = [
    { id: 'midas', url: 'https://midas.gexplore.ch/', title: 'Marronnier de la Treille' },
    { id: 'vidas', url: 'https://vidas.gexplore.ch/', title: 'Effet du réchauffement climatique dans les eaux du Grand Genève' },
    { id: 'pollen', url: 'https://pollen.gexplore.ch/', title: 'Évolution des pollens à Genève' }
  ];
  var script = document.currentScript;
  var current = (script && script.getAttribute('data-story')) || '';
  var root = document.documentElement;
  var base = script ? script.src.replace(/theme\.js(\?.*)?$/, '') : '';

  // Icônes du site (celles du tableau de bord), si la page n'en déclare pas
  if (base && !document.querySelector('link[rel~="icon"]')) {
    var icons = [['icon', 'favicon-32x32.png', 'image/png', '32x32'], ['apple-touch-icon', 'apple-touch-icon.png', '', '180x180']];
    for (var n = 0; n < icons.length; n++) {
      var link = document.createElement('link');
      link.rel = icons[n][0];
      link.href = base + icons[n][1];
      if (icons[n][2]) link.type = icons[n][2];
      link.setAttribute('sizes', icons[n][3]);
      document.head.appendChild(link);
    }
  }

  // ---------- Thème ----------
  function savedTheme() {
    var match = document.cookie.match(/(?:^|;\s*)gx-theme=(clair|sombre)/);
    if (match) return match[1];
    try {
      var stored = localStorage.getItem('gx-theme');
      if (stored === 'clair' || stored === 'sombre') return stored;
    } catch (e) { /* stockage indisponible */ }
    return null;
  }
  function systemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair';
  }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var label = theme === 'sombre' ? 'Passer au thème clair' : 'Passer au thème sombre';
    var buttons = document.querySelectorAll('[data-gx-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-label', label);
      buttons[i].setAttribute('title', label);
    }
  }
  function saveTheme(theme) {
    try { localStorage.setItem('gx-theme', theme); } catch (e) { /* stockage indisponible */ }
    var domain = /(^|\.)gexplore\.ch$/.test(location.hostname) ? '; domain=.gexplore.ch' : '';
    document.cookie = 'gx-theme=' + theme + '; path=/; max-age=31536000; SameSite=Lax' + domain +
      (location.protocol === 'https:' ? '; Secure' : '');
  }
  applyTheme(savedTheme() || systemTheme());
  if (window.matchMedia) {
    var query = window.matchMedia('(prefers-color-scheme: dark)');
    var follow = function () { if (!savedTheme()) applyTheme(systemTheme()); };
    if (query.addEventListener) query.addEventListener('change', follow);
  }

  // ---------- En-tête et pied de page ----------
  function icon(paths, size) {
    return '<svg class="gx-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ' +
      'focusable="false">' + paths + '</svg>';
  }
  var ICON_DOWN = icon('<path d="m6 9 6 6 6-6"/>', 15);
  var ICON_MOON = icon('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>', 18);
  var ICON_SUN = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2' +
    'M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 18);
  var ICON_MENU = icon('<path d="M4 6h16M4 12h16M4 18h16"/>', 22);
  var LOGO = '<svg class="gx-icon" viewBox="0 0 512 512" aria-hidden="true" focusable="false">' +
    '<g transform="translate(0,512) scale(0.1,-0.1)"><path fill="#e8a23a" d="M2495 5101 c-22 -10 -47 -27 -56 -37 -9 -10 -117 -161 -239 -334 -123 -173 -226 -319 -231 -324 -4 -5 -177 48 -401 124 -431 145 -445 148 -512 97 -70 -54 -70 -53 -63 -514 4 -278 3 -414 -4 -418 -5 -4 -182 -60 -392 -126 -210 -65 -393 -127 -406 -137 -66 -49 -89 -136 -54 -202 10 -19 125 -178 256 -352 l236 -318 -236 -317 c-131 -175 -246 -334 -256 -353 -35 -66 -12 -153 54 -202 14 -10 196 -72 406 -137 210 -66 387 -122 392 -126 7 -4 8 -139 4 -418 -7 -461 -7 -460 63 -514 67 -51 81 -48 512 97 224 76 397 129 401 124 5 -5 108 -151 230 -324 123 -173 236 -327 251 -342 63 -59 156 -59 220 0 16 15 131 171 255 347 124 176 229 321 234 323 4 1 182 -57 397 -129 427 -144 441 -146 508 -96 70 54 70 53 63 514 -4 233 -3 414 2 418 5 3 181 59 392 124 210 66 394 128 408 138 66 50 89 137 54 203 -10 19 -123 175 -251 346 -128 172 -232 317 -232 324 0 7 104 152 232 324 128 171 241 327 251 346 35 66 12 153 -54 203 -14 10 -198 72 -408 138 -211 65 -387 121 -392 124 -5 4 -6 185 -2 418 7 461 7 460 -63 514 -67 50 -81 48 -512 -97 -222 -75 -397 -129 -401 -124 -5 5 -102 142 -216 304 -261 370 -261 369 -309 391 -52 23 -81 23 -131 0z m210 -911 c716 -68 1303 -587 1455 -1288 92 -426 5 -883 -239 -1247 -373 -559 -1052 -836 -1703 -695 -622 135 -1112 620 -1254 1240 -186 819 287 1653 1088 1914 224 73 427 97 653 76z"/>' +
    '<path style="fill: var(--gx-logo-dial)" d="M2455 3849 c-586 -45 -1067 -484 -1171 -1067 -20 -113 -20 -331 0 -444 96 -535 517 -958 1051 -1053 116 -21 333 -21 447 -1 582 104 1021 585 1067 1170 62 801 -593 1457 -1394 1395z m203 -393 c2 -121 -1 -161 -10 -168 -15 -9 -149 -11 -172 -2 -14 5 -16 29 -16 163 0 87 3 161 7 165 4 4 48 5 98 4 l90 -3 3 -159z m-711 -228 c57 -57 103 -109 103 -118 0 -16 -118 -140 -134 -140 -11 0 -204 189 -217 213 -8 14 2 30 52 82 34 36 69 65 78 65 9 0 62 -46 118 -102z m1422 38 c53 -53 61 -67 53 -82 -13 -24 -206 -214 -218 -214 -15 0 -134 124 -134 140 0 20 200 220 220 220 9 0 44 -29 79 -64z m-377 -373 c32 -32 58 -62 58 -68 0 -5 -66 -76 -146 -156 l-147 -147 -1 -61 c-3 -111 -83 -186 -198 -186 -46 0 -64 5 -100 30 -160 111 -83 354 112 355 45 0 47 1 190 145 80 80 151 145 160 145 8 0 40 -26 72 -57z m-1267 -428 l0 -100 -149 -3 c-101 -2 -153 1 -162 9 -18 15 -20 169 -2 187 9 9 54 12 163 10 l150 -3 0 -100z m1970 0 l0 -100 -149 -3 c-101 -2 -153 1 -162 9 -15 12 -21 179 -7 193 4 3 77 5 162 4 l156 -3 0 -100z"/></g></svg>';

  function storyItems() {
    var html = '';
    for (var i = 0; i < STORIES.length; i++) {
      var s = STORIES[i];
      html += '<li><a href="' + s.url + '"' + (s.id === current ? ' aria-current="page"' : '') + '>' + s.title + '</a></li>';
    }
    return html;
  }

  var HEADER =
    '<header class="gx-header">' +
      '<a href="' + SITE + '/" class="gx-brand" aria-label="GExplore, accueil">' + LOGO +
        '<span class="gx-brand-text"><span class="gx-brand-name">GExplore</span>' +
        '<span class="gx-brand-sub">Climat &amp; eau · Grand Genève</span></span></a>' +
      '<nav class="gx-nav" aria-label="Navigation principale">' +
        '<a href="' + SITE + '/" class="gx-nav-link">Accueil</a>' +
        '<a href="' + SITE + '/api/doc/" class="gx-nav-link">Documentation API</a>' +
        '<details class="gx-drop" data-gx-close-outside>' +
          '<summary class="gx-nav-link" aria-current="page">Data stories ' + ICON_DOWN + '</summary>' +
          '<div class="gx-drop-panel"><ul class="gx-menu">' + storyItems() + '</ul></div>' +
        '</details>' +
        '<a href="' + SITE + '/a-propos/" class="gx-nav-link">À propos</a>' +
      '</nav>' +
      '<div class="gx-spacer"></div>' +
      '<div class="gx-actions">' +
        '<button type="button" class="gx-icon-btn gx-theme-toggle" data-gx-theme-toggle>' +
          '<span class="gx-when-light">' + ICON_MOON + '</span><span class="gx-when-dark">' + ICON_SUN + '</span></button>' +
        '<a href="' + SITE + '/" class="gx-cta">Explorer les données</a>' +
        '<details class="gx-drop gx-drop-end gx-mobile" data-gx-close-outside>' +
          '<summary class="gx-icon-btn gx-menu-btn" aria-label="Ouvrir le menu">' + ICON_MENU + '</summary>' +
          '<div class="gx-drop-panel"><ul class="gx-menu">' +
            '<li><a href="' + SITE + '/">Accueil</a></li>' +
            '<li><a href="' + SITE + '/api/doc/">Documentation API</a></li>' +
            '<li><a href="' + SITE + '/a-propos/">À propos</a></li>' +
            '<li><a href="' + SITE + '/statut/">Statut des sources</a></li>' +
            '<li class="gx-menu-title">Data stories</li>' + storyItems() +
            '<li class="gx-menu-sep" role="separator"></li>' +
            '<li><a href="' + SITE + '/" class="gx-menu-cta">Explorer les données</a></li>' +
          '</ul></div>' +
        '</details>' +
      '</div>' +
    '</header>';

  var FOOTER =
    '<footer class="gx-footer"><div class="container gx-footer-inner">' +
      '<p>GExplore — projet MIDAS de la HEG et de l\'HEPIA Genève.</p>' +
      '<nav aria-label="Liens du pied de page">' +
        '<a href="' + SITE + '/a-propos/#credits">Crédits des données</a>' +
        '<a href="' + SITE + '/api/doc/">API</a>' +
        '<a href="' + SITE + '/statut/">Statut des sources</a>' +
      '</nav>' +
    '</div></footer>';

  function render() {
    var slot = document.querySelector('.header');
    if (slot) {
      slot.outerHTML = HEADER;
    } else {
      document.body.insertAdjacentHTML('afterbegin', HEADER);
    }
    if (!document.querySelector('.gx-footer')) document.body.insertAdjacentHTML('beforeend', FOOTER);
    applyTheme(root.getAttribute('data-theme') || 'clair');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

  // Bouton de thème ; menus fermés par un clic ailleurs ou Échap
  document.addEventListener('click', function (event) {
    var toggle = event.target.closest && event.target.closest('[data-gx-theme-toggle]');
    if (toggle) {
      var next = root.getAttribute('data-theme') === 'sombre' ? 'clair' : 'sombre';
      applyTheme(next);
      saveTheme(next);
      window.dispatchEvent(new CustomEvent('gx-theme', { detail: next }));
    }
    var open = document.querySelectorAll('details[data-gx-close-outside][open]');
    for (var i = 0; i < open.length; i++) {
      if (!open[i].contains(event.target)) open[i].removeAttribute('open');
    }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    var open = document.querySelectorAll('details[data-gx-close-outside][open]');
    for (var i = 0; i < open.length; i++) open[i].removeAttribute('open');
  });
})();
