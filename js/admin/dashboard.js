/* ==============================================================
   FILE   : js/admin/dashboard.js
   FUNGSI : Halaman Dashboard Admin.
   ============================================================== */


/**
 * Dashboard Admin: kartu ringkasan jumlah data, grafik batang jumlah gejala per
 * penyakit, dan tombol aksi cepat.
 */
function renderAdminDashboard() {
  const countsPerPenyakit = db.tb_jenis_penyakit.map((p) => {
    const count = db.tb_aturan.filter(
      (a) => Number(a.id_jenis) === Number(p.id_jenis),
    ).length;
    return { nama: p.nama_jenis, count };
  });
  const maxVal = Math.max(...countsPerPenyakit.map((c) => c.count), 5);

  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Data Gejala</div>
        <div class="kpi-value">${db.tb_gejala.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Jenis Penyakit</div>
        <div class="kpi-value">${db.tb_jenis_penyakit.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Aturan CF</div>
        <div class="kpi-value">${db.tb_aturan.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pengguna</div>
        <div class="kpi-value">${db.tb_pengguna.length}</div>
      </div>
    </div>

    <div class="card" style="margin-bottom: 1.5rem;">
      <h3 style="font-size: 1.15rem;">Jumlah Gejala per Jenis Penyakit</h3>

      <div class="bar-chart-box">
        ${countsPerPenyakit
          .map((item) => {
            const heightPct = Math.round((item.count / maxVal) * 145) + 18;
            return `
              <div class="bar-col">
                <span class="bar-val">${item.count}</span>
                <div class="bar-rect" style="height: ${heightPct}px;"></div>
              </div>
            `;
          })
          .join("")}
      </div>
      <div class="bar-labels-row">
        ${countsPerPenyakit.map((item) => `<div class="bar-label-item">${item.nama}</div>`).join("")}
      </div>
    </div>

    <div class="card card-compact">
      <h3 style="font-size: 1.05rem; margin-bottom: 0.85rem;">Aksi Cepat</h3>
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <button class="btn btn-primary btn-sm" onclick="navigate('admin-gejala'); openGejalaModal();">+ Tambah Gejala</button>
        <button class="btn btn-soft btn-sm" onclick="navigate('admin-penyakit'); openPenyakitModal();">+ Tambah Jenis Penyakit</button>
        <button class="btn btn-soft btn-sm" onclick="navigate('admin-aturan'); openAturanModal();">+ Tambah Aturan</button>
        <button class="btn btn-soft btn-sm" onclick="navigate('admin-saran'); openSaranModal();">+ Tambah Saran</button>
      </div>
    </div>
  `;
}
