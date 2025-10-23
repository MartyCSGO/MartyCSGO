<?php
// Configurare bază de date - MODIFICĂ CU DATELE TALE!
define('DB_HOST', 'localhost');     // Host-ul bazei de date
define('DB_USER', 'root');          // Username MySQL
define('DB_PASS', '');               // Parola MySQL
define('DB_NAME', 'gamehost_db');   // Numele bazei de date

// Conectare la baza de date
try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );
} catch(PDOException $e) {
    die("Eroare conexiune: " . $e->getMessage() . "<br>Verifică config.php!");
}

// Start sesiune
if(!isset($_SESSION)) {
    session_start();
}

// Funcții helper
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

function isAdmin() {
    return isset($_SESSION['is_admin']) && $_SESSION['is_admin'] == 1;
}

function requireLogin() {
    if(!isLoggedIn()) {
        header('Location: clientarea.php');
        exit;
    }
}

function requireAdmin() {
    if(!isAdmin()) {
        header('Location: index.php');
        exit;
    }
}

function getUserId() {
    return $_SESSION['user_id'] ?? null;
}

function getUser() {
    global $pdo;
    if(!isLoggedIn()) return null;
    
    $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
    $stmt->execute([getUserId()]);
    return $stmt->fetch();
}
?>