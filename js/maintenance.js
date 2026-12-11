/**
 * ============================================
 * ONE STOP CENTRE - Mod Penyelenggaraan
 * Tukar 2 tetapan di bawah sahaja.
 * OFF (false) atau tarikh buka sudah tiba = tiada apa-apa berlaku.
 * Kod A (akses diri) & Kod B (batal untuk semua) disemak di Apps Script
 * (Script Properties: KOD_A, KOD_B).
 * ============================================
 */
(function () {

  // ====== TETAPAN ======
  const SELENGGARA  = true;                          // true = tutup, false = buka
  const BUKA_SEMULA = '2027-01-01T08:40:00+08:00';   // tarikh & masa buka automatik
  // =====================

  const GAS_URL = 'https://script.google.com/macros/s/AKfycbznhf3kCyoQHRFwk6QYtSSJ8VoCeb83bnu5U4OshYNTrp5N3_mYd1aCtpWCnCdnpCFcEg/exec';
  const SESI = BUKA_SEMULA;               // kod A/B terikat pada tarikh ini
  const T_BUKA = new Date(BUKA_SEMULA).getTime();

  function baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function tulis(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  if (!SELENGGARA || Date.now() >= T_BUKA) return;
  if (baca('osc_lesen') === SESI || baca('osc_batal') === SESI) return;

  // Sembunyikan laman asal serta-merta
  const sorok = document.createElement('style');
  sorok.id = 'mtHide';
  sorok.textContent = 'body > *:not(#maintenanceOverlay){display:none !important;} html,body{overflow:hidden !important;}';
  document.documentElement.appendChild(sorok);

  // Fon piksel untuk permainan
  const fon = document.createElement('link');
  fon.rel = 'stylesheet';
  fon.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Poppins:wght@400;600;700&display=swap';
  document.documentElement.appendChild(fon);

  let dibuka = false;
  let pemasa = null;

  function tarikhPaparan() {
    const d = new Date(T_BUKA);
    const bulan = ['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
    const opt = { timeZone: 'Asia/Kuala_Lumpur', hour12: false };
    const hari = Number(d.toLocaleString('en-GB', Object.assign({ day: 'numeric' }, opt)));
    const bln = Number(d.toLocaleString('en-GB', Object.assign({ month: 'numeric' }, opt))) - 1;
    const thn = d.toLocaleString('en-GB', Object.assign({ year: 'numeric' }, opt));
    const jam = Number(d.toLocaleString('en-GB', Object.assign({ hour: 'numeric' }, opt)));
    const min = d.toLocaleString('en-GB', Object.assign({ minute: '2-digit' }, opt)).padStart(2, '0');
    const waktu = jam < 12 ? 'pagi' : (jam < 14 ? 'tengah hari' : (jam < 19 ? 'petang' : 'malam'));
    const j12 = jam % 12 === 0 ? 12 : jam % 12;
    return hari + ' ' + bulan[bln] + ' ' + thn + ', ' + j12 + ':' + min + ' ' + waktu;
  }

  function paparNotis() {
    if (dibuka || document.getElementById('maintenanceOverlay')) return;

    const gaya = document.createElement('style');
    gaya.id = 'mtStyle';
    gaya.textContent =
      '#maintenanceOverlay{position:fixed;inset:0;z-index:2147483647;background:#0b1328;overflow-y:auto;' +
        'display:flex;align-items:center;justify-content:center;padding:20px;font-family:Poppins,Arial,sans-serif;color:#e8ecf7}' +
      '#maintenanceOverlay *{box-sizing:border-box}' +
      '.mt-wrap{width:100%;max-width:860px;background:#0f1a33;border-radius:26px;padding:16px;display:grid;grid-template-columns:2fr 1fr;gap:14px}' +
      '.mt-bx{background:#1b2a4d;border-radius:22px;padding:20px;position:relative;overflow:hidden}' +
      '.mt-big{grid-column:1/3;padding:0}' +
      '.mt-full{grid-column:1/3}' +
      '#mtGame{width:100%;display:block;cursor:pointer;image-rendering:pixelated;outline:none;touch-action:manipulation}' +
      '.mt-tag{font-size:11px;color:#9fb0d9;letter-spacing:1px}' +
      '.mt-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff6b6b;margin-right:7px;animation:mtPulse 1.2s infinite}' +
      '@keyframes mtPulse{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(255,107,107,.6)}50%{opacity:.5;box-shadow:0 0 0 6px rgba(255,107,107,0)}}' +
      '.mt-tajuk{font-size:21px;font-weight:700;margin:10px 0 0;line-height:1.35;color:#fff}' +
      '.mt-ayat{font-size:14px;color:#9fb0d9;margin:8px 0 0;line-height:1.6}' +
      '.mt-buka{font-size:12px;color:#ffd86b;margin-top:12px}' +
      '.mt-cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center}' +
      '.mt-cd div{background:#26386a;border-radius:16px;padding:12px 0}' +
      '.mt-cd b{display:block;font-size:24px;font-weight:700;color:#ffd86b;line-height:1.2}' +
      '.mt-cd span{font-size:10px;color:#9fb0d9;letter-spacing:1.5px}' +
      '.mt-lbl{font-size:13px;color:#9fb0d9}' +
      '#mtKod{width:100%;height:40px;border-radius:14px;border:2px solid transparent;background:#26386a;color:#fff;padding:0 14px;font-size:14px;margin:10px 0;outline:none;font-family:inherit}' +
      '#mtKod:focus{border-color:#ffd86b}' +
      '#mtBtn{width:100%;height:40px;border-radius:14px;border:none;background:#ffd86b;color:#0f1a33;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer;' +
        'box-shadow:0 5px 0 #c9a23a;transition:transform .1s,box-shadow .1s}' +
      '#mtBtn:active{transform:translateY(5px);box-shadow:0 0 0 #c9a23a}' +
      '#mtBtn:disabled{opacity:.7;cursor:wait}' +
      '#mtMsg{font-size:12px;min-height:16px;margin-top:8px;color:#ff8a8a}' +
      '@media (max-width:640px){.mt-wrap{grid-template-columns:1fr;padding:12px;gap:10px}.mt-big,.mt-full{grid-column:1}' +
        '.mt-cd b{font-size:20px}.mt-tajuk{font-size:18px}}';
    document.head.appendChild(gaya);

    const o = document.createElement('div');
    o.id = 'maintenanceOverlay';
    o.innerHTML =
      '<div class="mt-wrap">' +
        '<div class="mt-bx mt-big"><canvas id="mtGame" width="600" height="170" tabindex="0" aria-label="Permainan ayam. Klik atau tekan Space untuk lompat"></canvas></div>' +
        '<div class="mt-bx">' +
          '<div class="mt-tag"><span class="mt-dot"></span>SEDANG DISELENGGARA</div>' +
          '<div class="mt-tajuk">Jangan risau, bukan internet anda yang rosak.</div>' +
          '<div class="mt-ayat">OSC sedang ditambah baik. Jom lompat dengan ayam sementara menunggu.</div>' +
          '<div class="mt-buka">Dibuka semula: ' + tarikhPaparan() + '</div>' +
        '</div>' +
        '<div class="mt-bx">' +
          '<div class="mt-lbl">Ada Lesen?</div>' +
          '<form id="mtForm" autocomplete="off">' +
            '<input type="password" id="mtKod" placeholder="Kod" required>' +
            '<button type="submit" id="mtBtn">Masuk</button>' +
          '</form>' +
          '<div id="mtMsg"></div>' +
        '</div>' +
        '<div class="mt-bx mt-full"><div class="mt-cd">' +
          '<div><b id="mtH">0</b><span>HARI</span></div>' +
          '<div><b id="mtJ">00</b><span>JAM</span></div>' +
          '<div><b id="mtM">00</b><span>MINIT</span></div>' +
          '<div><b id="mtS">00</b><span>SAAT</span></div>' +
        '</div></div>' +
      '</div>';
    document.body.appendChild(o);

    document.getElementById('mtForm').addEventListener('submit', hantarKod);
    kiraUndur();
    pemasa = setInterval(kiraUndur, 1000);
    mulaPermainan();
  }

  // ====== COUNTDOWN ======
  function d2(n) { return n < 10 ? '0' + n : String(n); }
  function kiraUndur() {
    const baki = T_BUKA - Date.now();
    if (baki <= 0) { clearInterval(pemasa); location.reload(); return; }
    const s = Math.floor(baki / 1000);
    document.getElementById('mtH').textContent = Math.floor(s / 86400);
    document.getElementById('mtJ').textContent = d2(Math.floor((s % 86400) / 3600));
    document.getElementById('mtM').textContent = d2(Math.floor((s % 3600) / 60));
    document.getElementById('mtS').textContent = d2(s % 60);
  }

  // ====== KOD A / KOD B ======
  function panggil(data) {
    return fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); });
  }

  function hantarKod(e) {
    e.preventDefault();
    const input = document.getElementById('mtKod');
    const btn = document.getElementById('mtBtn');
    const msg = document.getElementById('mtMsg');
    btn.disabled = true;
    btn.textContent = 'Menyemak...';
    msg.textContent = '';

    panggil({ action: 'kodSelenggara', kod: input.value.trim(), sesi: SESI })
      .then(function (r) {
        if (r && r.ok) {
          tulis(r.jenis === 'B' ? 'osc_batal' : 'osc_lesen', SESI);
          msg.style.color = '#7ee2b8';
          msg.textContent = r.jenis === 'B' ? 'Selenggara dibatalkan untuk semua.' : 'Lesen sah. Selamat datang!';
          setTimeout(bukaLaman, 700);
          return;
        }
        msg.style.color = '#ff8a8a';
        msg.textContent = 'Lesen tidak sah.';
        btn.disabled = false;
        btn.textContent = 'Masuk';
        input.select();
      })
      .catch(function () {
        msg.style.color = '#ff8a8a';
        msg.textContent = 'Tidak dapat menghubungi pelayan. Sila cuba lagi.';
        btn.disabled = false;
        btn.textContent = 'Masuk';
      });
  }

  function bukaLaman() {
    dibuka = true;
    clearInterval(pemasa);
    ['maintenanceOverlay', 'mtStyle', 'mtHide'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
  }

  // ====== PERMAINAN AYAM ======
  function mulaPermainan() {
    const cv = document.getElementById('mtGame');
    if (window.innerWidth < 640) cv.width = 380;   // telefon: kawasan main lebih tinggi
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height, S = 3, gy = H - 24;
    const AYAM = ['....rr........', '...rrr........', '..xxxx........', '.xxkxx........', 'yxxxxx........',
      '.xxxxx....x...', '..xxxxxxxxxx..', '..xxxxxxxxxxx.', '..xxxxxxxxxx..', '...xxxxxxxx...', '....xxxxxx....'];
    const KAKI1 = ['.....y..y.....', '....yy..yy....'];
    const KAKI2 = ['......y.y.....', '.....y...y....'];
    const KON = ['...o...', '..ooo..', '..w.w..', '.ooooo.', '.w...w.', 'ooooooo'];
    const PAGAR = ['o..o..o', 'ooooooo', 'o..o..o', 'o..o..o', 'ooooooo', 'o..o..o'];
    const WA = { x: '#f4f6ff', k: '#1b2a4d', r: '#ff6b6b', y: '#ffd86b' };
    const WO = { o: '#ffd86b', w: '#1b2a4d' };
    let by = 0, vy = 0, hal = [], t = 0, mata = 0, rekod = 0, main = false, tamat = false, laju = 5;
    const awan = [[80, 34], [300, 24], [470, 44]];
    const bintang = [];
    for (let i = 0; i < 40; i++) bintang.push([Math.random() * W, Math.random() * (gy - 40), Math.random() * 6]);

    function lukis(a, x, y, map, terbalik) {
      for (let r = 0; r < a.length; r++) for (let k = 0; k < a[r].length; k++) {
        const w = map[a[r][k]];
        if (w) { c.fillStyle = w; c.fillRect(x + (terbalik ? a[r].length - 1 - k : k) * S, y + r * S, S, S); }
      }
    }

    function frame() {
      c.fillStyle = '#1b2a4d'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff7d6'; c.beginPath(); c.arc(W - 70, 42, 18, 0, 7); c.fill();
      c.fillStyle = '#1b2a4d'; c.beginPath(); c.arc(W - 62, 36, 16, 0, 7); c.fill();
      bintang.forEach(function (s) {
        c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin((t + s[2] * 20) / 25));
        c.fillStyle = '#fff'; c.fillRect(s[0], s[1], 2, 2);
      });
      c.globalAlpha = 1;
      c.fillStyle = '#26386a';
      awan.forEach(function (k) {
        const x = ((k[0] - t * 0.6) % (W + 80) + W + 80) % (W + 80) - 40;
        c.fillRect(x, k[1], 34, 6); c.fillRect(x + 8, k[1] - 6, 18, 6);
      });
      c.fillStyle = '#9fb0d9'; c.fillRect(0, gy, W, 2);
      for (let i = 0; i < 14; i++) { const x = ((i * 53 - t * laju) % W + W) % W; c.fillRect(x, gy + 7 + (i % 3) * 5, (i % 2) + 3, 2); }
      const kaki = (Math.floor(t / 5) % 2 && by === 0) ? KAKI1 : KAKI2;
      lukis(AYAM.concat(kaki), 40, gy - 13 * S - by, WA, true);
      hal.forEach(function (o) { lukis(o.a, o.x, gy - o.a.length * S, WO); });
      c.fillStyle = '#ffd86b'; c.font = '10px "Press Start 2P", monospace'; c.textAlign = 'right';
      c.fillText('HI ' + ('0000' + Math.floor(rekod)).slice(-5) + '  ' + ('0000' + Math.floor(mata)).slice(-5), W - 10, 18);
      if (!main) { c.textAlign = 'center'; c.fillText(tamat ? 'TAMAT - KLIK MAIN LAGI' : 'KLIK / SPACE UNTUK MULA', W / 2, H / 2 - 6); }
    }

    function langkah() {
      if (dibuka) return;
      t++;
      if (main) {
        mata += 0.15; laju = 5 + mata / 120;
        vy -= 0.9; by = Math.max(0, by + vy); if (by === 0) vy = 0;
        if (!hal.length || hal[hal.length - 1].x < W - 220 - Math.random() * 200) {
          if (Math.random() < 0.035) hal.push({ x: W + 20, a: Math.random() < 0.6 ? KON : PAGAR });
        }
        hal.forEach(function (o) { o.x -= laju; });
        hal = hal.filter(function (o) { return o.x > -40; });
        hal.forEach(function (o) {
          const w = o.a[0].length * S, h = o.a.length * S;
          if (o.x < 40 + 13 * S - 4 && o.x + w > 44 && by < h - 2) { main = false; tamat = true; rekod = Math.max(rekod, mata); }
        });
      }
      frame();
      requestAnimationFrame(langkah);
    }

    function lompat() {
      if (!main) { main = true; tamat = false; hal = []; mata = 0; by = 0; vy = 0; return; }
      if (by === 0) vy = 12;
    }

    cv.addEventListener('click', lompat);
    document.addEventListener('keydown', function (e) {
      if (dibuka) return;
      if (document.activeElement && document.activeElement.id === 'mtKod') return; // sedang taip kod
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); lompat(); }
    });
    if (document.fonts) document.fonts.ready.then(frame);
    langkah();
  }

  if (document.body) paparNotis();
  else document.addEventListener('DOMContentLoaded', paparNotis);

  // Semak sekali: adakah Kod B sudah digunakan?
  panggil({ action: 'semakSelenggara', sesi: SESI })
    .then(function (r) { if (r && r.batal) { tulis('osc_batal', SESI); bukaLaman(); } })
    .catch(function () {});
})();
