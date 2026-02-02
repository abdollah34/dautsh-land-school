<?php
/**
 * Login API Endpoint
 * Handles user authentication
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
if (empty($data->email) || empty($data->password)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required."
    ]);
    exit();
}

// Set user properties
$user->email = $data->email;
$password = $data->password;

// Check if user exists
if ($user->emailExists()) {
    // Verify password
    if (password_verify($password, $user->password)) {
        // Generate token (simple version - use JWT in production)
        $token = bin2hex(random_bytes(32));
        
        // Update last login
        $user->updateLastLogin();
        
        // Prepare response
        $response = [
            "success" => true,
            "message" => "Login successful",
            "token" => $token,
            "user" => [
                "id" => $user->id,
                "full_name" => $user->full_name,
                "email" => $user->email,
                "created_at" => $user->created_at
            ]
        ];
        
        http_response_code(200);
        echo json_encode($response);
    } else {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password."
        ]);
    }
} else {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password."
    ]);
}
?>
