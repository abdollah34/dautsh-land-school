<?php
/**
 * Registration API Endpoint
 * Handles new user registration
 */

// Handle CORS - MUST be first thing in the file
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
require_once '../../models/User.php';

// Get database connection
$database = new Database();
$db = $database->getConnection();

// Instantiate user object
$user = new User($db);

// Get posted data
$data = json_decode(file_get_contents("php://input"));

// Validate input
if (empty($data->full_name) || empty($data->email) || empty($data->password)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Full name, email and password are required."
    ]);
    exit();
}

// Validate email format
if (!filter_var($data->email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid email format."
    ]);
    exit();
}

// Validate password strength
if (strlen($data->password) < 8) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Password must be at least 8 characters long."
    ]);
    exit();
}

// Set user properties
$user->full_name = htmlspecialchars(strip_tags($data->full_name));
$user->email = htmlspecialchars(strip_tags($data->email));
$user->password = password_hash($data->password, PASSWORD_BCRYPT);

// Check if email already exists
$user_check = new User($db);
$user_check->email = $user->email;

if ($user_check->emailExists()) {
    http_response_code(409);
    echo json_encode([
        "success" => false,
        "message" => "Email already registered. Please login or use a different email."
    ]);
    exit();
}

// Create user
if ($user->create()) {
    // Generate token
    $token = bin2hex(random_bytes(32));
    
    // Prepare response
    $response = [
        "success" => true,
        "message" => "Registration successful",
        "token" => $token,
        "user" => [
            "id" => $user->id,
            "full_name" => $user->full_name,
            "email" => $user->email,
            "created_at" => date('Y-m-d H:i:s')
        ]
    ];
    
    http_response_code(201);
    echo json_encode($response);
} else {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Registration failed. Please try again."
    ]);
}
?>
