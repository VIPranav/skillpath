-- PathUp Seed Data - Run this after schema.sql
-- Contains all seed data for demo functionality

-- ============================================
-- BADGES (21 badges across categories)
-- ============================================
INSERT INTO badges (name, description, icon, category, condition_type, condition_value) VALUES
('First Steps', 'Complete your first assessment', '🎯', 'assessment', 'assessments_completed', 1),
('Quick Learner', 'Complete 5 assessments', '⚡', 'assessment', 'assessments_completed', 5),
('Assessment Master', 'Complete 25 assessments', '🏆', 'assessment', 'assessments_completed', 25),
('Week Warrior', 'Maintain a 7-day streak', '🔥', 'streak', 'streak_days', 7),
('Month Master', 'Maintain a 30-day streak', '💪', 'streak', 'streak_days', 30),
('Streak Legend', 'Maintain a 100-day streak', '👑', 'streak', 'streak_days', 100),
('Knowledge Seeker', 'Complete 10 lessons', '📚', 'learning', 'lessons_completed', 10),
('Scholar', 'Complete 50 lessons', '🎓', 'learning', 'lessons_completed', 50),
('Skill Collector', 'Add 10 skills to your profile', '🛠️', 'skill', 'skills_added', 10),
('Polyglot', 'Add 25 skills to your profile', '🌐', 'skill', 'skills_added', 25),
('Goal Setter', 'Set your first career goal', '🎯', 'special', 'goal_set', 1),
('Roadmap Ready', 'Generate your first roadmap', '🗺️', 'special', 'roadmap_generated', 1),
('Interview Rookie', 'Complete your first mock interview', '🎤', 'special', 'interviews_completed', 1),
('Interview Pro', 'Complete 10 mock interviews', '💼', 'special', 'interviewes_completed', 10),
('Level Up', 'Reach 500 XP', '⬆️', 'xp', 'xp_threshold', 500),
('Rising Star', 'Reach 2000 XP', '⭐', 'xp', 'xp_threshold', 2000),
('Champion', 'Reach 5000 XP', '🏅', 'xp', 'xp_threshold', 5000),
('Legend', 'Reach 10000 XP', '👑', 'xp', 'xp_threshold', 10000),
('Perfect Score', 'Get 100% on an assessment', '💯', 'achievement', 'perfect_score', 1),
('Researcher', 'Research your first company', '🔍', 'special', 'companies_researched', 1),
('Mentored', 'Send your first mentor message', '💬', 'special', 'mentor_messages', 1);

-- ============================================
-- QUIZ QUESTIONS - Python Basics (10 questions)
-- ============================================
INSERT INTO quiz_questions (topic, difficulty, question_type, question_text, options, correct_answer, explanation, skill_tag) VALUES
('Python', 1, 'multiple_choice', 'What is the output of: print(type(1.0))?', 
 '[{"text": "<class ''int''>", "is_correct": false}, {"text": "<class ''float''>", "is_correct": true}, {"text": "<class ''str''>", "is_correct": false}, {"text": "<class ''bool''>", "is_correct": false}]',
 '<class ''float''>',
 'In Python, numbers with decimal points are floats. The type() function returns the type of an object.',
 'Python Basics'),

('Python', 1, 'multiple_choice', 'Which keyword is used to define a function in Python?',
 '[{"text": "function", "is_correct": false}, {"text": "def", "is_correct": true}, {"text": "func", "is_correct": false}, {"text": "define", "is_correct": false}]',
 'def',
 'The def keyword is used to define functions in Python. Example: def my_function():',
 'Python Basics'),

('Python', 2, 'match_pairs', 'Match the Python data type with its example',
 NULL,
 '{"list": "[1, 2, 3]", "dict": "{''key'': ''value''}", "tuple": "(1, 2, 3)", "set": "{1, 2, 3}"}',
 'Lists use square brackets [], dictionaries use curly braces with key:value pairs, tuples use parentheses (), sets use curly braces {}.',
 'Data Types'),

('Python', 2, 'match_pairs', 'Match the Python keyword with its purpose',
 NULL,
 '{"for": "Looping over sequences", "if": "Conditional execution", "class": "Defining classes", "import": "Including modules"}',
 'For loops iterate, if statements control flow, class defines OOP structures, import brings in external code.',
 'Python Basics'),

