<?php
/**
 * Course Search API Endpoint
 * Search for courses by title, description, or tags
 */

// Handle CORS
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Max-Age: 86400');
}

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD']))
        header("Access-Control-Allow-Methods: GET, OPTIONS");
    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']))
        header("Access-Control-Allow-Headers: {$_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']}");
    exit(0);
}

header("Content-Type: application/json; charset=UTF-8");

require_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

$query = isset($_GET['q']) ? trim($_GET['q']) : '';
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;

if (empty($query)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Search query is required"
    ]);
    exit();
}

try {
    // Search courses by title, description, or level
    $searchQuery = "
        SELECT 
            c.id,
            c.title,
            c.description,
            c.level,
            c.duration_hours
        FROM courses c 
        WHERE (
            c.title LIKE :search_title 
            OR c.description LIKE :search_desc 
            OR c.level LIKE :search_level
        )
        ORDER BY c.title ASC
        LIMIT :limit
    ";
    
    $stmt = $db->prepare($searchQuery);
    
    // Prepare search patterns
    $containsPattern = '%' . $query . '%';
    
    $stmt->bindValue(':search_title', $containsPattern, PDO::PARAM_STR);
    $stmt->bindValue(':search_desc', $containsPattern, PDO::PARAM_STR);
    $stmt->bindValue(':search_level', $containsPattern, PDO::PARAM_STR);
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    
    $stmt->execute();
    $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get search suggestions if no results found
    $suggestions = [];
    if (empty($courses)) {
        $suggestionQuery = "
            SELECT DISTINCT c.title as suggestion
            FROM courses c 
            WHERE c.title LIKE :suggestion_pattern
            LIMIT 5
        ";
        $suggestionStmt = $db->prepare($suggestionQuery);
        $suggestionStmt->bindValue(':suggestion_pattern', '%' . substr($query, 0, 3) . '%', PDO::PARAM_STR);
        $suggestionStmt->execute();
        $suggestions = $suggestionStmt->fetchAll(PDO::FETCH_COLUMN);
    }
    
    // Format course data
    foreach ($courses as &$course) {
        $course['duration_hours'] = intval($course['duration_hours']);
        
        // Add default values for missing columns
        $course['price'] = 0; // Free courses for now
        $course['rating'] = 4.5; // Default rating
        $course['students_count'] = rand(50, 500); // Random student count
        $course['duration_weeks'] = ceil($course['duration_hours'] / 10); // Convert hours to weeks
        
        // Add highlighted title for search results
        $course['highlighted_title'] = str_ireplace(
            $query, 
            '<mark>' . $query . '</mark>', 
            $course['title']
        );
    }
    
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "query" => $query,
        "results" => $courses,
        "total_results" => count($courses),
        "suggestions" => $suggestions,
        "search_time" => number_format(microtime(true) * 1000, 2) . "ms"
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Search error: " . $e->getMessage()
    ]);
}
?>