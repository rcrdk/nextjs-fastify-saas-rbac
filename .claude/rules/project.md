# Project: nextjs-fastify-saas-rbac

## Purpose

Public boilerplate for a multi-tenant SaaS with authentication and role-based access control (RBAC). It started as a Rocketseat study project and is meant to be reused.

## Stack

- **Language**: TypeScript
- **API**: Fastify 5, Zod, Prisma 6, JWT (RS256), Nodemailer, Cloudflare R2 through the AWS SDK
- **Web**: Next.js 16 (App Router), React 19, React Query, ky
- **Database**: PostgreSQL
- **Styling**: Tailwind CSS 3, shadcn/ui, Radix UI
- **Permissions**: CASL, in `packages/auth`
- **Tests**: Node.js test runner through `tsx`, only in `apps/api`. Import `@/test/setup-env` first in every spec
- **Deploy**: Vercel (web), Render (API), Neon (database), according to the README
- **GitHub account**: `rcrdk`

## Architecture

- pnpm and Turborepo monorepo: `apps/` for the API and web app, `packages/` for shared code, `config/` for shared tooling.
- Each API route is one file in `apps/api/src/http/routes/<domain>/`, registered in `app.ts`. `server.ts` only starts it.
- Routes load the member with `request.getCurrentUserMembership(slug)` and check permissions with CASL. Every new route must do both.
- The web app calls the API through the functions in `apps/web/src/http/`, only on the server. Client components use server actions, because the session cookie is `httpOnly`.
- `apps/api/src/utils/rate-limit.ts` limits password attempts and e-mails. Every new route that checks a password or sends an e-mail must use one of its configs. Never limit by IP: all calls from the web app share one.
- The session token carries `sessionVersion`. Incrementing it on the user ends every open session.

## Conventions

- Prettier uses tabs, single quotes, and no semicolons. It runs through ESLint.
- Environment variables are declared in `packages/env/index.ts`. Update `.env.example` in the same change.
- `packages/auth/src/index.ts` already uses `export *`. Do not add more.

## Domain terms

- **Organization**: the tenant. Its slug identifies it in URLs and API routes.
- **Membership**: links a user to an organization with one role.
- **Role**: `ADMIN`, `MEMBER`, or `BILLING`. The README has the permission table.
- **Owner**: the user in the organization's `ownerId`. Only the owner can update it, delete it, or transfer its ownership. The owner cannot be removed or change role before a transfer.

## Quality mode

**Strict** (inferred): it handles sign-in, permissions, and personal data, and others copy it.

## Security review

Default.

## Local services

- **Services**: PostgreSQL in Docker, API in `apps/api`, web app in `apps/web`
- **Ports**: 5432, 3333, 3000
- **Start**: `docker compose up -d`, then `pnpm dev`, from the root
- **Stop**: stop `pnpm dev`, then `docker compose stop`
- **Check**: http://localhost:3333/docs and http://localhost:3000

## Verification

- **Staging**: unknown
- **Logs and metrics**: unknown
- **Claude must not access**: `.env` files, JWT keys, real user data
