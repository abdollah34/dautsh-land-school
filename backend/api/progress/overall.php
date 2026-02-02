<?php
/**
 * Overall Progress API Endpoint
 * Returns comprehensive learning progress for a user
 */

// Handle CORS
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Max-Age: 86400');
}

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD']))
        header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']))
        header("Access-Control-Allow-Headers: {$_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']}");
    exit(0);
}

header("Content-Type: application/json; charset=UTF-8");

require_once '../../config/database.php';

// Get database connection
$database = new Database();
$db = $database->getConnection();

$user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;

if (!$user_id) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "User ID required"
    ]);
    exit();
}

try {
    // Get comprehensive progress data
    $query = "SELECT 
                COUNT(DISTINCT l.id) as total_lessons,
                COUNT(DISTINCT CASE WHEN up.completed = 1 THEN up.lesson_id END) as completed_lessons,
                COUNT(DISTINCT e.id) as total_exercises,
                COUNT(DISTINCT es.id) as completed_exercises,
                COALESCE(SUM(CASE WHEN up.completed = 1 THEN l.duration_minutes END), 0) as study_minutes,
                COUNT(DISTINCT c.id) as total_courses,
                COUNT(DISTINCT CASE WHEN up.completed = 1 OR es.id IS NOT NULL THEN c.id END) as active_courses
              FROM users u
              LEFT JOIN courses c ON c.is_active = 1
              LEFT JOIN lessons l ON c.id = l.course_id
              LEFT JOIN user_progress up ON l.id = up.lesson_id AND up.user_id = u.id
              LEFT JOIN exercises e ON l.id = e.lesson_id AND e.is_active = 1
              LEFT JOIN exercise_submissions es ON e.id = es.exercise_id AND es.user_id = u.id
              WHERE u.id = :user_id";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$result) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "User not found"
        ]);
        exit();
    }
    
    // Calculate overall progress percentage
    $total_items = $result['total_lessons'] + $result['total_exercises'];
    $completed_items = $result['completed_lessons'] + $result['completed_exercises'];
    $overall_percentage = $total_items > 0 ? round(($completed_items / $total_items) * 100) : 0;
    
    // Convert minutes to hours
    $study_hours = round($result['study_minutes'] / 60, 1);
    
    // Get user level
    $userQuery = "SELECT current_level FROM users WHERE id = :user_id";
    $userStmt = $db->prepare($userQuery);
    $userStmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $userStmt->execute();
    $user = $userStmt->fetch(PDO::FETCH_ASSOC);
    
    $progress_data = [
        'overall_percentage' => $overall_percentage,
        'total_lessons' => (int)$result['total_lessons'],
        'completed_lessons' => (int)$result['completed_lessons'],
        'total_exercises' => (int)$result['total_exercises'],
        'completed_exercises' => (int)$result['completed_exercises'],
        'study_hours' => $study_hours,
        'study_minutes' => (int)$result['study_minutes'],
        'total_courses' => (int)$result['total_courses'],
        'active_courses' => (int)$result['active_courses'],
        'current_level' => $user['current_level'] ?? 'A1'
    ];
    
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "progress" => $progress_data
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error fetching progress: " . $e->getMessage()
    ]);
}
?>