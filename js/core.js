/* ============================================================
   Jardin des Saveurs — core.js
   State management, utilitaires, polling centralisé
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Helpers prix / devise ---------- */
  function formatPrix(montant) {
    return montant.toLocaleString('fr-FR') + ' XAF';
  }

  /* ---------- Numéro de commande ---------- */
  function genererNumeroCommande() {
    var n = Math.floor(1000 + Math.random() * 9000);
    return 'JS-' + n;
  }

  /* ---------- Panier ---------- */
  function getPanier() {
    try { return JSON.parse(localStorage.getItem('panier')) || []; }
    catch (e) { return []; }
  }
  function setPanier(panier) {
    localStorage.setItem('panier', JSON.stringify(panier));
  }
  function viderPanier() {
    localStorage.removeItem('panier');
  }
  function totalPanier() {
    return getPanier().reduce(function (s, a) { return s + a.prix * a.qte; }, 0);
  }
  function nbArticlesPanier() {
    return getPanier().reduce(function (s, a) { return s + a.qte; }, 0);
  }

  /* ---------- Commandes ---------- */
  function getCommandes() {
    try { return JSON.parse(localStorage.getItem('commandes')) || []; }
    catch (e) { return []; }
  }
  function sauvegarderCommande(commande) {
    var list = getCommandes();
    list.push(commande);
    localStorage.setItem('commandes', JSON.stringify(list));
  }

  /* ---------- Statut commande ---------- */
  function getStatutCommande(id) {
    return localStorage.getItem('statut_commande_' + id) || 'recue';
  }
  function setStatutCommande(id, statut) {
    localStorage.setItem('statut_commande_' + id, statut);
  }

  /* ---------- Ruptures ---------- */
  function estEnRupture(id) {
    return localStorage.getItem('rupture_' + id) === 'true';
  }
  function basculerRupture(id) {
    var current = estEnRupture(id);
    localStorage.setItem('rupture_' + id, (!current).toString());
    return !current;
  }

  /* ---------- Polling centralisé ---------- */
  var _pollCallbacks = [];
  var _pollInterval = null;

  function abonnerPolling(cb) {
    _pollCallbacks.push(cb);
    if (!_pollInterval) {
      _pollInterval = setInterval(function () {
        _pollCallbacks.forEach(function (fn) { fn(); });
      }, 2000);
    }
  }

  /* ---------- Toast ---------- */
  function toast(message) {
    var existing = document.querySelector('.jds-toast');
    if (existing) existing.remove();
    var el = document.createElement('div');
    el.className = 'jds-toast';
    el.textContent = message;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 300);
    }, 2800);
  }

  /* ---------- Son ---------- */
  function jouerSon(nom) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      var audio = new Audio('../assets/audio/' + nom);
      audio.volume = 0.4;
      audio.play().catch(function () {});
    } catch (e) {}
  }

  /* ---------- Transition ---------- */
  function transitionVers(url) {
    document.body.style.opacity = '0';
    setTimeout(function () { window.location.href = url; }, 250);
  }

  /* ---------- Exiger ville ---------- */
  function exigerVille() {
    if (!localStorage.getItem('ville')) {
      window.location.href = '../index.html';
    }
  }

  /* ---------- Export global ---------- */
  window.JardinSaveurs = {
    formatPrix: formatPrix,
    genererNumeroCommande: genererNumeroCommande,
    getPanier: getPanier,
    setPanier: setPanier,
    viderPanier: viderPanier,
    totalPanier: totalPanier,
    nbArticlesPanier: nbArticlesPanier,
    getCommandes: getCommandes,
    sauvegarderCommande: sauvegarderCommande,
    getStatutCommande: getStatutCommande,
    setStatutCommande: setStatutCommande,
    estEnRupture: estEnRupture,
    basculerRupture: basculerRupture,
    abonnerPolling: abonnerPolling,
    toast: toast,
    jouerSon: jouerSon,
    transitionVers: transitionVers,
    exigerVille: exigerVille
  };
})();
