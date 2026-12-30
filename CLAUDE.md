# nextjs-fastify-saas-rbac

Boilerplate for a multi-tenant SaaS with Next.js, Fastify, and role-based access control.

Project context is in `.claude/rules/project.md`. Shared rules are in `.claude/rules/rcrdk/`.

## Commands

From the root:

```bash
pnpm dev       # API and web app
pnpm lint      # ESLint and Prettier. Only reports
pnpm lint:fix  # Same, and changes files
pnpm typecheck # API and web app
pnpm test      # API tests. Needs DATABASE_URL of a migrated database made for tests
pnpm build     # Production build. The web app needs the environment variables
```

From `apps/api`:

```bash
pnpm db:migrate   # Create and apply migrations
pnpm db:studio    # Open Prisma Studio
pnpm db:reset     # Deletes all data in the database. Ask first
```

## Structure

- `apps/api`: Fastify API and Prisma schema
- `apps/web`: Next.js web app
- `packages/auth`: roles and permissions
- `packages/env`: environment variable validation
- `config/`: shared ESLint, Prettier, and TypeScript settings

## Docs

- [README.md](README.md): setup, features, and the permission table
