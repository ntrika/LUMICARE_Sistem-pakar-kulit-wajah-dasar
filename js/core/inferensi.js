/* ==============================================================
   FILE   : js/core/inferensi.js
   FUNGSI : Mesin inferensi Forward Chaining + Certainty Factor.
            Ini bagian PALING PENTING untuk dijelaskan saat presentasi.
            Rumus di file ini tidak boleh diubah karena menentukan hasil diagnosis.
   ============================================================== */


/* ================= INFERENCE ENGINE (FC + CF) ================= */
/**
 * runInference = mesin inferensi Forward Chaining + Certainty Factor.
 *
 * Masukan : selectedAnswers = gejala yang dipilih user beserta CF user-nya,
 *           contoh { 6: 0.6, 7: 0.8 }  (kunci = id_gejala, nilai = CF user)
 * Keluaran: daftar semua penyakit yang sudah dihitung CF akhirnya,
 *           diurutkan dari yang paling tinggi.
 *
 * Alur singkat:
 *   1. Untuk tiap penyakit, ambil aturannya (tb_aturan).
 *   2. Cek gejala mana yang dipilih user (Forward Chaining: dari fakta ke kesimpulan).
 *   3. Hitung CF tiap gejala, lalu gabungkan (Certainty Factor).
 *   4. Urutkan dari CF terbesar.
 */
function runInference(selectedAnswers) {
  // Hitung satu per satu untuk setiap jenis penyakit (P1 sampai P6)
  const results = db.tb_jenis_penyakit.map((penyakit) => {
    // Ambil aturan milik penyakit ini (gejala apa saja + CF pakar-nya)
    const rules = db.tb_aturan.filter(
      (r) => Number(r.id_jenis) === Number(penyakit.id_jenis),
    );
    const matchedDetails = []; // gejala yang cocok dengan pilihan user
    let cfCombine = 0; // CF gabungan, bertambah setiap ada gejala yang cocok

    rules.forEach((rule) => {
      // Forward Chaining: cek apakah user memilih gejala ini
      const cfUser = selectedAnswers[rule.id_gejala];
      if (cfUser && cfUser > 0) {
        const gejala = db.tb_gejala.find(
          (g) => Number(g.id_gejala) === Number(rule.id_gejala),
        );
        const cfPakar = Number(rule.cf_pakar);
        // RUMUS 1 - CF gejala = CF pakar x CF user
        const cfGejala = Number((cfPakar * cfUser).toFixed(5));
        // RUMUS 2 - CF gabungan
        // Gejala pertama: CF gabungan = CF gejala itu sendiri
        if (matchedDetails.length === 0) {
          cfCombine = cfGejala;
        } else {
          // Gejala berikutnya: CF lama + CF baru x (1 - CF lama)
          cfCombine = cfCombine + cfGejala * (1 - cfCombine);
        }
        matchedDetails.push({
          id_gejala: rule.id_gejala,
          kode_gejala: gejala ? gejala.kode_gejala : "",
          nama_gejala: gejala ? gejala.nama_gejala : "",
          cf_pakar: cfPakar,
          cf_user: cfUser,
          cf_gejala: cfGejala,
        });
      }
    });

    // CF akhir penyakit = hasil gabungan semua gejala yang cocok
    const cfAkhir = Number(cfCombine.toFixed(5));
    // RUMUS 3 - Persentase = CF akhir x 100%
    const persentase = Number((cfAkhir * 100).toFixed(2));

    // Ambil saran (kandungan/tindakan) untuk penyakit ini dari tb_rekomendasi
    const saranList = db.tb_rekomendasi
      .filter((rek) => Number(rek.id_jenis) === Number(penyakit.id_jenis))
      .map((rek) =>
        db.tb_saran.find((s) => Number(s.id_saran) === Number(rek.id_saran)),
      )
      .filter(Boolean);

    return {
      penyakit,
      cfAkhir,
      persentase,
      matchedDetails,
      saranList,
    };
  });

  // Urutkan dari CF terbesar. Urutan pertama = hasil diagnosis utama
  results.sort((a, b) => b.cfAkhir - a.cfAkhir);
  return results;
}
