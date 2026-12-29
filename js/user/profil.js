/* ==============================================================
   FILE   : js/user/profil.js
   FUNGSI : Halaman Profil, Riwayat Identifikasi, dan Edit Profil.
   ============================================================== */

/* ================= USER: PROFIL & RIWAYAT ================= */
/**
 * Mengelompokkan baris tb_riwayat menjadi satu "sesi" per kode diagnosis.
 * (Satu diagnosis tersimpan sebagai beberapa baris, satu baris per gejala.)
 */
function getUserHistorySessions(idPengguna) {
  const rows = db.tb_riwayat.filter(
    (r) => Number(r.id_pengguna) === Number(idPengguna),
  );
  const grouped = {};

  rows.forEach((r) => {
    if (!grouped[r.kode_diagnosis]) {
      grouped[r.kode_diagnosis] = {
        kode_diagnosis: r.kode_diagnosis,
        id_jenis: r.id_jenis,
        nilai_cf: r.nilai_cf,
        answers: {},
      };
    }
    grouped[r.kode_diagnosis].answers[r.id_gejala] = Number(r.cf_user);
  });

  return Object.values(grouped).reverse();
}

/**
 * Membuka detail riwayat: hasil dihitung ulang dari jawaban yang tersimpan,
 * lalu ditampilkan di halaman Hasil.
 */
function viewHistoryDetail(kodeDiagnosis) {
  const session = getUserHistorySessions(state.currentUser.id_pengguna).find(
    (s) => s.kode_diagnosis === kodeDiagnosis,
  );
  if (!session) return;

  const rankedResults = runInference(session.answers);
  state.latestDiagnosis = {
    kode_diagnosis: session.kode_diagnosis,
    rankedResults,
    allAnswers: session.answers,
  };
  navigate("hasil");
}

/**
 * Halaman Profil user: identitas dan tabel Riwayat Identifikasi.
 */
