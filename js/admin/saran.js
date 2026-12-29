/* ==============================================================
   FILE   : js/admin/saran.js
   FUNGSI : Kelola Saran Kandungan & Tindakan.
   ============================================================== */


/* ---------- ADMIN: SARAN ---------- */
/**
 * Daftar Saran Kandungan & Tindakan + kotak pencarian.
 */
function renderAdminSaran() {
  const list = db.tb_saran.filter(
    (s) =>
      s.nama_saran
        .toLowerCase()
        .includes(state.adminSaranSearch.toLowerCase()) ||
      s.keterangan.toLowerCase().includes(state.adminSaranSearch.toLowerCase()),
  );

  return `
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem;">
      <div>
        <h2 style="font-size: 1.3rem;">Kelola Saran Kandungan & Tindakan</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">${db.tb_saran.length} item saran terdaftar</p>
      </div>
      <div style="display: flex; gap: 0.65rem; flex-wrap: wrap;">
        <input
          type="text"
          class="form-control"
          style="width: 250px;"
          placeholder="Cari saran atau manfaat..."
          value="${state.adminSaranSearch}"
          oninput="state.adminSaranSearch = this.value; render();"
        />
        <button class="btn btn-primary btn-sm" onclick="openSaranModal()">+ Tambah Saran</button>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 0.9rem;">
      ${list
        .map((s) => {
          const usedIn = db.tb_rekomendasi
            .filter((r) => Number(r.id_saran) === Number(s.id_saran))
            .map((r) =>
              db.tb_jenis_penyakit.find(
                (p) => Number(p.id_jenis) === Number(r.id_jenis),
              ),
            )
            .filter(Boolean);

          return `
            <div class="card card-compact" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 260px;">
                <strong style="font-size: 1.05rem;">${s.nama_saran}</strong>
                <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0.35rem 0 0.7rem;">${s.keterangan}</p>
                <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                  <span style="font-size: 0.74rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Disarankan Untuk:</span>
                  ${
                    usedIn.length > 0
                      ? usedIn
                          .map(
                            (p) =>
                              `<span class="badge badge-pink">${p.kode_jenis} ${p.nama_jenis}</span>`,
                          )
                          .join("")
                      : `<span class="badge badge-neutral">Belum ditautkan</span>`
                  }
                </div>
              </div>
              <div style="display: flex; gap: 0.45rem;">
                <button class="btn btn-secondary btn-xs" onclick="openSaranModal(${s.id_saran})">Edit</button>
                <button class="btn btn-danger btn-xs" onclick="deleteSaran(${s.id_saran})">Hapus</button>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

/**
 * Pop-up tambah / ubah saran.
 */
function openSaranModal(idSaran = null) {
  const existing = idSaran
    ? db.tb_saran.find((s) => Number(s.id_saran) === Number(idSaran))
    : null;
  document.getElementById("modal-root").innerHTML = `
    <div class="modal-backdrop" onclick="closeModal(event)">
      <div class="modal-card" onclick="event.stopPropagation()">
        <h3 style="margin-bottom: 1rem;">${existing ? "Ubah Saran" : "Tambah Saran Baru"}</h3>
        <form onsubmit="saveSaran(event, ${idSaran || "null"})">
          <div class="form-group">
            <label class="form-label">Nama Kandungan / Saran Tindakan</label>
            <input id="m-nama-saran" class="form-control" placeholder="mis. Niacinamide" value="${existing ? existing.nama_saran : ""}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Keterangan / Manfaat Klinis</label>
            <textarea id="m-ket-saran" class="form-control" rows="3" required>${existing ? existing.keterangan : ""}</textarea>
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
 * Menyimpan saran ke MySQL.
 */
async function saveSaran(e, idSaran) {
  e.preventDefault();
  try {
    await apiCall("save_saran", "POST", {
      id_saran: idSaran,
      nama_saran: document.getElementById("m-nama-saran").value.trim(),
      keterangan: document.getElementById("m-ket-saran").value.trim(),
    });
    closeModal();
    await syncDatabase();
    showToast("Data saran disimpan ke MySQL!");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Menghapus saran dari MySQL.
 */
async function deleteSaran(idSaran) {
  try {
    await apiCall("delete_saran", "POST", { id_saran: idSaran });
    await syncDatabase();
    showToast("Saran dihapus.");
  } catch (err) {
    showToast(err.message);
  }
}
