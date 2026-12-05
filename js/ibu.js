/* Aplikasi Ibu: pengingat, konfirmasi pemakaian alat, pesan dari bidan, panduan.
   Prinsip: ibu TIDAK melihat skor risiko, D, atau CUSUM. Yang membaca hasil adalah bidan. */
(function () {
  const PP = window.PP, I = PP.icon, esc = PP.esc;

  const GEJALA = [
    { t: 'Sakit kepala berat yang tidak hilang', berat: true },
    { t: 'Pandangan kabur atau berkunang-kunang', berat: true },
    { t: 'Nyeri ulu hati atau perut kanan atas', berat: true },
    { t: 'Bengkak mendadak di wajah, tangan, atau kaki', berat: true },
    { t: 'Sesak napas', berat: true },
    { t: 'Gerakan janin berkurang', berat: true },
    { t: 'Mual atau badan terasa tidak enak', berat: false },
  ];

  PP.IbuApp = function (root, opts) {
    opts = opts || {};
    const ui = { route: 'home', sheet: null, banner: null, chk: [false, false, false], size: 'sm' };
    root.classList.add('app-ibu');

    const S = () => PP.store.get();
    const me = () => S().patients.find((p) => p.id === S().ibuId);
    const nama = () => me().nama.split(' ')[0];

    function sapaan() {
      const h = new Date().getHours();
      return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
    }

    /* ---------- Bagian layar ---------- */
    function topbar() {
      const p = me();
      return `<header class="i-top">
        <div class="brand-sm">${I('pulse', 20)}<span>PrePulse</span></div><span class="i-date">${PP.fmtDay(PP.today(S()), true)}</span>
        <div class="i-top-r">
          <button type="button" class="icon-btn" data-act="go" data-to="pesan" aria-label="Pesan dari bidan">${I('bell', 22)}${p.unreadIbu ? `<span class="badge">${p.unreadIbu}</span>` : ''}</button>
          <button type="button" class="avatar sm" data-act="go" data-to="profil" aria-label="Profil">${PP.initials(p.nama)}</button>
        </div></header>`;
    }

    function dots(p) {
      const st = PP.nightStatus(S(), p);
      const lab = { ok: 'Terekam', miss: 'Terlewat', today: 'Malam ini', rec: 'Merekam', upcoming: 'Nanti' };
      return `<div class="nights">${st.map((x, i) => `<div class="night ${x}">${PP.moon(x, i + 1)}<small>${lab[x]}</small></div>`).join('')}</div>`;
    }

    function hero() {
      const s = S(), p = me();
      if (!p.cur) {
        const nb = PP.nextBlockDay(s, p);
        return `<section class="hero-i calm"><div class="hero-ic">${I('calendar', 26)}</div>
          <h2>Tidak ada jadwal malam ini</h2>
          <p>Blok pemantauan berikutnya mulai <b>${nb ? PP.fmtDay(nb, true) : '-'}</b>. Kami akan mengingatkan Ibu sehari sebelumnya.</p></section>`;
      }
      const st = PP.nightStatus(s, p), i = PP.nightIndex(s, p), now = st[i];
      const judulBlok = p.cur.isBaseline ? 'Membangun data awal (baseline)' : 'Blok pemantauan ke-' + PP.blockNo(p);
      let body = '';
      if (now === 'rec') {
        const seed = Math.floor(p.recording.at / 1000), sq = PP.sqi(seed);
        body = `<div class="rec-state"><span class="pulse-dot"></span><div><b>Sedang merekam</b><small>Mulai pukul ${PP.fmtTime(p.recording.at)}. Tidur seperti biasa, alat bekerja sendiri.</small>
          <div class="rec-check"><span class="chip ${sq.cls}">${sq.label} ${sq.val}</span><span class="chip ok">Posisi jari stabil</span><span class="chip neutral">simulasi</span></div>
        </div></div>
          ${PP.ppg(seed, { w: 260, h: 46, cls: 'live' })}
          <p class="ppg-note">Gelombang nadi simulasi, bukan dari alat sungguhan.</p>
          <div class="row gap"><button type="button" class="btn sim light" data-act="pagi">${I('sun', 18)} Simulasi: pagi tiba, selesai merekam</button></div>
          <button type="button" class="link-btn light" data-act="batal-rekam">Batalkan rekaman</button>`;
      } else if (now === 'ok') {
        const sq = PP.sqi(p.id.charCodeAt(1) * 7 + PP.blockNo(p) * 13 + PP.okCount(p));
        body = `<div class="done-state">${I('check', 22)}<div><b>Malam ini sudah tercatat</b><small>Data sudah terkirim ke bidan. Terima kasih, Bu.</small></div></div>
          ${PP.ppg(p.id.charCodeAt(1) * 7 + PP.blockNo(p) * 13 + PP.okCount(p), { w: 260, h: 40 })}
          <div class="rec-check"><span class="chip ${sq.cls}">${sq.label} ${sq.val}</span><span class="chip neutral">simulasi</span></div>`;
      } else if (now === 'today') {
        body = `<p class="hero-sub">Pasang alat di jari sebelum tidur. Cukup sekali tekan, sisanya otomatis.</p>
          <button type="button" class="btn gold block" data-act="sheet" data-sheet="cek">${I('moon', 20)} Mulai rekam malam ini</button>`;
      } else {
        body = `<p class="hero-sub">Blok ini sudah selesai. Tunggu jadwal berikutnya.</p>`;
      }
      const ok = PP.okCount(p);
      return `<section class="hero-i">
        <div class="hero-top"><h2>${esc(judulBlok)}</h2><span class="hero-count">Malam ${Math.min(i + 1, 5)} dari 5</span></div>
        ${body}
        ${dots(p)}
        <p class="hero-foot">${ok} malam terekam dari 5. Malam ke-3 adalah minimal supaya hasil blok bisa dibaca bidan.</p>
      </section>`;
    }

    function pendingInstr() {
      const p = me();
      const m = [...p.msgs].reverse().find((x) => x.from === 'bidan' && x.confirm && x.status !== 'dikonfirmasi');
      if (!m) return '';
      return `<section class="card instr">
        <div class="instr-h"><span class="avatar xs teal">BR</span><div><b>Pesan dari Bidan Rahma</b><small>${PP.fmtTime(m.at)}, ${m.status === 'terkirim' ? 'baru' : 'sudah dibaca'}</small></div></div>
        <p>${esc(m.text)}</p>
        <div class="row gap wrap"><button type="button" class="btn pri" data-act="konfirm" data-id="${m.id}" data-r="${esc(m.ack || 'Saya mengerti')}">${I('check', 18)} ${esc(m.ack || 'Saya mengerti')}</button>
        <button type="button" class="btn ghost" data-act="go" data-to="pesan">Balas</button></div>
      </section>`;
    }

    function deviceCard() {
      const p = me(), on = p.device.bt !== false;
      return `<section class="card dev">
        <div class="dev-i"><span class="ic-wrap ${p.device.bat <= 20 ? 'red' : 'teal'}">${I('battery', 20)}</span><div><small>Baterai alat</small><b>${p.device.bat}%</b></div></div>
        <div class="dev-i"><span class="ic-wrap ${on ? 'teal' : 'red'}">${I('bt', 20)}</span><div><small>Bluetooth</small><b>${on ? 'Terhubung' : 'Terputus'}</b></div></div>
        <div class="dev-i"><span class="ic-wrap teal">${I('refresh', 20)}</span><div><small>Sinkron terakhir</small><b>${PP.fmtTime(p.device.sync)}</b></div></div>
        <button type="button" class="btn sim sm" data-act="bt">Simulasi: ${on ? 'putuskan' : 'sambungkan'} Bluetooth</button>
        ${p.device.bat <= 20 ? `<p class="warn-line">${I('alert', 16)} Isi daya alat sebelum tidur malam ini.</p>` : ''}
      </section>`;
    }

    function home() {
      const s = S(), p = me();
      return `${topbar()}
      <div class="i-body" data-scroll="ib">
        <div class="greet"><h1>${sapaan()}, Bu ${esc(nama())}</h1><p>Usia kehamilan ${PP.gaText(s, p)}<span class="g-date">, ${PP.fmtDay(PP.today(s), true)}</span></p></div>
        <div class="home-grid">
          <div class="col-a">${hero()}${pendingInstr()}</div>
          <div class="col-b">
            <section class="card remind">
              <span class="ic-wrap gold">${I('clock', 20)}</span>
              <div class="grow"><b>Pengingat tiap malam pukul ${esc(s.reminder)}</b><small>Ibu akan dapat notifikasi untuk memasang alat.</small></div>
              <button type="button" class="link-btn" data-act="go" data-to="profil">Ubah</button>
            </section>
            <button type="button" class="btn sim block" data-act="ingat">${I('bell', 18)} Simulasi: notifikasi pengingat ${esc(s.reminder)}</button>
            ${deviceCard()}
            <section class="card keluh">
              <div><b>Merasa tidak enak badan?</b><small>Laporkan ke bidan. Kalau keluhannya berat, langsung ke puskesmas atau IGD terdekat.</small></div>
              <button type="button" class="btn danger-soft" data-act="sheet" data-sheet="keluhan">${I('alert', 18)} Laporkan keluhan</button>
            </section>
          </div>
        </div>
        <p class="note">${I('info', 16)} Hasil pembacaan alat dianalisis oleh bidan. Bidan akan menghubungi Ibu jika perlu tindakan.</p>
      </div>`;
    }

    function pesan() {
      const p = me();
      const list = p.msgs.filter((m) => m.from !== 'sistem' || m.kind === 'rekaman');
      return `${topbar()}
      <div class="i-body chat" data-scroll="ic">
        <div class="page-h"><h1>Pesan</h1><p>Percakapan dengan Bidan Rahma, Puskesmas Sukamaju</p></div>
        <div class="thread">
        ${list.length ? list.map((m) => bubble(m)).join('') : `<div class="empty">${I('message', 28)}<p>Belum ada pesan.</p></div>`}
        </div>
      </div>
      <form class="composer" data-form="kirim">
        <label for="i-msg" class="sr">Tulis pesan</label>
        <input id="i-msg" name="msg" placeholder="Tulis pesan untuk bidan" autocomplete="off">
        <button type="submit" class="icon-btn pri" aria-label="Kirim">${I('send', 20)}</button>
      </form>`;
    }

    function bubble(m) {
      if (m.from === 'sistem') return `<div class="sys">${I('check', 14)} ${esc(m.text)} <span class="t">${PP.fmtTime(m.at)}</span></div>`;
      const mine = m.from === 'ibu';
      let act = '';
      if (!mine && m.confirm) {
        act = m.status === 'dikonfirmasi'
          ? `<div class="b-ack">${I('check', 14)} Ibu menjawab: ${esc(m.reply || 'Saya mengerti')}</div>`
          : `<div class="row gap wrap"><button type="button" class="btn pri sm" data-act="konfirm" data-id="${m.id}" data-r="${esc(m.ack || 'Saya mengerti')}">${esc(m.ack || 'Saya mengerti')}</button>${m.ack2 ? `<button type="button" class="btn ghost sm" data-act="konfirm" data-id="${m.id}" data-r="${esc(m.ack2)}">${esc(m.ack2)}</button>` : ''}</div>`;
      }
      return `<div class="bub ${mine ? 'me' : 'them'} ${m.kind === 'keluhan' ? 'urgent' : ''} ${m.kind === 'rujukan' ? 'rujuk' : ''}">
        ${m.kind === 'keluhan' ? `<span class="tag">${I('alert', 13)} Keluhan</span>` : ''}${m.kind === 'rujukan' ? `<span class="tag">${I('hospital', 13)} Rujukan</span>` : ''}
        <p>${esc(m.text)}</p>${act}<small>${PP.fmtTime(m.at)}${mine ? '' : ', Bidan Rahma'}</small></div>`;
    }

    function riwayat() {
      const s = S(), p = me();
      const rows = [...p.blocks].reverse().map((b, i) => {
        const ok = b.nights.filter((n) => n === 'ok').length;
        return `<li class="hist"><div class="hist-n">${p.blocks.length - i}</div><div class="grow"><b>Blok ke-${p.blocks.length - i}</b><small>${PP.fmtDay(b.start)} - ${PP.fmtDay(b.start + 4)}</small></div>
          <div class="mini-n">${b.nights.map((n) => `<i class="${n}"></i>`).join('')}</div><span class="chip ${ok >= 3 ? 'ok' : 'bad'}">${ok}/5</span></li>`;
      }).join('');
      return `${topbar()}
      <div class="i-body" data-scroll="ir">
        <div class="page-h"><h1>Riwayat pemakaian</h1><p>Data awal (baseline) dibuat mulai minggu ke-${p.mulaiBaseline}.</p></div>
        ${p.cur ? `<section class="card"><h2 class="h-sm">Blok yang sedang berjalan</h2>${dots(p)}</section>` : ''}
        <ul class="hist-list card">${rows || '<li class="empty">Belum ada blok yang selesai.</li>'}</ul>
      </div>`;
    }

    function panduan() {
      const langkah = [
        ['finger', 'Pasang di jari telunjuk', 'Jepit sensor di ujung jari telunjuk, tidak terlalu kencang. Lampu kecil akan menyala hijau.'],
        ['phone', 'Letakkan HP dekat tempat tidur', 'Bluetooth dan aplikasi tetap menyala supaya data terkirim pagi harinya.'],
        ['moon', 'Tidur seperti biasa', 'Alat merekam sendiri sepanjang malam. Tidak perlu menekan apa pun lagi.'],
        ['sun', 'Pagi hari, lepas dan isi daya', 'Lepas alat, sambungkan ke charger. Data terkirim otomatis.'],
      ];
      return `${topbar()}
      <div class="i-body" data-scroll="ip">
        <div class="page-h"><h1>Panduan</h1><p>Cara memakai alat PrePulse</p></div>
        <div class="pan-grid">
        <ol class="steps card">${langkah.map((l, i) => `<li><span class="ic-wrap teal">${I(l[0], 20)}</span><div><b>${i + 1}. ${l[1]}</b><small>${l[2]}</small></div></li>`).join('')}</ol>
        <section class="card danger-card">
          <h3>${I('alert', 20)} Tanda bahaya kehamilan</h3>
          <p>Segera ke puskesmas atau IGD terdekat jika Ibu mengalami:</p>
          <ul class="bul">${GEJALA.filter((g) => g.berat).map((g) => `<li>${g.t}</li>`).join('')}</ul>
          <button type="button" class="btn danger block" data-act="sheet" data-sheet="keluhan">Laporkan keluhan ke bidan</button>
        </section>
        </div>
      </div>`;
    }

    function profil() {
      const s = S(), p = me();
      return `${topbar()}
      <div class="i-body" data-scroll="if">
        <div class="prof"><span class="avatar lg">${PP.initials(p.nama)}</span><h1>${esc(p.nama)}</h1><p>${p.umur} tahun, ${p.gp}, ${PP.gaText(s, p)}</p></div>
        <section class="card kv">
          <div><small>Bidan pendamping</small><b>Bidan Rahma, Puskesmas Sukamaju</b></div>
          <div><small>ID alat</small><b>PP-${p.id.toUpperCase()}-0${p.umur}</b></div>
          <div><small>Nomor HP</small><b>${esc(p.hp)}</b></div>
        </section>
        <form class="card" data-form="reminder">
          <label for="i-rem"><b>Jam pengingat</b><small class="blk">Notifikasi untuk memasang alat sebelum tidur.</small></label>
          <div class="row gap"><input type="time" id="i-rem" name="rem" value="${esc(s.reminder)}" data-fresh class="grow"><button type="submit" class="btn pri">Simpan</button></div>
        </form>
        ${opts.standalone ? `<a class="btn ghost block" href="#">${I('logout', 18)} Keluar</a>` : ''}
      </div>`;
    }

    function nav() {
      const p = me();
      const items = [['home', 'home', 'Beranda'], ['pesan', 'message', 'Pesan'], ['riwayat', 'calendar', 'Riwayat'], ['panduan', 'book', 'Panduan']];
      return `<nav class="tabbar" aria-label="Menu">${items.map(([k, ic, l]) => `<button type="button" class="${ui.route === k ? 'on' : ''}" data-act="go" data-to="${k}" ${ui.route === k ? 'aria-current="page"' : ''}>${I(ic, 22)}<span>${l}</span>${k === 'pesan' && p.unreadIbu ? `<i class="dot-badge">${p.unreadIbu}</i>` : ''}</button>`).join('')}</nav>`;
    }

    function sheet() {
      if (ui.sheet === 'cek') {
        const items = ['Sensor sudah terpasang di jari telunjuk', 'Baterai alat cukup (lampu tidak merah)', 'HP di dekat tempat tidur dan Bluetooth menyala'];
        const all = ui.chk.every(Boolean);
        return `<div class="sheet-bg" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t">
          <div class="grab"></div><h2 id="sh-t">Sebelum tidur</h2><p>Centang semua supaya rekaman malam ini bisa dibaca.</p>
          ${items.map((t, i) => `<label class="chk" for="cek${i}"><input type="checkbox" id="cek${i}" data-act="chk" data-i="${i}" ${ui.chk[i] ? 'checked' : ''} data-fresh><span>${t}</span></label>`).join('')}
          <button type="button" class="btn pri block" data-act="mulai" ${all ? '' : 'disabled'}>${I('moon', 18)} Mulai rekam</button>
          ${all ? '' : '<small class="hint">Tombol aktif setelah ketiga hal dicentang.</small>'}
        </div>`;
      }
      if (ui.sheet === 'keluhan') {
        return `<div class="sheet-bg" data-act="close"></div><form class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-k" data-form="keluhan">
          <div class="grab"></div><h2 id="sh-k">Apa yang Ibu rasakan?</h2>
          <div class="sheet-scroll">${GEJALA.map((g, i) => `<label class="chk" for="g${i}"><input type="checkbox" id="g${i}" name="g" value="${i}"><span>${g.t}</span></label>`).join('')}
          <label for="g-txt" class="sr">Keterangan tambahan</label><textarea id="g-txt" name="txt" rows="2" placeholder="Keterangan tambahan (opsional)"></textarea></div>
          <p class="err" id="g-err" hidden>Pilih minimal satu keluhan.</p>
          <button type="submit" class="btn danger block">${I('send', 18)} Kirim ke bidan</button>
        </form>`;
      }
      return '';
    }

    function banner() {
      if (!ui.banner) return '';
      return `<button type="button" class="push" data-act="banner">${I('pulse', 18)}<div><b>PrePulse</b><span>${esc(ui.banner)}</span></div></button>`;
    }

    function side() {
      const p = me();
      const items = [['home', 'home', 'Beranda'], ['pesan', 'message', 'Pesan'], ['riwayat', 'calendar', 'Riwayat'], ['panduan', 'book', 'Panduan'], ['profil', 'user', 'Profil']];
      return `<aside class="b-side ${ui.size === 'md' ? 'rail' : ''}">
        <div class="side-brand"><span class="logo">${I('pulse', 22)}</span><div><b>PrePulse</b><small>Untuk ibu hamil</small></div></div>
        <div class="side-items">${items.map(([k, ic, l]) => `<button type="button" class="side-i ${ui.route === k ? 'on' : ''}" data-act="go" data-to="${k}" ${ui.route === k ? 'aria-current="page"' : ''}>${I(ic, 20)}<span>${l}</span>${k === 'pesan' && p.unreadIbu ? `<i class="cnt">${p.unreadIbu}</i>` : ''}</button>`).join('')}</div>
        <div class="side-card"><small>Bidan pendamping</small><b>Bidan Rahma</b><span>Puskesmas Sukamaju</span></div>
        <div class="side-prof"><span class="avatar sm">${PP.initials(p.nama)}</span><div><b>${esc(p.nama.split(' ').slice(0, 2).join(' '))}</b><small>${PP.gaText(S(), p)}</small></div>${opts.standalone ? `<a href="#" class="icon-btn" aria-label="Keluar">${I('logout', 18)}</a>` : ''}</div>
      </aside>`;
    }

    function render() {
      const views = { home, pesan, riwayat, panduan, profil };
      const sm = ui.size === 'sm';
      PP.patch(root, `<div class="i-shell s-${ui.size}">${sm ? '' : side()}<div class="i-main">${banner()}${views[ui.route]()}</div>${sm ? nav() : ''}${sheet()}</div>`);
      if (ui.route === 'pesan') {
        const sc = root.querySelector('.chat');
        if (sc && ui.scrollBottom) { sc.scrollTop = sc.scrollHeight; ui.scrollBottom = false; }
      }
    }

    function markRead() {
      const p = me();
      if (!p.unreadIbu && !p.msgs.some((m) => m.from === 'bidan' && m.status === 'terkirim')) return;
      PP.store.update((s) => {
        const q = s.patients.find((x) => x.id === s.ibuId);
        q.unreadIbu = 0;
        q.msgs.forEach((m) => { if (m.from === 'bidan' && m.status === 'terkirim') m.status = 'dibaca'; });
      }, 'ibu');
    }

    function go(to) {
      ui.route = to; ui.sheet = null;
      if (to === 'pesan') { ui.scrollBottom = true; markRead(); }
      render();
      const b = root.querySelector('.i-body'); if (b && to !== 'pesan') b.scrollTop = 0;
    }

    /* ---------- Event ---------- */
    root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el || !root.contains(el)) return;
      const a = el.dataset.act;
      if (a === 'go') go(el.dataset.to);
      else if (a === 'sheet') { ui.sheet = el.dataset.sheet; ui.chk = [false, false, false]; render(); }
      else if (a === 'close') { ui.sheet = null; render(); }
      else if (a === 'chk') { ui.chk[+el.dataset.i] = el.checked; render(); }
      else if (a === 'mulai') {
        ui.sheet = null;
        PP.store.update((s) => { const p = s.patients.find((x) => x.id === s.ibuId); p.recording = { at: Date.now() }; p.device.bt = true; }, 'ibu');
        PP.toast(root, 'Rekaman dimulai. Selamat tidur, Bu.');
      } else if (a === 'batal-rekam') {
        PP.store.update((s) => { s.patients.find((x) => x.id === s.ibuId).recording = null; }, 'ibu');
        PP.toast(root, 'Rekaman dibatalkan.', 'info');
      } else if (a === 'pagi') {
        const p = me();
        if (p.device.bt === false) { PP.toast(root, 'Bluetooth terputus. Data disimpan di alat dan terkirim setelah tersambung lagi.', 'info'); }
        PP.store.update((s) => { const q = s.patients.find((x) => x.id === s.ibuId); PP.recordNight(s, q, 'baik'); q.recording = null; }, 'ibu');
        PP.toast(root, 'Rekaman tersimpan dan terkirim ke bidan.');
      } else if (a === 'bt') {
        PP.store.update((s) => { const q = s.patients.find((x) => x.id === s.ibuId); q.device.bt = q.device.bt === false; if (q.device.bt) q.device.sync = Date.now(); }, 'ibu');
      } else if (a === 'ingat') {
        ui.banner = 'Sudah waktunya memasang alat, Bu ' + nama() + '. Ketuk untuk mulai.'; ui.bannerTo = 'cek';
        render();
        clearTimeout(ui.bt); ui.bt = setTimeout(() => { ui.banner = null; render(); }, 6000);
      } else if (a === 'banner') {
        const to = ui.bannerTo; ui.banner = null; clearTimeout(ui.bt);
        if (to === 'pesan') go('pesan');
        else { ui.route = 'home'; const st = PP.nightStatus(S(), me())[PP.nightIndex(S(), me())]; ui.sheet = st === 'today' ? 'cek' : null; ui.chk = [false, false, false]; render(); }
      }
      else if (a === 'konfirm') {
        const id = el.dataset.id, r = el.dataset.r;
        PP.store.update((s) => {
          const q = s.patients.find((x) => x.id === s.ibuId);
          const m = q.msgs.find((x) => x.id === id); if (!m) return;
          m.status = 'dikonfirmasi'; m.reply = r; m.repliedAt = Date.now();
          PP.pushMsg(s, q.id, { from: 'ibu', kind: 'konfirmasi', text: r, at: Date.now(), re: id });
        }, 'ibu');
        PP.toast(root, 'Jawaban terkirim ke bidan.');
      }
    });

    root.addEventListener('submit', (e) => {
      const f = e.target.closest('[data-form]'); if (!f) return;
      e.preventDefault();
      const k = f.dataset.form;
      if (k === 'kirim') {
        const v = f.msg.value.trim(); if (!v) return;
        PP.store.update((s) => PP.pushMsg(s, s.ibuId, { from: 'ibu', kind: 'chat', text: v, at: Date.now() }), 'ibu');
        f.msg.value = ''; ui.scrollBottom = true; render();
      } else if (k === 'reminder') {
        const v = f.rem.value; if (!v) return;
        PP.store.update((s) => (s.reminder = v), 'ibu');
        PP.toast(root, 'Pengingat diubah ke pukul ' + v + '.');
      } else if (k === 'keluhan') {
        const sel = [...f.querySelectorAll('input[name=g]:checked')].map((x) => GEJALA[+x.value]);
        if (!sel.length) { f.querySelector('#g-err').hidden = false; return; }
        const txt = f.txt.value.trim();
        const berat = sel.some((g) => g.berat);
        PP.store.update((s) => PP.pushMsg(s, s.ibuId, { from: 'ibu', kind: 'keluhan', text: 'Keluhan: ' + sel.map((g) => g.t.toLowerCase()).join('; ') + (txt ? '. ' + txt : '') + '.', at: Date.now(), berat }), 'ibu');
        ui.sheet = null; ui.route = 'pesan'; ui.scrollBottom = true; render();
        PP.toast(root, berat ? 'Terkirim. Keluhan ini termasuk tanda bahaya, segera ke puskesmas atau IGD terdekat.' : 'Keluhan terkirim ke bidan.', berat ? 'bahaya' : '');
      }
    });

    PP.store.subscribe((origin) => {
      if (ui.route === 'pesan' && origin !== 'ibu') { ui.scrollBottom = true; const p = me(); if (p.unreadIbu) { setTimeout(markRead, 400); } }
      if (origin === 'bidan' || origin === 'remote') {
        const p = me(), last = p.msgs[p.msgs.length - 1];
        if (last && last.from === 'bidan' && last.at > Date.now() - 4000 && ui.lastSeen !== last.id) {
          ui.lastSeen = last.id;
          ui.bannerTo = 'pesan';
          ui.banner = 'Pesan baru dari Bidan Rahma: ' + last.text.slice(0, 70) + (last.text.length > 70 ? '…' : '');
          clearTimeout(ui.bt); ui.bt = setTimeout(() => { ui.banner = null; render(); }, 6000);
        }
      }
      if (origin === 'reset') { ui.route = 'home'; ui.sheet = null; }
      render();
    });

    const ro = new ResizeObserver(() => {
      const w = root.clientWidth, sz = w < 640 ? 'sm' : w < 1080 ? 'md' : 'lg';
      if (sz !== ui.size) { ui.size = sz; render(); }
    });
    ro.observe(root);
    render();
  };
})();