function renderProfil() {
  const u = state.currentUser;
  const initial = u.nama.charAt(0).toUpperCase();
  const sessions = getUserHistorySessions(u.id_pengguna);

  return `
    <div class="card">
      <div class="profile-header-box">
        <div class="profile-identity">
          <div class="avatar-circle lg">${initial}</div>
          <div>
            <span class="badge badge-pink">Profil Pengguna</span>
            <h1 style="font-size: 1.6rem; margin-top: 0.3rem;">${u.nama}</h1>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">
              Username: <strong>@${u.username}</strong>
            </p>
          </div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="navigate('profil-edit')">Edit Profil</button>
      </div>
    </div>

    <div class="card" style="margin-top: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1rem;">
        <div>
          <h2 style="font-size: 1.25rem;">Riwayat Identifikasi</h2>
          <p style="font-size: 0.86rem; color: var(--text-secondary);">Daftar hasil pemeriksaan yang pernah kamu lakukan</p>
        </div>
        <button class="btn btn-soft btn-sm" onclick="startNewCheck()">+ Periksa Baru</button>
      </div>

      ${
        sessions.length === 0
          ? `<p style="color: var(--text-muted); padding: 1.5rem 0; text-align: center;">Belum ada riwayat pemeriksaan di database.</p>`
          : `
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th style="width: 60px;">No</th>
                <th>Kode</th>
                <th>Hasil Teratas</th>
                <th>Keyakinan</th>
                <th>Gejala Dipilih</th>
                <th style="width: 110px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${sessions
                .map((s, idx) => {
                  const penyakit = db.tb_jenis_penyakit.find(
                    (p) => Number(p.id_jenis) === Number(s.id_jenis),
                  );
                  const gejalaCodes = Object.keys(s.answers)
                    .map((idG) => {
                      const g = db.tb_gejala.find(
                        (item) => Number(item.id_gejala) === Number(idG),
                      );
                      return g ? g.kode_gejala : "";
                    })
                    .filter(Boolean)
                    .join(", ");
                  const pct = formatDecimalID(Number(s.nilai_cf) * 100, 2);
                  return `
                    <tr>
                      <td><strong>${idx + 1}</strong></td>
                      <td><span style="font-size: 0.82rem; color: var(--text-secondary);">${s.kode_diagnosis}</span></td>
                      <td><span class="badge badge-pink">${penyakit ? penyakit.nama_jenis : "-"}</span></td>
                      <td><strong>${pct}%</strong></td>
                      <td><span style="font-size: 0.84rem; color: var(--text-secondary);">${gejalaCodes}</span></td>
                      <td>
                        <button class="btn btn-secondary btn-xs" onclick="viewHistoryDetail('${s.kode_diagnosis}')">Detail</button>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `
      }
    </div>
  `;
}

/**
 * Form Edit Profil (dipakai oleh user dan admin).
 * isAdmin = true berarti tombol kembali menuju profil admin.
 */
function renderProfilEdit(isAdmin = false) {
  const u = state.currentUser;
  const initial = u.nama.charAt(0).toUpperCase();
  const backTarget = isAdmin ? "admin-profil" : "profil";

  return `
    <div class="card">
      <div style="margin-bottom: 1.25rem;">
        <button class="btn btn-ghost btn-sm" onclick="navigate('${backTarget}')">← Kembali</button>
      </div>

      <div style="text-align: center; margin-bottom: 1.5rem;">
        <div class="avatar-circle lg" style="margin: 0 auto;">${initial}</div>
        <h2 style="font-size: 1.35rem; margin-top: 0.75rem;">${isAdmin ? "Profil Administrator" : "Profil Pengguna"}</h2>
      </div>

      <form onsubmit="handleProfileSave(event, '${backTarget}')">
        <div class="profile-edit-grid">
          <div>
            <div class="section-heading-icon">
              <span class="icon-square pink">${getIcon("user")}</span>
              <h3 style="font-size: 1.05rem;">Informasi Pribadi</h3>
            </div>

            <div class="form-group">
              <label class="form-label">Nama Lengkap <span class="req">*</span></label>
              <input id="edit-nama" class="form-control" type="text" value="${u.nama}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Username <span class="req">*</span></label>
              <input id="edit-username" class="form-control" type="text" value="${u.username}" required />
            </div>
          </div>

          <div>
            <div class="section-heading-icon">
              <span class="icon-square sky">${getIcon("lock")}</span>
              <div>
                <h3 style="font-size: 1.05rem;">Ubah Kata Sandi</h3>
                <p class="form-hint">Kosongkan jika tidak ingin mengganti kata sandi saat ini</p>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
              <div class="form-group">
                <label class="form-label">Kata Sandi Baru</label>
                <div class="input-wrapper">
                  <input id="edit-new-pass" class="form-control" type="password" placeholder="Password baru" />
                  <button type="button" class="input-eye-btn" onclick="togglePasswordVisibility('edit-new-pass', this)" title="Tampilkan sandi" aria-label="Tampilkan sandi">
                    ${getEyeIconSvg(false)}
                  </button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Konfirmasi Kata Sandi</label>
                <div class="input-wrapper">
                  <input id="edit-confirm-pass" class="form-control" type="password" placeholder="Ulang kata sandi" />
                  <button type="button" class="input-eye-btn" onclick="togglePasswordVisibility('edit-confirm-pass', this)" title="Tampilkan sandi" aria-label="Tampilkan sandi">
                    ${getEyeIconSvg(false)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border);">
          <button type="button" class="btn btn-secondary" onclick="navigate('${backTarget}')">Batal</button>
          <button type="submit" class="btn btn-primary">✓ Simpan Perubahan</button>
        </div>
      </form>
    </div>
  `;
}

/**
 * Menyimpan perubahan profil (nama, username, dan kata sandi bila diisi).
 */
async function handleProfileSave(e, backTarget) {
  e.preventDefault();
  const nama = document.getElementById("edit-nama").value.trim();
  const username = document.getElementById("edit-username").value.trim();
  const newPass = document.getElementById("edit-new-pass").value;
  const confirmPass = document.getElementById("edit-confirm-pass").value;

  if (newPass && newPass !== confirmPass) {
    showToast("Konfirmasi kata sandi baru tidak cocok!");
    return;
  }

  try {
    await apiCall("update_profile", "POST", {
      id_pengguna: state.currentUser.id_pengguna,
      nama,
      username,
      new_password: newPass,
    });
    await syncDatabase(state.currentUser.id_pengguna);
    showToast("Perubahan profil tersimpan di MySQL!");
    navigate(backTarget);
  } catch (err) {
    showToast(err.message);
  }
}
