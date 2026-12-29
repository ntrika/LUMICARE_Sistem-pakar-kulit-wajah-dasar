/* ==============================================================
   FILE   : js/core/error-koneksi.js
   FUNGSI : Tampilan peringatan jika koneksi ke database gagal.
   ============================================================== */


/* ================= DB CONNECTION ERROR BANNER ================= */
/**
 * Halaman yang muncul kalau web gagal terhubung ke MySQL XAMPP
 * (berisi langkah cepat untuk memperbaikinya).
 */
function renderDbSetupError() {
  return `
    <div class="auth-wrapper">
      <div class="card" style="max-width: 580px; border: 1.5px solid #fca5a5; background: #fffafa;">
        <span class="badge badge-danger">Koneksi XAMPP MySQL Belum Terhubung</span>
        <h2 style="margin-top: 0.75rem; font-size: 1.45rem;">Database <code>sistem_pakar_jerawat</code> Belum Ditemukan</h2>
        <p style="color: var(--text-secondary); font-size: 0.92rem; margin-top: 0.5rem;">
          ${state.dbError}
        </p>
        <div style="background: #ffffff; border: 1px solid var(--border); border-radius: 12px; padding: 1rem 1.25rem; margin: 1.15rem 0; font-size: 0.88rem;">
          <strong>Langkah Cepat di XAMPP:</strong>
          <ol style="margin-left: 1.2rem; margin-top: 0.45rem; display: flex; flex-direction: column; gap: 0.35rem;">
            <li>Buka <strong>XAMPP Control Panel</strong>, klik <strong>Start</strong> pada <strong>Apache</strong> dan <strong>MySQL</strong>.</li>
            <li>Buka <code>http://localhost/phpmyadmin</code> di browser.</li>
            <li>Klik tab <strong>Import</strong>, pilih file <code>sistem_pakar_jerawat.sql</code>, lalu klik <strong>Go / Import</strong>.</li>
            <li>Klik tombol muat ulang di bawah ini.</li>
          </ol>
        </div>
        <button class="btn btn-primary" onclick="state.loading = true; render(); syncDatabase();">Coba Hubungkan Lagi</button>
      </div>
    </div>
  `;
}
