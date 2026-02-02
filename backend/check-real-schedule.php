<?php
/**
 * Check Real Schedule Data
 * Shows what lessons are actually scheduled
 */

require_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Get current date/time in GMT+1
    $date = new DateTime('now', new DateTimeZone('Europe/Berlin')); 
    $today = $date->format('Y-m-d');
    $tomorrow = $date->modify('+1 day')->format('Y-m-d');
    
    echo "Today is: " . $today . "\n";
    echo "Tomorrow is: " . $tomorrow . "\n\n";
    
    // Get all lessons for next few days
    $query = "SELECT id, title, instructor_name, scheduled_date, duration_minutes 
              FROM lessons 
              WHERE scheduled_date >= CURDATE()
              ORDER BY scheduled_date ASC 
              LIMIT 10";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $lessons = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Upcoming lessons:\n";
    echo "================\n";
    
    foreach ($lessons as $lesson) {
        $lessonDate = new DateTime($lesson['scheduled_date'], new DateTimeZone('Europe/Berlin'));
        $dateStr = $lessonDate->format('Y-m-d H:i');
        $dayName = $lessonDate->format('l'); // Day name
        
        $isToday = $lessonDate->format('Y-m-d') === $today;
        $isTomorrow = $lessonDate->format('Y-m-d') === $tomorrow;
        
        $when = '';
        if ($isToday) $when = ' [TODAY]';
        if ($isTomorrow) $when = ' [TOMORROW]';
        
        echo "ID: {$lesson['id']}\n";
        echo "Title: {$lesson['title']}\n"; 
        echo "Date: {$dateStr} ({$dayName}){$when}\n";
        echo "Duration: {$lesson['duration_minutes']} min\n";
        echo "Instructor: {$lesson['instructor_name']}\n\n";
    }
    
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>