/* ==============================================================
   FILE   : js/user/beranda.js
   FUNGSI : Halaman Beranda (halaman pertama setelah user login).
   ============================================================== */

/* ================= USER: BERANDA ================= */
/**
 * Halaman Beranda user: sapaan, gambar, tiga langkah penggunaan, dan catatan medis.
 */
function renderBeranda() {
  return `
    <div class="card hero-card">
      <div class="hero-illustration">
        <!-- Ganti gambar cukup dengan mengganti file images/gambar1.png -->
        <img src="images/gambar1.png" alt="Ilustrasi perawatan wajah LumiCare" />
      </div>
      <div class="hero-content">
        <h1>Halo, Selamat Datang!</h1>
        <p>
          Perawatan kulit dimulai dengan mengenali kondisinya. Gunakan pemeriksaan awal untuk mendapatkan informasi jenis kondisi wajah dan saran perawatan yang sesuai dengan kebutuhanmu.
        </p>
        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="startNewCheck()">Mulai Periksa →</button>
          <button class="btn btn-secondary" onclick="navigate('profil')">Lihat Riwayat Saya</button>
        </div>
      </div>
    </div>

  

    <div class="disclaimer-banner">
      <span><strong>Catatan Medis:</strong> LumiCare berfungsi sebagai sarana skrining awal berbasis basis pengetahuan ilmiah, bukan pengganti diagnosis dokter spesialis kulit.</span>
    </div>
  `;
}
