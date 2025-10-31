# SlotSwapper
Peer-to-peer time-slot swapping app — mark busy slots as swappable, request/exchange slots with transactional server logic (React + Vite, Bun/Express, PostgreSQL).
## Tech
- Frontend: React + TypeScript (Vite, run with Bun)
- Backend: Express + TypeScript (run with Bun)
- DB: PostgreSQL + Prisma
- Realtime: WebSocket (ws)
- Auth: JWT (jsonwebtoken)
- UI Icons: Lucide React
- Styling: Tailwind CSS

## Prerequisites
- Bun installed
- PostgreSQL running

## Environment
Create `.env files:

Backend `.env`:
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/slotswapper?schema=public"
JWT_SECRET="changeme-super-secret"
PORT=4000
CORS_ORIGIN="http://localhost:5173"

Frontend `.env`:
VITE_API_BASE="http://localhost:4000/api"
VITE_WS_URL="ws://localhost:4000"

## Install
From repo root:

bash init cmd
bun install --cwd backend
bun install --cwd frontend


## Database init cmd

cd backend
bunx prisma generate
bunx prisma migrate dev --name init


## Develop
In two terminals:
# Backend
cd backend
bun dev

# Frontend
cd ../frontend
bun dev

- API: `http://localhost:4000/api`
- Frontend: `http://localhost:5173`

## Build
cd backend && bun run build
cd ../frontend && bun run build

## Test (backend)
cd backend
bun test

##For without docker compose file use
docker run --name backend --network swap-network -e DATABASE_URL="postgresql://.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require" -e JWT_SECRET="super-secret" -e PORT=4000 -e CORS_ORIGIN="http://frontend:5173" -p 4000:4000 be_slotswap


docker run -d --name frontend --network swap-network -e VITE_API_BASE="http://backend
:4000/api" -e  VITE_WS_URL="ws://backend:4000" -p 5173:5173 fe_slotswap:latest