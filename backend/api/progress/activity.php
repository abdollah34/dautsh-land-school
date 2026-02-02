<?php
/**
 * Recent Activity API Endpoint
 * Returns recent learning activities for a user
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
    $activities = [];
    
    // Get recent exercise submissions
    $exerciseQuery = "SELECT 
                        'exercise' as type,
                        CONCAT('Completed Exercise: ', e.title) as title,
                        CONCAT('Score: ', es.score, '/', e.total_points) as description,
                        es.submitted_at as created_at
                      FROM exercise_submissions es
                      JOIN exercises e ON es.exercise_id = e.id
                      WHERE es.user_id = :user_id
                      ORDER BY es.submitted_at DESC
                      LIMIT 5";
    
    $stmt = $db->prepare($exerciseQuery);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->execute();
    $exercises = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $activities = array_merge($activities, $exercises);
    
    // Get recent lesson completions
    $lessonQuery = "SELECT 
                        'lesson' as type,
                        CONCAT('Attended Class: ', l.title) as title,
                        CONCAT('Instructor: ', l.instructor_name) as description,
                        up.completed_at as created_at
                    FROM user_progress up
                    JOIN lessons l ON up.lesson_id = l.id
                    WHERE up.user_id = :user_id AND up.completed = 1
                    ORDER BY up.completed_at DESC
                    LIMIT 5";
    
    $stmt = $db->prepare($lessonQuery);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->execute();
    $lessons = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $activities = array_merge($activities, $lessons);
    
    // Sort all activities by date
    usort($activities, function($a, $b) {
        return strtotime($b['created_at']) - strtotime($a['created_at']);
    });
    
    // Limit to latest 10 activities
    $activities = array_slice($activities, 0, 10);
    
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "activities" => $activities
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error fetching activity: " . $e->getMessage()
    ]);
}
?>