/**
 * ============================================
 * ONE STOP CENTRE - Mod Penyelenggaraan + permainan CAP AYAM
 * Tukar 2 tetapan di bawah sahaja.
 * OFF (false) atau tarikh buka sudah tiba = tiada apa-apa berlaku.
 * Kod A (akses diri) & Kod B (batal untuk semua) disemak di Apps Script
 * (Script Properties: KOD_A, KOD_B). Ranking disimpan dalam RANKING.
 * ============================================
 */
(function () {

  // ====== TETAPAN ======
  const SELENGGARA  = true;                          // true = tutup, false = buka
  const BUKA_SEMULA = '2027-01-01T08:40:00+08:00';   // tarikh & masa buka automatik
  // =====================

  const GAS_URL = 'https://script.google.com/macros/s/AKfycbznhf3kCyoQHRFwk6QYtSSJ8VoCeb83bnu5U4OshYNTrp5N3_mYd1aCtpWCnCdnpCFcEg/exec';
  const SESI = BUKA_SEMULA;               // kod A/B dan ranking terikat pada tarikh ini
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
  let ranking = [];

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
      '.mt-wrap{width:100%;max-width:900px;margin:auto;background:#0f1a33;border-radius:26px;padding:16px;display:grid;grid-template-columns:1.6fr 1fr;gap:14px}' +
      '.mt-bx{background:#1b2a4d;border-radius:22px;padding:20px;position:relative;overflow:hidden}' +
      '.mt-big{grid-column:1/3;padding:0}' +
      '.mt-rk{grid-column:2;grid-row:2 / span 2}' +
      '#mtGame{width:100%;display:block;cursor:pointer;image-rendering:pixelated;outline:none;touch-action:manipulation}' +
      '.mt-tag{font-size:11px;color:#9fb0d9;letter-spacing:1px}' +
      '.mt-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff6b6b;margin-right:7px;animation:mtPulse 1.2s infinite}' +
      '@keyframes mtPulse{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(255,107,107,.6)}50%{opacity:.5;box-shadow:0 0 0 6px rgba(255,107,107,0)}}' +
      '.mt-tajuk{font-size:21px;font-weight:700;margin:10px 0 0;line-height:1.35;color:#fff}' +
      '.mt-ayat{font-size:14px;color:#9fb0d9;margin:8px 0 0;line-height:1.6}' +
      '.mt-buka{font-size:12px;color:#ffd86b;margin-top:12px}' +
      '.mt-cd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center}' +
      '.mt-cd div{background:#26386a;border-radius:14px;padding:10px 0}' +
      '.mt-cd b{display:block;font-size:22px;font-weight:700;color:#ffd86b;line-height:1.2}' +
      '.mt-cd span{font-size:10px;color:#9fb0d9;letter-spacing:1.5px}' +
      '.mt-ls{display:flex;gap:8px;align-items:center;margin-top:14px}' +
      '.mt-lbl{font-size:13px;color:#9fb0d9;white-space:nowrap}' +
      '#mtForm{display:flex;gap:8px;flex:1;margin:0}' +
      '#mtKod{flex:1;min-width:0;height:40px;border-radius:14px;border:2px solid transparent;background:#26386a;color:#fff;padding:0 14px;font-size:14px;outline:none;font-family:inherit}' +
      '#mtKod:focus{border-color:#ffd86b}' +
      '.mt-btn{height:40px;padding:0 18px;border-radius:14px;border:none;background:#ffd86b;color:#0f1a33;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer;' +
        'box-shadow:0 5px 0 #c9a23a;transition:transform .1s,box-shadow .1s}' +
      '.mt-btn:active{transform:translateY(5px);box-shadow:0 0 0 #c9a23a}' +
      '.mt-btn:disabled{opacity:.7;cursor:wait}' +
      '.mt-btn2{background:#26386a;color:#9fb0d9;box-shadow:0 5px 0 #18244a}' +
      '.mt-btn2:active{box-shadow:0 0 0 #18244a}' +
      '#mtMsg{font-size:12px;min-height:16px;margin-top:8px;color:#ff8a8a}' +
      // SKOR CAP AYAM
      '.mt-rk h3{margin:0 0 14px;font-size:12px;color:#ffd86b;letter-spacing:1px;font-family:"Press Start 2P",monospace;font-weight:400;line-height:1.6}' +
      '.mt-row{display:grid;grid-template-columns:24px 1fr auto;align-items:center;gap:8px;padding:9px 10px;border-radius:12px;font-size:11px;font-family:"Press Start 2P",monospace;background:#26386a;color:#c9d3ee}' +
      '.mt-row+.mt-row{margin-top:6px}' +
      '.mt-r1{background:#3a3418;color:#ffd86b}.mt-r2{background:#2b3557;color:#dfe6f7}.mt-r3{background:#3a2b2b;color:#f2b48a}' +
      '.mt-row.kosong{opacity:.45}' +
      '.mt-row.saya{outline:2px solid #ffd86b;animation:mtKelip 1s 6}' +
      '@keyframes mtKelip{50%{outline-color:transparent}}' +
      '.mt-rknota{font-size:11px;color:#9fb0d9;margin-top:12px;text-align:center}' +
      // Isi nama (rekod baru)
      '#mtRekod{position:absolute;inset:0;background:rgba(15,26,51,.94);display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px}' +
      '#mtRekod.buka{display:flex}' +
      '.mt-px{font-family:"Press Start 2P",monospace}' +
      '.mt-slot{position:relative;display:inline-flex;gap:5px;margin:10px 0 6px;cursor:text}' +
      '.mt-slot span{width:28px;height:34px;border-radius:8px;background:#26386a;display:flex;align-items:center;justify-content:center;color:#ffd86b;font-size:13px;font-family:"Press Start 2P",monospace}' +
      '.mt-slot span.cur{outline:2px solid #ffd86b;animation:mtKelip 1s infinite}' +
      '#mtNama{position:absolute;inset:0;opacity:0;width:100%;height:100%;font-size:16px;border:none;background:transparent;color:transparent}' +
      '#mtRekodMsg{font-size:11px;min-height:14px;color:#ff8a8a;margin-top:6px}' +
      '@media (max-width:640px){.mt-wrap{grid-template-columns:1fr;padding:12px;gap:10px}.mt-big,.mt-rk{grid-column:1;grid-row:auto}' +
        '.mt-cd b{font-size:19px}.mt-tajuk{font-size:18px}.mt-ls{flex-wrap:wrap}.mt-slot span{width:24px;height:30px;font-size:11px}#mtRekod .mt-btn{height:34px}#mtRekodSkor{font-size:16px !important;margin-top:4px !important}.mt-slot{margin:6px 0 4px}}';
    document.head.appendChild(gaya);

    const o = document.createElement('div');
    o.id = 'maintenanceOverlay';
    o.innerHTML =
      '<div class="mt-wrap">' +
        '<div class="mt-bx mt-big">' +
          '<canvas id="mtGame" width="600" height="170" tabindex="0" aria-label="Permainan CAP AYAM. Klik atau tekan Space untuk lompat"></canvas>' +
          '<div id="mtRekod">' +
            '<div class="mt-px" style="font-size:12px;color:#ffd86b">REKOD BARU!</div>' +
            '<div class="mt-px" id="mtRekodSkor" style="font-size:20px;margin-top:8px;color:#fff">00000</div>' +
            '<div id="mtRekodTempat" style="font-size:12px;color:#9fb0d9;margin-top:6px"></div>' +
            '<label class="mt-slot" id="mtSlot"><input id="mtNama" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Nama anda, 3 hingga 7 aksara"></label>' +
            '<div style="font-size:10px;color:#9fb0d9">3 hingga 7 aksara · A–Z dan 0–9 sahaja</div>' +
            '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="mt-btn" id="mtHantar">Hantar</button><button type="button" class="mt-btn mt-btn2" id="mtLangkau">Langkau</button></div>' +
            '<div id="mtRekodMsg"></div>' +
          '</div>' +
        '</div>' +
        '<div class="mt-bx">' +
          '<div class="mt-tag"><span class="mt-dot"></span>SEDANG DISELENGGARA</div>' +
          '<div class="mt-tajuk">Jangan risau, bukan internet anda yang rosak.</div>' +
          '<div class="mt-ayat">OSC sedang ditambah baik. Jom lompat dengan ayam sementara menunggu.</div>' +
          '<div class="mt-buka">Dibuka semula: ' + tarikhPaparan() + '</div>' +
        '</div>' +
        '<div class="mt-bx mt-rk"><h3>SKOR CAP AYAM</h3><div id="mtRank"></div>' +
          '<div class="mt-rknota">Pecahkan rekod untuk masuk carta!</div></div>' +
        '<div class="mt-bx">' +
          '<div class="mt-cd">' +
            '<div><b id="mtH">0</b><span>HARI</span></div>' +
            '<div><b id="mtJ">00</b><span>JAM</span></div>' +
            '<div><b id="mtM">00</b><span>MINIT</span></div>' +
            '<div><b id="mtS">00</b><span>SAAT</span></div>' +
          '</div>' +
          '<div class="mt-ls"><span class="mt-lbl">Ada Lesen?</span>' +
            '<form id="mtForm" autocomplete="off">' +
              '<input type="password" id="mtKod" placeholder="Kod" required>' +
              '<button type="submit" class="mt-btn" id="mtBtn">Masuk</button>' +
            '</form>' +
          '</div>' +
          '<div id="mtMsg"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(o);

    // Kotak aksara nama
    const slot = document.getElementById('mtSlot');
    for (let i = 0; i < 7; i++) slot.insertBefore(document.createElement('span'), slot.firstChild);

    document.getElementById('mtForm').addEventListener('submit', hantarKod);
    paparRanking(null);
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

  // ====== PANGGIL APPS SCRIPT ======
  function panggil(data) {
    return fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); });
  }

  // ====== KOD A / KOD B ======
  function hantarKod(e) {
    e.preventDefault();
    const input = document.getElementById('mtKod');
    const btn = document.getElementById('mtBtn');
    const msg = document.getElementById('mtMsg');
    btn.disabled = true;
    btn.textContent = '...';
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

  // ====== SKOR CAP AYAM ======
  function paparRanking(namaBaru, skorBaru) {
    const box = document.getElementById('mtRank');
    if (!box) return;
    box.innerHTML = '';
    let ditanda = false;
    for (let i = 0; i < 5; i++) {
      const r = ranking[i];
      const row = document.createElement('div');
      row.className = 'mt-row' + (i < 3 ? ' mt-r' + (i + 1) : '') + (r ? '' : ' kosong');
      if (r && !ditanda && r.n === namaBaru && r.s === skorBaru) { row.className += ' saya'; ditanda = true; }
      const a = document.createElement('span'); a.textContent = i + 1;
      const b = document.createElement('span'); b.textContent = r ? r.n : '---';
      const c = document.createElement('span'); c.textContent = r ? ('0000' + r.s).slice(-5) : '-----';
      row.appendChild(a); row.appendChild(b); row.appendChild(c);
      box.appendChild(row);
    }
  }

  function muatRanking() {
    panggil({ action: 'rankingSenarai', sesi: SESI })
      .then(function (r) { if (r && r.ok) { ranking = r.senarai || []; paparRanking(null); } })
      .catch(function () {});
  }

  function layak(skor) {
    if (skor <= 0) return false;
    if (ranking.length < 5) return true;
    return skor > ranking[ranking.length - 1].s;
  }

  function tempatJangkaan(skor) {
    let t = 1;
    ranking.forEach(function (r) { if (r.s >= skor) t++; });
    return t;
  }

  // ====== PERMAINAN CAP AYAM ======
  function mulaPermainan() {
    const cv = document.getElementById('mtGame');
    if (window.innerWidth < 640) { cv.width = 380; cv.height = 260; }   // telefon: kawasan main lebih tinggi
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

    // Semua kelajuan ikut MASA SEBENAR (sesaat), sama laju di semua skrin
    const MATA_SESAAT = 9, LAJU_ASAS = 300, GRAVITI = 3240, LOMPAT = 720;
    let by = 0, vy = 0, hal = [], masa = 0, mata = 0, rekod = 0, laju = LAJU_ASAS;
    let main = false, tamat = false, tunggu = false, token = null, akhir = 0;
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
      const t = masa * 60;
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
      const jalan = masa * laju;
      for (let i = 0; i < 14; i++) { const x = ((i * 53 - jalan) % W + W) % W; c.fillRect(x, gy + 7 + (i % 3) * 5, (i % 2) + 3, 2); }
      const kaki = (Math.floor(t / 5) % 2 && by === 0) ? KAKI1 : KAKI2;
      lukis(AYAM.concat(kaki), 40, gy - 13 * S - by, WA, true);
      hal.forEach(function (o) { lukis(o.a, o.x, gy - o.a.length * S, WO); });
      c.fillStyle = '#ffd86b'; c.font = '10px "Press Start 2P", monospace'; c.textAlign = 'right';
      c.fillText('HI ' + ('0000' + Math.floor(rekod)).slice(-5) + '  ' + ('0000' + Math.floor(mata)).slice(-5), W - 10, 18);
      if (!main && !tunggu) {
        c.textAlign = 'center';
        c.font = '14px "Press Start 2P", monospace';
        c.fillText(tamat ? 'CAP AYAM - TAMAT' : 'CAP AYAM', W / 2, H / 2 - 20);
        c.font = '9px "Press Start 2P", monospace';
        c.fillText(tamat ? 'KLIK / SPACE MAIN LAGI' : 'KLIK / SPACE UNTUK MULA', W / 2, H / 2 + 4);
      }
    }

    function langkah(kini) {
      if (dibuka) return;
      const dt = Math.min(0.05, (kini - (akhir || kini)) / 1000);  // saat sejak frame lepas
      akhir = kini;
      masa += dt;
      if (main) {
        mata += MATA_SESAAT * dt;
        laju = LAJU_ASAS + mata * 0.5;
        vy -= GRAVITI * dt; by = Math.max(0, by + vy * dt); if (by === 0 && vy < 0) vy = 0;
        if (!hal.length || hal[hal.length - 1].x < W - 220 - Math.random() * 200) {
          if (Math.random() < 1 - Math.pow(0.965, dt * 60)) hal.push({ x: W + 20, a: Math.random() < 0.6 ? KON : PAGAR });
        }
        hal.forEach(function (o) { o.x -= laju * dt; });
        hal = hal.filter(function (o) { return o.x > -40; });
        hal.forEach(function (o) {
          const w = o.a[0].length * S, h = o.a.length * S;
          if (main && o.x < 40 + 13 * S - 4 && o.x + w > 44 && by < h - 2) kalah();
        });
      }
      frame();
      requestAnimationFrame(langkah);
    }

    function mula() {
      main = true; tamat = false; hal = []; mata = 0; by = 0; vy = 0; token = null;
      panggil({ action: 'rankingMula', sesi: SESI })
        .then(function (r) { if (r && r.ok) token = r.token; })
        .catch(function () {});
    }

    function kalah() {
      main = false; tamat = true;
      rekod = Math.max(rekod, mata);
      const skor = Math.floor(mata);
      if (token && layak(skor)) bukaRekod(skor, token);
    }

    function lompat() {
      if (tunggu) return;
      if (!main) { mula(); return; }
      if (by === 0) vy = LOMPAT;
    }

    // ---- Isi nama bila layak ----
    const panel = document.getElementById('mtRekod');
    const inNama = document.getElementById('mtNama');
    const slot = document.getElementById('mtSlot');
    const msgR = document.getElementById('mtRekodMsg');
    const btnH = document.getElementById('mtHantar');
    let skorR = 0, tokenR = null;

    function kemasSlot() {
      inNama.value = inNama.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
      const kotak = slot.querySelectorAll('span');
      kotak.forEach(function (k, i) {
        k.textContent = inNama.value[i] || '';
        k.className = (i === inNama.value.length) ? 'cur' : '';
      });
      msgR.textContent = '';
    }

    function bukaRekod(skor, tok) {
      skorR = skor; tokenR = tok; tunggu = true;
      document.getElementById('mtRekodSkor').textContent = ('0000' + skor).slice(-5);
      document.getElementById('mtRekodTempat').textContent = 'Anda layak ke tempat ke-' + tempatJangkaan(skor) + ' SKOR CAP AYAM';
      inNama.value = baca('osc_nama') || '';
      kemasSlot();
      btnH.disabled = false; btnH.textContent = 'Hantar';
      panel.classList.add('buka');
      setTimeout(function () { inNama.focus(); }, 50);
    }

    function tutupRekod() {
      panel.classList.remove('buka');
      tunggu = false;
      cv.focus();
    }

    inNama.addEventListener('input', kemasSlot);
    inNama.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); btnH.click(); } });
    document.getElementById('mtLangkau').addEventListener('click', tutupRekod);

    btnH.addEventListener('click', function () {
      const nama = inNama.value;
      if (!/^[A-Z0-9]{3,7}$/.test(nama)) { msgR.textContent = 'Nama mesti 3 hingga 7 aksara.'; inNama.focus(); return; }
      btnH.disabled = true; btnH.textContent = '...';
      panggil({ action: 'rankingHantar', sesi: SESI, nama: nama, skor: skorR, token: tokenR })
        .then(function (r) {
          if (r && r.ok) {
            tulis('osc_nama', nama);
            ranking = r.senarai || [];
            paparRanking(nama, skorR);
            tutupRekod();
            return;
          }
          msgR.textContent = (r && r.message) || 'Gagal dihantar.';
          btnH.disabled = false; btnH.textContent = 'Hantar';
        })
        .catch(function () {
          msgR.textContent = 'Tidak dapat menghubungi pelayan. Sila cuba lagi.';
          btnH.disabled = false; btnH.textContent = 'Hantar';
        });
    });

    // ---- Kawalan ----
    cv.addEventListener('click', lompat);
    document.addEventListener('keydown', function (e) {
      if (dibuka) return;
      const id = document.activeElement && document.activeElement.id;
      if (id === 'mtKod' || id === 'mtNama') return;   // sedang menaip
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); lompat(); }
    });
    if (document.fonts) document.fonts.ready.then(frame);
    requestAnimationFrame(langkah);
  }

  if (document.body) paparNotis();
  else document.addEventListener('DOMContentLoaded', paparNotis);

  // Semak sekali: adakah Kod B sudah digunakan? Kemudian muat ranking.
  panggil({ action: 'semakSelenggara', sesi: SESI })
    .then(function (r) { if (r && r.batal) { tulis('osc_batal', SESI); bukaLaman(); } })
    .catch(function () {});
  muatRanking();
})();
