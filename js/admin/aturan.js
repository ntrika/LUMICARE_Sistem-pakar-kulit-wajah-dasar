/* ==============================================================
   FILE   : js/admin/aturan.js
   FUNGSI : Kelola Aturan (gejala, penyakit, CF pakar) dan relasi Penyakit ke Saran.
            Nilai CF pakar di sini langsung memengaruhi hasil perhitungan.
   ============================================================== */


/* ---------- ADMIN: ATURAN & RELASI ---------- */
/**
 * Halaman Aturan & Relasi dengan dua tab:
 * 1) Gejala -> Jenis Penyakit : tabel aturan beserta CF pakar (tb_aturan).
 * 2) Jenis Penyakit -> Saran  : saran yang tertaut ke tiap penyakit (tb_rekomendasi).
 */
function renderAdminAturan() {
  const gejalaCovered = new Set(db.tb_aturan.map((a) => a.id_gejala)).size;

  const penyakitList =
    state.adminAturanFilter === "ALL"
      ? db.tb_jenis_penyakit
      : db.tb_jenis_penyakit.filter(
          (p) => p.kode_jenis === state.adminAturanFilter,
        );

  return `
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem;">
      <div>
        <h2 style="font-size: 1.3rem;">Kelola Aturan & Relasi Pengetahuan</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">Pemetaan bobot CF Pakar dan saran perawatan</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="openAturanModal()">+ Tambah Aturan CF</button>
    </div>

    <div class="kpi-grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="kpi-card">
        <div class="kpi-label">Total Aturan CF</div>
        <div class="kpi-value">${db.tb_aturan.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Jenis Penyakit</div>
        <div class="kpi-value">${db.tb_jenis_penyakit.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Cakupan Gejala</div>
        <div class="kpi-value">${gejalaCovered}/${db.tb_gejala.length}</div>
      </div>
    </div>

    <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem;">
      <div class="segmented-tabs">
        <button
          class="seg-tab ${state.adminAturanTab === "gejala-penyakit" ? "active" : ""}"
          onclick="state.adminAturanTab = 'gejala-penyakit'; render();"
        >
          Gejala → Jenis Penyakit
        </button>
        <button
          class="seg-tab ${state.adminAturanTab === "penyakit-saran" ? "active" : ""}"
          onclick="state.adminAturanTab = 'penyakit-saran'; render();"
        >
          Jenis Penyakit → Saran
        </button>
      </div>

      ${
        state.adminAturanTab === "gejala-penyakit"
          ? `
        <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
          <button class="btn btn-xs ${state.adminAturanFilter === "ALL" ? "btn-primary" : "btn-secondary"}" onclick="state.adminAturanFilter = 'ALL'; render();">Semua</button>
          ${db.tb_jenis_penyakit
            .map(
              (p) => `
            <button class="btn btn-xs ${state.adminAturanFilter === p.kode_jenis ? "btn-primary" : "btn-secondary"}" onclick="state.adminAturanFilter = '${p.kode_jenis}'; render();">${p.kode_jenis}</button>
          `,
            )
            .join("")}
        </div>
      `
          : ""
      }
    </div>

    ${
      state.adminAturanTab === "gejala-penyakit"
        ? `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${penyakitList
          .map((p) => {
            const rules = db.tb_aturan.filter(
              (a) => Number(a.id_jenis) === Number(p.id_jenis),
            );
            return `
              <div class="card card-compact">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
                  <div style="display: flex; align-items: center; gap: 0.6rem;">
                    <span class="badge badge-pink">${p.kode_jenis}</span>
                    <strong>${p.nama_jenis}</strong>
                    <span class="badge badge-neutral">${rules.length} gejala</span>
                  </div>
                  <button class="btn btn-soft btn-xs" onclick="openAturanModal(${p.id_jenis})">+ Tambah Gejala ke ${p.kode_jenis}</button>
                </div>

                <div class="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th style="width: 90px;">Aturan</th>
                        <th style="width: 90px;">Jika Gejala</th>
                        <th>Keterangan Gejala</th>
                        <th style="width: 110px;">CF Pakar</th>
                        <th style="width: 140px;">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${rules
                        .map((r) => {
                          const g = db.tb_gejala.find(
                            (item) =>
                              Number(item.id_gejala) === Number(r.id_gejala),
                          );
                          return `
                            <tr>
                              <td><strong>R${String(r.id_aturan).padStart(2, "0")}</strong></td>
                              <td><span class="symptom-code">${g ? g.kode_gejala : "-"}</span></td>
                              <td>${g ? g.nama_gejala : "-"}</td>
                              <td><span class="badge badge-emerald">${formatDecimalID(r.cf_pakar, 1)}</span></td>
                              <td>
                                <button class="btn btn-secondary btn-xs" onclick="editAturanCF(${r.id_aturan})">Ubah CF</button>
                                <button class="btn btn-danger btn-xs" onclick="deleteAturan(${r.id_aturan})">Hapus</button>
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
          })
          .join("")}
      </div>
    `
        : `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1rem;">
        ${db.tb_jenis_penyakit
          .map((p) => {
            const linked = db.tb_rekomendasi
              .filter((r) => Number(r.id_jenis) === Number(p.id_jenis))
              .map((r) => ({
                id_rekomendasi: r.id_rekomendasi,
                saran: db.tb_saran.find(
                  (s) => Number(s.id_saran) === Number(r.id_saran),
                ),
              }))
              .filter((x) => x.saran);

            const availableSaran = db.tb_saran.filter(
              (s) =>
                !linked.some(
                  (l) => Number(l.saran.id_saran) === Number(s.id_saran),
                ),
            );

            return `
              <div class="card card-compact">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                  <span class="badge badge-pink">${p.kode_jenis}</span>
                  <strong>${p.nama_jenis}</strong>
                </div>

                <div style="display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.9rem;">
                  ${linked
                    .map(
                      (item) => `
                    <span class="chip-tag">
                      ${item.saran.nama_saran}
                      <button type="button" onclick="removeRekomendasi(${item.id_rekomendasi})" title="Hapus relasi">×</button>
                    </span>
                  `,
                    )
                    .join("")}
                </div>

                ${
                  availableSaran.length > 0
                    ? `
                  <select class="form-control" style="font-size: 0.82rem; padding: 0.45rem 0.75rem;" onchange="addRekomendasi(${p.id_jenis}, this.value)">
                    <option value="">+ Tambah saran untuk ${p.kode_jenis}...</option>
                    ${availableSaran.map((s) => `<option value="${s.id_saran}">${s.nama_saran}</option>`).join("")}
                  </select>
                `
                    : `<span class="badge badge-neutral">Semua saran sudah tertaut</span>`
                }
              </div>
            `;
          })
          .join("")}
      </div>
    `
    }
  `;
}

