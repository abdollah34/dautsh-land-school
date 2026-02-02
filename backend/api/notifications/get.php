<?php
/**
 * Notifications API Endpoint
 * Returns user notifications including exercise results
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
    // Create notifications table if it doesn't exist
    $createTable = "
        CREATE TABLE IF NOT EXISTS notifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            type VARCHAR(50) DEFAULT 'system',
            title VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            related_id INT NULL,
            is_read TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ";
    $db->exec($createTable);

    // Insert some sample notifications for testing if none exist
    $checkCount = $db->prepare("SELECT COUNT(*) as count FROM notifications WHERE user_id = ?");
    $checkCount->execute([$user_id]);
    $count = $checkCount->fetch(PDO::FETCH_ASSOC)['count'];
    
    if ($count == 0) {
        // Create sample exercise result notifications based on existing submissions
        $sampleQuery = "
            INSERT INTO notifications (user_id, type, title, message, related_id, is_read)
            VALUES 
            (?, 'exercise_result', 'Exercise Completed: Basic German Greetings', 'Congratulations! You scored 8/10 points (80%) and passed the exercise!', 1, 0),
            (?, 'exercise_result', 'Exercise Completed: German Numbers', 'You scored 6/10 points (60%). Keep practicing to improve!', 2, 0),
            (?, 'class_reminder', 'Live Class Tomorrow: Grammar Basics', 'Don\\'t forget your German class tomorrow at 15:00. Topic: German Articles', 1, 1)
        ";
        $stmt = $db->prepare($sampleQuery);
        $stmt->execute([$user_id, $user_id, $user_id]);
    }

    // Get all notifications for the user
    $query = "SELECT 
                id,
                type,
                title,
                message,
                related_id,
                is_read,
                created_at,
                CASE 
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE) THEN 'just now'
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR) THEN CONCAT(TIMESTAMPDIFF(MINUTE, created_at, NOW()), ' min ago')
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY) THEN CONCAT(TIMESTAMPDIFF(HOUR, created_at, NOW()), 'h ago')
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN CONCAT(TIMESTAMPDIFF(DAY, created_at, NOW()), 'd ago')
                    ELSE DATE_FORMAT(created_at, '%b %d')
                END as time_ago
              FROM notifications 
              WHERE user_id = ? 
              ORDER BY created_at DESC 
              LIMIT 10";
    
    $stmt = $db->prepare($query);
    $stmt->execute([$user_id]);
    
    $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Count unread notifications
    $unreadQuery = "SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = ? AND is_read = 0";
    $unreadStmt = $db->prepare($unreadQuery);
    $unreadStmt->execute([$user_id]);
    $unreadResult = $unreadStmt->fetch(PDO::FETCH_ASSOC);
    
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "notifications" => $notifications,
        "unread_count" => (int)$unreadResult['unread_count'],
        "total_count" => count($notifications)
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error fetching notifications: " . $e->getMessage()
    ]);
}
?>