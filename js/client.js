/* ============================================================
   Jardin des Saveurs — client.js
   Menu, Combo modal, Checkout, Tracking
   ============================================================ */

(function () {
  'use strict';
  var JS = window.JardinSaveurs;

  /* ---------- Catalogue ---------- */
  var catalogue = [
    // Entrées Fraîches
    { id: 'salade-jardin', nom: 'Salade du Jardin', desc: 'Mélange de saison, vinaigrette maison', prix: 3500, cat: 'entrees', combo: false },
    { id: 'gaspacho', nom: 'Gaspacho Maison', desc: 'Tomates fraîches, basilic, huile d\'olive', prix: 3000, cat: 'entrees', combo: false },
    { id: 'crudites-houmous', nom: 'Crudités & Houmous', desc: 'Légumes croquants, houmous crémeux', prix: 4000, cat: 'entrees', combo: false },
    { id: 'salade-chevre', nom: 'Salade de Chèvre Chaud', desc: 'Chèvre fondant, noix, miel', prix: 4500, cat: 'entrees', combo: false },
    { id: 'wrap-veg', nom: 'Wrap Végétarien', desc: 'Légumes grillés, sauce yaourt', prix: 3500, cat: 'entrees', combo: false },

    // Spécialités du Jardin
    { id: 'le-jardinier', nom: 'Le Jardinier', desc: 'Poulet grillé aux herbes, légumes du potager, riz complet', prix: 8000, cat: 'specialites', combo: true },
    { id: 'la-recolte', nom: 'La Récolte', desc: 'Pavé de saumon, purée de patate douce, asperges', prix: 8000, cat: 'specialites', combo: true },
    { id: 'le-terroir', nom: 'Le Terroir', desc: 'Magret séché, salade tiède, vinaigrette miel', prix: 8000, cat: 'specialites', combo: true, badge: 'Signature' },

    // Grillades & Viandes
    { id: 'brochettes-poulet', nom: 'Brochettes de Poulet Mariné', desc: 'Poulet mariné aux épices douces', prix: 5500, cat: 'grillades', combo: true },
    { id: 'entrecote-herbes', nom: 'Entrecôte aux Herbes', desc: 'Entrecôte tendre, beurre aux herbes', prix: 8000, cat: 'grillades', combo: true },
    { id: 'poisson-jour', nom: 'Poisson du Jour Grillé', desc: 'Poisson frais, citron et herbes', prix: 6500, cat: 'grillades', combo: true },
    { id: 'crevettes-ail', nom: 'Crevettes Sautées à l\'Ail', desc: 'Crevettes à l\'ail et persil frais', prix: 7000, cat: 'grillades', combo: true },

    // Bowls & Plats Sains
    { id: 'buddha-bowl', nom: 'Buddha Bowl', desc: 'Quinoa, avocat, pois chiches, sauce tahini', prix: 5000, cat: 'bowls', combo: true },
    { id: 'poke-saumon', nom: 'Poke Bowl Saumon', desc: 'Saumon mariné, riz, edamame, mangue', prix: 6000, cat: 'bowls', combo: true },
    { id: 'bowl-teriyaki', nom: 'Bowl Poulet Teriyaki', desc: 'Poulet teriyaki, riz, légumes croquants', prix: 5500, cat: 'bowls', combo: true },
    { id: 'assiette-veg', nom: 'Assiette Végétarienne', desc: 'Assortiment de légumes, houmous, falafel', prix: 5000, cat: 'bowls', combo: true },

    // Desserts
    { id: 'salade-fruits', nom: 'Salade de Fruits Frais', desc: 'Fruits de saison, menthe fraîche', prix: 3000, cat: 'desserts', combo: false },
    { id: 'smoothie-bowl', nom: 'Smoothie Bowl', desc: 'Açaï, granola, fruits frais', prix: 3500, cat: 'desserts', combo: false },
    { id: 'fondant-chocolat', nom: 'Fondant Chocolat Noir', desc: 'Chocolat 70%, cœur coulant', prix: 4000, cat: 'desserts', combo: false },
    { id: 'panna-cotta', nom: 'Panna Cotta Fruits Rouges', desc: 'Crème vanille, coulis fruits rouges', prix: 3500, cat: 'desserts', combo: false },

    // Boissons Naturelles
    { id: 'smoothie-vert', nom: 'Smoothie Vert', desc: 'Épinards, banane, pomme, gingembre', prix: 3000, cat: 'boissons', combo: false },
    { id: 'jus-detox', nom: 'Jus Detox', desc: 'Carotte, betterave, pomme, citron', prix: 2500, cat: 'boissons', combo: false },
    { id: 'infusion-maison', nom: 'Infusion Maison', desc: 'Hibiscus, citronnelle, miel', prix: 2000, cat: 'boissons', combo: false },
    { id: 'eau-concombre', nom: 'Eau Infusée Concombre-Menthe', desc: 'Rafraîchissante et légère', prix: 1500, cat: 'boissons', combo: false },
    { id: 'limonade', nom: 'Limonade Maison', desc: 'Citrons pressés, sucre de canne, menthe', prix: 2500, cat: 'boissons', combo: false }
  ];

  var categories = [
    { id: 'entrees', label: 'Entrées' },
    { id: 'specialites', label: 'Spécialités' },
    { id: 'grillades', label: 'Grillades' },
    { id: 'bowls', label: 'Bowls' },
    { id: 'desserts', label: 'Desserts' },
    { id: 'boissons', label: 'Boissons' }
  ];

  var comboAccompagnements = ['Riz Complet', 'Quinoa', 'Légumes Vapeur'];
  var comboBoissons = ['Smoothie Vert', 'Jus Detox', 'Eau Infusée', 'Limonade'];
  var COMBO_SUPPLEMENT = 2000;

  /* ---------- Menu Page ---------- */
  function initMenu() {
    var tabsContainer = document.getElementById('catTabs');
    var gridContainer = document.getElementById('menuGrid');
    var cartBar = document.getElementById('cartBar');
    var cartBarCount = document.getElementById('cartBarCount');
    var cartBarTotal = document.getElementById('cartBarTotal');
    var badgeEl = document.getElementById('topbarBadge');

    if (!tabsContainer || !gridContainer) return;

    var currentCat = 'entrees';

    // Render tabs
    categories.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.className = 'cat-tab' + (cat.id === currentCat ? ' active' : '');
      btn.textContent = cat.label;
      btn.addEventListener('click', function () {
        currentCat = cat.id;
        document.querySelectorAll('.cat-tab').forEach(function (t) { t.classList.remove('active'); });
        btn.classList.add('active');
        renderGrid();
        JS.jouerSon('click.mp3');
      });
      tabsContainer.appendChild(btn);
    });

    function renderGrid() {
      gridContainer.innerHTML = '';
      var items = catalogue.filter(function (item) { return item.cat === currentCat; });
      items.forEach(function (item, i) {
        var card = document.createElement('div');
        card.className = 'menu-card' + (JS.estEnRupture(item.id) ? ' rupture' : '');
        card.style.animationDelay = (i * 0.05) + 's';
        var badgeHtml = item.badge ? '<span class="badge-signature">' + item.badge + '</span>' : '';
        card.innerHTML =
          '<div class="menu-card-name">' + item.nom + badgeHtml + '</div>' +
          '<div class="menu-card-desc">' + item.desc + '</div>' +
          '<div class="menu-card-footer">' +
            '<span class="menu-card-price">' + JS.formatPrix(item.prix) + '</span>' +
            '<button class="menu-card-btn" data-id="' + item.id + '">Ajouter</button>' +
          '</div>';
        gridContainer.appendChild(card);
      });

      // Bind add buttons
      gridContainer.querySelectorAll('.menu-card-btn').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          var id = btn.dataset.id;
          var item = catalogue.find(function (c) { return c.id === id; });
          if (item.combo) {
            openComboModal(item, e);
          } else {
            addToCart(item, null, null, e);
          }
        });
      });
    }

    function updateCartBar() {
      var count = JS.nbArticlesPanier();
      var total = JS.totalPanier();
      if (badgeEl) badgeEl.textContent = count > 0 ? count : '';
      if (cartBar) {
        if (count > 0) {
          cartBar.classList.add('visible');
          cartBarCount.textContent = count;
          cartBarTotal.textContent = JS.formatPrix(total);
        } else {
          cartBar.classList.remove('visible');
        }
      }
    }

    function addToCart(item, accomp, boisson, event) {
      var panier = JS.getPanier();
      var isCombo = accomp !== null;
      var prix = isCombo ? item.prix + COMBO_SUPPLEMENT : item.prix;
      var nom = item.nom;
      if (isCombo) {
        nom += ' (Combo · ' + accomp + ' · ' + boisson + ')';
      }
      var key = item.id + (isCombo ? '-combo-' + accomp + '-' + boisson : '');

      var existing = panier.find(function (a) { return a.key === key; });
      if (existing) {
        existing.qte++;
      } else {
        panier.push({ key: key, id: item.id, nom: nom, prix: prix, qte: 1 });
      }
      JS.setPanier(panier);
      updateCartBar();
      JS.toast(nom + ' ajouté');
      JS.jouerSon('cart-add.mp3');
      flyToCart(event);
    }

    function flyToCart(event) {
      if (!event || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var el = document.createElement('span');
      el.className = 'fly-item';
      el.textContent = '🥗'; // salad emoji
      el.style.left = (event.clientX || event.pageX) + 'px';
      el.style.top = (event.clientY || event.pageY) + 'px';
      document.body.appendChild(el);
      setTimeout(function () { el.remove(); }, 700);
    }

    // Combo modal
    var modal = document.getElementById('comboModal');
    var comboItem = null;
    var comboEvent = null;
    var selectedAccomp = null;
    var selectedBoisson = null;

    function openComboModal(item, event) {
      comboItem = item;
      comboEvent = event;
      selectedAccomp = null;
      selectedBoisson = null;
      document.getElementById('comboItemName').textContent = item.nom;
      document.getElementById('comboPriceAlone').textContent = JS.formatPrix(item.prix);
      document.getElementById('comboPriceCombo').textContent = JS.formatPrix(item.prix + COMBO_SUPPLEMENT);
      document.getElementById('comboSubSection').style.display = 'none';
      document.getElementById('comboConfirmBtn').disabled = true;
      document.querySelectorAll('.modal-choice').forEach(function (c) { c.classList.remove('selected'); });
      modal.classList.add('active');
    }

    if (modal) {
      document.getElementById('choiceAlone').addEventListener('click', function () {
        document.querySelectorAll('.modal-choice').forEach(function (c) { c.classList.remove('selected'); });
        this.classList.add('selected');
        document.getElementById('comboSubSection').style.display = 'none';
        document.getElementById('comboConfirmBtn').disabled = false;
        selectedAccomp = null;
        selectedBoisson = null;
      });

      document.getElementById('choiceCombo').addEventListener('click', function () {
        document.querySelectorAll('.modal-choice').forEach(function (c) { c.classList.remove('selected'); });
        this.classList.add('selected');
        renderComboSub();
        document.getElementById('comboSubSection').style.display = 'block';
        checkComboReady();
      });

      function renderComboSub() {
        var accompContainer = document.getElementById('comboAccompOptions');
        var boissonContainer = document.getElementById('comboBoissonOptions');
        accompContainer.innerHTML = '';
        boissonContainer.innerHTML = '';

        comboAccompagnements.forEach(function (a) {
          var opt = document.createElement('button');
          opt.className = 'modal-sub-opt';
          opt.textContent = a;
          opt.addEventListener('click', function () {
            accompContainer.querySelectorAll('.modal-sub-opt').forEach(function (o) { o.classList.remove('selected'); });
            opt.classList.add('selected');
            selectedAccomp = a;
            checkComboReady();
          });
          accompContainer.appendChild(opt);
        });

        comboBoissons.forEach(function (b) {
          var opt = document.createElement('button');
          opt.className = 'modal-sub-opt';
          opt.textContent = b;
          opt.addEventListener('click', function () {
            boissonContainer.querySelectorAll('.modal-sub-opt').forEach(function (o) { o.classList.remove('selected'); });
            opt.classList.add('selected');
            selectedBoisson = b;
            checkComboReady();
          });
          boissonContainer.appendChild(opt);
        });
      }

      function checkComboReady() {
        var isComboSelected = document.getElementById('choiceCombo').classList.contains('selected');
        if (isComboSelected) {
          document.getElementById('comboConfirmBtn').disabled = !(selectedAccomp && selectedBoisson);
        }
      }

      document.getElementById('comboConfirmBtn').addEventListener('click', function () {
        var isAlone = document.getElementById('choiceAlone').classList.contains('selected');
        if (isAlone) {
          addToCart(comboItem, null, null, comboEvent);
        } else {
          addToCart(comboItem, selectedAccomp, selectedBoisson, comboEvent);
        }
        modal.classList.remove('active');
      });

      document.getElementById('comboCancelBtn').addEventListener('click', function () {
        modal.classList.remove('active');
      });
    }

    // Cart bar click
    var cartBarBtn = document.getElementById('cartBarBtn');
    if (cartBarBtn) {
      cartBarBtn.addEventListener('click', function () {
        JS.transitionVers('checkout.html');
      });
    }

    // Topbar cart icon
    var topbarCart = document.getElementById('topbarCart');
    if (topbarCart) {
      topbarCart.addEventListener('click', function () {
        if (JS.nbArticlesPanier() > 0) {
          JS.transitionVers('checkout.html');
        }
      });
    }

    renderGrid();
    updateCartBar();
    JS.abonnerPolling(updateCartBar);
  }

  /* ---------- Checkout Page ---------- */
  function initCheckout() {
    var step = 1;
    var mode = 'livraison';
    var paiement = null;
    var operateur = null;

    var sections = {
      1: document.getElementById('stepPanier'),
      2: document.getElementById('stepCoordonnees'),
      3: document.getElementById('stepPaiement')
    };
    var stepDots = document.querySelectorAll('.checkout-step');

    function showStep(n) {
      step = n;
      Object.keys(sections).forEach(function (k) {
        sections[k].hidden = parseInt(k) !== n;
      });
      stepDots.forEach(function (dot, i) {
        dot.classList.remove('active', 'done');
        if (i + 1 < n) dot.classList.add('done');
        if (i + 1 === n) dot.classList.add('active');
      });
    }

    // Step 1: Cart
    function renderCart() {
      var container = document.getElementById('cartItems');
      var panier = JS.getPanier();
      container.innerHTML = '';

      if (panier.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-emoji">&#127957;</div><p>Votre panier est vide</p></div>';
        document.getElementById('btnNextStep1').disabled = true;
        return;
      }

      document.getElementById('btnNextStep1').disabled = false;

      panier.forEach(function (item, idx) {
        var div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML =
          '<span class="cart-item-name">' + item.nom + '</span>' +
          '<div class="cart-item-qty">' +
            '<button data-action="minus" data-idx="' + idx + '">&minus;</button>' +
            '<span>' + item.qte + '</span>' +
            '<button data-action="plus" data-idx="' + idx + '">+</button>' +
          '</div>' +
          '<span class="cart-item-price">' + JS.formatPrix(item.prix * item.qte) + '</span>' +
          '<button class="cart-item-remove" data-idx="' + idx + '">&times;</button>';
        container.appendChild(div);
      });

      document.getElementById('cartTotal').textContent = 'Total : ' + JS.formatPrix(JS.totalPanier());

      // Qty buttons
      container.querySelectorAll('[data-action]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.dataset.idx);
          var p = JS.getPanier();
          if (btn.dataset.action === 'plus') {
            p[idx].qte++;
          } else {
            p[idx].qte--;
            if (p[idx].qte <= 0) p.splice(idx, 1);
          }
          JS.setPanier(p);
          renderCart();
        });
      });

      container.querySelectorAll('.cart-item-remove').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.dataset.idx);
          var p = JS.getPanier();
          p.splice(idx, 1);
          JS.setPanier(p);
          renderCart();
        });
      });
    }

    // Step 2: Coordinates
    var modeOptions = document.querySelectorAll('.mode-option');
    modeOptions.forEach(function (opt) {
      opt.addEventListener('click', function () {
        modeOptions.forEach(function (o) { o.classList.remove('active'); });
        opt.classList.add('active');
        mode = opt.dataset.mode;
        document.getElementById('fieldAdresse').style.display = mode === 'livraison' ? 'block' : 'none';
        document.getElementById('fieldTable').style.display = mode === 'surplace' ? 'block' : 'none';
      });
    });

    // Step 3: Payment
    var paymentOpts = document.querySelectorAll('.payment-opt');
    paymentOpts.forEach(function (opt) {
      opt.addEventListener('click', function () {
        paymentOpts.forEach(function (o) { o.classList.remove('selected'); });
        opt.classList.add('selected');
        paiement = opt.dataset.paiement;
        operateur = opt.dataset.operateur || null;
        document.getElementById('btnFinaliser').disabled = false;
      });
    });

    // Navigation
    document.getElementById('btnNextStep1').addEventListener('click', function () { showStep(2); });
    document.getElementById('btnBackStep2').addEventListener('click', function () { showStep(1); });
    document.getElementById('btnNextStep2').addEventListener('click', function () {
      var prenom = document.getElementById('inputPrenom').value.trim();
      var tel = document.getElementById('inputTel').value.trim();
      if (!prenom || !tel) {
        JS.toast('Veuillez remplir les champs obligatoires');
        return;
      }
      showStep(3);
    });
    document.getElementById('btnBackStep3').addEventListener('click', function () { showStep(2); });

    // Finalise
    document.getElementById('btnFinaliser').addEventListener('click', function () {
      showConfirmModal();
    });

    // Confirm modal
    var confirmOverlay = document.getElementById('confirmOverlay');
    document.getElementById('confirmCancel').addEventListener('click', function () {
      confirmOverlay.classList.remove('active');
    });
    document.getElementById('confirmOk').addEventListener('click', function () {
      confirmOverlay.classList.remove('active');
      passerCommande();
    });

    function showConfirmModal() {
      confirmOverlay.classList.add('active');
    }

    function passerCommande() {
      var id = JS.genererNumeroCommande();
      var commande = {
        id: id,
        articles: JS.getPanier(),
        total: JS.totalPanier(),
        ville: 'brazza',
        devise: 'XAF',
        mode: mode,
        paiement: paiement,
        operateur: operateur,
        client: {
          prenom: document.getElementById('inputPrenom').value.trim(),
          tel: document.getElementById('inputTel').value.trim(),
          adresse: document.getElementById('inputAdresse') ? document.getElementById('inputAdresse').value.trim() : '',
          table: document.getElementById('inputTable') ? document.getElementById('inputTable').value.trim() : ''
        },
        heure: Date.now()
      };

      JS.sauvegarderCommande(commande);
      JS.setStatutCommande(id, 'recue');
      localStorage.setItem('commande_active', id);
      JS.viderPanier();
      JS.jouerSon('success.mp3');
      JS.transitionVers('tracking.html');
    }

    renderCart();
    showStep(1);
  }

  /* ---------- Tracking Page ---------- */
  function initTracking() {
    var commandeId = localStorage.getItem('commande_active');
    var trackingContent = document.getElementById('trackingContent');
    var bonAppetit = document.getElementById('bonAppetit');
    var emptyState = document.getElementById('trackingEmpty');

    if (!commandeId) {
      if (emptyState) emptyState.style.display = 'block';
      if (trackingContent) trackingContent.style.display = 'none';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (trackingContent) trackingContent.style.display = 'block';

    var commande = JS.getCommandes().find(function (c) { return c.id === commandeId; });
    document.getElementById('trackingId').textContent = commandeId;

    var etapes = ['recue', 'cuisine', 'prete', 'livraison'];
    var labels = ['Commande reçue', 'En cuisine', 'Prête', 'En livraison'];

    function renderTimeline() {
      var statut = JS.getStatutCommande(commandeId);

      // Check if delivered
      if (statut === 'livraison') {
        showBonAppetit();
        return;
      }

      var currentIdx = etapes.indexOf(statut);
      var timeline = document.getElementById('trackingTimeline');
      timeline.innerHTML = '';

      etapes.forEach(function (et, i) {
        var step = document.createElement('div');
        step.className = 'tracking-step';
        if (i < currentIdx) step.classList.add('done');
        if (i === currentIdx) step.classList.add('active');
        step.textContent = labels[i];
        timeline.appendChild(step);
      });

      // QR code (show if momo and status is recue)
      var qrContainer = document.getElementById('trackingQr');
      if (commande && commande.paiement === 'momo' && statut === 'recue') {
        qrContainer.style.display = 'block';
        if (!qrContainer.querySelector('canvas') && window.QRCode) {
          new QRCode(qrContainer, {
            text: 'JardinSaveurs|' + commandeId + '|' + commande.total + 'XAF|' + (commande.operateur || 'MoMo'),
            width: 160, height: 160,
            colorDark: '#4CAF50', colorLight: '#0A0F0A'
          });
        }
      } else {
        qrContainer.style.display = 'none';
      }

      // Receipt button (show from cuisine onward)
      var receiptBtn = document.getElementById('trackingReceiptBtn');
      if (currentIdx >= 1) {
        receiptBtn.style.display = 'inline-block';
      } else {
        receiptBtn.style.display = 'none';
      }
    }

    function showBonAppetit() {
      if (trackingContent) trackingContent.style.display = 'none';
      if (bonAppetit) {
        bonAppetit.classList.add('visible');
        if (commande) {
          document.getElementById('bonAppetitTotal').textContent = JS.formatPrix(commande.total);
        }
      }
      localStorage.removeItem('commande_active');
    }

    // Download receipt
    var receiptBtn = document.getElementById('trackingReceiptBtn');
    if (receiptBtn) {
      receiptBtn.addEventListener('click', function () {
        downloadReceipt(commande);
      });
    }

    function downloadReceipt(cmd) {
      if (!cmd) return;
      var html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Reçu ' + cmd.id + '</title>' +
        '<style>body{font-family:sans-serif;max-width:400px;margin:2rem auto;padding:1rem;}' +
        'h1{font-size:1.2rem;text-align:center;}h2{font-size:.9rem;text-align:center;color:#666;margin-bottom:1.5rem;}' +
        'table{width:100%;border-collapse:collapse;}td{padding:.3rem 0;font-size:.9rem;}' +
        '.total{font-weight:bold;border-top:1px solid #ccc;padding-top:.5rem;}</style></head><body>' +
        '<h1>Jardin des Saveurs</h1><h2>La fraîcheur au naturel</h2>' +
        '<p><strong>Commande :</strong> ' + cmd.id + '</p>' +
        '<p><strong>Client :</strong> ' + cmd.client.prenom + '</p>' +
        '<p><strong>Mode :</strong> ' + (cmd.mode === 'livraison' ? 'Livraison' : 'Sur place') + '</p>' +
        '<table>';
      cmd.articles.forEach(function (a) {
        html += '<tr><td>' + a.nom + ' x' + a.qte + '</td><td style="text-align:right">' + JS.formatPrix(a.prix * a.qte) + '</td></tr>';
      });
      html += '<tr class="total"><td>TOTAL</td><td style="text-align:right">' + JS.formatPrix(cmd.total) + '</td></tr>';
      html += '</table><p style="text-align:center;margin-top:1.5rem;color:#666;font-size:.8rem;">Merci pour votre commande !</p></body></html>';

      var blob = new Blob([html], { type: 'text/html' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'recu-' + cmd.id + '.html';
      a.click();
      URL.revokeObjectURL(url);
    }

    // Back to menu
    var btnRetour = document.getElementById('btnRetourMenu');
    if (btnRetour) {
      btnRetour.addEventListener('click', function () {
        JS.transitionVers('index.html');
      });
    }

    renderTimeline();
    JS.abonnerPolling(renderTimeline);
  }

  /* ---------- Init ---------- */
  window.Client = {
    CATALOGUE: catalogue,
    initMenu: initMenu,
    initCheckout: initCheckout,
    initTracking: initTracking
  };
})();
