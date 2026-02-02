<?php
/**
 * Exercise Performance API Endpoint
 * Returns exercise performance analytics for a user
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
    // Get exercise performance data
    $query = "SELECT 
                COUNT(es.id) as total_submissions,
                AVG(es.score) as avg_score,
                AVG(e.total_points) as avg_total_points,
                COUNT(DISTINCT e.id) as total_exercises,
                COUNT(DISTINCT es.exercise_id) as completed_exercises
              FROM exercise_submissions es
              JOIN exercises e ON es.exercise_id = e.id
              WHERE es.user_id = :user_id";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$result || $result['total_submissions'] == 0) {
        // No submissions yet
        $performance_data = [
            'average_score' => 0,
            'completion_rate' => 0,
            'total_submissions' => 0,
            'best_subject' => [
                'name' => 'No data yet',
                'score' => 0
            ]
        ];
    } else {
        // Calculate metrics
        $avg_percentage = $result['avg_total_points'] > 0 ? 
            round(($result['avg_score'] / $result['avg_total_points']) * 100) : 0;
        
        $completion_rate = $result['total_exercises'] > 0 ? 
            round(($result['completed_exercises'] / $result['total_exercises']) * 100) : 0;
        
        // Get best performing subject/topic
        $subjectQuery = "SELECT 
                            l.title as lesson_title,
                            AVG(es.score / e.total_points * 100) as avg_percentage,
                            COUNT(es.id) as submissions
                         FROM exercise_submissions es
                         JOIN exercises e ON es.exercise_id = e.id
                         JOIN lessons l ON e.lesson_id = l.id
                         WHERE es.user_id = :user_id
                         GROUP BY l.id, l.title
                         HAVING submissions > 0
                         ORDER BY avg_percentage DESC
                         LIMIT 1";
        
        $subjectStmt = $db->prepare($subjectQuery);
        $subjectStmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $subjectStmt->execute();
        $bestSubject = $subjectStmt->fetch(PDO::FETCH_ASSOC);
        
        $performance_data = [
            'average_score' => $avg_percentage,
            'completion_rate' => $completion_rate,
            'total_submissions' => (int)$result['total_submissions'],
            'best_subject' => $bestSubject ? [
                'name' => $bestSubject['lesson_title'],
                'score' => round($bestSubject['avg_percentage'])
            ] : [
                'name' => 'Various Topics',
                'score' => $avg_percentage
            ]
        ];
    }
    
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "performance" => $performance_data
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error fetching performance: " . $e->getMessage()
    ]);
}
?>