/* ==============================================================
   FILE   : js/user/periksa.js
   FUNGSI : Halaman Periksa: pilih gejala (langkah 1), pilih keyakinan (langkah 2),
            lalu proses diagnosis dan simpan ke riwayat.
   ============================================================== */


/* ================= USER: PERIKSA (2-STEP WIZARD) ================= */
/**
 * Halaman Periksa (2 langkah):
 * Langkah 1 = pilih gejala yang dialami.
 * Langkah 2 = tentukan seberapa yakin user pada tiap gejala (CF user).
 */
function renderPeriksa() {
  const selectedIds = Object.keys(state.selectedSymptoms).map(Number);
  const selectedCount = selectedIds.length;

  const filteredGejala = db.tb_gejala.filter(
    (g) =>
      g.kode_gejala.toLowerCase().includes(state.symptomSearch.toLowerCase()) ||
      g.nama_gejala.toLowerCase().includes(state.symptomSearch.toLowerCase()),
  );

  return `
    <div class="wizard-banner">
      <div>
        <h2>Kenali kondisi kulit kamu yukkk</h2>
        <p>Jawab pertanyaan gejala sesuai kondisi kulitmu ya Lumierss!!</p>
      </div>
      <div style="display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="fillCaseStudyDemo()">
          Isi Contoh Kasus Uji
        </button>
        <span class="badge" style="background: #ffffff; color: var(--brand-pink-hover); padding: 0.45rem 1rem; font-size: 0.84rem;">
          Langkah ${state.wizardStep} dari 2
        </span>
      </div>
    </div>

    ${
      state.wizardStep === 1
        ? `
      <div class="wizard-controls-bar">
        <div style="flex: 1; min-width: 240px; max-width: 400px;">
          <input
            type="text"
            class="form-control"
            placeholder="Cari gejala (mis. bintik hitam, nanah, nyeri)..."
            value="${state.symptomSearch}"
            oninput="state.symptomSearch = this.value; render();"
          />
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="badge badge-pink">${selectedCount} gejala dipilih</span>
          ${selectedCount > 0 ? `<button class="btn btn-ghost btn-sm" onclick="state.selectedSymptoms = {}; render();">Reset</button>` : ""}
        </div>
      </div>

      <div class="symptom-list">
        ${filteredGejala
          .map((g) => {
            const isSelected = Boolean(state.selectedSymptoms[g.id_gejala]);
            return `
              <div class="symptom-card ${isSelected ? "selected" : ""}" onclick="toggleSymptom(${g.id_gejala})">
                <div class="symptom-left">
                  <div class="custom-checkbox">${isSelected ? "✓" : ""}</div>
                  <div>
                    <span class="symptom-code">${g.kode_gejala}</span>
                    <span class="symptom-text">${g.nama_gejala}</span>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="wizard-footer-bar">
        <span style="font-size: 0.88rem; font-weight: 600; color: var(--text-secondary);">
          Terpilih: <strong style="color: var(--brand-pink);">${selectedCount}</strong> dari ${db.tb_gejala.length} gejala
        </span>
        <button class="btn btn-primary" onclick="goToStep2()" ${selectedCount === 0 ? "disabled" : ""}>
          Lanjut ke Tingkat Keyakinan →
        </button>
      </div>
    `
        : `
      <div style="margin-bottom: 1rem;">
        <p style="font-size: 0.9rem; color: var(--text-secondary);">
          Tentukan seberapa yakin kamu mengalami masing-masing dari <strong>${selectedCount} gejala</strong> berikut:
        </p>
      </div>

      <div class="symptom-list">
        ${selectedIds
          .map((idGejala) => {
            const g = db.tb_gejala.find(
              (item) => Number(item.id_gejala) === Number(idGejala),
            );
            if (!g) return "";
            const currentVal = state.selectedSymptoms[idGejala] || 0.8;
            return `
              <div class="cf-question-card">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap;">
                  <div>
                    <span class="symptom-code">${g.kode_gejala}</span>
                    <span class="symptom-text">${g.nama_gejala}</span>
                  </div>
                  <span class="badge badge-neutral">Bobot User: ${formatDecimalID(currentVal, 1)}</span>
                </div>
                <div class="cf-prompt">Seberapa yakin kamu?</div>
                <div class="cf-pills-row">
                  ${CF_USER_OPTIONS.map(
                    (opt) => `
                    <button
                      type="button"
                      class="cf-pill-btn ${Number(currentVal) === Number(opt.value) ? "active" : ""}"
                      onclick="state.selectedSymptoms[${idGejala}] = ${opt.value}; render();"
                    >
                      ${opt.label}
                    </button>
                  `,
                  ).join("")}
                </div>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="wizard-footer-bar">
        <button type="button" class="btn btn-secondary" onclick="state.wizardStep = 1; render();">
          ← Sebelumnya
        </button>
        <button type="button" class="btn btn-primary" onclick="processDiagnosis()">
          Proses & Simpan ke MySQL
        </button>
      </div>
    `
    }
  `;
}

/**
 * Memilih / membatalkan gejala. Gejala yang baru dipilih diberi CF user awal 0.8 (Yakin).
 */
function toggleSymptom(idGejala) {
  if (state.selectedSymptoms[idGejala]) {
    delete state.selectedSymptoms[idGejala];
  } else {
    state.selectedSymptoms[idGejala] = 0.8;
  }
  render();
}

/**
 * Tombol demo: mengisi contoh kasus uji gejala G06 sampai G09 beserta keyakinannya.
 */
function fillCaseStudyDemo() {
  state.selectedSymptoms = { 6: 0.6, 7: 0.8, 8: 0.6, 9: 0.4 };
  state.wizardStep = 2;
  showToast(
    'Contoh kasus uji (G06–G09) dimuat! Klik "Proses & Simpan ke MySQL".',
  );
  render();
}

/**
 * Lanjut ke langkah 2 (hanya jika minimal 1 gejala sudah dipilih).
 */
function goToStep2() {
  if (Object.keys(state.selectedSymptoms).length === 0) return;
  state.wizardStep = 2;
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

/**
 * Memproses diagnosis: hitung CF, simpan ke database, lalu buka halaman Hasil.
 */
async function processDiagnosis() {
  // 1) Hitung CF semua penyakit (lihat js/core/inferensi.js)
  const rankedResults = runInference(state.selectedSymptoms);
  // 2) Penyakit dengan CF tertinggi menjadi hasil diagnosis utama
  const topResult = rankedResults[0];

  if (!topResult || topResult.cfAkhir <= 0) {
    showToast("Tidak ada aturan yang cocok dengan gejala terpilih.");
    return;
  }

  // 3) Buat kode unik untuk riwayat, contoh: DG-12345678-42
  const kodeDiagnosis = (
    "DG-" +
    Date.now().toString().slice(-8) +
    "-" +
    Math.floor(10 + Math.random() * 89)
  ).slice(0, 20);
  const answersPayload = Object.entries(state.selectedSymptoms).map(
    ([idG, cfU]) => ({
      id_gejala: Number(idG),
      cf_user: Number(cfU),
    }),
  );

  try {
    // 4) Simpan hasil ke tabel tb_riwayat di MySQL
    await apiCall("save_diagnosis", "POST", {
      kode_diagnosis: kodeDiagnosis,
      id_pengguna: state.currentUser.id_pengguna,
      id_jenis: topResult.penyakit.id_jenis,
      nilai_cf: topResult.cfAkhir,
      answers: answersPayload,
    });

    await syncDatabase(state.currentUser.id_pengguna);

    state.latestDiagnosis = {
      kode_diagnosis: kodeDiagnosis,
      rankedResults,
      allAnswers: { ...state.selectedSymptoms },
    };

    showToast("Hasil diagnosis berhasil disimpan!");
    navigate("hasil");
  } catch (err) {
    showToast(err.message);
  }
}
