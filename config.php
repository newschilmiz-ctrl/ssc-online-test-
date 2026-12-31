<?php
/**
 * Staff Selection Commission (SSC) Online Portal
 * Database Configuration for InfinityFree Hosting
 * 
 * Target Domain: ssconline.free.je
 */

// Allow CORS for local and production requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// InfinityFree Database Credentials
define('DB_HOST', 'sql306.infinityfree.com');
define('DB_NAME', 'if0_43815330_ssconline');
define('DB_USER', 'if0_43815330');
define('DB_PASS', 'HAKuWYfPN2cK');
define('DB_CHARSET', 'utf8mb4');

/**
 * Get PDO Database Connection
 * Returns PDO instance or false on failure
 */
function getDBConnection() {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
        ];
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        return $pdo;
    } catch (PDOException $e) {
        // Return null or throw for custom error handling
        error_log("Database Connection Error: " . $e->getMessage());
        return null;
    }
}

/**
 * Standard JSON Response Helper
 */
function jsonResponse($success, $message, $data = null, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success'   => $success,
        'message'   => $message,
        'data'      => $data,
        'timestamp' => date('c')
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}
