-- Complete German Level 1 (A1) Course Structure
-- 4 lessons per week, 2 months = 32 lessons total
-- Current: lessons 1-13 exist, adding 14-32

USE dautsh_land_school;

-- Add remaining Level 1 lessons (14-32)
INSERT INTO lessons (id, course_id, title, description, instructor_name, scheduled_date, duration_minutes, meeting_link, status, order_number) VALUES

-- Week 4: Present Tense & Daily Life
(14, 1, 'Present Tense Mastery', 'Master German present tense verbs and sentence structure', 'Prof. Müller', '2026-03-02 21:00:00', 75, 'https://meet.example.com/present', 'scheduled', 14),
(15, 1, 'Daily Routines in German', 'Describe your daily activities in German', 'Prof. Schmidt', '2026-03-03 21:00:00', 60, 'https://meet.example.com/daily', 'scheduled', 15),
(16, 1, 'Asking Questions', 'W-questions: wer, was, wo, wann, wie, warum', 'Prof. Wagner', '2026-03-05 21:00:00', 75, 'https://meet.example.com/questions', 'scheduled', 16),

-- Week 5: Colors, Clothing & Weather
(17, 1, 'Colors and Descriptions', 'Learn German colors and basic adjectives', 'Prof. Fischer', '2026-03-07 21:00:00', 60, 'https://meet.example.com/colors', 'scheduled', 17),
(18, 1, 'Clothing and Style', 'German clothing vocabulary and shopping phrases', 'Prof. Weber', '2026-03-09 21:00:00', 75, 'https://meet.example.com/clothing', 'scheduled', 18),
(19, 1, 'Weather and Seasons', 'Talk about weather and seasons in German', 'Prof. Richter', '2026-03-10 21:00:00', 60, 'https://meet.example.com/weather', 'scheduled', 19),
(20, 1, 'Review Session 1', 'Review weeks 1-5: greetings to weather', 'Prof. Schmidt', '2026-03-12 21:00:00', 90, 'https://meet.example.com/review1', 'scheduled', 20),

-- Week 6: Hobbies and Free Time
(21, 1, 'Hobbies and Interests', 'Express your hobbies and interests in German', 'Prof. Müller', '2026-03-14 21:00:00', 75, 'https://meet.example.com/hobbies', 'scheduled', 21),
(22, 1, 'Sports and Activities', 'German sports vocabulary and playing sports', 'Prof. Wagner', '2026-03-16 21:00:00', 60, 'https://meet.example.com/sports', 'scheduled', 22),
(23, 1, 'Making Plans', 'Invite friends and make plans in German', 'Prof. Fischer', '2026-03-17 21:00:00', 75, 'https://meet.example.com/plans', 'scheduled', 23),
(24, 1, 'Weekend Activities', 'Talk about weekend plans and activities', 'Prof. Weber', '2026-03-19 21:00:00', 60, 'https://meet.example.com/weekend', 'scheduled', 24),

-- Week 7: Transportation and Directions
(25, 1, 'Transportation Basics', 'Public transport and travel vocabulary', 'Prof. Richter', '2026-03-21 21:00:00', 75, 'https://meet.example.com/transport', 'scheduled', 25),
(26, 1, 'Giving Directions', 'Ask for and give directions in German', 'Prof. Schmidt', '2026-03-23 21:00:00', 60, 'https://meet.example.com/directions', 'scheduled', 26),
(27, 1, 'At the Train Station', 'Buy tickets and navigate German train stations', 'Prof. Müller', '2026-03-24 21:00:00', 75, 'https://meet.example.com/train', 'scheduled', 27),
(28, 1, 'City Vocabulary', 'Important places in the city', 'Prof. Wagner', '2026-03-26 21:00:00', 60, 'https://meet.example.com/city', 'scheduled', 28),

-- Week 8: Past Tense Introduction & Review
(29, 1, 'Past Tense Basics', 'Introduction to German past tense (Perfekt)', 'Prof. Fischer', '2026-03-28 21:00:00', 90, 'https://meet.example.com/past', 'scheduled', 29),
(30, 1, 'Talking About Yesterday', 'Describe past activities using past tense', 'Prof. Weber', '2026-03-30 21:00:00', 75, 'https://meet.example.com/yesterday', 'scheduled', 30),
(31, 1, 'Story Telling', 'Tell simple stories about past events', 'Prof. Richter', '2026-03-31 21:00:00', 75, 'https://meet.example.com/stories', 'scheduled', 31),
(32, 1, 'Level 1 Final Review', 'Complete A1 level review and assessment prep', 'Prof. Schmidt', '2026-04-02 21:00:00', 120, 'https://meet.example.com/final', 'scheduled', 32);

-- Verify the update
SELECT COUNT(*) as total_lessons, 
       MIN(scheduled_date) as first_lesson,
       MAX(scheduled_date) as last_lesson
FROM lessons 
WHERE course_id = 1;

-- Show the complete course structure
SELECT id, title, DATE(scheduled_date) as date, duration_minutes
FROM lessons 
WHERE course_id = 1
ORDER BY order_number;