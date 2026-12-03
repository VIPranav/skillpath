-- Seed Data for Assessment Module
-- 30 pre-generated quiz questions across 3 topics
-- Run after schema.sql

-- ============================================
-- TOPIC 1: Python Basics (10 questions)
-- ============================================

INSERT INTO quiz_questions (topic, difficulty, question_type, question_text, options, correct_answer, explanation, skill_tag) VALUES

-- Multiple Choice Questions (4)
('Python Basics', 1, 'multiple_choice', 
 'What is the output of: print(type(3.14))?',
 '["<class ''float''>", "<class ''int''>", "<class ''double''>", "<class ''decimal''>"]',
 '<class ''float'''>',
 'In Python, numbers with decimal points are of type float (floating-point number).',
 'Python'),

('Python Basics', 2, 'multiple_choice',
 'Which keyword is used to define a function in Python?',
 '["function", "def", "func", "define"]',
 'def',
 'The def keyword is used to define functions in Python. Example: def my_function():',
 'Python'),

('Python Basics', 2, 'multiple_choice',
 'What is the correct way to create a list in Python?',
 '["list = (1, 2, 3)", "list = [1, 2, 3]", "list = {1, 2, 3}", "list = <1, 2, 3>"]',
 'list = [1, 2, 3]',
 'Python uses square brackets [] to define lists. Parentheses () are for tuples, curly braces {} are for dictionaries/sets.',
 'Python'),

('Python Basics', 3, 'multiple_choice',
 'Which of the following is NOT a valid way to loop through a list in Python?',
 '["for item in my_list:", "for i in range(len(my_list)):", "while i < len(my_list):", "loop my_list as item:"]',
 'loop my_list as item:',
 '"loop" is not a valid keyword in Python. Use "for" loops instead.',
 'Python'),

-- Match Pairs Questions (2)
('Python Basics', 2, 'match_pairs',
 'Match each Python keyword to its correct definition.',
 NULL,
 '[["def", "Define a function"], ["class", "Define a class"], ["import", "Import a module"], ["return", "Return value from function"]]',
 'Understanding these fundamental keywords is essential for writing Python code. def creates functions, class creates objects, return sends values back, import brings in external code.',
 'Python'),

('Python Basics', 3, 'match_pairs',
 'Match each exception type to when it occurs.',
 NULL,
 '[["KeyError", "Dictionary key not found"], ["IndexError", "List index out of range"], ["ValueError", "Wrong type of value"], ["TypeError", "Operation on wrong type"]]',
 'Each exception type indicates a specific kind of error. KeyError for missing dict keys, IndexError for invalid list positions, ValueError for inappropriate values, TypeError for wrong data types.',
 'Python'),

-- Fill in the Blank Questions (2)
('Python Basics', 2, 'fill_blank',
 'Complete the list comprehension: squares = [x**2 for x in ______(10)]',
 NULL,
 'range',
 'The range() function generates a sequence of numbers. range(10) produces 0-9, so this creates squares of 0-9.',
 'Python'),

('Python Basics', 3, 'fill_blank',
 'To access the value associated with key ''name'' in dictionary ''person'', use: person[______]',
 NULL,
 '"name"',
 'Dictionary values are accessed using their keys in square brackets. The key must match exactly (case-sensitive).',
 'Python'),

-- Order Steps Questions (2)
('Python Basics', 3, 'order_steps',
 'Order the steps of how a function call works in Python:',
 NULL,
 '["Function is called with arguments", "Arguments are assigned to parameters", "Function body executes", "Return statement sends value back", "Execution continues after function call"]',
 'When a function is called: 1) Arguments are passed, 2) Parameters receive the values, 3) Code inside function runs, 4) Return value is sent back, 5) Original code continues.',
 'Python'),

('Python Basics', 4, 'order_steps',
 'Order these operations by their precedence (highest to lowest):',
 NULL,
 '["Exponentiation (**)", "Multiplication/Division (*, /)", "Addition/Subtraction (+, -)", "Comparison (==, !=)", "Logical AND (and)"]',
 'Python follows standard mathematical precedence: Exponents first, then multiplication/division, then addition/subtraction, then comparisons, then logical operations.',
 'Python');


