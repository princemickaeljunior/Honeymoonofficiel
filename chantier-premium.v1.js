/* ============================================================
   CHANTIER NON NUDE — HoneymoonCherry
   1. Partie par partie : on bloque le contenu payant et le nude
      une partie à la fois.
   2. Bloquer, pas supprimer : blocage temporaire, le temps de
      construire une bonne communauté.
   3. Débloquer plus tard : quand le site aura du trafic, on
      débloque. Code prévu pour se débloquer facilement.
   4. Ne rien casser : travail propre et professionnel.
   RÈGLE D'OR : changer uniquement ce qui est demandé, sans
   toucher à aucun autre élément.
   ============================================================

   chantier-premium.v1.js — 10/12/2026 (maquettes v4 validées)
   v2 — 10/12/2026 : profil (Tip Menu, Private show, Exclusive content),
   tokens avec casque, Collection, bouton « Model space », pastille de
   bienvenue (photo + « Join your space here »), rond « Add photo ».
   v3 — 10/12/2026 : menu créatrice — les fonctionnalités en préparation
   sont rangées dans un tiroir, numérotées sous leur catégorie d'origine ;
   bouton « Model space » retiré.
   v4 — 10/12/2026 : FAQ (2 questions payantes + bouton Close), Legal
   framework (06 et 07), bloc et menu « Universe » cachés.
   v5 — 10/12/2026 : titre Universe remis avec « One world, one HoneymoonCherry
   experience » (cartes toujours cachées) ; bouton Close de la fenêtre des
   textes légaux retiré.
   v6 — 10/12/2026 : CHAT (maquette v21 validée) — nouveau design (fond
   chaud, bulles verre rouge = modèle / bleu = client, boutons argent,
   sujets transparents couleurs chaudes) ; les boutons du haut passent
   dans un menu tiroir (bouton « Menu ») ; Tips & rules, Tip, Orders et
   Subscription rangés dans « Crafted for our first members » avec
   cadenas (cadenas-argent-rouge.png) ; Subscription offer → /premium.
   v9 — 10/12/2026 : Coach membre → seul le sujet « HoneymoonCherry &
   creators » est verrouillé (cadenas + « A new feature is on the way »),
   « Flirt, dating & relationship » reste ouvert ; Collection membre
   floutée + carte cadenas ; listes déroulantes de l'espace membre →
   fenêtre au style du site.
   v8 — 10/12/2026 : textes de loi en préparation (06 et 07) → casque de
   chantier + titre flouté ; espace membre : « A quick word on security »
   retiré, chiffres Following/Followers/UXD seulement sur Popularity ;
   Coach membre : page floutée + carte « A new feature is on the way »
   avec le cadenas argent et rouge.
   v7 — 10/12/2026 : pages du MEMBRE débloquées (Collection, Coach,
   Legal framework, historique des paiements + jetons). Côté créatrice,
   rien ne change. Pour rebloquer : remettre bloque: true.
   Chargé APRÈS app.v89.js (et les autres modules). Aucun code
   d'origine n'est modifié ni supprimé : ce fichier pose un bandeau
   « Crafted for our first members » (casque de chantier doré) sur
   les fonctionnalités en préparation, et empêche de les ouvrir.

   POUR DÉBLOQUER : passer le « bloque » de la partie à false
   ci-dessous, puis mettre ce fichier sur GitHub. C'est tout.
   PLUS TARD : le menu « Interrupteurs » du tableau de bord directeur
   écrira ces réglages dans Firestore (config/interrupteurs) ; ce
   fichier les lit déjà s'ils existent.
   ============================================================ */
