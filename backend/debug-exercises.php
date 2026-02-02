<?php
/**
 * Debug Exercises - Check why exercises 40-43 aren't showing
 */

require_once './config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    echo "<h2>🔍 Debugging Your Missing Exercises</h2>";
    
    // Check exercises 40-43
    echo "<h3>1. Your Exercises (40-43):</h3>";
    $exerciseQuery = "SELECT id, lesson_id, title, is_active FROM exercises WHERE id IN (40, 41, 42, 43)";
    $exerciseStmt = $db->prepare($exerciseQuery);
    $exerciseStmt->execute();
    $exercises = $exerciseStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($exercises)) {
        echo "❌ Exercises 40-43 don't exist in database<br>";
    } else {
        foreach ($exercises as $exercise) {
            echo "✅ Exercise {$exercise['id']}: {$exercise['title']} (lesson_id: {$exercise['lesson_id']}, active: {$exercise['is_active']})<br>";
        }
    }
    
    // Check lessons 10-13
    echo "<h3>2. Related Lessons (10-13):</h3>";
    $lessonQuery = "SELECT id, course_id, title, status FROM lessons WHERE id IN (10, 11, 12, 13)";
    $lessonStmt = $db->prepare($lessonQuery);
    $lessonStmt->execute();
    $lessons = $lessonStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($lessons)) {
        echo "❌ Lessons 10-13 don't exist<br>";
    } else {
        foreach ($lessons as $lesson) {
            echo "📚 Lesson {$lesson['id']}: {$lesson['title']} (course_id: {$lesson['course_id']}, status: {$lesson['status']})<br>";
        }
    }
    
    // Test the actual query that loads exercises
    echo "<h3>3. Testing Frontend Query (Course 1):</h3>";
    $frontendQuery = "SELECT 
                        e.id,
                        e.title,
                        e.total_points,
                        e.time_limit_minutes,
                        l.title as lesson_title,
                        l.id as lesson_id
                    FROM exercises e
                    JOIN lessons l ON e.lesson_id = l.id
                    WHERE l.course_id = 1
                    AND e.is_active = 1
                    ORDER BY e.id";
    $frontendStmt = $db->prepare($frontendQuery);
    $frontendStmt->execute();
    $frontendResults = $frontendStmt->fetchAll(PDO::FETCH_ASSOC);
    
    $count = 0;
    foreach ($frontendResults as $result) {
        $count++;
        if ($result['id'] >= 40) {
            echo "🎯 <strong>Exercise {$result['id']}: {$result['title']} ({$result['total_points']} pts, {$result['time_limit_minutes']} min)</strong><br>";
        } else {
            echo "Exercise {$result['id']}: {$result['title']}<br>";
        }
    }
    
    echo "<br><strong>Total exercises found: $count</strong><br>";
    
    if ($count >= 13) {
        echo "<br>🎉 <strong>All exercises should be visible! Check your browser:</strong><br>";
        echo "<a href='http://localhost:8000'>localhost:8000</a> → My Courses → Exercises tab<br>";
    } else {
        echo "<br>❌ Something is wrong. Let me fix it...<br>";
        
        // Fix lesson course_id if needed
        $fixQuery = "UPDATE lessons SET course_id = 1 WHERE id IN (10, 11, 12, 13) AND course_id != 1";
        $fixStmt = $db->prepare($fixQuery);
        $fixStmt->execute();
        $fixed = $fixStmt->rowCount();
        
        if ($fixed > 0) {
            echo "✅ Fixed $fixed lessons - set course_id to 1<br>";
            echo "Now check: <a href='http://localhost:8000'>localhost:8000</a><br>";
        }
    }
    
} catch(Exception $e) {
    echo "❌ Error: " . $e->getMessage();
}
?>