/**
 * Pop-up tambah aturan baru (pilih penyakit, gejala, dan nilai CF pakar).
 */
function openAturanModal(defaultIdJenis = null) {
  document.getElementById("modal-root").innerHTML = `
    <div class="modal-backdrop" onclick="closeModal(event)">
      <div class="modal-card" onclick="event.stopPropagation()">
        <h3 style="margin-bottom: 1rem;">Tambah Aturan Baru</h3>
        <form onsubmit="saveAturan(event)">
          <div class="form-group">
            <label class="form-label">Jenis Penyakit (THEN)</label>
            <select id="m-aturan-jenis" class="form-control" required>
              ${db.tb_jenis_penyakit
                .map(
                  (p) =>
                    `<option value="${p.id_jenis}" ${Number(defaultIdJenis) === Number(p.id_jenis) ? "selected" : ""}>${p.kode_jenis} - ${p.nama_jenis}</option>`,
                )
                .join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Gejala (IF)</label>
            <select id="m-aturan-gejala" class="form-control" required>
              ${db.tb_gejala
                .map(
                  (g) =>
                    `<option value="${g.id_gejala}">${g.kode_gejala} - ${g.nama_gejala}</option>`,
                )
                .join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Nilai CF Pakar (0.1 – 1.0)</label>
            <input id="m-aturan-cf" type="number" step="0.1" min="0.1" max="1.0" value="0.8" class="form-control" required />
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
 * Menyimpan aturan baru ke tb_aturan.
 */
async function saveAturan(e) {
  e.preventDefault();
  try {
    await apiCall("save_aturan", "POST", {
      id_jenis: Number(document.getElementById("m-aturan-jenis").value),
      id_gejala: Number(document.getElementById("m-aturan-gejala").value),
      cf_pakar: Number(document.getElementById("m-aturan-cf").value),
    });
    closeModal();
    await syncDatabase();
    showToast("Aturan CF Pakar disimpan ke MySQL!");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Pop-up untuk mengubah nilai CF pakar satu aturan.
 */
function editAturanCF(idAturan) {
  const rule = db.tb_aturan.find(
    (a) => Number(a.id_aturan) === Number(idAturan),
  );
  if (!rule) return;
  document.getElementById("modal-root").innerHTML = `
    <div class="modal-backdrop" onclick="closeModal(event)">
      <div class="modal-card" onclick="event.stopPropagation()">
        <h3 style="margin-bottom: 1rem;">Ubah Nilai CF Pakar (R${String(idAturan).padStart(2, "0")})</h3>
        <form onsubmit="updateAturanCFSubmit(event, ${idAturan})">
          <div class="form-group">
            <label class="form-label">CF Pakar (0.1 – 1.0)</label>
            <input id="m-edit-cf" type="number" step="0.1" min="0.1" max="1.0" value="${rule.cf_pakar}" class="form-control" required />
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.6rem;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="closeModal()">Batal</button>
            <button type="submit" class="btn btn-primary btn-sm">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

/**
 * Menyimpan nilai CF pakar yang baru.
 */
async function updateAturanCFSubmit(e, idAturan) {
  e.preventDefault();
  try {
    await apiCall("update_aturan_cf", "POST", {
      id_aturan: idAturan,
      cf_pakar: Number(document.getElementById("m-edit-cf").value),
    });
    closeModal();
    await syncDatabase();
    showToast("Nilai CF Pakar diperbarui di MySQL!");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Menghapus satu aturan.
 */
async function deleteAturan(idAturan) {
  try {
    await apiCall("delete_aturan", "POST", { id_aturan: idAturan });
    await syncDatabase();
    showToast("Aturan dihapus.");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Menautkan saran ke penyakit (tambah baris di tb_rekomendasi).
 */
async function addRekomendasi(idJenis, idSaranStr) {
  if (!idSaranStr) return;
  try {
    await apiCall("add_rekomendasi", "POST", {
      id_jenis: idJenis,
      id_saran: Number(idSaranStr),
    });
    await syncDatabase();
    showToast("Saran ditambahkan ke penyakit!");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Melepas tautan saran dari penyakit.
 */
async function removeRekomendasi(idRekomendasi) {
  try {
    await apiCall("remove_rekomendasi", "POST", {
      id_rekomendasi: idRekomendasi,
    });
    await syncDatabase();
    showToast("Relasi saran dihapus.");
  } catch (err) {
    showToast(err.message);
  }
}
