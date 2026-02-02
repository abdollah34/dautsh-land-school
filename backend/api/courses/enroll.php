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
    echo json_encode(['success' => false, 'message' => 'User ID and Course ID are required']);
    exit();
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Check if already subscribed
    $query = "SELECT id, subscription_status FROM subscriptions WHERE user_id = :user_id AND course_id = :course_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':course_id', $course_id);
    $stmt->execute();
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($existing) {
        if ($existing['subscription_status'] === 'active') {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'You already have an active subscription to this course']);
            exit();
        } else {
            // Reactivate subscription
            $query = "UPDATE subscriptions 
                      SET subscription_status = 'active', 
                          last_payment_date = CURRENT_TIMESTAMP,
                          next_payment_date = DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 MONTH)
                      WHERE id = :subscription_id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':subscription_id', $existing['id']);
            $stmt->execute();
            
            echo json_encode([
                'success' => true,
                'message' => 'Subscription reactivated! Your first monthly payment is due now.',
                'subscription_id' => $existing['id']
            ]);
            exit();
        }
    }
    
    // Get user's current level
    $query = "SELECT current_level FROM users WHERE id = :user_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'User not found']);
        exit();
    }
    
    // Get course details
    $query = "SELECT level, prerequisite_level, title, monthly_price FROM courses WHERE id = :course_id AND is_active = 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':course_id', $course_id);
    $stmt->execute();
    $course = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$course) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Course not found']);
        exit();
    }
    
    // Verify user can subscribe (check level access)
    $level_order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    $user_level_index = array_search($user['current_level'], $level_order);
    $course_level_index = array_search($course['level'], $level_order);
    
    if ($course_level_index > $user_level_index) {
        http_response_code(403);
        echo json_encode([
            'success' => false, 
            'message' => 'You must complete ' . $course['prerequisite_level'] . ' level first to access this course'
        ]);
        exit();
    }
    
    // Create subscription
    $next_payment = date('Y-m-d H:i:s', strtotime('+1 month'));
    $query = "INSERT INTO subscriptions (user_id, course_id, last_payment_date, next_payment_date, subscription_status, progress) 
              VALUES (:user_id, :course_id, CURRENT_TIMESTAMP, :next_payment, 'active', 0)";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':course_id', $course_id);
    $stmt->bindParam(':next_payment', $next_payment);
    
    if ($stmt->execute()) {
        $subscription_id = $db->lastInsertId();
        
        // Record first payment
        $query = "INSERT INTO payment_history (subscription_id, user_id, course_id, amount, payment_status, payment_method) 
                  VALUES (:subscription_id, :user_id, :course_id, :amount, 'completed', 'card')";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':subscription_id', $subscription_id);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':course_id', $course_id);
        $stmt->bindParam(':amount', $course['monthly_price']);
        $stmt->execute();
        
        echo json_encode([
            'success' => true,
            'message' => 'Successfully subscribed to ' . $course['title'] . '! First payment of $' . $course['monthly_price'] . ' processed.',
            'subscription_id' => $subscription_id,
            'monthly_price' => $course['monthly_price'],
            'next_payment_date' => $next_payment
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to create subscription']);
    }
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
