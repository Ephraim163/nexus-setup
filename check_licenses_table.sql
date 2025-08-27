-- Check Licenses Table Structure
-- Run this to see the actual columns in the licenses table

SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'licenses'
ORDER BY ordinal_position;

-- Also check calibrations table structure
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'calibrations'
ORDER BY ordinal_position;
