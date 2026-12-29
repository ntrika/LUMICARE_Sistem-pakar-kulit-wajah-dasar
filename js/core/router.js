/* ==============================================================
   FILE   : js/core/router.js
   FUNGSI : render() = menggambar ulang halaman. Dipanggil setiap state berubah.
            Menentukan halaman apa yang tampil sesuai state.view dan peran user.
   ============================================================== */


/* ================= MAIN RENDER ROUTER ================= */
/**
 * Memilih halaman mana yang ditampilkan berdasarkan state.view,
 * lalu memasukkan HTML-nya ke <div id="app">.
 * 
 * Aturan akses: admin hanya boleh membuka halaman "admin-...",
 * user biasa hanya boleh membuka halaman user.
 */
function renderCore() {
  const app = document.getElementById("app");

  if (state.loading) {
    app.innerHTML = `<div class="auth-wrapper"><div class="card">Memuat database MySQL <code>sistem_pakar_jerawat</code>...</div></div>`;
    return;
  }

  if (!state.dbConnected) {
    app.innerHTML = renderDbSetupError();
    return;
  }

  if (state.view === "register") {
    app.innerHTML = renderRegister();
    return;
  }

  if (state.view === "login" || !state.currentUser) {
    app.innerHTML = renderLogin();
    return;
  }

  // Kunci hak akses tampilan berdasarkan role akun
  if (state.currentUser.role === "admin" && !state.view.startsWith("admin-")) {
    state.view = "admin-dashboard";
  } else if (
    state.currentUser.role !== "admin" &&
    state.view.startsWith("admin-")
  ) {
    state.view = "beranda";
  }

  if (state.view.startsWith("admin-")) {
    let adminBody = "";
    let title = "Dashboard Admin";

    if (state.view === "admin-dashboard") {
      title = "Dashboard Admin";
      adminBody = renderAdminDashboard();
    } else if (state.view === "admin-gejala") {
      title = "Data Gejala";
      adminBody = renderAdminGejala();
    } else if (state.view === "admin-penyakit") {
      title = "Jenis Penyakit";
      adminBody = renderAdminPenyakit();
    } else if (state.view === "admin-aturan") {
      title = "Aturan & Relasi Pengetahuan";
      adminBody = renderAdminAturan();
    } else if (state.view === "admin-saran") {
      title = "Saran Kandungan & Tindakan";
      adminBody = renderAdminSaran();
    } else if (state.view === "admin-pengguna") {
      title = "Manajemen Pengguna";
      adminBody = renderAdminPengguna();
    } else if (state.view === "admin-profil") {
      title = "Profil Administrator";
      adminBody = renderAdminProfil();
    } else if (state.view === "admin-profil-edit") {
      title = "Edit Profil Administrator";
      adminBody = renderProfilEdit(true);
    }

    app.innerHTML = renderAdminShell(adminBody, title);
    return;
  }

  let userBody = "";
  if (state.view === "beranda") userBody = renderBeranda();
  else if (state.view === "periksa") userBody = renderPeriksa();
  else if (state.view === "hasil") userBody = renderHasil();
  else if (state.view === "profil") userBody = renderProfil();
  else if (state.view === "profil-edit") userBody = renderProfilEdit(false);

  app.innerHTML = `
    <div class="user-shell">
      ${renderUserNavbar()}
      <main class="main-container">
        ${userBody}
      </main>
    </div>
  `;
}

/**
 * render = menggambar ulang tampilan.
 * Sama seperti renderCore(), tetapi ditambah satu hal: kalau user sedang mengetik
 * di kotak input (misalnya kotak pencarian), kursornya dikembalikan setelah
 * tampilan digambar ulang. Tanpa ini, kursor hilang setiap satu huruf diketik.
 */
function render() {
  const app = document.getElementById("app");
  const active = document.activeElement;

  // 1) Ingat kotak input mana yang sedang dipakai + posisi kursornya
  let idx = -1;
  let start = null;
  let end = null;
  if (
    active &&
    app &&
    app.contains(active) &&
    (active.tagName === "INPUT" || active.tagName === "TEXTAREA")
  ) {
    idx = Array.from(app.querySelectorAll("input, textarea")).indexOf(active);
    start = active.selectionStart;
    end = active.selectionEnd;
  }

  // 2) Gambar ulang tampilan
  renderCore();

  // 3) Kembalikan fokus dan posisi kursor
  if (idx >= 0) {
    const el = app.querySelectorAll("input, textarea")[idx];
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(start, end);
      } catch (e) {
        // Beberapa jenis input tidak mendukung posisi kursor, abaikan saja
      }
    }
  }
}
