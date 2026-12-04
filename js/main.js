/* Router sederhana: #ibu, #bidan, #demo, atau halaman awal. */
(function () {
  const PP = window.PP, I = PP.icon;
  const app = document.getElementById('app');
  const mode = (location.hash || '').replace('#', '');
  document.body.dataset.mode = mode || 'awal';

  if (mode === 'ibu') {
    app.innerHTML = '<div class="solo-ibu" id="ibu"></div>';
    PP.IbuApp(document.getElementById('ibu'), { standalone: true });
  } else if (mode === 'bidan') {
    app.innerHTML = '<div class="solo-bidan" id="bidan"></div>';
    PP.BidanApp(document.getElementById('bidan'), { standalone: true });
  } else if (mode === 'demo') {
    app.innerHTML = `<div class="demo">
      <div class="demo-bar"><a href="#" class="brand-sm">${I('pulse', 20)}<span>PrePulse</span></a><span class="demo-t">Mode demo: aplikasi ibu dan dashboard bidan terhubung langsung</span><button type="button" class="btn ghost sm" id="demo-reset">${I('refresh', 16)} Reset data</button></div>
      <div class="demo-grid">
        <div class="demo-l"><span class="frame-lbl">Aplikasi ibu (Siti Rahmawati)</span><div class="phone"><div class="phone-in" id="ibu"></div></div></div>
        <div class="demo-r"><span class="frame-lbl">Dashboard bidan, Puskesmas Sukamaju</span><div class="bidan-frame" id="bidan"></div></div>
      </div></div>`;
    PP.IbuApp(document.getElementById('ibu'), {});
    PP.BidanApp(document.getElementById('bidan'), {});
    document.getElementById('demo-reset').onclick = () => { if (confirm('Kembalikan data demo ke awal?')) PP.store.reset(); };
  } else {
    app.innerHTML = `<div class="landing">
      <section class="land-hero">
        <div class="land-in">
          <div class="land-brand"><span class="logo inv">${I('pulse', 24)}</span><b>PrePulse</b></div>
          <h1>Alat di jari ibu saat tidur, hasilnya dibaca bidan di puskesmas.</h1>
          <p>Purwarupa sistem skrining dan pemantauan risiko preeklamsia. Kelompok 10, mata kuliah Internet of Things, Informatika UNDIP.</p>
        </div>
      </section>
      <div class="land-in land-body">
        <h2>Mau buka yang mana?</h2>
        <nav class="land-list">
          <a class="land-row" href="#demo"><span class="lr-ic">${I('pulse', 24)}</span><span class="lr-t"><b>Mode demo</b><small>Aplikasi ibu dan dashboard bidan dalam satu layar. Pakai ini untuk presentasi.</small></span><span class="lr-go">Buka demo ${I('right', 16)}</span></a>
          <a class="land-row" href="#ibu"><span class="lr-ic">${I('phone', 24)}</span><span class="lr-t"><b>Aplikasi ibu</b><small>Pengingat malam, rekam tidur, pesan dari bidan, lapor keluhan.</small></span><span class="lr-go">Buka aplikasi ${I('right', 16)}</span></a>
          <a class="land-row" href="#bidan"><span class="lr-ic">${I('users', 24)}</span><span class="lr-t"><b>Dashboard bidan</b><small>Urutan ibu yang perlu dicek, grafik D dan CUSUM, instruksi, rujukan.</small></span><span class="lr-go">Buka dashboard ${I('right', 16)}</span></a>
        </nav>
        <div class="land-foot"><button type="button" class="link-btn" id="land-reset">${I('refresh', 16)} Kembalikan data demo ke awal</button>
        <p class="fine">Nama dan angka di sini contoh. Koefisien model belum dikalibrasi dengan data pasien.</p></div>
      </div></div>`;
    document.getElementById('land-reset').onclick = () => { PP.store.reset(); PP.toast(document.body, 'Data demo dikembalikan ke awal.'); };
  }
  window.addEventListener('hashchange', () => location.reload());
})();
