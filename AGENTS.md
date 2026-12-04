# AGENTS.md

Panduan untuk agen AI (Claude Code, Codex, Cursor, dan sejenisnya) yang bekerja di repo ini. Baca sampai habis sebelum mengubah kode.

## Konteks

PrePulse adalah tugas akhir mata kuliah Internet of Things. Alatnya membaca PPG di jari ibu hamil selama tidur, dipakai per blok 3 sampai 5 malam, lalu menghitung defisit adaptasi D dari reflection index (RI). D dibandingkan terhadap dua acuan sekaligus: baseline ibu itu sendiri dan kurva kehamilan normal. Repo ini hanya berisi purwarupa antarmuka, tanpa backend dan tanpa koneksi ke alat. Fungsinya untuk demo di video presentasi.

Ada dua pengguna:

- Ibu hamil, lewat aplikasi HP. Tugasnya memakai alat, menjawab instruksi, dan melapor keluhan.
- Bidan puskesmas, lewat dashboard. Tugasnya membaca hasil, menentukan prioritas, lalu memberi instruksi atau rujukan.

## Aturan yang tidak boleh dilanggar

1. Aplikasi ibu tidak pernah menampilkan skor risiko, nilai D, CUSUM, atau pesan sistem berjenis `peringatan` dan `analisis`. Filter di `pesan()` pada `js/ibu.js` hanya meloloskan pesan bidan, pesan ibu, dan pesan sistem berjenis `rekaman`. Kalau menambah jenis pesan sistem baru, putuskan dulu apakah ibu boleh melihatnya.
2. Tanpa build step dan tanpa ES module. Pengguna membuka berkas lewat `file://`, dan di sana `import` diblokir browser. Semua kode memakai `<script>` biasa dan menempel ke namespace global `window.PP`.
3. Tanpa dependensi dari CDN. Font sudah ada di folder `fonts/`, jadi aplikasi tetap jalan tanpa internet.
4. Koefisien regresi (`b0` sampai `b3` di `PP.DEFAULT_PARAMS`) adalah angka contoh. Jangan menulis di UI atau dokumen bahwa angka itu hasil penelitian atau sudah divalidasi.
5. Semua teks antarmuka berbahasa Indonesia yang baku tapi santai. Tidak memakai emoji, tidak memakai tanda pisah panjang, tidak memakai kutip lengkung, dan tidak menyambung informasi dengan titik tengah. Ikon dibuat dengan SVG garis lewat `PP.icon(nama, ukuran)`.
6. Jangan memakai nama anggota kelompok sebagai data contoh pasien atau bidan.

## Cara kerja kode

`js/core.js` berisi semua yang dipakai bersama:

- `PP.seed()` membuat data awal: delapan ibu, parameter, dan beberapa pesan. Satuan waktunya hari: `s.base` adalah nomor hari lokal saat data dibuat, `s.offset` bertambah setiap tombol "lewati satu malam" ditekan, dan `PP.today(s)` adalah `base + offset`.
- Tiap pasien punya `blocks` (blok yang sudah selesai, masing-masing dengan `start`, `nights`, dan `D`), `cur` (blok yang sedang berjalan, atau `null`), dan `dPlan` (antrean nilai D untuk blok berikutnya). D dari `dPlan` dipakai saat blok mendapat malam ke-3.
- Fungsi hitung bersifat murni dan menerima state: `PP.risk`, `PP.cusum`, `PP.alerts`, `PP.priority`, `PP.nightStatus`, `PP.missStreak`.
- Fungsi aksi mengubah state: `PP.recordNight`, `PP.passNight`, `PP.pushMsg`, `PP.closeBlockIfDone`, `PP.startBlockIfDue`.
- `PP.store` menyimpan state di localStorage dengan kunci `prepulse-demo-v1`. Setiap perubahan harus lewat `PP.store.update(fn, origin)`. Nilai `origin` yang dipakai: `'ibu'`, `'bidan'`, `'bidan-silent'` (tidak memicu render ulang di bidan), `'reset'`, dan `'remote'` (perubahan dari tab lain lewat event `storage`).
- `PP.patch(root, html)` mengganti isi elemen sambil menjaga isian form, fokus, posisi gulir elemen bertanda `data-scroll`, dan toast. Input yang nilainya harus diambil dari state, bukan dari isian lama, diberi atribut `data-fresh`.

`js/ibu.js` dan `js/bidan.js` memakai pola yang sama. Ada objek `ui` untuk state lokal (rute, modal, filter), satu fungsi `render()` yang membangun seluruh HTML sebagai string, dan event delegation lewat atribut `data-act` untuk klik serta `data-form` untuk submit. Saat menambah tombol, cukup beri `data-act="nama"` lalu tangani di listener klik. Jangan memasang listener per elemen, karena elemennya dibuat ulang setiap render.

Ukuran dashboard bidan ditentukan oleh lebar elemennya sendiri lewat `ResizeObserver`, bukan oleh lebar jendela: di bawah 700 px menjadi `sm`, di bawah 1100 px menjadi `md`, selebihnya `lg`. Ini sengaja, supaya dashboard di dalam mode demo yang lebih sempit tetap menyesuaikan diri. CSS-nya memakai kelas `.s-sm`, `.s-md`, dan `.s-lg` pada `.b-shell`.

