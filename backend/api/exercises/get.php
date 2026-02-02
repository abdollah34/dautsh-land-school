<?php
/**
 * Get Exercise Details API
 * Returns exercise data including questions
 */

// Enable error display for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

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

try {
    // Get database connection
    $database = new Database();
    $db = $database->getConnection();
    
    // Get exercise ID
    $exercise_id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    
    if ($exercise_id <= 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid exercise ID'
        ]);
        exit();
    }
    
    // Get exercise details
    $query = "SELECT 
                e.id,
                e.lesson_id,
                e.title,
                e.description,
                e.questions,
                e.total_points,
                e.passing_score,
                e.time_limit_minutes,
                l.title as lesson_title,
                l.course_id,
                c.title as course_title
            FROM exercises e
            JOIN lessons l ON e.lesson_id = l.id
            JOIN courses c ON l.course_id = c.id
            WHERE e.id = :exercise_id
            AND e.is_active = 1";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':exercise_id', $exercise_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $exercise = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$exercise) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Exercise not found'
        ]);
        exit();
    }
    
    // Return exercise data
    echo json_encode([
        'success' => true,
        'exercise' => $exercise
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server error: ' . $e->getMessage()
    ]);
}
?>
