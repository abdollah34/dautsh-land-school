<?php
/**
 * Create Class Reminder Notifications
 * Creates notifications for upcoming live classes at correct times
 */

require_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    $user_id = 1; // Demo user
    
    // Clear any existing class reminder notifications
    $clearQuery = "DELETE FROM notifications WHERE user_id = ? AND type = 'class_reminder'";
    $clearStmt = $db->prepare($clearQuery);
    $clearStmt->execute([$user_id]);
    
    // Get current date/time in GMT+1 timezone
    $date = new DateTime('now', new DateTimeZone('Europe/Berlin')); // GMT+1
    $today = $date->format('Y-m-d');
    $tomorrow = $date->modify('+1 day')->format('Y-m-d');
    
    // Check what day tomorrow is (your classes are Mon, Tue, Thu, Fri)
    $tomorrowDayOfWeek = $date->format('N'); // 1=Monday, 7=Sunday
    $hasClassTomorrow = in_array($tomorrowDayOfWeek, [1, 2, 4, 5]); // Mon, Tue, Thu, Fri
    
    if ($hasClassTomorrow) {
        // Create reminder for tomorrow's class at 21:00 (9 PM) GMT+1
        $notificationMessage = "Don't forget your German class tomorrow at 21:00 (9 PM). Topic: German Articles and Grammar Basics";
        
        $query = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at) 
                  VALUES (?, 'class_reminder', 'Live Class Tomorrow: Grammar Basics', ?, 1, 0, NOW())";
        $stmt = $db->prepare($query);
        $stmt->execute([$user_id, $notificationMessage]);
        
        echo "Created class reminder notification for tomorrow at 21:00 (9 PM) GMT+1\n";
    } else {
        // Create reminder for next class day
        $nextClassDay = '';
        $daysUntil = 0;
        
        switch ($tomorrowDayOfWeek) {
            case 3: // Wednesday -> Thursday
                $nextClassDay = 'Thursday';
                $daysUntil = 1;
                break;
            case 6: // Saturday -> Monday
                $nextClassDay = 'Monday';
                $daysUntil = 2;
                break;
            case 7: // Sunday -> Monday
                $nextClassDay = 'Monday';
                $daysUntil = 1;
                break;
        }
        
        if ($nextClassDay) {
            $notificationMessage = "Your next German class is on {$nextClassDay} at 21:00 (9 PM). Topic: German Articles and Grammar Basics";
            
            $query = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at) 
                      VALUES (?, 'class_reminder', 'Upcoming Live Class: Grammar Basics', ?, 1, 0, NOW())";
            $stmt = $db->prepare($query);
            $stmt->execute([$user_id, $notificationMessage]);
            
            echo "Created class reminder notification for {$nextClassDay} at 21:00 (9 PM) GMT+1\n";
        }
    }
    
    echo "Class reminder notifications updated with correct time (21:00 GMT+1)\n";
    
} catch (PDOException $e) {
    echo "Error creating class reminders: " . $e->getMessage() . "\n";
}
?>