## Skenario demo yang harus tetap jalan

Video presentasi bergantung pada urutan ini. Setelah mengubah data contoh atau rumus, cek lagi bahwa hasilnya masih sama:

- Saat awal, Nur Hidayah ada di urutan pertama dengan status waspada (CUSUM sekitar 2,3 dari 3), dan Siti di urutan kedua (CUSUM 1,9).
- Siti merekam malam ke-3, D blok ke-7 menjadi 1,9, CUSUM naik ke 3,3, peringatan muncul, dan Siti pindah ke urutan pertama.
- Tensi 142/92 dengan protein urin +1 membuat risiko Siti sekitar 85% (kategori tinggi).

Kalau nilai `k`, `h`, koefisien, atau `dPlan` Siti diubah, angka-angka di atas ikut berubah. Perbarui juga bagian "Skenario demo" di README.

## Tampilan

Warna utama biru kobalt (`--brand: #2447C8`), diambil dari warna manset tensimeter. Biru dipilih supaya tidak bentrok dengan merah yang khusus dipakai untuk tanda bahaya. Malam dan semua yang berhubungan dengan tidur memakai indigo (`--night: #171B3D`), dan rekaman yang berhasil digambar sebagai bulan purnama berwarna `--moon`. Latar halaman putih kebiruan (`#F4F5F9`), kartu putih polos dengan garis 1 px, tanpa bayangan dan tanpa gradasi. Teks memakai tinta indigo gelap `--ink`, bukan hitam. Merah (`--bad`), kuning tua (`--warn`), dan hijau (`--ok`) hanya untuk status.

Huruf: Schibsted Grotesk, disimpan di folder `fonts/` supaya tetap tampil saat tidak ada internet. Jangan kembali ke Plus Jakarta Sans atau Inter, dan jangan menambah font kedua.

Hal yang sengaja dihindari karena membuat tampilan terlihat seperti buatan AI:

- latar krem atau putih tulang, juga kombinasi teal dan emas
- label kecil berhuruf kapital di atas setiap judul
- deretan informasi yang dipisah titik tengah; pakai koma atau elemen terpisah
- kartu membulat besar dengan bayangan lembut di semua tempat
- efek kaca (blur) dan gradasi sebagai hiasan

Bagian yang boleh paling mencolok hanya dua: kartu malam indigo di beranda ibu dan blok biru di halaman awal. Sisanya dibuat tenang. Sudut kartu 12 px, tombol 8 px, chip 6 px. Tombol simulasi selalu `.btn.sim` dengan garis putus-putus supaya penonton bisa membedakannya dari fitur sungguhan.

## Tata letak adaptif

Aplikasi ibu dan dashboard bidan sama-sama mengukur lebar elemennya sendiri dengan `ResizeObserver`, lalu memberi kelas `s-sm`, `s-md`, atau `s-lg` pada pembungkus utama (`.i-shell` untuk ibu, `.b-shell` untuk bidan).

| Ukuran | Ibu (`.i-shell`) | Bidan (`.b-shell`) |
|---|---|---|
| `sm` (HP) | di bawah 640 px: tab bawah, satu kolom, lembar keluhan muncul dari bawah | di bawah 700 px: tab bawah, daftar ibu berbentuk baris |
| `md` (tablet) | 640 sampai 1080 px: rail ikon di kiri, satu kolom selebar 720 px | 700 sampai 1100 px: rail ikon, daftar berbentuk baris |
| `lg` (laptop) | 1080 px ke atas: sidebar, beranda dua kolom, panduan dua kolom | 1100 px ke atas: sidebar, tabel lengkap |

Karena yang diukur adalah elemennya, bukan jendela, aplikasi ibu di dalam bingkai HP pada mode demo tetap memakai tampilan `sm` walaupun layarnya laptop. Aturan CSS khusus ibu di tablet dan laptop selalu diawali `.i-shell.s-md` atau `.i-shell.s-lg` supaya tidak ikut mengenai dashboard bidan, yang juga memakai kelas `s-md` dan `s-lg`.

## Menguji

Tidak ada test otomatis di repo. Cara cepat untuk memeriksa:

1. Buka `index.html#demo`, klik Reset data, lalu jalankan skenario demo di README dari awal sampai akhir.
2. Buka console browser. Tidak boleh ada error.
3. Cek `#ibu` dan `#bidan` di tiga lebar jendela: sekitar 1400 px, 820 px, dan 390 px.
4. Buka `#ibu` dan `#bidan` di dua tab, kirim pesan dari salah satunya, lalu pastikan pesan muncul di tab lain.

Kalau tersedia Playwright, skrip pengujian bisa membuka `file:///.../index.html#demo` lalu mengklik elemen di dalam `#ibu` dan `#bidan`. Mengganti hash akan memuat ulang halaman (lihat `main.js`). Karena itu pakai `goto` saja, tanpa `reload` setelahnya.

## Di luar cakupan

Hal berikut belum dikerjakan dan sebaiknya tidak ditambahkan tanpa diminta: login, backend atau database, koneksi Bluetooth ke alat, pengiriman notifikasi sungguhan, dan pengolahan sinyal PPG. Kalau suatu fitur butuh salah satunya, tampilkan toast yang menjelaskan bahwa fitur itu butuh backend, seperti yang sudah dilakukan tombol "Daftarkan ibu".
