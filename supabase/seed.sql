-- Seed data for PathUp badges
-- Run after schema.sql

INSERT INTO badges (name, description, icon, category, condition_type, condition_value) VALUES
-- Streak Badges
('First Steps', 'Log in for the first time', '👣', 'streak', 'streak_days', '{"days": 1}'),
('Week Warrior', 'Maintain a 7-day streak', '🔥', 'streak', 'streak_days', '{"days": 7}'),
('Monthly Master', 'Maintain a 30-day streak', '⭐', 'streak', 'streak_days', '{"days": 30}'),
('Unstoppable', 'Maintain a 90-day streak', '💪', 'streak', 'streak_days', '{"days": 90}'),
('Legend', 'Maintain a 365-day streak', '👑', 'streak', 'streak_days', '{"days": 365}'),

-- XP Badges
('Getting Started', 'Earn your first 100 XP', '🌱', 'xp', 'xp_threshold', '{"threshold": 100}'),
('Rising Star', 'Reach 500 XP', '⭐', 'xp', 'xp_threshold', '{"threshold": 500}'),
('High Achiever', 'Reach 2000 XP', '🏆', 'xp', 'xp_threshold', '{"threshold": 2000}'),
('Expert Level', 'Reach 5000 XP', '💎', 'xp', 'xp_threshold', '{"threshold": 5000}'),
('PathUp Master', 'Reach 10000 XP', '🌟', 'xp', 'xp_threshold', '{"threshold": 10000}'),

-- Assessment Badges
('Quiz Novice', 'Complete your first assessment', '📝', 'assessment', 'assessments_completed', '{"count": 1}'),
('Quiz Regular', 'Complete 5 assessments', '📊', 'assessment', 'assessments_completed', '{"count": 5}'),
('Quiz Champion', 'Complete 25 assessments', '🏅', 'assessment', 'assessments_completed', '{"count": 25}'),
('Knowledge Seeker', 'Complete 100 assessments', '🎓', 'assessment', 'assessments_completed', '{"count": 100}'),

-- Learning Badges
('Skill Starter', 'Master your first skill (level 80+)', '🎯', 'learning', 'skills_mastered', '{"count": 1}'),
('Multi-Skilled', 'Master 5 skills', '🔧', 'learning', 'skills_mastered', '{"count": 5}'),
('Polyglot', 'Master 15 skills', '🌐', 'learning', 'skills_mastered', '{"count": 15}'),
('Renaissance Person', 'Master 30 skills', '🎨', 'learning', 'skills_mastered', '{"count": 30}'),

-- Special Badges
('Perfectionist', 'Get a perfect score on an assessment', '💯', 'special', 'custom', '{"event": "perfect_score"}'),
('Speed Learner', 'Complete a lesson in under 5 minutes', '⚡', 'special', 'custom', '{"event": "fast_lesson"}'),
('Social Butterfly', 'Make your profile public', '🦋', 'social', 'custom', '{"event": "public_profile"}'),
('Goal Setter', 'Set your career goal', '🎯', 'special', 'custom', '{"event": "goal_set"}'),
('Resume Ready', 'Upload your first resume', '📄', 'special', 'custom', '{"event": "resume_uploaded"}');

-- Sample quiz questions for testing
INSERT INTO quiz_questions (topic, difficulty, question_type, question_text, options, correct_answer, explanation, skill_tag) VALUES
('Python Basics', 1, 'multiple_choice', 'What is the output of print(type(1))?', 
 '["<class ''int''>", "<class ''float''>", "<class ''str''>", "<class ''number''>"]',
 '<class ''int''>', 
 'The type() function returns the type of an object. Integers are of type int.',
 'Python'),

('Python Basics', 2, 'multiple_choice', 'Which keyword is used to define a function in Python?',
 '["function", "def", "func", "define"]',
 'def',
 'The def keyword is used to define functions in Python.',
 'Python'),

('JavaScript Basics', 1, 'true_false', 'JavaScript is a statically typed language.', 
 NULL,
 'false',
 'JavaScript is dynamically typed, meaning variable types are determined at runtime.',
 'JavaScript'),

('SQL Basics', 2, 'multiple_choice', 'Which SQL clause is used to filter results?',
 '["ORDER BY", "WHERE", "GROUP BY", "HAVING"]',
 'WHERE',
 'The WHERE clause filters records based on specified conditions.',
 'SQL'),

('Data Structures', 3, 'multiple_choice', 'What is the time complexity of accessing an element by index in an array?',
 '["O(1)", "O(n)", "O(log n)", "O(n^2)"]',
 'O(1)',
 'Array elements can be accessed directly by index in constant time.',
 'Computer Science');

-- Sample lessons
INSERT INTO lessons (skill_name, title, content, practice_items, difficulty, estimated_minutes) VALUES
('Python', 'Python Variables and Data Types',
'# Python Variables and Data Types\n\n## Overview\nPython supports several built-in data types including:\n\n### Primitive Types\n- **int**: Integers (e.g., 42, -7)\n- **float**: Floating point numbers (e.g., 3.14, -0.5)\n- **str**: Strings (e.g., "Hello", ''World'')\n- **bool**: Boolean values (True, False)\n\n### Collections\n- **list**: Ordered, mutable sequence [1, 2, 3]\n- **tuple**: Ordered, immutable sequence (1, 2, 3)\n- **dict**: Key-value pairs {"key": "value"}\n- **set**: Unique elements {1, 2, 3}\n\n## Examples\n```python\n# Variable assignment\nname = "Alice"\nage = 25\nis_student = True\n\n# Type checking\nprint(type(name))  # <class ''str''>\nprint(type(age))   # <class ''int''>\n```\n\n## Best Practices\n- Use descriptive variable names\n- Follow PEP 8 naming conventions (snake_case)\n- Add type hints for better code documentation',
 '[{"type": "exercise", "question": "Create variables for name (string), age (int), and height (float)"}, {"type": "quiz", "question": "What type is [1, 2, 3]?", "options": ["list", "tuple", "array", "set"], "answer": "list"}]',
 1, 15),

('SQL', 'SQL SELECT Fundamentals',
'# SQL SELECT Statement\n\n## Basic Syntax\n```sql\nSELECT column1, column2, ...\nFROM table_name\nWHERE condition;\n```\n\n## Key Clauses\n\n### SELECT\nSpecifies which columns to retrieve.\n```sql\nSELECT first_name, last_name FROM employees;\n```\n\n### WHERE\nFilters rows based on conditions.\n```sql\nSELECT * FROM employees WHERE department = ''Sales'';\n```\n\n### ORDER BY\nSorts the result set.\n```sql\nSELECT * FROM employees ORDER BY hire_date DESC;\n```\n\n### LIMIT\nRestricts the number of rows returned.\n```sql\nSELECT * FROM employees LIMIT 10;\n```\n\n## Common Operators\n- Comparison: =, !=, <>, <, >, <=, >=\n- Logical: AND, OR, NOT\n- Pattern: LIKE, IN, BETWEEN, IS NULL\n\n## Example Query\n```sql\nSELECT \n    e.first_name,\n    e.last_name,\n    d.department_name\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nWHERE e.salary > 50000\nORDER BY e.salary DESC\nLIMIT 10;\n```',
 '[{"type": "exercise", "query": "Write a query to find all employees in Engineering"}, {"type": "exercise", "query": "Find the top 5 highest paid employees"}]',
 1, 20);
