/* Penghubung aplikasi PATEN (GitHub Pages) ke Google Apps Script.
   Meniru google.script.run supaya halaman tetap sama dengan versi Apps Script. */
var API_URL = 'https://script.google.com/macros/s/AKfycbwvtuFNl_xe6NPZV0rh2sAA0amHJ__tL1E5RfodgW9eh7S_sEkRTKrFNs-ZogmEPaEuRg/exec';

var PATEN_API = (function () {
  function ambil(k) { try { return localStorage.getItem('paten_' + k); } catch (e) { return null; } }
  function simpan(k, v) { try { if (v === null) localStorage.removeItem('paten_' + k); else localStorage.setItem('paten_' + k, v); } catch (e) {} }

  function mintaKode(salah, cb) {
    var lama = document.getElementById('patenKode'); if (lama) lama.remove();
    var w = document.createElement('div'); w.id = 'patenKode';
    w.style.cssText = 'position:fixed;inset:0;background:rgba(11,37,69,.92);display:flex;align-items:center;justify-content:center;z-index:9999;padding:24px;font-family:Inter,Roboto,system-ui,sans-serif';
    w.innerHTML = '<div style="background:#fff;border-radius:16px;padding:22px;max-width:360px;width:100%;display:flex;flex-direction:column;gap:12px">' +
      '<div style="font-size:12px;font-weight:700;letter-spacing:2px;color:#0F766E">PATEN</div>' +
      '<div style="font-size:20px;font-weight:700;color:#0B2545">Kode petugas</div>' +
      '<div style="font-size:14px;color:#475569">' + (salah ? '<b style="color:#B91C1C">Kode salah.</b> ' : '') + 'Masukkan kode dari koordinator PATEN. Cukup sekali di HP ini.</div>' +
      '<input id="patenKodeIn" autocomplete="off" autocapitalize="off" style="font-size:18px;padding:12px;border:1.5px solid #CBD5E1;border-radius:10px">' +
      '<button id="patenKodeOk" style="background:#0B2545;color:#fff;border:0;border-radius:10px;padding:13px;font-size:16px;font-weight:700">Masuk</button></div>';
    document.body.appendChild(w);
    var inp = document.getElementById('patenKodeIn'); inp.focus();
    var kirim = function () { var v = inp.value.trim(); if (!v) { inp.focus(); return; } w.remove(); cb(v); };
    document.getElementById('patenKodeOk').onclick = kirim;
    inp.onkeydown = function (e) { if (e.key === 'Enter') kirim(); };
  }

  function minta(fn, args) {
    return fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args, kode: ambil('kode') || '' }),
      redirect: 'follow'
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function panggil(fn, args, ok, gagal, ulang) {
    minta(fn, args).then(function (res) {
      if (res.perluKode) {
        mintaKode(ulang, function (kode) {
          if (kode === null) { gagal(new Error('Kode petugas diperlukan.')); return; }
          simpan('kode', kode);
          panggil(fn, args, ok, gagal, true);
        });
        return;
      }
      if (res.apiError) { gagal(new Error(res.pesan)); return; }
      if (fn === 'getReferensi') simpan('ref', JSON.stringify(res.hasil));
      ok(res.hasil);
    }).catch(function (err) {
      if (fn === 'getReferensi') {
        var c = ambil('ref');
        if (c) { ok(JSON.parse(c)); return; }
      }
      gagal(err);
    });
  }

  function runner() {
    var ok = function () {}, gagal = function () {};
    var r = {
      withSuccessHandler: function (f) { ok = f; return r; },
      withFailureHandler: function (f) { gagal = f; return r; }
    };
    ['getReferensi', 'kirimLaporan', 'getDashboard'].forEach(function (fn) {
      r[fn] = function () { panggil(fn, Array.prototype.slice.call(arguments), ok, gagal, false); };
    });
    return r;
  }
  return { runner: runner };
})();

window.google = { script: {} };
Object.defineProperty(window.google.script, 'run', { get: PATEN_API.runner });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}

/* ===== Bantuan pasang aplikasi di HP ===== */
(function () {
  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var diDashboard = /\/dashboard\/?/.test(location.pathname);
  var dalamApl = /; wv\)|FBAN|FBAV|Instagram|Line\/|WhatsApp|TikTok|musical_ly/i.test(ua);
  var namaApl = diDashboard ? 'Dashboard PATEN' : 'PATEN (formulir petugas)';
  var alamat = location.origin + (diDashboard ? '/paten/dashboard/' : '/paten/');
  function keChrome(url) {
    var u = url.replace(/^https?:\/\//, '');
    return 'intent://' + u + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
  }
  if (diDashboard && /[?&]app=dash/.test(location.search)) { try { sessionStorage.setItem('patenDash', '1'); } catch (e) {} }
  var bendera = false; try { bendera = sessionStorage.getItem('patenDash') === '1'; } catch (e) {}

  function bilah(teks, tombol, aksi) {
    if (document.getElementById('patenPasang')) return;
    var d = document.createElement('div');
    d.id = 'patenPasang';
    d.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#0F5E63;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:14px/1.4 system-ui,sans-serif;display:flex;gap:10px;align-items:center');
    var t = document.createElement('div'); t.style.flex = '1'; t.textContent = teks; d.appendChild(t);
    if (tombol) {
      var b = document.createElement(typeof aksi === 'string' ? 'a' : 'button');
      b.textContent = tombol;
      b.setAttribute('style', 'background:#F08A24;color:#0F2E33;border:0;border-radius:10px;padding:9px 12px;font-weight:700;text-decoration:none;white-space:nowrap;font-size:14px');
      if (typeof aksi === 'string') b.href = aksi; else b.onclick = aksi;
      d.appendChild(b);
    }
    var x = document.createElement('button'); x.textContent = '×'; x.setAttribute('aria-label', 'Tutup');
    x.setAttribute('style', 'background:none;border:0;color:#fff;font-size:22px;line-height:1;padding:0 4px');
    x.onclick = function () { d.remove(); try { sessionStorage.setItem('patenTutup', '1'); } catch (e) {} };
    d.appendChild(x);
    document.body.appendChild(d);
  }
  function tampil(f) { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); }
  try { if (sessionStorage.getItem('patenTutup') === '1') return; } catch (e) {}

  if (standalone) {
    // Dashboard terbuka di dalam aplikasi formulir (bukan dari ikon dashboard)
    if (diDashboard && !bendera && android) {
      tampil(function () { bilah('Dashboard ini terbuka di dalam aplikasi formulir. Pasang Dashboard sebagai aplikasi sendiri:', 'Buka di Chrome', keChrome(alamat)); });
    }
    return;
  }
  if (dalamApl) {
    tampil(function () {
      if (android) bilah('Untuk memasang ' + namaApl + ' di HP, buka halaman ini di Chrome.', 'Buka di Chrome', keChrome(alamat));
      else bilah('Untuk memasang ' + namaApl + ', buka halaman ini di Safari (ketuk ⋯ › Buka di Safari).');
    });
    return;
  }
  if (ios) {
    tampil(function () { bilah('Pasang ' + namaApl + ': ketuk tombol Bagikan lalu "Tambahkan ke Layar Utama".'); });
    return;
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    var p = e;
    tampil(function () {
      bilah('Pasang ' + namaApl + ' di HP sebagai aplikasi.', 'Pasang', function () {
        p.prompt();
        p.userChoice.finally(function () { var d = document.getElementById('patenPasang'); if (d) d.remove(); });
      });
    });
  });
  window.addEventListener('appinstalled', function () { var d = document.getElementById('patenPasang'); if (d) d.remove(); });
})();
