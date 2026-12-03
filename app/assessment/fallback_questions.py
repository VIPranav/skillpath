"""Deterministic assessment questions.

These are used when the LLM providers are unavailable or when the question
bank is still empty. Every question uses one of the enum values supported by
the base schema so it can always be persisted.
"""

from typing import Any

Question = dict[str, Any]


def _q(
    question_type: str,
    question_text: str,
    correct_answer: str,
    explanation: str,
    skill_tag: str,
    options: list[str] | None = None,
) -> Question:
    return {
        "question_type": question_type,
        "question_text": question_text,
        "options": options,
        "correct_answer": correct_answer,
        "explanation": explanation,
        "skill_tag": skill_tag,
    }


_BANK: dict[str, list[Question]] = {
    "python": [
        _q(
            "multiple_choice",
            "Which keyword defines a function in Python?",
            "def",
            "Python uses the def keyword to define functions.",
            "Python",
            ["function", "def", "func", "define"],
        ),
        _q(
            "multiple_choice",
            "What is the output of type(3.14)?",
            "<class 'float'>",
            "Decimal numbers are represented by the float type in Python.",
            "Python",
            ["<class 'float'>", "<class 'int'>", "<class 'double'>", "<class 'decimal'>"],
        ),
        _q(
            "true_false",
            "Python lists are mutable.",
            "true",
            "Lists can be changed in place with append, remove, and item assignment.",
            "Python",
            ["true", "false"],
        ),
        _q(
            "fill_blank",
            "Complete the expression to get the length of a list named items: len(______)",
            "items",
            "len(items) returns the number of elements in the list.",
            "Python",
        ),
        _q(
            "multiple_choice",
            "Which statement handles exceptions in Python?",
            "try/except",
            "try/except catches errors raised inside the try block.",
            "Python",
            ["if/else", "try/except", "for/while", "switch/case"],
        ),
    ],
    "sql": [
        _q(
            "multiple_choice",
            "Which clause filters rows in a SQL query?",
            "WHERE",
            "WHERE keeps only rows that satisfy a condition.",
            "SQL",
            ["GROUP BY", "WHERE", "ORDER BY", "HAVING"],
        ),
        _q(
            "multiple_choice",
            "Which JOIN returns only rows with matching keys in both tables?",
            "INNER JOIN",
            "INNER JOIN returns the intersection of both tables.",
            "SQL",
            ["LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "FULL JOIN"],
        ),
        _q(
            "true_false",
            "An index can speed up read queries but adds write overhead.",
            "true",
            "Indexes speed up lookups but must be maintained on writes.",
            "SQL",
            ["true", "false"],
        ),
        _q(
            "fill_blank",
            "Use ______ to return the number of rows in a table.",
            "COUNT",
            "COUNT(*) or COUNT(column) aggregates row counts.",
            "SQL",
        ),
        _q(
            "multiple_choice",
            "Which keyword removes duplicate rows from a result?",
            "DISTINCT",
            "SELECT DISTINCT keeps one copy of each unique row.",
            "SQL",
            ["UNIQUE", "DISTINCT", "FILTER", "ONLY"],
        ),
    ],
    "javascript": [
        _q(
            "multiple_choice",
            "Which keyword declares a block-scoped variable that can be reassigned?",
            "let",
            "let is block scoped and can be reassigned; const cannot.",
            "JavaScript",
            ["var", "let", "const", "static"],
        ),
        _q(
            "multiple_choice",
            "What does === compare?",
            "Value and type",
            "Strict equality compares both value and type without coercion.",
            "JavaScript",
            ["Value only", "Type only", "Value and type", "Reference only"],
        ),
        _q(
            "true_false",
            "Array.prototype.map returns a new array.",
            "true",
            "map creates a new array with the returned values.",
            "JavaScript",
            ["true", "false"],
        ),
        _q(
            "fill_blank",
            "Use ______ to wait for a Promise inside an async function.",
            "await",
            "await pauses the async function until the Promise settles.",
            "JavaScript",
        ),
        _q(
            "multiple_choice",
            "Which method adds an item to the end of an array?",
            "push",
            "push mutates the array and appends one or more items.",
            "JavaScript",
            ["shift", "unshift", "push", "pop"],
        ),
    ],
    "react": [
        _q(
            "multiple_choice",
            "Which hook stores local component state?",
            "useState",
            "useState returns a state value and a setter function.",
            "React",
            ["useEffect", "useState", "useMemo", "useRef"],
        ),
        _q(
            "multiple_choice",
            "What should every item in a rendered list have?",
            "A stable key",
            "Keys help React match elements between renders.",
            "React",
            ["A random key", "A stable key", "An index only", "A ref"],
        ),
        _q(
            "true_false",
            "Props are read-only inside a component.",
            "true",
            "A component must not mutate its own props.",
            "React",
            ["true", "false"],
        ),
        _q(
            "fill_blank",
            "The ______ hook runs side effects after render.",
            "useEffect",
            "useEffect schedules side effects such as fetching data or subscriptions.",
            "React",
        ),
        _q(
            "multiple_choice",
            "How do you pass data from a parent to a child component?",
            "Props",
            "Props are the standard parent-to-child data channel.",
            "React",
            ["Props", "Global variables", "Only Redux", "localStorage"],
        ),
    ],
    "node": [
        _q(
            "multiple_choice",
            "Which module system uses require() in Node.js?",
            "CommonJS",
            "CommonJS loads modules synchronously with require().",
            "Node.js",
            ["ESM", "CommonJS", "AMD", "UMD"],
        ),
        _q(
            "multiple_choice",
            "Which framework is commonly used to build HTTP APIs on Node.js?",
            "Express",
            "Express is a minimal, widely used Node.js web framework.",
            "Node.js",
            ["Django", "Express", "Rails", "Laravel"],
        ),
        _q(
            "true_false",
            "Node.js runs JavaScript on a single main event-loop thread.",
            "true",
            "Node.js uses one event loop thread and offloads blocking work.",
            "Node.js",
            ["true", "false"],
        ),
        _q(
            "fill_blank",
            "The ______ object exposes environment variables in Node.js.",
            "process.env",
            "process.env reads environment variables at runtime.",
            "Node.js",
        ),
        _q(
            "multiple_choice",
            "Which file usually declares npm dependencies?",
            "package.json",
            "package.json stores metadata, scripts, and dependencies.",
            "Node.js",
            ["package.json", "node_modules", "index.html", ".env"],
        ),
    ],
    "html": [
        _q(
            "multiple_choice",
            "Which element creates a hyperlink?",
            "<a>",
            "The anchor element <a> links to another resource.",
            "HTML",
            ["<p>", "<a>", "<img>", "<div>"],
        ),
        _q(
            "multiple_choice",
            "Which attribute provides alternative text for an image?",
            "alt",
            "alt describes the image for accessibility and broken images.",
            "HTML",
            ["title", "alt", "src", "href"],
        ),
        _q(
            "true_false",
            "HTML describes structure while CSS describes presentation.",
            "true",
            "HTML provides semantic structure; CSS controls styling.",
            "HTML",
            ["true", "false"],
        ),
        _q(
            "fill_blank",
            "The ______ element contains the main content of a page.",
            "body",
            "The <body> element holds the visible document content.",
            "HTML",
        ),
        _q(
            "multiple_choice",
            "Which tag groups navigation links?",
            "<nav>",
            "nav is the semantic element for navigation blocks.",
            "HTML",
            ["<nav>", "<main>", "<aside>", "<section>"],
        ),
    ],
    "css": [
        _q(
            "multiple_choice",
            "Which property changes text color?",
            "color",
            "color sets the foreground text color.",
            "CSS",
            ["background", "color", "font-style", "border"],
        ),
        _q(
            "multiple_choice",
            "Which layout mode is best for one-dimensional rows or columns?",
            "Flexbox",
            "Flexbox distributes space along a single axis.",
            "CSS",
            ["Grid", "Flexbox", "Float", "Table"],
        ),
        _q(
            "true_false",
            "The box model includes margin, border, padding, and content.",
            "true",
            "Those four areas make up the CSS box model.",
            "CSS",
            ["true", "false"],
        ),
        _q(
            "fill_blank",
            "Use ______ to apply styles only below a given viewport width.",
            "media query",
            "Media queries adapt styles to viewport conditions.",
            "CSS",
        ),
        _q(
            "multiple_choice",
            "Which value creates a flexible grid track?",
            "1fr",
            "The fr unit distributes available space in a grid.",
            "CSS",
            ["1px", "1fr", "100%", "auto"],
        ),
    ],
}

_GENERIC = [
    _q(
        "multiple_choice",
        "What is the best first step when learning a new {topic} concept?",
        "Understand the core idea, then practise it",
        "Understanding before practice makes feedback more useful.",
        "{topic}",
        [
            "Memorize every detail immediately",
            "Understand the core idea, then practise it",
            "Skip fundamentals",
            "Only read headlines",
        ],
    ),
    _q(
        "true_false",
        "Deliberate practice with feedback is an effective way to improve {topic} skills.",
        "true",
        "Practice plus feedback is one of the strongest learning strategies.",
        "{topic}",
        ["true", "false"],
    ),
    _q(
        "multiple_choice",
        "Which activity best demonstrates practical {topic} ability?",
        "Building a small project",
        "Projects show applied understanding, not just recall.",
        "{topic}",
        [
            "Watching videos only",
            "Building a small project",
            "Reading definitions once",
            "Avoiding mistakes",
        ],
    ),
    _q(
        "fill_blank",
        "A useful habit when studying {topic} is to ______ what you learned.",
        "explain",
        "Explaining forces you to retrieve and organize knowledge.",
        "{topic}",
    ),
    _q(
        "multiple_choice",
        "What should you do when you get a {topic} question wrong?",
        "Review the explanation and retry a similar problem",
        "Error correction closes the gap faster than moving on.",
        "{topic}",
        [
            "Ignore it",
            "Review the explanation and retry a similar problem",
            "Memorize the answer only",
            "Stop studying",
        ],
    ),
]


def get_fallback_questions(topic: str, difficulty: int, count: int) -> list[Question]:
    """Return a topic-appropriate, schema-safe question set."""

    topic_key = (topic or "general").strip().lower()
    bank = None
    for key, questions in _BANK.items():
        if key in topic_key:
            bank = questions
            break

    if bank is None:
        bank = [
            {
                **question,
                "question_text": question["question_text"].format(topic=topic),
                "explanation": question["explanation"].format(topic=topic),
                "skill_tag": topic or "General",
                "options": [
                    option.format(topic=topic) for option in (question.get("options") or [])
                ] or None,
            }
            for question in _GENERIC
        ]

    questions = []
    for index in range(max(1, count)):
        base = dict(bank[index % len(bank)])
        base["difficulty"] = difficulty
        questions.append(base)
    return questions
