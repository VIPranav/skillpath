const MOCK_STORAGE_KEY = 'pathup_mock_state_v1';

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

const INITIAL_CATALOG = [
  {
    id: 'backend-engineer',
    type: 'career_path',
    title: 'Backend Engineer',
    target_role: 'Backend Engineer',
    category: 'Engineering',
    difficulty: 'Intermediate',
    estimated_hours: 48,
    xp_reward: 1200,
    emoji: '⚙️',
    description: 'Design resilient APIs, distributed services, databases, and scalable cloud backends.',
    skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'System Design', 'Redis'],
    popular_companies: ['Stripe', 'Datadog', 'Cloudflare', 'Shopify'],
  },
  {
    id: 'fullstack-developer',
    type: 'career_path',
    title: 'Full-Stack Developer',
    target_role: 'Full-Stack Developer',
    category: 'Engineering',
    difficulty: 'Beginner',
    estimated_hours: 54,
    xp_reward: 1350,
    emoji: '🚀',
    description: 'Ship end-to-end web apps with React, Tailwind, REST APIs, and modern databases.',
    skills: ['React', 'TypeScript', 'Node.js', 'SQL', 'REST APIs', 'Testing'],
    popular_companies: ['Vercel', 'Linear', 'Figma', 'Atlassian'],
  },
  {
    id: 'data-ml-engineer',
    type: 'career_path',
    title: 'AI & ML Engineer',
    target_role: 'AI & ML Engineer',
    category: 'Data & AI',
    difficulty: 'Advanced',
    estimated_hours: 60,
    xp_reward: 1600,
    emoji: '🤖',
    description: 'Build LLM pipelines, evaluation harnesses, vector search, and production ML models.',
    skills: ['Python', 'PyTorch', 'RAG & LLMs', 'SQL', 'Evaluation', 'Docker'],
    popular_companies: ['Anthropic', 'Google DeepMind', 'OpenAI', 'Scale AI'],
  },
  {
    id: 'data-analyst',
    type: 'career_path',
    title: 'Product Data Analyst',
    target_role: 'Product Data Analyst',
    category: 'Data & AI',
    difficulty: 'Beginner',
    estimated_hours: 34,
    xp_reward: 900,
    emoji: '📊',
    description: 'Turn messy product telemetry into crisp metrics, A/B test insights, and dashboards.',
    skills: ['SQL', 'Python', 'A/B Testing', 'Data Visualization', 'Product Metrics'],
    popular_companies: ['Spotify', 'Duolingo', 'Airbnb', 'Netflix'],
  },
  {
    id: 'cloud-devops',
    type: 'career_path',
    title: 'Cloud & DevOps Engineer',
    target_role: 'Cloud & DevOps Engineer',
    category: 'Infrastructure',
    difficulty: 'Intermediate',
    estimated_hours: 44,
    xp_reward: 1150,
    emoji: '☁️',
    description: 'Automate CI/CD pipelines, Kubernetes clusters, observability, and zero-downtime deploys.',
    skills: ['Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Linux', 'AWS'],
    popular_companies: ['HashiCorp', 'GitLab', 'Cloudflare', 'AWS'],
  },
  {
    id: 'skill-python',
    type: 'skill',
    title: 'Python Mastery',
    skill_name: 'Python',
    category: 'Languages',
    difficulty: 'Beginner',
    estimated_hours: 12,
    xp_reward: 350,
    emoji: '🐍',
    description: 'Master Pythonic data structures, async/await, typing, and clean idiomatic patterns.',
    skills: ['Python'],
    popular_companies: ['Stripe', 'Instagram', 'Dropbox'],
  },
  {
    id: 'skill-sql',
    type: 'skill',
    title: 'SQL & Query Tuning',
    skill_name: 'SQL',
    category: 'Databases',
    difficulty: 'Beginner',
    estimated_hours: 10,
    xp_reward: 320,
    emoji: '🗄️',
    description: 'Write fast joins, window functions, CTEs, and understand query plans and indexes.',
    skills: ['SQL', 'PostgreSQL'],
    popular_companies: ['Snowflake', 'Stripe', 'Airbnb'],
  },
  {
    id: 'skill-system-design',
    type: 'skill',
    title: 'System Design Essentials',
    skill_name: 'System Design',
    category: 'Architecture',
    difficulty: 'Intermediate',
    estimated_hours: 16,
    xp_reward: 500,
    emoji: '🏗️',
    description: 'Learn caching, queues, rate limiting, sharding, and idempotency for high-scale interviews.',
    skills: ['System Design', 'Redis'],
    popular_companies: ['Stripe', 'Uber', 'Meta'],
  },
];

