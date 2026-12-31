-- ==============================================================================
-- STAFF SELECTION COMMISSION (SSC) CBT & ADMISSION PORTAL DATABASE SCHEMA
-- Target Server: sql306.infinityfree.com
-- Database Name: if0_43815330_ssconline
-- User: if0_43815330
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. EXAMINATIONS TABLE
CREATE TABLE IF NOT EXISTS `exams` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exam_code` VARCHAR(50) UNIQUE NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `post_name` VARCHAR(150) NOT NULL,
  `duration_mins` INT DEFAULT 60,
  `total_questions` INT DEFAULT 100,
  `total_marks` DECIMAL(5,2) DEFAULT 200.00,
  `positive_marks` DECIMAL(4,2) DEFAULT 2.00,
  `negative_marks` DECIMAL(4,2) DEFAULT 0.50,
  `exam_date` DATE DEFAULT NULL,
  `shift` VARCHAR(80) DEFAULT 'Shift-1 (09:00 AM - 10:00 AM)',
  `status` ENUM('active', 'upcoming', 'closed') DEFAULT 'active',
  `description` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. CANDIDATES & ADMISSIONS TABLE
CREATE TABLE IF NOT EXISTS `candidates` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `registration_no` VARCHAR(30) UNIQUE NOT NULL,
  `roll_no` VARCHAR(30) UNIQUE NOT NULL,
  `password` VARCHAR(30) NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `father_name` VARCHAR(150) NOT NULL,
  `mother_name` VARCHAR(150) DEFAULT '',
  `dob` DATE NOT NULL,
  `gender` ENUM('Male', 'Female', 'Transgender') NOT NULL,
  `category` ENUM('UR', 'OBC', 'EWS', 'SC', 'ST') NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `mobile` VARCHAR(20) NOT NULL,
  `aadhar_no` VARCHAR(20) DEFAULT '',
  `exam_code` VARCHAR(50) NOT NULL,
  `exam_center` VARCHAR(150) NOT NULL,
  `system_node` VARCHAR(50) DEFAULT 'C024 (Lab-02)',
  `reporting_time` VARCHAR(50) DEFAULT '07:30 AM',
  `gate_closing_time` VARCHAR(50) DEFAULT '08:30 AM',
  `photo_data` MEDIUMTEXT DEFAULT NULL,
  `signature_data` MEDIUMTEXT DEFAULT NULL,
  `status` ENUM('Admitted', 'Appeared', 'Cancelled') DEFAULT 'Admitted',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`roll_no`),
  INDEX (`registration_no`),
  INDEX (`exam_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS `questions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exam_code` VARCHAR(50) NOT NULL,
  `section_code` VARCHAR(30) NOT NULL, -- part_a (Reasoning), part_b (GA), part_c (Quant), part_d (English)
  `q_number` INT NOT NULL,
  `question_en` TEXT NOT NULL,
  `question_hi` TEXT NOT NULL,
  `opt_a_en` TEXT NOT NULL,
  `opt_a_hi` TEXT NOT NULL,
  `opt_b_en` TEXT NOT NULL,
  `opt_b_hi` TEXT NOT NULL,
  `opt_c_en` TEXT NOT NULL,
  `opt_c_hi` TEXT NOT NULL,
  `opt_d_en` TEXT NOT NULL,
  `opt_d_hi` TEXT NOT NULL,
  `correct_opt` INT NOT NULL, -- 0 for A, 1 for B, 2 for C, 3 for D
  `explanation_en` TEXT DEFAULT NULL,
  `explanation_hi` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`exam_code`),
  INDEX (`section_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. EXAM RESULTS & SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS `exam_results` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `roll_no` VARCHAR(30) NOT NULL,
  `registration_no` VARCHAR(30) DEFAULT NULL,
  `exam_code` VARCHAR(50) NOT NULL,
  `candidate_name` VARCHAR(150) NOT NULL,
  `total_score` DECIMAL(6,2) NOT NULL,
  `correct_count` INT NOT NULL,
  `wrong_count` INT NOT NULL,
  `unattempted_count` INT NOT NULL,
  `accuracy_rate` DECIMAL(5,2) NOT NULL,
  `percentile` DECIMAL(5,2) DEFAULT NULL,
  `time_taken_seconds` INT DEFAULT 0,
  `answers_json` LONGTEXT DEFAULT NULL,
  `submitted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`roll_no`),
  INDEX (`exam_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. ADMINS TABLE
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) UNIQUE NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'Super Admin',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- INITIAL SEED DATA
-- ==============================================================================

-- 1. Default Administrator Account (Username: admin, Password: admin123)
INSERT INTO `admins` (`username`, `password_hash`, `full_name`, `role`) VALUES
('admin', '$2y$10$wT3oXw5g1z2P3zZ9.qU4tep1eR/m1bKx2A/kI4hYgP0q8zZ7tB5iO', 'SSC Examination Controller', 'Super Admin')
ON DUPLICATE KEY UPDATE `full_name` = VALUES(`full_name`);

-- 2. Official SSC Examinations
INSERT INTO `exams` (`exam_code`, `title`, `post_name`, `duration_mins`, `total_questions`, `total_marks`, `positive_marks`, `negative_marks`, `exam_date`, `shift`, `status`, `description`) VALUES
('CGL-2026-T1', 'Combined Graduate Level Examination, 2026 (Tier-I)', 'Assistant Section Officer / Inspector / Sub-Inspector', 60, 100, 200.00, 2.00, 0.50, '2026-09-15', 'Shift-1 (09:00 AM - 10:00 AM)', 'active', 'Official Tier-I CBT examination for recruitment to Group B and C posts under Government of India.'),
('CHSL-2026-T1', 'Combined Higher Secondary (10+2) Level Examination, 2026', 'Lower Division Clerk (LDC) / Data Entry Operator (DEO)', 60, 100, 200.00, 2.00, 0.50, '2026-10-10', 'Shift-2 (12:30 PM - 01:30 PM)', 'active', 'National competitive examination for Higher Secondary qualified candidates.'),
('MTS-2026-T1', 'Multi-Tasking (Non-Technical) Staff & Havaldar Exam, 2026', 'MTS General / Havaldar (CBIC & CBN)', 60, 90, 270.00, 3.00, 1.00, '2026-11-05', 'Shift-1 (09:00 AM - 10:30 AM)', 'active', 'Staff Selection Commission Multi-Tasking Staff examination.'),
('CPO-2026-T1', 'Sub-Inspector in Delhi Police & Central Armed Police Forces, 2026', 'Sub-Inspector (Executive / GD)', 120, 200, 200.00, 1.00, 0.25, '2026-12-01', 'Shift-1 (10:00 AM - 12:00 PM)', 'upcoming', 'Recruitment of Sub-Inspectors in CAPFs (BSF, CISF, CRPF, ITBP, SSB) and Delhi Police.')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- 3. Default Demo Candidate (Pre-enrolled for instant CBT practice)
INSERT INTO `candidates` (
  `registration_no`, `roll_no`, `password`, `full_name`, `father_name`, `mother_name`,
  `dob`, `gender`, `category`, `email`, `mobile`, `aadhar_no`, `exam_code`,
  `exam_center`, `system_node`, `reporting_time`, `gate_closing_time`, `status`
) VALUES (
  '10002498211', '2201048291', '15082002', 'ANURAG SHARMA', 'RAMESH SHARMA', 'SUNITA SHARMA',
  '2002-08-15', 'Male', 'UR', 'anurag.sharma@example.com', '9876543210', '458912345678', 'CGL-2026-T1',
  'iON Digital Zone iDZ 1, Sector 62, Noida, Uttar Pradesh - 201309', 'C024 (Lab-02)', '07:30 AM', '08:30 AM', 'Admitted'
)
ON DUPLICATE KEY UPDATE `full_name` = VALUES(`full_name`);

SET FOREIGN_KEY_CHECKS = 1;
