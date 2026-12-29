/* ==============================================================
   FILE   : js/admin/layout.js
   FUNGSI : Kerangka halaman admin (sidebar + topbar).
   ============================================================== */

/* ================= ADMIN SHELL & PAGES ================= */
/**
 * Kerangka halaman admin: sidebar menu di kiri, bar judul di atas,
 * dan isi halaman (innerHtml) di tengah.
 */
function renderAdminShell(innerHtml, pageTitle) {
  const navItems = [
    { id: "admin-dashboard", icon: "dashboard", label: "Dashboard" },
    { id: "admin-gejala", icon: "gejala", label: "Data Gejala" },
    { id: "admin-penyakit", icon: "penyakit", label: "Jenis Penyakit" },
    { id: "admin-aturan", icon: "aturan", label: "Aturan & Relasi" },
    { id: "admin-saran", icon: "saran", label: "Saran" },
    { id: "admin-pengguna", icon: "pengguna", label: "Pengguna" },
  ];

  return `
    <div class="admin-shell">
      <aside class="admin-sidebar">
        <div>
          <div class="brand-wordmark" style="padding: 0 0.5rem;" onclick="navigate('admin-dashboard')">
            <span class="lumi">Lumi</span><span class="care">Care</span>
          </div>
          <nav class="sidebar-nav">
            ${navItems
              .map(
                (item) => `
              <button
                class="sidebar-link ${state.view === item.id ? "active" : ""}"
                onclick="navigate('${item.id}')"
              >
                ${getIcon(item.icon)}
                <span>${item.label}</span>
              </button>
            `,
              )
              .join("")}
          </nav>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.5rem; padding-top: 1rem; border-top: 1px solid var(--border);">
          <button class="btn btn-ghost btn-sm" onclick="logout()">Keluar</button>
        </div>
      </aside>

      <div class="admin-main">
        <header class="admin-topbar">
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 1.05rem;">
            ${pageTitle}
          </div>
          <div class="user-chip" onclick="navigate('admin-profil')">
            <span class="avatar-circle">A</span>
            <span>Admin</span>
          </div>
        </header>

        <main class="admin-content">
          ${innerHtml}
        </main>
      </div>
    </div>
  `;
}
