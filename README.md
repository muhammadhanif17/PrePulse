# PrePulse Dashboard

Purwarupa web untuk PrePulse, sistem pemantauan risiko preeklamsia yang membaca sinyal PPG dari jari ibu hamil saat tidur. Repo ini berisi dua sisi aplikasi: aplikasi untuk ibu dan dashboard untuk bidan puskesmas. Keduanya memakai data yang sama, jadi aksi di satu sisi langsung terlihat di sisi lain.

Dibuat oleh Kelompok 10 kelas C, mata kuliah Internet of Things, S1 Informatika Universitas Diponegoro:

- Ibnu Farrel Athailah Firdaus (24060125120022)
- Muhammad Hanif (24060125130083)
- Mochammad Farrel Abyantara (24060125140161)

## Cara menjalankan

Tidak ada build, tidak ada dependensi, dan tidak butuh internet. Buka `index.html` di Chrome atau Edge (klik dua kali juga bisa). Tanpa hash, yang muncul adalah mode demo. Bilah atas demo punya tombol untuk pindah tampilan:

| Alamat | Isi |
|---|---|
| `index.html` atau `index.html#demo` | Aplikasi ibu (bingkai HP) dan dashboard bidan berdampingan. Ini tampilan bawaan untuk presentasi dan video. |
| `index.html#ibu` | Aplikasi ibu saja. Tampilannya menyesuaikan layar: tab bawah di HP, rail ikon di tablet, sidebar dan dua kolom di laptop. |
| `index.html#bidan` | Dashboard bidan saja. Tata letaknya menyesuaikan lebar layar (sidebar, rail, atau tab bawah). |
| `index.html#awal` | Halaman pembuka berisi penjelasan singkat dan tautan ke ketiga tampilan di atas. |

Ibu dan bidan juga bisa dibuka di dua tab berbeda. Perubahan di satu tab ikut muncul di tab lainnya.

Data disimpan di localStorage browser. Untuk mengulang dari awal, pakai tombol Reset data di mode demo atau di menu Pengaturan bidan.

## Yang bisa dilakukan

Sisi ibu (contoh pengguna: Siti Rahmawati, 27 minggu):

- melihat jadwal malam ini dan status 5 malam dalam blok yang sedang berjalan, lengkap dengan gelombang nadi dan kualitas sinyal simulasi saat malam berjalan
- centang tiga hal sebelum tidur, mulai rekam, lalu menyelesaikan rekaman di pagi hari
- menerima pesan dari bidan dan menjawab lewat tombol konfirmasi
- melaporkan keluhan, misalnya sakit kepala berat atau pandangan kabur
- mengatur jam pengingat dan membaca panduan pemakaian alat

Ibu tidak melihat skor risiko, nilai D, atau CUSUM. Yang membaca hasil analisis adalah bidan, dan bidan yang memutuskan tindak lanjutnya.

Sisi bidan:

- ringkasan harian berisi jumlah ibu yang perlu perhatian dan rekaman semalam
- daftar ibu yang diurutkan berdasarkan peringatan dan perkiraan risiko, lengkap dengan filter dan pencarian
- halaman detail tiap ibu: grafik D per blok dengan dua acuan (garis nol kurva kehamilan normal dan garis baseline ibu sendiri), grafik CUSUM dengan zona peringatan di atas ambang h, bilah pemicu risiko (riwayat, tekanan darah, tren D, ditambah status protein urin), gelombang PPG simulasi untuk blok aktif, riwayat tensi dan MAP, faktor risiko, kepatuhan pemakaian, serta baterai alat
- mengirim instruksi, mencatat hasil kunjungan (tensi dan protein urin), dan membuat rujukan ke rumah sakit
- kotak pesan untuk semua ibu
- mengubah parameter k, h, dan batas kategori risiko untuk melihat pengaruhnya

Tombol bergaris putus-putus adalah simulasi. Tombol ini menggantikan hal yang di dunia nyata datang dari alat atau dari waktu, misalnya pagi tiba atau satu malam berlalu.

## Skenario demo

Urutan ini sudah disiapkan lewat data contoh dan memakan waktu sekitar tiga menit.

1. Buka `#demo` lalu klik Reset data.
2. Di HP ibu, tekan "Mulai rekam malam ini", centang ketiga hal, tekan "Mulai rekam", lalu "Simulasi: pagi tiba".
3. Malam itu adalah malam ke-3 dari blok ke-7, jadi D blok bisa dihitung. Nilainya 1,9. CUSUM Siti naik dari 1,9 ke 3,3 dan melewati ambang 3. Dashboard bidan memunculkan peringatan dan Siti pindah ke urutan pertama.
4. Bidan membuka detail Siti, menjelaskan grafik D dan CUSUM, lalu mengirim instruksi "Minta datang periksa".
5. Notifikasi muncul di HP ibu. Ibu menekan "Saya akan datang", dan status pesan di sisi bidan berubah menjadi Dikonfirmasi.
6. Bidan mencatat kunjungan dengan tensi 142/92 dan protein urin +1. Risiko naik ke sekitar 85%, kemudian bidan membuat rujukan ke RS. Pesan rujukan masuk ke HP ibu.

## Perhitungan

```
MAP      = (sistolik + 2 x diastolik) / 3
D        = (perubahan RI ibu - perubahan RI normal) / variasi wajar
S_baru   = maks(0, S_lama + D - k)        peringatan jika S_baru > h
z        = b0 + b1 x Riwayat + b2 x MAP + b3 x D
Risiko   = 1 / (1 + e^(-z))
```

Nilai yang dipakai di demo: k = 0,5, h = 3, b0 = -13, b1 = 1,3, b2 = 0,11, b3 = 0,8. Kategori risiko: sedang mulai 15%, tinggi mulai 40%. Riwayat bernilai 1 kalau ibu punya minimal satu faktor risiko tinggi atau minimal dua faktor risiko sedang.

Koefisien regresi di atas hanya contoh supaya angkanya masuk akal untuk demo. Nilainya belum dilatih dari data pasien mana pun. Nilai D per blok juga sudah ditentukan di data contoh, bukan dihitung dari sinyal PPG sungguhan.

## Batasan

- Belum ada server. Pendaftaran ibu baru dan pencetakan surat rujukan hanya menampilkan pesan bahwa fitur itu butuh backend.
- Belum tersambung ke alat. Data rekaman datang dari tombol simulasi.
- Jadwal blok di demo: 5 malam berturut-turut, minimal 3 malam supaya D dihitung, jarak antarblok 14 hari.
- Semua nama, nomor HP, dan angka adalah data contoh.

## Struktur berkas

```
index.html       memuat CSS dan empat skrip
css/style.css    seluruh gaya
fonts/           Schibsted Grotesk (lisensi OFL), dipakai tanpa internet
js/core.js       ikon, data contoh, rumus, penyimpanan bersama, grafik
js/ibu.js        aplikasi ibu
js/bidan.js      dashboard bidan
js/main.js       pemilih tampilan (#demo, #ibu, #bidan)
AGENTS.md        panduan untuk agen AI yang mengubah kode ini
```
