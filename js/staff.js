(function () {
    'use strict';

    var JS = window.JardinSaveurs;
    var LIVREURS = ['Christian K.', 'Merveille M.', 'Josué D.', 'Arlette N.', 'Fiston T.'];
    var CREDENTIALS = {
        staff: { password: 'kitchen2024', role: 'staff', redirect: 'kds.html' },
        master: { password: 'boss2024', role: 'master', redirect: 'master.html' }
    };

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

    function initKDS() {
        var role = localStorage.getItem('role');
        if (!role || (role !== 'staff' && role !== 'master')) { window.location.href = 'login.html'; return; }
        var lastRendered = '';
        renderKDS();
        JS.abonnerPolling(renderKDS);
        renderRuptures();

        function renderKDS() {
            var commandes = JS.getCommandes();
            var enCours = commandes.filter(function (c) {
                var statut = JS.getStatutCommande(c.id);
                return statut === 'recue' || statut === 'cuisine';
            });
            var signature = JSON.stringify(enCours.map(function (c) { return c.id + ':' + JS.getStatutCommande(c.id); }));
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
            enCours.forEach(function (commande) {
                var statut = JS.getStatutCommande(commande.id);
                var elapsed = Math.floor((Date.now() - commande.heure) / 60000);
                var timerClass = elapsed < 10 ? 'green' : (elapsed < 15 ? 'orange' : 'red');
                var progressWidth = Math.min(100, (elapsed / 20) * 100);
                var modeLabel = commande.mode === 'livraison' ? '🛵 Livraison' : '🍽️ Sur place' + (commande.client.table ? ' · Table ' + commande.client.table : '');

                var card = document.createElement('div');
                card.className = 'kds-card';
                var itemsHtml = commande.articles.map(function (a) { return '<li>' + a.nom + ' x' + a.qte + '</li>'; }).join('');

                var actionHtml = '';
                if (statut === 'recue') {
                    actionHtml = '<button class="kds-btn kds-btn-primary" data-id="' + commande.id + '" data-action="cuisine">Mettre en cuisine</button>';
                } else if (statut === 'cuisine') {
                    actionHtml = '<button class="kds-btn kds-btn-valid" data-id="' + commande.id + '" data-action="prete">Marquer Prête ✓</button>';
                }
                actionHtml += '<button class="kds-btn kds-btn-secondary" data-id="' + commande.id + '" data-action="print">🧾 Facture</button>';

                card.innerHTML =
                    '<div class="kds-card-progress ' + timerClass + '" style="width:' + progressWidth + '%"></div>' +
                    '<div class="kds-card-body">' +
                        '<div class="kds-card-header"><span class="kds-card-id">' + commande.id + '</span><span class="kds-card-timer ' + timerClass + '">' + elapsed + ' min</span></div>' +
                        '<div class="kds-card-mode">' + modeLabel + '</div>' +
                        '<ul class="kds-card-items">' + itemsHtml + '</ul>' +
                        '<div class="kds-card-actions">' + actionHtml + '</div>' +
                    '</div>';
                grid.appendChild(card);
            });

            grid.querySelectorAll('.kds-btn').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var id = this.dataset.id;
                    var action = this.dataset.action;
                    if (action === 'cuisine') { JS.setStatutCommande(id, 'cuisine'); JS.jouerSon('kitchen-alert'); JS.toast(id + ' mise en cuisine'); }
                    else if (action === 'prete') { JS.setStatutCommande(id, 'prete'); JS.jouerSon('kitchen-alert'); JS.toast(id + ' prête !'); }
                    else if (action === 'print') { printInvoice(id); }
                    renderKDS();
                });
            });
        }

        function printInvoice(id) {
            var commandes = JS.getCommandes();
            var commande = commandes.find(function (c) { return c.id === id; });
            if (!commande) return;
            var win = window.open('', '_blank', 'width=400,height=600');
            var html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Facture ' + commande.id + '</title><style>body{font-family:sans-serif;max-width:350px;margin:1rem auto;padding:1rem;font-size:14px;}h1{font-size:1.2rem;text-align:center;margin-bottom:.5rem;}.info{text-align:center;font-size:.85rem;color:#666;margin-bottom:1rem;}.line{display:flex;justify-content:space-between;padding:.25rem 0;}.sep{border-top:1px dashed #ccc;margin:.5rem 0;}.total{font-weight:bold;font-size:1.1rem;}.footer{text-align:center;margin-top:1.5rem;font-size:.75rem;color:#999;}@media print{body{margin:0;}}</style></head><body>';
            html += '<h1>Jardin des Saveurs</h1>';
            html += '<div class="info">' + commande.id + '<br>' + new Date(commande.heure).toLocaleString('fr-FR') + '</div>';
            commande.articles.forEach(function (a) { html += '<div class="line"><span>' + a.nom + ' x' + a.qte + '</span><span>' + (a.prix * a.qte).toLocaleString('fr-FR') + ' XAF</span></div>'; });
            html += '<div class="sep"></div><div class="line total"><span>TOTAL</span><span>' + commande.total.toLocaleString('fr-FR') + ' XAF</span></div><div class="sep"></div>';
            html += '<div class="line"><span>Client</span><span>' + commande.client.prenom + '</span></div>';
            html += '<div class="line"><span>Mode</span><span>' + (commande.mode === 'livraison' ? 'Livraison' : 'Sur place') + '</span></div>';
            html += '<div class="line"><span>Paiement</span><span>' + (commande.paiement === 'momo' ? commande.operateur : 'Au comptoir') + '</span></div>';
            html += '<div class="footer">Royal Spice — L\'Afrique dans votre assiette</div>';
            html += '<script>window.onload=function(){window.print();}<\/script></body></html>';
            win.document.write(html); win.document.close();
        }

        function renderRuptures() {
            var container = document.getElementById('ruptures-grid');
            if (!container) return;
            var items = window.Client && window.Client.CATALOGUE ? window.Client.CATALOGUE : [];
            container.innerHTML = '';
            items.forEach(function (item) {
                var rupture = JS.estEnRupture(item.id);
                var chip = document.createElement('button');
                chip.className = 'rupture-chip ' + (rupture ? 'rupture' : 'dispo');
                chip.textContent = item.nom + (rupture ? ' ✕' : ' ✓');
                chip.addEventListener('click', function () { JS.basculerRupture(item.id); renderRuptures(); JS.jouerSon('click'); });
                container.appendChild(chip);
            });
        }

        var logoutBtn = document.getElementById('btn-logout');
        if (logoutBtn) logoutBtn.addEventListener('click', function () { localStorage.removeItem('role'); JS.transitionVers('login.html'); });
    }

    function initDispatch() {
        var role = localStorage.getItem('role');
        if (!role || (role !== 'staff' && role !== 'master')) { window.location.href = 'login.html'; return; }
        var lastRendered = '';
        renderDispatch();
        JS.abonnerPolling(renderDispatch);

        function renderDispatch() {
            var commandes = JS.getCommandes();
            var pretes = commandes.filter(function (c) { return JS.getStatutCommande(c.id) === 'prete'; });
            var signature = JSON.stringify(pretes.map(function (c) { return c.id; }));
            if (signature === lastRendered) return;
            lastRendered = signature;

            var grid = document.getElementById('dispatch-grid');
            if (!grid) return;
            var counter = document.getElementById('dispatch-counter');
            if (counter) counter.textContent = pretes.length + ' prête' + (pretes.length > 1 ? 's' : '');

            if (pretes.length === 0) { grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📦</div><p>Aucune commande à expédier</p></div>'; return; }

            grid.innerHTML = '';
            pretes.forEach(function (commande) {
                var card = document.createElement('div');
                card.className = 'dispatch-card';
                var dest = commande.mode === 'livraison' ? '📍 ' + (commande.client.adresse || 'Adresse non renseignée') : '🍽️ Sur place' + (commande.client.table ? ' — Table ' + commande.client.table : '');
                var livreurOptions = '<option value="">Choisir un livreur</option>';
                LIVREURS.forEach(function (l) { livreurOptions += '<option value="' + l + '">' + l + '</option>'; });
                card.innerHTML = '<div class="dispatch-card-header"><span class="dispatch-card-id">' + commande.id + '</span><span class="dispatch-card-mode">' + commande.client.prenom + ' · ' + JS.formatPrix(commande.total) + '</span></div>' +
                    '<div class="dispatch-card-dest">' + dest + '</div>' +
                    '<select class="dispatch-select" data-id="' + commande.id + '">' + livreurOptions + '</select>' +
                    '<button class="dispatch-btn" data-id="' + commande.id + '" disabled>Expédier ✓</button>';
                grid.appendChild(card);
            });
            grid.querySelectorAll('.dispatch-select').forEach(function (select) { select.addEventListener('change', function () { this.nextElementSibling.disabled = !this.value; }); });
            grid.querySelectorAll('.dispatch-btn').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var id = this.dataset.id; var livreur = this.previousElementSibling.value;
                    if (!livreur) return;
                    JS.setStatutCommande(id, 'livraison'); localStorage.setItem('livreur_' + id, livreur);
                    JS.jouerSon('success'); JS.toast(id + ' expédiée avec ' + livreur);
                    lastRendered = ''; renderDispatch();
                });
            });
        }

        var logoutBtn = document.getElementById('btn-logout');
        if (logoutBtn) logoutBtn.addEventListener('click', function () { localStorage.removeItem('role'); JS.transitionVers('login.html'); });
    }

    function initMaster() {
        var role = localStorage.getItem('role');
        if (role !== 'master') { window.location.href = 'login.html'; return; }
        renderKPIs(); renderCharts(); JS.abonnerPolling(renderKPIs);

        function renderKPIs() {
            var commandes = JS.getCommandes();
            var totalCA = commandes.reduce(function (sum, c) { return sum + c.total; }, 0);
            var count = commandes.length;
            var panierMoyen = count > 0 ? Math.round(totalCA / count) : 0;
            var tempsMoyen = 0;
            var completed = commandes.filter(function (c) { var s = JS.getStatutCommande(c.id); return s === 'prete' || s === 'livraison'; });
            if (completed.length > 0) { tempsMoyen = Math.round(completed.reduce(function (sum, c) { return sum + Math.floor((Date.now() - c.heure) / 60000); }, 0) / completed.length); }
            var caEl = document.getElementById('kpi-ca'); var countEl = document.getElementById('kpi-commandes');
            var panierEl = document.getElementById('kpi-panier'); var tempsEl = document.getElementById('kpi-temps');
            if (caEl) caEl.textContent = JS.formatPrix(totalCA);
            if (countEl) countEl.textContent = count;
            if (panierEl) panierEl.textContent = JS.formatPrix(panierMoyen);
            if (tempsEl) tempsEl.textContent = tempsMoyen + ' min';
        }

        function renderCharts() {
            var barCtx = document.getElementById('chart-bar');
            if (barCtx) { new Chart(barCtx, { type: 'bar', data: { labels: ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'], datasets: [{ label: 'CA', data: [85000,120000,95000,140000,180000,220000,160000], backgroundColor: function(ctx){var g=ctx.chart.ctx.createLinearGradient(0,0,0,250);g.addColorStop(0,'rgba(76,175,80,.8)');g.addColorStop(1,'rgba(196,30,58,.2)');return g;}, borderRadius:6, borderSkipped:false }] }, options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{grid:{color:'rgba(255,255,255,.05)'},ticks:{color:'rgba(255,255,255,.5)'}},x:{grid:{display:false},ticks:{color:'rgba(255,255,255,.5)'}}} } }); }
            var donutCtx = document.getElementById('chart-donut');
            if (donutCtx) { new Chart(donutCtx, { type: 'doughnut', data: { labels: ['Spécialités','Grillades','Traditionnels','Entrées','Accompagnements','Boissons'], datasets: [{ data: [30,25,20,12,8,5], backgroundColor:['#C41E3A','#81C784','#2ECC71','#3498DB','#9B59B6','#E67E22'], borderWidth:0 }] }, options: { responsive:true, cutout:'65%', plugins:{legend:{position:'bottom',labels:{color:'rgba(255,255,255,.7)',padding:12}}} } }); }
            var lineCtx = document.getElementById('chart-line');
            if (lineCtx) { new Chart(lineCtx, { type: 'line', data: { labels: ['8h','10h','12h','14h','16h','18h','20h','22h'], datasets: [{ label:'Temps (min)', data:[8,12,15,11,9,14,18,10], borderColor:'#81C784', backgroundColor:function(ctx){var g=ctx.chart.ctx.createLinearGradient(0,0,0,250);g.addColorStop(0,'rgba(212,175,55,.3)');g.addColorStop(1,'rgba(212,175,55,0)');return g;}, fill:true, tension:.4, pointRadius:4, pointBackgroundColor:'#81C784' }] }, options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{grid:{color:'rgba(255,255,255,.05)'},ticks:{color:'rgba(255,255,255,.5)'}},x:{grid:{display:false},ticks:{color:'rgba(255,255,255,.5)'}}} } }); }
        }

        var logoutBtn = document.getElementById('btn-logout');
        if (logoutBtn) logoutBtn.addEventListener('click', function () { localStorage.removeItem('role'); JS.transitionVers('login.html'); });
    }

    window.Staff = { initLogin: initLogin, initKDS: initKDS, initDispatch: initDispatch, initMaster: initMaster };
})();
