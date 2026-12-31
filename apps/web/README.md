# @saas/web

Next.js web app of the [multi-tenant SaaS boilerplate](../../README.md), with the App Router.

- **API calls:** in `src/http/`, only on the server. Client components use server actions, because the session cookie is `httpOnly`.
- **Permissions:** the interface uses the same rules as the API, from [`packages/auth`](../../packages/auth/src/permissions.ts).
- **UI:** Tailwind CSS and shadcn/ui, with the base components in `src/components/ui/`.

To run it, follow [Get started](../../README.md#%EF%B8%8F-get-started).
