# AgroPilot — AI-powered Farm Management System

AgroPilot is a modern, mobile-first farm management platform designed for African agriculture and scalable globally. It combines a Next.js + TypeScript frontend, Express backend, Prisma + PostgreSQL, and an optional Python AI recommendation microservice.

Quick structure

- backend/ — Express API, Prisma schema, JWT auth, RBAC
- frontend/ — Next.js 15 + TypeScript + TailwindCSS + ShadCN UI
- ai/ — Python recommender microservice (rule-based, extensible to ML)

Getting started (dev)

1. Copy environment templates and fill values:
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env`
2. Ensure PostgreSQL is running and `backend/.env` contains a valid `DATABASE_URL`.
3. From `agropilot/backend`:

```bash
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

5. From `agropilot/frontend`:

```bash
npm install
npm run dev
```

6. Optional AI microservice in `agropilot/ai`:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install fastapi uvicorn pydantic
uvicorn recommender:app --reload
```

Deployment

- Frontend: Vercel
- Backend: Railway / Render
- DB: Supabase PostgreSQL

See individual folders for more details.
