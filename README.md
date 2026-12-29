# LumiCare

Sistem Pakar Identifikasi Jenis Penyakit Wajah dengan metode **Forward Chaining** dan **Certainty Factor (CF)**.
Dibuat dengan HTML, CSS, JavaScript, PHP, dan MySQL (XAMPP).

---

## 1. Cara Menjalankan di XAMPP

1. Buka **XAMPP Control Panel**, klik **Start** pada **Apache** dan **MySQL**.
2. Buka `http://localhost/phpmyadmin`, klik tab **Impor** (Import), pilih file
   `database/sistem_pakar_jerawat.sql`, lalu klik **Go / Kirim**.
3. Ekstrak file zip ini ke dalam `C:\xampp\htdocs\`.
   Hasil akhirnya harus seperti ini: `C:\xampp\htdocs\lumicare\index.html`
   (jangan sampai menjadi `lumicare\lumicare`).
4. Buka di browser: **http://localhost/lumicare/**

> Jangan buka dengan klik dua kali `index.html`. Kalau alamatnya diawali `C:/...` atau `file://`,
> web tidak bisa terhubung ke database dan muncul tulisan "Failed to fetch".

### Akun awal

Akun dibuat otomatis oleh `config/koneksi.php` saat web pertama dibuka.
Semua akun memakai kata sandi **123**.

| Username  | Peran |
|-----------|-------|
| `ariel`   | Admin |
| `dian`    | Admin |
| `hamut`   | User  |
| `sari`    | User  |
| `yohanis` | User  |

---

## 2. Struktur Folder

```
lumicare/
|-- index.html                  Kerangka halaman (kosong, diisi oleh JavaScript)
|-- README.md                   File ini
|
|-- css/                        Tampilan (warna, ukuran, tata letak)
|   |-- 01-dasar.css            Warna dan pengaturan dasar
|   |-- 02-komponen.css         Tombol, label, form, kartu, tabel
|   |-- 03-auth.css             Halaman Login dan Daftar
|   |-- 04-user.css             Halaman user (Beranda, Periksa, Hasil, Profil)
|   |-- 05-admin.css            Halaman admin
|   |-- 06-modal-toast.css      Pop-up dan notifikasi
|   `-- 07-responsif.css        Penyesuaian untuk layar kecil
|
|-- js/                         Logika dan isi halaman
|   |-- config.js               Data, konstanta, dan state aplikasi
|   |-- main.js                 Titik awal aplikasi
|   |-- core/
|   |   |-- api.js              Penghubung ke PHP / database
|   |   |-- inferensi.js        PERHITUNGAN Forward Chaining + CF
|   |   |-- router.js           Menentukan halaman yang tampil
|   |   |-- helper.js           Fungsi bantu (notifikasi, format angka, dll)
|   |   |-- ikon.js             Kumpulan ikon SVG
|   |   `-- error-koneksi.js    Halaman peringatan jika database gagal terhubung
|   |-- auth/
|   |   `-- auth.js             Login, Daftar, Keluar
|   |-- user/
|   |   |-- navbar.js           Menu atas
|   |   |-- beranda.js          Halaman Beranda
|   |   |-- periksa.js          Halaman Periksa (2 langkah)
|   |   |-- hasil.js            Halaman Hasil Diagnosis
|   |   `-- profil.js           Profil, Riwayat, Edit Profil
|   `-- admin/
|       |-- layout.js           Sidebar dan topbar admin
|       |-- dashboard.js        Dashboard
|       |-- gejala.js           Kelola Gejala
|       |-- penyakit.js         Kelola Jenis Penyakit
|       |-- aturan.js           Kelola Aturan dan Relasi (CF pakar)
|       |-- saran.js            Kelola Saran
|       |-- pengguna.js         Kelola Pengguna
|       `-- profil-admin.js     Profil Administrator
|
|-- images/
|   `-- gambar1.png             Gambar di halaman Beranda
|
|-- api/
|   `-- api.php                 Backend PHP: membaca dan menyimpan data ke MySQL
|
|-- config/
|   `-- koneksi.php             Pengaturan koneksi MySQL
|
`-- database/
    `-- sistem_pakar_jerawat.sql   Struktur tabel dan data awal
```

### Mengapa HTML-nya hanya satu file?

Aplikasi ini bertipe **SPA (Single Page Application)**. `index.html` hanya berisi
tiga kotak kosong (`#app`, `#modal-root`, `#toast-root`). Isi setiap halaman dibuat oleh
JavaScript dan dimasukkan ke kotak `#app`. Itu sebabnya satu file JavaScript berisi banyak
potongan HTML. Di versi ini potongan itu sudah dipisah per halaman supaya mudah dicari.

---

## 3. Alur Kerja Aplikasi

