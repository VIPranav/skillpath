-- Seed Data for Learning Module
-- Pre-generated lessons for key skills
-- Run after schema.sql

-- ============================================
-- LESSON 1: Python - Variables and Data Types (Beginner)
-- ============================================

INSERT INTO lessons (skill_name, title, content, practice_items, difficulty, estimated_minutes) VALUES (
    'Python',
    'Variables and Data Types',
    '# Variables and Data Types in Python\n\n## Introduction\n\nVariables are containers for storing data values. In Python, you don''t need to declare variable types explicitly - Python figures it out automatically!\n\n## Creating Variables\n\n```python\n# Variable assignment\nname = "Alice"\nage = 25\nheight = 5.6\nis_student = True\n```\n\n**Rules for naming variables:**\n- Must start with a letter or underscore (_)\n- Can contain letters, numbers, underscores\n- Case-sensitive (`name` ≠ `Name`)\n- Cannot use Python keywords (if, else, for, etc.)\n\n## Data Types\n\n### 1. Integers (int)\nWhole numbers without decimals.\n```python\ncount = 42\nyear = 2024\nnegative = -10\n```\n\n### 2. Floats (float)\nNumbers with decimal points.\n```python\npi = 3.14159\ntemperature = 98.6\nprice = 19.99\n```\n\n### 3. Strings (str)\nText enclosed in quotes.\n```python\ngreeting = "Hello, World!"\nsingle_quoted = ''Python is awesome''\nmulti_line = """This spans\nmultiple lines"""\n```\n\n**String operations:**\n```python\nname = "Alice"\nprint(name.upper())      # "ALICE"\nprint(name.lower())      # "alice"\nprint(len(name))         # 5\nprint(name + " Smith")   # "Alice Smith"\n```\n\n### 4. Booleans (bool)\nTrue or False values.\n```python\nis_active = True\nis_complete = False\nhas_permission = True\n```\n\n### 5. None\nRepresents "no value" or "empty".\n```python\nresult = None\nuser_input = None\n```\n\n## Collections (Advanced Types)\n\n### Lists (Ordered, Mutable)\n```python\nfruits = ["apple", "banana", "cherry"]\nfruits.append("orange")     # Add item\nprint(fruits[0])            # "apple"\nprint(len(fruits))          # 4\n```\n\n### Dictionaries (Key-Value Pairs)\n```python\nperson = {\n    "name": "Bob",\n    "age": 30,\n    "city": "New York"\n}\nprint(person["name"])       # "Bob"\nperson["email"] = "bob@email.com"  # Add new key\n```\n\n## Type Checking and Conversion\n\n```python\n# Check type\nx = 42\nprint(type(x))        # <class ''int''>\n\n# Convert types\nnum_str = "123"\nnum = int(num_str)    # 123 (now an integer)\npi_str = str(3.14)    # "3.14" (now a string)\n```\n\n## Best Practices\n\n1. **Use descriptive names**: `user_age` is better than `x`\n2. **Follow snake_case**: `my_variable` not `myVariable`\n3. **Initialize before use**: Always give variables a value\n4. **Be consistent**: Stick to one naming convention\n\n## Common Mistakes to Avoid\n\n```python\n# ❌ Using reserved words\n# class = "Math101"  # Error! ''class'' is a keyword\n\n# ❌ Case sensitivity\nName = "Alice"\nprint(name)  # Error! ''name'' is undefined\n\n# ✅ Correct approach\nstudent_class = "Math101"\nName = "Alice"\nprint(Name)  # Works!\n```\n\n## Quick Reference\n\n| Type | Example | Description |\n|------|---------|-------------|\n| int | `42` | Integer |\n| float | `3.14` | Floating point |\n| str | `"hello"` | String |\n| bool | `True` | Boolean |\n| list | `[1, 2, 3]` | Ordered collection |\n| dict | `{"a": 1}` | Key-value pairs |\n| None | `None` | No value |',
    '[
        {
            "type": "exercise",
            "question": "Create variables for your name (string), age (integer), height (float), and is_student (boolean)",
            "hint": "Use: name = \"Your Name\", age = 25, height = 5.9, is_student = True"
        },
        {
            "type": "quiz",
            "question": "What is the output of type(3.14)?",
            "options": ["<class ''int''>", "<class ''float''>", "<class ''str''>", "<class ''number''>"],
            "answer": "<class ''float''>"
        },
        {
            "type": "exercise",
            "question": "Create a list called fruits containing: apple, banana, cherry. Then add orange.",
            "hint": "fruits = [''apple'', ''banana'', ''cherry''] then use .append()"
        },
        {
            "type": "quiz",
            "question": "How do you check the length of a string named message?",
            "options": ["message.length", "len(message)", "message.size", "length(message)"],
            "answer": "len(message)"
        },
        {
            "type": "exercise",
            "question": "Convert the string ''42'' to an integer and add 8 to it",
            "hint": "Use int() to convert, then add"
        }
    ]',
    1,
    15
);