('Python', 1, 'fill_blank', 'To print output in Python 3, you use the _____() function.',
 NULL,
 'print',
 'The print() function outputs text to the console. Example: print("Hello, World!")',
 'Python Basics'),

('Python', 2, 'fill_blank', 'A _____ is a collection that is ordered, mutable, and allows duplicate elements.',
 NULL,
 'list',
 'Lists are ordered sequences that can be modified and contain duplicates. Defined with square brackets: [1, 2, 3]',
 'Data Types'),

('Python', 3, 'order_steps', 'Order the steps to create and call a simple function',
 NULL,
 '[1, 2, 3, 4]',
 'Functions must be defined before they can be called. The def statement creates the function, the body is indented, and then you call it by name.',
 'Functions'),

('Python', 3, 'order_steps', 'Order the execution of this code: x = []\nx.append(1)\nx.append(2)\nprint(len(x))',
 NULL,
 '[1, 2, 3, 4]',
 'Code executes line by line. First the list is created, then items are appended, then len() returns the count.',
 'Lists'),

('Python', 2, 'multiple_choice', 'What does the len() function return?',
 '[{"text": "The sum of elements", "is_correct": false}, {"text": "The number of elements", "is_correct": true}, {"text": "The last element", "is_correct": false}, {"text": "The first element", "is_correct": false}]',
 'The number of elements',
 'len() returns the count of items in a collection like a list, string, or dictionary.',
 'Built-in Functions'),

('Python', 3, 'multiple_choice', 'Which method adds an element to the end of a list?',
 '[{"text": "add()", "is_correct": false}, {"text": "append()", "is_correct": true}, {"text": "insert()", "is_correct": false}, {"text": "push()", "is_correct": false}]',
 'append()',
 'list.append(item) adds an item to the end of a list. insert() adds at a specific position.',
 'Lists');

-- ============================================
-- QUIZ QUESTIONS - SQL Fundamentals (10 questions)
-- ============================================
INSERT INTO quiz_questions (topic, difficulty, question_type, question_text, options, correct_answer, explanation, skill_tag) VALUES
('SQL', 1, 'multiple_choice', 'Which SQL clause is used to filter data?',
 '[{"text": "FROM", "is_correct": false}, {"text": "WHERE", "is_correct": true}, {"text": "SELECT", "is_correct": false}, {"text": "ORDER BY", "is_correct": false}]',
 'WHERE',
 'The WHERE clause filters rows based on specified conditions. Example: SELECT * FROM users WHERE age > 18;',
 'SQL Basics'),

('SQL', 1, 'multiple_choice', 'What does SELECT * do in a query?',
 '[{"text": "Selects the first row", "is_correct": false}, {"text": "Selects all columns", "is_correct": true}, {"text": "Selects distinct values", "is_correct": false}, {"text": "Counts rows", "is_correct": false}]',
 'Selects all columns',
 'The asterisk (*) wildcard selects all columns from the specified table(s).',
 'SELECT Statements'),

('SQL', 2, 'match_pairs', 'Match the SQL command with its purpose',
 NULL,
 '{"SELECT": "Retrieve data", "INSERT": "Add new data", "UPDATE": "Modify existing data", "DELETE": "Remove data"}',
 'SELECT retrieves, INSERT adds new rows, UPDATE modifies existing rows, DELETE removes rows.',
 'SQL Commands'),

('SQL', 2, 'match_pairs', 'Match the JOIN type with its behavior',
 NULL,
 '{"INNER JOIN": "Matching rows only", "LEFT JOIN": "All left + matching right", "RIGHT JOIN": "All right + matching left", "FULL JOIN": "All rows from both tables"}',
 'INNER JOIN returns only matches, LEFT JOIN keeps all left table rows, RIGHT JOIN keeps all right table rows, FULL JOIN keeps everything.',
 'JOINs'),

('SQL', 1, 'fill_blank', 'To sort results in ascending order, use ORDER BY column_name _____.',
 NULL,
 'ASC',
 'ASC stands for ascending (A-Z, 1-10). DESC is used for descending order. ASC is the default if not specified.',
 'ORDER BY'),

