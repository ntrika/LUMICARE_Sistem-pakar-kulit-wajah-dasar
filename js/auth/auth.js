/* ==============================================================
   FILE   : js/auth/auth.js
   FUNGSI : Halaman Login, Daftar, dan proses Keluar.
   ============================================================== */


/* ================= UNIFIED LOGIN PAGE (USER & ADMIN SATU PINTU) ================= */
/**
 * Tampilan halaman Login. User dan Admin memakai satu pintu yang sama.
 */
function renderLogin() {
  return `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="brand-wordmark large"><span class="lumi">Lumi</span><span class="care">Care</span></div>
          <p class="auth-subtitle">Ayo masukin data kamu!</p>
        </div>

        <form onsubmit="handleLoginSubmit(event)">
          <div class="form-group">
            <label class="form-label" for="login-username">Username</label>
            <input id="login-username" class="form-control pill" type="text" placeholder="Masukkan username" autocomplete="username" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="login-password">Kata sandi</label>
            <div class="input-wrapper">
              <input id="login-password" class="form-control pill" type="password" placeholder="Masukkan kata sandi" autocomplete="current-password" required />
              <button type="button" class="input-eye-btn" onclick="togglePasswordVisibility('login-password', this)" title="Tampilkan sandi" aria-label="Tampilkan sandi">
                ${getEyeIconSvg(false)}
              </button>
            </div>
          </div>

          <div style="margin-top: 1.45rem;">
            <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem;">Masuk</button>
          </div>
        </form>

        <div class="auth-switch-row">
          Belum punya akun?
          <button type="button" class="auth-link-btn" onclick="navigate('register')">Daftar akun baru</button>
        </div>
      </div>
    </div>
  `;
}

/* ================= REGISTER PAGE (AKUN BARU USER) ================= */
/**
 * Tampilan halaman Daftar akun baru (akun baru otomatis berperan "user").
 */
function renderRegister() {
  return `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="brand-wordmark large"><span class="lumi">Lumi</span><span class="care">Care</span></div>
          <p class="auth-subtitle">Daftar akun baru untuk mulai pemeriksaan</p>
        </div>

        <form onsubmit="handleRegisterSubmit(event)">
          <div class="form-group">
            <label class="form-label" for="reg-nama">Nama Lengkap</label>
            <input id="reg-nama" class="form-control pill" type="text" placeholder="Masukkan nama lengkap" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-username">Username</label>
            <input id="reg-username" class="form-control pill" type="text" placeholder="Buat username (tanpa spasi)" autocomplete="username" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-password">Kata sandi</label>
            <div class="input-wrapper">
              <input id="reg-password" class="form-control pill" type="password" placeholder="Buat kata sandi (minimal 3 karakter)" autocomplete="new-password" required />
              <button type="button" class="input-eye-btn" onclick="togglePasswordVisibility('reg-password', this)" title="Tampilkan sandi" aria-label="Tampilkan sandi">
                ${getEyeIconSvg(false)}
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-confirm-password">Konfirmasi kata sandi</label>
            <div class="input-wrapper">
              <input id="reg-confirm-password" class="form-control pill" type="password" placeholder="Ulangi kata sandi" autocomplete="new-password" required />
              <button type="button" class="input-eye-btn" onclick="togglePasswordVisibility('reg-confirm-password', this)" title="Tampilkan sandi" aria-label="Tampilkan sandi">
                ${getEyeIconSvg(false)}
              </button>
            </div>
          </div>

          <div style="margin-top: 1.45rem;">
            <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem;">Daftar Akun</button>
          </div>
        </form>

        <div class="auth-switch-row">
          Sudah punya akun?
          <button type="button" class="auth-link-btn" onclick="navigate('login')">Masuk di sini</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Dijalankan saat tombol Masuk ditekan.
 * Mengirim username + sandi ke PHP, lalu mengarahkan ke halaman sesuai peran:
 * admin -> Dashboard Admin, user -> Beranda.
 */
async function handleLoginSubmit(e) {
  e.preventDefault();
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  try {
    const res = await apiCall("login", "POST", { username, password });
    state.currentUser = res.user;
    sessionStorage.setItem("lumicare_user_id", String(res.user.id_pengguna));
    showToast(`Selamat datang kembali, ${res.user.nama}!`);
    navigate(res.user.role === "admin" ? "admin-dashboard" : "beranda");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Dijalankan saat tombol Daftar Akun ditekan.
 * Memeriksa konfirmasi sandi, lalu menyimpan akun baru ke MySQL.
 */
async function handleRegisterSubmit(e) {
  e.preventDefault();
  const nama = document.getElementById("reg-nama").value.trim();
  const username = document.getElementById("reg-username").value.trim();
  const password = document.getElementById("reg-password").value;
  const confirmPassword = document.getElementById("reg-confirm-password").value;

  if (password !== confirmPassword) {
    showToast("Konfirmasi kata sandi tidak cocok!");
    return;
  }

  try {
    const res = await apiCall("register", "POST", { nama, username, password });
    sessionStorage.setItem("lumicare_user_id", String(res.user.id_pengguna));
    await syncDatabase(res.user.id_pengguna);
    showToast(`Pendaftaran berhasil! Selamat datang, ${res.user.nama}!`);
    navigate("beranda");
  } catch (err) {
    showToast(err.message);
  }
}

/**
 * Keluar dari akun: hapus sesi di PHP, kosongkan data user, kembali ke Login.
 */
async function logout() {
  try {
    await apiCall("logout", "POST");
  } catch (_) {
    // Abaikan error jaringan saat logout
  }
  sessionStorage.removeItem("lumicare_user_id");
  state.currentUser = null;
  state.selectedSymptoms = {};
  state.latestDiagnosis = null;
  navigate("login");
}