(function () {
  'use strict';
  if (window.hmChantier) return;

  /* ---------- LES INTERRUPTEURS (true = bloqué, false = ouvert) ---------- */
  var SW = {
    live:          { bloque: true, nom: 'Live (Watch the live, Start my live)' },
    tips:          { bloque: true, nom: 'Tip history + montants (€, tokens, Segpay)' },
    tipMenu:       { bloque: true, nom: 'Tip Menu' },
    jeux:          { bloque: true, nom: 'Games' },
    showPrive:     { bloque: true, nom: 'Private show' },
    galeriePayante:{ bloque: true, nom: 'Paid gallery (Content)' },
    revenus:       { bloque: true, nom: 'Revenue & Sales' },
    coach:         { bloque: true, nom: 'Coach HoneymoonCherry (créatrice + membre)' },
    paiementsMembre:{ bloque: false, nom: 'Payment history + tokens du membre (casque dans la pastille)' },
    collection:    { bloque: false, nom: 'Collection (menu membre)' },
    coachMembre:   { bloque: false, nom: 'Coach HoneymoonCherry — menu MEMBRE (débloqué 10/12/2026)' },
    coachMembrePage:{ bloque: true, nom: 'Coach : sujet « HoneymoonCherry & creators » verrouillé (cadenas)' },
    collectionPage:{ bloque: true, nom: 'Collection membre : page floutée + « A new feature is on the way »' },
    espaceMembre:  { bloque: true, nom: 'Espace membre : sans message sécurité, chiffres seulement sur Popularity' },
    legalMembre:   { bloque: false, nom: 'Legal framework — menu MEMBRE (débloqué 10/12/2026)' },
    regles:        { bloque: true, nom: 'Rules + Legal framework (Legal update in progress)' },
    abonnement:    { bloque: true, nom: 'Subscription offer → honeymooncherry.com/premium' },
    ageInscription:{ bloque: true, nom: "Vérification d'âge à la création de compte (retirée)" },
    faq:           { bloque: true, nom: 'FAQ : questions sur le payant + bouton Close' },
    universe:      { bloque: true, nom: 'Cartes « Universe » de l\'accueil + menu Universe (titre : One world…)' },
    chatBoutons:   { bloque: true, nom: 'Chat : Tips & rules, Tip, Orders, Subscription (cadenas dans le menu)' }
  };
  function on(k) { return !!(SW[k] && SW[k].bloque === true); }

  var PREMIUM_URL = 'https://honeymooncherry.com/premium';
  var HELMET = 'casque-chantier-or.png?v=1';
  var LOCK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="11" width="15" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>';

  /* ---------- Quoi bloquer, et où ---------- */
  // Boutons/onglets : bandeau + clic bloqué. blur = titre flouté (vu par membres/visiteurs).
  var ITEMS = [
    { id: 'room-watch-live-btn',     k: 'live',      kind: 'btn',  blur: true },
    { id: 'my-start-live-btn',       k: 'live',      kind: 'btn' },
    { id: 'my-tip-history-btn',      k: 'tips',      kind: 'btn' },
    { id: 'my-tab-btn-tipmenu',      k: 'tipMenu',   kind: 'row' },
    { id: 'my-tab-btn-games',        k: 'jeux',      kind: 'row' },
    { id: 'my-tab-btn-privateshow',  k: 'showPrive', kind: 'row' },
    { id: 'my-tab-btn-ca',           k: 'revenus',   kind: 'row' },
    { id: 'my-tab-btn-coach',        k: 'coach',     kind: 'row' },
    { id: 'member-tab-tools',        k: 'coachMembre',     kind: 'row' },
    { id: 'my-tab-btn-rules',        k: 'regles',    kind: 'row', legal: true },
    { id: 'my-tab-btn-legal',        k: 'regles',    kind: 'row', legal: true },
    { id: 'member-tab-legal',        k: 'legalMembre',    kind: 'row', legal: true },
    { id: 'member-tab-purchases',    k: 'collection',kind: 'row' },
    // Profil de la créatrice vu par les membres / visiteurs : titre flouté + bandeau
    { id: 'room-tab-btn-tipmenu',    k: 'tipMenu',   kind: 'tab',  blur: true },
    { id: 'room-tab-btn-pvt',        k: 'showPrive', kind: 'tab',  blur: true },
    { id: 'tab-btn-privateshow',     k: 'showPrive', kind: 'tab',  blur: true }
  ];

  /* ---------- Styles ---------- */
  function css() {
    if (document.getElementById('hmcn-css')) return;
    var s = document.createElement('style');
    s.id = 'hmcn-css';
    s.textContent = [
      '.hmcn-badge{display:inline-flex !important;align-items:center;gap:8px;max-width:100%;box-sizing:border-box;padding:5px 12px 5px 8px;border-radius:14px;background:rgba(7,3,14,.82);border:1px solid rgba(214,169,78,.45);box-shadow:0 0 14px rgba(196,65,90,.2);text-align:left;line-height:1.2;pointer-events:none;flex-shrink:1;min-width:0}',
      '.hmcn-badge img{flex:0 0 auto;width:26px !important;height:auto !important;filter:drop-shadow(0 1px 3px rgba(0,0,0,.5)) !important;-webkit-filter:drop-shadow(0 1px 3px rgba(0,0,0,.5)) !important}',
      '.hmcn-badge .hmcn-tx{display:flex;flex-direction:column;min-width:0}',
      '.hmcn-badge b{font:600 11.5px/1.25 Inter,system-ui,sans-serif !important;letter-spacing:.02em;color:#ecd39a !important;white-space:normal;text-transform:none !important}',
      '.hmcn-badge i{font:italic 500 10px/1.2 Fraunces,Georgia,serif !important;color:#b9a27a !important}',
      '.hmcn-badge.hmcn-legal{gap:6px;padding:4px 11px;color:#e9e1d4 !important;border-color:rgba(233,225,212,.35)}',
      '.hmcn-badge.hmcn-legal b{font:600 10.5px/1.2 Inter,system-ui,sans-serif !important;letter-spacing:.06em;text-transform:uppercase !important;color:#e9e1d4 !important}',
      /* boutons (live, tip history) : texte au-dessus, bandeau dessous, dans le bouton */
      '.hmcn-btn{display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;gap:6px !important;height:auto !important;overflow:hidden}',
      '.btn-primary .hmcn-badge{background:rgba(26,18,8,.86)}',
      '.hmcn-blur{filter:blur(5px);-webkit-filter:blur(5px);opacity:.7;user-select:none}',
      /* lignes du menu : bandeau sous le titre, ligne légèrement grisée */
      'html body .hmcn-row, html body .hm-smenu .my-tab-btn.hmcn-row, html body .hm-smenu .member-tab.hmcn-row{flex-wrap:wrap !important;align-content:flex-start !important;row-gap:2px !important;padding-bottom:10px !important}',
      'html body .hmcn-row .hmcn-break{flex:0 0 100%;height:0;order:9}',
      'html body .hmcn-row > .hmcn-badge{order:10;margin-left:48px;max-width:calc(100% - 48px)}',
      'html body .hmcn-off, html body .hm-smenu .my-tab-btn.hmcn-off, html body .hm-smenu .member-tab.hmcn-off{color:#9a93a2 !important}',
      'html body .hmcn-off .my-tab-icon, html body .hmcn-off .hm-tab-ico{opacity:.45}',
      'html body .hmcn-off::after{opacity:.35 !important}',
      /* zones floutées (montants, galerie payante, historique des paiements) */
      '.hmcn-amount{filter:blur(6px);-webkit-filter:blur(6px);user-select:none;pointer-events:none}',
      '.hmcn-zone{position:relative}',
      '.hmcn-zone > :not(.hmcn-ov):not(h2){filter:blur(7px);-webkit-filter:blur(7px);opacity:.6;pointer-events:none;user-select:none}',
      '.hmcn-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:8px;z-index:2}',
      '.hmcn-center{display:flex;justify-content:center;margin:10px auto 0}',
      '.hmcn-hide{display:none !important}',
      /* tokens du membre : casque doré + nombre flouté (mobile : casque seul) */
      '#topbar-token-pill, .hm-mbar-tok{font-size:0 !important;gap:6px !important;align-items:center !important}',
      '#topbar-token-pill::before, .hm-mbar-tok::before{content:"";flex:0 0 auto;width:22px;height:16px;background:url(' + HELMET + ') center/contain no-repeat}',
      '#topbar-token-pill > span, .hm-mbar-tok > span{font-size:14px !important;filter:blur(4px);-webkit-filter:blur(4px);user-select:none}',
      '@media (max-width:600px){#topbar-token-pill > span, .hm-mbar-tok > span{display:none !important}}',
      /* onglets du profil (Tip Menu, Private show) : bandeau sous le titre, à gauche */
      '.hmcn-tab{align-items:flex-start !important}',
      /* FAQ et Legal framework */
      '#faq-modal .faq-item.hmcn-faq{cursor:default}',
      '#faq-modal .faq-item.hmcn-faq .faq-question{filter:blur(5px);-webkit-filter:blur(5px);user-select:none}',
      '#faq-modal .faq-item.hmcn-faq > .hmcn-badge{margin:0 20px 14px}',
      '#faq-modal .faq-item.hmcn-faq .faq-answer{display:none !important}',
      'details.hmcn-lock > summary{flex-wrap:wrap !important;row-gap:6px}',
      'details.hmcn-lock > summary > .hmcn-break{flex:0 0 100%;height:0;order:9}',
      'details.hmcn-lock > summary > .hmcn-badge{order:10}',
      /* tiroir « en préparation » du menu créatrice */
      '.hmcn-drawer{border:1px solid rgba(214,169,78,.4);border-radius:18px;background:rgba(7,3,14,.6);overflow:hidden;margin-top:6px}',
      '.hmcn-dh{display:flex;align-items:center;gap:12px;width:100%;padding:14px;background:none;border:0;cursor:pointer;text-align:left;color:inherit}',
      '.hmcn-dh img{flex:0 0 auto;width:26px;height:auto}',
      '.hmcn-dh .hmcn-dt{flex:1;min-width:0;display:flex;flex-direction:column}',
      '.hmcn-dh .hmcn-dt b{font:600 15px/1.25 Inter,system-ui,sans-serif;color:#ecd39a}',
      '.hmcn-dh .hmcn-dt i{font:italic 500 12px/1.2 Fraunces,Georgia,serif;color:#b9a27a}',
      '.hmcn-cnt{flex:0 0 auto;font:700 12px Inter,system-ui,sans-serif;color:#1a1208;background:#D6A94E;border-radius:999px;padding:3px 9px}',
      '.hmcn-chev{flex:0 0 auto;width:9px;height:9px;border-right:1.6px solid #b9a27a;border-bottom:1.6px solid #b9a27a;transform:rotate(45deg);margin:0 6px 4px 2px;transition:transform .2s}',
      '.hmcn-drawer.open .hmcn-chev{transform:rotate(-135deg);margin-bottom:-4px}',
      '.hmcn-db{display:none;border-top:1px solid rgba(214,169,78,.2);padding:4px 6px 10px}',
      '.hmcn-drawer.open .hmcn-db{display:block}',
      '.hmcn-sub{font:600 10.5px/1.2 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.14em;color:#8c8494;margin:12px 8px 4px;text-transform:uppercase}',
      'html body .hmcn-drawer .my-tab-btn .my-tab-icon, html body .hmcn-drawer .hmcn-break, html body .hmcn-drawer .my-tab-btn > .hmcn-badge:not(.hmcn-legal){display:none !important}',
      'html body .hm-smenu .hmcn-drawer .my-tab-btn.hmcn-row > .hmcn-badge.hmcn-legal{margin-left:38px;max-width:calc(100% - 38px)}',
      '.hmcn-num{flex:0 0 24px;height:24px;border-radius:50%;border:1px solid rgba(214,169,78,.5);color:#D6A94E;font:700 11.5px Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center}',
      '.hmcn-cat-empty{display:none !important}',
      /* pastille de bienvenue : photo + 2e ligne */
      '#hm-welcome-pill .hmcn-join{display:block;font-size:.82em;font-weight:500;color:#D6A94E;margin-top:2px}',
      '#hm-welcome-pill .hmcn-av{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}',
      '#hm-welcome-pill .hm-welcome-ico.hmcn-has{padding:0 !important;overflow:hidden;box-shadow:0 0 0 2px #D6A94E}',
      /* profil du membre : rond « Add photo » en pointillés */
      '#member-avatar-preview.hmcn-addph{width:104px !important;height:104px !important;min-width:104px;border-radius:50% !important;border:2px dashed #D6A94E !important;background:rgba(214,169,78,.06) !important;display:flex !important;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;font-size:0}',
      '#member-avatar-preview.hmcn-addph b{font:600 12px Inter,system-ui,sans-serif;color:#ecd39a}',
      /* fenêtre au clic */
      '#hmcn-pop{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(7,3,14,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .25s ease}',
      '#hmcn-pop.on{opacity:1}',
      '#hmcn-pop .hmcn-card{position:relative;max-width:340px;width:100%;text-align:center;padding:30px 24px 26px;border-radius:22px;background:linear-gradient(160deg,#140a1c,#07030e);border:1px solid rgba(214,169,78,.35);box-shadow:0 18px 60px rgba(139,26,47,.35);transform:translateY(8px);transition:transform .25s ease}',
      '#hmcn-pop.on .hmcn-card{transform:none}',
      '#hmcn-pop .hmcn-card img{width:74px;height:auto;margin:0 auto 14px;display:block}',
      '#hmcn-pop .hmcn-card .hmcn-lk{width:48px;height:48px;margin:0 auto 14px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid rgba(233,225,212,.35);color:#e9e1d4}',
      '#hmcn-pop .hmcn-t{font:600 21px/1.25 Fraunces,Georgia,serif;color:#D6A94E;margin:0}',
      '#hmcn-pop .hmcn-s{font:italic 500 13px/1.3 Fraunces,Georgia,serif;color:#b9a27a;margin-top:6px}',
      "/* ===== v6 : CHAT — design (maquette v21) ===== */",
      "html body #chat-modal.hmcn-chat{background:radial-gradient(120% 60% at 85% 0%,rgba(190,30,45,.35),transparent 60%),radial-gradient(90% 60% at 0% 100%,rgba(230,120,60,.18),transparent 60%),linear-gradient(180deg,#24070d 0%,#14040a 55%,#0b0306 100%) !important;color:#f5e9e4 !important}",
      "html body #chat-modal.hmcn-chat .chat-header{background:transparent !important;border-bottom:1px solid rgba(232,190,150,.15) !important}",
      "html body #chat-modal.hmcn-chat .chat-header-avatar{border:2px solid #e8c9a0 !important;box-shadow:0 0 12px rgba(220,60,60,.5)}",
      "html body #chat-modal.hmcn-chat .chat-header-name{color:#fff !important}",
      "html body #chat-modal.hmcn-chat .chat-back-btn,html body #chat-modal.hmcn-chat .chat-cart-help-btn,html body #chat-modal.hmcn-chat .chat-cart-btn,html body #chat-modal.hmcn-chat .chat-emoji-btn,html body #chat-modal.hmcn-chat .chat-reaction-btn,html body #hmcn-cm-btn,html body #hmcn-cm .hmcn-cm-x{background:linear-gradient(180deg,#fbfbfd 0%,#e4e6ea 48%,#cdd0d6 52%,#eef0f3 100%) !important;border:1px solid rgba(255,255,255,.9) !important;box-shadow:0 0 0 1px rgba(196,20,32,.55),0 3px 10px rgba(0,0,0,.45),inset 0 1px 0 #fff,inset 0 -2px 4px rgba(0,0,0,.12) !important;color:#b3121f !important;backdrop-filter:none !important}",
      "html body #chat-modal.hmcn-chat .chat-back-btn svg,html body #chat-modal.hmcn-chat .chat-cart-btn svg,html body #chat-modal.hmcn-chat .chat-cart-help-btn svg{color:#1d1d1f;stroke:currentColor}",
      "html body #chat-modal.hmcn-chat .chat-reaction-btn[style*=\"width:auto\"]{border-radius:16px !important}",
      "html body #chat-modal.hmcn-chat .chat-reaction-btn span{color:#7a0d18 !important}",
      "#hmcn-cm-btn{flex-shrink:0;height:34px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;padding:0 14px 0 11px;font:700 12px Inter,system-ui,sans-serif;color:#1d1d1f !important;position:relative;cursor:pointer;margin-left:4px}",
      "#hmcn-cm-btn svg{width:17px;height:17px;stroke:#b3121f;fill:none;stroke-width:2.2;stroke-linecap:round}",
      "#hmcn-cm-btn b{font-weight:700;color:#1d1d1f}",
      "#hmcn-cm-btn .hmcn-cm-dot{position:absolute;top:-2px;right:-2px;width:10px;height:10px;border-radius:50%;background:#e2384a;box-shadow:0 0 8px #e2384a;border:2px solid #24070d}",
      "#hmcn-cm-free{text-align:center;padding:8px 0 0;font:600 11px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#e8c9a0;flex-shrink:0}",
      "html body #chat-modal.hmcn-chat:not(.hmcn-chat-lock) #hmcn-cm-free{display:none}",
      "html body #chat-modal.hmcn-chat.hmcn-chat-lock .chat-tabs-row{display:none !important}",
      "html body #chat-modal.hmcn-chat .chat-messages{max-height:none !important;flex:1 1 auto !important;background:transparent !important}",
      "html body #chat-modal.hmcn-chat .dm-bubble-row{max-width:80% !important}",
      "html body #chat-modal.hmcn-chat .dm-sender-name{color:#e8c9a0 !important}",
      "html body #chat-modal.hmcn-chat .dm-bubble{position:relative;overflow:hidden;color:#fff !important;font-size:15px !important;font-weight:500;line-height:1.4 !important;padding:12px 18px !important;border-radius:22px !important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}",
      "html body #chat-modal.hmcn-chat .dm-bubble:before{content:\"\";position:absolute;left:10%;right:10%;top:0;height:45%;border-radius:0 0 50% 50%/0 0 100% 100%;background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0));pointer-events:none}",
      "html body #chat-modal.hmcn-chat .dm-bubble-row.theirs .dm-bubble,html body #chat-modal.hmcn-chat.hmcn-v-creator .dm-bubble-row.mine .dm-bubble{background:linear-gradient(160deg,rgba(226,56,74,.55),rgba(150,14,32,.45)) !important;border:1px solid rgba(255,150,160,.35) !important;box-shadow:0 8px 26px rgba(200,30,50,.35),inset 0 1px 0 rgba(255,255,255,.3) !important}",
      "html body #chat-modal.hmcn-chat .dm-bubble-row.mine .dm-bubble,html body #chat-modal.hmcn-chat.hmcn-v-creator .dm-bubble-row.theirs .dm-bubble{background:linear-gradient(160deg,rgba(70,130,255,.5),rgba(30,70,200,.42)) !important;border:1px solid rgba(150,190,255,.4) !important;box-shadow:0 8px 26px rgba(40,90,255,.35),inset 0 1px 0 rgba(255,255,255,.3) !important}",
      "html body #chat-modal.hmcn-chat .dm-bubble-row.theirs .dm-bubble{border-bottom-left-radius:6px !important}",
      "html body #chat-modal.hmcn-chat .dm-bubble-row.mine .dm-bubble{border-bottom-right-radius:6px !important}",
      "html body #chat-modal.hmcn-chat .dm-bubble-time{color:#d9a8a0 !important}",
      "html body #chat-modal.hmcn-chat .dm-like-btn{color:#d9a8a0}",
      "html body #chat-modal.hmcn-chat .dm-like-btn.liked{color:#ff5a7a}",
      "html body #chat-modal.hmcn-chat .chat-topics-row{border-top:1px solid rgba(232,190,150,.15) !important}",
      "html body #chat-modal.hmcn-chat .chat-topic-chip{--hw:30,95%;background:hsla(var(--hw),55%,.16) !important;border:1px solid hsla(var(--hw),70%,.45) !important;color:#ffe9e0 !important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12) !important;backdrop-filter:blur(8px)}",
      "html body #chat-modal.hmcn-chat .chat-topic-chip:nth-child(6n+2){--hw:18,90%}",
      "html body #chat-modal.hmcn-chat .chat-topic-chip:nth-child(6n+3){--hw:350,80%}",
      "html body #chat-modal.hmcn-chat .chat-topic-chip:nth-child(6n+4){--hw:8,85%}",
      "html body #chat-modal.hmcn-chat .chat-topic-chip:nth-child(6n+5){--hw:340,80%}",
      "html body #chat-modal.hmcn-chat .chat-topic-chip:nth-child(6n){--hw:38,90%}",
      "html body #chat-modal.hmcn-chat .chat-input-row{border-top:0 !important}",
      "html body #chat-modal.hmcn-chat .chat-input-row textarea{background:rgba(255,240,235,.06) !important;border:1px solid rgba(232,190,150,.35) !important;box-shadow:inset 0 2px 8px rgba(0,0,0,.4);border-radius:22px !important;color:#fff !important}",
      "html body #chat-modal.hmcn-chat .chat-send-btn{background:linear-gradient(180deg,#e2384a,#a80f1e) !important;color:#fff !important;box-shadow:0 0 14px rgba(226,56,74,.6),inset 0 1px 0 rgba(255,255,255,.4) !important}",
      "@media(min-width:900px){",
      "html body #chat-modal.hmcn-chat .chat-body-wrap{width:100%;max-width:1000px;margin:0 auto}",
      "html body #chat-modal.hmcn-chat .dm-bubble-row{max-width:68% !important}",
      "html body #chat-modal.hmcn-chat .dm-bubble{font-size:18px !important;padding:15px 22px !important;border-radius:26px !important}",
      "html body #chat-modal.hmcn-chat .chat-reaction-btn:not([style*=\"width:auto\"]){width:44px !important;height:44px !important}",
      "}",
      "/* menu tiroir */",
      "#hmcn-cm{display:none}",
      "html body #chat-modal.hmcn-menu-on #hmcn-cm{display:block}",
      "#hmcn-cm .hmcn-cm-ov{position:absolute;inset:0;z-index:60;background:rgba(8,2,4,.55);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}",
      "#hmcn-cm .hmcn-cm-panel{position:absolute;top:0;right:0;bottom:0;z-index:61;width:34vw;min-width:420px;max-width:100%;box-sizing:border-box;overflow-y:auto;padding:22px 20px;color:#f5e9e4;background:radial-gradient(120% 50% at 100% 0%,rgba(190,30,45,.4),transparent 60%),linear-gradient(180deg,#2a0810,#12040a);border-left:1px solid rgba(232,190,150,.25);box-shadow:-20px 0 50px rgba(0,0,0,.6);animation:hmcnCmIn .25s ease-out}",
      "@keyframes hmcnCmIn{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}",
      "#hmcn-cm h3{margin:0 0 4px;font:600 22px Fraunces,Georgia,serif;color:#f1d48c}",
      "#hmcn-cm .hmcn-cm-sub{margin:0 0 6px;font-size:12px;color:#d9a8a0}",
      "#hmcn-cm .hmcn-cm-x{position:absolute;top:18px;right:18px;width:34px;height:34px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer;color:#1d1d1f !important}",
      "#hmcn-cm .hmcn-cm-grp{font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#e8c9a0;margin:16px 2px 8px}",
      "html body #hmcn-cm .chat-quick-actions-row{display:flex !important;flex-direction:column !important;gap:9px !important;margin:0 !important;padding:0 !important}",
      "html body #hmcn-cm .chat-quick-actions-row > button,html body #hmcn-cm .hmcn-cm-it{position:relative;overflow:hidden;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;margin:0 !important;height:54px;padding:0 18px !important;border-radius:26px !important;font:600 15.5px Inter,system-ui,sans-serif !important;color:#1d1d1f !important;text-align:left;cursor:pointer;background:linear-gradient(180deg,#ffffff 0%,#f4f4f7 50%,#e4e5ea 100%) !important;border:1px solid #fff !important;box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 -3px 6px rgba(0,0,0,.08) !important}",
      "html body #hmcn-cm .chat-quick-actions-row > button:before,html body #hmcn-cm .hmcn-cm-it:before{content:\"\";position:absolute;left:10%;right:10%;top:0;height:48%;border-radius:0 0 50% 50%/0 0 100% 100%;background:linear-gradient(180deg,#fff,rgba(255,255,255,0));pointer-events:none}",
      "html body #hmcn-cm .chat-quick-actions-row > button > *,html body #hmcn-cm .hmcn-cm-it > *{position:relative}",
      "html body #hmcn-cm .chat-quick-actions-row > button svg{width:17px !important;height:17px !important;color:#b3121f}",
      "html body #chat-modal.hmcn-chat-lock #hmcn-cm #chat-mod-btn,html body #chat-modal.hmcn-chat-lock #hmcn-cm #chat-tip-btn{display:none !important}",
      "html body #hmcn-cm #chat-subscribe-member-btn:after{content:\"↗\";margin-left:auto;font-weight:800;color:#b3121f;position:relative}",
      "#hmcn-cm .hmcn-cm-tw{margin-top:16px;border-radius:20px;padding:6px 10px 12px;background:rgba(255,235,225,.05);border:1px solid rgba(232,190,150,.3)}",
      "#hmcn-cm .hmcn-cm-twh{display:flex;align-items:center;gap:10px;width:100%;padding:6px 4px 8px;background:none;border:0;border-bottom:1px solid rgba(232,190,150,.2);cursor:pointer;text-align:left;color:inherit}",
      "#hmcn-cm .hmcn-cm-tw:not(.open) .hmcn-cm-twh{border-bottom:0}",
      "#hmcn-cm .hmcn-cm-twh img{height:36px;width:auto}",
      "#hmcn-cm .hmcn-cm-tt{flex:1;display:flex;flex-direction:column}",
      "#hmcn-cm .hmcn-cm-tt b{font:600 14px Fraunces,Georgia,serif;color:#f1d48c}",
      "#hmcn-cm .hmcn-cm-tt i{font:400 11px Inter,system-ui,sans-serif;font-style:normal;color:#d9a8a0}",
      "#hmcn-cm .hmcn-cm-ch{color:#e8c9a0;font-weight:700;transition:transform .2s}",
      "#hmcn-cm .hmcn-cm-tw:not(.open) .hmcn-cm-ch{transform:rotate(180deg)}",
      "#hmcn-cm .hmcn-cm-tw:not(.open) #hmcn-cm-soon{display:none}",
      "#hmcn-cm .hmcn-cm-cat{font:700 10px Inter,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#e8c9a0;margin:12px 4px 6px}",
      "html body #hmcn-cm .hmcn-cm-it{height:50px;font-size:15px !important;margin-bottom:6px !important}",
      "#hmcn-cm .hmcn-cm-l{flex:1}",
      "#hmcn-cm .hmcn-cm-it img{height:32px;width:auto;margin:-4px 0}",
      "#hmcn-cm .hmcn-cm-num{width:20px;height:20px;border-radius:50%;background:linear-gradient(180deg,#e2384a,#a80f1e);color:#fff;font:800 11px Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;flex:0 0 auto}",
      "@media(max-width:600px){",
      "#hmcn-cm-btn b{display:none}",
      "#hmcn-cm-btn{padding:0 9px}",
      "#hmcn-cm .hmcn-cm-panel{left:0;width:auto;min-width:0;border-left:0;padding:22px 18px;animation-name:hmcnCmUp}",
      "@keyframes hmcnCmUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}",
      "}",
      "/* notification cadenas */",
      "#hmcn-pop.hmcn-pop-lock .hmcn-card{max-width:360px;padding:26px 24px 24px;border-radius:24px;background:radial-gradient(120% 70% at 50% 0%,rgba(190,30,45,.4),transparent 60%),linear-gradient(160deg,#2a0810,#0b0306);border:1px solid rgba(232,190,150,.35);box-shadow:0 0 40px rgba(200,30,50,.4);color:#f5e9e4}",
      "#hmcn-pop.hmcn-pop-lock .hmcn-card img{width:150px;margin:0 auto 10px}",
      "#hmcn-pop.hmcn-pop-lock .hmcn-t{font:600 22px/1.25 Fraunces,Georgia,serif;color:#f1d48c;margin:4px 0 8px}",
      "#hmcn-pop.hmcn-pop-lock .hmcn-en{font:500 14.5px/1.5 Inter,system-ui,sans-serif;color:#f5e9e4;margin:0}",
      "#hmcn-pop.hmcn-pop-lock .hmcn-fr{font:italic 500 13px/1.5 Inter,system-ui,sans-serif;color:#d9a8a0;margin:8px 0 0}",
      "#hmcn-pop.hmcn-pop-lock .hmcn-ok{display:block;width:100%;margin-top:18px;height:46px;border:0;border-radius:999px;background:linear-gradient(180deg,#ffffff,#e4e5ea);color:#1d1d1f;font:700 15px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35)}",
      '/* v8 : lois → casque, titre flouté */',
      'details.hmcn-lock > summary > span:not(.lg-num):not(.lg-zero):not(.hmcn-badge):not(.hmcn-break){filter:blur(4px);opacity:.75}',
      '.hmcn-badge.hmcn-legal img{width:26px;height:auto}',
      '/* v8 : espace membre */',
      '#member-modal-body.hmcn-ms .security-reminder-note{display:none !important}',
      '#member-modal-body.hmcn-ms:not(.hmcn-ms-pop) .popularity-hero{display:none !important}',
      '#member-tab-body.hmcn-coach-lock{position:relative;min-height:520px}',
      '#member-tab-body.hmcn-coach-lock > :not(.hmcn-coach-card){filter:blur(7px);opacity:.55;pointer-events:none;user-select:none}',
      '.hmcn-coach-card{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:20px}',
      '.hmcn-coach-card .hmcn-cc{max-width:360px;text-align:center;padding:24px 22px;border-radius:20px;background:linear-gradient(160deg,rgba(42,8,16,.94),rgba(18,6,20,.94));border:1px solid rgba(232,190,150,.35);box-shadow:0 20px 60px rgba(0,0,0,.5),0 0 40px rgba(214,40,60,.25)}',
      '.hmcn-coach-card img{width:130px;height:auto;margin:0 auto 8px;display:block;filter:drop-shadow(0 10px 20px rgba(0,0,0,.5))}',
      '.hmcn-coach-card .hmcn-cc-t{margin:4px 0 8px;font:600 22px/1.25 Fraunces,Georgia,serif;color:#f1d48c}',
      '.hmcn-coach-card .hmcn-cc-en{margin:0;font:500 14px/1.5 Inter,system-ui,sans-serif;color:#f3ecf5}',
      '.hmcn-coach-card .hmcn-cc-fr{margin:8px 0 0;font:italic 500 13px/1.5 Inter,system-ui,sans-serif;color:#d9b8c8}',
      '/* v9 : Coach — sujet verrouillé (même taille que l autre) */',
      '.coach-theme-btn.hmcn-theme-lock{position:relative;overflow:hidden}',
      '.coach-theme-btn.hmcn-theme-lock > :not(.hmcn-theme-over){filter:blur(4px);opacity:.35}',
      '.hmcn-theme-over{position:absolute;inset:0;display:flex;align-items:center;gap:14px;padding:0 16px;text-align:left;background:linear-gradient(160deg,rgba(42,8,16,.9),rgba(28,10,26,.9));border:1px solid rgba(232,190,150,.35);border-radius:inherit}',
      '.hmcn-theme-over img{width:46px;height:46px;object-fit:contain;flex:0 0 46px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}',
      '.hmcn-theme-over b{display:block;font:600 16px/1.25 Fraunces,Georgia,serif;color:#f1d48c}',
      '.hmcn-theme-over i{display:block;font:400 13px Inter,system-ui,sans-serif;font-style:normal;color:#c9bccf;margin-top:2px}',
      '/* v9 : listes déroulantes → fenêtre du site */',
      'select.hmcn-sel{display:none !important}',
      '.hmcn-sel-btn{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:50px;padding:0 16px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1);color:#fff;font:500 15.5px Inter,system-ui,sans-serif;text-align:left;cursor:pointer;margin:6px 0}',
      '.hmcn-sel-btn i{font-style:normal;color:rgba(233,200,138,.8);font-size:18px}',
      '#hmcn-sheet{position:fixed;inset:0;z-index:2147483001;background:rgba(10,6,14,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s}',
      '#hmcn-sheet.on{opacity:1}',
      '#hmcn-sheet .hmcn-sh-in{width:100%;max-width:480px;padding:10px 12px 18px;transform:translateY(20px);transition:transform .22s}',
      '#hmcn-sheet.on .hmcn-sh-in{transform:none}',
      '#hmcn-sheet .hmcn-sh-list,#hmcn-sheet .hmcn-sh-x{border-radius:16px;background:rgba(42,30,52,.97);border:1px solid rgba(233,200,138,.25);overflow:hidden}',
      '#hmcn-sheet .hmcn-sh-t{text-align:center;padding:12px;font:400 13px Inter,system-ui,sans-serif;color:#c9bccf;border-bottom:1px solid rgba(255,255,255,.08)}',
      '#hmcn-sheet .hmcn-sh-list button{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:56px;padding:0 18px;background:none;border:0;border-top:1px solid rgba(255,255,255,.08);color:#f5eef7;font:500 16px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}',
      '#hmcn-sheet .hmcn-sh-list button:first-of-type{border-top:0}',
      '#hmcn-sheet .hmcn-sh-list b{color:#f0d59c}',
      '#hmcn-sheet .hmcn-sh-x{display:block;width:100%;margin-top:8px;height:56px;color:#f0d59c;font:700 17px Inter,system-ui,sans-serif;cursor:pointer}',
      '#hmcn-pop .hmcn-x{position:absolute;top:10px;right:12px;width:32px;height:32px;border:0;background:none;color:rgba(255,255,255,.55);font-size:22px;line-height:1;cursor:pointer}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function badge(legal) {
    var b = document.createElement('span');
    b.className = 'hmcn-badge' + (legal ? ' hmcn-legal' : '');
    b.setAttribute('data-hm-noblur', '');
    b.innerHTML = legal
      ? '<img src="' + HELMET + '" alt=""><span class="hmcn-tx"><b>Legal update in progress</b></span>'
      : '<img src="' + HELMET + '" alt=""><span class="hmcn-tx"><b>Crafted for our first members</b><i>HoneymoonCherry team</i></span>';
    return b;
  }

  function pop(legal) {
    css();
    var old = document.getElementById('hmcn-pop'); if (old) old.remove();
    var w = document.createElement('div');
    w.id = 'hmcn-pop'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('data-hm-noblur', '');
    w.innerHTML = '<div class="hmcn-card"><button type="button" class="hmcn-x" aria-label="Close">&times;</button>' +
      (legal ? '<img src="' + HELMET + '" alt=""><p class="hmcn-t">Legal update in progress</p>'
             : '<img src="' + HELMET + '" alt=""><p class="hmcn-t">Crafted for our first members</p><p class="hmcn-s">HoneymoonCherry team</p>') + '</div>';
    function close() { w.classList.remove('on'); setTimeout(function () { w.remove(); }, 250); document.removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') close(); }
    w.addEventListener('click', function (e) { if (e.target === w || e.target.classList.contains('hmcn-x')) close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(w);
    requestAnimationFrame(function () { w.classList.add('on'); });
  }

  /* ==========================================================
     v6 — CHAT : nouveau design + menu tiroir (maquette v21 validée)
     Rien n'est supprimé : la rangée de boutons d'origine
     (.chat-quick-actions-row) est simplement DÉPLACÉE dans le menu,
     avec ses propres fonctions. Les boutons en préparation
     (Tips & rules, Tip, Orders, Subscription) sont cachés et
     remplacés dans le menu par une liste « Crafted for our first
     members » avec cadenas ; au clic → notification.
     POUR DÉBLOQUER : passer chatBoutons à false (les boutons
     reviennent dans le menu, les onglets reviennent dans le chat).
     ========================================================== */
  var PADLOCK_IMG = 'cadenas-argent-rouge.png';
  var CHAT_SOON = [
    { cat: 'Chat',       id: 'chat-mod-btn',  fb: 'Tips & rules' },
    { cat: 'Spoil her',  id: 'chat-tip-btn',  fb: 'Tip' },
    { cat: 'Your space', tab: 'commandes',    fb: 'Orders',       lbl: 't-chat-tab-orders' },
    { cat: 'Your space', tab: 'abonnement',   fb: 'Subscription', lbl: 't-chat-tab-abonnement' }
  ];
  function chatTxt(el, fb) { var s = el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; return s || fb; }
  function popLock() {
    css();
    var old = document.getElementById('hmcn-pop'); if (old) old.remove();
    var w = document.createElement('div');
    w.id = 'hmcn-pop'; w.className = 'hmcn-pop-lock'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('data-hm-noblur', '');
    w.innerHTML = '<div class="hmcn-card"><button type="button" class="hmcn-x" aria-label="Close">&times;</button>' +
      '<img src="' + PADLOCK_IMG + '" alt="">' +
      '<p class="hmcn-t">A new feature is on the way</p>' +
      '<p class="hmcn-en">We\'re crafting it with care for you. Stay close, it\'s coming soon.</p>' +
      '<p class="hmcn-fr">Une nouvelle fonctionnalité arrive. On la prépare avec soin pour vous, restez connectés !</p>' +
      '<button type="button" class="hmcn-ok">I can\'t wait ✨</button></div>';
    function close() { w.classList.remove('on'); setTimeout(function () { w.remove(); }, 250); document.removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') close(); }
    w.addEventListener('click', function (e) { var c = e.target.classList; if (e.target === w || c.contains('hmcn-x') || c.contains('hmcn-ok')) close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(w);
    requestAnimationFrame(function () { w.classList.add('on'); });
  }
  function chatDrawerOpen(v) {
    var m = document.getElementById('chat-modal'); if (!m) return;
    if (v) chatSoonList();
    m.classList.toggle('hmcn-menu-on', !!v);
  }
  function chatSoonList() {
    var box = document.getElementById('hmcn-cm-soon'); if (!box) return;
    var html = '', n = 0, last = '';
    if (on('chatBoutons')) {
      CHAT_SOON.forEach(function (s) {
        var orig = s.id ? document.getElementById(s.id) : document.querySelector('#chat-modal .chat-tab-btn[data-tab="' + s.tab + '"]');
        if (!orig) return;
        var label = s.lbl ? chatTxt(document.getElementById(s.lbl), s.fb) : chatTxt(orig, s.fb);
        if (s.cat !== last) { html += '<div class="hmcn-cm-cat">' + s.cat + '</div>'; last = s.cat; }
        n++;
        html += '<button type="button" class="hmcn-cm-it hmcn-cm-soon-it"><span class="hmcn-cm-num">' + n + '</span><span class="hmcn-cm-l">' + label.replace(/</g, '&lt;') + '</span><img src="' + PADLOCK_IMG + '" alt=""></button>';
      });
    }
    box.innerHTML = html;
    var tw = document.getElementById('hmcn-cm-tw');
    if (tw) { tw.style.display = n ? '' : 'none'; var c = tw.querySelector('.hmcn-cm-count'); if (c) c.textContent = n + ' features on the way'; }
  }
  function chatDesign() {
    var m = document.getElementById('chat-modal'); if (!m) return;
    m.classList.add('hmcn-chat');
    try { if (typeof chatCtx !== 'undefined' && chatCtx) m.classList.toggle('hmcn-v-creator', chatCtx.viewerType === 'creator'); } catch (e) {}
    m.classList.toggle('hmcn-chat-lock', on('chatBoutons'));
    var hd = m.querySelector('.chat-header');
    if (hd && !document.getElementById('hmcn-cm-btn')) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'hmcn-cm-btn'; b.setAttribute('data-hm-noblur', '');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg><b>Menu</b><i class="hmcn-cm-dot"></i>';
      hd.appendChild(b);
      b.addEventListener('click', function () { chatDrawerOpen(true); });
    }
    if (!document.getElementById('hmcn-cm-free')) {
      var tabs = m.querySelector('.chat-tabs-row');
      var fr = document.createElement('div'); fr.id = 'hmcn-cm-free';
      fr.textContent = chatTxt(document.getElementById('t-chat-tab-libre'), 'Free chat');
      if (tabs) tabs.parentNode.insertBefore(fr, tabs);
    } else {
      var f2 = document.getElementById('hmcn-cm-free'), t2 = chatTxt(document.getElementById('t-chat-tab-libre'), 'Free chat');
      if (f2.textContent !== t2) f2.textContent = t2;
    }
    var dr = document.getElementById('hmcn-cm');
    if (!dr) {
      dr = document.createElement('div'); dr.id = 'hmcn-cm'; dr.setAttribute('data-hm-noblur', '');
      dr.innerHTML = '<div class="hmcn-cm-ov"></div><div class="hmcn-cm-panel" role="dialog" aria-modal="true">' +
        '<button type="button" class="hmcn-cm-x" aria-label="Close">&times;</button>' +
        '<h3>Your chat menu</h3><p class="hmcn-cm-sub">Everything for your private chat, in one place.</p>' +
        '<div class="hmcn-cm-grp">Available now</div><div id="hmcn-cm-avail"></div>' +
        '<div class="hmcn-cm-tw open" id="hmcn-cm-tw"><button type="button" class="hmcn-cm-twh"><img src="' + PADLOCK_IMG + '" alt=""><span class="hmcn-cm-tt"><b>Crafted for our first members</b><i class="hmcn-cm-count"></i></span><span class="hmcn-cm-ch">⌃</span></button>' +
        '<div id="hmcn-cm-soon"></div></div></div>';
      m.appendChild(dr);
      dr.querySelector('.hmcn-cm-ov').addEventListener('click', function () { chatDrawerOpen(false); });
      dr.querySelector('.hmcn-cm-x').addEventListener('click', function () { chatDrawerOpen(false); });
      dr.querySelector('.hmcn-cm-twh').addEventListener('click', function () { document.getElementById('hmcn-cm-tw').classList.toggle('open'); });
      dr.querySelector('#hmcn-cm-soon').addEventListener('click', function (e) { if (e.target.closest('.hmcn-cm-soon-it')) { chatDrawerOpen(false); popLock(); } });
      /* un bouton disponible cliqué : sa fonction d'origine s'exécute, puis le menu se ferme */
      dr.querySelector('#hmcn-cm-avail').addEventListener('click', function (e) { if (e.target.closest('button')) setTimeout(function () { chatDrawerOpen(false); }, 0); });
    }
    var row = m.querySelector('.chat-quick-actions-row');
    var av = document.getElementById('hmcn-cm-avail');
    if (row && av && row.parentNode !== av) av.appendChild(row);
  }


  /* ---------- v8 : espace membre ---------- */
  function memberSpace() {
    var mb = document.getElementById('member-modal-body'); if (!mb) return;
    var act = document.querySelector('.member-tab.active');
    var id = act ? act.id : '';
    mb.classList.toggle('hmcn-ms', on('espaceMembre'));
    mb.classList.toggle('hmcn-ms-pop', id === 'member-tab-popularity');
    var tb = document.getElementById('member-tab-body');
    if (!tb) return;
    var lockCol = on('collectionPage') && id === 'member-tab-purchases';
    tb.classList.toggle('hmcn-coach-lock', lockCol);
    var card = tb.querySelector(':scope > .hmcn-coach-card');
    if (lockCol && !card) {
      card = document.createElement('div');
      card.className = 'hmcn-coach-card'; card.setAttribute('data-hm-noblur', '');
      card.innerHTML = '<div class="hmcn-cc"><img src="' + PADLOCK_IMG + '" alt="">' +
        '<p class="hmcn-cc-t">A new feature is on the way</p>' +
        '<p class="hmcn-cc-en">We\'re crafting it with care for you. Stay close — it\'s coming soon.</p>' +
        '<p class="hmcn-cc-fr">Une nouvelle fonctionnalité arrive. On la prépare avec soin pour vous, restez connectés !</p></div>';
      tb.appendChild(card);
    } else if (!lockCol && card) card.remove();
    /* Coach : seul le sujet « creator » est verrouillé */
    if (on('coachMembrePage')) {
      document.querySelectorAll('.coach-theme-btn[data-theme="creator"]:not(.hmcn-theme-lock)').forEach(function (b) {
        b.classList.add('hmcn-theme-lock');
        var o = document.createElement('span'); o.className = 'hmcn-theme-over'; o.setAttribute('data-hm-noblur', '');
        o.innerHTML = '<img src="' + PADLOCK_IMG + '" alt=""><span><b>A new feature is on the way</b><i>We\'re crafting it for you</i></span>';
        b.appendChild(o);
      });
    }
    selects();
  }
  /* Listes déroulantes de l'espace membre → fenêtre au style du site */
  function selects() {
    document.querySelectorAll('#member-tab-body select:not(.hmcn-sel)').forEach(function (sel) {
      sel.classList.add('hmcn-sel');
      var tr = document.createElement('button'); tr.type = 'button'; tr.className = 'hmcn-sel-btn';
      var lab = function () { var o = sel.options[sel.selectedIndex]; tr.innerHTML = '<span>' + (o ? o.text.replace(/</g, '&lt;') : '') + '</span><i>⌄</i>'; };
      lab(); sel.addEventListener('change', lab);
      sel.parentNode.insertBefore(tr, sel.nextSibling);
      tr.addEventListener('click', function () { sheet(sel, lab); });
    });
  }
  function sheet(sel, lab) {
    css();
    var w = document.createElement('div'); w.id = 'hmcn-sheet'; w.setAttribute('data-hm-noblur', '');
    var h = '<div class="hmcn-sh-in"><div class="hmcn-sh-list"><div class="hmcn-sh-t">' + (LANG_FR() ? 'Choisis une catégorie' : 'Choose a category') + '</div>';
    Array.prototype.forEach.call(sel.options, function (o, i) {
      h += '<button type="button" data-i="' + i + '"><span>' + o.text.replace(/</g, '&lt;') + '</span>' + (i === sel.selectedIndex ? '<b>✓</b>' : '') + '</button>';
    });
    h += '</div><button type="button" class="hmcn-sh-x">' + (LANG_FR() ? 'Annuler' : 'Cancel') + '</button></div>';
    w.innerHTML = h;
    function close() { w.classList.remove('on'); setTimeout(function () { w.remove(); }, 220); }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (b) { sel.selectedIndex = +b.getAttribute('data-i'); sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); lab(); close(); return; }
      if (e.target === w || e.target.classList.contains('hmcn-sh-x')) close();
    });
    document.body.appendChild(w);
    requestAnimationFrame(function () { w.classList.add('on'); });
  }
  function LANG_FR() { try { return typeof LANG !== 'undefined' && LANG === 'fr'; } catch (e) { return false; } }

  /* ---------- Pose les bandeaux (relancé à chaque changement de page) ---------- */
  function decorate() {
    try { chatDesign(); } catch (e) { console.error('chantier chat', e); }
    try { memberSpace(); } catch (e) { console.error('chantier membre', e); }
    ITEMS.forEach(function (it) {
      var el = document.getElementById(it.id);
      if (!el || el.getAttribute('data-hmcn') === '1' || !on(it.k)) return;
      el.setAttribute('data-hmcn', '1');
      if (it.kind === 'btn' || it.kind === 'tab') {
        el.classList.add('hmcn-btn');
        if (it.kind === 'tab') el.classList.add('hmcn-tab');
        if (it.blur) {
          var sp = document.createElement('span'); sp.className = 'hmcn-blur';
          while (el.firstChild) sp.appendChild(el.firstChild);
          el.appendChild(sp);
        }
        el.appendChild(badge(false));
      } else {
        el.classList.add('hmcn-row', 'hmcn-off');
        var br = document.createElement('span'); br.className = 'hmcn-break';
        el.appendChild(br);
        el.appendChild(badge(!!it.legal));
      }
    });

    drawer();

    // Montants de la créatrice (€, tokens, Segpay) : floutés + bandeau
    if (on('tips')) {
      var ca = document.getElementById('my-ca-month-stat');
      if (ca && !ca.classList.contains('hmcn-amount')) ca.classList.add('hmcn-amount');
      document.querySelectorAll('.hm-token-stat').forEach(function (x) { x.classList.add('hmcn-amount'); });
      document.querySelectorAll('.hm-earn-note').forEach(function (n) {
        if (n.getAttribute('data-hmcn') === '1') return;
        n.setAttribute('data-hmcn', '1');
        n.classList.add('hmcn-amount');
        var c = document.createElement('div'); c.className = 'hmcn-center'; c.appendChild(badge(false));
        n.insertAdjacentElement('afterend', c);
      });
    }

    // Galerie payante (Content) : floutée + bandeau, la partie gratuite reste ouverte
    if (on('galeriePayante')) {
      var z = document.getElementById('my-paid-content-zone');
      var box = z && z.parentElement;
      if (box && !box.classList.contains('hmcn-zone')) {
        box.classList.add('hmcn-zone');
        var ov = document.createElement('div'); ov.className = 'hmcn-ov'; ov.appendChild(badge(false));
        box.appendChild(ov);
      }
    }

    // Profil de la créatrice : « Exclusive content » flouté + bandeau
    if (on('galeriePayante')) {
      document.querySelectorAll('.exclusive-grid').forEach(function (g) {
        var blk = g.closest('.room-section-block') || g.parentElement;
        if (!blk || blk.classList.contains('hmcn-zone')) return;
        blk.classList.add('hmcn-zone');
        var ov = document.createElement('div'); ov.className = 'hmcn-ov'; ov.appendChild(badge(false));
        blk.appendChild(ov);
      });
    }

    extras();
    faqLegal();

    // Membre : « Payment history » (le reste de l'onglet Achats ne change pas)
    if (on('paiementsMembre')) {
      var tb = document.getElementById('member-tab-body');
      if (tb) {
        var want = '';
        try { want = (typeof t === 'function') ? String(t('memberPurchaseHistoryTitle')).trim() : ''; } catch (e) {}
        tb.querySelectorAll('.member-section-title').forEach(function (h) {
          if (h.getAttribute('data-hmcn') === '1') return;
          var txt = (h.textContent || '').trim();
          if (!(txt === want || txt === 'Payment history' || txt === 'Historique des paiements')) return;
          h.setAttribute('data-hmcn', '1');
          var n = h.nextElementSibling;
          while (n && !n.classList.contains('member-section-title')) { n.classList.add('hmcn-hide'); n = n.nextElementSibling; }
          var c = document.createElement('div'); c.style.margin = '8px 0 4px'; c.appendChild(badge(false));
          h.insertAdjacentElement('afterend', c);
        });
      }
    }
  }

  /* ---------- Menu créatrice : tiroir des fonctionnalités en préparation ----------
     Ordre et numéros fixes (1 à 7). Une partie débloquée (false) n'entre pas
     dans le tiroir : elle reste à sa place d'origine dans sa catégorie. */
  var DRAWER = ['my-tab-btn-tipmenu', 'my-tab-btn-games', 'my-tab-btn-privateshow', 'my-tab-btn-ca', 'my-tab-btn-coach', 'my-tab-btn-rules', 'my-tab-btn-legal'];
  function drawer() {
    document.querySelectorAll('.my-tabs.hm-cat-wrap').forEach(function (wrap) {
      var list = [];
      DRAWER.forEach(function (id, i) {
        var it = null; for (var k = 0; k < ITEMS.length; k++) if (ITEMS[k].id === id) it = ITEMS[k];
        var b = wrap.querySelector('#' + id);
        if (b && it && on(it.k)) list.push({ b: b, n: i + 1 });
      });
      var dr = wrap.querySelector(':scope > .hmcn-drawer');
      var todo = list.filter(function (x) { return !x.b.closest('.hmcn-drawer'); });
      if (!todo.length && dr) return;
      if (!list.length) return;
      if (!dr) {
        dr = document.createElement('div'); dr.className = 'hmcn-drawer';
        dr.innerHTML = '<div class="hmcn-dh" role="button" tabindex="0"><img src="' + HELMET + '" alt=""><span class="hmcn-dt"><b>Crafted for our first members</b><i>HoneymoonCherry team</i></span><span class="hmcn-cnt"></span><span class="hmcn-chev"></span></div><div class="hmcn-db"></div>';
        var head = dr.querySelector('.hmcn-dh');
        var tog = function () { dr.classList.toggle('open'); };
        head.addEventListener('click', tog);
        head.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
        wrap.appendChild(dr);
      } else if (dr !== wrap.lastElementChild) { wrap.appendChild(dr); }
      var body = dr.querySelector('.hmcn-db');
      todo.forEach(function (x) {
        var cat = x.b.closest('.hm-cat');
        var title = cat && cat.querySelector('.hm-cat-title');
        var em = title && title.querySelector('span'); x.b.setAttribute('data-hmcn-cat', title ? ((em ? em.textContent + ' ' : '') + (title.textContent || '').replace(em ? em.textContent : '', '')).trim() : '');
        if (!x.b.querySelector('.hmcn-num')) { var nm = document.createElement('span'); nm.className = 'hmcn-num'; nm.textContent = x.n; x.b.insertBefore(nm, x.b.firstChild); }
        x.b.setAttribute('data-hmcn-n', x.n);
      });
      // Reconstruit le tiroir dans l'ordre 1 → 7, groupé par catégorie d'origine
      var all = list.slice().sort(function (a, c) { return a.n - c.n; });
      body.innerHTML = '';
      var last = null;
      all.forEach(function (x) {
        var c = x.b.getAttribute('data-hmcn-cat') || '';
        if (c !== last) { var h = document.createElement('div'); h.className = 'hmcn-sub'; h.textContent = c; body.appendChild(h); last = c; }
        body.appendChild(x.b);
      });
      dr.querySelector('.hmcn-cnt').textContent = String(all.length);
      // Catégorie vidée par le tiroir : cachée (elle revient si une partie est débloquée)
      wrap.querySelectorAll(':scope > .hm-cat').forEach(function (cat) {
        cat.classList.toggle('hmcn-cat-empty', !cat.querySelector('.hm-cat-grid > *'));
      });
    });
  }

  /* ---------- FAQ, Legal framework, Universe ---------- */
  var FAQ_BLOCK = [0, 4];  // « unlock paid content » et « paid content revenue split » (même ordre dans toutes les langues)
  var LEGAL_BLOCK = ['hm-legal-ch-access', 'hm-legal-ch-formats'];  // 06 et 07
  function faqLegal() {
    if (on('faq')) {
      var fb = document.getElementById('faq-body');
      if (fb) {
        var items = fb.querySelectorAll(':scope > .faq-item');
        FAQ_BLOCK.forEach(function (i) {
          var it = items[i];
          if (!it || it.classList.contains('hmcn-faq')) return;
          it.classList.add('hmcn-faq'); it.classList.remove('open');
          it.appendChild(badge(true));
        });
      }
      ['faq-close', 'legal-modal-close'].forEach(function (cid) {
        var fc = document.getElementById(cid);
        if (fc && fc.style.display !== 'none') {
          fc.style.display = 'none';
          var row = fc.parentElement;
          if (row && row.children.length === 1) row.style.display = 'none';
        }
      });
    }
    if (on('regles')) {
      LEGAL_BLOCK.forEach(function (id) {
        document.querySelectorAll('details[id="' + id + '"]').forEach(function (d) {
          if (d.open) d.open = false;
          if (d.classList.contains('hmcn-lock')) return;
          d.classList.add('hmcn-lock');
          var sm = d.querySelector(':scope > summary');
          if (!sm) return;
          var br = document.createElement('span'); br.className = 'hmcn-break';
          sm.appendChild(br); sm.appendChild(badge(true));
        });
      });
    }
    if (on('universe')) {
      ['vitrine-universe-row', 'burger-universe'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el && !el.classList.contains('hmcn-hide')) el.classList.add('hmcn-hide');
      });
      // Titre gardé, nouvelle phrase
      var sub = document.querySelector('#vitrine-universe-title .universe-section-sub');
      var one = fr() ? 'Un monde, une seule expérience HoneymoonCherry' : 'One world, one HoneymoonCherry experience';
      if (sub && sub.textContent !== one) sub.textContent = one;
    }
  }

  /* ---------- Ajouts du nouveau modèle (pas des blocages) ---------- */
  function fr() { try { return typeof LANG === 'undefined' || LANG === 'fr'; } catch (e) { return true; } }
  var CAM = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#D6A94E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  var photoUid = null, photoUrl = '', photoUnsub = null;
  function memberUid() { try { var u = memberAuth && memberAuth.currentUser; return (u && !u.isAnonymous) ? u.uid : null; } catch (e) { return null; } }
  function watchPhoto() {
    var uid = memberUid();
    if (uid === photoUid) return;
    if (photoUnsub) { try { photoUnsub(); } catch (e) {} photoUnsub = null; }
    photoUid = uid; photoUrl = '';
    if (!uid) return;
    try {
      photoUnsub = memberDb.collection('members').doc(uid).onSnapshot(function (d) {
        photoUrl = (d.exists && d.data().photoURL) || ''; schedule();
      }, function () {});
    } catch (e) {}
  }
  function extras() {
    // 2. Pastille de bienvenue : photo du membre + « Join your space here »
    watchPhoto();
    var inner = document.querySelector('#hm-welcome-pill .hm-welcome-inner.is-member');
    if (inner) {
      var spans = inner.querySelectorAll(':scope > span');
      var txt = null;
      for (var i = 0; i < spans.length; i++) { if (!spans[i].classList.contains('hm-welcome-ico') && spans[i].querySelector('b')) { txt = spans[i]; break; } }
      if (txt) {
        var j = txt.querySelector('.hmcn-join');
        var jt = fr() ? 'Rejoins ton espace ici' : 'Join your space here';
        if (!j) { j = document.createElement('span'); j.className = 'hmcn-join'; txt.appendChild(j); }
        if (j.textContent !== jt) j.textContent = jt;
      }
      var ico = inner.querySelector('.hm-welcome-ico');
      if (ico) {
        var cur = ico.querySelector('img.hmcn-av');
        if (photoUrl) {
          if (!cur || cur.getAttribute('src') !== photoUrl) {
            ico.innerHTML = ''; var im = document.createElement('img'); im.className = 'hmcn-av'; im.alt = ''; im.src = photoUrl;
            ico.appendChild(im); ico.classList.add('hmcn-has'); ico.setAttribute('data-hm-noblur', '');
          }
        }
      }
    }

    // 3. Profil du membre : rond en pointillés « Add photo » tant qu'il n'y a pas de photo
    var pv = document.getElementById('member-avatar-preview');
    if (pv) {
      var hasImg = !!pv.querySelector('img');
      var busy = (pv.textContent || '').trim() === '…';
      if (hasImg || busy) { pv.classList.remove('hmcn-addph'); }
      else if (!pv.classList.contains('hmcn-addph') || !pv.querySelector('b') || pv.querySelector('b').textContent !== (fr() ? 'Ajouter une photo' : 'Add photo')) {
        pv.classList.add('hmcn-addph');
        pv.innerHTML = CAM + '<b>' + (fr() ? 'Ajouter une photo' : 'Add photo') + '</b>';
        pv.onclick = function () { var inp = document.getElementById('member-avatar-input'); if (inp) inp.click(); };
      }
    }
  }

  var queued = false;
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; try { decorate(); } catch (e) { console.error('chantier decorate', e); } }); }

  /* ---------- Clics : bloqués avant que le site ne les reçoive ---------- */
  document.addEventListener('click', function (e) {
    var t0 = e.target && e.target.closest ? e.target : null;
    if (!t0) return;
    if (on('coachMembrePage') && t0.closest('.coach-theme-btn.hmcn-theme-lock')) {
      e.preventDefault(); e.stopImmediatePropagation(); popLock(); return;
    }
    if (on('chatBoutons') && t0.closest('#chat-mod-btn, #chat-tip-btn, #chat-modal .chat-tab-btn[data-tab="commandes"], #chat-modal .chat-tab-btn[data-tab="abonnement"]')) {
      e.preventDefault(); e.stopImmediatePropagation(); popLock(); return;
    }
    if (on('abonnement') && t0.closest('#chat-subscribe-member-btn')) {
      e.preventDefault(); e.stopImmediatePropagation();
      var mm = document.getElementById('chat-modal'); if (mm) mm.classList.remove('hmcn-menu-on');
      window.open(PREMIUM_URL, '_blank', 'noopener');
      return;
    }
    if (on('faq') && t0.closest('#faq-body .faq-item.hmcn-faq')) {
      e.preventDefault(); e.stopImmediatePropagation(); pop(true); return;
    }
    if (on('regles')) {
      var lk = t0.closest('details.hmcn-lock > summary');
      var tc = t0.closest('.lg-toc button[data-target]');
      if (lk || (tc && LEGAL_BLOCK.indexOf(tc.getAttribute('data-target')) !== -1)) {
        e.preventDefault(); e.stopImmediatePropagation(); pop(true); return;
      }
    }
    if (on('paiementsMembre') && t0.closest('#topbar-token-pill, .hm-mbar-tok')) {
      e.preventDefault(); e.stopImmediatePropagation(); pop(false); return;
    }
    if (on('abonnement') && t0.closest('#my-subscription-btn')) {
      e.preventDefault(); e.stopImmediatePropagation();
      window.open(PREMIUM_URL, '_blank', 'noopener');
      return;
    }
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (on(it.k) && t0.closest('#' + it.id)) {
        e.preventDefault(); e.stopImmediatePropagation();
        pop(!!it.legal);
        return;
      }
    }
  }, true);

  /* ---------- Création de compte membre : plus de vérification d'âge ----------
     La fenêtre « Verify your age to create your account » ne s'ouvre plus :
     le membre arrive directement sur l'inscription. (Le live garde sa mention +18.) */
  function unlockSignup() {
    var orig = window.renderMemberSignup;
    if (typeof orig !== 'function' || orig.__hmcn) return;
    var wrapped = function () {
      if (!on('ageInscription')) return orig.apply(this, arguments);
      var keep = window.hmAgeLocked;
      window.hmAgeLocked = function () { return false; };
      try { return orig.apply(this, arguments); }
      finally { window.hmAgeLocked = keep; }
    };
    wrapped.__hmcn = true;
    window.renderMemberSignup = wrapped;
  }

  /* ---------- Réglages du tableau de bord (plus tard) ---------- */
  function loadDashboard() {
    try {
      if (typeof db === 'undefined' || !db || typeof db.collection !== 'function') return;
      db.collection('config').doc('interrupteurs').get().then(function (snap) {
        if (!snap || !snap.exists) return;
        var d = snap.data() || {};
        Object.keys(d).forEach(function (k) { if (SW[k] && typeof d[k] === 'boolean') SW[k].bloque = d[k]; });
      }).catch(function () {});
    } catch (e) {}
  }

  function start() {
    css();
    unlockSignup();
    decorate();
    if (window.MutationObserver) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    setTimeout(loadDashboard, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.hmChantier = { interrupteurs: SW, estBloque: on };
})();
