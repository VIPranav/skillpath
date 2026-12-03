<<<<<<< HEAD
# 🚀 PathUp

**Gamified Career Guidance & Learning Platform**

PathUp is an interactive, Duolingo-inspired career development platform that helps students and graduates discover their path, learn in-demand skills, and land their dream job through AI-powered guidance and gamified learning experiences.

---

## ✨ Features

### 🎮 Gamified Learning Experience
- **XP & Leveling System** – Earn experience points and level up as you learn
- **Daily Streaks** – Maintain consistency with streak tracking
- **Hearts System** – Lives-based challenge mechanics
- **Leagues & Leaderboards** – Compete with peers weekly

### 🗺️ Adaptive Career Roadmaps
- AI-generated visual skill paths based on your goals
- Personalized learning milestones
- Progress tracking with completion percentages

### 📊 Job Match Analysis
- Real-time percentage match against company requirements
- Skill gap analysis with actionable recommendations
- Company-specific insights

### 🎯 Interactive Challenges
Four engaging game types to reinforce learning:
- **Multiple Choice** – Select correct answers under time pressure
- **Fill-in-the-Blank** – Complete code snippets and concepts
- **Pair Matching** – Connect related terms and definitions
- **Step Ordering** – Arrange sequences correctly

### 🎤 Mock Interview Practice
- AI-powered interview simulations
- Automatic scoring and feedback
- Industry-specific question banks

### 🤖 AI Mentor Chat (SSE Streaming)
- Real-time streaming responses from your AI mentor
- Context-aware career advice
- Available 24/7 for guidance

### 🔐 Authentication
- Email/Password registration and login
- **Google Sign-In** – One-click OAuth authentication
- Secure session management via Supabase Auth

### 🎨 UI/UX Features
- **Dark/Light Mode** – Toggle between themes
- **Responsive Mobile-First Design** – Works on all devices
- **Pixel Art Mascot** – Claude-style companion character
- **Smooth Animations** – Powered by Framer Motion

---

## 📸 Screenshots

<!-- Add screenshots here -->
| Dashboard | Learning | Roadmap |
|-----------|----------|---------|
| *[Placeholder]* | *[Placeholder]* | *[Placeholder]* |

