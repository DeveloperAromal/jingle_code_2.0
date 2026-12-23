-- Run this once on a database that was created before the admin role was removed.
BEGIN;

DROP TRIGGER IF EXISTS quizzes_admin_only ON quizzes;
DROP TRIGGER IF EXISTS games_admin_only ON games;
DROP FUNCTION IF EXISTS require_admin();

ALTER TABLE users DROP COLUMN IF EXISTS role;
DROP TYPE IF EXISTS user_role;

COMMIT;
