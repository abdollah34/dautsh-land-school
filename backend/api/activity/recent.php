<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;

if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID is required']);
    exit();
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    $activities = [];
    
    // 1. Get attendance records (joined live classes)
    $query = "SELECT 
                la.joined_at as activity_date,
                l.title as lesson_title,
                'joined_live' as activity_type,
                c.title as course_title
            FROM lesson_attendance la
            JOIN lessons l ON la.lesson_id = l.id
            JOIN courses c ON l.course_id = c.id
            WHERE la.user_id = :user_id
            AND la.joined_at IS NOT NULL
            ORDER BY la.joined_at DESC
            LIMIT 5";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $attendance = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $activities = array_merge($activities, $attendance);
    
    // 2. Get recorded session watch progress
    $query = "SELECT 
                up.updated_at as activity_date,
                l.title as lesson_title,
                'watched_recording' as activity_type,
                c.title as course_title,
                up.recording_watch_progress
            FROM user_progress up
            JOIN lessons l ON up.lesson_id = l.id
            JOIN courses c ON l.course_id = c.id
            WHERE up.user_id = :user_id
            AND up.watched_recording = 1
            AND up.updated_at IS NOT NULL
            ORDER BY up.updated_at DESC
            LIMIT 5";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $recordings = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $activities = array_merge($activities, $recordings);
    
    // 3. Get completed lessons
    $query = "SELECT 
                up.completed_at as activity_date,
                l.title as lesson_title,
                'completed_lesson' as activity_type,
                c.title as course_title
            FROM user_progress up
            JOIN lessons l ON up.lesson_id = l.id
            JOIN courses c ON l.course_id = c.id
            WHERE up.user_id = :user_id
            AND up.completed = 1
            AND up.completed_at IS NOT NULL
            ORDER BY up.completed_at DESC
            LIMIT 5";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $completed = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $activities = array_merge($activities, $completed);
    
    // 4. Get exercise submissions
    $query = "SELECT 
                es.submitted_at as activity_date,
                e.title as exercise_title,
                'submitted_exercise' as activity_type,
                l.title as lesson_title,
                es.score
            FROM exercise_submissions es
            JOIN exercises e ON es.exercise_id = e.id
            JOIN lessons l ON e.lesson_id = l.id
            WHERE es.user_id = :user_id
            ORDER BY es.submitted_at DESC
            LIMIT 5";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $exercises = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $activities = array_merge($activities, $exercises);
    
    // 5. Get completed courses
    $query = "SELECT 
                e.completion_date as activity_date,
                c.title as course_title,
                'completed_course' as activity_type,
                c.level
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            WHERE e.user_id = :user_id
            AND e.status = 'completed'
            AND e.completion_date IS NOT NULL
            ORDER BY e.completion_date DESC
            LIMIT 3";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $completedCourses = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $activities = array_merge($activities, $completedCourses);
    
    // Sort all activities by date
    usort($activities, function($a, $b) {
        return strtotime($b['activity_date']) - strtotime($a['activity_date']);
    });
    
    // Take top 10
    $activities = array_slice($activities, 0, 10);
    
    echo json_encode([
        'success' => true,
        'activities' => $activities
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
