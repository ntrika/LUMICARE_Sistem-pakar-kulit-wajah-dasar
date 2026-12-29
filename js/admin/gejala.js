/* ==============================================================
   FILE   : js/admin/gejala.js
   FUNGSI : Kelola Data Gejala (tambah, ubah, hapus, cari).
   ============================================================== */


/* ---------- ADMIN: DATA GEJALA ---------- */
/**
 * Tabel Data Gejala + kotak pencarian.
 */
function renderAdminGejala() {
  const list = db.tb_gejala.filter(
    (g) =>
      g.kode_gejala
        .toLowerCase()
        .includes(state.adminGejalaSearch.toLowerCase()) ||
      g.nama_gejala
        .toLowerCase()
        .includes(state.adminGejalaSearch.toLowerCase()),
  );

  return `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem;">
        <div>
          <h2 style="font-size: 1.3rem;">Kelola Data Gejala</h2>
          <p style="font-size: 0.85rem; color: var(--text-secondary);">${db.tb_gejala.length} gejala terdaftar</p>
        </div>
        <div style="display: flex; gap: 0.65rem; flex-wrap: wrap;">
          <input
            type="text"
            class="form-control"
            style="width: 240px;"
            placeholder="Cari gejala..."
            value="${state.adminGejalaSearch}"
            oninput="state.adminGejalaSearch = this.value; render();"
          />
          <button class="btn btn-primary btn-sm" onclick="openGejalaModal()">+ Tambah Gejala</button>
        </div>
      </div>

      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th style="width: 90px;">Kode</th>
              <th>Nama Gejala</th>
              <th style="width: 160px;">Relasi Penyakit</th>
              <th style="width: 150px;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((g) => {
                const rule = db.tb_aturan.find(
                  (a) => Number(a.id_gejala) === Number(g.id_gejala),
                );
                const penyakit = rule
                  ? db.tb_jenis_penyakit.find(
                      (p) => Number(p.id_jenis) === Number(rule.id_jenis),
                    )
                  : null;
                return `
                  <tr>
                    <td><span class="symptom-code">${g.kode_gejala}</span></td>
                    <td>${g.nama_gejala}</td>
                    <td>
                      ${
                        penyakit
                          ? `<span class="badge badge-pink">${penyakit.kode_jenis} (CF ${formatDecimalID(rule.cf_pakar, 1)})</span>`
                          : `<span class="badge badge-neutral">Belum diatur</span>`
                      }
                    </td>
                    <td>
                      <button class="btn btn-secondary btn-xs" onclick="openGejalaModal(${g.id_gejala})">Edit</button>
                      <button class="btn btn-danger btn-xs" onclick="deleteGejala(${g.id_gejala})">Hapus</button>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/**
 * Membuka pop-up tambah / ubah gejala. idGejala kosong = tambah baru.
 */
function openGejalaModal(idGejala = null) {
  const existing = idGejala
    ? db.tb_gejala.find((g) => Number(g.id_gejala) === Number(idGejala))
    : null;
  const nextCode = "G" + String(db.tb_gejala.length + 1).padStart(2, "0");
  document.getElementById("modal-root").innerHTML = `
    <div class="modal-backdrop" onclick="closeModal(event)">
      <div class="modal-card" onclick="event.stopPropagation()">
        <h3 style="margin-bottom: 1rem;">${existing ? "Ubah Data Gejala" : "Tambah Data Gejala"}</h3>
        <form onsubmit="saveGejala(event, ${idGejala || "null"})">
          <div class="form-group">
            <label class="form-label">Kode Gejala</label>
            <input id="m-kode-gejala" class="form-control" maxlength="3" value="${existing ? existing.kode_gejala : nextCode}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nama Gejala</label>
            <textarea id="m-nama-gejala" class="form-control" rows="3" required>${existing ? existing.nama_gejala : ""}</textarea>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.6rem;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="closeModal()">Batal</button>
            <button type="submit" class="btn btn-primary btn-sm">Simpan ke MySQL</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

/**
 * Menyimpan gejala ke MySQL lalu memuat ulang data.
 */
async function saveGejala(e, idGejala) {
  e.preventDefault();
  try {
    await apiCall("save_gejala", "POST", {
      id_gejala: idGejala,
      kode_gejala: document.getElementById("m-kode-gejala").value.trim(),
      nama_gejala: document.getElementById("m-nama-gejala").value.trim(),
    });
    closeModal();
    await syncDatabase();
    showToast("Data gejala disimpan ke MySQL!");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Menghapus gejala dari MySQL (aturan yang memakai gejala ini ikut terhapus di PHP).
 */
async function deleteGejala(idGejala) {
  try {
    await apiCall("delete_gejala", "POST", { id_gejala: idGejala });
    await syncDatabase();
    showToast("Gejala dihapus dari MySQL.");
  } catch (err) {
    showToast(err.message);
  }
}