('SQL', 2, 'fill_blank', 'To combine results from two queries, removing duplicates, use _____.',
 NULL,
 'UNION',
 'UNION combines result sets and removes duplicate rows. UNION ALL keeps duplicates.',
 'Set Operations'),

('SQL', 3, 'order_steps', 'Order the SQL query execution (logical processing order)',
 NULL,
 '[4, 1, 2, 3, 5]',
 'SQL queries are logically processed: FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY. Note this differs from written order!',
 'Query Execution'),

('SQL', 3, 'order_steps', 'Order these clauses correctly in a SELECT statement',
 NULL,
 '[1, 2, 3, 4, 5]',
 'Standard SQL clause order: SELECT -> FROM -> WHERE -> GROUP BY -> ORDER BY',
 'Query Structure'),

('SQL', 2, 'multiple_choice', 'Which aggregate function counts non-NULL values?',
 '[{"text": "SUM()", "is_correct": false}, {"text": "COUNT()", "is_correct": true}, {"text": "AVG()", "is_correct": false}, {"text": "MAX()", "is_correct": false}]',
 'COUNT()',
 'COUNT() returns the number of non-NULL values. COUNT(*) counts all rows including NULLs.',
 'Aggregate Functions'),

('SQL', 3, 'multiple_choice', 'What does GROUP BY do?',
 '[{"text": "Sorts the results", "is_correct": false}, {"text": "Groups rows with same values for aggregation", "is_correct": true}, {"text": "Filters grouped results", "is_correct": false}, {"text": "Joins tables together", "is_correct": false}]',
 'Groups rows with same values for aggregation',
 'GROUP BY groups rows that have the same values into summary rows, typically used with aggregate functions like COUNT(), SUM(), AVG().',
 'GROUP BY');

-- ============================================
-- QUIZ QUESTIONS - React Essentials (10 questions)
-- ============================================
INSERT INTO quiz_questions (topic, difficulty, question_type, question_text, options, correct_answer, explanation, skill_tag) VALUES
('React', 1, 'multiple_choice', 'What hook is used to manage state in functional components?',
 '[{"text": "useEffect", "is_correct": false}, {"text": "useState", "is_correct": true}, {"text": "useContext", "is_correct": false}, {"text": "useRef", "is_correct": false}]',
 'useState',
 'useState is the React hook for adding state to functional components. It returns [currentValue, setterFunction].',
 'React Hooks'),

('React', 1, 'multiple_choice', 'What does JSX stand for?',
 '[{"text": "JavaScript XML", "is_correct": true}, {"text": "Java Standard XML", "is_correct": false}, {"text": "JSON Extension", "is_correct": false}, {"text": "JavaScript eXtension", "is_correct": false}]',
 'JavaScript XML',
 'JSX (JavaScript XML) is a syntax extension for JavaScript that looks similar HTML and is used with React to describe UI.',
 'JSX Basics'),

('React', 2, 'match_pairs', 'Match the React concept with its purpose',
 NULL,
 '{"State": "Component''s internal data", "Props": "Data passed to component", "Effects": "Side effects handling", "Context": "Global state sharing"}',
 'State is internal mutable data, Props are read-only inputs, Effects handle side effects like API calls, Context provides global state.',
 'React Concepts'),

('React', 2, 'match_pairs', 'Match the hook with its use case',
 NULL,
 '{"useState": "Managing component state", "useEffect": "Running side effects", "useCallback": "Memoizing functions", "useMemo": "Memoizing values"}',
 'useState for state, useEffect for side effects, useCallback for memoized functions, useMemo for memoized computed values.',
 'React Hooks'),

('React', 1, 'fill_blank', 'Props are passed to components similar to HTML _____.',
 NULL,
 'attributes',
 'Props are passed to React components as attributes, similar to HTML attributes like <Button color="blue" />',
 'Props'),

('React', 2, 'fill_blank', 'The _____ hook runs after every render by default and can clean up side effects.',
 NULL,
 'useEffect',
 'useEffect runs after render and can return a cleanup function. Dependencies array controls when it re-runs.',
 'React Hooks'),

('React', 3, 'order_steps', 'Order the React component lifecycle (functional component with hooks)',
 NULL,
 '[1, 2, 3, 4]',
 'Components render when props/state change, effects run after render, cleanup runs before unmount or before re-running effects.',
 'Component Lifecycle'),