-- ============================================
-- LESSON 2: SQL - SELECT and WHERE Clauses (Beginner)
-- ============================================

INSERT INTO lessons (skill_name, title, content, practice_items, difficulty, estimated_minutes) VALUES (
    'SQL',
    'SELECT and WHERE Clauses',
    '# SQL: SELECT and WHERE Clauses\n\n## Introduction\n\nSQL (Structured Query Language) is used to communicate with databases. The **SELECT** statement is the most fundamental command - it retrieves data from tables.\n\n## Basic SELECT Syntax\n\n```sql\nSELECT column1, column2, ...\nFROM table_name;\n```\n\n### Select All Columns\n```sql\nSELECT * FROM employees;\n```\n`*` means "all columns" - useful for exploration but avoid in production.\n\n### Select Specific Columns\n```sql\nSELECT first_name, last_name, email\nFROM employees;\n```\nAlways specify only the columns you need - more efficient!\n\n## The WHERE Clause\n\nWHERE filters rows based on conditions:\n\n```sql\nSELECT column1, column2\nFROM table_name\nWHERE condition;\n```\n\n## Comparison Operators\n\n| Operator | Description | Example |\n|----------|-------------|----------|\n| `=` | Equal | `WHERE age = 25` |\n| `<>` or `!=` | Not equal | `WHERE status <> ''active''` |\n| `>` | Greater than | `WHERE salary > 50000` |\n| `<` | Less than | `WHERE quantity < 10` |\n| `>=` | Greater or equal | `WHERE rating >= 4` |\n| `<=` | Less or equal | `WHERE price <= 100` |\n\n## Logical Operators\n\n### AND - All conditions must be true\n```sql\nSELECT * FROM employees\nWHERE department = ''Sales''\nAND salary > 50000;\n```\n\n### OR - At least one condition must be true\n```sql\nSELECT * FROM products\nWHERE category = ''Electronics''\nOR category = ''Gadgets'';\n```\n\n### NOT - Negates the condition\n```sql\nSELECT * FROM orders\nWHERE NOT status = ''cancelled'';\n```\n\n## Pattern Matching with LIKE\n\n```sql\n-- Starts with ''J''\nSELECT * FROM employees\nWHERE first_name LIKE ''J%'';\n\n-- Contains ''son''\nSELECT * FROM employees\nWHERE last_name LIKE ''%son%'';\n\n-- Exactly 3 characters\nSELECT * FROM codes\nWHERE code LIKE ''___'';\n```\n\nWildcards:\n- `%` - Any sequence of characters\n- `_` - Any single character\n\n## IN Operator\n\nCheck if value matches any in a list:\n```sql\nSELECT * FROM products\nWHERE category IN (''Electronics'', ''Books'', ''Clothing'');\n```\n\nEquivalent to multiple OR conditions but cleaner.\n\n## BETWEEN Operator\n\nRange check (inclusive):\n```sql\nSELECT * FROM products\nWHERE price BETWEEN 10 AND 100;\n```\n\nSame as: `price >= 10 AND price <= 100`\n\n## IS NULL / IS NOT NULL\n\nCheck for missing values:\n```sql\n-- Find records without phone number\nSELECT * FROM customers\nWHERE phone IS NULL;\n\n-- Find records WITH phone number\nSELECT * FROM customers\nWHERE phone IS NOT NULL;\n```\n\n## ORDER BY - Sorting Results\n\n```sql\n-- Ascending (default)\nSELECT * FROM products\nORDER BY price ASC;\n\n-- Descending\nSELECT * FROM products\nORDER BY price DESC;\n\n-- Multiple columns\nSELECT * FROM employees\nORDER BY department ASC, salary DESC;\n```\n\n## LIMIT - Restrict Results\n\n```sql\n-- Get first 10 rows\nSELECT * FROM products\nLIMIT 10;\n\n-- Combine with ORDER for top N\nSELECT * FROM products\nORDER BY price DESC\nLIMIT 5;  -- Top 5 most expensive\n```\n\n## Putting It All Together\n\n```sql\nSELECT \n    first_name,\n    last_name,\n    email,\n    salary\nFROM employees\nWHERE department = ''Engineering''\nAND salary >= 75000\nAND hire_date >= ''2023-01-01''\nORDER BY salary DESC\nLIMIT 10;\n```\n\nThis query finds the top 10 highest-paid engineers hired in 2023 or later.\n\n## Best Practices\n\n1. **Specify columns** - Avoid `SELECT *` in production\n2. **Index columns used in WHERE** - For performance\n3. **Use parameterized queries** - Prevent SQL injection\n4. **Be specific with conditions** - Reduce result set early\n\n## Common Patterns\n\n### Pagination\n```sql\nSELECT * FROM products\nORDER BY id\nLIMIT 20 OFFSET 40;  -- Page 3 (items 41-60)\n```\n\n### Search with fallback\n```sql\nSELECT * FROM users\nWHERE email = ''user@example.com''\nOR username = ''user@example.com'';\n```\n\n### Date range\n```sql\nSELECT * FROM orders\nWHERE order_date >= ''2024-01-01''\nAND order_date < ''2025-01-01'';\n```',
    '[
        {
            "type": "exercise",
            "question": "Write a query to select all columns from the employees table where the department is ''Sales''",
            "hint": "SELECT * FROM employees WHERE department = ''Sales''"
        },
        {
            "type": "quiz",
            "question": "Which clause filters rows in a SQL query?",
            "options": ["FILTER", "WHERE", "HAVING", "CASE"],
            "answer": "WHERE"
        },
        {
            "type": "exercise",
            "question": "Write a query to find products priced between $50 and $200, sorted by price descending",
            "hint": "Use BETWEEN for the range and ORDER BY ... DESC for sorting"
        },
        {
            "type": "quiz",
            "question": "What does % mean in a LIKE pattern?",
            "options": ["Exactly one character", "Zero or more characters", "Any digit", "A literal percent sign"],
            "answer": "Zero or more characters"
        },
        {
            "type": "exercise",
            "question": "Find all customers whose name starts with ''A'' or ''M'' and who have placed orders (order_count > 0)",
            "hint": "Combine LIKE with IN or OR, and use > for the order count condition"
        }
    ]',
    1,
    20
);

