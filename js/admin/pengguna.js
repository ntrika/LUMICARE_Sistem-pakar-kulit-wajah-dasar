/* ==============================================================
   FILE   : js/admin/pengguna.js
   FUNGSI : Kelola Pengguna (admin dan user).
   ============================================================== */


/* ---------- ADMIN: PENGGUNA ---------- */
/**
 * Tabel pengguna + filter peran (Semua / Admin / User) + kotak pencarian.
 */
function renderAdminPengguna() {
  const adminCount = db.tb_pengguna.filter((u) => u.role === "admin").length;
  const userCount = db.tb_pengguna.filter((u) => u.role === "user").length;

  const list = db.tb_pengguna.filter((u) => {
    const matchRole =
      state.adminUserRoleFilter === "ALL" ||
      u.role === state.adminUserRoleFilter;
    const matchQuery =
      u.nama.toLowerCase().includes(state.adminUserSearch.toLowerCase()) ||
      u.username.toLowerCase().includes(state.adminUserSearch.toLowerCase());
    return matchRole && matchQuery;
  });

  return `
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem;">
      <div>
        <h2 style="font-size: 1.3rem;">Kelola Pengguna</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">${db.tb_pengguna.length} total (${adminCount} admin • ${userCount} user)</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="openUserModal()">+ Tambah Pengguna</button>
    </div>

    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem;">
        <div class="segmented-tabs">
          <button class="seg-tab ${state.adminUserRoleFilter === "ALL" ? "active" : ""}" onclick="state.adminUserRoleFilter = 'ALL'; render();">Semua (${db.tb_pengguna.length})</button>
          <button class="seg-tab ${state.adminUserRoleFilter === "admin" ? "active" : ""}" onclick="state.adminUserRoleFilter = 'admin'; render();">Admin (${adminCount})</button>
          <button class="seg-tab ${state.adminUserRoleFilter === "user" ? "active" : ""}" onclick="state.adminUserRoleFilter = 'user'; render();">User (${userCount})</button>
        </div>

        <input
          type="text"
          class="form-control"
          style="width: 240px;"
          placeholder="Cari nama atau username..."
          value="${state.adminUserSearch}"
          oninput="state.adminUserSearch = this.value; render();"
        />
      </div>

      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Username</th>
              <th>Role</th>
              <th style="width: 150px;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((u) => {
                const isSelf =
                  Number(u.id_pengguna) ===
                  Number(state.currentUser.id_pengguna);
                return `
                  <tr>
                    <td>
                      <div style="display: flex; align-items: center; gap: 0.65rem;">
                        <span class="avatar-circle">${u.nama.charAt(0).toUpperCase()}</span>
                        <strong>${u.nama}</strong>
                        ${isSelf ? `<span class="badge badge-emerald">Anda</span>` : ""}
                      </div>
                    </td>
                    <td>@${u.username}</td>
                    <td>
                      <span class="badge ${u.role === "admin" ? "badge-pink" : "badge-sky"}" style="text-transform: capitalize;">
                        ${u.role}
                      </span>
                    </td>
                    <td>
                      <button class="btn btn-secondary btn-xs" onclick="openUserModal(${u.id_pengguna})">Edit</button>
                      ${
                        !isSelf
                          ? `<button class="btn btn-danger btn-xs" onclick="deleteUser(${u.id_pengguna})">Hapus</button>`
                          : ""
                      }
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
 * Pop-up tambah / ubah pengguna.
 */
function openUserModal(idPengguna = null) {
  const existing = idPengguna
    ? db.tb_pengguna.find((u) => Number(u.id_pengguna) === Number(idPengguna))
    : null;
  document.getElementById("modal-root").innerHTML = `
    <div class="modal-backdrop" onclick="closeModal(event)">
      <div class="modal-card" onclick="event.stopPropagation()">
        <h3 style="margin-bottom: 1rem;">${existing ? "Edit Pengguna" : "Tambah Pengguna Baru"}</h3>
        <form onsubmit="saveUser(event, ${idPengguna || "null"})">
          <div class="form-group">
            <label class="form-label">Nama Lengkap</label>
            <input id="m-user-nama" class="form-control" value="${existing ? existing.nama : ""}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Username</label>
            <input id="m-user-username" class="form-control" value="${existing ? existing.username : ""}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Role</label>
            <select id="m-user-role" class="form-control">
              <option value="user" ${existing && existing.role === "user" ? "selected" : ""}>User</option>
              <option value="admin" ${existing && existing.role === "admin" ? "selected" : ""}>Admin</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${existing ? "Kata Sandi Baru (Kosongkan jika tetap)" : "Kata Sandi"}</label>
            <input id="m-user-pass" class="form-control" type="password" placeholder="${existing ? "••••••••" : "Default: 123"}" ${existing ? "" : "required"} />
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
 * Menyimpan pengguna ke MySQL (kata sandi disimpan dalam bentuk hash oleh PHP).
 */
async function saveUser(e, idPengguna) {
  e.preventDefault();
  try {
    await apiCall("save_user", "POST", {
      id_pengguna: idPengguna,
      nama: document.getElementById("m-user-nama").value.trim(),
      username: document.getElementById("m-user-username").value.trim(),
      role: document.getElementById("m-user-role").value,
      password: document.getElementById("m-user-pass").value,
    });
    closeModal();
    await syncDatabase();
    showToast("Data pengguna disimpan ke MySQL!");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Menghapus pengguna dari MySQL.
 */
async function deleteUser(idPengguna) {
  try {
    await apiCall("delete_user", "POST", { id_pengguna: idPengguna });
    await syncDatabase();
    showToast("Pengguna dihapus.");
  } catch (err) {
    showToast(err.message);
  }
}