const QUESTION_BANK = {
  Python: [
    {
      id: 'py-1',
      type: 'multiple_choice',
      skill: 'Python',
      prompt: 'Which Python data structure gives O(1) average lookup and preserves insertion order in Python 3.7+?',
      options: ['dict', 'list', 'tuple', 'deque'],
      correct_answer: 'dict',
      explanation: 'Python dictionaries use hash tables for O(1) average lookup and guarantee insertion order since Python 3.7.',
    },
    {
      id: 'py-2',
      type: 'fill_blank',
      skill: 'Python',
      prompt: 'Complete the FastAPI route decorator to handle HTTP POST requests:',
      template: '@app.___("/items")\nasync def create_item(): ...',
      hint: 'lowercase HTTP verb',
      correct_answer: 'post',
      explanation: 'FastAPI uses @app.post(...) to register an HTTP POST endpoint.',
    },
    {
      id: 'py-3',
      type: 'match_pairs',
      skill: 'Python',
      prompt: 'Match each Python keyword or built-in to its purpose:',
      pairs: [
        { left: 'async def', right: 'Defines a coroutine' },
        { left: 'yield', right: 'Produces generator values' },
        { left: 'with', right: 'Manages context cleanup' },
        { left: 'set()', right: 'Stores unique elements' },
      ],
      correct_answer: {
        'async def': 'Defines a coroutine',
        yield: 'Produces generator values',
        with: 'Manages context cleanup',
        'set()': 'Stores unique elements',
      },
      explanation: 'Understanding coroutines, generators, context managers, and sets is core to fluent Python.',
    },
    {
      id: 'py-4',
      type: 'order_steps',
      skill: 'Python',
      prompt: 'Arrange the steps to safely process a request in an async API endpoint:',
      items: [
        'Validate payload with Pydantic',
        'Authenticate user JWT',
        'Query database asynchronously',
        'Return structured JSON response',
      ],
      correct_answer: [
        'Authenticate user JWT',
        'Validate payload with Pydantic',
        'Query database asynchronously',
        'Return structured JSON response',
      ],
      explanation: 'Authenticate first, validate input next, run the async DB query, then return the response.',
    },
    {
      id: 'py-5',
      type: 'multiple_choice',
      skill: 'Python',
      prompt: 'What does `list(set([1, 2, 2, 3]))` evaluate to in length?',
      options: ['3', '4', '2', 'Raises TypeError'],
      correct_answer: '3',
      explanation: 'Converting a list to a set removes duplicates, leaving 3 unique elements: 1, 2, and 3.',
    },
  ],
  SQL: [
    {
      id: 'sql-1',
      type: 'multiple_choice',
      skill: 'SQL',
      prompt: 'Which SQL clause filters groups AFTER aggregation (like COUNT or SUM)?',
      options: ['HAVING', 'WHERE', 'ORDER BY', 'DISTINCT'],
      correct_answer: 'HAVING',
      explanation: 'WHERE filters individual rows before grouping; HAVING filters grouped aggregates.',
    },
    {
      id: 'sql-2',
      type: 'fill_blank',
      skill: 'SQL',
      prompt: 'Fill in the missing SQL keyword to combine matching rows from both tables:',
      template: 'SELECT u.name, o.total FROM users u ___ JOIN orders o ON u.id = o.user_id;',
      hint: 'Returns only matching rows',
      correct_answer: 'INNER',
      explanation: 'INNER JOIN returns rows where there is a match in both tables.',
    },
    {
      id: 'sql-3',
      type: 'match_pairs',
      skill: 'SQL',
      prompt: 'Match each SQL feature with what it improves or enables:',
      pairs: [
        { left: 'B-Tree Index', right: 'Speeds up WHERE & JOIN lookups' },
        { left: 'ROW_NUMBER()', right: 'Ranks rows within a partition' },
        { left: 'CTE (WITH)', right: 'Readable reusable subqueries' },
        { left: 'EXPLAIN ANALYZE', right: 'Inspects actual query execution plan' },
      ],
      correct_answer: {
        'B-Tree Index': 'Speeds up WHERE & JOIN lookups',
        'ROW_NUMBER()': 'Ranks rows within a partition',
        'CTE (WITH)': 'Readable reusable subqueries',
        'EXPLAIN ANALYZE': 'Inspects actual query execution plan',
      },
      explanation: 'These four tools form the backbone of production SQL engineering.',
    },
    {
      id: 'sql-4',
      type: 'order_steps',
      skill: 'SQL',
      prompt: 'Order the logical execution sequence of a SQL SELECT query:',
      items: ['SELECT', 'FROM / JOIN', 'WHERE', 'GROUP BY', 'ORDER BY'],
      correct_answer: ['FROM / JOIN', 'WHERE', 'GROUP BY', 'SELECT', 'ORDER BY'],
      explanation: 'SQL evaluates FROM/JOIN first, then WHERE, GROUP BY, SELECT, and finally ORDER BY.',
    },
  ],
  'System Design': [
    {
      id: 'sd-1',
      type: 'multiple_choice',
      skill: 'System Design',
      prompt: 'Why do payment APIs like Stripe require an Idempotency-Key header on POST requests?',
      options: [
        'To safely retry requests without double-charging',
        'To compress the JSON request body',
        'To bypass TLS encryption',
        'To replace database transactions',
      ],
      correct_answer: 'To safely retry requests without double-charging',
      explanation: 'Idempotency keys let servers recognize retried requests and return the original result instead of charging twice.',
    },
    {
      id: 'sd-2',
      type: 'fill_blank',
      skill: 'System Design',
      prompt: 'Complete the caching pattern name where the app checks cache first, then loads from DB on a miss:',
      template: 'Cache-___ pattern',
      hint: 'Starts with A',
      correct_answer: 'Aside',
      explanation: 'In the Cache-Aside pattern, the application reads cache first, queries DB on miss, and populates the cache.',
    },
    {
      id: 'sd-3',
      type: 'order_steps',
      skill: 'System Design',
      prompt: 'Arrange the request lifecycle behind a scalable API gateway:',
      items: [
        'Rate limiter checks token bucket',
        'Load balancer routes request',
        'Service checks Redis cache',
        'Database fallback & response',
      ],
      correct_answer: [
        'Load balancer routes request',
        'Rate limiter checks token bucket',
        'Service checks Redis cache',
        'Database fallback & response',
      ],
      explanation: 'Traffic hits the load balancer, gets rate-limited, checks cache, and falls back to DB if needed.',
    },
    {
      id: 'sd-4',
      type: 'match_pairs',
      skill: 'System Design',
      prompt: 'Match each distributed system component to its primary role:',
      pairs: [
        { left: 'Redis', right: 'In-memory sub-ms cache' },
        { left: 'Kafka / SQS', right: 'Async message queue' },
        { left: 'CDN', right: 'Edge static asset delivery' },
        { left: 'Read Replica', right: 'Scales read-heavy queries' },
      ],
      correct_answer: {
        Redis: 'In-memory sub-ms cache',
        'Kafka / SQS': 'Async message queue',
        CDN: 'Edge static asset delivery',
        'Read Replica': 'Scales read-heavy queries',
      },
      explanation: 'Knowing when to use caches, queues, CDNs, and replicas is key to system design.',
    },
  ],
};

