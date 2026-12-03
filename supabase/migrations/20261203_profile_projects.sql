-- Store learner portfolio projects on the profile without requiring a new table.
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS projects JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE profiles
SET projects = '[]'::jsonb
WHERE projects IS NULL;
