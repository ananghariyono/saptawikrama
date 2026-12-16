/* =====================================================================
   pwa.js - Registrasi Service Worker + Logika Instal PWA
   Kitab Wirid Serat Saptawikrama - LESBUMI PBNU
   ===================================================================== */
(function () {
  'use strict';

  var deferredPrompt = null;
  var isNativeApp = !!(window.AndroidNative && typeof window.AndroidNative.isNativeApp === 'function' && window.AndroidNative.isNativeApp());
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true ||
                     (location.hostname === 'appassets.androidplatform.net');

  /* ---------- Registrasi Service Worker (butuh HTTPS / localhost) ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (err) {
        console.warn('Service worker gagal terdaftar:', err);
      });
    });
  }

  function el(id) { return document.getElementById(id); }

  function showInstallUI() {
    var b1 = el('pwa-install-btn');
    var b2 = el('pwa-install-btn-drawer');
    if (b1) b1.classList.remove('hidden');
    if (b2) { b2.classList.remove('hidden'); b2.classList.add('flex'); }
  }

  function hideInstallUI() {
    var b1 = el('pwa-install-btn');
    var b2 = el('pwa-install-btn-drawer');
    if (b1) b1.classList.add('hidden');
    if (b2) { b2.classList.add('hidden'); b2.classList.remove('flex'); }
    var modal = el('pwa-help-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
           (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  /* ---------- Panduan manual (iOS / browser tanpa prompt) ---------- */
  function openHelpModal() {
    var modal = el('pwa-help-modal');
    var steps = el('pwa-help-steps');
    if (!modal || !steps) return;
    var html = '';
    if (isIOS()) {
      html =
        '<li><b>1.</b> Buka aplikasi ini di browser <b>Safari</b>.</li>' +
        '<li><b>2.</b> Ketuk tombol <b>Bagikan</b> (ikon kotak dengan panah ke atas) di bilah bawah.</li>' +
        '<li><b>3.</b> Pilih <b>"Tambahkan ke Layar Utama"</b> (Add to Home Screen).</li>' +
        '<li><b>4.</b> Ketuk <b>Tambah</b> — ikon aplikasi muncul di layar utama Anda.</li>';
    } else {
      html =
        '<li><b>1.</b> Buka aplikasi ini di browser <b>Chrome</b> di HP Android.</li>' +
        '<li><b>2.</b> Ketuk menu <b>⋮</b> (titik tiga) di kanan atas.</li>' +
        '<li><b>3.</b> Pilih <b>"Instal aplikasi"</b> atau <b>"Tambahkan ke layar utama"</b>.</li>' +
        '<li><b>4.</b> Konfirmasi — ikon aplikasi muncul di layar utama & laci aplikasi.</li>';
    }
    html += '<li class="pt-1 text-emerald-700 dark:text-emerald-300"><b>✓</b> Setelah terinstal, aplikasi berjalan layar penuh dan tetap bisa dibuka <b>tanpa internet</b> (offline).</li>';
    steps.innerHTML = html;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  /* ---------- Aksi tombol Instal ---------- */
  window.pwaInstall = function () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (choice) {
        if (choice && choice.outcome === 'accepted') {
          hideInstallUI();
        }
        deferredPrompt = null;
      }).catch(function () { deferredPrompt = null; });
    } else {
      openHelpModal();
    }
  };

  window.pwaCloseHelp = function () {
    var modal = el('pwa-help-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
  };

  /* ---------- Tangkap event instal dari browser ---------- */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (!isNativeApp && !isStandalone) showInstallUI();
  });

  window.addEventListener('appinstalled', function () {
    hideInstallUI();
  });

  /* ---------- Saat DOM siap: atur visibilitas tombol ---------- */
  function initPwaUI() {
    if (isNativeApp || isStandalone) {
      hideInstallUI(); // sudah berupa aplikasi (APK / PWA terinstal)
      return;
    }
    // Tampilkan tombol panduan meski prompt belum datang (mis. iOS),
    // kecuali browser benar-benar tidak mendukung (file:// dll.)
    if (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      showInstallUI();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPwaUI);
  } else {
    initPwaUI();
  }
})();