function buildDefaultState() {
  return {
    profile: {
      id: 'demo-user-001',
      email: 'alex.rivera@pathup.dev',
      display_name: 'Alex Rivera',
      avatar_url: '',
      bio: 'CS grad building resilient backend systems and leveling up every day.',
      projects: [],
      slug: 'alex-rivera',
      goal_role: 'Backend Engineer',
      goal_company: 'Stripe',
      xp: 1240,
      streak: 7,
      streak_freeze: 2,
      hearts: 5,
      league: 'silver',
      daily_goal_target: 5,
      activities_today: 3,
      created_at: '2026-11-10T10:00:00Z',
      updated_at: new Date().toISOString(),
    },
    skills: [
      { id: 1, name: 'Python', category: 'Languages', level: 82, source: 'assessment' },
      { id: 2, name: 'SQL', category: 'Databases', level: 68, source: 'assessment' },
      { id: 3, name: 'FastAPI', category: 'Backend', level: 74, source: 'resume' },
      { id: 4, name: 'Docker', category: 'Infrastructure', level: 45, source: 'manual' },
      { id: 5, name: 'System Design', category: 'Architecture', level: 38, source: 'ai_suggested' },
      { id: 6, name: 'Redis', category: 'Databases', level: 25, source: 'ai_suggested' },
    ],
    certifications: [
      {
        id: 1,
        name: 'AWS Certified Cloud Practitioner',
        issuer: 'Amazon Web Services',
        issue_date: '2026-08-15',
        verification_status: 'verified',
      },
      {
        id: 2,
        name: 'PostgreSQL Performance Fundamentals',
        issuer: 'DataCamp',
        issue_date: '2026-10-02',
        verification_status: 'verified',
      },
    ],
    badges: [
      { id: 1, name: 'First Steps', description: 'Log in for the first time', icon: '👣', category: 'streak', earned: true, earned_at: '2026-11-10T10:00:00Z' },
      { id: 2, name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '🔥', category: 'streak', earned: true, earned_at: '2026-12-02T09:00:00Z' },
      { id: 3, name: 'Rising Star', description: 'Reach 500 XP', icon: '⭐', category: 'xp', earned: true, earned_at: '2026-11-22T14:30:00Z' },
      { id: 4, name: 'Skill Starter', description: 'Master your first skill (level 80+)', icon: '🎯', category: 'learning', earned: true, earned_at: '2026-11-28T16:15:00Z' },
      { id: 5, name: 'Goal Setter', description: 'Set your career goal', icon: '🧭', category: 'special', earned: true, earned_at: '2026-11-11T11:00:00Z' },
      { id: 6, name: 'High Achiever', description: 'Reach 2,000 XP', icon: '🏆', category: 'xp', earned: false },
      { id: 7, name: 'Perfectionist', description: 'Score 100% on a lesson or quiz', icon: '💯', category: 'special', earned: false },
      { id: 8, name: 'Multi-Skilled', description: 'Master 5 skills (level 80+)', icon: '🔧', category: 'learning', earned: false },
    ],
    roadmap: {
      id: 1,
      goal_role: 'Backend Engineer',
      goal_company: 'Stripe',
      version: 1,
      regenerated_at: '2026-12-03T09:00:00Z',
      steps: [
        {
          id: 101,
          order_index: 1,
          title: 'Pythonic Async & Typing',
          description: 'Clean async patterns, Pydantic models, and error handling.',
          skill_name: 'Python',
          estimated_hours: 3,
          status: 'completed',
          xp: 60,
          unit: 'Unit 1: Core Backend Foundations',
        },
        {
          id: 102,
          order_index: 2,
          title: 'REST APIs with FastAPI',
          description: 'Dependency injection, JWT middleware, and OpenAPI schemas.',
          skill_name: 'FastAPI',
          estimated_hours: 4,
          status: 'completed',
          xp: 60,
          unit: 'Unit 1: Core Backend Foundations',
        },
        {
          id: 103,
          order_index: 3,
          title: 'SQL Joins, CTEs & Indexing',
          description: 'Query planning with EXPLAIN ANALYZE and avoiding N+1 traps.',
          skill_name: 'SQL',
          estimated_hours: 4,
          status: 'active',
          xp: 75,
          unit: 'Unit 2: Data & Reliability',
        },
        {
          id: 104,
          order_index: 4,
          title: 'Idempotency & Payment Safety',
          description: 'Designing retry-safe endpoints and atomic ledger writes.',
          skill_name: 'System Design',
          estimated_hours: 5,
          status: 'locked',
          xp: 90,
          unit: 'Unit 2: Data & Reliability',
        },
        {
          id: 105,
          order_index: 5,
          title: 'Caching & Rate Limiting with Redis',
          description: 'Token buckets, cache-aside patterns, and TTL strategies.',
          skill_name: 'Redis',
          estimated_hours: 4,
          status: 'locked',
          xp: 80,
          unit: 'Unit 3: Scale & Production',
        },
        {
          id: 106,
          order_index: 6,
          title: 'Containers & Zero-Downtime Deploys',
          description: 'Multi-stage Dockerfiles, health checks, and CI/CD pipelines.',
          skill_name: 'Docker',
          estimated_hours: 4,
          status: 'locked',
          xp: 85,
          unit: 'Unit 3: Scale & Production',
        },
      ],
    },
    notifications: [
      {
        id: 1,
        type: 'streak',
        title: '7-Day Streak Flame!',
        message: 'You hit a 7-day learning streak! Keep going to unlock Gold League.',
        read: false,
        action_url: '/learn',
        created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      },
      {
        id: 2,
        type: 'roadmap',
        title: 'Roadmap Tuned for Stripe',
        message: 'Added "Idempotency & Payment Safety" based on Stripe Backend requirements.',
        read: false,
        action_url: '/roadmap',
        created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      },
      {
        id: 3,
        type: 'badge',
        title: 'Badge Earned: Week Warrior',
        message: 'Maintained a 7-day streak on PathUp.',
        read: true,
        action_url: '/profile',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      },
    ],
    agentLogs: [
      {
        id: 1,
        agent_name: 'job_researcher',
        action: 'analyzed_role_requirements',
        reasoning: 'Parsed Stripe Backend Engineer job postings: prioritized idempotent APIs, PostgreSQL transactions, and Redis rate limiting.',
        created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        metadata: { company: 'Stripe', role: 'Backend Engineer', skills_identified: 6 },
      },
      {
        id: 2,
        agent_name: 'roadmap_planner',
        action: 'sequenced_learning_path',
        reasoning: 'Placed SQL Indexing before System Design because user scored 68% in SQL and Stripe emphasizes transactional integrity.',
        created_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
        metadata: { steps: 6, active_step: 'SQL Joins, CTEs & Indexing' },
      },
      {
        id: 3,
        agent_name: 'assessment_coach',
        action: 'calibrated_difficulty',
        reasoning: 'Increased Python challenge difficulty after 82% placement score; recommended focusing on async concurrency next.',
        created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
        metadata: { skill: 'Python', score: 82 },
      },
      {
        id: 4,
        agent_name: 'gamification',
        action: 'awarded_streak_badge',
        reasoning: 'Detected 7 consecutive active days; awarded Week Warrior badge and +25 bonus XP.',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        metadata: { badge: 'Week Warrior', streak: 7 },
      },
    ],
    mentorHistory: [
      {
        id: 'm-1',
        role: 'assistant',
        content:
          "Hey Alex! I'm Pip, your PathUp AI Mentor. You're 68% matched for **Backend Engineer @ Stripe** — tackling **SQL Indexing** and **Idempotency** next will boost your match past 80%. What should we dive into?",
        created_at: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
      },
    ],
    matchCache: {
      'Stripe|Backend Engineer': {
        role: 'Backend Engineer',
        company: 'Stripe',
        percent: 68,
        matched: [
          { name: 'Python', level: 82, required: 75 },
          { name: 'FastAPI', level: 74, required: 70 },
          { name: 'SQL', level: 68, required: 80 },
        ],
        missing: [
          { name: 'System Design', current: 38, required: 75, gap: 37, lesson_skill: 'System Design' },
          { name: 'Redis', current: 25, required: 65, gap: 40, lesson_skill: 'System Design' },
          { name: 'Docker', current: 45, required: 70, gap: 25, lesson_skill: 'Python' },
        ],
        breakdown: [
          { category: 'Backend APIs & Languages', score: 80 },
          { category: 'Databases & Transactions', score: 68 },
          { category: 'Distributed Systems', score: 42 },
          { category: 'DevOps & Reliability', score: 50 },
        ],
        sources: [
          { title: 'Stripe University Grad — Backend Engineer', url: 'https://stripe.com/jobs', snippet: 'Build reliable payment APIs with strong SQL consistency, idempotency keys, and observability.' },
          { title: 'Stripe Engineering Blog: Designing Idempotent APIs', url: 'https://stripe.com/blog', snippet: 'Safe retries, atomic state machines, and Redis-backed rate limiting at scale.' },
        ],
      },
    },
    assessments: {},
    interviews: {},
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return buildDefaultState();
}

function saveState(state) {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('pathup:state-updated'));
}

