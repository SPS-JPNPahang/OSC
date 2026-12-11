/**
 * ONE STOP CENTRE - Mod Penyelenggaraan (frontend sahaja)
 * Laman ditutup sehingga BUKA_SEMULA, kemudian dibuka secara automatik.
 */
(function () {
  // Tarikh & masa dibuka semula (waktu Malaysia, +08:00)
  const BUKA_SEMULA = new Date('2027-01-01T08:40:00+08:00');

  if (Date.now() >= BUKA_SEMULA.getTime()) return; // Sudah tamat penyelenggaraan

  // Kod akses selenggara (disemak di Apps Script, property MAINTENANCE_CODE)
  const GAS_URL = 'https://script.google.com/macros/s/AKfycbznhf3kCyoQHRFwk6QYtSSJ8VoCeb83bnu5U4OshYNTrp5N3_mYd1aCtpWCnCdnpCFcEg/exec';
  const KUNCI_AKSES = 'osc_akses_selenggara';
  try {
    if (localStorage.getItem(KUNCI_AKSES) === '1') return; // Browser ini sudah disahkan
  } catch (e) {}

  // Sembunyikan semua kandungan asal laman
  const style = document.createElement('style');
  style.textContent =
    'body > *:not(#maintenanceOverlay){display:none !important;}' +
    'html,body{overflow:hidden !important;}' +
    '.cd-box{background:#2563eb;color:#fff;border-radius:10px;padding:10px 4px;min-width:64px;flex:1;}' +
    '.cd-num{font-size:26px;font-weight:700;line-height:1.1;}' +
    '.cd-lbl{font-size:11px;opacity:.85;margin-top:4px;letter-spacing:.5px;}' +
    '@media (max-width:380px){.cd-num{font-size:20px;}.cd-box{min-width:54px;}}';
  document.documentElement.appendChild(style);

  function paparNotis() {
    if (document.getElementById('maintenanceOverlay')) return;
    const o = document.createElement('div');
    o.id = 'maintenanceOverlay';
    o.style.cssText =
      'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;' +
      'justify-content:center;padding:20px;background:#0f172a;font-family:Arial,sans-serif;';
    o.innerHTML =
      '<div style="background:#fff;max-width:480px;width:100%;border-radius:14px;' +
      'padding:32px 24px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3);">' +
        '<div style="font-size:48px;margin-bottom:12px;">🛠️</div>' +
        '<h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 12px;">' +
          'Sistem Dalam Proses Penyelenggaraan</h1>' +
        '<p style="font-size:15px;color:#475569;line-height:1.5;margin:0 0 20px;">' +
          'One Stop Centre SPS ditutup sementara bagi tujuan penyelenggaraan. ' +
          'Harap maaf atas sebarang kesulitan.</p>' +
        '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;' +
        'padding:14px;color:#1e3a8a;font-size:15px;">' +
          'Sistem akan dibuka semula pada<br>' +
          '<strong style="font-size:17px;">1 Januari 2027, 8:40 pagi</strong>' +
          '<div style="display:flex;gap:8px;justify-content:center;margin-top:14px;">' +
            '<div class="cd-box"><div class="cd-num" id="cdHari">0</div><div class="cd-lbl">HARI</div></div>' +
            '<div class="cd-box"><div class="cd-num" id="cdJam">00</div><div class="cd-lbl">JAM</div></div>' +
            '<div class="cd-box"><div class="cd-num" id="cdMinit">00</div><div class="cd-lbl">MINIT</div></div>' +
            '<div class="cd-box"><div class="cd-num" id="cdSaat">00</div><div class="cd-lbl">SAAT</div></div>' +
          '</div>' +
        '</div>' +
        '<form id="formKodAkses" style="margin-top:18px;display:flex;gap:8px;">' +
          '<input type="password" id="inputKodAkses" placeholder="Kod Akses" required ' +
          'style="flex:1;min-width:0;padding:11px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;">' +
          '<button type="submit" id="btnKodAkses" ' +
          'style="padding:11px 18px;border:none;border-radius:8px;background:#0f172a;color:#fff;font-weight:700;cursor:pointer;">Masuk</button>' +
        '</form>' +
        '<p id="ralatKodAkses" style="display:none;color:#dc2626;font-size:13px;margin:8px 0 0;"></p>' +
        '<p style="font-size:12px;color:#94a3b8;margin:20px 0 0;">' +
          'Sektor Pengurusan Sekolah<br>Jabatan Pendidikan Negeri Pahang</p>' +
      '</div>';
    document.body.appendChild(o);

    kemasKiniCountdown();
    setInterval(kemasKiniCountdown, 1000);

    document.getElementById('formKodAkses').addEventListener('submit', semakKodAkses);
  }

  function semakKodAkses(e) {
    e.preventDefault();
    const input = document.getElementById('inputKodAkses');
    const btn = document.getElementById('btnKodAkses');
    const ralat = document.getElementById('ralatKodAkses');

    btn.disabled = true;
    btn.textContent = '...';
    ralat.style.display = 'none';

    fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'maintenance', password: input.value.trim() })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.success) {
          try { localStorage.setItem(KUNCI_AKSES, '1'); } catch (err) {}
          location.reload();
        } else {
          ralat.textContent = 'Kod akses salah.';
          ralat.style.display = 'block';
          btn.disabled = false;
          btn.textContent = 'Masuk';
          input.select();
        }
      })
      .catch(function () {
        ralat.textContent = 'Tidak dapat menghubungi pelayan. Sila cuba lagi.';
        ralat.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'Masuk';
      });
  }

  function duaDigit(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function kemasKiniCountdown() {
    const baki = BUKA_SEMULA.getTime() - Date.now();

    // Bila tiba masa buka, muat semula laman secara automatik
    if (baki <= 0) {
      location.reload();
      return;
    }

    const jumlahSaat = Math.floor(baki / 1000);
    const hari = Math.floor(jumlahSaat / 86400);
    const jam = Math.floor((jumlahSaat % 86400) / 3600);
    const minit = Math.floor((jumlahSaat % 3600) / 60);
    const saat = jumlahSaat % 60;

    document.getElementById('cdHari').textContent = hari;
    document.getElementById('cdJam').textContent = duaDigit(jam);
    document.getElementById('cdMinit').textContent = duaDigit(minit);
    document.getElementById('cdSaat').textContent = duaDigit(saat);
  }

  if (document.body) paparNotis();
  else document.addEventListener('DOMContentLoaded', paparNotis);
})();
