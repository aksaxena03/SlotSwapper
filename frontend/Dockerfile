FROM oven/bun:1.1.13

WORKDIR /app/frontend
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

EXPOSE 4173

CMD ["bun","run", "dev"]
