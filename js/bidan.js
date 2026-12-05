/* Dashboard Bidan: daftar ibu terurut prioritas, detail D/CUSUM/risiko, kirim instruksi, catat kunjungan, rujukan. */
(function () {
  const PP = window.PP, I = PP.icon, esc = PP.esc;

  const TEMPLATES = [
    { k: 'lanjut', t: 'Lanjutkan pemakaian alat sesuai jadwal ya, Bu.', ack: 'Saya mengerti', label: 'Lanjutkan pemakaian' },
    { k: 'datang', t: 'Mohon datang ke puskesmas besok pagi untuk cek tensi dan protein urin.', ack: 'Saya akan datang', ack2: 'Tidak bisa besok', label: 'Minta datang periksa', status: 'Perlu kunjungan' },
    { k: 'ulang', t: 'Rekaman semalam kurang baik. Mohon ulangi malam ini dan pastikan sensor terpasang rapat di jari.', ack: 'Saya mengerti', label: 'Ulangi rekaman' },
    { k: 'daya', t: 'Baterai alat hampir habis. Mohon isi daya hari ini sebelum tidur.', ack: 'Sudah saya isi', label: 'Isi daya alat' },
    { k: 'custom', t: '', ack: 'Saya mengerti', label: 'Tulis sendiri' },
  ];
  const RS = ['RSUD Sukamaju (poli kandungan)', 'RS Ibu dan Anak Harapan Bunda'];

  PP.BidanApp = function (root, opts) {
    opts = opts || {};
    const ui = { route: 'ringkasan', pid: null, msgPid: null, modal: null, filter: 'semua', q: '', tpl: 'datang', size: 'lg', navOpen: false };
    root.classList.add('app-bidan');

    const S = () => PP.store.get();
    const P = (id) => S().patients.find((p) => p.id === id);
    const sorted = () => [...S().patients].sort((a, b) => PP.priority(S(), b) - PP.priority(S(), a));

    /* ---------- Potongan UI ---------- */
    const riskChip = (r) => `<span class="chip r-${r.cat}"><i class="pip"></i>${r.cat === 'tinggi' ? 'Tinggi' : r.cat === 'sedang' ? 'Sedang' : 'Rendah'} ${PP.pct(r.prob)}</span>`;
    const statusChip = (p) => {
      const m = { 'Dipantau': 'neutral', 'Perlu kunjungan': 'warn', 'Dirujuk ke RS': 'bad', 'Kontrol di RS': 'bad', 'Rencana persalinan': 'gold' };
      return `<span class="chip ${m[p.status] || 'neutral'}">${esc(p.status)}</span>`;
    };
    const baseChip = (p) => p.baseline === 'sementara' ? '<span class="chip info" title="Ibu datang setelah minggu 14: baseline dibangun saat pertama datang dan dibandingkan dengan kurva kehamilan normal">Baseline sementara</span>'
      : p.baseline === 'dibangun' ? '<span class="chip info">Baseline sedang dibuat</span>' : '<span class="chip ok">Baseline lengkap</span>';
    const miniDots = (p) => {
      const st = PP.nightStatus(S(), p);
      if (!st.length) return '<span class="muted sm">Tidak ada blok aktif</span>';
      return `<span class="mini-n">${st.map((x) => `<i class="${x}"></i>`).join('')}</span>`;
    };
    const cusumNow = (p) => { const c = PP.cusum(S(), p); return c.length ? c[c.length - 1] : 0; };
    const totalAlerts = () => S().patients.reduce((n, p) => n + PP.alerts(S(), p).filter((a) => a.lvl !== 'info').length, 0);
    const unreadTotal = () => S().patients.reduce((n, p) => n + p.unreadBidan, 0);

    function nav() {
      const items = [['ringkasan', 'home', 'Ringkasan'], ['daftar', 'users', 'Daftar ibu'], ['pesan', 'message', 'Pesan'], ['pengaturan', 'settings', 'Pengaturan']];
      const active = ui.route === 'detail' ? 'daftar' : ui.route;
      const un = unreadTotal();
      const btn = (k, ic, l, cls) => `<button type="button" class="${cls} ${active === k ? 'on' : ''}" data-act="go" data-to="${k}" ${active === k ? 'aria-current="page"' : ''}>${I(ic, 20)}<span>${l}</span>${k === 'pesan' && un ? `<i class="cnt">${un}</i>` : ''}${k === 'daftar' ? `<i class="cnt ghost">${S().patients.length}</i>` : ''}</button>`;
      if (ui.size === 'sm') return `<nav class="b-bottom" aria-label="Menu">${items.map((x) => btn(...x, '')).join('')}</nav>`;
      return `<aside class="b-side ${ui.size === 'md' ? 'rail' : ''}">
        <div class="side-brand"><span class="logo">${I('pulse', 22)}</span><div><b>PrePulse</b><small>Pemantauan preeklamsia</small></div></div>
        <span class="side-lbl">Ruang kerja</span>
        <div class="side-items">${items.map((x) => btn(...x, 'side-i')).join('')}</div>
        <div class="side-card"><small>Wilayah</small><b>Puskesmas Sukamaju</b><span>${S().patients.length} ibu dipantau</span></div>
        <div class="side-prof"><span class="avatar sm gold">BR</span><div><b>Bidan Rahma</b><small>Bidan koordinator</small></div>${opts.standalone ? `<a href="#" class="icon-btn" aria-label="Keluar">${I('logout', 18)}</a>` : ''}</div>
      </aside>`;
    }

    function header(crumb) {
      const s = S();
      return `<header class="b-head">
        <div class="crumb"><span>Ruang kerja</span>${I('right', 14)}<b>${esc(crumb)}</b></div>
        <div class="b-head-r">
          <span class="chip date">${I('calendar', 15)} ${PP.fmtDay(PP.today(s), true)}${s.offset ? ' (demo +' + s.offset + ' hari)' : ''}</span>
          <button type="button" class="btn sim" data-act="malam">${I('moon', 17)} Simulasi: lewati satu malam</button>
          <button type="button" class="icon-btn bell" data-act="go" data-to="pesan" aria-label="Pesan dan peringatan">${I('bell', 21)}${unreadTotal() ? `<span class="badge">${unreadTotal()}</span>` : ''}</button>
        </div></header>`;
    }

    /* ---------- Ringkasan ---------- */
    function ringkasan() {
      const s = S(), list = sorted();
      const perlu = list.filter((p) => PP.alerts(s, p).some((a) => a.lvl !== 'info'));
      const jadwal = s.patients.filter((p) => p.cur && PP.nightIndex(s, p) > 0);
      const semalam = jadwal.filter((p) => p.cur.nights[PP.nightIndex(s, p) - 1] === 'ok');
      const tinggi = s.patients.filter((p) => PP.risk(s, p).cat === 'tinggi').length;
      const h = new Date().getHours();
      const sap = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
      const kpi = (ic, lbl, val, sub, cls) => `<div class="kpi ${cls || ''}"><span class="ic-wrap ${cls || 'teal'}">${I(ic, 20)}</span><small>${lbl}</small><b>${val}</b><span>${sub}</span></div>`;
      const attn = [];
      list.forEach((p) => PP.alerts(s, p).forEach((a) => attn.push({ p, a })));
      attn.sort((x, y) => ({ bahaya: 0, waspada: 1, info: 2 }[x.a.lvl] - { bahaya: 0, waspada: 1, info: 2 }[y.a.lvl]));
      return `${header('Ringkasan')}
      <div class="b-body" data-scroll="br">
        <div class="hello"><h1>${sap}, Bidan Rahma</h1><p>${perlu.length ? `<b>${perlu.length} ibu</b> perlu perhatian hari ini. Daftar di bawah sudah diurutkan dari yang paling mendesak.` : 'Semua ibu dalam kondisi terpantau. Tidak ada peringatan hari ini.'}</p></div>
        <div class="kpis">
          ${kpi('users', 'Ibu dipantau', s.patients.length, 'di wilayah puskesmas')}
          ${kpi('alert', 'Perlu perhatian', perlu.length, 'peringatan aktif', perlu.length ? 'red' : 'teal')}
          ${kpi('moon', 'Rekaman semalam', semalam.length + '/' + jadwal.length, 'ibu yang terjadwal', 'gold')}
          ${kpi('chart', 'Risiko tinggi', tinggi, 'menurut model', tinggi ? 'red' : 'teal')}
        </div>
        <div class="cols">
          <section class="card">
            <div class="card-h"><div><h2>Urutan cek hari ini</h2><p class="sub">Paling atas paling mendesak</p></div><button type="button" class="link-btn" data-act="go" data-to="daftar">Lihat semua ${I('right', 14)}</button></div>
            ${table(list.slice(0, 5), true)}
          </section>
          <aside class="col-r">
            <section class="card">
              <div class="card-h"><div><h2>Perlu ditindaklanjuti</h2><p class="sub">${attn.length} catatan dari alat dan pesan ibu</p></div></div>
              <ul class="attn" data-scroll="at">${attn.length ? attn.map(({ p, a }) => `<li><button type="button" data-act="detail" data-id="${p.id}"><i class="lv ${a.lvl}"></i><div class="grow"><b>${esc(p.nama)}</b><small>${esc(a.text)}</small></div>${I('right', 16)}</button></li>`).join('') : '<li class="empty">Tidak ada.</li>'}</ul>
            </section>
            <section class="card sim-card">
              <h3>Mode demo</h3>
              <p>Tombol bergaris putus-putus adalah simulasi. Lewati satu malam untuk melihat ibu lain merekam otomatis, lalu cek perubahan D dan CUSUM.</p>
              <button type="button" class="btn sim block" data-act="malam">${I('moon', 17)} Simulasi: lewati satu malam</button>
            </section>
          </aside>
        </div>
      </div>`;
    }

    function table(list, compact) {
      const s = S();
      if (!list.length) return `<div class="empty">${I('search', 26)}<p>Tidak ada ibu yang cocok dengan filter ini.</p></div>`;
      if (ui.size !== 'lg') {
        return `<ul class="p-cards">${list.map((p) => {
          const r = PP.risk(s, p), al = PP.alerts(s, p), D = PP.lastD(p);
          return `<li><button type="button" data-act="detail" data-id="${p.id}"><span class="avatar sm">${PP.initials(p.nama)}</span><div class="grow"><b>${esc(p.nama)}</b><small>${PP.gaText(s, p)}, ${PP.fase(s, p).short}, D ${D == null ? '-' : D.toFixed(1)}, CUSUM ${cusumNow(p).toFixed(1)}/${s.params.h}</small>
            ${al.length ? `<small class="al ${al[0].lvl}">${esc(al[0].text)}</small>` : ''}</div><div class="pc-r">${riskChip(r)}${compact ? '' : statusChip(p)}</div></button></li>`;
        }).join('')}</ul>`;
      }
      return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ibu</th><th>Usia kehamilan</th><th>Risiko</th><th>D terakhir</th><th>CUSUM</th>${compact ? '' : '<th>Blok aktif</th><th>Status</th>'}<th></th></tr></thead><tbody>
      ${list.map((p) => {
        const r = PP.risk(s, p), al = PP.alerts(s, p), c = cusumNow(p), D = PP.lastD(p);
        const lv = al.find((a) => a.lvl === 'bahaya') ? 'bahaya' : al.find((a) => a.lvl === 'waspada') ? 'waspada' : '';
        return `<tr data-act="detail" data-id="${p.id}" tabindex="0" class="${lv}">
          <td><div class="who"><span class="avatar sm">${PP.initials(p.nama)}</span><div><b>${esc(p.nama)}</b><small>${p.umur} th, ${p.gp}${al.length ? `, <span class="al ${al[0].lvl}">${esc(al[0].text)}</span>` : ''}</small></div></div></td>
          <td>${PP.gaText(s, p)}<small class="blk">${PP.fase(s, p).short}</small></td>
          <td>${riskChip(r)}</td>
          <td class="num ${D != null && D > 1 ? 'hot' : ''}">${D == null ? '-' : (D > 0 ? '+' : '') + D.toFixed(1)}</td>
          <td><div class="cbar"><i style="width:${Math.min(100, (c / s.params.h) * 100)}%" class="${c > s.params.h ? 'over' : c > s.params.h * 0.6 ? 'near' : ''}"></i></div><small class="blk">${c.toFixed(1)} / ${s.params.h}</small></td>
          ${compact ? '' : `<td>${miniDots(p)}</td><td>${statusChip(p)}</td>`}
          <td class="go">${I('right', 18)}</td></tr>`;
      }).join('')}</tbody></table></div>`;
    }

    /* ---------- Daftar ---------- */
    function daftar() {
      const s = S();
      const F = [['semua', 'Semua'], ['tinggi', 'Risiko tinggi'], ['peringatan', 'Ada peringatan'], ['absen', 'Belum pakai alat'], ['baseline', 'Baseline']];
      let list = sorted();
      if (ui.filter === 'tinggi') list = list.filter((p) => PP.risk(s, p).cat === 'tinggi');
      if (ui.filter === 'peringatan') list = list.filter((p) => PP.alerts(s, p).some((a) => a.lvl === 'bahaya'));
      if (ui.filter === 'absen') list = list.filter((p) => PP.missStreak(s, p) >= 1);
      if (ui.filter === 'baseline') list = list.filter((p) => p.baseline !== 'lengkap');
      if (ui.q) list = list.filter((p) => p.nama.toLowerCase().includes(ui.q.toLowerCase()));
      return `${header('Daftar ibu')}
      <div class="b-body" data-scroll="bd">
        <div class="page-h"><h1>Daftar ibu hamil</h1><p>Diurutkan otomatis: peringatan paling berat dan risiko tertinggi di atas.</p></div>
        <div class="toolbar">
          <div class="search"><label for="b-q" class="sr">Cari nama ibu</label>${I('search', 18)}<input id="b-q" placeholder="Cari nama ibu" value="${esc(ui.q)}" data-act="q" autocomplete="off"></div>
          <div class="chips" role="group" aria-label="Filter">${F.map(([k, l]) => `<button type="button" class="fchip ${ui.filter === k ? 'on' : ''}" data-act="filter" data-f="${k}" aria-pressed="${ui.filter === k}">${l}</button>`).join('')}</div>
          <button type="button" class="btn pri" data-act="daftarkan">${I('plus', 18)} Daftarkan ibu</button>
        </div>
        <section class="card flush" id="tbl-host">${table(list, false)}</section>
      </div>`;
    }

    /* ---------- Detail ---------- */
    function detail() {
      const s = S(), p = P(ui.pid);
      if (!p) { ui.route = 'daftar'; return daftar(); }
      const r = PP.risk(s, p), al = PP.alerts(s, p), Ds = PP.Dseries(p), cs = PP.cusum(s, p);
      const labels = Ds.map((x, i) => 'B' + (i + 1));
      const rw = PP.riwayat(p), tn = PP.lastTensi(p), pr = s.params;
      const ok = PP.okCount(p), ms = PP.missStreak(s, p);
      const puNow = PP.lastProtein(p);
      const baseD = PP.baselineD(p);
      const pemicu = [
        { k: 'Riwayat', v: r.parts[1] },
        { k: 'Tekanan darah', v: r.parts[2] },
        { k: 'Tren D (CUSUM)', v: r.parts[3] },
      ];
      const pmax = Math.max(0.001, ...pemicu.map((f) => Math.abs(f.v)));
      const sqiSeed = p.id.charCodeAt(1) * 7 + PP.blockNo(p) * 13 + ok;
      const sqi = PP.sqi(sqiSeed);
      const signed = (v) => (v >= 0 ? '+ ' : '- ') + Math.abs(v).toFixed(2);
      return `${header(p.nama)}
      <div class="b-body" data-scroll="bx">
        <button type="button" class="link-btn back" data-act="go" data-to="daftar">${I('left', 16)} Daftar ibu</button>
        <section class="card hero-b">
          <div class="hb-l">
            <div class="who big"><span class="avatar lg">${PP.initials(p.nama)}</span><div><h1>${esc(p.nama)}</h1><p>${p.umur} tahun, ${p.gp}, HP ${esc(p.hp)}</p></div></div>
            <div class="chips wrap">${statusChip(p)}<span class="chip neutral">${PP.gaText(s, p)}</span><span class="chip teal">${PP.fase(s, p).label}</span>${baseChip(p)}${p.aspirin ? '<span class="chip neutral">Aspirin sejak mg 14</span>' : ''}</div>
            ${p.catatan ? `<p class="muted">${esc(p.catatan)}</p>` : ''}
            <div class="row gap wrap acts">
              <button type="button" class="btn pri" data-act="modal" data-m="instruksi">${I('send', 18)} Kirim instruksi</button>
              <button type="button" class="btn ghost" data-act="modal" data-m="kunjungan">${I('clip', 18)} Catat kunjungan</button>
              <button type="button" class="btn danger-soft" data-act="modal" data-m="rujuk">${I('hospital', 18)} Rujuk ke RS</button>
            </div>
          </div>
          <div class="hb-r">${PP.donut(r.prob, 132, PP.pct(r.prob), 'r-' + r.cat)}<span class="sub">Perkiraan risiko preeklamsia</span>${riskChip(r)}</div>
        </section>
        ${al.length ? `<div class="alerts">${al.map((a) => `<div class="alert ${a.lvl}">${I(a.lvl === 'info' ? 'info' : 'alert', 18)}<span>${esc(a.text)}</span>${a.key === 'keluhan' ? `<button type="button" class="link-btn" data-act="tangani">Tandai sudah ditangani</button>` : ''}</div>`).join('')}</div>` : ''}
        <div class="grid2">
          <section class="card">
            <div class="card-h"><div><h2>Defisit adaptasi (D)</h2></div><span class="chip ${r.D > 1 ? 'bad' : 'ok'}">D ${PP.lastD(p) == null ? '-' : PP.lastD(p).toFixed(1)}</span></div>
            ${Ds.length ? PP.lineChart({ values: Ds.map((x) => x.D), labels, band: [-1, 1], bandLabel: 'variasi wajar', zero: true, refs: [{ v: baseD, label: 'baseline ibu', cls: 'base' }], hot: (v) => v > 1, open: (i) => !Ds[i].done, lastLabel: true, aria: 'Grafik D per blok' }) : `<div class="empty">${I('chart', 26)}<p>${p.baseline === 'dibangun' ? 'Baseline sedang dibuat.' : 'Belum ada blok dengan minimal 3 malam.'}</p></div>`}
            <div class="legend"><span><i class="sw line"></i>D ibu</span><span><i class="sw band"></i>variasi wajar</span><span><i class="sw zero"></i>kurva normal</span><span><i class="sw base"></i>baseline ibu</span></div>
          </section>
          <section class="card">
            <div class="card-h"><div><h2>Tren menumpuk (CUSUM)</h2></div><span class="chip ${cs.length && cs[cs.length - 1] > pr.h ? 'bad' : 'neutral'}">S ${(cs[cs.length - 1] || 0).toFixed(1)} dari h ${pr.h}</span></div>
            ${cs.length ? PP.lineChart({ values: cs, labels, hline: pr.h, hlineLabel: 'ambang h', min: 0, area: true, cls: 'gold', zoneAbove: true, hot: (v) => v > pr.h, open: (i) => !Ds[i].done, lastLabel: true, aria: 'Grafik CUSUM' }) : `<div class="empty">${I('chart', 26)}<p>Belum ada data.</p></div>`}
            <div class="legend"><span><i class="sw line gold"></i>S menumpuk</span><span><i class="sw h"></i>ambang h ${pr.h}</span><span><i class="sw zone"></i>zona peringatan</span></div>
          </section>
          <section class="card">
            <div class="card-h"><div><h2>Pemicu risiko</h2><p class="sub">MAP ${r.MAP.toFixed(1)} dari tensi ${tn.sis}/${tn.dia}</p></div><span class="chip r-${r.cat}">${PP.pct(r.prob)}</span></div>
            <div class="contrib">
              ${pemicu.map((f) => `<div class="crow"><span class="cl">${f.k}</span><div class="cbar2"><i class="${f.v >= 0 ? 'up' : 'down'}" style="width:${Math.max(4, (Math.abs(f.v) / pmax) * 100).toFixed(0)}%"></i></div><b>${signed(f.v)}</b></div>`).join('')}
              <div class="crow klinis"><span class="cl">Protein urin</span><span class="chip ${puNow === 'Negatif' ? 'ok' : 'bad'}">${esc(puNow)}</span><b class="muted">klinis</b></div>
            </div>
            <div class="legend"><span><i class="sw up"></i>menaikkan</span><span><i class="sw down"></i>menurunkan</span></div>
            <p class="micro">Bobot model masih angka simulasi, belum dikalibrasi dengan data pasien.</p>
          </section>
          <section class="card">
            <div class="card-h"><div><h2>${p.cur ? (p.cur.isBaseline ? 'Pembuatan baseline' : 'Blok ke-' + PP.blockNo(p)) : 'Tidak ada blok aktif'}</h2></div>${p.cur ? `<span class="chip ${ok >= pr.minMalam ? 'ok' : 'warn'}">${ok}/5 malam</span>` : ''}</div>
            ${p.cur ? `<div class="nights b">${PP.nightStatus(s, p).map((x, i) => `<div class="night ${x}">${PP.moon(x, i + 1)}<small>${PP.fmtDay(p.cur.start + i)}</small></div>`).join('')}</div>` : `<p class="muted">Blok berikutnya mulai ${PP.nextBlockDay(s, p) ? PP.fmtDay(PP.nextBlockDay(s, p), true) : '-'}.</p>`}
            ${p.cur ? `<div class="ppg-wrap">${PP.ppg(sqiSeed, { w: 260, h: 42 })}<div class="ppg-meta"><span class="chip ${sqi.cls}">${sqi.label} ${sqi.val}</span><small class="muted">Sinyal simulasi</small></div></div>` : ''}
            ${ms >= 2 ? `<p class="warn-line">${I('alert', 16)} ${ms} malam terakhir tidak ada rekaman.</p>` : ''}
            <div class="kv3"><div><small>Baterai</small><b class="${p.device.bat <= 20 ? 'red-t' : ''}">${p.device.bat}%</b></div><div><small>Sinkron terakhir</small><b>${PP.fmtTime(p.device.sync)}</b></div><div><small>Blok selesai</small><b>${p.blocks.length}</b></div></div>
          </section>
          <section class="card">
            <div class="card-h"><div><h2>Tensi dan MAP</h2></div><button type="button" class="link-btn" data-act="modal" data-m="kunjungan">${I('plus', 16)} Catat</button></div>
            <table class="tbl mini"><thead><tr><th>Tanggal</th><th>Tensi</th><th>MAP</th><th>Keterangan</th></tr></thead><tbody>
            ${[...p.tensi].reverse().map((t) => `<tr class="${t.sis >= 140 || t.dia >= 90 ? 'bahaya' : ''}"><td>${PP.fmtDay(t.day)}</td><td class="num">${t.sis}/${t.dia}</td><td class="num">${PP.map(t.sis, t.dia).toFixed(1)}</td><td>${esc(t.ket)}</td></tr>`).join('')}
            </tbody></table>
          </section>
          <section class="card">
            <div class="card-h"><div><h2>Faktor risiko</h2></div><span class="chip ${rw.nilai ? 'warn' : 'ok'}">Riwayat = ${rw.nilai}</span></div>
            ${p.faktor.length ? `<ul class="fakt">${p.faktor.map((f) => `<li><span class="chip ${PP.FAKTOR[f] === 'tinggi' ? 'bad' : 'warn'}">${PP.FAKTOR[f]}</span>${esc(f)}</li>`).join('')}</ul>` : '<p class="muted">Tidak ada faktor risiko tercatat.</p>'}
            <p class="expl">Riwayat bernilai 1 jika ada minimal satu faktor risiko tinggi atau minimal dua faktor risiko sedang.</p>
          </section>
        </div>
        <section class="card">
          <div class="card-h"><div><h2>Pesan dengan ${esc(p.nama.split(' ')[0])}</h2></div></div>
          ${thread(p, 'dt')}
        </section>
      </div>`;
    }

    function thread(p, key) {
      const st = { terkirim: 'Terkirim', dibaca: 'Dibaca', dikonfirmasi: 'Dikonfirmasi' };
      return `<div class="thread b" data-scroll="th-${key}">${p.msgs.length ? p.msgs.map((m) => {
        if (m.from === 'sistem') return `<div class="sys ${m.kind}">${I(m.kind === 'peringatan' ? 'alert' : m.kind === 'kepatuhan' ? 'info' : m.kind === 'analisis' ? 'chart' : 'check', 14)} ${esc(m.text)} <span class="t">${PP.fmtTime(m.at)}</span></div>`;
        const mine = m.from === 'bidan';
        return `<div class="bub ${mine ? 'me' : 'them'} ${m.kind === 'keluhan' ? 'urgent' : ''} ${m.kind === 'rujukan' ? 'rujuk' : ''}">
          ${m.kind === 'keluhan' ? `<span class="tag">${I('alert', 13)} Keluhan${m.berat ? ' (tanda bahaya)' : ''}</span>` : ''}${m.kind === 'rujukan' ? `<span class="tag">${I('hospital', 13)} Rujukan</span>` : ''}${m.kind === 'instruksi' ? `<span class="tag">${I('send', 13)} Instruksi</span>` : ''}
          <p>${esc(m.text)}</p>
          <small>${PP.fmtTime(m.at)}${mine ? `, ${m.confirm ? st[m.status] || 'Terkirim' : 'Terkirim'}${m.status === 'dikonfirmasi' && m.reply ? ': "' + esc(m.reply) + '"' : ''}` : ', ' + esc(p.nama.split(' ')[0])}</small></div>`;
      }).join('') : `<div class="empty">${I('message', 26)}<p>Belum ada pesan.</p></div>`}</div>
      <form class="composer b" data-form="chat" data-id="${p.id}"><label for="c-${key}" class="sr">Tulis pesan</label><input id="c-${key}" name="msg" placeholder="Tulis pesan singkat untuk ${esc(p.nama.split(' ')[0])}" autocomplete="off"><button type="submit" class="icon-btn pri" aria-label="Kirim">${I('send', 20)}</button></form>`;
    }

    /* ---------- Pesan ---------- */
    function pesan() {
      const s = S();
      const list = [...s.patients].filter((p) => p.msgs.length).sort((a, b) => (b.unreadBidan - a.unreadBidan) || (b.msgs[b.msgs.length - 1].at - a.msgs[a.msgs.length - 1].at));
      const cur = ui.msgPid ? P(ui.msgPid) : null;
      const showList = ui.size !== 'sm' || !cur, showThread = ui.size !== 'sm' || cur;
      return `${header('Pesan')}
      <div class="b-body" data-scroll="bp">
        <div class="page-h"><h1>Pesan dan peringatan</h1><p>Konfirmasi ibu, keluhan, dan catatan otomatis dari sistem.</p></div>
        <div class="inbox">
          ${showList ? `<ul class="card in-list flush">${list.map((p) => { const l = p.msgs[p.msgs.length - 1]; return `<li><button type="button" class="${cur && cur.id === p.id ? 'on' : ''}" data-act="thread" data-id="${p.id}"><span class="avatar sm">${PP.initials(p.nama)}</span><div class="grow"><b>${esc(p.nama)}</b><small>${esc(l.text.slice(0, 60))}</small></div><div class="in-meta"><small>${PP.fmtTime(l.at)}</small>${p.unreadBidan ? `<i class="cnt">${p.unreadBidan}</i>` : ''}</div></button></li>`; }).join('')}</ul>` : ''}
          ${showThread ? `<section class="card in-thread">${cur ? `<div class="card-h"><div class="who"><span class="avatar sm">${PP.initials(cur.nama)}</span><div><b>${esc(cur.nama)}</b><small>${PP.gaText(s, cur)}, ${PP.fase(s, cur).short}</small></div></div><div class="row gap">${ui.size === 'sm' ? `<button type="button" class="link-btn" data-act="thread" data-id="">${I('left', 16)} Kembali</button>` : ''}<button type="button" class="link-btn" data-act="detail" data-id="${cur.id}">Buka detail ${I('right', 14)}</button></div></div>${thread(cur, 'in')}` : `<div class="empty">${I('message', 28)}<p>Pilih percakapan di sebelah kiri.</p></div>`}</section>` : ''}
        </div>
      </div>`;
    }

    /* ---------- Pengaturan ---------- */
    function pengaturan() {
      const pr = S().params;
      const f = (id, lbl, v, step, help) => `<div class="fld"><label for="${id}">${lbl}</label><input id="${id}" name="${id}" type="number" step="${step}" value="${v}" data-fresh><small>${help}</small></div>`;
      return `${header('Pengaturan')}
      <div class="b-body" data-scroll="bs">
        <div class="page-h"><h1>Pengaturan</h1><p>Ubah untuk melihat pengaruhnya ke peringatan.</p></div>
        <div class="grid2">
          <form class="card" data-form="param">
            <div class="card-h"><div><h2>Ambang peringatan CUSUM</h2></div></div>
            ${f('k', 'Kelonggaran k', pr.k, 0.1, 'D di bawah k dianggap wajar dan tidak ditumpuk.')}
            ${f('h', 'Ambang h', pr.h, 0.5, 'Peringatan muncul saat S melewati h.')}
            <h3 class="h3sep">Kategori risiko</h3>
            ${f('bs', 'Batas sedang (0-1)', pr.batasSedang, 0.05, 'Contoh 0,15 berarti 15%.')}
            ${f('bt', 'Batas tinggi (0-1)', pr.batasTinggi, 0.05, 'Contoh 0,40 berarti 40%.')}
            <p class="err" id="p-err" hidden></p>
            <button type="submit" class="btn pri">Simpan parameter</button>
          </form>
          <section class="card">
            <div class="card-h"><div><h2>Koefisien regresi logistik</h2></div><span class="chip neutral">Ilustrasi</span></div>
            <p class="expl">z = b₀ + b₁ × Riwayat + b₂ × MAP + b₃ × D</p>
            <div class="kv3"><div><small>b₀</small><b>${pr.b0}</b></div><div><small>b₁ (Riwayat)</small><b>${pr.b1}</b></div><div><small>b₂ (MAP)</small><b>${pr.b2}</b></div><div><small>b₃ (D)</small><b>${pr.b3}</b></div></div>
            <p class="expl">Angka simulasi. Koefisien belum dilatih dari data pasien.</p>
            <h3 class="h3sep">Jadwal pemakaian alat</h3>
            <div class="kv3"><div><small>Malam per blok</small><b>${pr.malamPerBlok}</b></div><div><small>Minimal malam</small><b>${pr.minMalam}</b></div><div><small>Jarak blok</small><b>${pr.jarakBlok} hari</b></div></div>
            <h3 class="h3sep">Data demo</h3>
            <button type="button" class="btn danger-soft" data-act="modal" data-m="reset">${I('refresh', 18)} Kembalikan data demo ke awal</button>
          </section>
        </div>
      </div>`;
    }

    /* ---------- Dialog ---------- */
    function modal() {
      if (!ui.modal) return '';
      const p = P(ui.pid), s = S();
      let body = '';
      if (ui.modal === 'instruksi') {
        const tp = TEMPLATES.find((t) => t.k === ui.tpl);
        body = `<form data-form="instruksi"><h2 id="m-t">Kirim instruksi ke ${esc(p.nama)}</h2>
          <div class="rcards" role="radiogroup" aria-label="Jenis instruksi">${TEMPLATES.map((t) => `<label class="rcard ${ui.tpl === t.k ? 'on' : ''}" for="tp-${t.k}"><input type="radio" id="tp-${t.k}" name="tpl" value="${t.k}" ${ui.tpl === t.k ? 'checked' : ''} data-act="tpl" data-fresh><b>${t.label}</b>${t.t ? `<small>${t.t}</small>` : ''}</label>`).join('')}</div>
          <label for="m-txt" class="lbl">Isi pesan</label><textarea id="m-txt" name="txt" rows="3" data-fresh>${esc(tp.t)}</textarea>
          <label class="chk" for="m-conf"><input type="checkbox" id="m-conf" name="conf" checked><span>Minta ibu menekan tombol konfirmasi ("${esc(tp.ack)}")</span></label>
          <p class="err" id="m-err" hidden>Isi pesan belum ditulis.</p>
          <div class="m-acts"><button type="button" class="btn ghost" data-act="mclose">Batal</button><button type="submit" class="btn pri">${I('send', 18)} Kirim</button></div></form>`;
      } else if (ui.modal === 'kunjungan') {
        const t = PP.lastTensi(p);
        body = `<form data-form="kunjungan"><h2 id="m-t">Catat hasil kunjungan</h2><p class="muted">${esc(p.nama)}, ${PP.fmtDay(PP.today(s), true)}</p>
          <div class="row gap"><div class="fld grow"><label for="k-sis">Sistolik (mmHg)</label><input id="k-sis" name="sis" type="number" inputmode="numeric" value="${t.sis}" data-act="mapcalc" data-fresh></div>
          <div class="fld grow"><label for="k-dia">Diastolik (mmHg)</label><input id="k-dia" name="dia" type="number" inputmode="numeric" value="${t.dia}" data-act="mapcalc" data-fresh></div></div>
          <div class="mapbox" id="k-map">MAP = (${t.sis} + 2 × ${t.dia}) ÷ 3 = <b>${PP.map(t.sis, t.dia).toFixed(1)}</b></div>
          <div class="fld"><label for="k-pu">Protein urin (tes celup)</label><select id="k-pu" name="pu" data-fresh><option>Negatif</option><option>+1</option><option>+2</option><option>+3</option></select></div>
          <div class="fld"><label for="k-cat">Catatan</label><textarea id="k-cat" name="cat" rows="2" placeholder="Opsional" data-fresh></textarea></div>
          <p class="err" id="k-err" hidden></p>
          <div class="m-acts"><button type="button" class="btn ghost" data-act="mclose">Batal</button><button type="submit" class="btn pri">${I('check', 18)} Simpan</button></div></form>`;
      } else if (ui.modal === 'rujuk') {
        const r = PP.risk(s, p), t = PP.lastTensi(p);
        body = `<form data-form="rujuk"><h2 id="m-t">Rujuk ${esc(p.nama)} ke rumah sakit?</h2>
          <div class="fld"><label for="r-rs">Rumah sakit tujuan</label><select id="r-rs" name="rs" data-fresh>${RS.map((x) => `<option>${x}</option>`).join('')}</select></div>
          <div class="fld"><label for="r-al">Alasan rujukan</label><textarea id="r-al" name="al" rows="3" data-fresh>Usia kehamilan ${PP.gaText(s, p)}. Tensi terakhir ${t.sis}/${t.dia} (MAP ${r.MAP.toFixed(1)}). D = ${(PP.lastD(p) || 0).toFixed(1)}, CUSUM ${cusumNow(p).toFixed(1)}. Perkiraan risiko ${PP.pct(r.prob)}.</textarea></div>
          <p class="muted">Ibu akan menerima pesan rujukan dan diminta mengonfirmasi.</p>
          <div class="m-acts"><button type="button" class="btn ghost" data-act="mclose">Batal</button><button type="submit" class="btn danger">${I('hospital', 18)} Buat rujukan</button></div></form>`;
      } else if (ui.modal === 'reset') {
        body = `<h2 id="m-t">Kembalikan data demo?</h2><p>Semua rekaman, pesan, dan perubahan selama demo akan hilang dan diganti data contoh awal.</p>
          <div class="m-acts"><button type="button" class="btn ghost" data-act="mclose">Batal</button><button type="button" class="btn danger" data-act="doreset">Ya, kembalikan</button></div>`;
      }
      return `<div class="m-bg" data-act="mclose"></div><div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-t">${body}</div>`;
    }

    /* ---------- Render ---------- */
    function render() {
      const views = { ringkasan, daftar, detail, pesan, pengaturan };
      PP.patch(root, `<div class="b-shell s-${ui.size}">${nav()}<main class="b-main">${views[ui.route]()}</main>${modal()}</div>`);
      root.querySelectorAll('.thread.b').forEach((t) => { if (ui.scrollThread) t.scrollTop = t.scrollHeight; });
      ui.scrollThread = false;
    }
    function go(to) { ui.route = to; ui.modal = null; render(); const m = root.querySelector('.b-body'); if (m) m.scrollTop = 0; }
    function openDetail(id) {
      ui.pid = id; ui.route = 'detail'; ui.scrollThread = true;
      readThread(id);
      render(); const m = root.querySelector('.b-body'); if (m) m.scrollTop = 0;
    }
    function readThread(id) { if (P(id) && P(id).unreadBidan) PP.store.update((s) => (s.patients.find((x) => x.id === id).unreadBidan = 0), 'bidan-silent'); }

    const ro = new ResizeObserver(() => {
      const w = root.clientWidth, sz = w < 700 ? 'sm' : w < 1100 ? 'md' : 'lg';
      if (sz !== ui.size) { ui.size = sz; render(); }
    });
    ro.observe(root);

    root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el || !root.contains(el)) return;
      const a = el.dataset.act, s = S();
      if (a === 'go') go(el.dataset.to);
      else if (a === 'detail') openDetail(el.dataset.id);
      else if (a === 'filter') { ui.filter = el.dataset.f; render(); }
      else if (a === 'thread') { ui.msgPid = el.dataset.id || null; ui.scrollThread = true; if (ui.msgPid) readThread(ui.msgPid); render(); }
      else if (a === 'modal') { ui.modal = el.dataset.m; if (ui.modal === 'instruksi') ui.tpl = PP.alerts(s, P(ui.pid) || s.patients[0]).some((x) => x.key === 'cusum' || x.key === 'tensi') ? 'datang' : 'lanjut'; render(); const f = root.querySelector('.modal input, .modal textarea, .modal button'); if (f) f.focus(); }
      else if (a === 'mclose') { ui.modal = null; render(); }
      else if (a === 'tpl') { ui.tpl = el.value; const t = TEMPLATES.find((x) => x.k === ui.tpl); render(); const ta = root.querySelector('#m-txt'); ta.value = t.t; if (ui.tpl === 'custom') ta.focus(); }
      else if (a === 'malam') {
        PP.store.update((st) => PP.passNight(st), 'bidan');
        PP.toast(root, 'Satu malam berlalu. Sekarang ' + PP.fmtDay(PP.today(S()), true) + '.', 'info');
      } else if (a === 'daftarkan') PP.toast(root, 'Pendaftaran ibu baru butuh server dan database (belum ada di demo ini).', 'info');
      else if (a === 'tangani') {
        PP.store.update((st) => { st.patients.find((x) => x.id === ui.pid).msgs.forEach((m) => { if (m.kind === 'keluhan') m.handled = true; }); }, 'bidan');
        PP.toast(root, 'Keluhan ditandai sudah ditangani.');
      } else if (a === 'doreset') { ui.modal = null; ui.route = 'ringkasan'; PP.store.reset(); PP.toast(root, 'Data demo dikembalikan ke awal.'); }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('tr[data-act=detail]')) openDetail(e.target.dataset.id);
      if (e.key === 'Escape' && ui.modal) { ui.modal = null; render(); }
    });
    root.addEventListener('input', (e) => {
      if (e.target.dataset.act === 'q') {
        ui.q = e.target.value;
        const s = S();
        let list = sorted().filter((p) => p.nama.toLowerCase().includes(ui.q.toLowerCase()));
        if (ui.filter !== 'semua') { render(); return; }
        root.querySelector('#tbl-host').innerHTML = table(list, false);
      }
      if (e.target.dataset.act === 'mapcalc') {
        const sis = +root.querySelector('#k-sis').value, dia = +root.querySelector('#k-dia').value;
        root.querySelector('#k-map').innerHTML = sis && dia ? `MAP = (${sis} + 2 × ${dia}) ÷ 3 = <b>${PP.map(sis, dia).toFixed(1)}</b>${sis >= 140 || dia >= 90 ? ' <span class="chip bad">≥140/90</span>' : ''}` : 'MAP = -';
      }
    });

    root.addEventListener('submit', (e) => {
      const f = e.target.closest('[data-form]'); if (!f) return;
      e.preventDefault();
      const k = f.dataset.form;
      if (k === 'chat') {
        const v = f.msg.value.trim(); if (!v) return;
        PP.store.update((s) => PP.pushMsg(s, f.dataset.id, { from: 'bidan', kind: 'chat', text: v, at: Date.now() }), 'bidan');
        f.msg.value = ''; ui.scrollThread = true; render();
      } else if (k === 'instruksi') {
        const v = f.txt.value.trim();
        if (!v) { f.querySelector('#m-err').hidden = false; return; }
        const t = TEMPLATES.find((x) => x.k === ui.tpl), conf = f.conf.checked;
        PP.store.update((s) => {
          const p = s.patients.find((x) => x.id === ui.pid);
          PP.pushMsg(s, p.id, { from: 'bidan', kind: 'instruksi', text: v, at: Date.now(), confirm: conf, status: 'terkirim', ack: t.ack, ack2: t.ack2 });
          if (t.status && p.status === 'Dipantau') p.status = t.status;
        }, 'bidan');
        ui.modal = null; ui.scrollThread = true; render();
        PP.toast(root, 'Instruksi terkirim ke ' + P(ui.pid).nama.split(' ')[0] + '.');
      } else if (k === 'kunjungan') {
        const sis = +f.sis.value, dia = +f.dia.value, err = f.querySelector('#k-err');
        if (!(sis >= 70 && sis <= 230 && dia >= 40 && dia <= 150 && sis > dia)) { err.textContent = 'Periksa lagi angka tensi (sistolik 70-230, diastolik 40-150, sistolik lebih besar).'; err.hidden = false; return; }
        const pu = f.pu.value, cat = f.cat.value.trim();
        const hi = sis >= 140 || dia >= 90, prot = pu !== 'Negatif';
        PP.store.update((s) => {
          const p = s.patients.find((x) => x.id === ui.pid);
          p.tensi.push({ sis, dia, pu, day: PP.today(s), ket: 'Kunjungan, protein urin ' + pu + (cat ? '. ' + cat : '') });
          if (p.status === 'Perlu kunjungan') p.status = 'Dipantau';
          PP.pushMsg(s, p.id, { from: 'sistem', kind: hi || prot ? 'peringatan' : 'analisis', text: 'Kunjungan dicatat: tensi ' + sis + '/' + dia + ', protein urin ' + pu + '.' + (hi && prot ? ' Memenuhi kriteria curiga preeklamsia, segera rujuk.' : hi ? ' Tensi tinggi, pertimbangkan rujukan.' : ''), at: Date.now() }, true);
        }, 'bidan');
        ui.modal = null; render();
        PP.toast(root, hi ? 'Tensi ≥140/90' + (prot ? ' dan protein urin positif' : '') + '. Pertimbangkan rujuk ke RS.' : 'Hasil kunjungan tersimpan. Risiko dihitung ulang.', hi ? 'bahaya' : '');
      } else if (k === 'rujuk') {
        const rs = f.rs.value, al = f.al.value.trim();
        PP.store.update((s) => {
          const p = s.patients.find((x) => x.id === ui.pid);
          p.status = 'Dirujuk ke RS';
          p.catatan = 'Dirujuk ke ' + rs + ' pada ' + PP.fmtDay(PP.today(s)) + '.';
          PP.pushMsg(s, p.id, { from: 'bidan', kind: 'rujukan', text: 'Bu, mohon hari ini ke ' + rs + ' dengan membawa buku KIA. Surat rujukan sudah kami siapkan. Alasan: ' + al, at: Date.now(), confirm: true, status: 'terkirim', ack: 'Saya akan ke RS', ack2: 'Butuh bantuan transportasi' });
        }, 'bidan');
        ui.modal = null; ui.scrollThread = true; render();
        PP.toast(root, 'Rujukan dibuat dan dikirim ke ibu. Cetak surat rujukan butuh integrasi SIMPUS (belum di demo).', 'info');
      } else if (k === 'param') {
        const v = (n) => parseFloat(f[n].value);
        const k_ = v('k'), h = v('h'), bs = v('bs'), bt = v('bt'), err = f.querySelector('#p-err');
        if (!(k_ >= 0 && h > 0 && bs > 0 && bt > bs && bt < 1)) { err.textContent = 'Nilai tidak valid. Pastikan h > 0 dan 0 < batas sedang < batas tinggi < 1.'; err.hidden = false; return; }
        PP.store.update((s) => Object.assign(s.params, { k: k_, h, batasSedang: bs, batasTinggi: bt }), 'bidan');
        PP.toast(root, 'Parameter disimpan. Peringatan dihitung ulang.');
      }
    });

    PP.store.subscribe((origin) => {
      if (origin === 'bidan-silent') return;
      if (origin === 'reset') { ui.route = 'ringkasan'; ui.modal = null; }
      if (origin === 'ibu' || origin === 'remote') {
        // tandai terbaca jika thread sedang terbuka
        const open = ui.route === 'detail' ? ui.pid : ui.route === 'pesan' ? ui.msgPid : null;
        const s = S();
        const fresh = s.patients.find((p) => p.unreadBidan && p.msgs.length && p.msgs[p.msgs.length - 1].at > Date.now() - 4000);
        if (fresh && fresh.id !== open) {
          const l = fresh.msgs[fresh.msgs.length - 1];
          PP.toast(root, fresh.nama.split(' ')[0] + ': ' + l.text.slice(0, 80), l.kind === 'keluhan' || l.kind === 'peringatan' || PP.alerts(s, fresh).some((a) => a.lvl === 'bahaya') ? 'bahaya' : 'info');
        }
        if (open && P(open) && P(open).unreadBidan) { ui.scrollThread = true; setTimeout(() => readThread(open), 300); }
      }
      render();
    });

    render();
  };
})();
