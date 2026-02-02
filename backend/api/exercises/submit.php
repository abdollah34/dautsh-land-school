<?php
/**
 * Submit Exercise API
 * Saves student's answers and score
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

try {
    // Get database connection
    $database = new Database();
    $db = $database->getConnection();
    
    // Get POST data
    $data = json_decode(file_get_contents('php://input'), true);
    
    $exercise_id = isset($data['exercise_id']) ? intval($data['exercise_id']) : 0;
    $answers = isset($data['answers']) ? $data['answers'] : '';
    $score = isset($data['score']) ? intval($data['score']) : 0;
    
    if ($exercise_id <= 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid exercise ID'
        ]);
        exit();
    }
    
    // Get user ID from auth token (simplified - use proper JWT validation in production)
    $user_id = 1; // For now, using the demo user
    
    // Check if submission already exists
    $checkQuery = "SELECT id FROM exercise_submissions 
                   WHERE user_id = :user_id AND exercise_id = :exercise_id";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $checkStmt->bindParam(':exercise_id', $exercise_id, PDO::PARAM_INT);
    $checkStmt->execute();
    
    if ($checkStmt->rowCount() > 0) {
        // Update existing submission
        $query = "UPDATE exercise_submissions 
                  SET answers = :answers,
                      score = :score,
                      submitted_at = NOW()
                  WHERE user_id = :user_id 
                  AND exercise_id = :exercise_id";
    } else {
        // Insert new submission
        $query = "INSERT INTO exercise_submissions 
                  (user_id, exercise_id, answers, score, submitted_at) 
                  VALUES (:user_id, :exercise_id, :answers, :score, NOW())";
    }
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->bindParam(':exercise_id', $exercise_id, PDO::PARAM_INT);
    $stmt->bindParam(':answers', $answers, PDO::PARAM_STR);
    $stmt->bindParam(':score', $score, PDO::PARAM_INT);
    
    if ($stmt->execute()) {
        // Create a notification for the exercise completion
        $exerciseQuery = "SELECT title, total_points FROM exercises WHERE id = :exercise_id";
        $exerciseStmt = $db->prepare($exerciseQuery);
        $exerciseStmt->bindParam(':exercise_id', $exercise_id, PDO::PARAM_INT);
        $exerciseStmt->execute();
        $exercise = $exerciseStmt->fetch(PDO::FETCH_ASSOC);
        
        $exerciseTitle = $exercise ? $exercise['title'] : 'Exercise';
        $totalPoints = $exercise ? intval($exercise['total_points']) : 10; // Use actual total points
        $percentage = round(($score / $totalPoints) * 100);
        $passed = $percentage >= 60;
        
        $notificationTitle = "Exercise Completed: " . $exerciseTitle;
        $notificationMessage = $passed 
            ? "Congratulations! You scored {$score}/{$totalPoints} points ({$percentage}%) and passed the exercise!"
            : "You scored {$score}/{$totalPoints} points ({$percentage}%). Keep practicing to improve!";
            
        // Insert notification
        $notifQuery = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read) 
                       VALUES (:user_id, 'exercise_result', :title, :message, :exercise_id, 0)";
        $notifStmt = $db->prepare($notifQuery);
        $notifStmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $notifStmt->bindParam(':title', $notificationTitle, PDO::PARAM_STR);
        $notifStmt->bindParam(':message', $notificationMessage, PDO::PARAM_STR);
        $notifStmt->bindParam(':exercise_id', $exercise_id, PDO::PARAM_INT);
        $notifStmt->execute();
        
        echo json_encode([
            'success' => true,
            'message' => 'Exercise submitted successfully',
            'score' => $score,
            'notification_created' => true
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to submit exercise'
        ]);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server error: ' . $e->getMessage()
    ]);
}
?>
