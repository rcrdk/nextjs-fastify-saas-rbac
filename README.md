# 🔐 Multi-tenant SaaS with RBAC

Boilerplate for a multi-tenant SaaS, with a **Next.js** web app and a **Fastify** API. It comes with authentication, organizations, invites and role-based access control, so you can start from the product instead of the plumbing.

[![Projects page of an organization, with a link to the demo video](https://github.com/rcrdk/nextjs-fastify-saas-rbac/blob/main/apps/web/public/acme-inc-2.png?raw=true)](https://www.youtube.com/watch?v=CorOVA9LM9A)

▶️ [Watch the demo](https://www.youtube.com/watch?v=CorOVA9LM9A) (1:44)

## ✨ What you get

- **Authentication:** e-mail and password with verification and recovery, plus GitHub and Google sign-in.
- **Organizations:** create, switch between, transfer and delete them. People can join by invite, or automatically through a verified e-mail domain.
- **Roles and permissions:** admin, member and billing, with the same rules in the API and in the interface.
- **Projects:** a simple CRUD per organization, ready to be replaced by your own product.
- **Account:** profile, avatar, password, connected providers and account deletion.
- **Usage and cost:** a billing page that counts seats and projects. It does not charge anyone: there is no payment provider.

## 🏗️ Architecture

```mermaid
flowchart LR
  Browser --> Web["apps/web<br/>Next.js"]
  Web -->|"REST + JWT"| API["apps/api<br/>Fastify"]
  API --> DB[("PostgreSQL")]
  API --> R2["Cloudflare R2<br/>avatars"]
  API --> Mail["SMTP<br/>e-mails"]
  Auth["packages/auth<br/>CASL rules"] -.-> Web
  Auth -.-> API
```

| Folder | What it has |
| --- | --- |
| `apps/api` | Fastify API, Prisma schema and tests |
| `apps/web` | Next.js web app, with App Router |
| `packages/auth` | Roles and permissions, shared by both apps |
| `packages/env` | Validation of environment variables |
| `config/` | Shared ESLint, Prettier and TypeScript settings |

## 🧠 Technical decisions

- **One source of permissions:** the CASL rules live in [`packages/auth`](packages/auth/src/permissions.ts). The API enforces them, and the web app uses the same rules to decide what to show.
- **Token out of reach of the browser code:** the session is in an `httpOnly` cookie, and only the Next.js server calls the API.
- **Sessions that can be ended:** each JWT carries a session version. Changing the password ends the sessions on other devices.
- **Rate limits by e-mail or user, not by IP:** every request from the web app comes from the same server, so an IP limit would block everyone. The counters are in memory: use a shared store, such as Redis, to run more than one instance.
- **No account discovery:** sign-up answers the same for a new and for a registered e-mail.
- **Contracts in Zod:** the same schemas validate requests, type the routes and generate the Swagger docs.

## 🧑🏼‍💻 Roles and permissions

| Action | Admin | Member | Billing |
| --- | :---: | :---: | :---: |
| Update or delete the organization | 🟡 | ❌ | ❌ |
| Transfer ownership | 🟡 | ❌ | ❌ |
| Invite people and revoke invites | ✅ | ❌ | ❌ |
| List members | ✅ | ✅ | ✅ |
| Change roles and remove members | ✅ | ❌ | ❌ |
| List projects | ✅ | ✅ | ✅ |
| Create projects | ✅ | ✅ | ❌ |
| Update or delete a project | ✅ | 🟡 | ❌ |
| See billing | ✅ | ❌ | ✅ |

🟡 Admins need to own the organization, and members need to own the project. The owner cannot be removed or change role before transferring the organization. Anyone can leave an organization they do not own.

## 🧪 Tests

Integration tests call the API with a real PostgreSQL database. They cover sign-up, sessions, rate limits, invites, ownership and access by role. GitHub Actions runs lint, type checks and tests on each pull request.

## 🛠 Tech stack

| Area | Tools |
| --- | --- |
| Web | ![Next.js](https://img.shields.io/badge/-Next.js-05122A?style=flat&logo=next.js) ![React](https://img.shields.io/badge/-React-05122A?style=flat&logo=react) ![TypeScript](https://img.shields.io/badge/-TypeScript-05122A?style=flat&logo=typescript) ![Tailwind CSS](https://img.shields.io/badge/-Tailwind%20CSS-05122A?style=flat&logo=tailwindcss) ![shadcn/ui](https://img.shields.io/badge/-shadcn%2Fui-05122A?style=flat&logo=shadcnui) ![Radix UI](https://img.shields.io/badge/-Radix%20UI-05122A?style=flat&logo=radix-ui) ![React Query](https://img.shields.io/badge/-React%20Query-05122A?style=flat&logo=react-query) ![ky](https://img.shields.io/badge/-ky-05122A?style=flat) |
| API | ![Node.js](https://img.shields.io/badge/-Node.js-05122A?style=flat&logo=node.js) ![Fastify](https://img.shields.io/badge/-Fastify-05122A?style=flat&logo=fastify) ![Prisma](https://img.shields.io/badge/-Prisma-05122A?style=flat&logo=prisma) ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-05122A?style=flat&logo=postgresql) ![Zod](https://img.shields.io/badge/-Zod-05122A?style=flat&logo=zod) ![JWT](https://img.shields.io/badge/-JWT-05122A?style=flat&logo=jsonwebtokens) ![Swagger](https://img.shields.io/badge/-Swagger-05122A?style=flat&logo=swagger) ![Nodemailer](https://img.shields.io/badge/-Nodemailer-05122A?style=flat) ![AWS SDK](https://img.shields.io/badge/-AWS%20SDK-05122A?style=flat&logo=amazonwebservices) |
| Monorepo | ![Turborepo](https://img.shields.io/badge/-Turborepo-05122A?style=flat&logo=turborepo) ![pnpm](https://img.shields.io/badge/-pnpm-05122A?style=flat&logo=pnpm) ![CASL](https://img.shields.io/badge/-CASL-05122A?style=flat&logo=data:image/svg+xml;base64,PHN2ZyAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiAgd2lkdGg9IjI0IiAgaGVpZ2h0PSIyNCIgIHZpZXdCb3g9IjAgMCAyNCAyNCIgIGZpbGw9IiNmZmZmZmYiICBjbGFzcz0iaWNvbiBpY29uLXRhYmxlciBpY29ucy10YWJsZXItZmlsbGVkIGljb24tdGFibGVyLXNoaWVsZC1sb2NrIj48cGF0aCBzdHJva2U9Im5vbmUiIGQ9Ik0wIDBoMjR2MjRIMHoiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMTEuOTk4IDJsLjExOCAuMDA3bC4wNTkgLjAwOGwuMDYxIC4wMTNsLjExMSAuMDM0YS45OTMgLjk5MyAwIDAgMSAuMjE3IC4xMTJsLjEwNCAuMDgybC4yNTUgLjIxOGExMSAxMSAwIDAgMCA3LjE4OSAyLjUzN2wuMzQyIC0uMDFhMSAxIDAgMCAxIDEuMDA1IC43MTdhMTMgMTMgMCAwIDEgLTkuMjA4IDE2LjI1YTEgMSAwIDAgMSAtLjUwMiAwYTEzIDEzIDAgMCAxIC05LjIwOSAtMTYuMjVhMSAxIDAgMCAxIDEuMDA1IC0uNzE3YTExIDExIDAgMCAwIDcuNTMxIC0yLjUyN2wuMjYzIC0uMjI1bC4wOTYgLS4wNzVhLjk5MyAuOTkzIDAgMCAxIC4yMTcgLS4xMTJsLjExMiAtLjAzNGEuOTcgLjk3IDAgMCAxIC4xMTkgLS4wMjFsLjExNSAtLjAwN3ptLjAwMiA3YTIgMiAwIDAgMCAtMS45OTUgMS44NWwtLjAwNSAuMTVsLjAwNSAuMTVhMiAyIDAgMCAwIC45OTUgMS41ODF2MS43NjlsLjAwNyAuMTE3YTEgMSAwIDAgMCAxLjk5MyAtLjExN2wuMDAxIC0xLjc2OGEyIDIgMCAwIDAgLTEuMDAxIC0zLjczMnoiIC8+PC9zdmc+) ![T3 Env](https://img.shields.io/badge/-T3%20Env-05122A?style=flat&logo=data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjM0MS4zMzMiIGhlaWdodD0iMzQxLjMzMyIgdmlld0JveD0iMCAwIDI1NiAyNTYiPiAgICA8ZyBmaWxsPSIjZmZmIj4gICAgICAgIDxwYXRoIGQ9Ik0wIDQydjEyaDE2NS42bDExLjMtMTIgMTEuMi0xMkgwdjEyek0xOTcuNSA1NS4yYy0xMi4xIDEyLjMtMjkuMSAyOS41LTM3LjggMzguNGwtMTUuOSAxNi4xIDkuMiA3LjggOS4zIDcuOSAxMC4xLTEwLjVjNS41LTUuNyAyNS43LTI2LjUgNDQuOS00Ni4yTDI1Mi4yIDMzaC0zMi43bC0yMiAyMi4yek02My4yIDE0Ny4ybC4zIDczLjMgMTEuOC4zIDExLjcuM1Y3NEg2M2wuMiA3My4yek0yMDkuNyAxMDguN2wtOC43IDguOCA2LjYgMy40YzEyLjkgNi43IDIxLjIgMTggMjMuNiAzMiAzLjEgMTgtNyAzNy0yNC4yIDQ1LjQtNi4xIDMtNy4xIDMuMi0xNy41IDMuMi0xMy43LS4xLTE5LjgtMi4yLTI4LjItOS44LTcuMi02LjYtMTAuNS0xMS45LTEzLjktMjJsLTIuNi03LjktOS40IDkuM2MtNS4yIDUuMi05LjQgOS45LTkuNCAxMC41IDAgMy40IDcuOCAxNi4xIDE0LjEgMjIuOCAxMi45IDEzLjggMjcuMiAyMC41IDQ1LjUgMjEuNCAyNy40IDEuMyA1MS43LTEzIDYzLjQtMzcuMyAxMi4xLTI1IDcuNy01My44LTExLjItNzQtNS4yLTUuNi0xNi43LTE0LjUtMTguNy0xNC41LS4zIDAtNC42IDMuOS05LjQgOC43eiIvPiAgICA8L2c+PC9zdmc+) ![ESLint](https://img.shields.io/badge/-ESLint-05122A?style=flat&logo=eslint) ![Prettier](https://img.shields.io/badge/-Prettier-05122A?style=flat&logo=prettier) ![Docker](https://img.shields.io/badge/-Docker-05122A?style=flat&logo=docker) ![GitHub Actions](https://img.shields.io/badge/-GitHub%20Actions-05122A?style=flat&logo=githubactions) |

## ⚙️ Get started

You need Node.js 22, pnpm, Docker and OpenSSL.

**1. Install the dependencies and create the `.env` file:**

```shell
pnpm install
cp .env.example .env
```

**2. Generate the JWT keys.** Paste the two printed values into `JWT_SECRET_KEY` and `JWT_PUBLIC_KEY`:

```shell
openssl genpkey -algorithm RSA -out private_key.pem -pkeyopt rsa_keygen_bits:2048
openssl rsa -pubout -in private_key.pem -out public_key.pem

openssl base64 -A -in private_key.pem # JWT_SECRET_KEY
openssl base64 -A -in public_key.pem  # JWT_PUBLIC_KEY
```

**3. Fill in the services.** No variable can be empty. To only look around with the seed account, any text works as a placeholder, but the two `REDIRECT_URI` variables need a valid URL.

<details>
<summary>Set up the real services</summary>

- **Social sign-in:** create a [GitHub OAuth app](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) and a [Google OAuth client](https://developers.google.com/identity/protocols/oauth2/web-server). The redirect addresses are `http://localhost:3000/api/auth/callback/github` and `http://localhost:3000/api/auth/callback/google`.
- **E-mails:** the default is Gmail. Turn on [2-step verification](https://support.google.com/accounts/answer/185839) and create an [app password](https://myaccount.google.com/apppasswords).
- **Avatars:** create a [Cloudflare R2](https://developers.cloudflare.com/r2/) bucket with public access. `NEXT_PUBLIC_CLOUDFLARE_URL` is its public address.

</details>

**4. Start the database, create the tables and run the apps:**

```shell
docker compose up -d
pnpm --filter @saas/api db:migrate
pnpm --filter @saas/api env:load prisma db seed # sample data, only in an empty database
pnpm dev
```

Sign in at http://localhost:3000 with `johndoe@example.com` and the password `123456`.

| Service | Address |
| --- | --- |
| Web app | http://localhost:3000 |
| API | http://localhost:3333 |
| API docs (Swagger) | http://localhost:3333/docs (not in production) |

<details>
<summary>Other commands</summary>

```shell
pnpm lint
pnpm typecheck
DATABASE_URL=postgresql://... pnpm test # needs a migrated database made for tests

pnpm --filter @saas/api db:studio # browse the data
pnpm --filter @saas/api db:reset  # deletes all data and seeds it again
```

</details>

## 📄 License and credits

It started as a project from a [Rocketseat](https://www.rocketseat.com.br/) course, and I kept adding features to it.

This repository has no license. Part of the code comes from a [Rocketseat](https://www.rocketseat.com.br/) course, so I cannot license it as a whole. Third-party code, including the files in `.claude/`, keeps its own license: see the [agent-kit credits](.claude/skills/rcrdk-licenses.md).
