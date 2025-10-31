FROM oven/bun:1.1.13

WORKDIR /app/backend

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

COPY . .

RUN bun run build

RUN bunx prisma generate

ENV NODE_ENV=production PORT=4000
EXPOSE 4000

CMD ["bun","run" ,"start"]
