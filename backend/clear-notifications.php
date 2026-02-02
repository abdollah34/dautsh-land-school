<?php
/**
 * Clear old notifications for testing
 * This will remove old sample notifications and start fresh
 */

require_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Clear all old notifications for user 1 (demo user)
    $query = "DELETE FROM notifications WHERE user_id = 1";
    $stmt = $db->prepare($query);
    $stmt->execute();
    
    echo "Cleared " . $stmt->rowCount() . " old notifications for demo user.\n";
    echo "Notifications will now show real-time exercise completions.\n";
    
} catch (PDOException $e) {
    echo "Error clearing notifications: " . $e->getMessage() . "\n";
}
?>