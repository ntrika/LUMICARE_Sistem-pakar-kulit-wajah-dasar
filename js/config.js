/* ==============================================================
   FILE   : js/config.js
   FUNGSI : Menyimpan data tabel (db), daftar konstanta, dan state aplikasi.
            Isi db datang dari MySQL, jadi file ini tidak berisi data penyakit/gejala.
   ============================================================== */


// db = salinan semua tabel MySQL yang dimuat dari api/api.php.
// Diisi ulang oleh syncDatabase() setiap kali data berubah.
let db = {
  tb_pengguna: [],
  tb_gejala: [],
  tb_jenis_penyakit: [],
  tb_saran: [],
  tb_aturan: [],
  tb_rekomendasi: [],
  tb_riwayat: [],
};


// Pilihan tingkat keyakinan user dan bobot CF-nya.
// Nilai ini yang dikalikan dengan CF pakar pada perhitungan.
const CF_USER_OPTIONS = [
  { label: "Sangat Yakin", value: 1.0 },
  { label: "Yakin", value: 0.8 },
  { label: "Cukup Yakin", value: 0.6 },
  { label: "Kurang Yakin", value: 0.4 },
];

// state = kondisi tampilan saat ini (halaman aktif, user login, pilihan gejala, dll).
// Kalau state berubah, panggil render() supaya tampilan ikut berubah.
const state = {
  loading: true,
  dbConnected: false,
  dbError: "",
  currentUser: null,
  view: "login",
  wizardStep: 1,
  symptomSearch: "",
  selectedSymptoms: {},
  latestDiagnosis: null,
  adminAturanTab: "gejala-penyakit",
  adminAturanFilter: "ALL",
  adminGejalaSearch: "",
  adminPenyakitSearch: "",
  adminSaranSearch: "",
  adminUserSearch: "",
  adminUserRoleFilter: "ALL",
};
