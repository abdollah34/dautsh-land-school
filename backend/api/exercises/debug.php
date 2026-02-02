<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Handle CORS
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
    header('Access-Control-Allow-Credentials: true');
}

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD']))
        header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']))
        header("Access-Control-Allow-Headers: {$_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']}");
    exit(0);
}

header("Content-Type: application/json; charset=UTF-8");

echo json_encode([
    'debug' => 'Step 1: Headers sent',
    'get_params' => $_GET,
    'server_method' => $_SERVER['REQUEST_METHOD']
]);

try {
    require_once '../../config/database.php';
    echo json_encode(['debug' => 'Step 2: Database file loaded']);
} catch (Exception $e) {
    echo json_encode(['error' => 'Database load failed: ' . $e->getMessage()]);
    exit;
}

try {
    $database = new Database();
    $db = $database->getConnection();
    echo json_encode(['debug' => 'Step 3: Database connected']);
} catch (Exception $e) {
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

$exercise_id = isset($_GET['id']) ? intval($_GET['id']) : 0;

try {
    $query = "SELECT * FROM exercises WHERE id = :id LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':id', $exercise_id, PDO::PARAM_INT);
    $stmt->execute();
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'debug' => 'Step 4: Query executed',
        'exercise_id' => $exercise_id,
        'found' => $result ? 'yes' : 'no',
        'data' => $result
    ]);
} catch (Exception $e) {
    echo json_encode(['error' => 'Query failed: ' . $e->getMessage()]);
}
?>
