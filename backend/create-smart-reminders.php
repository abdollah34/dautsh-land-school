<?php
/**
 * Create Smart Class Reminder Notifications
 * Reminds about TODAY's class if it hasn't happened yet, otherwise tomorrow's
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
    echo "Cleared old notifications\n";
    
    // Get current date/time in GMT+1
    $now = new DateTime('now', new DateTimeZone('Europe/Berlin')); 
    $today = $now->format('Y-m-d');
    $tomorrow = $now->modify('+1 day')->format('Y-m-d');
    $currentTime = $now->format('H:i');
    
    echo "Current time: " . $now->format('Y-m-d H:i') . " (GMT+1)\n";
    
    // First check if there are classes today that haven't happened yet
    $todayQuery = "SELECT id, title, instructor_name, scheduled_date 
                   FROM lessons 
                   WHERE DATE(scheduled_date) = ? 
                   AND TIME(scheduled_date) > ?
                   ORDER BY scheduled_date ASC";
    $todayStmt = $db->prepare($todayQuery);
    $todayStmt->execute([$today, $currentTime]);
    $todayLessons = $todayStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($todayLessons) > 0) {
        // Remind about TODAY's upcoming classes
        $lessonTitles = array_column($todayLessons, 'title');
        $firstLesson = new DateTime($todayLessons[0]['scheduled_date']);
        $timeStr = $firstLesson->format('H:i');
        
        if (count($todayLessons) == 1) {
            $title = "Class Today: " . $lessonTitles[0];
            $message = "Don't forget! Your German class is TODAY at {$timeStr} ({$firstLesson->format('g:i A')}). Topic: " . $lessonTitles[0];
        } else {
            $title = "Classes Today: " . count($todayLessons) . " Sessions";
            $message = "Don't forget! Your German classes are TODAY at {$timeStr} ({$firstLesson->format('g:i A')}). Topics: " . implode(" and ", $lessonTitles);
        }
        
        $query = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at) 
                  VALUES (?, 'class_reminder', ?, ?, ?, 0, NOW())";
        $stmt = $db->prepare($query);
        $stmt->execute([$user_id, $title, $message, $todayLessons[0]['id']]);
        
        echo "Created notification for TODAY's classes:\n";
        echo "Title: $title\n";
        echo "Message: $message\n";
        
    } else {
        // No more classes today, check tomorrow
        $tomorrowQuery = "SELECT id, title, instructor_name, scheduled_date 
                          FROM lessons 
                          WHERE DATE(scheduled_date) = ?
                          ORDER BY scheduled_date ASC";
        $tomorrowStmt = $db->prepare($tomorrowQuery);
        $tomorrowStmt->execute([$tomorrow]);
        $tomorrowLessons = $tomorrowStmt->fetchAll(PDO::FETCH_ASSOC);
        
        if (count($tomorrowLessons) > 0) {
            $lessonTitles = array_column($tomorrowLessons, 'title');
            
            if (count($tomorrowLessons) == 1) {
                $title = "Class Tomorrow: " . $lessonTitles[0];
                $message = "Don't forget your German class tomorrow at 21:00 (9 PM). Topic: " . $lessonTitles[0];
            } else {
                $title = "Classes Tomorrow: " . count($tomorrowLessons) . " Sessions";
                $message = "Don't forget your German classes tomorrow at 21:00 (9 PM). Topics: " . implode(" and ", $lessonTitles);
            }
            
            $query = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at) 
                      VALUES (?, 'class_reminder', ?, ?, ?, 0, NOW())";
            $stmt = $db->prepare($query);
            $stmt->execute([$user_id, $title, $message, $tomorrowLessons[0]['id']]);
            
            echo "No more classes today. Created notification for tomorrow:\n";
            echo "Title: $title\n";
            echo "Message: $message\n";
        } else {
            echo "No classes today or tomorrow\n";
        }
    }
    
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>