```
Browser membuka index.html
   -> js/main.js memanggil syncDatabase()
   -> js/core/api.js meminta semua data ke api/api.php
   -> api/api.php membaca tabel dari MySQL, mengirim balik dalam bentuk JSON
   -> data disimpan di variabel db (js/config.js)
   -> js/core/router.js menampilkan halaman sesuai peran (admin atau user)
```

Saat user memeriksa gejala:

```
Pilih gejala -> pilih keyakinan -> js/core/inferensi.js menghitung CF
   -> penyakit dengan CF tertinggi menjadi hasil
   -> hasil disimpan ke tabel tb_riwayat lewat api/api.php
```

---

## 4. Perhitungan Forward Chaining dan Certainty Factor

Seluruh perhitungan ada di satu fungsi: `runInference()` di file `js/core/inferensi.js`.

**Forward Chaining.** Sistem mulai dari fakta (gejala yang dipilih user), lalu mencocokkannya
dengan aturan di tabel `tb_aturan` untuk sampai pada kesimpulan (jenis penyakit).
Penyakit tetap dihitung walaupun hanya sebagian gejalanya yang dipilih.

**Rumus Certainty Factor:**

| No | Rumus | Keterangan |
|----|-------|------------|
| 1 | `CF gejala = CF pakar x CF user` | CF pakar dari tabel aturan, CF user dari pilihan keyakinan |
| 2 | `CF gabungan = CF lama + CF baru x (1 - CF lama)` | Dipakai dari gejala kedua dan seterusnya |
| 3 | `Persentase = CF akhir x 100%` | Ditampilkan di halaman hasil |

**Nilai keyakinan user:**

| Pilihan | Nilai CF user |
|---------|---------------|
| Sangat Yakin | 1,0 |
| Yakin | 0,8 |
| Cukup Yakin | 0,6 |
| Kurang Yakin | 0,4 |

### Contoh perhitungan (tombol "Isi Contoh Kasus Uji")

User memilih G06 (Cukup Yakin 0,6), G07 (Yakin 0,8), G08 (Cukup Yakin 0,6), G09 (Kurang Yakin 0,4).

**P3 Papula** (hanya G06 yang cocok):

- G06: 0,6 x 0,6 = 0,36
- CF akhir = 0,36, jadi 36,00%

**P4 Pustula** (G07, G08, G09 cocok):

- G07: 0,8 x 0,8 = 0,64 (gejala pertama, langsung jadi CF gabungan)
- G08: 1,0 x 0,6 = 0,60. Gabungan: 0,64 + 0,60 x (1 - 0,64) = 0,856
- G09: 0,6 x 0,4 = 0,24. Gabungan: 0,856 + 0,24 x (1 - 0,856) = 0,89056
- CF akhir = 0,89056, jadi **89,06%**

Karena 89,06% adalah yang tertinggi, hasil diagnosisnya **Pustula**.

---

## 5. Cara Mengganti Gambar Beranda

Timpa file `images/gambar1.png` dengan gambar baru yang namanya sama.
Gambar ditampilkan selebar 260 piksel, jadi gambar persegi atau sedikit melebar paling cocok.
Kalau browser masih menampilkan gambar lama, tekan **Ctrl + F5**.

---

## 6. Jika Terjadi Masalah

| Masalah | Penyebab dan solusi |
|---------|---------------------|
| Muncul "Failed to fetch" | Halaman dibuka dari `file://`. Buka lewat `http://localhost/lumicare/` |
| Halaman 404 | Folder bertumpuk. Pastikan `index.html` ada di `C:\xampp\htdocs\lumicare\` |
| "Database belum ditemukan" | Impor `database/sistem_pakar_jerawat.sql` lewat phpMyAdmin, lalu klik Coba Hubungkan Lagi |
| Tidak bisa login | Pastikan MySQL aktif di XAMPP dan kata sandi yang dipakai adalah `123` |
| MySQL memakai password sendiri | Ubah `$DB_PASS` di `config/koneksi.php` |
| Gambar atau tampilan tidak berubah | Tekan **Ctrl + F5** untuk membersihkan cache browser |

---

## 7. Urutan Membaca Kode (untuk belajar)

1. `index.html`: lihat urutan file yang dimuat.
2. `js/config.js`: pahami `db` dan `state`.
3. `js/core/api.js`: cara JavaScript mengambil data dari database.
4. `js/core/inferensi.js`: cara perhitungan CF.
5. `js/user/periksa.js`: alur pemeriksaan gejala.
6. `js/user/hasil.js`: cara hasil ditampilkan.
7. `js/admin/aturan.js`: cara admin mengatur CF pakar.
8. `api/api.php`: cara PHP menyimpan ke MySQL.
