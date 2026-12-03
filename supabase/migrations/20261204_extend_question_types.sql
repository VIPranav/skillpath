-- Extend the question type enum with the interactive formats used by the
-- assessment engine and the seeded question bank.
-- Safe to run more than once: ADD VALUE IF NOT EXISTS is a no-op when present.

ALTER TYPE question_type ADD VALUE IF NOT EXISTS 'match_pairs';
ALTER TYPE question_type ADD VALUE IF NOT EXISTS 'order_steps';
