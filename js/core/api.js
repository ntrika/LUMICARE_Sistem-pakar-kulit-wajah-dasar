/* ==============================================================
   FILE   : js/core/api.js
   FUNGSI : Penghubung antara JavaScript (tampilan) dan PHP (database).
   ============================================================== */


/* ================= API HELPER ================= */
/**
 * Mengirim permintaan ke api/api.php.
 * action = nama perintah (contoh: "login", "init", "save_gejala").
 * body   = data yang dikirim (untuk method POST).
 * Hasilnya data JSON dari PHP. Kalau gagal, dilempar sebagai error.
 */
async function apiCall(action, method = "GET", body = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(
    `api/api.php?action=${encodeURIComponent(action)}`,
    options,
  );
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Terjadi kesalahan pada server.");
  }
  return json;
}

/**
 * Mengambil SEMUA tabel dari MySQL (aksi "init") lalu menyimpannya ke db.
 * Dipanggil saat web pertama dibuka dan setiap kali data berubah
 * (setelah simpan / hapus), supaya tampilan selalu sesuai database.
 */
async function syncDatabase(preserveUserId = null) {
  try {
    const res = await apiCall("init", "GET");
    db = res.db;
    state.dbConnected = true;
    state.dbError = "";

    const savedId = sessionStorage.getItem("lumicare_user_id");
    const targetId =
      preserveUserId ||
      (state.currentUser ? state.currentUser.id_pengguna : savedId);
    if (targetId) {
      const foundUser =
        db.tb_pengguna.find(
          (u) => Number(u.id_pengguna) === Number(targetId),
        ) || null;
      state.currentUser = foundUser;
      if (foundUser) {
        sessionStorage.setItem(
          "lumicare_user_id",
          String(foundUser.id_pengguna),
        );
        if (state.view === "login" || state.view === "register") {
          state.view =
            foundUser.role === "admin" ? "admin-dashboard" : "beranda";
        }
      } else {
        sessionStorage.removeItem("lumicare_user_id");
        state.view = "login";
      }
    } else {
      state.currentUser = null;
      if (!["login", "register"].includes(state.view)) {
        state.view = "login";
      }
    }
  } catch (err) {
    state.dbConnected = false;
    state.dbError = err.message;
    // Kalau halaman dibuka langsung dari file (C:/...), fetch ke PHP pasti gagal.
    if (window.location.protocol === "file:") {
      state.dbError =
        "Halaman dibuka dari file. Buka lewat http://localhost/lumicare/ (Apache XAMPP harus aktif).";
    }
  } finally {
    state.loading = false;
    render();
  }
}