-- ============================================
-- TOPIC 2: SQL Fundamentals (10 questions)
-- ============================================

INSERT INTO quiz_questions (topic, difficulty, question_type, question_text, options, correct_answer, explanation, skill_tag) VALUES

-- Multiple Choice Questions (4)
('SQL Fundamentals', 1, 'multiple_choice',
 'Which SQL clause is used to filter records?',
 '["ORDER BY", "WHERE", "GROUP BY", "HAVING"]',
 'WHERE',
 'The WHERE clause filters rows before they are grouped or sorted. It specifies conditions that must be true for a row to be included.',
 'SQL'),

('SQL Fundamentals', 2, 'multiple_choice',
 'What does JOIN do in SQL?',
 '["Combines columns from two tables", "Creates a new table", "Deletes duplicate rows", "Sorts results"]',
 'Combines columns from two tables',
 'JOIN combines rows from two or more tables based on a related column between them. INNER JOIN returns matching rows from both tables.',
 'SQL'),

('SQL Fundamentals', 2, 'multiple_choice',
 'Which aggregate function counts non-NULL values?',
 '["SUM()", "COUNT(*)", "COUNT(column_name)", "AVG()"]',
 'COUNT(column_name)',
 'COUNT(column_name) counts only non-NULL values in that column. COUNT(*) counts all rows including those with NULLs.',
 'SQL'),

('SQL Fundamentals', 3, 'multiple_choice',
 'What is the difference between WHERE and HAVING?',
 '["No difference", "WHERE filters before grouping, HAVING after", "HAVING filters before grouping, WHERE after", "WHERE works only with SELECT"]',
 'WHERE filters before grouping, HAVING after',
 'WHERE filters individual rows before GROUP BY aggregates them. HAVING filters the grouped results after aggregation.',
 'SQL'),

-- Match Pairs Questions (2)
('SQL Fundamentals', 2, 'match_pairs',
 'Match each SQL clause to its purpose:',
 NULL,
 '[["SELECT", "Specifies columns to retrieve"], ["FROM", "Specifies table to query"], ["WHERE", "Filters rows by condition"], ["ORDER BY", "Sorts the result set"]]',
 'These are the fundamental clauses of a SQL query. SELECT chooses columns, FROM picks the table, WHERE filters rows, ORDER BY sorts results.',
 'SQL'),

('SQL Fundamentals', 3, 'match_pairs',
 'Match each JOIN type to its behavior:',
 NULL,
 '[["INNER JOIN", "Only matching rows from both tables"], ["LEFT JOIN", "All left table + matching right"], ["RIGHT JOIN", "All right table + matching left"], ["FULL JOIN", "All rows from both tables"]]',
 'Different JOIN types determine which rows are included. INNER requires matches in both, LEFT keeps all left rows, RIGHT keeps all right rows, FULL keeps everything.',
 'SQL'),

-- Fill in the Blank Questions (2)
('SQL Fundamentals', 2, 'fill_blank',
 'To find all employees with salary greater than 50000, use: SELECT * FROM employees WHERE salary ______ 50000',
 NULL,
 '>',
 'The > operator means "greater than". Other comparison operators include < (less than), >= (greater or equal), <= (less or equal), = (equal), <> or != (not equal).',
 'SQL'),

('SQL Fundamentals', 3, 'fill_blank',
 'To group results by department and count employees: SELECT department, COUNT(*) FROM employees GROUP BY ______',
 NULL,
 'department',
 'When using aggregate functions like COUNT(), SUM(), AVG(), all non-aggregated columns in SELECT must appear in the GROUP BY clause.',
 'SQL'),

-- Order Steps Questions (2)
('SQL Fundamentals', 3, 'order_steps',
 'Order the logical processing of a SQL query:',
 NULL,
 '["FROM (identify table)", "WHERE (filter rows)", "GROUP BY (group data)", "HAVING (filter groups)", "SELECT (choose columns)", "ORDER BY (sort results)"]',
 'SQL queries are logically processed in this order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY, even though you write SELECT first.',
 'SQL'),

('SQL Fundamentals', 4, 'order_steps',
 'Order the steps to find the highest-paid employee per department:',
 NULL,
 '["Group records by department", "Calculate MAX(salary) for each group", "Join result back to get employee details", "Filter for employees matching max salary", "Sort by department name"]',
 'Finding group-wise maximums requires: grouping, aggregating, joining back to original data, filtering for matches, then sorting the final result.',
 'SQL');


