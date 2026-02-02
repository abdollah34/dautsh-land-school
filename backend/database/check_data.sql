-- Check if courses exist in database
SELECT * FROM courses;

-- Check if lessons exist
SELECT * FROM lessons;

-- Check user details
SELECT id, full_name, email, current_level, subscription_status 
FROM users 
WHERE email = 'abdollahbagueri02@gmail.com';
