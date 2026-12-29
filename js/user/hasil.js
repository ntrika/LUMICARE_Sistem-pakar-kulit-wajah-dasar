/* ==============================================================
   FILE   : js/user/hasil.js
   FUNGSI : Halaman Hasil Diagnosis.
   ============================================================== */


/* ================= USER: HASIL DIAGNOSIS ================= */
/**
 * Halaman Hasil Diagnosis: penyakit teratas + persentase CF, saran kandungan,
 * kondisi lain yang terdeteksi, dan tabel rincian gejala.
 */
function renderHasil() {
  if (!state.latestDiagnosis) {
    return `
      <div class="card" style="text-align: center; padding: 3rem;">
        <h2>Belum Ada Hasil Pemeriksaan</h2>
        <p style="color: var(--text-secondary); margin: 0.5rem 0 1.5rem;">Silakan lakukan pemeriksaan gejala terlebih dahulu.</p>
        <button class="btn btn-primary" onclick="startNewCheck()">Mulai Periksa</button>
      </div>
    `;
  }

  // rankedResults[0] = penyakit dengan CF tertinggi = hasil utama
  const { kode_diagnosis, rankedResults, allAnswers } = state.latestDiagnosis;
  const top = rankedResults[0];
  const otherTriggered = rankedResults.slice(1).filter((r) => r.cfAkhir > 0);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (top.persentase / 100) * circumference;
  // P5 (Nodul/Kista) ditampilkan merah karena perlu penanganan dokter
  const isNodul = top.penyakit.kode_jenis === "P5";

  const checkedRows = Object.entries(allAnswers).map(
    ([idGStr, cfUser], idx) => {
      const idG = Number(idGStr);
      const gejala = db.tb_gejala.find((g) => Number(g.id_gejala) === idG);
      const rule = db.tb_aturan.find((a) => Number(a.id_gejala) === idG);
      const cfPakar = rule ? Number(rule.cf_pakar) : 0.8;
      // Rumus CF gejala = CF pakar x CF user (hanya untuk ditampilkan di tabel rincian)
      const cfGejala = Number((cfPakar * cfUser).toFixed(2));
      return {
        no: String(idx + 1).padStart(2, "0"),
        kode: gejala ? gejala.kode_gejala : "",
        nama: gejala ? gejala.nama_gejala : "",
        cfPakar,
        cfUser,
        cfUserLabel: getCfUserLabel(cfUser),
        cfGejala,
      };
    },
  );

  return `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem;">
      <div>
        <span class="badge badge-pink">Kode Diagnosis: ${kode_diagnosis}</span>
        <h1 style="font-size: 1.75rem; margin-top: 0.4rem;">Hasil Diagnosis</h1>
        <p style="color: var(--text-secondary); font-size: 0.94rem;">
          Berikut adalah hasil diagnosis dari pemeriksaan yang telah anda lakukan
        </p>
      </div>
      <div style="display: flex; gap: 0.65rem;">
        <button class="btn btn-secondary btn-sm" onclick="navigate('profil')">← Kembali ke Riwayat</button>
        <button class="btn btn-primary btn-sm" onclick="startNewCheck()">Periksa Ulang</button>
      </div>
    </div>

    <div class="result-bento">
      <div class="card result-primary-card">
        <div>
          <span class="badge ${isNodul ? "badge-danger" : "badge-emerald"}">
            ${isNodul ? "Perlu Penanganan Medis" : "✓ Kemungkinan Teratas"}
          </span>
          <div style="margin-top: 1rem; font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted);">
            Jenis Penyakit Wajah (${top.penyakit.kode_jenis})
          </div>
          <h2 style="font-size: 2rem; font-weight: 800; color: var(--brand-espresso); margin-top: 0.15rem;">
            ${top.penyakit.nama_jenis}
          </h2>
          <p style="font-size: 0.9rem; color: var(--text-secondary); margin-top: 0.5rem;">
            ${top.penyakit.deskripsi}
          </p>
        </div>

        <div class="cf-gauge-wrap">
          <svg width="92" height="92" viewBox="0 0 92 92">
            <circle cx="46" cy="46" r="${radius}" stroke="#e2e8f0" stroke-width="9" fill="none" />
            <circle
              cx="46"
              cy="46"
              r="${radius}"
              stroke="${isNodul ? "#dc2626" : "#ec4899"}"
              stroke-width="9"
              fill="none"
              stroke-linecap="round"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${offset}"
              transform="rotate(-90 46 46)"
            />
            <text x="46" y="50" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="14" fill="#2d1e1b">
              ${formatDecimalID(top.persentase, 1)}%
            </text>
          </svg>
          <div>
            <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-secondary);">Tingkat Keyakinan (CF)</div>
            <div style="font-size: 1.65rem; font-weight: 800; color: ${isNodul ? "var(--danger)" : "var(--brand-pink)"};">
              ${formatDecimalID(top.persentase, 2)}%
            </div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">Nilai CF Akhir: ${formatDecimalID(top.cfAkhir, 5)}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="font-size: 1.2rem;">Saran Kandungan Skincare & Tindakan</h3>
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin-top: 0.25rem;">
          ${isNodul ? "Rekomendasi tindakan klinis berdasarkan basis pengetahuan:" : "Gunakan skincare yang mengandung bahan aktif berikut:"}
        </p>

        <div class="saran-grid">
          ${top.saranList
            .map((saran) => {
              const isDoctorReferral =
                Number(saran.id_saran) === 6 ||
                saran.nama_saran.toLowerCase().includes("dokter");
              if (isDoctorReferral) {
                return `
                  <div class="saran-item-card medical-alert">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                      <div>
                        <strong style="color: var(--danger); font-size: 1rem;">${saran.nama_saran}</strong>
                        <p style="font-size: 0.86rem; color: #7f1d1d; margin-top: 0.25rem;">${saran.keterangan}</p>
                      </div>
                    </div>
                    <button type="button" class="btn btn-danger btn-sm" style="align-self: flex-start;" onclick="showToast('Silakan hubungi dokter spesialis kulit (Sp.KK / Sp.DVE) terdekat.')">
                      Segera periksakan ke dokter kulit
                    </button>
                  </div>
                `;
              }
              return `
                <div class="saran-item-card">
                  <div class="saran-icon-box">${getIcon("drop")}</div>
                  <div>
                    <strong style="font-size: 0.94rem; color: var(--text-primary);">${saran.nama_saran}</strong>
                    <p style="font-size: 0.83rem; color: var(--text-secondary); margin-top: 0.2rem;">${saran.keterangan}</p>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>

        ${
          otherTriggered.length > 0
            ? `
          <div style="margin-top: 1.5rem; padding-top: 1.15rem; border-top: 1px dashed var(--border);">
            <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-secondary);">
              Kemungkinan Kondisi Lain yang Terdeteksi
            </div>
            <div class="other-cf-list">
              ${otherTriggered
                .map(
                  (item) => `
                <div class="cf-bar-row">
                  <span style="font-weight: 600;">${item.penyakit.kode_jenis} ${item.penyakit.nama_jenis}</span>
                  <div class="cf-bar-track">
                    <div class="cf-bar-fill" style="width: ${item.persentase}%;"></div>
                  </div>
                  <span style="font-weight: 700; text-align: right; color: var(--brand-pink-hover);">${formatDecimalID(item.persentase, 2)}%</span>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
        `
            : ""
        }
      </div>
    </div>

    <div class="card" style="margin-top: 1.5rem;">
      <h3 style="font-size: 1.15rem;">Rincian Gejala Pemeriksaan</h3>
      <p style="font-size: 0.86rem; color: var(--text-secondary); margin: 0.2rem 0 1rem;">
        Berikut jawaban pengguna beserta perhitungan Certainty Factor pada pemeriksaan ini.
      </p>

      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th style="width: 65px;">No.</th>
              <th>Gejala (Bobot CF Pakar)</th>
              <th>Tingkat Keyakinan User</th>
              <th style="width: 120px;">CF Gejala</th>
            </tr>
          </thead>
          <tbody>
            ${checkedRows
              .map(
                (row) => `
              <tr>
                <td><strong>${row.no}</strong></td>
                <td>
                  <span class="symptom-code">${row.kode}</span>
                  <span>${row.nama}</span>
                  <span style="color: var(--text-muted); font-size: 0.8rem;"> (Pakar: ${formatDecimalID(row.cfPakar, 1)})</span>
                </td>
                <td>
                  <span class="badge badge-pink">${row.cfUserLabel} (${formatDecimalID(row.cfUser, 1)})</span>
                </td>
                <td><strong>${formatDecimalID(row.cfGejala, 2)}</strong></td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