('React', 3, 'order_steps', 'Order the data flow in a typical React app',
 NULL,
 '[2, 1, 3, 4, 5]',
 'Data flows down through props, events flow up via callbacks, context provides alternatives to prop drilling.',
 'Data Flow'),

('React', 2, 'multiple_choice', 'What is the virtual DOM?',
 '[{"text": "A copy of the real DOM", "is_correct": true}, {"text": "A new web standard", "is_correct": false}, {"text": "A CSS preprocessor", "is_correct": false}, {"text": "A build tool", "is_correct": false}]',
 'A copy of the real DOM',
 'The Virtual DOM is a lightweight representation of the real DOM. React uses it to determine what changes need to be made, improving performance.',
 'React Internals'),

('React', 3, 'multiple_choice', 'When should you use useEffect\'s dependency array?',
 '[{"text": "Never, it''s optional", "is_effect": false}, {"text": "To control when the effect re-runs", "is_correct": true}, {"text": "Only for API calls", "is_correct": false}, {"text": "Only for event listeners", "is_correct": false}]',
 'To control when the effect re-runs',
 'The dependency array tells React when to re-run the effect. Empty array = run once, no array = run every render, with values = run when those change.',
 'React Hooks');

-- ============================================
-- LESSONS (Pre-generated content)
-- ============================================
INSERT INTO lessons (skill_name, title, content, practice_items, difficulty, estimated_minutes) VALUES
(
 'Python', 
 'Python Variables and Data Types',
 '# Python Variables and Data Types\n\n## Overview\nPython is a dynamically typed language, meaning you don''t need to declare variable types explicitly.\n\n## Variables\nVariables are created when you assign a value to them:\n\n```python\n# Variable assignment\nname = "Alice"\nage = 25\nheight = 5.6\nis_student = True\n```\n\n### Naming Rules\n- Must start with a letter or underscore\n- Can contain letters, numbers, underscores\n- Case-sensitive (`name` != `Name`)\n- Reserved words cannot be used\n\n## Data Types\n\n### 1. Numeric Types\n```python\n# Integer (int)\ncount = 42\n\n# Float\nprice = 19.99\npi = 3.14159\n\n# Complex (less common)\nz = 3 + 4j\n```\n\n### 2. String (str)\n```python\n# Strings are immutable sequences\nname = ''Alice''\ngreeting = "Hello, World!"\nmultiline = """This is a\nmulti-line string"""\n\n# String operations\nprint(len(name))      # 5\nprint(name[0])        # A\nprint(name[1:4])     # lic\n```\n\n### 3. Boolean (bool)\n```python\nis_active = True\nis_complete = False\n\n# Booleans are integers (True=1, False=0)\nprint(True + True)    # 2\n```\n\n### 4. None Type\n```python\nresult = None  # Represents "no value"\n```\n\n### 5. Collections\n```python\n# List (ordered, mutable)\nfruits = ["apple", "banana", "cherry"]\n\n# Tuple (ordered, immutable)\ncoordinates = (10, 20)\n\n# Set (unordered, unique)\nunique_numbers = {1, 2, 3, 3}  # {1, 2, 3}\n\n# Dictionary (key-value pairs)\nperson = {"name": "Bob", "age": 30}\n```\n\n## Type Conversion\n```python\n# Explicit conversion\nnum_str = "123"\nnum = int(num_str)     # 123\nfloat_num = float(num) # 123.0\nstr_num = str(123)     # "123"\n\n# Checking types\nprint(type(42))       # <class ''int''>\nisinstance("hello", str)  # True\n```\n\n## Key Takeaways\n1. Python infers types automatically\n2. Use `type()` to check a variable''s type\n3. Strings are immutable - operations create new strings\n4. Lists are mutable - can be modified in place\n5. Choose the right collection type for your needs',
 '[{"type": "multiple_choice", "question": "What type will x be? x = 3.14", "answer": "float"}, {"type": "fill_blank", "question": "Convert string ''42'' to integer: int(_____)", "answer": "''42''"}, {"type": "match_pairs", "question": "Match: list=[], tuple=(), set={}", "answer": "{''list'': ''mutable ordered'', ''tuple'': ''immutable ordered'', ''set'': ''unique unordered''}"}]',
 1, 
 45
),

