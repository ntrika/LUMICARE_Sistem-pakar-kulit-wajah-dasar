/* ==============================================================
   FILE   : js/admin/penyakit.js
   FUNGSI : Kelola Jenis Penyakit.
   ============================================================== */


/* ---------- ADMIN: JENIS PENYAKIT ---------- */
/**
 * Daftar Jenis Penyakit + kotak pencarian.
 */
function renderAdminPenyakit() {
  const list = db.tb_jenis_penyakit.filter(
    (p) =>
      p.kode_jenis
        .toLowerCase()
        .includes(state.adminPenyakitSearch.toLowerCase()) ||
      p.nama_jenis
        .toLowerCase()
        .includes(state.adminPenyakitSearch.toLowerCase()),
  );

  return `
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem;">
      <div>
        <h2 style="font-size: 1.3rem;">Kelola Jenis Penyakit</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">${db.tb_jenis_penyakit.length} jenis penyakit terdaftar</p>
      </div>
      <div style="display: flex; gap: 0.65rem; flex-wrap: wrap;">
        <input
          type="text"
          class="form-control"
          style="width: 250px;"
          placeholder="Cari kode atau nama (mis. P3, Papula)..."
          value="${state.adminPenyakitSearch}"
          oninput="state.adminPenyakitSearch = this.value; render();"
        />
        <button class="btn btn-primary btn-sm" onclick="openPenyakitModal()">+ Tambah Jenis</button>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 0.9rem;">
      ${list
        .map((p) => {
          const ruleCount = db.tb_aturan.filter(
            (a) => Number(a.id_jenis) === Number(p.id_jenis),
          ).length;
          const saranCount = db.tb_rekomendasi.filter(
            (r) => Number(r.id_jenis) === Number(p.id_jenis),
          ).length;
          return `
            <div class="card card-compact" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 260px;">
                <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
                  <span class="badge badge-pink">${p.kode_jenis}</span>
                  <strong style="font-size: 1.08rem;">${p.nama_jenis}</strong>
                  <span class="badge badge-neutral">${ruleCount} gejala/aturan</span>
                  <span class="badge badge-sky">${saranCount} saran</span>
                </div>
                <p style="font-size: 0.88rem; color: var(--text-secondary); margin-top: 0.45rem;">${p.deskripsi}</p>
              </div>
              <div style="display: flex; gap: 0.45rem;">
                <button class="btn btn-secondary btn-xs" onclick="openPenyakitModal(${p.id_jenis})">Edit</button>
                <button class="btn btn-danger btn-xs" onclick="deletePenyakit(${p.id_jenis})">Hapus</button>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

/**
 * Membuka pop-up tambah / ubah jenis penyakit.
 */
function openPenyakitModal(idJenis = null) {
  const existing = idJenis
    ? db.tb_jenis_penyakit.find((p) => Number(p.id_jenis) === Number(idJenis))
    : null;
  const nextCode = "P" + (db.tb_jenis_penyakit.length + 1);
  document.getElementById("modal-root").innerHTML = `
    <div class="modal-backdrop" onclick="closeModal(event)">
      <div class="modal-card" onclick="event.stopPropagation()">
        <h3 style="margin-bottom: 1rem;">${existing ? "Ubah Jenis Penyakit" : "Tambah Jenis Penyakit"}</h3>
        <form onsubmit="savePenyakit(event, ${idJenis || "null"})">
          <div class="form-group">
            <label class="form-label">Kode Jenis</label>
            <input id="m-kode-jenis" class="form-control" maxlength="3" value="${existing ? existing.kode_jenis : nextCode}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nama Jenis</label>
            <input id="m-nama-jenis" class="form-control" placeholder="mis. Komedo" value="${existing ? existing.nama_jenis : ""}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi</label>
            <textarea id="m-desc-jenis" class="form-control" rows="3" required>${existing ? existing.deskripsi : ""}</textarea>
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
 * Menyimpan jenis penyakit ke MySQL.
 */
async function savePenyakit(e, idJenis) {
  e.preventDefault();
  try {
    await apiCall("save_penyakit", "POST", {
      id_jenis: idJenis,
      kode_jenis: document.getElementById("m-kode-jenis").value.trim(),
      nama_jenis: document.getElementById("m-nama-jenis").value.trim(),
      deskripsi: document.getElementById("m-desc-jenis").value.trim(),
    });
    closeModal();
    await syncDatabase();
    showToast("Jenis penyakit disimpan ke MySQL!");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Menghapus jenis penyakit dari MySQL.
 */
async function deletePenyakit(idJenis) {
  try {
    await apiCall("delete_penyakit", "POST", { id_jenis: idJenis });
    await syncDatabase();
    showToast("Jenis penyakit dihapus.");
  } catch (err) {
    showToast(err.message);
  }
}
