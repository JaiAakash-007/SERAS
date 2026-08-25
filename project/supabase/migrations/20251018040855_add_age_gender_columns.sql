/*
  # Add Age and Gender Columns to Emergencies Table

  ## Changes
  - Adds `age` column to store patient age (integer, default 0)
  - Adds `gender` column to store patient gender (text, default 'Not Specified')
  - Uses IF NOT EXISTS pattern to prevent errors if columns already exist
  
  ## New Columns
  - `age` (integer) - Patient age, default 0
  - `gender` (text) - Patient gender (Male, Female, Other), default 'Not Specified'
*/

-- Add age column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'emergencies' AND column_name = 'age'
  ) THEN
    ALTER TABLE emergencies ADD COLUMN age integer DEFAULT 0 NOT NULL;
  END IF;
END $$;

-- Add gender column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'emergencies' AND column_name = 'gender'
  ) THEN
    ALTER TABLE emergencies ADD COLUMN gender text DEFAULT 'Not Specified' NOT NULL;
  END IF;
END $$;