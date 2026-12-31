<?php
/**
 * SSC Exams / Test Management API
 * Endpoint: /api/exams.php
 * Handles creating new tests from Admin Panel and fetching available tests
 */

require_once __DIR__ . '/../config.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// Handle GET: List all exams
if ($method === 'GET') {
    $activeOnly = isset($_GET['active_only']) && $_GET['active_only'] === '1';

    if (!$pdo) {
        // Fallback demo exams if MySQL not reachable
        $demoExams = [
            [
                'id'              => 1,
                'exam_code'       => 'CGL-2026-T1',
                'title'           => 'Combined Graduate Level Examination, 2026 (Tier-I)',
                'post_name'       => 'Assistant Section Officer / Inspector',
                'duration_mins'   => 60,
                'total_questions' => 100,
                'total_marks'     => 200.00,
                'positive_marks'  => 2.00,
                'negative_marks'  => 0.50,
                'exam_date'       => '2026-09-15',
                'shift'           => 'Shift-1 (09:00 AM - 10:00 AM)',
                'status'          => 'active'
            ],
            [
                'id'              => 2,
                'exam_code'       => 'CHSL-2026-T1',
                'title'           => 'Combined Higher Secondary (10+2) Level Examination, 2026',
                'post_name'       => 'Lower Division Clerk (LDC) / DEO',
                'duration_mins'   => 60,
                'total_questions' => 100,
                'total_marks'     => 200.00,
                'positive_marks'  => 2.00,
                'negative_marks'  => 0.50,
                'exam_date'       => '2026-10-10',
                'shift'           => 'Shift-2 (12:30 PM - 01:30 PM)',
                'status'          => 'active'
            ],
            [
                'id'              => 3,
                'exam_code'       => 'MTS-2026-T1',
                'title'           => 'Multi-Tasking (Non-Technical) Staff & Havaldar Exam, 2026',
                'post_name'       => 'MTS General / Havaldar',
                'duration_mins'   => 60,
                'total_questions' => 90,
                'total_marks'     => 270.00,
                'positive_marks'  => 3.00,
                'negative_marks'  => 1.00,
                'exam_date'       => '2026-11-05',
                'shift'           => 'Shift-1 (09:00 AM - 10:30 AM)',
                'status'          => 'active'
            ]
        ];
        jsonResponse(true, "Exams fetched (Default)", $demoExams);
    }

    $sql = "SELECT * FROM `exams` " . ($activeOnly ? "WHERE `status` = 'active' " : "") . "ORDER BY id DESC";
    $stmt = $pdo->query($sql);
    $exams = $stmt->fetchAll();
    jsonResponse(true, "Exams fetched", $exams);
}

// Handle POST: Add new test from Admin Panel
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }

    $examCode = isset($input['exam_code']) ? strtoupper(trim($input['exam_code'])) : '';
    $title = isset($input['title']) ? trim($input['title']) : '';
    $postName = isset($input['post_name']) ? trim($input['post_name']) : '';
    $duration = isset($input['duration_mins']) ? intval($input['duration_mins']) : 60;
    $totalQuestions = isset($input['total_questions']) ? intval($input['total_questions']) : 100;
    $totalMarks = isset($input['total_marks']) ? floatval($input['total_marks']) : 200.00;
    $posMarks = isset($input['positive_marks']) ? floatval($input['positive_marks']) : 2.00;
    $negMarks = isset($input['negative_marks']) ? floatval($input['negative_marks']) : 0.50;
    $examDate = isset($input['exam_date']) ? trim($input['exam_date']) : date('Y-m-d');
    $shift = isset($input['shift']) ? trim($input['shift']) : 'Shift-1 (09:00 AM - 10:00 AM)';
    $status = isset($input['status']) ? trim($input['status']) : 'active';
    $description = isset($input['description']) ? trim($input['description']) : '';

    if (empty($examCode) || empty($title) || empty($postName)) {
        jsonResponse(false, "Exam Code, Title, and Post Name are required.", null, 400);
    }

    if (!$pdo) {
        // Return simulated success
        $simulated = [
            'id'              => rand(10, 999),
            'exam_code'       => $examCode,
            'title'           => $title,
            'post_name'       => $postName,
            'duration_mins'   => $duration,
            'total_questions' => $totalQuestions,
            'total_marks'     => $totalMarks,
            'positive_marks'  => $posMarks,
            'negative_marks'  => $negMarks,
            'exam_date'       => $examDate,
            'shift'           => $shift,
            'status'          => $status,
            'description'     => $description,
            'created_at'      => date('Y-m-d H:i:s')
        ];
        jsonResponse(true, "New Test added successfully (Local Mode)", $simulated, 201);
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO `exams` (
                `exam_code`, `title`, `post_name`, `duration_mins`, `total_questions`,
                `total_marks`, `positive_marks`, `negative_marks`, `exam_date`, `shift`,
                `status`, `description`
            ) VALUES (
                :code, :title, :post, :dur, :tq,
                :tm, :pos, :neg, :dt, :shift,
                :st, :desc
            )
        ");

        $stmt->execute([
            'code'  => $examCode,
            'title' => $title,
            'post'  => $postName,
            'dur'   => $duration,
            'tq'    => $totalQuestions,
            'tm'    => $totalMarks,
            'pos'   => $posMarks,
            'neg'   => $negMarks,
            'dt'    => $examDate,
            'shift' => $shift,
            'st'    => $status,
            'desc'  => $description
        ]);

        $newId = $pdo->lastInsertId();
        jsonResponse(true, "New Examination Test added successfully!", ['id' => $newId, 'exam_code' => $examCode], 201);

    } catch (PDOException $e) {
        jsonResponse(false, "Failed to create test: " . $e->getMessage(), null, 500);
    }
}

// Handle DELETE: Remove test
if ($method === 'DELETE') {
    if (!$pdo) {
        jsonResponse(false, "Database connection not available", null, 500);
    }

    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($id <= 0) {
        jsonResponse(false, "Invalid Exam ID", null, 400);
    }

    $stmt = $pdo->prepare("DELETE FROM `exams` WHERE `id` = :id");
    $stmt->execute(['id' => $id]);
    jsonResponse(true, "Examination deleted successfully.");
}

jsonResponse(false, "Unsupported HTTP Method", null, 405);
