<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

$data = json_decode(file_get_contents('php://input'), true);

$user_id = isset($data['user_id']) ? intval($data['user_id']) : 0;
$course_id = isset($data['course_id']) ? intval($data['course_id']) : 0;

if ($user_id <= 0 || $course_id <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID and Course ID are required']);
    exit();
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Get enrollment info
    $query = "SELECT e.*, c.level, c.title
              FROM enrollments e
              JOIN courses c ON e.course_id = c.id
              WHERE e.user_id = :user_id AND e.course_id = :course_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':course_id', $course_id);
    $stmt->execute();
    $enrollment = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$enrollment) {
        http_response_code(404);
        echo json_encode(['error' => 'Enrollment not found']);
        exit();
    }
    
    // Check if course is completed (100% progress)
    if ($enrollment['progress'] >= 100 && $enrollment['status'] !== 'completed') {
        // Mark enrollment as completed
        $query = "UPDATE enrollments 
                  SET status = 'completed', completion_date = CURRENT_TIMESTAMP
                  WHERE id = :enrollment_id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':enrollment_id', $enrollment['id']);
        $stmt->execute();
        
        // Update user's level if needed
        $level_order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
        $course_level = $enrollment['level'];
        $course_level_index = array_search($course_level, $level_order);
        
        // Get user's current level
        $query = "SELECT current_level FROM users WHERE id = :user_id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        $current_level = $user['current_level'];
        $current_level_index = array_search($current_level, $level_order);
        
        // If completed course level equals current level, unlock next level
        if ($course_level_index === $current_level_index && $course_level_index < count($level_order) - 1) {
            $next_level = $level_order[$course_level_index + 1];
            
            $query = "UPDATE users SET current_level = :next_level WHERE id = :user_id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':next_level', $next_level);
            $stmt->bindParam(':user_id', $user_id);
            $stmt->execute();
            
            echo json_encode([
                'success' => true,
                'message' => 'Congratulations! You completed ' . $enrollment['title'],
                'level_unlocked' => $next_level,
                'enrollment_status' => 'completed'
            ]);
        } else {
            echo json_encode([
                'success' => true,
                'message' => 'Course completed!',
                'enrollment_status' => 'completed'
            ]);
        }
    } else {
        echo json_encode([
            'success' => true,
            'message' => 'Progress updated',
            'enrollment_status' => $enrollment['status']
        ]);
    }
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
