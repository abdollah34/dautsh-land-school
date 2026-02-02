-- Update existing user account to activate subscription
-- Run this in phpMyAdmin after importing setup_complete.sql

UPDATE users 
SET 
    subscription_status = 'active',
    subscription_start_date = CURRENT_TIMESTAMP,
    last_payment_date = CURRENT_TIMESTAMP,
    next_payment_date = DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 MONTH),
    monthly_fee = 49.99
WHERE email = 'abdollahbagueri02@gmail.com';

-- Verify the update
SELECT id, full_name, email, current_level, subscription_status, next_payment_date, monthly_fee 
FROM users 
WHERE email = 'abdollahbagueri02@gmail.com';