(
 'SQL',
 'SELECT and WHERE Clauses',
 '# SQL: SELECT and WHERE Clauses\n\n## The SELECT Statement\nSELECT is the most fundamental SQL statement used to retrieve data from databases.\n\n### Basic Syntax\n```sql\nSELECT column1, column2, ...\nFROM table_name;\n```\n\n### Examples\n```sql\n-- Select specific columns\nSELECT first_name, last_name FROM employees;\n\n-- Select all columns\nSELECT * FROM employees;\n\n-- Select with expression\nSELECT first_name, salary * 12 AS annual_salary FROM employees;\n```\n\n## The WHERE Clause\nWHERE filters records and extracts only those that meet a specified condition.\n\n### Basic Syntax\n```sql\nSELECT column1, ...\nFROM table_name\nWHERE condition;\n```\n\n### Comparison Operators\n| Operator | Description |\n|----------|-------------|\n| = | Equal |\n| <> or != | Not equal |\n| > | Greater than |\n| < | Less than |\n| >= | Greater than or equal |\n| <= | Less than or equal |\n\n### Examples\n```sql\n-- Find employees in IT department\nSELECT * FROM employees WHERE department = ''IT'';\n\n-- Find high salaries\nSELECT * FROM employees WHERE salary > 75000;\n\n-- Find recent hires\nSELECT * FROM employees WHERE hire_date >= ''2023-01-01'';\n```\n\n## Logical Operators\nCombine multiple conditions:\n\n### AND - All conditions must be true\n```sql\nSELECT * FROM employees\nWHERE department = ''IT'' AND salary > 70000;\n```\n\n### OR - At least one condition must be true\n```sql\nSELECT * FROM employees\nWHERE department = ''IT'' OR department = ''Engineering'';\n```\n\n### NOT - Negates a condition\n```sql\nSELECT * FROM employees\nWHERE NOT department = ''HR'';\n```\n\n## Pattern Matching with LIKE\n```sql\n-- Starts with\nSELECT * FROM employees WHERE last_name LIKE ''S%'';\n\n-- Ends with\nSELECT * FROM employees WHERE email LIKE ''%company.com'';\n\n-- Contains\nSELECT * FROM employees WHERE first_name LIKE ''%an%'';\n```\n\n## IN Operator\n```sql\n-- Equivalent to multiple OR conditions\nSELECT * FROM employees\nWHERE department IN (''IT'', ''Engineering'', ''Data Science'');\n```\n\n## BETWEEN Operator\n```sql\n-- Inclusive range\nSELECT * FROM employees\nWHERE salary BETWEEN 50000 AND 80000;\n```\n\n## NULL Handling\n```sql\n-- Find NULL values\nSELECT * FROM employees WHERE manager_id IS NULL;\n\n-- Find non-NULL values\nSELECT * FROM employees WHERE manager_id IS NOT NULL;\n```\n\n## Key Takeaways\n1. Always specify columns explicitly in production (avoid SELECT *)\n2. Use WHERE to filter early and reduce data transfer\n3. Index columns used in WHERE for better performance\n4. AND has higher precedence than OR - use parentheses\n5. IS NULL / IS NOT NULL for checking NULL values',
 '[{"type": "multiple_choice", "question": "Which finds employees named John?", "answer": "WHERE first_name = ''John''"}, {"type": "fill_blank", "question": "Find salaries 50k-80k: salary _____ 50000 AND 80000", "answer": "BETWEEN"}, {"type": "multiple_choice", "question": "Which lists multiple OR conditions concisely?", "answer": "IN"}]',
 1,
 40
),

