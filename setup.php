<?php
/**
 * Staff Selection Commission (SSC) Database Installer
 * Run once on InfinityFree: http://ssconline.free.je/setup.php
 */

require_once __DIR__ . '/config.php';

$pdo = getDBConnection();

$status = [];
$errors = [];

if (!$pdo) {
    $errors[] = "Failed to connect to MySQL database at " . DB_HOST . ". Please verify database name '" . DB_NAME . "' exists in InfinityFree control panel.";
} else {
    // Read schema
    $sqlFile = __DIR__ . '/database.sql';
    if (!file_exists($sqlFile)) {
        $errors[] = "database.sql file not found!";
    } else {
        $sql = file_get_contents($sqlFile);
        
        // Execute SQL statements
        try {
            $pdo->exec($sql);
            $status[] = "Database schema and tables created successfully in <strong>" . DB_NAME . "</strong>!";
            $status[] = "Default examinations and demo candidate enrolled.";
            $status[] = "Admin credentials initialized: <strong>admin / admin123</strong>";
        } catch (PDOException $e) {
            $errors[] = "SQL Execution Error: " . $e->getMessage();
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SSC Database Setup - InfinityFree</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: #f0f4f9; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .setup-card { max-width: 650px; margin: 40px auto; border-radius: 8px; border: 1px solid #cbd5e1; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
    .header-ssc { background: #143b68; color: #fff; padding: 20px; border-bottom: 3px solid #f59e0b; text-align: center; }
  </style>
</head>
<body>
  <div class="setup-card bg-white overflow-hidden">
    <div class="header-ssc">
      <h4 class="mb-1 fw-bold">STAFF SELECTION COMMISSION</h4>
      <p class="mb-0 text-warning small">Database Initialization · ssconline.free.je</p>
    </div>
    <div class="p-4">
      <div class="mb-3">
        <h6>Database Configuration Status:</h6>
        <ul class="list-group list-group-flush small">
          <li class="list-group-item d-flex justify-content-between"><span>Host:</span> <strong><?php echo DB_HOST; ?></strong></li>
          <li class="list-group-item d-flex justify-content-between"><span>Database:</span> <strong><?php echo DB_NAME; ?></strong></li>
          <li class="list-group-item d-flex justify-content-between"><span>User:</span> <strong><?php echo DB_USER; ?></strong></li>
        </ul>
      </div>

      <?php if (!empty($errors)): ?>
        <div class="alert alert-danger">
          <h6 class="fw-bold mb-2">Setup Errors:</h6>
          <ul class="mb-0 ps-3">
            <?php foreach ($errors as $err): ?>
              <li><?php echo htmlspecialchars($err); ?></li>
            <?php endforeach; ?>
          </ul>
        </div>
      <?php else: ?>
        <div class="alert alert-success">
          <h6 class="fw-bold mb-2">🎉 Setup Completed!</h6>
          <ul class="mb-0 ps-3">
            <?php foreach ($status as $msg): ?>
              <li><?php echo $msg; ?></li>
            <?php endforeach; ?>
          </ul>
        </div>
      <?php endif; ?>

      <div class="d-flex justify-content-between mt-4">
        <a href="admission.html" class="btn btn-outline-primary btn-sm">Online Admission Form</a>
        <a href="admin.html" class="btn btn-primary btn-sm">Admin Control Panel</a>
        <a href="index.html" class="btn btn-success btn-sm">Start CBT Test</a>
      </div>
    </div>
  </div>
</body>
</html>
