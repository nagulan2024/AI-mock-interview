# 🎯 InterviewAI — AI-Powered Mock Interview System

> Full-stack MERN application with Claude AI integration, multilingual support, role-reversal mode, adaptive feedback, and career guidance.

---

## 🏗️ Architecture

```
ai-mock-interview/
├── server/                    # Node.js + Express backend
│   ├── index.js               # App entry, middleware, routes
│   ├── models/
│   │   ├── User.js            # User schema (auth, profile, stats)
│   │   └── Interview.js       # Interview + questions schema
│   ├── routes/
│   │   ├── auth.js            # Register, login, profile, password
│   │   ├── interviews.js      # CRUD for interview sessions
│   │   ├── ai.js              # Claude AI integration (questions, feedback, role-reversal)
│   │   ├── analytics.js       # Dashboard stats, trends
│   │   ├── feedback.js        # Feedback retrieval
│   │   └── users.js           # User management
│   └── middleware/
│       └── auth.js            # JWT protect + admin middleware
│
├── client/                    # React 18 frontend
│   └── src/
│       ├── App.js             # Router, auth guard
│       ├── context/
│       │   └── AuthContext.js # Global auth state
│       ├── utils/
│       │   └── api.js         # Axios API helpers
│       ├── components/
│       │   ├── Layout.js      # Sidebar navigation
│       │   └── Loading.js     # Spinner/loading states
│       └── pages/
│           ├── Login.js       # Authentication
│           ├── Register.js    # Registration
│           ├── Dashboard.js   # Stats, charts, recent sessions
│           ├── SetupInterview.js  # Configure interview session
│           ├── InterviewSession.js # Core interview experience
│           ├── Results.js     # Performance analysis + career guidance
│           ├── History.js     # Past sessions with filtering
│           └── Profile.js     # User profile & settings
│
├── .env.example               # Environment variables template
└── package.json               # Root scripts
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 JWT Auth | Secure register/login with bcrypt password hashing |
| 🤖 AI Questions | Claude generates context-aware questions per role/level |
| 📊 AI Feedback | Score, grade, strengths, improvements, key points per answer |
| 🌐 Multilingual | 8 languages: English, Tamil, Hindi, French, Spanish, German, Chinese, Japanese |
| 🔄 Role Reversal | Interviewer mode — AI answers, you evaluate |
| 📚 Practice Mode | Study questions without timer pressure |
| ⏱ Live Timer | Per-question countdown with color warnings |
| 🎤 Voice Input | Browser Speech Recognition API for voice answers |
| 🔀 Follow-up Qs | AI generates contextual follow-up questions |
| 🧭 Career Guidance | Readiness level, priorities, prep time estimate |
| 📈 Analytics | Score trends, performance by type, streak tracking |
| 📋 History | Paginated history with filters, resume in-progress sessions |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Anthropic API key

### 1. Clone & install
```bash
git clone <repo>
cd ai-mock-interview
npm install
cd client && npm install
cd ..
```

### 2. Configure environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-mock-interview
JWT_SECRET=your_very_long_random_secret_here
JWT_EXPIRE=7d
ANTHROPIC_API_KEY=sk-ant-...
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Start development
```bash
# Root directory — runs both server and client
npm run dev

# Or separately:
npm run server      # Backend on :5000
npm run client      # React on :3000
```

### 4. Production build
```bash
cd client && npm run build
cd .. && NODE_ENV=production npm start
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Interviews
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/interviews` | Create session |
| GET | `/api/interviews` | List (paginated, filterable) |
| GET | `/api/interviews/:id` | Get by ID |
| PUT | `/api/interviews/:id` | Update (answers, status) |
| DELETE | `/api/interviews/:id` | Delete |

### AI (Claude)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/generate-questions` | Generate interview questions |
| POST | `/api/ai/evaluate-answer` | Score and feedback on answer |
| POST | `/api/ai/role-reversal-answer` | AI answers as candidate |
| POST | `/api/ai/generate-followup` | Generate follow-up questions |
| POST | `/api/ai/career-guidance` | Personalized career advice |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/dashboard` | Stats, trends, streak |

---

## 🗄️ MongoDB Schemas

### User
```js
{ name, email, password (hashed), role,
  profile: { bio, targetRole, experience, skills[], preferredLanguage },
  resume: { filename, uploadedAt, parsed },
  stats: { totalInterviews, averageScore, totalQuestions, streak, lastInterviewDate }
}
```

### Interview
```js
{ user, mode (candidate|interviewer|practice),
  interviewType, level, language, totalQuestions, timeLimitPerQuestion,
  questions: [{
    questionText, category, difficulty, language,
    userAnswer, aiAnswer, timeSpent, skipped,
    feedback: { score, grade, summary, strengths[], improvements[], idealPoints[], grammarScore, sentimentLabel }
  }],
  status (in-progress|completed|abandoned),
  overallScore, totalTimeSpent, completedAt
}
```

---

## 🌐 Supported Languages
- 🇬🇧 English (`en`)
- 🇮🇳 Tamil (`ta`)
- 🇮🇳 Hindi (`hi`)
- 🇫🇷 French (`fr`)
- 🇪🇸 Spanish (`es`)
- 🇩🇪 German (`de`)
- 🇨🇳 Chinese (`zh`)
- 🇯🇵 Japanese (`ja`)

---

## 🎭 Interview Modes

1. **Candidate Mode** — You answer AI-generated questions and receive detailed feedback
2. **Interviewer Mode** — Role reversal: you ask, AI responds as a candidate, with tips
3. **Practice Mode** — Browse and study questions without timers or scoring

---

## 🛡️ Security
- Helmet.js for HTTP headers
- Rate limiting (200 req/15min)
- JWT authentication on all protected routes
- bcrypt password hashing (cost factor 12)
- Input validation with express-validator
- CORS configured for client origin only

---

## 📦 Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React 18, React Router 6, Recharts, Framer Motion |
| Backend | Node.js, Express 4, Morgan, Helmet |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| AI | Anthropic Claude (claude-sonnet-4-20250514) |
| Toasts | react-hot-toast |
| Dev | Nodemon, Concurrently |

---

## 👤 Author
**Nagulan CK** · 24MCA024