(
 'React',
 'Components and Props',
 '# React: Components and Props\n\n## What are Components?\nComponents are the building blocks of React applications. They are reusable pieces of UI that accept input (props) and return React elements.\n\n## Functional Components\nModern React uses functional components:\n\n```jsx// Simple componentfunction Welcome(props) {\n  return <h1>Hello, {props.name}</h1>;\n}\n\n// Arrow function component\nconst Greeting = ({ name }) => <p>Welcome, {name}!</p>;\n```\n\n## Using Components\n```jsx// In parent componentfunction App() {\n  return (\n    <div>\n      <Welcome name="Alice" />\n      <Welcome name="Bob" />\n      <Greeting name="Charlie" />\n    </div>\n  );\n}```\n\n## Understanding Props\n**Props** (short for "properties") are how data flows from parent to child components.\n\n### Key Rules\n1. **Read-only**: Never modify props inside child component\n2. **Any type**: Can pass strings, numbers, arrays, objects, functions\n3. **Optional**: Provide default values for optional props\n\n### Passing Different Types\n```jsxfunction UserProfile({ name, age, hobbies, onUpdate }) {\n  return (\n    <div>\n      <h2>{name}</h2>\n      <p>Age: {age}</p>\n      <ul>\n        {hobbies.map((hobby, i) => (\n          <li key={i}>{hobby}</li>\n        ))}\n      </ul>\n      <button onClick={onUpdate}>Update Profile</button>\n    </div>\n  );\n}\n\n// Usage\n<UserProfile\n  name="Alice"\n  age={28}\n  {["reading", "coding", "hiking"]}\n  onUpdate={() => console.log("update")}/>\n```\n\n## Destructuring Props\n```jsx// Without destructuringfunction Button(props) {\n  return <button className={props.variant}>{props.label}</button>;}\n\n// With destructuring (cleaner)const Button = ({ variant, label, onClick }) => (\n  <button className={variant} onClick={onClick}>\n    {label}\n  </button>);\n```\n\n## Default Props\n```jsxconst Greeting = ({ name = "Guest" }) => (\n  <p>Hello, {name}!</p>);\n\n// <Greeting /> renders "Hello, Guest!"\n// <Greeting name="Alice" /> renders "Hello, Alice!"\n```\n\n## Children Prop\nSpecial prop for nested content:\n```jsxconst Card = ({ children, title }) => (\n  <div className="card">\n    <h3>{title}</h3>\n    <div className="card-body">{children}</div>\n  </div>);\n\n// Usage\n<Card title="About Me">\n  <p>This is the card content.</p>\n  <button>Action</button>\n</Card>\n```\n\n## Component Best Practices\n1. **Single Responsibility**: Each component should do one thing well\n2. **Composition over inheritance**: Combine components rather than extending them\n3. **Pure functions**: Avoid side effects in render\n4. **Small and focused**: Keep components manageable\n5. **Descriptive names**: Use clear, meaningful component names\n\n## Common Patterns\n\n### Conditional Rendering\n```jsxconst Status = ({ isLoggedIn }) => {\n  if (isLoggedIn) {\n    return <WelcomeUser />;\n  }\n  return <LoginButton />;\n};\n\n// Or using ternary\nconst Status = ({ isLoggedIn }) => (\n  isLoggedIn ? <WelcomeUser /> : <LoginButton />\n);\n\n// Or using &&\nconst Notification = ({ show }) => \n  show && <div className="notification">New message!</div>;\n```\n\n### List Rendering\n```jsxconst TodoList = ({ todos }) => (\n  <ul>\n    {todos.map((todo) => (\n      <li key={todo.id}>\n        {todo.text}\n      </li>\n    ))}\n  </ul>\n);\n```\n\n## Key Takeaways\n1. Components are functions that return JSX\n2. Props flow one way: parent → child\n3. Always destructure props for cleaner code\n4. Use `children` for composable components\n5. Always provide `key` when rendering lists\n6. Keep components small and focused',
 '[{"type": "multiple_choice", "question": "How do you pass data to a component?", "answer": "Through props"}, {"type": "fill_blank", "question": "The special prop for nested content is called _______.", "answer": "children"}, {"type": "multiple_choice", "question": "Should you modify props directly?", "answer": "No, props are read-only"}]',
 1,
 50
),