-- ============================================
-- LESSON 3: React - Components and Props (Beginner)
-- ============================================

INSERT INTO lessons (skill_name, title, content, practice_items, difficulty, estimated_minutes) VALUES (
    'React',
    'Components and Props',
    '# React: Components and Props\n\n## What is a Component?\n\nA React component is a **reusable piece of UI** that encapsulates its own structure, behavior, and styling. Think of them like custom HTML elements.\n\n## Types of Components\n\n### Functional Components (Modern Approach)\n\n```jsx\n// A simple functional component\nfunction Welcome() {\n  return <h1>Hello, World!</h1>;\n}\n\n// Arrow function syntax\nconst Welcome = () => {\n  return <h1>Hello, World!</h1>;\n};\n```\n\n### Component Rules\n\n1. **Name starts with uppercase** - `Welcome` not `welcome`\n2. **Returns JSX** - HTML-like syntax\n3. **Single root element** - Wrap in one parent (or Fragment)\n4. **Can be nested** - Components inside components\n\n## Understanding Props\n\nProps (properties) are how you **pass data from parent to child** components.\n\n### Basic Props\n\n```jsx\n// Child component\nfunction Greeting(props) {\n  return <h1>Hello, {props.name}!</h1>;\n}\n\n// Parent component\nfunction App() {\n  return (\n    <div>\n      <Greeting name="Alice" />\n      <Greeting name="Bob" />\n    </div>\n  );\n}\n```\n\n### Destructuring Props (Recommended)\n\n```jsx\n// Cleaner: destructure props in the parameter\nfunction Greeting({ name, age }) {\n  return (\n    <div>\n      <h1>Hello, {name}!</h1>\n      <p>You are {age} years old.</p>\n    </div>\n  );\n}\n\n// Usage\n<Greeting name="Charlie" age={30} />\n```\n\n## Props Are Read-Only\n\n**Never modify props!** They are immutable.\n\n```jsx\n// ❌ WRONG - Don''t do this!\nfunction BadComponent({ count }) {\n  count = count + 1;  // Error!\n  return <p>{count}</p>;\n}\n\n// ✅ CORRECT - Use state instead\nfunction GoodComponent({ initialCount }) {\n  const [count, setCount] = useState(initialCount);\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      Count: {count}\n    </button>\n  );\n}\n```\n\n## Working with Children\n\nUse `children` prop to pass content between tags:\n\n```jsx\nfunction Card({ title, children }) {\n  return (\n    <div className="card">\n      <h2>{title}</h2>\n      <div className="card-body">\n        {children}\n      </div>\n    </div>\n  );\n}\n\n// Usage\n<Card title="Welcome">\n  <p>This content goes inside the card.</p>\n  <button>Click me</button>\n</Card>\n```\n\n## Default Props\n\nProvide fallback values when props aren''t provided:\n\n```jsx\nfunction Button({ label, color = "blue", size = "medium" }) {\n  return (\n    <button className={`btn btn-${color} btn-${size}`}>\n      {label || "Click me"}\n    </button>\n  );\n}\n\n// These are equivalent:\n<Button label="Submit" />\n<Button label="Submit" color="blue" size="medium" />\n```\n\n## Composing Components\n\nBuild complex UIs by combining simple components:\n\n```jsx\n// Simple components\nfunction Avatar({ src, alt }) {\n  return <img src={src} alt={alt} className="avatar" />;\n}\n\nfunction UserInfo({ name, role }) {\n  return (\n    <div className="user-info">\n      <h3>{name}</h3>\n      <span className="role">{role}</span>\n    </div>\n  );\n}\n\n// Combined component\nfunction UserCard({ avatar, name, role, bio }) {\n  return (\n    <div className="user-card">\n      <Avatar src={avatar} alt={name}''s avatar" />\n      <UserInfo name={name} role={role} />\n      <p className="bio">{bio}</p>\n    </div>\n  );\n}\n```\n\n## Conditional Rendering with Props\n\n```jsx\nfunction Message({ type, text }) {\n  if (type === "error") {\n    return <div className="error">{text}</div>;\n  }\n  \n  if (type === "success") {\n    return <div className="success">{text}</div>;\n  }\n  \n  return <div className="info">{text}</div>;\n}\n\n// Or using ternary:\nfunction Status({ isActive }) {\n  return (\n    <span className={isActive ? "status-active" : "status-inactive"}>\n      {isActive ? "Online" : "Offline"}\n    </span>\n  );\n}\n```\n\n## Rendering Lists\n\n```jsx\nfunction List({ items }) {\n  return (\n    <ul>\n      {items.map((item) => (\n        <li key={item.id}>{item.name}</li>\n      ))}\n    </ul>\n  );\n}\n\n// Usage\n<List items={[\n  { id: 1, name: "Apple" },\n  { id: 2, name: "Banana" },\n  { id: 3, name: "Cherry" }\n]} />\n```\n\n**Important:** Always provide a unique `key` prop when rendering lists!\n\n## Event Handlers as Props\n\n```jsx\nfunction Button({ onClick, children }) {\n  return (\n    <button onClick={onClick}>\n      {children}\n    </button>\n  );\n}\n\nfunction App() {\n  const handleClick = () => {\n    alert("Button clicked!");\n  };\n  \n  return <Button onClick={handleClick}>Click Me</Button>;\n}\n```\n\n## Best Practices\n\n1. **Keep components small** - One responsibility each\n2. **Use descriptive prop names** - `isActive` not `flag`\n3. **Destructure props** - Cleaner code\n4. **Set default values** - For optional props\n5. **Validate with PropTypes** - Catch bugs early\n\n## Common Patterns\n\n### Layout Component\n```jsx\nfunction Container({ children, maxWidth = "1200px" }) {\n  return (\n    <div style={{ maxWidth, margin: "0 auto", padding: "20px" }}>\n      {children}\n    </div>\n  );\n}\n```\n\n### Conditional Wrapper\n```jsx\nfunction LinkWrapper({ href, children }) {\n  if (href) {\n    return <a href={href}>{children}</a>;\n  }\n  return <>{children}</>;\n}\n```',
    '[
        {
            "type": "exercise",
            "question": "Create a Greeting component that accepts a ''name'' prop and renders ''Hello, [name]!''",
            "hint": "function Greeting({ name }) { return <h1>Hello, {name}!</h1>; }"
        },
        {
            "type": "quiz",
            "question": "How do you pass data from parent to child component?",
            "options": ["Using state", "Using props", "Using context", "Using events"],
            "answer": "Using props"
        },
        {
            "type": "exercise",
            "question": "Create a Card component with title (prop) and children (content), styled with a border and padding",
            "hint": "Use destructuring: function Card({ title, children }) { ... }"
        },
        {
            "type": "quiz",
            "question": "What must you include when rendering a list of components?",
            "options": ["id attribute", "key prop", "index property", "name attribute"],
            "answer": "key prop"
        },
        {
            "type": "exercise",
            "question": "Create a Button component with props: label (string), onClick (function), and variant (''primary'' or ''secondary'')",
            "hint": "Use the variant prop to conditionally apply different CSS classes"
        }
    ]',
    1,
    18
);

