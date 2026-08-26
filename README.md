# Zurynn Homeschooler

A calmer way to homeschool. An AI-powered homeschooling management system. See [BUILD_PLAN.md](./BUILD_PLAN.md) for architecture and phased roadmap, [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) for the brand/UI system, and [CLAUDE.md](./CLAUDE.md) for project conventions.

## Getting started

```bash
docker compose up -d      # start local Postgres
npm install
npm run db:push           # sync Prisma schema to the local database
npm run dev                # http://localhost:3000
```