| Job Match | Interview | Mentor Chat |
|-----------|-----------|-------------|
| *[Placeholder]* | *[Placeholder]* | *[Placeholder]* |

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19 + Vite |
| **Language** | JavaScript (JSX) |
| **Styling** | Tailwind CSS 3.4 |
| **Animations** | Framer Motion |
| **Routing** | React Router DOM v7 |
| **Authentication** | Supabase Auth (Email + Google OAuth) |
| **Backend** | Python FastAPI (separate repository) |
| **Icons** | Lucide React |
| **Streaming** | Server-Sent Events (SSE) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18 or higher ([Download](https://nodejs.org/))
- **npm** (comes with Node.js) or **pnpm**
- **Supabase account** – For authentication ([Sign up free](https://supabase.com/))
- **Python FastAPI backend** – Optional (frontend has mock data mode)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd SkillPath

# Install dependencies
npm install
```

### Environment Setup

Create a `.env` file in the project root based on `.env.example`:

```env
# ===========================================
# PathUp Frontend Configuration
# ===========================================

# FastAPI Backend URL (required unless using mock mode)
VITE_API_URL=http://localhost:8000

# Supabase Authentication (required for auth features)
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Mock Mode - Set 'true' to use mock data (no backend needed)
USE_MOCK=false
```

#### Environment Variable Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_API_URL` | URL of your FastAPI backend server | Yes* |
| `VITE_SUPABASE_URL` | Your Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous/public key | Yes |
| `USE_MOCK` | Enable mock data mode (`true`/`false`) | No |

*\*Required only when `USE_MOCK=false`*

### Running the Project

```bash
# Start development server (hot-reload enabled)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

The development server will typically start at `http://localhost:5173`

---

## 📁 Project Structure

```
src/
├── api/                    # API layer
│   ├── client.js           # Axios/Fetch API client
│   ├── mock.js             # Mock data layer for offline dev
│   └── sse.js              # Server-Sent Events helper
│
├── auth/                   # Authentication
│   ├── supabase.js         # Supabase client configuration
│   └── ProtectedRoute.jsx  # Route guard component
│
├── components/             # Reusable components
│   ├── games/              # Game components
│   │   ├── MultipleChoice.jsx
│   │   ├── PairMatch.jsx
│   │   ├── FillInBlank.jsx
│   │   ├── StepOrder.jsx
│   │   └── SpeedRound.jsx
│   └── mentor/             # AI Mentor chat
│       ├── MentorDrawer.jsx
│       └── ChatMessage.jsx
│
├── design/                 # Design system
│   ├── Button.jsx
│   ├── Card.jsx
│   ├── Badge.jsx
│   ├── Modal.jsx
│   ├── Mascot.jsx          # Pixel art Claude mascot
│   └── ThemeToggle.jsx
│
├── layout/                 # App layout
│   ├── AppShell.jsx        # Main app shell with nav
│   └── MentorContext.jsx   # React context for mentor state
│
└── pages/                  # Route pages
    ├── auth/
    │   ├── Login.jsx
    │   ├── Signup.jsx
    │   └── ResetPassword.jsx
    ├── dashboard/
    │   └── Dashboard.jsx   # Main user dashboard
    ├── home/
    │   └── Home.jsx        # Landing page
    ├── learn/
    │   ├── LessonPlayer.jsx
    │   └── Interview.jsx   # Mock interview practice
    ├── match/
    │   └── JobMatch.jsx    # Job match analysis page
    ├── onboarding/
    │   └── Onboarding.jsx  # New user setup flow
    ├── catalog/
    │   └── Catalog.jsx     # Career paths browser
    ├── profile/
    │   ├── Profile.jsx     # User profile
    │   └── PublicProfile.jsx
    ├── roadmap/
    │   └── Roadmap.jsx     # Visual skill path view
    └── agent-log/
        └── AgentLog.jsx    # AI agent activity log
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                      │
│  ┌─────────┐  ┌──────────┐  ┌─────────┐  ┌──────────────┐  │
│  │  Pages  │  │ Components│  │  Design │  │   Auth       │  │
│  │ (Routes)│  │ (Games,   │  │ System  │  │ (Supabase)   │  │
│  │         │  │  Mentor)  │  │         │  │              │  │
│  └────┬────┘  └─────┬────┘  └────┬────┘  └──────┬───────┘  │
│       │             │             │               │          │
│       └─────────────┴─────────────┴───────────────┘          │
│                            │                                  │
│                    ┌───────┴────────┐                        │
│                    │   API Layer    │                        │
│                    │ (REST + SSE)   │                        │
│                    └───────┬────────┘                        │
└────────────────────────────┼─────────────────────────────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
     ┌────────────────┐ ┌────────┐ ┌─────────────┐
     │  FastAPI       │ │Supabase│ │  Mock Data  │
     │  Backend       │ │  Auth  │ │   Layer     │
     │  (Python)      │ │        │ │  (Dev Mode) │
     └────────────────┘ └────────┘ └─────────────┘
```

### Key Architectural Decisions

- **REST Communication** – Frontend communicates with FastAPI via standard REST endpoints
- **JWT Authentication** – Supabase handles auth; tokens stored and sent with requests
- **SSE Streaming** – Mentor chat uses Server-Sent Events for real-time responses
- **Mock Layer** – Full mock data support enables frontend development without backend
- **Component Isolation** – Game components are self-contained for reusability

---

## 📡 API Contract

### Core Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/me` | Get current user profile |
| `POST` | `/api/me/goal` | Set/update career goal |
| `GET` | `/api/catalog` | List available career paths |
| `GET` | `/api/catalog/{id}` | Get career path details |
| `POST` | `/api/assessment/start` | Begin placement assessment |
| `POST` | `/api/assessment/submit` | Submit assessment answers |
| `GET` | `/api/roadmap` | Get personalized learning roadmap |
| `POST` | `/api/roadmap/complete` | Mark roadmap step complete |
| `GET` | `/api/lessons/{id}` | Get lesson content & challenges |
| `POST` | `/api/games/submit` | Submit game/challenge results |
| `GET` | `/api/match` | Get job match analysis |
| `POST` | `/api/match/analyze` | Analyze match against specific job |
| `POST` | `/api/interview/start` | Begin mock interview session |
| `POST` | `/api/interview/submit` | Submit interview answer |
| `POST` | `/api/mentor/chat` | Send message to AI mentor (SSE) |
| `GET` | `/api/agent-log` | Retrieve AI agent activity log |
| `GET` | `/api/leaderboard` | Get current league leaderboard |
| `GET` | `/api/streak` | Get user streak information |

> **Note:** Full API documentation is available in the [FastAPI backend repository](#).

---

## 🎨 Design System

### Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| **Navy Primary** | `#1e3a5f` | Headers, primary actions |
| **Navy Dark** | `#0f172a` | Backgrounds, text |
| **Amber Accent** | `#f59e0b` | CTAs, highlights, XP |
| **Amber Light** | `#fbbf24` | Hover states, badges |
| **Success Green** | `#22c55e` | Correct answers, completion |
| **Error Red** | `#ef4444` | Wrong answers, hearts lost |
| **Surface** | `#ffffff` / `#1e293b` | Cards, containers (light/dark) |

### Core Components

| Component | Description |
|-----------|-------------|
| `Button` | Primary, secondary, ghost, danger variants |
| `Card` | Content container with hover effects |
| `Badge` | Status indicators, XP displays, levels |
| `Modal` | Dialog overlays |
| `Mascot` | Pixel art Claude character with animations |
| `ThemeToggle` | Dark/light mode switcher |
| `ProgressBar` | Animated progress indicators |
| `XPBar` | Experience points progress bar |
| `HeartsDisplay` | Lives/health indicator |
| `StreakCounter` | Daily streak fire icon + count |

### Animation Patterns

- **Page Transitions** – Fade + slide with Framer Motion
- **Game Feedback** – Shake (wrong), bounce (correct), confetti (completion)
- **Mascot** – Idle breathing, celebratory, thinking states
- **Loading States** – Skeleton screens, pulse animations

### Responsive Breakpoints

| Breakpoint | Width | Target |
|------------|-------|--------|
| `sm` | 640px | Mobile landscape |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small laptops |
| `xl` | 1280px | Desktops |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. Create a **feature branch**: `git checkout -b feature/your-feature-name`
3. Make your changes and **test** thoroughly
4. **Commit** with clear messages: `git commit -m "Add: new feature"`
5. **Push** to your fork: `git push origin feature/your-feature-name`
6. Open a **Pull Request**

### Development Guidelines

- Follow existing code style and conventions
- Write components that work in both light and dark modes
- Ensure mobile responsiveness for all new features
- Test game components with mock data before integrating APIs
- Keep game components self-contained and reusable

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2026 PathUp

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- **[Supabase](https://supabase.com/)** – Authentication & backend services
- **[Vite](https://vitejs.org/)** – Blazing fast build tool
- **[Tailwind CSS](https://tailwindcss.com/)** – Utility-first CSS framework
- **[Framer Motion](https://www.framer.com/motion/)** – React animation library
- **[Lucide](https://lucide.dev/)** – Beautiful open-source icons
- **[React Router](https://reactrouter.com/)** – Routing for React

---

<p align="center">
  Built with ❤️ for the next generation of learners
</p>
=======
# skillpath
>>>>>>> 154cd46ede9a8822489f2e556f1b700584c59cdc