(
 'JavaScript',
 'JavaScript Functions and Scope',
 '# JavaScript Functions and Scope\n\n## Function Declarations\n```javascript// Function declarationfunction greet(name) {\n  return `Hello, ${name}!`;}\n\n// Function expressionconst greet = function(name) {\n  return `Hello, ${name}!`;};// Arrow functionsconst greet = (name) => `Hello, ${name}!`;\n```\n\n## Parameters and Default Values\n```javascriptfunction createUser(name, role = "user") {\n  return { name, role };}\n\ncreateUser("Alice");           // { name: "Alice", role: "user" }\ncreateUser("Bob", "admin");   // { name: "Bob", role: "admin" }\n```\n\n## Rest Parameters and Spread\n```javascript// Rest parametersfunction sum(...numbers) {\n  return numbers.reduce((a, b) => a + b, 0);}\n\nsum(1, 2, 3);  // 6sum(1, 2, 3, 4, 5);  // 15\n\n// Spread in function callsconst nums = [1, 2, 3];\nMath.max(...nums);  // 3\n```\n\n## Scope\n```javascript// Global scopelet globalVar = "I\\''m global";\n\nfunction example() {\n  // Function scope  let functionVar = "I\\''m local";\n  console.log(globalVar);  // Accessible  console.log(functionVar); // Accessible}\n\nconsole.log(functionVar); // Error: not accessible\n```\n\n## Closures\n```javascriptfunction createCounter() {\n  let count = 0;  \n  return {\n    increment: () => ++count,\n    getCount: () => count,\n  };}\n\nconst counter = createCounter();\ncounter.increment(); // 1counter.increment(); // 2console.log(counter.getCount()); // 2\n```\n\n## Key Points\n1. Arrow functions don\\'t have their own `this`\n2. `var` is function-scoped, `let/const` are block-scoped\n3. Closures remember their lexical environment\n4. Prefer `const` by default, `let` when reassignment needed',
 '[{"type": "fill_blank", "question": "Use _____ parameters to capture all arguments: function sum(...nums)", "answer": "rest"}, {"type": "multiple_choice", "question": "What does a closure do?", "answer": "Remembers its lexical scope"}, {"type": "multiple_choice", "question": "Which keyword is block-scoped?", "answer": "let/const"}]',
 2,
 35
);

-- ============================================
-- JOB REQUIREMENTS CACHE (5 companies for demo)
-- ============================================
INSERT INTO job_requirements_cache (company, role, requirements, sources, fetched_at, expires_at) VALUES
('Google', 'Software Engineer', 
 '{"required_skills": ["Python", "Java", "Data Structures", "Algorithms", "System Design"], "preferred_skills": ["Go", "Kubernetes", "Cloud Computing", "Machine Learning"], "certifications": ["AWS Certified Cloud Practitioner", "Google Cloud Professional"], "experience_level": "3-5 years"}',
 '[{"url": "https://careers.google.com/jobs/", "title": "Google Careers - Software Engineer"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Microsoft', 'Software Engineer',
 '{"required_skills": ["C#", ".NET", "Azure", "SQL", "Data Structures"], "preferred_skills": ["TypeScript", "React", "Kubernetes", "DevOps"], "certifications": ["Azure Developer Associate", "AWS Solutions Architect"], "experience_level": "2-4 years"}',
 '[{"url": "https://careers.microsoft.com", "title": "Microsoft Careers - Software Engineer"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Meta', 'Frontend Engineer',
 '{"required_skills": ["JavaScript", "React", "TypeScript", "HTML/CSS", "REST APIs"], "preferred_skills": ["GraphQL", "Next.js", "Performance Optimization", "Testing (Jest)"], "certifications": ["Meta Frontend Developer (optional)"], "experience_level": "2-3 years"}',
 '[{"url": "https://www.metacareers.com", "title": "Meta Careers - Frontend Engineer"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Amazon', 'Backend Engineer',
 '{"required_skills": ["Java", "Python", "AWS", "Microservices", "System Design"], "preferred_skills": ["Kafka", "Redis", "Terraform", "CI/CD"], "certifications": ["AWS Solutions Architect Associate", "AWS Developer Associate"], "experience_level": "3-5 years"}',
 '[{"url": "https://www.amazon.jobs", "title": "Amazon Jobs - Backend Engineer"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Spotify', 'Data Engineer',
 '{"required_skills": ["Python", "SQL", "Spark", "ETL", "Data Modeling"], "preferred_skills": ["Airflow", "dbt", "Kafka", "Cloud Data Warehouses"], "certifications": ["Databricks Certified Associate", "GCP Data Engineer"], "experience_level": "2-4 years"}',
 '[{"url": "https://www.lifeatspotify.com/jobs", "title": "Spotify Careers - Data Engineer"}]',
 NOW(), NOW() + INTERVAL '30 days');