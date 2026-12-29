<?php
/**
 * config/koneksi.php - Pengaturan koneksi ke database MySQL (XAMPP)
 * Database: sistem_pakar_jerawat
 *
 * Kalau MySQL kamu memakai password atau nama database lain,
 * ubah 4 variabel di bawah ini saja.
 */

$DB_HOST = '127.0.0.1';
$DB_NAME = 'sistem_pakar_jerawat';
$DB_USER = 'root';
$DB_PASS = ''; // Default password root di XAMPP adalah kosong

try {
    $pdo = new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Koneksi ke database sistem_pakar_jerawat gagal. Pastikan MySQL di XAMPP aktif dan file sistem_pakar_jerawat.sql sudah di-import.',
        'error'   => $e->getMessage()
    ]);
    exit;
}

/**
 * Auto-seed akun default pada tb_pengguna jika tabel masih kosong
 * (Karena sistem_pakar_jerawat.sql membuat struktur tb_pengguna tanpa data awal)
 */
$countUsers = (int) $pdo->query("SELECT COUNT(*) FROM tb_pengguna")->fetchColumn();
if ($countUsers === 0) {
    $defaultPasswordHash = password_hash('123', PASSWORD_DEFAULT);
    $seedStmt = $pdo->prepare(
        "INSERT INTO tb_pengguna (nama, username, password, role) VALUES (:nama, :username, :password, :role)"
    );
    $defaultUsers = [
        ['nama' => 'Ariel Amino Putra', 'username' => 'ariel',   'role' => 'admin'],
        ['nama' => 'Dian Ramadhani',    'username' => 'dian',    'role' => 'admin'],
        ['nama' => 'Hamut Habibi',      'username' => 'hamut',   'role' => 'user'],
        ['nama' => 'Sari Wulandari',    'username' => 'sari',    'role' => 'user'],
        ['nama' => 'Yohanis Kogoya',    'username' => 'yohanis', 'role' => 'user'],
    ];
    foreach ($defaultUsers as $u) {
        $seedStmt->execute([
            ':nama'     => $u['nama'],
            ':username' => $u['username'],
            ':password' => $defaultPasswordHash,
            ':role'     => $u['role'],
        ]);
    }
}
