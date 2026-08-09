# AI Fitness Coach

Monorepo-style project with a Next.js frontend and a Node.js + Express backend.

## Project Structure

```
AI-FitnessCoach/
├── frontend/   # Next.js (TypeScript, App Router)
└── backend/    # Node.js + Express REST API
```

---

## Getting Started

### Backend

```bash
cd backend
cp .env.example .env        # fill in your values
npm run dev                 # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.local.example .env.local   # fill in your values
npm run dev                        # starts on http://localhost:3000
```

---

## Available Scripts

| Folder   | Command       | Description              |
|----------|---------------|--------------------------|
| backend  | `npm run dev` | Start API with hot-reload |
| backend  | `npm start`   | Start API (production)   |
| frontend | `npm run dev` | Start Next.js dev server  |
| frontend | `npm run build` | Build for production   |
