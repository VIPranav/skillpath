"""Deterministic lesson content used when the LLM is unavailable.

The lessons are intentionally concise but complete enough to demonstrate a
real learning flow: an explanation, a worked example, and practice items.
"""

from typing import Any

Lesson = dict[str, Any]


def _practice(topic: str) -> list[dict[str, Any]]:
    return [
        {
            "type": "quiz",
            "question": f"Which approach best builds durable {topic} skill?",
            "options": [
                "Memorizing syntax only",
                "Practising small examples and reviewing mistakes",
                "Reading one definition",
                "Skipping feedback",
            ],
            "answer": "Practising small examples and reviewing mistakes",
        },
        {
            "type": "exercise",
            "question": f"Write a short summary of the core {topic} idea in your own words.",
            "hint": "Explain it as if you were teaching a teammate.",
        },
        {
            "type": "quiz",
            "question": f"What should you do after a wrong {topic} answer?",
            "options": [
                "Move on immediately",
                "Review the explanation and retry",
                "Ignore the topic",
                "Memorize only the answer",
            ],
            "answer": "Review the explanation and retry",
        },
        {
            "type": "exercise",
            "question": f"Build one small {topic} example that solves a real problem you care about.",
            "hint": "Keep it under 30 lines or one screen.",
        },
    ]