-- ============================================
-- LESSON 4: JavaScript - Functions and Scope (Beginner)
-- ============================================

INSERT INTO lessons (skill_name, title, content, practice_items, difficulty, estimated_minutes) VALUES (
    'JavaScript',
    'Functions and Scope',
    '# JavaScript: Functions and Scope\n\n## Introduction to Functions\n\nFunctions are **reusable blocks of code** that perform a specific task. They are one of the most fundamental building blocks in JavaScript.\n\n## Declaring Functions\n\n### Function Declaration\n```javascript\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("Alice")); // "Hello, Alice!"\n```\n\n### Function Expression\n```javascript\nconst greet = function(name) {\n  return `Hello, ${name}!`;\n};\n```\n\n### Arrow Functions (ES6+)\n```javascript\nconst greet = (name) => `Hello, ${name}!`;\n\n// Implicit return for single expressions\nconst add = (a, b) => a + b;\n\n// Multi-line arrow function\nconst calculate = (a, b) => {\n  const sum = a + b;\n  const product = a * b;\n  return { sum, product };\n};\n```\n\n## Parameters and Arguments\n\n```javascript\n// Default parameters\nfunction greet(name = "Guest") {\n  return `Hello, ${name}!`;\n}\n\ngreet();           // "Hello, Guest!"\ngreet("Bob");      // "Hello, Bob!"\n\n// Rest parameters\nfunction sum(...numbers) {\n  return numbers.reduce((total, n) => total + n, 0);\n}\n\nsum(1, 2, 3);      // 6\nsum(1, 2, 3, 4, 5); // 15\n```\n\n## Scope\n\nScope determines where variables are accessible.\n\n### Global Scope\n```javascript\nlet globalVar = "I''m global";\n\nfunction showGlobal() {\n  console.log(globalVar); // Accessible anywhere\n}\n```\n\n### Function/Local Scope\n```javascript\nfunction demoScope() {\n  let localVar = "I''m local";\n  console.log(localVar); // Works here\n}\n\nconsole.log(localVar); // Error! Not accessible outside\n```\n\n### Block Scope (let/const)\n```javascript\nif (true) {\n  let blockVar = "I''m block-scoped";\n  const BLOCK_CONST = "Me too";\n}\n\nconsole.log(blockVar); // Error!\n```\n\n## Closures\n\nA closure is a function that remembers its outer variables:\n\n```javascript\nfunction createCounter() {\n  let count = 0;\n  \n  return {\n    increment: () => ++count,\n    decrement: () => --count,\n    getCount: () => count\n  };\n}\n\nconst counter = createCounter();\ncounter.increment(); // 1\ncounter.increment(); // 2\nconsole.log(counter.getCount()); // 2\n```\n\n## Higher-Order Functions\n\nFunctions that take or return other functions:\n\n```javascript\n// Function that takes a function\nfunction operate(a, b, operation) {\n  return operation(a, b);\n}\n\noperate(5, 3, (a, b) => a + b); // 8\noperate(5, 3, (a, b) => a * b); // 15\n\n// Function that returns a function\nfunction multiplyBy(factor) {\n  return (number) => number * factor;\n}\n\nconst double = multiplyBy(2);\nconst triple = multiplyBy(3);\n\ndouble(5);  // 10\ntriple(5);  // 15\n```',
    '[
        {
            "type": "exercise",
            "question": "Write a function called ''calculateArea'' that takes width and height parameters and returns the area",
            "hint": "function calculateArea(width, height) { return width * height; }"
        },
        {
            "type": "quiz",
            "question": "What is a closure in JavaScript?",
            "options": ["A way to close browser tabs", "A function that remembers outer variables", "A type of loop", "An error handling mechanism"],
            "answer": "A function that remembers outer variables"
        },
        {
            "type": "exercise",
            "question": "Create an arrow function called ''isEven'' that returns true if a number is even",
            "hint": "const isEven = (n) => n % 2 === 0;"
        }
    ]',
    1,
    12
);


-- Create index for lesson lookups
CREATE INDEX IF NOT EXISTS idx_lessons_skill_difficulty ON lessons(skill_name, difficulty);
