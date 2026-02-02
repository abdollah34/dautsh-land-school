-- Sample Data for Development/Testing
-- Run this AFTER schema.sql to populate the database with test data
USE dautsh_land_school;

-- Insert sample courses
INSERT INTO courses (title, description, level, duration_hours, price, is_active) VALUES
('German for Beginners', 'Start your German learning journey with basic vocabulary and grammar. Live online classes with expert instructors.', 'A1', 40, 99.99, 1),
('Elementary German', 'Build on your foundation with more complex sentences and vocabulary', 'A2', 50, 129.99, 1),
('Intermediate German', 'Develop fluency in everyday conversations and understand native speakers', 'B1', 60, 149.99, 1),
('Upper Intermediate German', 'Master complex grammar and expand your vocabulary for professional use', 'B2', 70, 169.99, 1),
('Advanced German', 'Achieve near-native fluency with advanced topics and literature', 'C1', 80, 199.99, 1),
('Proficiency German', 'Master German at the highest level for academic and professional excellence', 'C2', 90, 229.99, 1);

-- Insert live classes for Course 1 (German for Beginners)
INSERT INTO lessons (course_id, title, description, instructor_name, scheduled_date, duration_minutes, meeting_link, status, order_number) VALUES
(1, 'Introduction to German Language', 'Welcome to German! Learn the basics and meet your classmates', 'Prof. Schmidt', '2026-02-03 18:00:00', 60, 'https://meet.example.com/intro-german', 'completed', 1),
(1, 'German Alphabet and Sounds', 'Master the German alphabet and proper pronunciation', 'Prof. Schmidt', '2026-02-05 18:00:00', 60, 'https://meet.example.com/german-alphabet', 'completed', 2),
(1, 'Basic Greetings and Introductions', 'Learn how to greet people and introduce yourself', 'Prof. Schmidt', '2026-02-08 18:00:00', 60, 'https://meet.example.com/greetings', 'completed', 3),
(1, 'Numbers and Counting', 'Count in German from 1 to 100', 'Prof. Müller', '2026-02-10 18:00:00', 60, 'https://meet.example.com/numbers', 'scheduled', 4),
(1, 'Days, Dates, and Time', 'Learn days of the week, months, and telling time', 'Prof. Müller', '2026-02-12 18:00:00', 60, 'https://meet.example.com/time', 'scheduled', 5),
(1, 'Family and Relationships', 'Talk about your family in German', 'Prof. Schmidt', '2026-02-15 18:00:00', 60, 'https://meet.example.com/family', 'scheduled', 6),
(1, 'Food and Dining', 'Order food and drinks in German restaurants', 'Prof. Wagner', '2026-02-17 18:00:00', 60, 'https://meet.example.com/food', 'scheduled', 7),
(1, 'Shopping and Prices', 'Shop in German stores and markets', 'Prof. Wagner', '2026-02-19 18:00:00', 60, 'https://meet.example.com/shopping', 'scheduled', 8);

-- Insert live classes for Course 2 (Elementary German)
INSERT INTO lessons (course_id, title, description, instructor_name, scheduled_date, duration_minutes, meeting_link, status, order_number) VALUES
(2, 'Present Tense Verbs', 'Master present tense conjugation', 'Prof. Becker', '2026-02-04 19:00:00', 75, 'https://meet.example.com/present-tense', 'completed', 1),
(2, 'Past Tense Introduction', 'Learn how to talk about the past', 'Prof. Becker', '2026-02-07 19:00:00', 75, 'https://meet.example.com/past-tense', 'scheduled', 2),
(2, 'German Cases Explained', 'Understand the four German cases', 'Prof. Hoffmann', '2026-02-11 19:00:00', 90, 'https://meet.example.com/cases', 'scheduled', 3);

-- Insert recorded sessions for completed classes
INSERT INTO recorded_sessions (lesson_id, title, video_url, duration_minutes, recorded_date, is_available) VALUES
(1, 'Introduction to German Language - Recording', 'https://storage.example.com/recordings/intro-german.mp4', 58, '2026-02-03 19:05:00', 1),
(2, 'German Alphabet and Sounds - Recording', 'https://storage.example.com/recordings/alphabet.mp4', 62, '2026-02-05 19:08:00', 1),
(3, 'Basic Greetings and Introductions - Recording', 'https://storage.example.com/recordings/greetings.mp4', 59, '2026-02-08 19:03:00', 1),
(11, 'Present Tense Verbs - Recording', 'https://storage.example.com/recordings/present-tense.mp4', 73, '2026-02-04 20:18:00', 1);

-- Insert exercises for completed classes
INSERT INTO exercises (lesson_id, title, description, total_points, passing_score, time_limit_minutes, is_active) VALUES
(1, 'Introduction Quiz', 'Test your knowledge from the first class', 100, 70, 30, 1),
(2, 'Alphabet Practice', 'Practice German pronunciation and alphabet', 100, 70, 45, 1),
(3, 'Greetings Exercise', 'Practice introducing yourself in German', 100, 70, 30, 1),
(11, 'Present Tense Conjugation Test', 'Practice conjugating German verbs', 100, 70, 60, 1);

-- NOTE: To test the system, you need to enroll a user in courses
-- After registering, find your user_id in the users table, then run:
-- 
-- INSERT INTO enrollments (user_id, course_id, progress, status) VALUES
-- (YOUR_USER_ID, 1, 35, 'in_progress'),
-- (YOUR_USER_ID, 2, 15, 'in_progress');
--
-- To mark attendance and progress:
-- 
-- INSERT INTO lesson_attendance (user_id, lesson_id, joined_at, left_at, attendance_duration_minutes, status) VALUES
-- (YOUR_USER_ID, 1, '2026-02-03 18:00:00', '2026-02-03 19:00:00', 60, 'present'),
-- (YOUR_USER_ID, 2, '2026-02-05 18:00:00', '2026-02-05 19:00:00', 60, 'present');
--
-- INSERT INTO user_progress (user_id, lesson_id, attended_live, watched_recording, completed, completed_at) VALUES
-- (YOUR_USER_ID, 1, 1, 1, 1, NOW()),
-- (YOUR_USER_ID, 2, 1, 0, 1, NOW());