export function resetMockState() {
  const fresh = buildDefaultState();
  saveState(fresh);
  return fresh;
}

function computeLeague(xp) {
  if (xp >= 10000) return 'diamond';
  if (xp >= 5000) return 'platinum';
  if (xp >= 2000) return 'gold';
  if (xp >= 500) return 'silver';
  return 'bronze';
}

function getTargetCertifications(goalRole) {
  const roleLower = (goalRole || '').toLowerCase();
  if (roleLower.includes('cloud') || roleLower.includes('devops')) return ['Certified Kubernetes Administrator (CKA)'];
  if (roleLower.includes('data') || roleLower.includes('ml') || roleLower.includes('ai')) return ['Google Professional Data Engineer'];
  if (roleLower.includes('front') || roleLower.includes('full')) return ['AWS Certified Developer - Associate'];
  return ['AWS Certified Solutions Architect - Associate'];
}

function generateRoadmapForGoal(goalRole, goalCompany, skills, certifications = []) {
  const roleLower = (goalRole || 'Software Engineer').toLowerCase();
  const isData = roleLower.includes('data') || roleLower.includes('ml') || roleLower.includes('ai');
  const isFullstack = roleLower.includes('full') || roleLower.includes('front');

  const templates = isData
    ? [
        { title: 'Python Data Manipulation', skill_name: 'Python', unit: 'Unit 1: Foundations', hours: 4, xp: 60 },
        { title: 'SQL Window Functions & CTEs', skill_name: 'SQL', unit: 'Unit 1: Foundations', hours: 4, xp: 70 },
        { title: 'Experimentation & A/B Metrics', skill_name: 'Python', unit: 'Unit 2: Applied ML & Analytics', hours: 5, xp: 80 },
        { title: 'RAG & LLM Evaluation Loops', skill_name: 'System Design', unit: 'Unit 2: Applied ML & Analytics', hours: 6, xp: 95 },
        { title: 'Feature Pipelines & Caching', skill_name: 'System Design', unit: 'Unit 3: Production Scale', hours: 5, xp: 90 },
      ]
    : isFullstack
    ? [
        { title: 'Modern React & State Patterns', skill_name: 'Python', unit: 'Unit 1: Frontend Craft', hours: 4, xp: 60 },
        { title: 'Accessible Tailwind Design Systems', skill_name: 'Python', unit: 'Unit 1: Frontend Craft', hours: 3, xp: 60 },
        { title: 'REST & Auth API Integration', skill_name: 'SQL', unit: 'Unit 2: Full-Stack Glue', hours: 4, xp: 75 },
        { title: 'SQL Schema & Query Tuning', skill_name: 'SQL', unit: 'Unit 2: Full-Stack Glue', hours: 4, xp: 80 },
        { title: 'Caching, Queues & Edge Deploys', skill_name: 'System Design', unit: 'Unit 3: Production Scale', hours: 5, xp: 90 },
      ]
    : [
        { title: 'Pythonic Async & Typing', skill_name: 'Python', unit: 'Unit 1: Core Backend Foundations', hours: 3, xp: 60 },
        { title: 'REST APIs & Auth Middleware', skill_name: 'Python', unit: 'Unit 1: Core Backend Foundations', hours: 4, xp: 65 },
        { title: 'SQL Joins, CTEs & Indexing', skill_name: 'SQL', unit: 'Unit 2: Data & Reliability', hours: 4, xp: 75 },
        { title: `${goalCompany || 'Production'} Idempotency & Fault Tolerance`, skill_name: 'System Design', unit: 'Unit 2: Data & Reliability', hours: 5, xp: 90 },
        { title: 'Redis Rate Limiting & Caching', skill_name: 'System Design', unit: 'Unit 3: Scale & Production', hours: 4, xp: 85 },
      ];

  const skillMap = Object.fromEntries((skills || []).map((s) => [s.name.toLowerCase(), s.level]));
  const ownedCertifications = (certifications || []).map((cert) => (cert.name || '').toLowerCase());
  const missingCertifications = getTargetCertifications(goalRole).filter(
    (cert) => !ownedCertifications.includes(cert.toLowerCase()),
  );
  if (missingCertifications.length) {
    templates.push({
      title: `Prepare for ${missingCertifications[0]}`,
      skill_name: 'Certification',
      unit: 'Credential preparation',
      hours: 8,
      xp: 100,
      tasks: [
        `Review the official ${missingCertifications[0]} exam objectives`,
        `Complete a ${goalCompany || 'target-company'} focused practice project`,
        'Take a timed practice exam and review missed topics',
      ],
    });
  }
  let activeAssigned = false;

  return templates.map((tpl, idx) => {
    const level = skillMap[tpl.skill_name.toLowerCase()] || 0;
    let status = 'locked';
    if (idx === 0 && level >= 80) {
      status = 'completed';
    } else if (!activeAssigned) {
      status = 'active';
      activeAssigned = true;
    }
    return {
      id: Date.now() + idx,
      order_index: idx + 1,
      title: tpl.title,
      description: `Targeted practice for ${goalRole}${goalCompany ? ` at ${goalCompany}` : ''}.`,
      skill_name: tpl.skill_name,
      estimated_hours: tpl.hours,
      status,
      xp: tpl.xp,
      unit: tpl.unit,
      tasks: tpl.tasks || [
        `Review core ${tpl.skill_name} concepts`,
        `Build a practical ${tpl.skill_name} exercise${goalCompany ? ` relevant to ${goalCompany}` : ''}`,
        `Record remaining ${tpl.skill_name} questions and revisit weak areas`,
      ],
    };
  });
}

