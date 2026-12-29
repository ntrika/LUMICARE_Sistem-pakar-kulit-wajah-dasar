<?php
/**
 * api/api.php - Backend LumiCare (PHP + MySQL)
 *
 * File ini adalah "penghubung" antara tampilan (JavaScript) dan database MySQL.
 * JavaScript memanggil: api/api.php?action=NAMA_AKSI
 * PHP menjalankan perintah SQL sesuai aksi, lalu membalas dengan data JSON.
 *
 * Isi file:
 *   1.  init                 : ambil semua tabel
 *   2.  login / register / logout
 *   3.  save_diagnosis       : simpan hasil diagnosis ke tb_riwayat
 *   4.  update_profile       : ubah profil
 *   5-10. CRUD (tambah/ubah/hapus) gejala, penyakit, aturan, rekomendasi,
 *         saran, dan pengguna. Semuanya khusus Administrator.
 *
 * Catatan: perhitungan CF TIDAK dilakukan di sini, tetapi di js/core/inferensi.js
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: application/json; charset=utf-8');
// File koneksi ada di folder config (satu tingkat di atas folder api)
require_once __DIR__ . '/../config/koneksi.php';

$action = $_GET['action'] ?? '';
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true) ?? [];

// Membalas permintaan dengan JSON lalu menghentikan program
function sendJson($payload, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

// Dipakai di aksi khusus admin: jika yang login bukan admin, permintaan ditolak
function requireAdmin() {
    if (($_SESSION['role'] ?? '') !== 'admin') {
        sendJson([
            'success' => false,
            'message' => 'Akses ditolak: Halaman dan tindakan ini khusus Administrator.'
        ], 403);
    }
}

try {
    switch ($action) {
        /* 1. LOAD SEMUA TABEL BASIS PENGETAHUAN */
        case 'init':
            $pengguna = $pdo->query("SELECT id_pengguna, nama, username, role FROM tb_pengguna ORDER BY id_pengguna ASC")->fetchAll();
            $gejala = $pdo->query("SELECT id_gejala, kode_gejala, nama_gejala FROM tb_gejala ORDER BY id_gejala ASC")->fetchAll();
            $penyakit = $pdo->query("SELECT id_jenis, kode_jenis, nama_jenis, deskripsi FROM tb_jenis_penyakit ORDER BY id_jenis ASC")->fetchAll();
            $saran = $pdo->query("SELECT id_saran, nama_saran, keterangan FROM tb_saran ORDER BY id_saran ASC")->fetchAll();
            $aturan = $pdo->query("SELECT id_aturan, id_jenis, id_gejala, CAST(cf_pakar AS FLOAT) AS cf_pakar FROM tb_aturan ORDER BY id_aturan ASC")->fetchAll();
            $rekomendasi = $pdo->query("SELECT id_rekomendasi, id_jenis, id_saran FROM tb_rekomendasi ORDER BY id_rekomendasi ASC")->fetchAll();
            $riwayat = $pdo->query("SELECT id_riwayat, kode_diagnosis, id_pengguna, id_gejala, CAST(cf_user AS FLOAT) AS cf_user, id_jenis, CAST(nilai_cf AS FLOAT) AS nilai_cf FROM tb_riwayat ORDER BY id_riwayat ASC")->fetchAll();

            sendJson([
                'success' => true,
                'db' => [
                    'tb_pengguna'       => $pengguna,
                    'tb_gejala'         => $gejala,
                    'tb_jenis_penyakit' => $penyakit,
                    'tb_saran'          => $saran,
                    'tb_aturan'         => $aturan,
                    'tb_rekomendasi'    => $rekomendasi,
                    'tb_riwayat'        => $riwayat,
                ]
            ]);
            break;

        /* 2. AUTENTIKASI LOGIN SATU PINTU (USER & ADMIN) */
        case 'login':
            $username = trim($data['username'] ?? '');
            $password = $data['password'] ?? '';

            if ($username === '' || $password === '') {
                sendJson(['success' => false, 'message' => 'Username dan kata sandi wajib diisi!'], 400);
            }

            $stmt = $pdo->prepare("SELECT id_pengguna, nama, username, password, role FROM tb_pengguna WHERE LOWER(username) = LOWER(:username) LIMIT 1");
            $stmt->execute([':username' => $username]);
            $user = $stmt->fetch();

            if (!$user || (!password_verify($password, $user['password']) && $password !== $user['password'])) {
                sendJson(['success' => false, 'message' => 'Username atau kata sandi salah!'], 401);
            }

            session_regenerate_id(true);
            $_SESSION['id_pengguna'] = (int) $user['id_pengguna'];
            $_SESSION['username']    = $user['username'];
            $_SESSION['role']        = $user['role'];

            unset($user['password']);
            sendJson(['success' => true, 'user' => $user]);
            break;

        /* 2B. REGISTRASI AKUN BARU (OTOMATIS ROLE USER) */
        case 'register':
            $nama = trim($data['nama'] ?? '');
            $username = trim($data['username'] ?? '');
            $password = $data['password'] ?? '';

            if ($nama === '' || $username === '' || $password === '') {
                sendJson(['success' => false, 'message' => 'Semua kolom pendaftaran wajib diisi.'], 400);
            }

            if (!preg_match('/^[a-zA-Z0-9._-]{3,30}$/', $username)) {
                sendJson(['success' => false, 'message' => 'Username harus 3–30 karakter (huruf, angka, titik, atau garis bawah tanpa spasi).'], 400);
            }

            if (strlen($password) < 3) {
                sendJson(['success' => false, 'message' => 'Kata sandi minimal terdiri dari 3 karakter.'], 400);
            }

            $checkStmt = $pdo->prepare("SELECT COUNT(*) FROM tb_pengguna WHERE LOWER(username) = LOWER(:username)");
            $checkStmt->execute([':username' => $username]);
            if ((int) $checkStmt->fetchColumn() > 0) {
                sendJson(['success' => false, 'message' => 'Username sudah digunakan, silakan pilih username lain.'], 409);
            }

            $hash = password_hash($password, PASSWORD_DEFAULT);
            $insStmt = $pdo->prepare("INSERT INTO tb_pengguna (nama, username, password, role) VALUES (:nama, :username, :password, 'user')");
            $insStmt->execute([
                ':nama'     => $nama,
                ':username' => $username,
                ':password' => $hash,
            ]);
            $newId = (int) $pdo->lastInsertId();

            session_regenerate_id(true);
            $_SESSION['id_pengguna'] = $newId;
            $_SESSION['username']    = $username;
            $_SESSION['role']        = 'user';

            sendJson([
                'success' => true,
                'message' => 'Pendaftaran akun berhasil!',
                'user'    => [
                    'id_pengguna' => $newId,
                    'nama'        => $nama,
                    'username'    => $username,
                    'role'        => 'user',
                ]
            ]);
            break;

        /* 2C. LOGOUT */
        case 'logout':
            $_SESSION = [];
            session_destroy();
            sendJson(['success' => true]);
            break;

        /* 3. SIMPAN HASIL DIAGNOSIS KE tb_riwayat */
        case 'save_diagnosis':
            $kodeDiagnosis = substr(trim($data['kode_diagnosis'] ?? ''), 0, 20);
            $idPengguna = (int) ($data['id_pengguna'] ?? 0);
            $idJenis = (int) ($data['id_jenis'] ?? 0);
            $nilaiCf = (float) ($data['nilai_cf'] ?? 0);
            $answers = $data['answers'] ?? []; // [{ id_gejala, cf_user }]

            if (!$kodeDiagnosis || !$idPengguna || !$idJenis || empty($answers)) {
                sendJson(['success' => false, 'message' => 'Data diagnosis tidak lengkap.'], 400);
            }

            $pdo->beginTransaction();
            $stmt = $pdo->prepare(
                "INSERT INTO tb_riwayat (kode_diagnosis, id_pengguna, id_gejala, cf_user, id_jenis, nilai_cf)
                 VALUES (:kode_diagnosis, :id_pengguna, :id_gejala, :cf_user, :id_jenis, :nilai_cf)"
            );

            foreach ($answers as $ans) {
                $stmt->execute([
                    ':kode_diagnosis' => $kodeDiagnosis,
                    ':id_pengguna'    => $idPengguna,
                    ':id_gejala'      => (int) $ans['id_gejala'],
                    ':cf_user'        => number_format((float) $ans['cf_user'], 1, '.', ''),
                    ':id_jenis'       => $idJenis,
                    ':nilai_cf'       => number_format($nilaiCf, 5, '.', ''),
                ]);
            }
            $pdo->commit();
            sendJson(['success' => true, 'message' => 'Riwayat diagnosis tersimpan ke MySQL.']);
            break;

        /* 4. UPDATE PROFIL PENGGUNA / ADMIN */
        case 'update_profile':
            $idPengguna = (int) ($data['id_pengguna'] ?? 0);
            $nama = trim($data['nama'] ?? '');
            $username = trim($data['username'] ?? '');
            $newPassword = $data['new_password'] ?? '';

            if (isset($_SESSION['id_pengguna']) && ($_SESSION['role'] ?? '') !== 'admin' && $_SESSION['id_pengguna'] !== $idPengguna) {
                sendJson(['success' => false, 'message' => 'Tidak diizinkan mengubah profil pengguna lain.'], 403);
            }

            if ($newPassword !== '') {
                $hash = password_hash($newPassword, PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("UPDATE tb_pengguna SET nama = :nama, username = :username, password = :password WHERE id_pengguna = :id");
                $stmt->execute([':nama' => $nama, ':username' => $username, ':password' => $hash, ':id' => $idPengguna]);
            } else {
                $stmt = $pdo->prepare("UPDATE tb_pengguna SET nama = :nama, username = :username WHERE id_pengguna = :id");
                $stmt->execute([':nama' => $nama, ':username' => $username, ':id' => $idPengguna]);
            }
            sendJson(['success' => true, 'message' => 'Profil berhasil diperbarui di MySQL.']);
            break;

        /* 5. CRUD tb_gejala (KHUSUS ADMIN) */
        case 'save_gejala':
            requireAdmin();
            $id = !empty($data['id_gejala']) ? (int) $data['id_gejala'] : null;
            $kode = strtoupper(substr(trim($data['kode_gejala'] ?? ''), 0, 3));
            $nama = trim($data['nama_gejala'] ?? '');

            if ($id) {
                $stmt = $pdo->prepare("UPDATE tb_gejala SET kode_gejala = :kode, nama_gejala = :nama WHERE id_gejala = :id");
                $stmt->execute([':kode' => $kode, ':nama' => $nama, ':id' => $id]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO tb_gejala (kode_gejala, nama_gejala) VALUES (:kode, :nama)");
                $stmt->execute([':kode' => $kode, ':nama' => $nama]);
            }
            sendJson(['success' => true]);
            break;

        case 'delete_gejala':
            requireAdmin();
            $id = (int) ($data['id_gejala'] ?? 0);
            $pdo->beginTransaction();
            $pdo->prepare("DELETE FROM tb_aturan WHERE id_gejala = :id")->execute([':id' => $id]);
            $pdo->prepare("DELETE FROM tb_riwayat WHERE id_gejala = :id")->execute([':id' => $id]);
            $pdo->prepare("DELETE FROM tb_gejala WHERE id_gejala = :id")->execute([':id' => $id]);
            $pdo->commit();
            sendJson(['success' => true]);
            break;

        /* 6. CRUD tb_jenis_penyakit (KHUSUS ADMIN) */
        case 'save_penyakit':
            requireAdmin();
            $id = !empty($data['id_jenis']) ? (int) $data['id_jenis'] : null;
            $kode = strtoupper(substr(trim($data['kode_jenis'] ?? ''), 0, 3));
            $nama = trim($data['nama_jenis'] ?? '');
            $deskripsi = trim($data['deskripsi'] ?? '');

            if ($id) {
                $stmt = $pdo->prepare("UPDATE tb_jenis_penyakit SET kode_jenis = :kode, nama_jenis = :nama, deskripsi = :deskripsi WHERE id_jenis = :id");
                $stmt->execute([':kode' => $kode, ':nama' => $nama, ':deskripsi' => $deskripsi, ':id' => $id]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO tb_jenis_penyakit (kode_jenis, nama_jenis, deskripsi) VALUES (:kode, :nama, :deskripsi)");
                $stmt->execute([':kode' => $kode, ':nama' => $nama, ':deskripsi' => $deskripsi]);
            }
            sendJson(['success' => true]);
            break;

        case 'delete_penyakit':
            requireAdmin();
            $id = (int) ($data['id_jenis'] ?? 0);
            $pdo->beginTransaction();
            $pdo->prepare("DELETE FROM tb_aturan WHERE id_jenis = :id")->execute([':id' => $id]);
            $pdo->prepare("DELETE FROM tb_rekomendasi WHERE id_jenis = :id")->execute([':id' => $id]);
            $pdo->prepare("DELETE FROM tb_riwayat WHERE id_jenis = :id")->execute([':id' => $id]);
            $pdo->prepare("DELETE FROM tb_jenis_penyakit WHERE id_jenis = :id")->execute([':id' => $id]);
            $pdo->commit();
            sendJson(['success' => true]);
            break;

        /* 7. CRUD tb_aturan (KHUSUS ADMIN) */
        case 'save_aturan':
            requireAdmin();
            $idJenis = (int) ($data['id_jenis'] ?? 0);
            $idGejala = (int) ($data['id_gejala'] ?? 0);
            $cfPakar = number_format((float) ($data['cf_pakar'] ?? 0.8), 1, '.', '');

            $stmt = $pdo->prepare(
                "INSERT INTO tb_aturan (id_jenis, id_gejala, cf_pakar)
                 VALUES (:id_jenis, :id_gejala, :cf_pakar)
                 ON DUPLICATE KEY UPDATE cf_pakar = VALUES(cf_pakar)"
            );
            $stmt->execute([':id_jenis' => $idJenis, ':id_gejala' => $idGejala, ':cf_pakar' => $cfPakar]);
            sendJson(['success' => true]);
            break;

        case 'update_aturan_cf':
            requireAdmin();
            $idAturan = (int) ($data['id_aturan'] ?? 0);
            $cfPakar = number_format((float) ($data['cf_pakar'] ?? 0.8), 1, '.', '');
            $stmt = $pdo->prepare("UPDATE tb_aturan SET cf_pakar = :cf WHERE id_aturan = :id");
            $stmt->execute([':cf' => $cfPakar, ':id' => $idAturan]);
            sendJson(['success' => true]);
            break;

        case 'delete_aturan':
            requireAdmin();
            $idAturan = (int) ($data['id_aturan'] ?? 0);
            $pdo->prepare("DELETE FROM tb_aturan WHERE id_aturan = :id")->execute([':id' => $idAturan]);
            sendJson(['success' => true]);
            break;

        /* 8. CRUD tb_rekomendasi (KHUSUS ADMIN) */
        case 'add_rekomendasi':
            requireAdmin();
            $idJenis = (int) ($data['id_jenis'] ?? 0);
            $idSaran = (int) ($data['id_saran'] ?? 0);
            $stmt = $pdo->prepare("INSERT IGNORE INTO tb_rekomendasi (id_jenis, id_saran) VALUES (:id_jenis, :id_saran)");
            $stmt->execute([':id_jenis' => $idJenis, ':id_saran' => $idSaran]);
            sendJson(['success' => true]);
            break;

        case 'remove_rekomendasi':
            requireAdmin();
            $idRek = (int) ($data['id_rekomendasi'] ?? 0);
            $pdo->prepare("DELETE FROM tb_rekomendasi WHERE id_rekomendasi = :id")->execute([':id' => $idRek]);
            sendJson(['success' => true]);
            break;

        /* 9. CRUD tb_saran (KHUSUS ADMIN) */
        case 'save_saran':
            requireAdmin();
            $id = !empty($data['id_saran']) ? (int) $data['id_saran'] : null;
            $nama = trim($data['nama_saran'] ?? '');
            $ket = trim($data['keterangan'] ?? '');

            if ($id) {
                $stmt = $pdo->prepare("UPDATE tb_saran SET nama_saran = :nama, keterangan = :ket WHERE id_saran = :id");
                $stmt->execute([':nama' => $nama, ':ket' => $ket, ':id' => $id]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO tb_saran (nama_saran, keterangan) VALUES (:nama, :ket)");
                $stmt->execute([':nama' => $nama, ':ket' => $ket]);
            }
            sendJson(['success' => true]);
            break;

        case 'delete_saran':
            requireAdmin();
            $id = (int) ($data['id_saran'] ?? 0);
            $pdo->beginTransaction();
            $pdo->prepare("DELETE FROM tb_rekomendasi WHERE id_saran = :id")->execute([':id' => $id]);
            $pdo->prepare("DELETE FROM tb_saran WHERE id_saran = :id")->execute([':id' => $id]);
            $pdo->commit();
            sendJson(['success' => true]);
            break;

        /* 10. CRUD tb_pengguna (KHUSUS ADMIN) */
        case 'save_user':
            requireAdmin();
            $id = !empty($data['id_pengguna']) ? (int) $data['id_pengguna'] : null;
            $nama = trim($data['nama'] ?? '');
            $username = trim($data['username'] ?? '');
            $role = ($data['role'] ?? 'user') === 'admin' ? 'admin' : 'user';
            $password = $data['password'] ?? '';

            if ($id) {
                if ($password !== '') {
                    $hash = password_hash($password, PASSWORD_DEFAULT);
                    $stmt = $pdo->prepare("UPDATE tb_pengguna SET nama = :nama, username = :username, role = :role, password = :pass WHERE id_pengguna = :id");
                    $stmt->execute([':nama' => $nama, ':username' => $username, ':role' => $role, ':pass' => $hash, ':id' => $id]);
                } else {
                    $stmt = $pdo->prepare("UPDATE tb_pengguna SET nama = :nama, username = :username, role = :role WHERE id_pengguna = :id");
                    $stmt->execute([':nama' => $nama, ':username' => $username, ':role' => $role, ':id' => $id]);
                }
            } else {
                $hash = password_hash($password !== '' ? $password : '123', PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("INSERT INTO tb_pengguna (nama, username, password, role) VALUES (:nama, :username, :pass, :role)");
                $stmt->execute([':nama' => $nama, ':username' => $username, ':pass' => $hash, ':role' => $role]);
            }
            sendJson(['success' => true]);
            break;

        case 'delete_user':
            requireAdmin();
            $id = (int) ($data['id_pengguna'] ?? 0);
            $pdo->prepare("DELETE FROM tb_pengguna WHERE id_pengguna = :id")->execute([':id' => $id]);
            sendJson(['success' => true]);
            break;

        default:
            sendJson(['success' => false, 'message' => 'Endpoint API tidak dikenal.'], 404);
    }
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    sendJson([
        'success' => false,
        'message' => 'Kesalahan database MySQL: ' . $e->getMessage()
    ], 500);
}
