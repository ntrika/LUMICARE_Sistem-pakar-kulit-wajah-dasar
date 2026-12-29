/* ==============================================================
   FILE   : js/user/navbar.js
   FUNGSI : Navbar atas untuk halaman user.
   ============================================================== */

/* ================= USER NAVBAR ================= */
/**
 * Navbar bagian atas untuk user: logo, menu BERANDA / PERIKSA / PROFIL, dan tombol Keluar.
 */
function renderUserNavbar() {
  const u = state.currentUser;
  const initial = u ? u.nama.charAt(0).toUpperCase() : "U";
  return `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-wordmark" onclick="navigate('beranda')">
          <span class="lumi">Lumi</span><span class="care">Care</span>
        </div>

        <nav class="nav-pills" aria-label="Navigasi Utama">
          <button class="nav-pill-item ${state.view === "beranda" ? "active" : ""}" onclick="navigate('beranda')">BERANDA</button>
          <button class="nav-pill-item ${state.view === "periksa" || state.view === "hasil" ? "active" : ""}" onclick="startNewCheck()">PERIKSA</button>
          <button class="nav-pill-item ${state.view === "profil" || state.view === "profil-edit" ? "active" : ""}" onclick="navigate('profil')">PROFIL</button>
        </nav>

        <div class="nav-user-actions">
          <div class="user-chip" onclick="navigate('profil')" title="Lihat Profil">
            <span class="avatar-circle">${initial}</span>
            <span>${u.nama.split(" ")[0]}</span>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="logout()">Keluar</button>
        </div>
      </div>
    </header>
  `;
}

/**
 * Memulai pemeriksaan baru: kembali ke langkah 1 dan kosongkan kotak pencarian.
 */
function startNewCheck() {
  state.wizardStep = 1;
  state.symptomSearch = "";
  navigate("periksa");
}