export const mockApi = {
  async health() {
    await delay(80);
    return { status: 'healthy', app_name: 'PathUp', mode: 'mock' };
  },

  async getMe() {
    await delay();
    return loadState().profile;
  },

  async updateProfile(data) {
    await delay();
    const state = loadState();
    state.profile = { ...state.profile, ...data, updated_at: new Date().toISOString() };
    saveState(state);
    return state.profile;
  },

  async setGoal(payload) {
    await delay(280);
    const state = loadState();
    const target_role = payload.target_role || payload.goal_role || 'Backend Engineer';
    const company = payload.company ?? payload.goal_company ?? null;

    state.profile.goal_role = target_role;
    state.profile.goal_company = company;
    state.profile.updated_at = new Date().toISOString();

    state.roadmap = {
      ...state.roadmap,
      goal_role: target_role,
      goal_company: company,
      version: (state.roadmap.version || 1) + 1,
      regenerated_at: new Date().toISOString(),
      steps: generateRoadmapForGoal(target_role, company, state.skills),
    };

    state.agentLogs.unshift({
      id: Date.now(),
      agent_name: 'goal_tracker',
      action: 'goal_updated_and_roadmap_rebuilt',
      reasoning: `Set target role to ${target_role}${company ? ` at ${company}` : ''} and regenerated ${state.roadmap.steps.length} personalized roadmap milestones.`,
      created_at: new Date().toISOString(),
      metadata: { target_role, company },
    });

    saveState(state);
    return state.profile;
  },

  async uploadResume(file) {
    await delay(450);
    const state = loadState();
    const extracted = ['Python', 'SQL', 'FastAPI', 'Git', 'Docker'];
    extracted.forEach((skillName) => {
      if (!state.skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) {
        state.skills.push({ id: Date.now() + Math.random(), name: skillName, category: 'Resume', level: 55, source: 'resume' });
      }
    });
    state.agentLogs.unshift({
      id: Date.now(),
      agent_name: 'resume_parser',
      action: 'resume_processed',
      reasoning: `Extracted ${extracted.length} technical skills from "${file?.name || 'resume.pdf'}" and synced skill baseline.`,
      created_at: new Date().toISOString(),
      metadata: { filename: file?.name || 'resume.pdf', skills_found: extracted },
    });
    saveState(state);
    return {
      message: 'Resume processed successfully',
      skills_extracted: extracted,
      suggested_role: state.profile.goal_role || 'Backend Engineer',
      experience_summary: 'Strong Python & API foundation with room to level up distributed systems and caching.',
    };
  },

  async getSkills() {
    await delay();
    return loadState().skills;
  },

  async addSkill(skill) {
    await delay();
    const state = loadState();
    const created = {
      id: Date.now(),
      name: skill.name,
      category: skill.category || 'General',
      level: skill.level ?? 40,
      source: skill.source || 'manual',
    };
    state.skills.push(created);
    saveState(state);
    return created;
  },

  async getCertifications() {
    await delay();
    return loadState().certifications;
  },

  async addCertification(cert) {
    await delay();
    const state = loadState();
    const created = {
      id: Date.now(),
      ...cert,
      verification_status: 'verified',
    };
    state.certifications.unshift(created);
    saveState(state);
    return created;
  },

  async getCatalog({ q = '', category = 'All', type = 'all' } = {}) {
    await delay();
    return INITIAL_CATALOG.filter((item) => {
      const matchType = type === 'all' || (type === 'career' ? item.type === 'career_path' : item.type === type);
      const matchCat = category === 'All' || item.category === category;
      const needle = q.trim().toLowerCase();
      const matchSearch =
        !needle ||
        item.title.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.skills.some((s) => s.toLowerCase().includes(needle));
      return matchType && matchCat && matchSearch;
    }).map((item) => ({ ...item, type: item.type === 'career_path' ? 'career' : item.type }));
  },

  async getCatalogItem(id) {
    await delay();
    const found = INITIAL_CATALOG.find((item) => item.id === id);
    if (!found) throw new Error('Catalog item not found');
    return found;
  },

  async startAssessment({ topic = 'Python' } = {}) {
    await delay(260);
    const state = loadState();
    const key = Object.keys(QUESTION_BANK).find((k) => k.toLowerCase() === topic.toLowerCase()) || 'Python';
    const questions = QUESTION_BANK[key];
    const id = `assess-${Date.now()}`;
    state.assessments[id] = {
      id,
      topic: key,
      questions,
      answers: {},
      started_at: new Date().toISOString(),
    };
    saveState(state);
    return {
      assessment_id: id,
      topic: key,
      questions,
    };
  },

  async answerAssessment({ assessment_id, question_id, answer }) {
    await delay(160);
    const state = loadState();
    const assess = state.assessments[assessment_id];
    const allQs = Object.values(QUESTION_BANK).flat();
    const q = (assess?.questions || allQs).find((item) => String(item.id) === String(question_id));
    if (!q) throw new Error('Question not found');

    let isCorrect = false;
    if (q.type === 'match_pairs') {
      isCorrect =
        answer &&
        typeof answer === 'object' &&
        Object.entries(q.correct_answer).every(([k, v]) => answer[k] === v);
    } else if (q.type === 'order_steps') {
      isCorrect =
        Array.isArray(answer) &&
        answer.length === q.correct_answer.length &&
        answer.every((val, idx) => val === q.correct_answer[idx]);
    } else {
      isCorrect = String(answer || '').trim().toLowerCase() === String(q.correct_answer).trim().toLowerCase();
    }

    if (assess) {
      assess.answers[question_id] = { answer, is_correct: isCorrect };
      saveState(state);
    }

    return {
      question_id,
      is_correct: isCorrect,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
      xp_earned: isCorrect ? 15 : 0,
    };
  },

  async getAssessmentResult(id) {
    await delay();
    const state = loadState();
    const assess = state.assessments[id];
    if (!assess) {
      return {
        assessment_id: id,
        topic: 'Python',
        score: 4,
        total_questions: 5,
        percentage: 80,
        xp_gained: 85,
        skill_level: 80,
        recommendation: 'Great command of fundamentals! Jump into SQL Indexing next.',
      };
    }
    const entries = Object.values(assess.answers);
    const correct = entries.filter((e) => e.is_correct).length;
    const total = assess.questions.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const xpGained = correct * 15 + 25;

    state.profile.xp += xpGained;
    state.profile.league = computeLeague(state.profile.xp);
    const existingSkill = state.skills.find((s) => s.name.toLowerCase() === assess.topic.toLowerCase());
    if (existingSkill) {
      existingSkill.level = Math.max(existingSkill.level, pct);
    } else {
      state.skills.push({ id: Date.now(), name: assess.topic, category: 'Assessment', level: pct, source: 'assessment' });
    }
    saveState(state);

    return {
      assessment_id: id,
      topic: assess.topic,
      score: correct,
      total_questions: total,
      percentage: pct,
      xp_gained: xpGained,
      skill_level: pct,
      recommendation: pct >= 75 ? `Strong ${assess.topic} skills! Your roadmap unlocked the next unit.` : `Let's reinforce ${assess.topic} with a quick interactive lesson.`,
    };
  },

  async getNextLesson(skill = '') {
    await delay();
    const state = loadState();
    const activeStep = state.roadmap.steps.find((s) => s.status === 'active') || state.roadmap.steps[0];
    const targetSkill = skill || activeStep?.skill_name || 'SQL';
    const key = Object.keys(QUESTION_BANK).find((k) => k.toLowerCase() === targetSkill.toLowerCase()) || 'SQL';
    const questions = QUESTION_BANK[key];

    return {
      lesson_id: activeStep?.id || 103,
      title: activeStep?.title || `${key} Interactive Practice`,
      skill: key,
      estimated_minutes: 6,
      xp_reward: 65,
      questions,
    };
  },

  async submitGame({ game_type = 'lesson', skill = 'SQL', results = [] } = {}) {
    await delay(280);
    const state = loadState();
    const correctCount = results.filter((r) => r.is_correct).length;
    const wrongCount = results.length - correctCount;
    const baseXp = game_type === 'speed_round' ? correctCount * 15 + 20 : correctCount * 12 + 30;
    const xp_gained = Math.max(15, baseXp);

    state.profile.xp += xp_gained;
    state.profile.league = computeLeague(state.profile.xp);
    state.profile.activities_today = Math.min(state.profile.daily_goal_target, (state.profile.activities_today || 0) + 1);
    if (state.profile.streak === 0) state.profile.streak = 1;

    if (wrongCount > 0) {
      state.profile.hearts = Math.max(1, state.profile.hearts - Math.min(wrongCount, 2));
    }

    const skillObj = state.skills.find((s) => s.name.toLowerCase() === skill.toLowerCase());
    if (skillObj) {
      skillObj.level = Math.min(100, skillObj.level + Math.max(4, correctCount * 3));
    } else {
      state.skills.push({ id: Date.now(), name: skill, category: 'Practice', level: 45, source: 'assessment' });
    }

    // Advance roadmap active node if lesson passed
    if (correctCount >= Math.ceil(results.length * 0.5)) {
      const activeIdx = state.roadmap.steps.findIndex((s) => s.status === 'active');
      if (activeIdx !== -1) {
        state.roadmap.steps[activeIdx].status = 'completed';
        if (state.roadmap.steps[activeIdx + 1]) {
          state.roadmap.steps[activeIdx + 1].status = 'active';
        }
      }
    }

    const new_badges = [];
    if (results.length > 0 && wrongCount === 0) {
      const perf = state.badges.find((b) => b.name === 'Perfectionist');
      if (perf && !perf.earned) {
        perf.earned = true;
        perf.earned_at = new Date().toISOString();
        new_badges.push(perf);
      }
    }
    if (state.profile.xp >= 2000) {
      const high = state.badges.find((b) => b.name === 'High Achiever');
      if (high && !high.earned) {
        high.earned = true;
        high.earned_at = new Date().toISOString();
        new_badges.push(high);
      }
    }

    state.agentLogs.unshift({
      id: Date.now(),
      agent_name: 'gamification',
      action: 'lesson_completed',
      reasoning: `Completed ${game_type} on ${skill} (${correctCount}/${results.length} correct). Awarded +${xp_gained} XP and updated skill mastery.`,
      created_at: new Date().toISOString(),
      metadata: { skill, xp_gained, correctCount, total: results.length },
    });

    saveState(state);
    return {
      xp_gained,
      hearts: state.profile.hearts,
      streak: state.profile.streak,
      total_xp: state.profile.xp,
      new_badges,
    };
  },

  async getRoadmap() {
    await delay();
    return loadState().roadmap;
  },

  async regenerateRoadmap() {
    await delay(420);
    const state = loadState();
    const goalRole = state.profile.goal_role || 'Backend Engineer';
    const goalCompany = state.profile.goal_company || '';
    const match = await this.researchJob({ company: goalCompany || 'Any company', role: goalRole });
    const targetCertifications = getTargetCertifications(goalRole);
    const ownedCertifications = state.certifications.map((cert) => cert.name);
    const certifiedCount = targetCertifications.filter((cert) => ownedCertifications.some((owned) => owned.toLowerCase() === cert.toLowerCase())).length;
    const certificationReadiness = targetCertifications.length ? (certifiedCount / targetCertifications.length) * 100 : 100;
    const targetSkills = [...(match.matched || []), ...(match.missing || [])].map((skill) => ({
      name: skill.name,
      required: skill.required || null,
    }));
    state.roadmap = {
      ...state.roadmap,
      version: (state.roadmap.version || 1) + 1,
      regenerated_at: new Date().toISOString(),
      current_state: {
        skills: state.skills.map(({ name, level }) => ({ name, level })),
        certifications: ownedCertifications,
      },
      target_state: {
        skills: targetSkills,
        certifications: targetCertifications,
      },
      readiness_score: Math.round(match.percent * 0.9 + certificationReadiness * 0.1),
      steps: generateRoadmapForGoal(goalRole, goalCompany, state.skills, state.certifications),
    };
    state.agentLogs.unshift({
      id: Date.now(),
      agent_name: 'roadmap_planner',
      action: 'roadmap_regenerated',
      reasoning: `Re-evaluated skill levels and target (${state.profile.goal_role}) to build Roadmap v${state.roadmap.version}.`,
      created_at: new Date().toISOString(),
      metadata: { version: state.roadmap.version },
    });
    saveState(state);
    return state.roadmap;
  },

  async updateRoadmapStepTasks(stepId, tasks) {
    await delay(120);
    const state = loadState();
    const step = state.roadmap.steps.find((item) => String(item.id) === String(stepId));
    if (!step) throw new Error('Roadmap step not found');
    step.tasks = tasks;
    saveState(state);
    return { tasks: step.tasks };
  },

  async researchJob({ company, role }) {
    await delay(500);
    const state = loadState();
    const key = `${company}|${role}`;
    const skillMap = Object.fromEntries(state.skills.map((s) => [s.name.toLowerCase(), s.level]));

    const roleLower = role.toLowerCase();
    const required = roleLower.includes('data') || roleLower.includes('ml')
      ? [
          { name: 'Python', req: 80 },
          { name: 'SQL', req: 80 },
          { name: 'PyTorch', req: 70 },
          { name: 'RAG & LLMs', req: 70 },
          { name: 'System Design', req: 65 },
        ]
      : roleLower.includes('front') || roleLower.includes('full')
      ? [
          { name: 'React', req: 80 },
          { name: 'TypeScript', req: 75 },
          { name: 'SQL', req: 65 },
          { name: 'Python', req: 70 },
          { name: 'System Design', req: 65 },
        ]
      : [
          { name: 'Python', req: 75 },
          { name: 'FastAPI', req: 70 },
          { name: 'SQL', req: 80 },
          { name: 'System Design', req: 75 },
          { name: 'Docker', req: 70 },
        ];

    const matched = [];
    const missing = [];
    let totalScore = 0;

    required.forEach((r) => {
      const level = skillMap[r.name.toLowerCase()] || 20;
      totalScore += Math.min(100, Math.round((level / r.req) * 100));
      if (level >= r.req - 12) {
        matched.push({ name: r.name, level, required: r.req });
      } else {
        missing.push({
          name: r.name,
          current: level,
          required: r.req,
          gap: r.req - level,
          lesson_skill: QUESTION_BANK[r.name] ? r.name : 'System Design',
        });
      }
    });

    const requiredCertifications = getTargetCertifications(role);
    const ownedCertifications = state.certifications.map((certification) => certification.name.toLowerCase());
    const matchedCertifications = requiredCertifications
      .filter((certification) => ownedCertifications.includes(certification.toLowerCase()))
      .map((name) => ({ name, skill: name, status: 'have', source: 'certification', importance: 'certification' }));
    const missingCertifications = requiredCertifications
      .filter((certification) => !ownedCertifications.includes(certification.toLowerCase()))
      .map((name) => ({ name, skill: name, status: 'missing', importance: 'certification' }));
    const skillPercent = totalScore / required.length;
    const certificationPercent = requiredCertifications.length
      ? (matchedCertifications.length / requiredCertifications.length) * 100
      : 100;
    const percent = Math.round(skillPercent * 0.9 + certificationPercent * 0.1);
    const result = {
      role,
      company,
      percent,
      matched: [...matched, ...matchedCertifications],
      missing: [...missing, ...missingCertifications],
      breakdown: [
        { category: 'Core Engineering', score: Math.min(95, percent + 10) },
        { category: 'Data & Persistence', score: Math.max(40, percent - 4) },
        { category: 'Architecture & Scale', score: Math.max(32, percent - 18) },
        { category: 'Tooling & Production', score: Math.max(45, percent - 8) },
      ],
      sources: [
        {
          title: `${company} Careers — ${role}`,
          url: `https://www.google.com/search?q=${encodeURIComponent(`${company} ${role} jobs`)}`,
          snippet: `${company} looks for engineers fluent in ${required.map((r) => r.name).join(', ')} with strong production ownership.`,
        },
        {
          title: `${company} Engineering Culture & Technical Interview Guide`,
          url: `https://www.google.com/search?q=${encodeURIComponent(`${company} engineering blog`)}`,
          snippet: `Emphasis on practical problem solving, clean API contracts, and measurable reliability.`,
        },
      ],
    };

    state.matchCache[key] = result;
    state.agentLogs.unshift({
      id: Date.now(),
      agent_name: 'job_researcher',
      action: 'researched_company_role',
      reasoning: `Analyzed ${company} ${role} requirements and computed ${percent}% readiness (${missing.length} skill gaps flagged).`,
      created_at: new Date().toISOString(),
      metadata: { company, role, percent },
    });
    saveState(state);
    return result;
  },

  async getMatch({ role, company } = {}) {
    await delay();
    const state = loadState();
    const r = role || state.profile.goal_role || 'Backend Engineer';
    const c = company || state.profile.goal_company || 'Stripe';
    const key = `${c}|${r}`;
    if (state.matchCache[key]) return state.matchCache[key];
    return this.researchJob({ company: c, role: r });
  },

  async streamMentorChat({ message }, { onToken, onDone } = {}) {
    const state = loadState();
    state.mentorHistory.push({
      id: `u-${Date.now()}`,
      role: 'user',
      content: message,
      created_at: new Date().toISOString(),
    });

    const goal = state.profile.goal_role || 'Backend Engineer';
    const company = state.profile.goal_company || 'Stripe';
    const lower = message.toLowerCase();

    let reply = `Great question! For your **${goal} @ ${company}** path, your Python (82%) and FastAPI (74%) are already solid. `;
    if (lower.includes('sql') || lower.includes('index')) {
      reply += 'Focus next on **B-Tree composite indexes** and **EXPLAIN ANALYZE** — in interviews, always mention column selectivity order and avoiding `SELECT *` on hot paths. Want to jump into the SQL lesson?';
    } else if (lower.includes('interview') || lower.includes('mock')) {
      reply += 'In technical interviews, lead with clarifying constraints (QPS, latency SLA, consistency), sketch the happy path first, then address failure modes like retries and idempotency keys. Try our **Mock Interview** tab to practice!';
    } else if (lower.includes('roadmap') || lower.includes('next')) {
      reply += 'Your next active milestone is **SQL Joins, CTEs & Indexing** (+75 XP). Knocking that out unlocks **Idempotency & Payment Safety**, which directly closes your biggest Stripe skill gap!';
    } else {
      reply += 'Keep stacking small daily wins: 15 minutes on your active roadmap node plus 1 speed round keeps your 7-day streak blazing and raises your match score every day.';
    }

    const words = reply.split(' ');
    for (let i = 0; i < words.length; i++) {
      await delay(28);
      onToken?.((i === 0 ? '' : ' ') + words[i]);
    }

    state.mentorHistory.push({
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: reply,
      created_at: new Date().toISOString(),
    });
    saveState(state);
    onDone?.({ content: reply });
  },

  async getMentorHistory() {
    await delay();
    return loadState().mentorHistory;
  },

  async startInterview({ role = 'Backend Engineer' } = {}) {
    await delay(300);
    const state = loadState();
    const session_id = `int-${Date.now()}`;
    const questions = [
      {
        index: 0,
        question: `How would you design an idempotent payment or order-creation endpoint for a ${role} role so network retries never create duplicate records?`,
        focus: 'API Design & Reliability',
      },
      {
        index: 1,
        question: 'A SQL query on a 50M-row table suddenly slowed from 12ms to 4 seconds. Walk me through how you diagnose and fix it.',
        focus: 'Database Performance',
      },
      {
        index: 2,
        question: 'Tell me about a time you debugged a tricky bug or bottleneck in a project. What signals did you look at first?',
        focus: 'Behavioral & Debugging',
      },
    ];
    state.interviews[session_id] = { session_id, role, questions, answers: [] };
    saveState(state);
    return { session_id, role, questions, current_question: questions[0] };
  },

  async answerInterview({ session_id, question_index = 0, answer = '' } = {}) {
    await delay(380);
    const state = loadState();
    const len = answer.trim().split(/\s+/).filter(Boolean).length;
    const hasKeywords = /(index|idempoten|cache|explain|retry|transaction|metric|log|redis|key)/i.test(answer);
    const score = Math.min(96, Math.max(52, 55 + Math.min(25, len) + (hasKeywords ? 15 : 0)));

    const feedback =
      score >= 82
        ? 'Strong, structured answer! You addressed concrete mechanisms and edge cases clearly. Next level: quantify trade-offs (latency vs. storage or consistency).'
        : 'Good start! Try structuring with Context -> Mechanism -> Trade-off, and name specific tools (e.g., Idempotency-Key + DB unique constraint, or EXPLAIN ANALYZE).';

    state.profile.xp += 25;
    state.profile.league = computeLeague(state.profile.xp);

    const session = state.interviews[session_id];
    const nextQ = session?.questions?.[question_index + 1] || null;
    if (session) {
      session.answers.push({ question_index, answer, score, feedback });
    }
    saveState(state);

    return {
      session_id,
      question_index,
      score,
      feedback,
      strengths: hasKeywords ? ['Used concrete engineering terminology', 'Addressed failure/scale path'] : ['Clear communication'],
      improvements: score < 85 ? ['Include quantitative metrics or SLA targets', 'Mention monitoring/rollback strategy'] : ['Great depth — keep answers concise under 2 minutes'],
      xp_gained: 25,
      next_question: nextQ,
      completed: !nextQ,
    };
  },

  async getAgentLog({ agent = 'all' } = {}) {
    await delay();
    const logs = loadState().agentLogs;
    if (!agent || agent === 'all') return logs;
    return logs.filter((l) => l.agent_name === agent);
  },

  async getGamification() {
    await delay();
    const state = loadState();
    const p = state.profile;
    return {
      xp: p.xp,
      streak: p.streak,
      streak_freeze: p.streak_freeze,
      hearts: p.hearts,
      league: p.league,
      daily_goal_progress: {
        activities_today: p.activities_today ?? 3,
        goal: p.daily_goal_target ?? 5,
        completed: (p.activities_today ?? 3) >= (p.daily_goal_target ?? 5),
      },
      recent_badges: state.badges.filter((b) => b.earned),
      all_badges: state.badges,
    };
  },

  async getNotifications() {
    await delay();
    return loadState().notifications;
  },

  async markNotificationRead(id) {
    await delay(100);
    const state = loadState();
    state.notifications = state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveState(state);
    return state.notifications.find((n) => n.id === id);
  },

  async getPublicProfile(slug) {
    await delay();
    const state = loadState();
    if (slug && slug !== state.profile.slug && slug !== 'alex-rivera') {
      return {
        display_name: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        bio: 'PathUp learner building career-ready skills.',
        goal_role: 'Full-Stack Developer',
        xp: 890,
        streak: 5,
        league: 'silver',
        badges: state.badges.filter((b) => b.earned).slice(0, 3),
        skills: state.skills.slice(0, 4),
        badge_count: 3,
        skill_count: 4,
        projects: [],
      };
    }
    const earnedBadges = state.badges.filter((b) => b.earned);
    return {
      display_name: state.profile.display_name,
      avatar_url: state.profile.avatar_url,
      bio: state.profile.bio,
      projects: state.profile.projects || [],
      slug: state.profile.slug,
      goal_role: state.profile.goal_role,
      goal_company: state.profile.goal_company,
      xp: state.profile.xp,
      streak: state.profile.streak,
      league: state.profile.league,
      badges: earnedBadges,
      skills: state.skills,
      badge_count: earnedBadges.length,
      skill_count: state.skills.length,
    };
  },
};
