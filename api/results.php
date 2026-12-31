<?php
/**
 * SSC Exam Results & Submissions API
 * Endpoint: /api/results.php
 */

require_once __DIR__ . '/../config.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// Handle GET: List submissions for Admin Dashboard
if ($method === 'GET') {
    if (!$pdo) {
        jsonResponse(true, "Results fetched (Demo)", []);
    }

    $stmt = $pdo->query("SELECT * FROM `exam_results` ORDER BY id DESC LIMIT 500");
    $results = $stmt->fetchAll();
    jsonResponse(true, "Results fetched", $results);
}

// Handle POST: Submit candidate CBT test results
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }

    $rollNo = isset($input['roll_no']) ? trim($input['roll_no']) : '';
    $regNo = isset($input['registration_no']) ? trim($input['registration_no']) : '';
    $examCode = isset($input['exam_code']) ? trim($input['exam_code']) : 'CGL-2026-T1';
    $candidateName = isset($input['candidate_name']) ? trim($input['candidate_name']) : 'ANURAG SHARMA';
    $totalScore = isset($input['total_score']) ? floatval($input['total_score']) : 0.00;
    $correct = isset($input['correct_count']) ? intval($input['correct_count']) : 0;
    $wrong = isset($input['wrong_count']) ? intval($input['wrong_count']) : 0;
    $unattempted = isset($input['unattempted_count']) ? intval($input['unattempted_count']) : 0;
    $accuracy = isset($input['accuracy_rate']) ? floatval($input['accuracy_rate']) : 0.00;
    $percentile = isset($input['percentile']) ? floatval($input['percentile']) : 50.00;
    $timeTaken = isset($input['time_taken_seconds']) ? intval($input['time_taken_seconds']) : 0;
    $answersJson = isset($input['answers_json']) ? json_encode($input['answers_json']) : '';

    if (empty($rollNo)) {
        jsonResponse(false, "Roll Number is required.", null, 400);
    }

    if (!$pdo) {
        jsonResponse(true, "Exam result recorded (Local Mode)", ['roll_no' => $rollNo, 'total_score' => $totalScore], 201);
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO `exam_results` (
                `roll_no`, `registration_no`, `exam_code`, `candidate_name`, `total_score`,
                `correct_count`, `wrong_count`, `unattempted_count`, `accuracy_rate`,
                `percentile`, `time_taken_seconds`, `answers_json`
            ) VALUES (
                :roll, :reg, :code, :name, :score,
                :correct, :wrong, :unatt, :acc,
                :perc, :time, :ans
            )
        ");

        $stmt->execute([
            'roll'    => $rollNo,
            'reg'     => $regNo,
            'code'    => $examCode,
            'name'    => $candidateName,
            'score'   => $totalScore,
            'correct' => $correct,
            'wrong'   => $wrong,
            'unatt'   => $unattempted,
            'acc'     => $accuracy,
            'perc'    => $percentile,
            'time'    => $timeTaken,
            'ans'     => $answersJson
        ]);

        jsonResponse(true, "Exam score recorded successfully in database!", ['id' => $pdo->lastInsertId()], 201);

    } catch (PDOException $e) {
        jsonResponse(false, "Database insert failed: " . $e->getMessage(), null, 500);
    }
}

jsonResponse(false, "Unsupported HTTP Method", null, 405);
