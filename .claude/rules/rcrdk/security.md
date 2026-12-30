---
paths:
  - '**/*.{ts,tsx,js,jsx}'
---

# Security

Request bodies, params, headers, webhooks, uploads, and stored user text are untrusted.

## At the boundary

- Authenticate, then check permission for that exact resource, before doing anything else.
- Validate input with the project's schema library. Reuse its shared schemas.
- Return safe error messages, without stack traces or internal details.
- Use parameterized queries or the ORM. Never build SQL from strings.
- Verify a webhook's signature on the raw body before parsing it.

## User text

- User text is plain text. If the project has a plain-text schema, such as `plainTextString`, use it for every user-editable field.
- Render it as JSX children. Never use `dangerouslySetInnerHTML` for it. Rich text needs explicit approval and a vetted sanitizer.
- Allow only expected URL protocols, normally `https:`. Block `javascript:`.
- Never pass user input to `eval`, `new Function`, `child_process`, or a dynamic `import()`.

```tsx
// ✅ Good
<p>{user.bio}</p>

// ❌ Bad
<div dangerouslySetInnerHTML={{ __html: user.bio }} />
```

## Secrets and sessions

- Keep session tokens in `HttpOnly` cookies, away from client code.
- Never log passwords, tokens, or payment payloads.
- Never expose a server secret through a public environment variable, such as `NEXT_PUBLIC_*`.
- Set CSP, `X-Content-Type-Options`, `Referrer-Policy`, and frame rules in the framework's config.

## Calls to AI models

- Keep the system prompt apart from user content, and never join untrusted text into it.
- Treat model output as untrusted input: validate it before using it.
