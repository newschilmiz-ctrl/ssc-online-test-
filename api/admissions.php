<?php
/**
 * SSC Admission & Candidate Registration API
 * Endpoint: /api/admissions.php
 */

require_once __DIR__ . '/../config.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// Handle GET: List candidates or get single candidate by roll/reg no
if ($method === 'GET') {
    if (!$pdo) {
        jsonResponse(false, "Database connection not available", null, 500);
    }

    $roll = isset($_GET['roll_no']) ? trim($_GET['roll_no']) : '';
    $reg = isset($_GET['registration_no']) ? trim($_GET['registration_no']) : '';

    if (!empty($roll) || !empty($reg)) {
        $stmt = $pdo->prepare("SELECT * FROM `candidates` WHERE `roll_no` = :roll OR `registration_no` = :reg LIMIT 1");
        $stmt->execute(['roll' => $roll, 'reg' => $reg]);
        $candidate = $stmt->fetch();
        if ($candidate) {
            jsonResponse(true, "Candidate found", $candidate);
        } else {
            jsonResponse(false, "Candidate admission record not found", null, 404);
        }
    }

    // List all candidates (for admin)
    $stmt = $pdo->query("SELECT id, registration_no, roll_no, password, full_name, father_name, dob, gender, category, email, mobile, exam_code, exam_center, system_node, status, created_at FROM `candidates` ORDER BY id DESC LIMIT 500");
    $candidates = $stmt->fetchAll();
    jsonResponse(true, "Admissions fetched", $candidates);
}

// Handle POST: Create new candidate admission
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }

    $fullName = isset($input['full_name']) ? strtoupper(trim($input['full_name'])) : '';
    $fatherName = isset($input['father_name']) ? strtoupper(trim($input['father_name'])) : '';
    $motherName = isset($input['mother_name']) ? strtoupper(trim($input['mother_name'])) : '';
    $dob = isset($input['dob']) ? trim($input['dob']) : '';
    $gender = isset($input['gender']) ? trim($input['gender']) : 'Male';
    $category = isset($input['category']) ? trim($input['category']) : 'UR';
    $email = isset($input['email']) ? trim($input['email']) : '';
    $mobile = isset($input['mobile']) ? trim($input['mobile']) : '';
    $aadhar = isset($input['aadhar_no']) ? trim($input['aadhar_no']) : '';
    $examCode = isset($input['exam_code']) ? trim($input['exam_code']) : 'CGL-2026-T1';
    $examCenter = isset($input['exam_center']) ? trim($input['exam_center']) : 'iON Digital Zone iDZ, New Delhi';
    $photoData = isset($input['photo_data']) ? $input['photo_data'] : '';
    $signatureData = isset($input['signature_data']) ? $input['signature_data'] : '';

    if (empty($fullName) || empty($fatherName) || empty($dob) || empty($email) || empty($mobile)) {
        jsonResponse(false, "Please fill in all mandatory admission fields.", null, 400);
    }

    // Generate unique official SSC format numbers:
    // Registration No: 1000 + 7 random digits (e.g. 10003892104)
    // Roll No: 2201 + 6 digits (e.g. 2201048291)
    $regNo = '1000' . rand(1000000, 9999999);
    $rollNo = '2201' . rand(100000, 999999);

    // Password is DOB in DDMMYYYY format
    $dobFormatted = date('dmY', strtotime($dob));
    $password = $dobFormatted ?: '15082002';

    // System node assignment for CBT kiosk
    $nodeNum = rand(10, 80);
    $labNum = rand(1, 8);
    $systemNode = "C0" . $nodeNum . " (Lab-0" . $labNum . ")";

    if (!$pdo) {
        // Fallback for environment without live MySQL
        $dummy = [
            'registration_no' => $regNo,
            'roll_no'         => $rollNo,
            'password'        => $password,
            'full_name'       => $fullName,
            'father_name'     => $fatherName,
            'mother_name'     => $motherName,
            'dob'             => $dob,
            'gender'          => $gender,
            'category'        => $category,
            'email'           => $email,
            'mobile'          => $mobile,
            'aadhar_no'       => $aadhar,
            'exam_code'       => $examCode,
            'exam_center'     => $examCenter,
            'system_node'     => $systemNode,
            'status'          => 'Admitted',
            'created_at'      => date('Y-m-d H:i:s')
        ];
        jsonResponse(true, "Admission successful (Local / Simulated)", $dummy, 201);
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO `candidates` (
                `registration_no`, `roll_no`, `password`, `full_name`, `father_name`, `mother_name`,
                `dob`, `gender`, `category`, `email`, `mobile`, `aadhar_no`, `exam_code`,
                `exam_center`, `system_node`, `photo_data`, `signature_data`, `status`
            ) VALUES (
                :reg, :roll, :pwd, :name, :fname, :mname,
                :dob, :gender, :cat, :email, :mobile, :aadhar, :exam,
                :center, :node, :photo, :sig, 'Admitted'
            )
        ");

        $stmt->execute([
            'reg'     => $regNo,
            'roll'    => $rollNo,
            'pwd'     => $password,
            'name'    => $fullName,
            'fname'   => $fatherName,
            'mname'   => $motherName,
            'dob'     => $dob,
            'gender'  => $gender,
            'cat'     => $category,
            'email'   => $email,
            'mobile'  => $mobile,
            'aadhar'  => $aadhar,
            'exam'    => $examCode,
            'center'  => $examCenter,
            'node'    => $systemNode,
            'photo'   => $photoData,
            'sig'     => $signatureData
        ]);

        $candidateId = $pdo->lastInsertId();

        jsonResponse(true, "Candidate admission successful! Admit card generated.", [
            'id'              => $candidateId,
            'registration_no' => $regNo,
            'roll_no'         => $rollNo,
            'password'        => $password,
            'full_name'       => $fullName,
            'father_name'     => $fatherName,
            'dob'             => $dob,
            'exam_code'       => $examCode,
            'exam_center'     => $examCenter,
            'system_node'     => $systemNode,
            'created_at'      => date('Y-m-d H:i:s')
        ], 201);

    } catch (PDOException $e) {
        jsonResponse(false, "Database insert failed: " . $e->getMessage(), null, 500);
    }
}

// Handle DELETE: Delete admission record (Admin action)
if ($method === 'DELETE') {
    if (!$pdo) {
        jsonResponse(false, "Database connection not available", null, 500);
    }

    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($id <= 0) {
        jsonResponse(false, "Invalid candidate ID", null, 400);
    }

    $stmt = $pdo->prepare("DELETE FROM `candidates` WHERE `id` = :id");
    $stmt->execute(['id' => $id]);
    jsonResponse(true, "Candidate admission record deleted successfully.");
}

jsonResponse(false, "Unsupported HTTP Method", null, 405);
