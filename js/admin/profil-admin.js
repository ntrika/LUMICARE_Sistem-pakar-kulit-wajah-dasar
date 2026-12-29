/* ==============================================================
   FILE   : js/admin/profil-admin.js
   FUNGSI : Halaman Profil Administrator.
   ============================================================== */


/* ---------- ADMIN: PROFIL VIEW ---------- */
/**
 * Halaman Profil Administrator.
 */
function renderAdminProfil() {
  const u = state.currentUser;
  const initial = u.nama.charAt(0).toUpperCase();

  return `
    <div class="card" style="max-width: 680px; margin: 0 auto;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
        <button class="btn btn-ghost btn-sm" onclick="navigate('admin-dashboard')">← Kembali</button>
        <button class="btn btn-primary btn-sm" onclick="navigate('admin-profil-edit')">Edit Profil</button>
      </div>

      <div style="text-align: center; margin-bottom: 1.75rem;">
        <div class="avatar-circle lg" style="margin: 0 auto;">${initial}</div>
        <h2 style="font-size: 1.4rem; margin-top: 0.75rem;">Profil Administrator</h2>
      </div>

      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th style="width: 180px;">Informasi</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>Nama</strong></td><td>${u.nama}</td></tr>
            <tr><td><strong>Username</strong></td><td>@${u.username}</td></tr>
            <tr><td><strong>Jabatan / Role</strong></td><td><span class="badge badge-pink" style="text-transform: capitalize;">${u.role}</span></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}
