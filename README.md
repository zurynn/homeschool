# Homeschool

An AI-powered homeschooling management system. See [BUILD_PLAN.md](./BUILD_PLAN.md) for architecture and phased roadmap, and [CLAUDE.md](./CLAUDE.md) for project conventions.

## Getting started

```bash
docker compose up -d      # start local Postgres
npm install
npm run db:push           # sync Prisma schema to the local database
npm run dev                # http://localhost:3000
```
