<?php
/**
 * My Courses API Endpoint
 * Returns courses enrolled by the user with real progress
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

// Get user ID from request (in production, get from auth token)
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
    // Get user's current level to show accessible courses
    $query = "SELECT current_level FROM users WHERE id = :user_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "User not found"
        ]);
        exit();
    }
    
    $current_level = $user['current_level'];
    $level_order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    $current_level_index = array_search($current_level, $level_order);
    $accessible_levels = array_slice($level_order, 0, $current_level_index + 1);
    
    // Get all courses user can access (based on their level)
    // Create named placeholders
    $placeholders = [];
    foreach ($accessible_levels as $index => $level) {
        $placeholders[] = ":level_$index";
    }
    $placeholders_str = implode(',', $placeholders);
    
    $query = "SELECT 
                c.id,
                c.title,
                c.description,
                c.level,
                c.duration_hours,
                c.thumbnail,
                COUNT(DISTINCT l.id) as total_lessons,
                COUNT(DISTINCT CASE WHEN up.completed = 1 THEN up.lesson_id END) as completed_lessons,
                COUNT(DISTINCT e.id) as total_exercises,
                COUNT(DISTINCT es.id) as completed_exercises,
                COUNT(DISTINCT rs.id) as total_recorded,
                COALESCE(SUM(CASE WHEN up.completed = 1 THEN l.duration_minutes END), 0) as study_minutes,
                ROUND(
                    CASE 
                        WHEN (COUNT(DISTINCT l.id) + COUNT(DISTINCT e.id)) > 0 
                        THEN ((COUNT(DISTINCT CASE WHEN up.completed = 1 THEN up.lesson_id END) + COUNT(DISTINCT es.id)) * 100.0 / (COUNT(DISTINCT l.id) + COUNT(DISTINCT e.id)))
                        ELSE 0 
                    END
                , 0) as progress
              FROM courses c
              LEFT JOIN lessons l ON c.id = l.course_id
              LEFT JOIN user_progress up ON l.id = up.lesson_id AND up.user_id = :user_id
              LEFT JOIN exercises e ON l.id = e.lesson_id AND e.is_active = 1
              LEFT JOIN exercise_submissions es ON e.id = es.exercise_id AND es.user_id = :user_id
              LEFT JOIN recorded_sessions rs ON l.id = rs.lesson_id AND rs.is_available = 1
              WHERE c.is_active = 1 AND c.level IN ($placeholders_str)
              GROUP BY c.id
              ORDER BY FIELD(c.level, 'A1', 'A2', 'B1', 'B2', 'C1', 'C2')";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    
    // Bind accessible levels with named parameters
    foreach ($accessible_levels as $index => $level) {
        $stmt->bindValue(":level_$index", $level);
    }
    
    $stmt->execute();
    
    $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // For each course, get live classes and exercises
    foreach ($courses as &$course) {
        $course_id = $course['id'];
        
        // Get live classes for this course
        $lessonQuery = "SELECT 
                            l.id,
                            l.title,
                            l.instructor_name,
                            l.scheduled_date as scheduled_time,
                            l.duration_minutes as duration,
                            l.meeting_link,
                            l.status,
                            l.order_number,
                            CASE WHEN up.completed = 1 THEN 1 ELSE 0 END as is_completed,
                            CASE WHEN up.attended_live = 1 THEN 1 ELSE 0 END as attended_live,
                            CASE WHEN rs.id IS NOT NULL THEN 1 ELSE 0 END as has_recording,
                            rs.video_url,
                            rs.duration_minutes as recording_duration
                        FROM lessons l
                        LEFT JOIN user_progress up ON l.id = up.lesson_id AND up.user_id = :user_id
                        LEFT JOIN recorded_sessions rs ON l.id = rs.lesson_id AND rs.is_available = 1
                        WHERE l.course_id = :course_id
                        ORDER BY l.order_number ASC, l.scheduled_date ASC";
        $lessonStmt = $db->prepare($lessonQuery);
        $lessonStmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $lessonStmt->bindParam(':course_id', $course_id, PDO::PARAM_INT);
        $lessonStmt->execute();
        $course['live_classes'] = $lessonStmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Get exercises for this course
        $exerciseQuery = "SELECT 
                            e.id,
                            e.title,
                            e.total_points,
                            e.passing_score,
                            e.time_limit_minutes,
                            l.title as lesson_title,
                            l.id as lesson_id,
                            CASE WHEN es.id IS NOT NULL THEN 1 ELSE 0 END as is_submitted,
                            es.score,
                            es.submitted_at
                        FROM exercises e
                        JOIN lessons l ON e.lesson_id = l.id
                        LEFT JOIN exercise_submissions es ON e.id = es.exercise_id AND es.user_id = :user_id
                        WHERE l.course_id = :course_id
                        AND e.is_active = 1
                        ORDER BY l.order_number ASC";
        $exerciseStmt = $db->prepare($exerciseQuery);
        $exerciseStmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $exerciseStmt->bindParam(':course_id', $course_id, PDO::PARAM_INT);
        $exerciseStmt->execute();
        $course['exercises'] = $exerciseStmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Calculate study hours from minutes
        $course['study_hours'] = round($course['study_minutes'] / 60, 1);
        unset($course['study_minutes']);
        
        // Convert boolean values
        foreach ($course['live_classes'] as &$lesson) {
            $lesson['is_completed'] = (bool)$lesson['is_completed'];
            $lesson['attended_live'] = (bool)$lesson['attended_live'];
            $lesson['has_recording'] = (bool)$lesson['has_recording'];
        }
        
        foreach ($course['exercises'] as &$exercise) {
            $exercise['is_submitted'] = (bool)$exercise['is_submitted'];
        }
    }
    
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "courses" => $courses,
        "count" => count($courses)
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error fetching courses: " . $e->getMessage()
    ]);
}
?>
