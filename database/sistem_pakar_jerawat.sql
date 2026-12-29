-- =====================================================================
-- BASIS DATA SISTEM PAKAR IDENTIFIKASI JENIS PENYAKIT WAJAH
-- Metode : Forward Chaining + Certainty Factor
-- Sesuai : Rancangan 7 tabel (ERD) dan UAS_KB_FIX.docx
-- DBMS   : MySQL / MariaDB
-- Revisi : tb_kandungan diganti tb_saran (saran umum), sehingga semua
--          jenis penyakit (termasuk P5) punya saran dan alur program
--          tidak perlu percabangan khusus Nodul/Kista.
-- =====================================================================

DROP DATABASE IF EXISTS sistem_pakar_jerawat;
CREATE DATABASE sistem_pakar_jerawat
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE sistem_pakar_jerawat;

-- ---------------------------------------------------------------------
-- tb_pengguna (akun admin dan user)
-- ---------------------------------------------------------------------
CREATE TABLE tb_pengguna (
  id_pengguna  INT           NOT NULL AUTO_INCREMENT,
  nama         VARCHAR(100)  NOT NULL,
  username     VARCHAR(50)   NOT NULL,
  password     VARCHAR(255)  NOT NULL,   -- simpan hasil hash, bukan teks asli
  role         ENUM('admin', 'user')  NOT NULL DEFAULT 'user',
  PRIMARY KEY (id_pengguna),
  UNIQUE KEY uq_pengguna_username (username)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- tb_gejala (Tabel 4 pada laporan)
-- ---------------------------------------------------------------------
CREATE TABLE tb_gejala (
  id_gejala    INT           NOT NULL AUTO_INCREMENT,
  kode_gejala  VARCHAR(3)    NOT NULL,
  nama_gejala  VARCHAR(150)  NOT NULL,
  PRIMARY KEY (id_gejala),
  UNIQUE KEY uq_gejala_kode (kode_gejala)
) ENGINE=InnoDB;

INSERT INTO tb_gejala (id_gejala, kode_gejala, nama_gejala) VALUES
(1, 'G01', 'Ada titik-titik hitam kecil di permukaan kulit'),
(2, 'G02', 'Pori-pori di sekitar jerawat tampak besar dan terbuka'),
(3, 'G03', 'Ada benjolan kecil berwarna putih atau sewarna kulit'),
(4, 'G04', 'Pori-pori tampak tersumbat dan tertutup'),
(5, 'G05', 'Ada benjolan kecil berwarna kemerahan'),
(6, 'G06', 'Jerawat terasa nyeri atau perih saat disentuh'),
(7, 'G07', 'Ada benjolan merah dengan puncak berwarna putih atau kuning'),
(8, 'G08', 'Jerawat berisi nanah (cairan kental putih atau kuning)'),
(9, 'G09', 'Jerawat terasa nyeri dan kulit di sekitarnya meradang'),
(10, 'G10', 'Ada benjolan besar dan keras di bawah kulit'),
(11, 'G11', 'Terasa sangat nyeri, bahkan saat tidak disentuh'),
(12, 'G12', 'Ada benjolan besar di bawah kulit yang berisi cairan atau nanah'),
(13, 'G13', 'Berbentuk bercak dan permukaan rata'),
(14, 'G14', 'Muncul di pipi dan hidung'),
(15, 'G15', 'Berwarna coklat hingga gelap'),
(16, 'G16', 'Ukurannya tetap sekitar 3-10mm dan tidak membesar'),
(17, 'G17', 'Tepi bercak tidak jelas');

-- ---------------------------------------------------------------------
-- tb_jenis_penyakit (Tabel 3 pada laporan)
-- ---------------------------------------------------------------------
CREATE TABLE tb_jenis_penyakit (
  id_jenis    INT           NOT NULL AUTO_INCREMENT,
  kode_jenis  VARCHAR(3)    NOT NULL,
  nama_jenis  VARCHAR(50)   NOT NULL,
  deskripsi   TEXT          NOT NULL,
  PRIMARY KEY (id_jenis),
  UNIQUE KEY uq_jenis_kode (kode_jenis)
) ENGINE=InnoDB;

INSERT INTO tb_jenis_penyakit (id_jenis, kode_jenis, nama_jenis, deskripsi) VALUES
(1, 'P1', 'Blackhead', 'Komedo terbuka, yaitu sumbatan pori-pori yang terbuka dan tampak kehitaman akibat oksidasi lipid dan pigmen melanin. Termasuk lesi noninflamasi.'),
(2, 'P2', 'Whitehead', 'Komedo tertutup, yaitu sumbatan pori-pori yang tertutup dan tampak sebagai benjolan kecil putih atau sewarna kulit. Termasuk lesi noninflamasi.'),
(3, 'P3', 'Papula', 'Lesi inflamasi berupa benjolan kecil kemerahan yang terasa nyeri atau perih saat disentuh.'),
(4, 'P4', 'Pustula', 'Lesi inflamasi berupa benjolan merah dengan puncak berwarna putih atau kuning yang berisi nanah.'),
(5, 'P5', 'Nodul/Kista', 'Lesi inflamasi dalam berupa benjolan besar dan keras di bawah kulit, terasa sangat nyeri, dan dapat berisi cairan atau nanah. Berisiko meninggalkan jaringan parut permanen.'),
(6, 'P6', 'Freckles', 'Kelainan pigmentasi berupa bercak rata berwarna coklat hingga gelap, muncul di pipi dan hidung, berukuran tetap sekitar 3-10 mm, dengan tepi tidak jelas.');

-- ---------------------------------------------------------------------
-- tb_saran (kandungan skincare dan saran tindakan)
-- ---------------------------------------------------------------------
CREATE TABLE tb_saran (
  id_saran    INT           NOT NULL AUTO_INCREMENT,
  nama_saran  VARCHAR(100)  NOT NULL,
  keterangan  TEXT          NOT NULL,
  PRIMARY KEY (id_saran)
) ENGINE=InnoDB;

INSERT INTO tb_saran (id_saran, nama_saran, keterangan) VALUES
(1, 'Asam salisilat (Salicylic Acid)', 'Agen keratolitik yang membantu pelepasan sel kulit mati dan membuka pori-pori yang tersumbat.'),
(2, 'Benzoil peroksida (Benzoyl Peroxide)', 'Bersifat bakterisidal terhadap bakteri penyebab jerawat, serta memiliki aktivitas antiinflamasi dan komedolitik ringan.'),
(3, 'Glycolic acid / AHA', 'Membantu mengangkat sel kulit mati di permukaan kulit (eksfoliasi).'),
(4, 'Retinoid', 'Membantu menormalkan keratinisasi folikel, mengurangi oklusi folikel, dan menekan pembentukan komedo.'),
(5, 'Vitamin C', 'Antioksidan yang membantu mencerahkan kulit dan menyamarkan bercak pigmentasi.'),
(6, 'Konsultasi ke dokter kulit', 'Nodul/kista berisiko meninggalkan jaringan parut permanen dan perlu penanganan medis, sehingga disarankan memeriksakan diri langsung ke dokter kulit.');

-- ---------------------------------------------------------------------
-- tb_aturan (Tabel 7): jenis penyakit - gejala - CF pakar
-- ---------------------------------------------------------------------
CREATE TABLE tb_aturan (
  id_aturan  INT           NOT NULL AUTO_INCREMENT,
  id_jenis   INT           NOT NULL,
  id_gejala  INT           NOT NULL,
  cf_pakar   DECIMAL(2,1)  NOT NULL,
  PRIMARY KEY (id_aturan),
  UNIQUE KEY uq_aturan_jenis_gejala (id_jenis, id_gejala),
  CONSTRAINT fk_aturan_jenis  FOREIGN KEY (id_jenis)  REFERENCES tb_jenis_penyakit (id_jenis),
  CONSTRAINT fk_aturan_gejala FOREIGN KEY (id_gejala) REFERENCES tb_gejala (id_gejala),
  CONSTRAINT chk_aturan_cf_pakar CHECK (cf_pakar > 0 AND cf_pakar <= 1)
) ENGINE=InnoDB;

INSERT INTO tb_aturan (id_aturan, id_jenis, id_gejala, cf_pakar) VALUES
(1, 1, 1, 0.8),
(2, 1, 2, 0.6),
(3, 2, 3, 0.8),
(4, 2, 4, 0.6),
(5, 3, 5, 0.8),
(6, 3, 6, 0.6),
(7, 4, 7, 0.8),
(8, 4, 8, 1.0),
(9, 4, 9, 0.6),
(10, 5, 10, 0.8),
(11, 5, 11, 0.6),
(12, 5, 12, 0.8),
(13, 6, 13, 0.8),
(14, 6, 14, 0.8),
(15, 6, 15, 1.0),
(16, 6, 16, 0.8),
(17, 6, 17, 0.8);

-- ---------------------------------------------------------------------
-- tb_rekomendasi (Tabel 8): jenis penyakit - saran
-- Semua jenis penyakit punya saran (P5 -> Konsultasi ke dokter kulit).
-- ---------------------------------------------------------------------
CREATE TABLE tb_rekomendasi (
  id_rekomendasi  INT  NOT NULL AUTO_INCREMENT,
  id_jenis        INT  NOT NULL,
  id_saran        INT  NOT NULL,
  PRIMARY KEY (id_rekomendasi),
  UNIQUE KEY uq_rekomendasi (id_jenis, id_saran),
  CONSTRAINT fk_rek_jenis FOREIGN KEY (id_jenis) REFERENCES tb_jenis_penyakit (id_jenis),
  CONSTRAINT fk_rek_saran FOREIGN KEY (id_saran) REFERENCES tb_saran (id_saran)
) ENGINE=InnoDB;

INSERT INTO tb_rekomendasi (id_rekomendasi, id_jenis, id_saran) VALUES
(1, 1, 1),
(2, 1, 2),
(3, 2, 1),
(4, 2, 3),
(5, 2, 4),
(6, 2, 2),
(7, 3, 1),
(8, 3, 2),
(9, 4, 1),
(10, 4, 2),
(11, 5, 6),
(12, 6, 3),
(13, 6, 5);

-- ---------------------------------------------------------------------
-- tb_riwayat
-- Satu diagnosis = beberapa baris dengan kode_diagnosis yang sama
-- (satu baris per gejala yang dicentang user + tingkat keyakinannya).
-- cf_user : 1 / 0,8 / 0,6 / 0,4 (Sangat yakin / Yakin / Cukup yakin / Kurang yakin)
-- nilai_cf: CF akhir jenis penyakit hasil diagnosis (0 sampai 1)
-- ---------------------------------------------------------------------
CREATE TABLE tb_riwayat (
  id_riwayat      INT           NOT NULL AUTO_INCREMENT,
  kode_diagnosis  VARCHAR(20)   NOT NULL,
  id_pengguna     INT           NOT NULL,
  id_gejala       INT           NOT NULL,
  cf_user         DECIMAL(2,1)  NOT NULL,
  id_jenis        INT           NOT NULL,
  nilai_cf        DECIMAL(7,5)  NOT NULL,
  PRIMARY KEY (id_riwayat),
  CONSTRAINT fk_riwayat_pengguna FOREIGN KEY (id_pengguna) REFERENCES tb_pengguna (id_pengguna) ON DELETE CASCADE,
  CONSTRAINT fk_riwayat_gejala   FOREIGN KEY (id_gejala)   REFERENCES tb_gejala (id_gejala),
  CONSTRAINT fk_riwayat_jenis    FOREIGN KEY (id_jenis)    REFERENCES tb_jenis_penyakit (id_jenis),
  CONSTRAINT chk_riwayat_cf_user CHECK (cf_user IN (0.4, 0.6, 0.8, 1.0))
) ENGINE=InnoDB;

-- Rumus (dihitung di kode aplikasi):
-- CF gejala   = CF pakar x CF user
-- CF gabungan = CF lama + CF baru x (1 - CF lama)
-- Persentase  = CF akhir x 100%
