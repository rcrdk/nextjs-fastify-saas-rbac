# @saas/api

Fastify API of the [multi-tenant SaaS boilerplate](../../README.md): authentication, organizations, members, invites, projects and billing.

- **Routes:** one file each in `src/http/routes/<domain>/`, registered in `src/http/app.ts`.
- **Permissions:** checked in each route with the rules from [`packages/auth`](../../packages/auth/src/permissions.ts).
- **Database:** PostgreSQL with Prisma. The schema and migrations are in `prisma/`.
- **Docs:** Swagger at http://localhost:3333/docs, except in production.

To run it, follow [Get started](../../README.md#%EF%B8%8F-get-started).