_LESSONS: dict[str, dict[str, str]] = {
    "python": {
        "title": "Python Foundations",
        "content": """# Python Foundations

Python is a readable, general-purpose language. This lesson focuses on the ideas you will use in almost every project.

## Variables and types
```python
name = "Ada"          # str
age = 36              # int
height = 1.72         # float
is_engineer = True    # bool
```

## Control flow
```python
for number in range(1, 6):
    if number % 2 == 0:
        print(number, "is even")
    else:
        print(number, "is odd")
```

## Functions and collections
```python
def average(values):
    return sum(values) / len(values)

scores = [72, 88, 95]
print(average(scores))
```

## Practical habits
- Prefer clear names over comments that repeat the code.
- Handle expected errors with `try/except`.
- Break work into small functions you can test.
- Use list comprehensions for simple transformations, loops for complex logic.
""",
    },
    "sql": {
        "title": "SQL Query Essentials",
        "content": """# SQL Query Essentials

SQL lets you ask precise questions of relational data.

## Reading data
```sql
SELECT name, level
FROM skills
WHERE level >= 60
ORDER BY level DESC;
```

## Aggregating
```sql
SELECT skill_name, COUNT(*) AS learners
FROM user_skills
GROUP BY skill_name
HAVING COUNT(*) > 10;
```

## Combining tables
```sql
SELECT p.display_name, s.name, s.level
FROM profiles p
JOIN skills s ON s.user_id = p.id
WHERE p.goal_role = 'Full Stack Developer';
```

## Practical habits
- Select only the columns you need.
- Filter early with `WHERE`.
- Use indexes for columns used in joins and filters.
- Read the query plan when a query becomes slow.
""",
    },
    "javascript": {
        "title": "JavaScript Essentials",
        "content": """# JavaScript Essentials

JavaScript runs in browsers and on servers through Node.js.

## Values and functions
```javascript
const skills = ["Python", "SQL"];
let target = "Full Stack Developer";

function addSkill(skill) {
  if (!skills.includes(skill)) skills.push(skill);
  return skills;
}
```

## Array methods
```javascript
const levels = [20, 55, 80];
const strong = levels.filter((level) => level >= 60);
const doubled = levels.map((level) => level * 2);
const total = levels.reduce((sum, level) => sum + level, 0);
```

## Async work
```javascript
async function loadProfile(userId) {
  const response = await fetch(`/api/users/${userId}`);
  if (!response.ok) throw new Error("Profile request failed");
  return response.json();
}
```

## Practical habits
- Prefer `const`, then `let`; avoid `var`.
- Use `===` instead of `==`.
- Handle rejected promises with `try/catch`.
- Keep functions small and return early.
""",
    },
    "react": {
        "title": "React Components and State",
        "content": """# React Components and State

React builds interfaces from components that render from state and props.

## A component with state
```jsx
import { useState } from "react";

export function SkillCounter({ initial = 0 }) {
  const [count, setCount] = useState(initial);

  return (
    <button onClick={() => setCount((value) => value + 1)}>
      Practised {count} times
    </button>
  );
}
```

## Rendering lists
```jsx
function SkillList({ skills }) {
  return (
    <ul>
      {skills.map((skill) => (
        <li key={skill.id}>{skill.name}</li>
      ))}
    </ul>
  );
}
```

## Side effects
```jsx
useEffect(() => {
  const controller = new AbortController();
  fetch("/api/me", { signal: controller.signal })
    .then((response) => response.json())
    .then(setProfile);
  return () => controller.abort();
}, []);
```

## Practical habits
- Keep state as small as possible.
- Derive values during render instead of storing duplicates.
- Give every list item a stable `key`.
- Clean up subscriptions and requests in `useEffect`.
""",
    },
    "node": {
        "title": "Node.js APIs",
        "content": """# Node.js APIs

Node.js runs JavaScript outside the browser and is commonly used for APIs.

## A minimal HTTP server
```javascript
import express from "express";

const app = express();
app.use(express.json());

app.get("/health", (request, response) => {
  response.json({ status: "ok" });
});

app.post("/skills", (request, response) => {
  const { name, level = 0 } = request.body;
  if (!name) return response.status(400).json({ error: "name is required" });
  response.status(201).json({ name, level });
});

app.listen(3000);
```

## Async handlers
```javascript
app.get("/profile", async (request, response, next) => {
  try {
    const profile = await loadProfile(request.userId);
    response.json(profile);
  } catch (error) {
    next(error);
  }
});
```

## Practical habits
- Validate input at the boundary.
- Return the correct status code.
- Keep secrets in environment variables.
- Log errors with enough context to debug them.
""",
    },
    "html": {
        "title": "Semantic HTML",
        "content": """# Semantic HTML

HTML gives content structure and meaning.

```html
<header>
  <nav aria-label="Main navigation">
    <a href="/dashboard">Dashboard</a>
    <a href="/roadmap">Roadmap</a>
  </nav>
</header>

<main>
  <h1>Your learning plan</h1>
  <section aria-labelledby="gaps-heading">
    <h2 id="gaps-heading">Skill gaps</h2>
    <ul>
      <li>JavaScript</li>
      <li>React</li>
    </ul>
  </section>
</main>
```

## Practical habits
- Use headings in order (`h1` then `h2`).
- Label forms and images.
- Prefer semantic elements over generic `div`s.
- Test keyboard navigation.
""",
    },
    "css": {
        "title": "CSS Layout and Responsiveness",
        "content": """# CSS Layout and Responsiveness

CSS controls presentation, spacing, and responsive behaviour.

```css
.card {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid #e4e4e7;
  border-radius: 0.75rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

@media (max-width: 640px) {
  .card {
    flex-direction: column;
  }
}
```

## Practical habits
- Use flexbox for one axis, grid for two.
- Size with `rem` and `fr` where possible.
- Design mobile-first, then add breakpoints.
- Check colour contrast for accessibility.
""",
    },
}


def get_fallback_lesson(skill_name: str, difficulty: int) -> Lesson:
    key = (skill_name or "").strip().lower()
    match = None
    for candidate, lesson in _LESSONS.items():
        if candidate in key or key in candidate:
            match = lesson
            break

    if match is None:
        match = {
            "title": f"{skill_name} Foundations",
            "content": f"""# {skill_name} Foundations

This guided lesson covers the core ideas you need to make progress with **{skill_name}**.

## Start with the mental model
Write down what {skill_name} is for, what problems it solves, and where you have seen it used. Clear context makes every later detail easier to remember.

## Learn by doing
1. Pick one small, realistic example.
2. Build it slowly and predict the result before running it.
3. Change one thing at a time and observe what happens.
4. Explain the result to someone else in plain language.

## Review and repeat
Mistakes are useful data. After each attempt, note what you expected, what happened, and the smallest correction that fixes it. Revisit those notes after a day and again after a week.
""",
        }

    return {
        "title": f"{match['title']} (Level {difficulty})",
        "content": match["content"],
        "practice_items": _practice(skill_name),
        "difficulty": difficulty,
        "estimated_minutes": 15 + (difficulty - 1) * 5,
    }
