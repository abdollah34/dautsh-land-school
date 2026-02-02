<?php
/**
 * Create Accurate Class Reminder Notifications
 * Uses actual scheduled lessons from database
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
    $date = new DateTime('now', new DateTimeZone('Europe/Berlin')); 
    $today = $date->format('Y-m-d');
    $tomorrow = $date->modify('+1 day')->format('Y-m-d');
    
    // Get lessons for tomorrow
    $lessonQuery = "SELECT id, title, instructor_name, scheduled_date 
                    FROM lessons 
                    WHERE DATE(scheduled_date) = ?
                    ORDER BY scheduled_date ASC";
    $lessonStmt = $db->prepare($lessonQuery);
    $lessonStmt->execute([$tomorrow]);
    $tomorrowLessons = $lessonStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($tomorrowLessons) > 0) {
        // Create notification for tomorrow's classes
        $lessonTitles = array_column($tomorrowLessons, 'title');
        
        if (count($tomorrowLessons) == 1) {
            $title = "Live Class Tomorrow: " . $lessonTitles[0];
            $message = "Don't forget your German class tomorrow at 21:00 (9 PM). Topic: " . $lessonTitles[0];
        } else {
            $title = "Live Classes Tomorrow: " . count($tomorrowLessons) . " Sessions";
            $message = "Don't forget your German classes tomorrow at 21:00 (9 PM). Topics: " . implode(" and ", $lessonTitles);
        }
        
        $query = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at) 
                  VALUES (?, 'class_reminder', ?, ?, ?, 0, NOW())";
        $stmt = $db->prepare($query);
        $stmt->execute([$user_id, $title, $message, $tomorrowLessons[0]['id']]);
        
        echo "Created notification for tomorrow's classes:\n";
        echo "Title: $title\n";
        echo "Message: $message\n";
        
    } else {
        echo "No classes scheduled for tomorrow\n";
    }
    
    // Show what we have for the next few days
    echo "\nUpcoming schedule:\n";
    $upcomingQuery = "SELECT title, scheduled_date 
                      FROM lessons 
                      WHERE scheduled_date >= NOW()
                      ORDER BY scheduled_date ASC 
                      LIMIT 5";
    $upcomingStmt = $db->prepare($upcomingQuery);
    $upcomingStmt->execute();
    $upcoming = $upcomingStmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($upcoming as $lesson) {
        $lessonDate = new DateTime($lesson['scheduled_date'], new DateTimeZone('Europe/Berlin'));
        echo "- " . $lesson['title'] . " on " . $lessonDate->format('M j, Y \a\t H:i') . "\n";
    }
    
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>