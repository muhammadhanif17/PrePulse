/* PrePulse demo. Inti: ikon, utilitas, model data, perhitungan, dan penyimpanan bersama.
   Semua data di sini adalah data contoh (fiktif). Koefisien model hanya ilustrasi, belum dikalibrasi. */
(function () {
  const PP = (window.PP = window.PP || {});

  /* ---------- Ikon SVG garis ---------- */
  const P = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 4.9"/>',
    message: '<path d="M4 5h16v11H9l-5 4z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M7 15l4-4 3 3 5-6"/>',
    battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3"/>',
    bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    alert: '<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5"/><path d="M12 17.3v.2"/>',
    send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.2 4.2-6.5 8-6.5s7 2.3 8 6.5"/>',
    logout: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>',
    pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    hospital: '<path d="M4 21V7l8-4 8 4v14"/><path d="M10 21v-5h4v5"/><path d="M12 8v5M9.5 10.5h5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>',
    finger: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 10V8.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L4 15.5a1.5 1.5 0 0 1 2.4-1.8L9 16"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 8v.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  };
  PP.icon = (n, s = 20, extra = '') =>
    `<svg class="ic ${extra}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ---------- Utilitas ---------- */
  PP.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 86400000;
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  PP.dayToDate = (d) => new Date(d * DAY + 12 * 3600000);
  PP.fmtDay = (d, withDow) => {
    const t = PP.dayToDate(d);
    return (withDow ? HARI[t.getUTCDay()] + ', ' : '') + t.getUTCDate() + ' ' + BULAN[t.getUTCMonth()];
  };
  PP.fmtTime = (ms) => {
    const t = new Date(ms);
    return String(t.getHours()).padStart(2, '0') + '.' + String(t.getMinutes()).padStart(2, '0');
  };
  PP.initials = (n) => n.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  PP.pct = (p) => Math.round(p * 100) + '%';
  PP.uid = () => Math.random().toString(36).slice(2, 9);

  /* ---------- Parameter model ---------- */
  PP.DEFAULT_PARAMS = {
    k: 0.5, // kelonggaran CUSUM
    h: 3, // ambang peringatan CUSUM
    b0: -13, b1: 1.3, b2: 0.11, b3: 0.8, // koefisien ilustrasi
    batasSedang: 0.15, batasTinggi: 0.4,
    malamPerBlok: 5, minMalam: 3, jarakBlok: 14,
  };

  PP.FAKTOR = {
    'Preeklamsia pada kehamilan sebelumnya': 'tinggi',
    'Hipertensi kronis': 'tinggi',
    'Diabetes': 'tinggi',
    'Penyakit ginjal': 'tinggi',
    'Hamil kembar': 'tinggi',
    'Kehamilan pertama': 'sedang',
    'Usia 35 tahun atau lebih': 'sedang',
    'Obesitas (IMT 30 atau lebih)': 'sedang',
    'Riwayat preeklamsia di keluarga': 'sedang',
    'Jarak kehamilan lebih dari 10 tahun': 'sedang',
  };

  /* ---------- Data contoh ---------- */
  PP.seed = function () {
    const base = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY);
    const t = (sis, dia, hariLalu, ket) => ({ sis, dia, day: base - hariLalu, ket: ket || 'Kunjungan ANC' });
    const blocksFrom = (Ds, lastStart) => Ds.map((D, i) => ({ start: lastStart - (Ds.length - 1 - i) * 14, nights: ['ok', 'ok', i % 3 === 1 ? 'miss' : 'ok', 'ok', 'ok'], D }));
    const P = (o) => Object.assign({ /* pasien */ msgs: [], status: 'Dipantau', recording: null, unreadBidan: 0, unreadIbu: 0, catatan: '' }, o);
    const pts = [
      P({ id: 'p1', nama: 'Siti Rahmawati', umur: 28, gp: 'G1P0', ga0: 27 * 7 + 2, mulaiBaseline: 10, baseline: 'lengkap',
        faktor: ['Kehamilan pertama', 'Obesitas (IMT 30 atau lebih)'], tensi: [t(112, 70, 60), t(116, 72, 30), t(118, 73, 9)],
        blocks: blocksFrom([0.1, -0.3, 0.4, 0.6, 1.2, 1.6], base - 16), cur: { start: base - 2, nights: ['ok', 'ok', null, null, null], D: null },
        dPlan: [1.9, 2.1, 2.2], device: { bat: 64, sync: Date.now() - 5 * 3600000 }, hp: '0812-xxxx-1043', aspirin: true }),
      P({ id: 'p2', nama: 'Dewi Lestari', umur: 33, gp: 'G2P1', ga0: 31 * 7, mulaiBaseline: 9, baseline: 'lengkap',
        faktor: ['Preeklamsia pada kehamilan sebelumnya'], tensi: [t(118, 74, 40), t(120, 76, 12)],
        blocks: blocksFrom([0.2, 0.5, 0.3, 0.7, 0.5, 0.6, 0.4, 0.3], base - 15), cur: { start: base - 1, nights: ['ok', null, null, null, null], D: null },
        dPlan: [0.4, 0.5], device: { bat: 81, sync: Date.now() - 6 * 3600000 }, hp: '0857-xxxx-2210', aspirin: true }),
      P({ id: 'p3', nama: 'Ayu Pratiwi', umur: 24, gp: 'G1P0', ga0: 19 * 7 + 3, mulaiBaseline: 11, baseline: 'lengkap',
        faktor: ['Kehamilan pertama'], tensi: [t(106, 68, 25), t(108, 70, 6)],
        blocks: blocksFrom([-0.2, 0.1], base - 5), cur: null, dPlan: [0.2, 0.0], device: { bat: 92, sync: Date.now() - 4 * DAY }, hp: '0813-xxxx-7781' }),
      P({ id: 'p4', nama: 'Nur Hidayah', umur: 36, gp: 'G3P2', ga0: 33 * 7 + 4, mulaiBaseline: 8, baseline: 'lengkap',
        faktor: ['Hipertensi kronis', 'Usia 35 tahun atau lebih'], tensi: [t(128, 84, 35), t(130, 85, 7)],
        blocks: blocksFrom([0.4, 0.6, 0.7, 0.8, 0.6, 0.8, 0.7, 0.8, 0.9], base - 17), cur: { start: base - 3, nights: ['ok', 'ok', 'ok', null, null], D: 0.9 },
        dPlan: [0.9], device: { bat: 47, sync: Date.now() - 7 * 3600000 }, hp: '0821-xxxx-5530', aspirin: true, status: 'Kontrol di RS',
        catatan: 'Sudah kontrol rutin di poli kandungan RS rujukan.' }),
      P({ id: 'p5', nama: 'Rina Marlina', umur: 29, gp: 'G2P1', ga0: 22 * 7 + 1, mulaiBaseline: 10, baseline: 'lengkap',
        faktor: [], tensi: [t(110, 70, 30), t(112, 72, 10)],
        blocks: blocksFrom([0.0, -0.4, 0.2, -0.1], base - 17), cur: { start: base - 3, nights: ['miss', 'miss', 'miss', null, null], D: null },
        dPlan: [0.1], device: { bat: 12, sync: Date.now() - 4 * DAY }, hp: '0878-xxxx-0912' }),
      P({ id: 'p6', nama: 'Fitri Handayani', umur: 31, gp: 'G2P1', ga0: 12 * 7 + 2, mulaiBaseline: 11, baseline: 'dibangun',
        faktor: ['Riwayat preeklamsia di keluarga'], tensi: [t(110, 72, 8)],
        blocks: [], cur: { start: base - 2, nights: ['ok', 'ok', null, null, null], D: null, isBaseline: true },
        dPlan: [], device: { bat: 88, sync: Date.now() - 5 * 3600000 }, hp: '0812-xxxx-3388' }),
      P({ id: 'p7', nama: 'Wulan Sari', umur: 26, gp: 'G1P0', ga0: 24 * 7, mulaiBaseline: 20, baseline: 'sementara',
        faktor: ['Kehamilan pertama'], tensi: [t(114, 72, 28), t(116, 74, 5)],
        blocks: blocksFrom([0.3, 0.8], base - 4), cur: null, dPlan: [0.7], device: { bat: 70, sync: Date.now() - 3 * DAY }, hp: '0838-xxxx-6612' }),
      P({ id: 'p8', nama: 'Indah Permatasari', umur: 35, gp: 'G3P2', ga0: 35 * 7 + 2, mulaiBaseline: 9, baseline: 'lengkap',
        faktor: ['Usia 35 tahun atau lebih'], tensi: [t(120, 78, 30), t(122, 80, 4)],
        blocks: blocksFrom([0.1, 0.3, 0.2, 0.5, 0.4, 0.3, 0.6, 0.5, 0.4, 0.5], base - 6), cur: null, dPlan: [0.5], device: { bat: 55, sync: Date.now() - 2 * DAY }, hp: '0819-xxxx-4471',
        status: 'Rencana persalinan', catatan: 'Rencana persalinan di RS minggu ke-37.' }),
    ];
    const s = { v: 1, base, offset: 0, params: Object.assign({}, PP.DEFAULT_PARAMS), patients: pts, ibuId: 'p1', reminder: '21:00', log: [] };
    // pesan awal
    const now = Date.now();
    pushMsg(s, 'p1', { from: 'bidan', kind: 'instruksi', text: 'Selamat malam Bu Siti. Blok pemantauan ke-7 sudah dimulai. Pakai alat 5 malam berturut-turut ya, minimal 3 malam.', at: now - 2 * DAY, status: 'dikonfirmasi', confirm: true, reply: 'Saya mengerti' }, true);
    pushMsg(s, 'p1', { from: 'sistem', kind: 'rekaman', text: 'Rekaman malam ke-2 masuk (6 j 52 m, kualitas baik).', at: now - 5 * 3600000 }, true);
    pushMsg(s, 'p5', { from: 'sistem', kind: 'kepatuhan', text: 'Belum ada rekaman 3 malam berturut-turut. Baterai alat 12%.', at: now - 8 * 3600000 }, false);
    pushMsg(s, 'p2', { from: 'ibu', kind: 'konfirmasi', text: 'Bu bidan, aspirinnya tetap diminum tiap malam ya?', at: now - 10 * 3600000 }, false);
    pushMsg(s, 'p4', { from: 'bidan', kind: 'instruksi', text: 'Hasil kontrol RS minggu ini tolong difoto dan dibawa saat kunjungan berikutnya.', at: now - 3 * DAY, status: 'dibaca', confirm: true }, true);
    return s;
  };

  function pushMsg(s, pid, m, read) {
    const p = s.patients.find((x) => x.id === pid);
    m.id = m.id || PP.uid();
    p.msgs.push(m);
    if (!read) {
      if (m.from === 'bidan') p.unreadIbu++;
      else p.unreadBidan++;
    }
    return m;
  }
  PP.pushMsg = pushMsg;

  /* ---------- Perhitungan ---------- */
  PP.today = (s) => s.base + s.offset;
  PP.ga = (s, p) => p.ga0 + s.offset; // hari
  PP.gaText = (s, p) => { const g = PP.ga(s, p); return Math.floor(g / 7) + ' mg ' + (g % 7) + ' hr'; };
  PP.fase = (s, p) => {
    const w = Math.floor(PP.ga(s, p) / 7);
    if (w < 14) return { key: 'baseline', label: 'Membangun baseline', short: 'Baseline' };
    if (w < 16) return { key: 'aspirin', label: 'Keputusan aspirin (mg 14-15)', short: 'Aspirin' };
    if (w < 35) return { key: 'pantau', label: 'Pemantauan berkala (mg 16-34)', short: 'Pemantauan' };
    if (w < 37) return { key: 'persalinan', label: 'Rencana persalinan (mg 35-36)', short: 'Persalinan' };
    return { key: 'aterm', label: 'Cukup bulan (≥37 mg)', short: 'Aterm' };
  };
  PP.riwayat = (p) => {
    const t = p.faktor.filter((f) => PP.FAKTOR[f] === 'tinggi').length;
    const m = p.faktor.filter((f) => PP.FAKTOR[f] === 'sedang').length;
    return { tinggi: t, sedang: m, nilai: t >= 1 || m >= 2 ? 1 : 0 };
  };
  PP.lastTensi = (p) => p.tensi[p.tensi.length - 1];
  PP.lastProtein = (p) => { const t = PP.lastTensi(p); if (!t) return 'Negatif'; if (t.pu) return t.pu; const m = /protein urin ([^.,]+)/i.exec(t.ket || ''); return m ? m[1].trim() : 'Negatif'; };
  PP.map = (sis, dia) => (sis + 2 * dia) / 3;
  PP.Dseries = (p) => {
    const arr = p.blocks.map((b) => ({ start: b.start, D: b.D, done: true }));
    if (p.cur && !p.cur.isBaseline && p.cur.D != null) arr.push({ start: p.cur.start, D: p.cur.D, done: false });
    return arr;
  };
  PP.baselineD = (p) => { const d = p.blocks.map((b) => b.D); const n = Math.min(d.length, 3); return n ? d.slice(0, n).reduce((a, b) => a + b, 0) / n : 0; };
  PP.cusum = (s, p) => {
    const k = s.params.k;
    let S = 0;
    return PP.Dseries(p).map((x) => (S = Math.max(0, S + x.D - k)));
  };
  PP.lastD = (p) => { const d = PP.Dseries(p); return d.length ? d[d.length - 1].D : null; };
  PP.risk = (s, p) => {
    const pr = s.params, r = PP.riwayat(p), tn = PP.lastTensi(p), MAP = PP.map(tn.sis, tn.dia);
    const D = PP.lastD(p) == null ? 0 : PP.lastD(p);
    const z = pr.b0 + pr.b1 * r.nilai + pr.b2 * MAP + pr.b3 * D;
    const prob = 1 / (1 + Math.exp(-z));
    const cat = prob >= pr.batasTinggi ? 'tinggi' : prob >= pr.batasSedang ? 'sedang' : 'rendah';
    return { z, prob, cat, MAP, D, riwayat: r.nilai, parts: [pr.b0, pr.b1 * r.nilai, pr.b2 * MAP, pr.b3 * D] };
  };
  PP.nightIndex = (s, p) => (p.cur ? PP.today(s) - p.cur.start : -1);
  PP.nightStatus = (s, p) => {
    // status tiap malam di blok aktif: ok | miss | today | upcoming | rec
    if (!p.cur) return [];
    const ti = PP.nightIndex(s, p);
    return p.cur.nights.map((n, i) => (n ? n : i < ti ? 'miss' : i === ti ? (p.recording ? 'rec' : 'today') : 'upcoming'));
  };
  PP.blockNo = (p) => p.blocks.length + 1;
  PP.okCount = (p) => (p.cur ? p.cur.nights.filter((n) => n === 'ok').length : 0);
  PP.missStreak = (s, p) => {
    if (!p.cur) return 0;
    const st = PP.nightStatus(s, p);
    let c = 0;
    for (let i = Math.min(PP.nightIndex(s, p) - 1, st.length - 1); i >= 0; i--) { if (st[i] === 'miss') c++; else break; }
    return c;
  };
  PP.nextBlockDay = (s, p) => {
    if (p.cur) return null;
    const last = p.blocks.length ? p.blocks[p.blocks.length - 1].start : PP.today(s);
    return last + s.params.jarakBlok;
  };

  PP.alerts = (s, p) => {
    const out = [];
    const cs = PP.cusum(s, p), S = cs.length ? cs[cs.length - 1] : 0;
    if (S > s.params.h) out.push({ lvl: 'bahaya', key: 'cusum', text: 'Tren D naik terus (CUSUM ' + S.toFixed(1) + ' > ' + s.params.h + ')' });
    else if (S > s.params.h * 0.6) out.push({ lvl: 'waspada', key: 'cusum', text: 'CUSUM mendekati ambang (' + S.toFixed(1) + ' dari ' + s.params.h + ')' });
    const tn = PP.lastTensi(p);
    if (tn.sis >= 140 || tn.dia >= 90) out.push({ lvl: 'bahaya', key: 'tensi', text: 'Tensi ' + tn.sis + '/' + tn.dia + ' (≥140/90)' });
    const keluhan = p.msgs.filter((m) => m.kind === 'keluhan' && !m.handled);
    if (keluhan.length) out.push({ lvl: 'bahaya', key: 'keluhan', text: 'Ibu melaporkan keluhan' });
    const ms = PP.missStreak(s, p);
    if (ms >= 2) out.push({ lvl: 'waspada', key: 'patuh', text: 'Tidak memakai alat ' + ms + ' malam berturut-turut' });
    if (p.device.bat <= 20) out.push({ lvl: 'info', key: 'bat', text: 'Baterai alat ' + p.device.bat + '%' });
    return out;
  };
  PP.priority = (s, p) => {
    const a = PP.alerts(s, p), r = PP.risk(s, p);
    return a.filter((x) => x.lvl === 'bahaya').length * 10 + a.filter((x) => x.lvl === 'waspada').length * 3 + r.prob * 5;
  };

  /* ---------- Aksi (mengubah state) ---------- */
  function recordNight(s, p, quality) {
    if (!p.cur) return;
    const i = PP.nightIndex(s, p);
    if (i < 0 || i >= p.cur.nights.length) return;
    p.cur.nights[i] = 'ok';
    const ok = PP.okCount(p);
    const durMin = 360 + Math.floor(Math.random() * 70);
    const dur = Math.floor(durMin / 60) + ' j ' + (durMin % 60) + ' m';
    pushMsg(s, p.id, { from: 'sistem', kind: 'rekaman', text: 'Rekaman malam ke-' + (i + 1) + ' masuk (' + dur + ', kualitas ' + quality + ').', at: Date.now() });
    p.device.sync = Date.now();
    p.device.bat = Math.max(5, p.device.bat - 9);
    if (p.cur.isBaseline) {
      if (ok >= s.params.minMalam) p.baselineNights = ok;
      return;
    }
    if (ok >= s.params.minMalam) {
      const before = PP.cusum(s, p);
      const Sb = before.length ? before[before.length - 1] : 0;
      if (p.cur.D == null) p.cur.D = p.dPlan.length ? p.dPlan.shift() : +(PP.lastD(p) || 0).toFixed(1);
      else p.cur.D = +(p.cur.D + (Math.random() * 0.2 - 0.05)).toFixed(2);
      const after = PP.cusum(s, p), Sa = after[after.length - 1];
      if (ok === s.params.minMalam) pushMsg(s, p.id, { from: 'sistem', kind: 'analisis', text: 'Blok ke-' + PP.blockNo(p) + ' sudah cukup data (3 malam). D = ' + p.cur.D.toFixed(1) + '.', at: Date.now() });
      if (Sa > s.params.h && Sb <= s.params.h)
        pushMsg(s, p.id, { from: 'sistem', kind: 'peringatan', text: 'PERINGATAN: CUSUM melewati ambang (' + Sa.toFixed(1) + ' > ' + s.params.h + '). Sarankan ibu datang untuk cek tensi dan protein urin.', at: Date.now() });
    }
  }
  PP.recordNight = recordNight;

  PP.closeBlockIfDone = function (s, p) {
    if (!p.cur) return;
    if (PP.today(s) - p.cur.start >= p.cur.nights.length) {
      p.cur.nights = p.cur.nights.map((n) => n || 'miss');
      if (p.cur.isBaseline) {
        p.baseline = 'lengkap';
        p.cur = null;
        p.blocks = p.blocks || [];
        p.baselineDone = true;
      } else {
        if (p.cur.D != null) p.blocks.push({ start: p.cur.start, nights: p.cur.nights, D: p.cur.D });
        else pushMsg(s, p.id, { from: 'sistem', kind: 'kepatuhan', text: 'Blok ke-' + PP.blockNo(p) + ' ditutup tanpa D (kurang dari 3 malam).', at: Date.now() });
        p.cur = null;
      }
    }
  };
  PP.startBlockIfDue = function (s, p) {
    if (p.cur) return;
    const nb = PP.nextBlockDay(s, p);
    const w = Math.floor(PP.ga(s, p) / 7);
    if (nb != null && PP.today(s) >= nb && w < 37) p.cur = { start: PP.today(s), nights: [null, null, null, null, null], D: null };
  };

  /* Lewati satu malam: ibu lain merekam otomatis sesuai kebiasaannya */
  PP.passNight = function (s) {
    const habit = { p1: 0, p2: 0.95, p3: 0.9, p4: 0.9, p5: 0.15, p6: 0.9, p7: 0.85, p8: 0.9 };
    s.patients.forEach((p) => {
      if (!p.cur) return;
      const i = PP.nightIndex(s, p);
      if (i >= 0 && i < p.cur.nights.length && !p.cur.nights[i]) {
        if (p.id !== s.ibuId && Math.random() < (habit[p.id] == null ? 0.8 : habit[p.id])) recordNight(s, p, 'baik');
      }
      if (p.recording && p.id === s.ibuId) { recordNight(s, p, 'baik'); p.recording = null; }
    });
    s.offset++;
    s.patients.forEach((p) => { PP.closeBlockIfDone(s, p); PP.startBlockIfDue(s, p); });
  };

  /* ---------- Penyimpanan bersama (localStorage + event lintas tab) ---------- */
  const KEY = 'prepulse-demo-v1';
  const subs = new Set();
  let state = null;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) return s; } } catch (e) {}
    return PP.seed();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  PP.store = {
    get: () => state,
    update(fn, origin) { fn(state); save(); subs.forEach((f) => f(origin)); },
    reset() { state = PP.seed(); save(); subs.forEach((f) => f('reset')); },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
  };
  state = load();
  save();
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { state = JSON.parse(e.newValue); subs.forEach((f) => f('remote')); } catch (err) {}
  });

  /* ---------- Bantuan UI bersama ---------- */
  PP.toast = function (root, text, kind) {
    let host = root.querySelector('.toasts');
    if (!host) { host = document.createElement('div'); host.className = 'toasts'; root.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.setAttribute('role', 'status');
    el.innerHTML = PP.icon(kind === 'bahaya' ? 'alert' : kind === 'info' ? 'info' : 'check', 18) + '<span>' + PP.esc(text) + '</span>';
    host.appendChild(el);
    while (host.children.length > 3) host.firstChild.remove();
    setTimeout(() => el.classList.add('out'), 3200);
    setTimeout(() => el.remove(), 3600);
  };

  /* Render ulang tanpa menghilangkan isian form & fokus */
  PP.patch = function (root, html) {
    const vals = {};
    root.querySelectorAll('input[id],textarea[id],select[id]').forEach((el) => {
      vals[el.id] = el.type === 'checkbox' || el.type === 'radio' ? { c: el.checked } : { v: el.value };
    });
    const act = document.activeElement && root.contains(document.activeElement) ? document.activeElement.id : null;
    let selS = null, selE = null;
    if (act) { try { selS = document.activeElement.selectionStart; selE = document.activeElement.selectionEnd; } catch (e) {} }
    const scrollers = {};
    root.querySelectorAll('[data-scroll]').forEach((el) => (scrollers[el.dataset.scroll] = el.scrollTop));
    const toasts = root.querySelector(':scope > .toasts');
    root.innerHTML = html;
    if (toasts) root.appendChild(toasts);
    Object.keys(vals).forEach((id) => {
      const el = root.querySelector('#' + CSS.escape(id));
      if (!el || el.dataset.fresh != null) return;
      if ('c' in vals[id]) el.checked = vals[id].c; else el.value = vals[id].v;
    });
    root.querySelectorAll('[data-scroll]').forEach((el) => { if (scrollers[el.dataset.scroll] != null) el.scrollTop = scrollers[el.dataset.scroll]; });
    if (act) { const el = root.querySelector('#' + CSS.escape(act)); if (el) { el.focus(); try { if (selS != null) el.setSelectionRange(selS, selE); } catch (e) {} } }
  };

  PP.ppg = function (seed, o) {
    o = o || {};
    const w = o.w || 260, h = o.h || 52, beats = o.beats || 3;
    let st = (Math.abs(Math.round(seed)) % 2147483647) || 7;
    const rnd = () => ((st = (st * 16807) % 2147483647) / 2147483647);
    const N = 120, pts = [];
    const noise = o.noise == null ? 0.03 : o.noise;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const u = (t * beats) % 1;
      const g = (c, wd) => Math.exp(-Math.pow((u - c) / wd, 2));
      let v = 0.9 * g(0.18, 0.05) + 0.35 * g(0.44, 0.08) + 0.12 * g(0.66, 0.1);
      v += (rnd() - 0.5) * noise + Math.sin(t * Math.PI * 2.2) * 0.015;
      pts.push((4 + t * (w - 8)).toFixed(1) + ',' + (h - 6 - Math.max(0, Math.min(1, v)) * (h - 12)).toFixed(1));
    }
    return `<svg class="ppg ${o.cls || ''}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}"/></svg>`;
  };
  PP.sqi = function (seed) {
    let st = (Math.abs(Math.round(seed)) % 2147483647) || 11;
    const v = 84 + Math.round(((st = (st * 16807) % 2147483647) / 2147483647) * 15);
    return { val: v, label: v >= 90 ? 'Sinyal jernih' : 'Sinyal baik', cls: 'ok' };
  };
  PP.lineChart = function (o) {
    const W = o.w || 520, H = o.h || 200, L = 36, R = 12, T = 14, B = 28;
    const vals = o.values;
    const n = vals.length;
    let lo = o.min != null ? o.min : Math.min(...vals, ...(o.band || []), o.hline != null ? o.hline : Infinity, ...(o.refs || []).map((r) => r.v));
    let hi = o.max != null ? o.max : Math.max(...vals, ...(o.band || []), o.hline != null ? o.hline : -Infinity, ...(o.refs || []).map((r) => r.v));
    if (!isFinite(lo)) lo = 0; if (!isFinite(hi)) hi = 1;
    if (hi - lo < 1) { hi += 0.5; lo -= 0.5; }
    const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
    const x = (i) => L + (n <= 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (n - 1));
    const y = (v) => T + ((hi - v) * (H - T - B)) / (hi - lo);
    let g = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const v = lo + ((hi - lo) * i) / ticks;
      g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${v.toFixed(1)}</text>`;
    }
    if (o.zoneAbove && o.hline != null) {
      g += `<rect x="${L}" y="${T}" width="${W - L - R}" height="${Math.max(0, y(o.hline) - T)}" class="zone"/><text x="${W - R - 4}" y="${T + 12}" class="axis zlabel" text-anchor="end">zona peringatan</text>`;
    }
    if (o.band) g += `<rect x="${L}" y="${y(o.band[1])}" width="${W - L - R}" height="${y(o.band[0]) - y(o.band[1])}" class="band"/><text x="${W - R - 4}" y="${y(o.band[1]) + 13}" class="axis" text-anchor="end">${PP.esc(o.bandLabel || '')}</text>`;
    if (o.hline != null) g += `<line x1="${L}" x2="${W - R}" y1="${y(o.hline)}" y2="${y(o.hline)}" class="hline"/><text x="${L + 4}" y="${y(o.hline) - 5}" class="axis danger">${PP.esc(o.hlineLabel || '')}</text>`;
    if (o.zero) g += `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" class="zero"/>`;
    (o.refs || []).forEach((r) => {
      g += `<line x1="${L}" x2="${W - R}" y1="${y(r.v)}" y2="${y(r.v)}" class="refline ${r.cls || ''}"/><text x="${L + 4}" y="${y(r.v) - 5}" class="axis reftext">${PP.esc(r.label)}</text>`;
    });
    const pts = vals.map((v, i) => x(i) + ',' + y(v)).join(' ');
    if (o.area) g += `<polygon points="${x(0)},${y(Math.max(lo, 0))} ${pts} ${x(n - 1)},${y(Math.max(lo, 0))}" class="area"/>`;
    g += `<polyline points="${pts}" class="line ${o.cls || ''}"/>`;
    vals.forEach((v, i) => {
      const hot = o.hot && o.hot(v, i);
      g += `<circle cx="${x(i)}" cy="${y(v)}" r="${i === n - 1 ? 5 : 3.5}" class="dot ${hot ? 'hot' : ''} ${o.open && o.open(i) ? 'open' : ''}"><title>${PP.esc((o.labels || [])[i] || '')}: ${v.toFixed(2)}</title></circle>`;
      if ((o.labels || [])[i] && (n <= 10 || (n - 1 - i) % 2 === 0)) g += `<text x="${x(i)}" y="${H - 8}" class="axis" text-anchor="middle">${PP.esc(o.labels[i])}</text>`;
    });
    if (o.lastLabel && n) {
      const lx = Math.min(W - R, Math.max(L, x(n - 1)));
      g += `<text x="${lx}" y="${y(vals[n - 1]) - 10}" class="axis last" text-anchor="middle">${vals[n - 1].toFixed(o.digits == null ? 1 : o.digits)}</text>`;
    }
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${PP.esc(o.aria || 'grafik')}">${g}</svg>`;
  };

  /* Penanda malam berbentuk fase bulan */
  PP.moon = function (st, n) {
    const s = 34;
    const body = {
      ok: '<circle cx="17" cy="17" r="12" class="m-full"/>',
      miss: '<circle cx="17" cy="17" r="12" class="m-miss"/><path d="M9 25L25 9" class="m-x"/>',
      today: '<circle cx="17" cy="17" r="12" class="m-ring"/><path d="M17 5a12 12 0 0 1 0 24a8 12 0 0 0 0-24z" class="m-half"/>',
      rec: '<circle cx="17" cy="17" r="12" class="m-rec"/>',
      upcoming: '<circle cx="17" cy="17" r="12" class="m-dot"/>',
    }[st] || '';
    return `<svg class="moon ${st}" width="${s}" height="${s}" viewBox="0 0 34 34" aria-hidden="true">${body}${st === 'upcoming' ? `<text x="17" y="21.5" text-anchor="middle">${n}</text>` : ''}</svg>`;
  };

  PP.donut = function (p, size, label, cls) {
    const r = 15.9, c = 2 * Math.PI * r;
    return `<div class="donut ${cls || ''}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="${r}" class="d-bg"/><circle cx="18" cy="18" r="${r}" class="d-fg" stroke-dasharray="${(p * c).toFixed(2)} ${c.toFixed(2)}"/></svg><div class="d-txt"><b>${label}</b></div></div>`;
  };
})();
