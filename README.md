# TaskFlow Lite

TaskFlow Lite is a submission-ready full-stack assignment project for a Frontend Developer Intern evaluation.

## Stack
- Frontend: React (Vite), JavaScript, TailwindCSS, Axios, React Router DOM, React Hook Form
- Backend: Node.js, Express, Prisma ORM, PostgreSQL (Prisma Postgres + Prisma Accelerate), bcrypt, JWT

## Assignment Coverage
- JWT authentication (register/login/logout)
- Protected frontend and backend routes
- Profile fetch and update
- Task CRUD (create/read/update/delete)
- Search + filter on dashboard
- Client and server-side validation
- Password hashing + token verification middleware
- Modular, scalable structure
- Postman collection + API docs included

## Project Structure
```text
backend/
  controllers/
  middleware/
  routes/
  config/
  prisma/
  postman/
  utils/
  API_DOCS.md
  server.js

frontend/
  src/
    pages/
    components/
    context/
    api/
```

## Environment Variables

### Backend: `/Users/sunayrevad/Desktop/prim/backend/.env`
```env
PORT=5001
DATABASE_URL=prisma+postgres://accelerate.prisma-data.net/?api_key=...
DIRECT_URL=postgres://...@db.prisma.io:5432/postgres?sslmode=require
JWT_SECRET=replace_with_a_long_random_secret
CORS_ORIGIN=http://localhost:5173
```

### Frontend: `/Users/sunayrevad/Desktop/prim/frontend/.env`
```env
VITE_API_URL=http://localhost:5001/api
```

## Local Setup

### 1. Backend
```bash
cd /Users/sunayrevad/Desktop/prim/backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

### 2. Frontend
```bash
cd /Users/sunayrevad/Desktop/prim/frontend
npm install
npm run dev
```

## API Docs and Postman
- API docs: `/Users/sunayrevad/Desktop/prim/backend/API_DOCS.md`
- Postman collection: `/Users/sunayrevad/Desktop/prim/backend/postman/TaskFlow-Lite.postman_collection.json`

## Deploy Plan
- Frontend: Vercel
- Backend: Render (or Railway)
- Database: Prisma Postgres
- Set CORS to production frontend URL
- Use secure environment variables in hosting dashboards

## Production Scaling Strategy
- Add Redis cache for high-read endpoints (profile/task list)
- Add request rate limiting on auth endpoints
- Introduce refresh tokens with rotation + revoke list
- Run backend in Docker containers behind load balancer
- Add Nginx/API gateway for TLS termination and routing
- Move async/non-critical work to background queue
- Add monitoring (Sentry + structured logs + health checks)

## Submission Notes
- Include this repo link
- Include a short demo video or screenshots
- Attach backend and frontend run logs

To save logs while running:
```bash
cd /Users/sunayrevad/Desktop/prim/backend && npm run dev 2>&1 | tee backend-dev.log
cd /Users/sunayrevad/Desktop/prim/frontend && npm run dev 2>&1 | tee frontend-dev.log
```
