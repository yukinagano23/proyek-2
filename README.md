# Random Decision Maker

Random Decision Maker adalah aplikasi web satu halaman untuk memilih satu opsi secara acak memakai **roda putar (spin wheel)**. Cocok untuk urusan sehari-hari yang bikin bingung, seperti menentukan menu makan siang, tempat ngopi, destinasi liburan, atau giliran siapa yang traktir.

Dibangun dengan **HTML, CSS, dan JavaScript murni**, tanpa framework, tanpa library, dan tanpa proses build. Seluruh data tersimpan di browser pengguna.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Screenshot](#screenshot)
- [Teknologi](#teknologi)
- [Struktur Proyek](#struktur-proyek)
- [Cara Menjalankan](#cara-menjalankan)
- [Panduan Penggunaan](#panduan-penggunaan)
- [Cara Kerja Roda](#cara-kerja-roda)
- [Aturan dan Validasi](#aturan-dan-validasi)
- [Penyimpanan Data](#penyimpanan-data)
- [Responsif dan Aksesibilitas](#responsif-dan-aksesibilitas)
- [Kustomisasi](#kustomisasi)
- [Dukungan Browser](#dukungan-browser)
- [Kekurangan](#kekurangan)
- [Rencana Pengembangan](#rencana-pengembangan)

## Fitur Utama

- **Input pilihan tanpa batas jumlah.** Pilihan ditambahkan lewat kolom teks, boleh sebanyak yang diinginkan.
- **Daftar pilihan yang bisa dihapus satu per satu**, lengkap dengan titik warna yang sama dengan warna segmen di roda.
- **Roda putar** dengan segmen berwarna, label pilihan di tiap segmen, pointer di bagian atas, dan hiasan lampu pada bingkai.
- **Tombol ACAK** yang memutar roda 3-5 putaran selama sekitar 4 detik dengan perlambatan halus, lalu berhenti tepat di segmen pemenang.
- **Pop-up hasil** berisi nama pemenang dalam huruf besar, efek confetti, serta tombol *Putar Lagi*, *Tutup*, dan *Hapus pilihan ini*.
- **Inspirasi Cepat**: tiga daftar siap pakai (Makan Siang, Ngopi Sore, Liburan) yang mengganti isi daftar dengan satu klik.
- **Urungkan** (undo) selama 5 detik setelah aksi yang menghapus banyak data: Hapus semua, pemakaian Inspirasi Cepat, dan Hapus pilihan ini.
- **Auto-save**: daftar pilihan tersimpan otomatis di browser dan dimuat lagi saat halaman dibuka kembali.
- **Tampilan responsif** dua kolom di desktop dan satu kolom di layar kecil.
- **Menghormati preferensi "kurangi gerakan"** dari sistem operasi.

## Screenshot

### Tampilan Awal (Desktop)

<img width="1349" height="639" alt="gambar" src="https://github.com/user-attachments/assets/6646690d-1822-45b9-9546-b3f0f9b6aa0d" />

Daftar pilihan di kiri, roda dan tombol ACAK di kanan, dengan 5 pilihan contoh.

### Pilihan Belum Cukup

<img width="1351" height="641" alt="gambar" src="https://github.com/user-attachments/assets/e2e95a47-6747-4ceb-a719-6385ad989b4a" />

Roda kosong, pesan "Pilihan Belum Cukup", dan tombol ACAK nonaktif.

### Roda Sedang Berputar

<img width="1352" height="638" alt="gambar" src="https://github.com/user-attachments/assets/56f9835d-1ae7-45f2-a907-5cdd4eb45732" />

Tombol berubah menjadi "Memutar...", roda tampak blur gerak, dan seluruh form terkunci.

### Pop-up Hasil

<img width="1350" height="640" alt="gambar" src="https://github.com/user-attachments/assets/a06478ec-b937-4b5d-9e53-09e6574b0f62" />

Pemenang tampil besar bersama confetti dan tombol aksi.

### Tampilan Mobile

<img width="300" height="1103" alt="Tampilan mobile Random Decision Maker" src="https://github.com/user-attachments/assets/845de36a-41a9-4bd9-9356-8925c8da1e48" />

Satu kolom: roda di atas, daftar pilihan di bawahnya.


## Teknologi

| Bagian | Keterangan |
|---|---|
| HTML5 | Struktur halaman, elemen `<dialog>` untuk pop-up hasil, `<fieldset>` untuk mengunci form saat roda berputar |
| CSS3 | Variabel CSS, Grid, Flexbox, `aspect-ratio`, `@keyframes`, media query responsif dan `prefers-reduced-motion` |
| JavaScript (vanilla) | Logika daftar, gambar roda di Canvas, animasi putar dengan `requestAnimationFrame`, penyimpanan data |
| Canvas 2D | Menggambar roda (segmen, label, bingkai, lampu) dengan dukungan layar resolusi tinggi |
| Web Crypto API | `crypto.getRandomValues` untuk pengacakan |
| localStorage | Penyimpanan daftar pilihan |
| Google Fonts | Font *Plus Jakarta Sans* (opsional, ada font cadangan) |

## Struktur Proyek

```
random-decision-maker/
├── index.html     # Kerangka halaman: header, daftar pilihan, roda, pop-up hasil, toast
├── style.css      # Seluruh tampilan, animasi, dan responsivitas
├── script.js      # Logika aplikasi: daftar, roda, animasi, penyimpanan
├── README.md
└── screenshots/   # Gambar tangkapan layar untuk README
```

## Cara Menjalankan

Tidak ada dependensi dan tidak ada proses build.

**Cara 1: buka langsung.** Klik dua kali `index.html` di file explorer.

**Cara 2: server lokal.**

```bash
# Windows
py -m http.server 8000

# macOS / Linux
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`. Alternatif lain: ekstensi **Live Server** di VS Code, atau `npx http-server -p 8000` jika Node.js terpasang.

> Font Plus Jakarta Sans dimuat dari Google Fonts, jadi perlu koneksi internet. Tanpa internet, halaman tetap berfungsi dengan font bawaan sistem.

## Panduan Penggunaan

### 1. Menambah Pilihan

1. Ketik pilihan di kolom **Tulis pilihan**, misalnya `Nasi Goreng`.
2. Tekan tombol **Tambah** atau tombol `Enter`.
3. Pilihan muncul di daftar dan langsung menjadi segmen baru di roda.

Jika kolom kosong lalu ditambahkan, muncul pesan **"Pilihan tidak boleh kosong"**. Pesan hilang saat pengguna mulai mengetik.

### 2. Menghapus Pilihan

- **Satu per satu:** tekan ikon silang di kanan item.
- **Semua sekaligus:** tekan **Hapus semua** di bawah daftar. Muncul notifikasi dengan tombol **Urungkan** selama 5 detik.

### 3. Memakai Inspirasi Cepat

Tekan salah satu chip di kartu **Inspirasi Cepat**. Isi daftar diganti dengan daftar contoh, dan tombol **Urungkan** tersedia jika ingin kembali ke daftar sebelumnya.

| Chip | Isi |
|---|---|
| Makan Siang | Nasi Goreng, Mie Ayam, Soto Ayam, Sate Ayam, Bakso, Gado-gado, Nasi Padang |
| Ngopi Sore | Kopi Susu, Americano, Latte, Cappuccino, Teh Tarik, Matcha |
| Liburan | Pantai, Pegunungan, Yogyakarta, Bali, Bandung, Labuan Bajo |

### 4. Memutar Roda

1. Pastikan ada minimal **2 pilihan**. Selama kurang dari 2, tombol **ACAK** nonaktif dan roda menampilkan pesan bantuan.
2. Tekan **ACAK**. Tombol berubah menjadi **Memutar...**, roda berputar, dan form di kolom kiri terkunci sampai roda berhenti.
3. Setelah berhenti, pop-up hasil muncul.

### 5. Pop-up Hasil

| Tombol | Fungsi |
|---|---|
| **Putar Lagi** | Menutup pop-up dan langsung memutar roda lagi |
| **Tutup** | Menutup pop-up. Bisa juga dengan tombol `Esc` atau klik area gelap di luar pop-up |
| **Hapus pilihan ini** | Menghapus pemenang dari daftar (cocok untuk mode "gantian", dengan tombol Urungkan) |

### 6. Navigasi Header

- **Putar Roda** dan **Daftar Pilihan** menggulirkan halaman ke bagian terkait. Pada layar kecil, ini berguna karena roda dan daftar tersusun vertikal.
- Ikon pengguna di pojok kanan hanya dekorasi sesuai desain. Aplikasi tidak memiliki login.

## Cara Kerja Roda

1. **Pemenang ditentukan lebih dulu.** Saat ACAK ditekan, satu indeks pemenang dipilih dengan `crypto.getRandomValues`, lalu animasi dihitung agar roda berhenti di segmen itu.
2. **Titik berhenti dibuat acak di dalam segmen**, pada rentang 15% sampai 85% lebar segmen, sehingga pointer tidak pernah tepat di garis batas dua segmen.
3. **Animasi** berjalan dengan `requestAnimationFrame`: 3 sampai 5 putaran penuh ditambah selisih sudut menuju segmen pemenang, dengan kurva perlambatan *ease-out quart* selama 4,4 detik.
4. **Efek tambahan:** blur gerak ringan (maksimal 2,2 px) pada saat roda cepat, dan pointer bergoyang setiap melewati batas segmen.
5. **Gambar roda** dibuat di Canvas dan digambar ulang saat daftar berubah, ukuran layar berubah, atau font selesai dimuat. Ukuran huruf label menyesuaikan jumlah segmen, dan label yang terlalu panjang dipotong dengan tanda `…`.
6. **Warna segmen** memakai 8 warna secara berulang. Jika segmen terakhir kebetulan sewarna dengan segmen pertama, warnanya diganti agar tidak berdampingan dengan warna sama.

## Aturan dan Validasi

| Aturan | Keterangan |
|---|---|
| Minimal pilihan | 2 pilihan untuk bisa memutar roda |
| Panjang pilihan | Maksimal 40 karakter |
| Spasi | Spasi di awal, akhir, dan spasi ganda dirapikan otomatis |
| Input kosong | Ditolak dengan pesan error |
| Karakter HTML | Di-escape, sehingga teks seperti `<b>` tampil apa adanya dan aman |
| Saat roda berputar | Input, tombol Tambah, tombol hapus, Hapus semua, dan chip inspirasi dikunci |
| Pilihan kembar | Diperbolehkan. Pilihan yang sama dua kali memiliki dua segmen, sehingga peluangnya dua kali lipat |

## Penyimpanan Data

- Daftar pilihan disimpan di **localStorage** dengan kunci `rdm:options`, berupa array teks, misalnya `["Nasi Goreng","Mie Ayam"]`.
- Penyimpanan berjalan otomatis setiap kali daftar berubah.
- Saat dibuka pertama kali (belum ada data tersimpan), daftar berisi 5 pilihan contoh: Nasi Goreng, Mie Ayam, Soto, Sate, dan Bakso. Jika daftar sengaja dikosongkan, kondisi kosong itu yang tersimpan dan contoh tidak muncul lagi.
- Data hanya ada di browser dan perangkat yang dipakai. Tidak ada data yang dikirim ke server.

**Mengembalikan ke daftar contoh:** buka DevTools, pilih *Application*, lalu *Local Storage*, hapus kunci `rdm:options`, dan muat ulang halaman.

## Responsif dan Aksesibilitas

**Responsif**
- Layar lebar: dua kolom (daftar di kiri, roda di kanan), konten dibatasi lebar maksimal 1200 px.
- Layar di bawah 900 px: satu kolom, roda tampil paling atas.
- Layar di bawah 600 px: subjudul header dan ikon pengguna disembunyikan agar header tidak sesak.
- Ukuran roda mengikuti lebar kontainer (maksimal 420 px) dan tetap tajam di layar resolusi tinggi.

**Aksesibilitas**
- Semua kontrol bisa dipakai dengan keyboard, dengan indikator fokus yang jelas.
- Kolom input punya label (tersembunyi secara visual), pesan error memakai `role="alert"`, dan status tombol ACAK diumumkan lewat `aria-live`.
- Canvas roda memiliki `aria-label` yang menyebutkan seluruh isi roda.
- Pop-up memakai elemen `<dialog>` bawaan browser, sehingga fokus terkunci di dalamnya dan `Esc` menutupnya.
- Teks pada segmen memakai warna gelap agar kontras terhadap warna cerah.
- Pada perangkat layar sentuh, area tekan tombol diperbesar hingga 44 px.
- Jika sistem mengaktifkan *reduce motion*, animasi putar dipersingkat menjadi 0,5 detik tanpa blur, dan confetti serta animasi dekoratif dimatikan.

## Kustomisasi

Sebagian besar pengaturan berada di bagian atas `script.js` dan `style.css`.

| Ingin mengubah | Lokasi |
|---|---|
| Jumlah minimal pilihan | `MIN_OPTIONS` di `script.js` |
| Durasi putaran | `SPIN_MS` di `script.js` (dalam milidetik) |
| Jumlah putaran | Baris `const turns = ...` di fungsi `spin()` |
| Warna segmen | Array `COLORS` di `script.js` |
| Daftar contoh awal | `DEFAULT_OPTIONS` di `script.js` |
| Chip Inspirasi Cepat | Objek `PRESETS` di `script.js` dan tombol `data-preset` di `index.html` |
| Batas panjang pilihan | Atribut `maxlength` pada `#option-input` di `index.html` |
| Warna tema (indigo, kuning, dll.) | Variabel `:root` di `style.css` |
| Font | Tautan Google Fonts di `index.html` dan variabel `--font` di `style.css`, serta string font pada fungsi `drawWheel()` |

## Dukungan Browser

Membutuhkan browser modern dengan dukungan `<dialog>`, `aspect-ratio`, `ResizeObserver`, dan Canvas 2D, yaitu Chrome/Edge 88+, Firefox 98+, dan Safari 15.4+. Internet Explorer tidak didukung.

## Kekurangan

Keterbatasan yang ada pada versi saat ini:

**Fungsi**
- Pilihan tidak bisa **diedit** setelah ditambahkan. Perubahan hanya lewat hapus lalu tambah ulang.
- Semua pilihan memiliki **peluang yang sama**. Belum ada bobot atau pengaturan peluang.
- **Pilihan kembar diperbolehkan** tanpa peringatan, padahal bisa membuat peluang tidak seimbang tanpa disadari.
- Hanya ada **satu daftar aktif**. Berganti topik berarti mengganti seluruh isi daftar.
- **Tidak ada riwayat hasil**, jadi hasil putaran sebelumnya tidak bisa dilihat lagi setelah pop-up ditutup.
- Isi **Inspirasi Cepat bersifat tetap** (tertulis di kode) dan tidak bisa diubah dari antarmuka.
- Tombol hapus per item **tidak memiliki Urungkan**, berbeda dengan Hapus semua.

**Tampilan**
- Pada **jumlah pilihan besar** (sekitar 30 ke atas), segmen menjadi sempit, huruf mengecil, dan label sulit dibaca.
- **Label panjang dipotong** di roda. Nama lengkap hanya terlihat di daftar dan pop-up.
- Warna segmen **tidak bisa diatur** pengguna, dan belum ada mode gelap.
- Penanda menu aktif di header **tidak mengikuti posisi gulir**, hanya berubah saat diklik.
- Ikon pengguna di header **hanya hiasan** dan tidak berfungsi.
- Efek blur gerak memakai `filter` pada Canvas dan dapat terasa berat di perangkat berspesifikasi rendah.

**Data dan lingkungan**
- Data **terikat pada satu browser dan satu perangkat**. Membersihkan data situs atau memakai mode incognito menghapusnya, dan tidak ada sinkronisasi antarperangkat.
- Belum ada fitur **ekspor, impor, atau bagikan** daftar.
- **Hanya berbahasa Indonesia**.
- Belum ada **suara atau getaran** saat roda berputar.
- Belum bisa dipasang sebagai aplikasi (PWA) dan belum berfungsi penuh secara offline karena font diambil dari internet.
- Belum ada **pengujian otomatis** di repositori ini.

## Rencana Pengembangan

### Tahap 1: Penyempurnaan dasar

- [ ] Edit teks pilihan langsung di daftar
- [ ] Peringatan atau penggabungan saat menambah pilihan yang sama
- [ ] Urungkan untuk hapus per item
- [ ] Mode **eliminasi**: pemenang otomatis dikeluarkan dari roda untuk undian bergiliran
- [ ] Riwayat hasil (beberapa hasil terakhir lengkap dengan waktu)
- [ ] Suara putaran dan getaran perangkat, dengan tombol untuk menonaktifkan
- [ ] Penanda menu aktif yang mengikuti posisi gulir

### Tahap 2: Fitur lanjutan

- [ ] **Bobot peluang** per pilihan
- [ ] Beberapa daftar tersimpan dengan nama (misalnya "Makan Siang Kantor", "Film Malam Minggu")
- [ ] Preset kustom yang bisa dibuat dan diubah pengguna
- [ ] Ekspor dan impor daftar (JSON dan salin-tempel)
- [ ] Bagikan daftar lewat tautan URL
- [ ] Pengaturan durasi putar dan pemilihan tema warna roda
- [ ] Mode gelap
- [ ] Label panjang yang lebih baik: pemecahan menjadi dua baris dan tampilan nama lengkap saat roda diarahkan kursor

### Tahap 3: Jangkauan lebih luas

- [ ] Dukungan bahasa Inggris (multi-bahasa)
- [ ] PWA: bisa dipasang di layar utama dan berjalan offline, dengan font disimpan lokal
- [ ] Mode kolaborasi: satu tautan ruang yang dipakai banyak orang, dan hasil putaran terlihat serentak
- [ ] Akun opsional untuk sinkronisasi daftar antarperangkat
- [ ] Pengujian otomatis (unit test untuk logika roda dan penyimpanan, serta uji end-to-end) dan CI
- [ ] Audit aksesibilitas menyeluruh dengan pembaca layar

## Lisensi

Tentukan lisensi sesuai kebutuhan proyek (misalnya MIT) dan tambahkan berkas `LICENSE` di folder ini.