-- ============================================
-- TOPIC 3: React Essentials (10 questions)
-- ============================================

INSERT INTO quiz_questions (topic, difficulty, question_type, question_text, options, correct_answer, explanation, skill_tag) VALUES

-- Multiple Choice Questions (4)
('React Essentials', 1, 'multiple_choice',
 'What is a React Component?',
 '["A CSS file", "A reusable piece of UI", "A database table", "A server endpoint"]',
 'A reusable piece of UI',
 'React components are reusable, self-contained pieces of user interface that can be composed together to build complex applications.',
 'React'),

('React Essentials', 2, 'multiple_choice',
 'How do you pass data from parent to child component?',
 '["Using state", "Using props", "Using context", "Using events"]',
 'Using props',
 'Props (short for properties) are how data flows downward in React. Parent components pass props to child components similar to HTML attributes.',
 'React'),

('React Essentials', 2, 'multiple_choice',
 'Which hook is used to manage state in a functional component?',
 '["useEffect", "useState", "useContext", "useRef"]',
 'useState',
 'The useState hook allows functional components to have state. It returns the current state value and a function to update it: const [count, setCount] = useState(0);',
 'React'),

('React Essentials', 3, 'multiple_choice',
 'When should you use useEffect?',
 '["To define styles", "To handle side effects", "To create components", "To write HTML"]',
 'To handle side effects',
 'useEffect is for side effects: data fetching, subscriptions, DOM manipulation, timers. It runs after render and can clean up resources.',
 'React'),

-- Match Pairs Questions (2)
('React Essentials', 2, 'match_pairs',
 'Match each React concept to its description:',
 NULL,
 '[["JSX", "HTML-like syntax in JavaScript"], ["Props", "Data passed to components"], ["State", "Component''s internal data"], ["Hooks", "Functions to use React features"]]',
 'JSX lets you write UI code that looks like HTML. Props pass data down. State holds mutable data. Hooks let functional components use features like state and effects.',
 'React'),

('React Essentials', 3, 'match_pairs',
 'Match each hook to its primary use case:',
 NULL,
 '[["useState", "Managing component state"], ["useEffect", "Running side effects"], ["useContext", "Accessing context values"], ["useCallback", "Memoizing callback functions"]]',
 'Each hook has a specific purpose: useState for state, useEffect for side effects, useContext for global state without prop drilling, useCallback for performance optimization.',
 'React'),

-- Fill in the Blank Questions (2)
('React Essentials', 2, 'fill_blank',
 'To render a variable ''name'' inside JSX, wrap it in ______ braces: Hello, {name}!',
 NULL,
 'curly' ,
 'JSX uses curly braces {} to embed JavaScript expressions. Anything inside {} is evaluated as JavaScript and the result is rendered.',
 'React'),

('React Essentials', 3, 'fill_blank',
 'The dependency array in useEffect determines when the effect ______',
 NULL,
 'runs',
 'The dependency array controls when useEffect executes. An empty array [] means run once on mount. Including variables means run when any of them change.',
 'React'),

-- Order Steps Questions (2)
('React Essentials', 3, 'order_steps',
 'Order the React component lifecycle (functional component with hooks):',
 NULL,
 '["Component function is called", "JSX is returned", "DOM is updated", "useEffect runs after render", "Cleanup runs before unmount (if defined)"]',
 'Functional components: 1) Function called with props, 2) Returns JSX, 3) React updates DOM, 4) useEffect callbacks run, 5) Cleanup functions run before next effect or unmount.',
 'React'),

('React Essentials', 4, 'order_steps',
 'Order the steps to fetch and display data in React:',
 NULL,
 '["Define state for data and loading", "Call useEffect with fetch logic", "Set loading to true", "Fetch data from API", "Update state with response", "Render data or loading indicator"]',
 'Data fetching pattern: Set up state → useEffect triggers fetch → Show loading → API call completes → Update state → Re-render with data.',
 'React');


-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_quiz_questions_topic_difficulty ON quiz_questions(topic, difficulty);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_skill_tag ON quiz_questions(skill_tag);
