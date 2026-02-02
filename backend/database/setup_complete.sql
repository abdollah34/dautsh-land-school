-- Complete Database Setup for Dautsh Land School
-- This file will drop the old database and create everything fresh
-- Run this ONCE in phpMyAdmin

-- Drop existing database if it exists
DROP DATABASE IF EXISTS dautsh_land_school;

-- Create the database
CREATE DATABASE dautsh_land_school;
USE dautsh_land_school;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher', 'admin') DEFAULT 'student',
    current_level ENUM('A1', 'A2', 'B1', 'B2', 'C1', 'C2') DEFAULT 'A1',
    subscription_status ENUM('active', 'suspended', 'expired') DEFAULT 'active',
    subscription_start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_payment_date TIMESTAMP NULL,
    next_payment_date TIMESTAMP NULL,
    monthly_fee DECIMAL(10, 2) DEFAULT 49.99,
    is_active TINYINT(1) DEFAULT 1,
    email_verified TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_current_level (current_level),
    INDEX idx_subscription_status (subscription_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payment history table (for platform subscription)
CREATE TABLE IF NOT EXISTS payment_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method ENUM('card', 'paypal', 'bank_transfer', 'cash', 'other') DEFAULT 'cash',
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'completed',
    transaction_id VARCHAR(255),
    payment_for_month DATE NOT NULL,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_payment_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Courses table (No pricing - all included in platform subscription)
CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    level ENUM('A1', 'A2', 'B1', 'B2', 'C1', 'C2') NOT NULL,
    prerequisite_level ENUM('A1', 'A2', 'B1', 'B2', 'C1', 'C2') NULL,
    duration_hours INT,
    thumbnail VARCHAR(255),
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_level (level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Subscriptions table (REMOVED - subscription is at platform level in users table)
-- Payment history table (MOVED - now directly under users table)
-- Enrollments table (REMOVED - all courses included in platform subscription)

-- Lessons table (Live Classes)
CREATE TABLE IF NOT EXISTS lessons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructor_name VARCHAR(255),
    scheduled_date DATETIME NOT NULL,
    duration_minutes INT DEFAULT 60,
    meeting_link VARCHAR(500),
    status ENUM('scheduled', 'live', 'completed', 'cancelled') DEFAULT 'scheduled',
    max_students INT DEFAULT 30,
    order_number INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_course_id (course_id),
    INDEX idx_scheduled_date (scheduled_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Recorded Sessions table
CREATE TABLE IF NOT EXISTS recorded_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lesson_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    video_url VARCHAR(500),
    thumbnail_url VARCHAR(500),
    duration_minutes INT,
    recorded_date DATETIME,
    is_available TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    INDEX idx_lesson_id (lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Exercises table
CREATE TABLE IF NOT EXISTS exercises (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lesson_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    questions LONGTEXT,
    total_points INT DEFAULT 100,
    passing_score INT DEFAULT 70,
    time_limit_minutes INT,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    INDEX idx_lesson_id (lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Exercise Submissions table
CREATE TABLE IF NOT EXISTS exercise_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    exercise_id INT NOT NULL,
    answers LONGTEXT,
    score INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    graded_at TIMESTAMP NULL,
    feedback TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE,
    UNIQUE KEY unique_submission (user_id, exercise_id),
    INDEX idx_user_id (user_id),
    INDEX idx_exercise_id (exercise_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lesson Attendance table
CREATE TABLE IF NOT EXISTS lesson_attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    lesson_id INT NOT NULL,
    joined_at TIMESTAMP NULL,
    left_at TIMESTAMP NULL,
    attendance_duration_minutes INT DEFAULT 0,
    status ENUM('present', 'absent', 'late') DEFAULT 'present',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    UNIQUE KEY unique_attendance (user_id, lesson_id),
    INDEX idx_user_id (user_id),
    INDEX idx_lesson_id (lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User progress table
CREATE TABLE IF NOT EXISTS user_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    lesson_id INT NOT NULL,
    attended_live TINYINT(1) DEFAULT 0,
    watched_recording TINYINT(1) DEFAULT 0,
    recording_watch_progress INT DEFAULT 0,
    completed TINYINT(1) DEFAULT 0,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    UNIQUE KEY unique_progress (user_id, lesson_id),
    INDEX idx_user_id (user_id),
    INDEX idx_lesson_id (lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Insert sample courses (All included in platform subscription - no individual pricing)
INSERT INTO courses (title, description, level, prerequisite_level, duration_hours, is_active) VALUES
('German for Beginners', 'Start your German learning journey with basic vocabulary and grammar. Live online classes with expert instructors. Included in your monthly platform subscription.', 'A1', NULL, 40, 1),
('Elementary German', 'Build on your foundation with more complex sentences and vocabulary. Requires A1 completion. Included in your subscription.', 'A2', 'A1', 50, 1),
('Intermediate German', 'Develop fluency in everyday conversations and understand native speakers. Requires A2 completion. Included in your subscription.', 'B1', 'A2', 60, 1),
('Upper Intermediate German', 'Master complex grammar and expand your vocabulary for professional use. Requires B1 completion. Included in your subscription.', 'B2', 'B1', 70, 1),
('Advanced German', 'Achieve near-native fluency with advanced topics and literature. Requires B2 completion. Included in your subscription.', 'C1', 'B2', 80, 1),
('Proficiency German', 'Master German at the highest level for academic and professional excellence. Requires C1 completion. Included in your subscription.', 'C2', 'C1', 90, 1);

-- Insert live classes for Course 1
INSERT INTO lessons (course_id, title, description, instructor_name, scheduled_date, duration_minutes, meeting_link, status, order_number) VALUES
(1, 'Introduction to German Language', 'Welcome to German! Learn the basics and meet your classmates', 'Prof. Schmidt', '2026-02-03 18:00:00', 60, 'https://meet.example.com/intro-german', 'scheduled', 1),
(1, 'German Alphabet and Sounds', 'Master the German alphabet and proper pronunciation', 'Prof. Schmidt', '2026-02-04 18:00:00', 60, 'https://meet.example.com/german-alphabet', 'scheduled', 2),
(1, 'Basic Greetings and Introductions', 'Learn how to greet people and introduce yourself', 'Prof. Schmidt', '2026-02-06 18:00:00', 60, 'https://meet.example.com/greetings', 'scheduled', 3),
(1, 'Numbers and Counting', 'Count in German from 1 to 100', 'Prof. Müller', '2026-02-07 18:00:00', 60, 'https://meet.example.com/numbers', 'scheduled', 4),
(1, 'Days, Dates, and Time', 'Learn days of the week, months, and telling time', 'Prof. Müller', '2026-02-10 18:00:00', 60, 'https://meet.example.com/time', 'scheduled', 5),
(1, 'Family and Relationships', 'Talk about your family in German', 'Prof. Schmidt', '2026-02-11 18:00:00', 60, 'https://meet.example.com/family', 'scheduled', 6),
(1, 'Food and Dining', 'Order food and drinks in German restaurants', 'Prof. Wagner', '2026-02-13 18:00:00', 60, 'https://meet.example.com/food', 'scheduled', 7),
(1, 'Shopping and Prices', 'Shop in German stores and markets', 'Prof. Wagner', '2026-02-14 18:00:00', 60, 'https://meet.example.com/shopping', 'scheduled', 8);

-- Insert live classes for Course 2
INSERT INTO lessons (course_id, title, description, instructor_name, scheduled_date, duration_minutes, meeting_link, status, order_number) VALUES
(2, 'Present Tense Verbs', 'Master present tense conjugation', 'Prof. Becker', '2026-02-03 19:00:00', 75, 'https://meet.example.com/present-tense', 'scheduled', 1),
(2, 'Past Tense Introduction', 'Learn how to talk about the past', 'Prof. Becker', '2026-02-07 19:00:00', 75, 'https://meet.example.com/past-tense', 'scheduled', 2),
(2, 'German Cases Explained', 'Understand the four German cases', 'Prof. Hoffmann', '2026-02-11 19:00:00', 90, 'https://meet.example.com/cases', 'scheduled', 3);

-- Insert recorded sessions
INSERT INTO recorded_sessions (lesson_id, title, video_url, duration_minutes, recorded_date, is_available) VALUES
(1, 'Introduction to German Language - Recording', 'https://storage.example.com/recordings/intro-german.mp4', 58, '2026-01-27 19:05:00', 1),
(2, 'German Alphabet and Sounds - Recording', 'https://storage.example.com/recordings/alphabet.mp4', 62, '2026-01-28 19:08:00', 1),
(3, 'Basic Greetings and Introductions - Recording', 'https://storage.example.com/recordings/greetings.mp4', 59, '2026-01-30 19:03:00', 1),
(9, 'Present Tense Verbs - Recording', 'https://storage.example.com/recordings/present-tense.mp4', 73, '2026-01-27 20:18:00', 1);

-- Insert exercises
INSERT INTO exercises (lesson_id, title, description, total_points, passing_score, time_limit_minutes, is_active) VALUES
(1, 'Introduction Quiz', 'Test your knowledge from the first class', 100, 70, 30, 1),
(2, 'Alphabet Practice', 'Practice German pronunciation and alphabet', 100, 70, 45, 1),
(3, 'Greetings Exercise', 'Practice introducing yourself in German', 100, 70, 30, 1),
(9, 'Present Tense Conjugation Test', 'Practice conjugating German verbs', 100, 70, 60, 1);
