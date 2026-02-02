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
    
    // Get user's current level
    $query = "SELECT current_level FROM users WHERE id = :user_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user) {
        http_response_code(404);
        echo json_encode(['error' => 'User not found']);
        exit();
    }
    
    $current_level = $user['current_level'];
    
    // Define level order
    $level_order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    $current_level_index = array_search($current_level, $level_order);
    
    // Get all courses up to and including user's current level
    // User can only see courses they're eligible for
    $accessible_levels = array_slice($level_order, 0, $current_level_index + 1);
    
    // Create named placeholders for IN clause
    $placeholders = [];
    $params = [];
    foreach ($accessible_levels as $i => $level) {
        $placeholders[] = ":level_$i";
        $params[":level_$i"] = $level;
    }
    $placeholders_str = implode(',', $placeholders);
    
    $query = "SELECT 
                c.id,
                c.title,
                c.description,
                c.level,
                c.prerequisite_level,
                c.duration_hours,
                c.thumbnail,
                CASE
                    WHEN c.level = :current_level THEN 1
                    WHEN c.prerequisite_level IS NULL THEN 1
                    ELSE 0
                END as is_unlocked
            FROM courses c
            WHERE c.is_active = 1 
                AND c.level IN ($placeholders_str)
            ORDER BY FIELD(c.level, 'A1', 'A2', 'B1', 'B2', 'C1', 'C2')";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':current_level', $current_level);
    
    // Bind the accessible levels
    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }
    
    $stmt->execute();
    $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // For each course, get live classes and exercises
    foreach ($courses as &$course) {
        $course_id = $course['id'];
        
        // Get live classes count and details
        $lessonQuery = "SELECT 
                            l.id,
                            l.title,
                            l.instructor_name,
                            l.scheduled_date,
                            l.duration_minutes,
                            l.status,
                            CASE WHEN rs.id IS NOT NULL THEN 1 ELSE 0 END as has_recording
                        FROM lessons l
                        LEFT JOIN recorded_sessions rs ON l.id = rs.lesson_id AND rs.is_available = 1
                        WHERE l.course_id = :course_id
                        ORDER BY l.order_number ASC, l.scheduled_date ASC";
        $lessonStmt = $db->prepare($lessonQuery);
        $lessonStmt->bindParam(':course_id', $course_id, PDO::PARAM_INT);
        $lessonStmt->execute();
        $course['live_classes'] = $lessonStmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Get exercises count and details
        $exerciseQuery = "SELECT 
                            e.id,
                            e.title,
                            e.total_points,
                            e.passing_score,
                            l.title as lesson_title
                        FROM exercises e
                        JOIN lessons l ON e.lesson_id = l.id
                        WHERE l.course_id = :course_id
                        AND e.is_active = 1
                        ORDER BY l.order_number ASC";
        $exerciseStmt = $db->prepare($exerciseQuery);
        $exerciseStmt->bindParam(':course_id', $course_id, PDO::PARAM_INT);
        $exerciseStmt->execute();
        $course['exercises'] = $exerciseStmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Convert numeric values
        $course['is_unlocked'] = (bool)$course['is_unlocked'];
        
        // Convert boolean values in nested arrays
        foreach ($course['live_classes'] as &$lesson) {
            $lesson['has_recording'] = (bool)$lesson['has_recording'];
        }
    }
    
    // Get user's subscription info
    $query = "SELECT subscription_status, next_payment_date, monthly_fee FROM users WHERE id = :user_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $subscription_info = $stmt->fetch(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'current_level' => $current_level,
        'subscription_status' => $subscription_info['subscription_status'],
        'next_payment_date' => $subscription_info['next_payment_date'],
        'monthly_fee' => (float)$subscription_info['monthly_fee'],
        'courses' => $courses
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
