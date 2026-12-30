---
paths:
  - '**/*.{ts,tsx,js,jsx}'
---

# Data fetching

**The number of requests must not grow with the number of items shown.** One request for a list followed by one per item is an N+1 problem.

## In the browser

- Do not fetch or call a query hook inside a list item. The parent fetches the collection and passes data down.
- `Promise.all(ids.map(fetchOne))` is still N+1. It hides the delay, not the request count.
- For bulk changes, send one mutation and invalidate the cache once.

Get related data in this order: fields in the list response, one batch request by ids, then a server-side aggregate endpoint.

When no batch endpoint exists, say so and propose one. Do not quietly ship the loop. If the user accepts it, limit concurrency and say why in a comment.

```tsx
// ✅ Good: 50 posts, 2 requests
const { data: posts = [] } = useQuery({ queryKey: ['posts'], queryFn: getPosts })
const authorIds = [...new Set(posts.map((post) => post.authorId))].sort()
const { data: authors = [] } = useQuery({
  queryKey: ['users', authorIds],
  queryFn: () => getUsersByIds(authorIds),
  enabled: authorIds.length > 0,
})

// ❌ Bad: 50 posts, 51 requests
function PostRow({ post }: Readonly<PostRowProps>) {
  const { data: author } = useQuery({ queryKey: ['user', post.authorId], queryFn: () => getUser(post.authorId) })
}
```

Allowed: details fetched on demand when a row is opened, if bounded and cached, and components that share one cached query.

## On the server

Do not query inside a loop. Use a join, an `IN` query, the ORM's relation loading, or a loader created per request.

## Waterfalls

Requests that do not depend on each other start together.

## Check it

Test that the request count is the same for 1 item and for many. In reviews, N+1 over an unbounded list is **Critical**; otherwise it is **Important**.
