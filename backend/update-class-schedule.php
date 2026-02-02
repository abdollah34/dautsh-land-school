<?php
/**
 * Update Live Class Schedule Times
 * Changes all class times to 21:00-23:00 (9 PM - 11 PM) GMT+1
 */

require_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Get all lessons/live classes
    $query = "SELECT id, title, scheduled_date FROM lessons ORDER BY scheduled_date";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $lessons = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Found " . count($lessons) . " lessons to update\n\n";
    
    foreach ($lessons as $lesson) {
        $currentDate = new DateTime($lesson['scheduled_date']);
        $currentDateStr = $currentDate->format('Y-m-d');
        
        // Set time to 21:00 (9 PM) GMT+1
        $newDateTime = new DateTime($currentDateStr . ' 21:00:00', new DateTimeZone('Europe/Berlin')); // GMT+1
        $newDateTimeStr = $newDateTime->format('Y-m-d H:i:s');
        
        // Update the lesson
        $updateQuery = "UPDATE lessons SET scheduled_date = ? WHERE id = ?";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->execute([$newDateTimeStr, $lesson['id']]);
        
        echo "Updated: {$lesson['title']}\n";
        echo "  From: {$lesson['scheduled_date']}\n";
        echo "  To:   {$newDateTimeStr} (21:00 GMT+1)\n\n";
    }
    
    // Also update duration to 120 minutes (2 hours: 21:00 - 23:00)
    $durationQuery = "UPDATE lessons SET duration_minutes = 120";
    $durationStmt = $db->prepare($durationQuery);
    $durationStmt->execute();
    
    echo "Updated all class durations to 120 minutes (2 hours: 21:00 - 23:00)\n";
    echo "\nAll live classes now scheduled for 21:00 - 23:00 (9 PM - 11 PM) GMT+1\n";
    
} catch (PDOException $e) {
    echo "Error updating schedule: " . $e->getMessage() . "\n";
}
?>