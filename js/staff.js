/* ============================================================
   Jardin des Saveurs — staff.js
   Login, KDS, Dispatch, Master analytics.
   Exposed globally as window.Staff
   ============================================================ */

(function () {
    'use strict';

    var JS = window.JardinSaveurs;

    var LIVREURS = ['Christian K.', 'Merveille M.', 'Josué D.', 'Arlette N.', 'Fiston T.'];

    var CREDENTIALS = {
        staff: { password: 'kitchen2024', role: 'staff', redirect: 'kds.html' },
        master: { password: 'boss2024', role: 'master', redirect: 'master.html' }
    };

    /* ----------------------------------------------------------
       LOGIN
    ---------------------------------------------------------- */
    function initLogin() {
        var form = document.getElementById('login-form');
        var errorEl = document.getElementById('login-error');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var user = document.getElementById('login-user').value.trim();
            var pass = document.getElementById('login-pass').value.trim();

            var cred = CREDENTIALS[user];
            if (cred && cred.password === pass) {
                localStorage.setItem('role', cred.role);
                JS.jouerSon('success');
                JS.transitionVers(cred.redirect);
            } else {
                errorEl.style.display = 'block';
                errorEl.textContent = 'Identifiants incorrects';
                JS.jouerSon('click');
            }
        });
    }

    /* ----------------------------------------------------------
       KDS (Kitchen Display System)
    ---------------------------------------------------------- */
    function initKDS() {
        var role = localStorage.getItem('role');
        if (!role || (role !== 'staff' && role !== 'master')) {
            window.location.href = 'login.html';
            return;
        }

        var lastRendered = '';
        renderKDS();
        JS.abonnerPolling(renderKDS);
        renderRuptures();

        document.getElementById('btn-logout').addEventListener('click', function () {
            localStorage.removeItem('role');
            JS.transitionVers('login.html');
        });

        function renderKDS() {
            var commandes = JS.getCommandes();
            var enCours = commandes.filter(function (c) {
                var statut = JS.getStatutCommande(c.id);
                return statut === 'recue' || statut === 'cuisine';
            });

            var signature = JSON.stringify(enCours.map(function (c) {
                return c.id + ':' + JS.getStatutCommande(c.id);
            }));
            if (signature === lastRendered) return;
            lastRendered = signature;

            var grid = document.getElementById('kds-grid');
            if (!grid) return;

            var counter = document.getElementById('kds-counter');
            if (counter) counter.textContent = enCours.length + ' en cours';

            if (enCours.length === 0) {
                grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">👨‍🍳</div><p>Aucune commande en attente</p></div>';
                return;
            }

            grid.innerHTML = '';
            enCours.forEach(function (cmd) {
                var statut = JS.getStatutCommande(cmd.id);
                var elapsed = Math.floor((Date.now() - cmd.heure) / 60000);
                var progressClass = elapsed < 8 ? '' : elapsed < 15 ? ' warning' : ' danger';
                var timerClass = elapsed < 8 ? '' : elapsed < 15 ? ' warning' : ' danger';
                var progressWidth = Math.min(100, (elapsed / 20) * 100);

                var modeLabel = cmd.mode === 'livraison' ? '🛵 Livraison' : '🍽️ Sur place';
                var modeBadge = cmd.mode === 'livraison' ? 'kds-badge-livraison' : 'kds-badge-surplace';

                var articlesHTML = '';
                cmd.articles.forEach(function (a) {
                    articlesHTML += '<li><span>' + a.nom + '</span><span>x' + a.qte + '</span></li>';
                });

                var btnHTML = '';
                if (statut === 'recue') {
                    btnHTML = '<button class="btn-success kds-action-btn" data-id="' + cmd.id + '" data-action="cuisine">Mettre en cuisine</button>';
                } else {
                    btnHTML = '<button class="btn-success kds-action-btn" data-id="' + cmd.id + '" data-action="prete">Marquer Prête ✓</button>';
                }

                grid.innerHTML +=
                    '<div class="kds-card">' +
                        '<div class="kds-progress' + progressClass + '" style="width:' + progressWidth + '%"></div>' +
                        '<div class="kds-body">' +
                            '<div class="kds-id"><span>' + cmd.id + '</span><span class="kds-timer' + timerClass + '">' + elapsed + ' min</span></div>' +
                            '<span class="kds-badge ' + modeBadge + '">' + modeLabel + '</span>' +
                            '<ul class="kds-articles">' + articlesHTML + '</ul>' +
                            '<div class="kds-actions">' + btnHTML + '</div>' +
                        '</div>' +
                    '</div>';
            });

            grid.querySelectorAll('.kds-action-btn').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var id = this.getAttribute('data-id');
                    var action = this.getAttribute('data-action');
                    JS.setStatutCommande(id, action);
                    JS.jouerSon('kitchen-alert');
                    renderKDS();
                });
            });
        }

        function renderRuptures() {
            var grid = document.getElementById('ruptures-grid');
            if (!grid) return;
            var items = window.Client && window.Client.CATALOGUE ? window.Client.CATALOGUE : [];
            grid.innerHTML = '';
            items.forEach(function (item) {
                var enRupture = JS.estEnRupture(item.id);
                var tag = document.createElement('button');
                tag.className = 'rupture-tag ' + (enRupture ? 'rupture' : 'dispo');
                tag.textContent = item.nom + (enRupture ? ' ✗' : ' ✓');
                tag.addEventListener('click', function () {
                    JS.basculerRupture(item.id);
                    renderRuptures();
                });
                grid.appendChild(tag);
            });
        }
    }

    /* ----------------------------------------------------------
       DISPATCH
    ---------------------------------------------------------- */
    function initDispatch() {
        var role = localStorage.getItem('role');
        if (!role || (role !== 'staff' && role !== 'master')) {
            window.location.href = 'login.html';
            return;
        }

        var lastRendered = '';
        renderDispatch();
        JS.abonnerPolling(renderDispatch);

        document.getElementById('btn-logout').addEventListener('click', function () {
            localStorage.removeItem('role');
            JS.transitionVers('login.html');
        });

        function renderDispatch() {
            var commandes = JS.getCommandes();
            var pretes = commandes.filter(function (c) {
                return JS.getStatutCommande(c.id) === 'prete';
            });

            var signature = JSON.stringify(pretes.map(function (c) { return c.id; }));
            if (signature === lastRendered) return;
            lastRendered = signature;

            var grid = document.getElementById('dispatch-grid');
            if (!grid) return;

            var counter = document.getElementById('dispatch-counter');
            if (counter) counter.textContent = pretes.length + ' prête(s)';

            if (pretes.length === 0) {
                grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📦</div><p>Aucune commande à expédier</p></div>';
                return;
            }

            grid.innerHTML = '';
            pretes.forEach(function (cmd) {
                var infoText = cmd.mode === 'livraison'
                    ? '🛵 ' + (cmd.client.adresse || 'Adresse non renseignée')
                    : '🍽️ Table ' + (cmd.client.table || '—');

                var optionsHTML = '<option value="">Choisir livreur</option>';
                LIVREURS.forEach(function (l) {
                    optionsHTML += '<option value="' + l + '">' + l + '</option>';
                });

                grid.innerHTML +=
                    '<div class="dispatch-card">' +
                        '<div class="dispatch-id">' + cmd.id + ' — ' + cmd.client.prenom + '</div>' +
                        '<div class="dispatch-info">' + infoText + '</div>' +
                        '<div class="dispatch-actions">' +
                            '<select class="dispatch-select" data-id="' + cmd.id + '">' + optionsHTML + '</select>' +
                            '<button class="btn-success dispatch-btn" data-id="' + cmd.id + '">Expédier ✓</button>' +
                        '</div>' +
                    '</div>';
            });

            grid.querySelectorAll('.dispatch-btn').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var id = this.getAttribute('data-id');
                    var select = grid.querySelector('select[data-id="' + id + '"]');
                    if (!select || !select.value) {
                        JS.toast('Choisissez un livreur');
                        return;
                    }
                    JS.setStatutCommande(id, 'livraison');
                    localStorage.setItem('livreur_' + id, select.value);
                    JS.jouerSon('success');
                    JS.toast('Commande ' + id + ' expédiée');
                    lastRendered = '';
                    renderDispatch();
                });
            });
        }
    }

    /* ----------------------------------------------------------
       MASTER HUB
    ---------------------------------------------------------- */
    function initMaster() {
        var role = localStorage.getItem('role');
        if (role !== 'master') {
            window.location.href = 'login.html';
            return;
        }

        document.getElementById('btn-logout').addEventListener('click', function () {
            localStorage.removeItem('role');
            JS.transitionVers('login.html');
        });

        renderKPIs();
        renderCharts();
        JS.abonnerPolling(renderKPIs);

        function renderKPIs() {
            var commandes = JS.getCommandes();
            var ca = 0;
            commandes.forEach(function (c) { ca += c.total || 0; });
            var nb = commandes.length;
            var panierMoyen = nb > 0 ? Math.round(ca / nb) : 0;

            document.getElementById('kpi-ca').textContent = JS.formatPrix(ca);
            document.getElementById('kpi-commandes').textContent = nb;
            document.getElementById('kpi-panier').textContent = JS.formatPrix(panierMoyen);
            document.getElementById('kpi-temps').textContent = '~12 min';
        }

        function renderCharts() {
            if (typeof Chart === 'undefined') return;

            new Chart(document.getElementById('chart-bar'), {
                type: 'bar',
                data: {
                    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
                    datasets: [{
                        label: 'CA (XAF)',
                        data: [45000, 52000, 48000, 61000, 75000, 92000, 68000],
                        backgroundColor: 'rgba(76,175,80,.6)',
                        borderRadius: 6
                    }]
                },
                options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
            });

            new Chart(document.getElementById('chart-donut'), {
                type: 'doughnut',
                data: {
                    labels: ['Entrées', 'Plats', 'Desserts', 'Boissons'],
                    datasets: [{
                        data: [15, 45, 25, 15],
                        backgroundColor: ['#66BB6A', '#43A047', '#2E7D32', '#1B5E20']
                    }]
                },
                options: { responsive: true }
            });

            new Chart(document.getElementById('chart-line'), {
                type: 'line',
                data: {
                    labels: ['10h', '11h', '12h', '13h', '14h', '18h', '19h', '20h', '21h'],
                    datasets: [{
                        label: 'Temps (min)',
                        data: [8, 10, 15, 18, 12, 9, 14, 16, 11],
                        borderColor: '#43A047',
                        backgroundColor: 'rgba(67,160,71,.1)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: { responsive: true, scales: { y: { beginAtZero: true } } }
            });
        }
    }

    window.Staff = {
        initLogin: initLogin,
        initKDS: initKDS,
        initDispatch: initDispatch,
        initMaster: initMaster
    };

})();
