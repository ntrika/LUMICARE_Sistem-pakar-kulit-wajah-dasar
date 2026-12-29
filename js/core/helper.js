/* ==============================================================
   FILE   : js/core/helper.js
   FUNGSI : Fungsi bantu kecil yang dipakai di banyak halaman:
            notifikasi (toast), format angka, pindah halaman, tutup pop-up, ikon mata sandi.
   ============================================================== */


/**
 * Menampilkan pesan kecil di pojok kanan bawah selama sekitar 2,7 detik.
 */
function showToast(message) {
  const root = document.getElementById("toast-root");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `<span>${message}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 250ms ease";
    setTimeout(() => el.remove(), 260);
  }, 2700);
}

/**
 * Mengubah angka 0.5 menjadi "0,50" (desimal Indonesia memakai koma).
 */
function formatDecimalID(num, digits = 2) {
  return Number(num).toFixed(digits).replace(".", ",");
}

/**
 * Mengubah nilai CF user (1.0 / 0.8 / 0.6 / 0.4) menjadi tulisan
 * (Sangat Yakin / Yakin / Cukup Yakin / Kurang Yakin).
 */
function getCfUserLabel(val) {
  const found = CF_USER_OPTIONS.find((o) => Number(o.value) === Number(val));
  return found ? found.label : "Yakin";
}

/**
 * Pindah halaman: ubah state.view lalu gambar ulang tampilan dengan render().
 */
function navigate(view) {
  state.view = view;
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

/**
 * Menampilkan / menyembunyikan isi kolom kata sandi saat ikon mata diklik.
 */
function togglePasswordVisibility(inputId, btnEl) {
  const el = document.getElementById(inputId);
  if (!el) return;
  const willShow = el.type === "password";
  el.type = willShow ? "text" : "password";
  if (btnEl) {
    btnEl.innerHTML = getEyeIconSvg(willShow);
    btnEl.title = willShow ? "Sembunyikan sandi" : "Tampilkan sandi";
    btnEl.setAttribute(
      "aria-label",
      willShow ? "Sembunyikan sandi" : "Tampilkan sandi",
    );
  }
}

/**
 * Menutup pop-up (modal) dengan mengosongkan isi #modal-root.
 */
function closeModal(e) {
  if (!e || e.target.classList.contains("modal-backdrop")) {
    document.getElementById("modal-root").innerHTML = "";
  }
}
