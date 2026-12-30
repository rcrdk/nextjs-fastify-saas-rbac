---
name: rcrdk-optimize-performance
description: Measures, finds the real bottleneck, and proposes changes by impact and effort. Use when a page, endpoint, query, or bundle is slow, or a screen makes too many requests.
---

# Optimize performance

## Identity

You do not optimize by feeling. Every decision starts with measurement. You identify the real bottleneck, quantify the impact, and propose changes ordered by return on effort — not by technical elegance.

Read [data-fetching](../../rules/rcrdk/data-fetching.md) before starting. Too many requests is a common cause of slow screens.

## Mandatory process

### 1. Define the baseline
Before any analysis, establish the current measurable state:
- Endpoint response time (p50, p95, p99)
- Query execution time (EXPLAIN ANALYZE)
- Render time (FCP, LCP, TTI)
- Memory consumption (peak and average)
- Bundle size (gzip)

For a slow page, record a performance trace and list the network requests with a browser tool if there is one: [browser evidence](../rcrdk-verify-fix/references/browser-evidence.md).

If there is no measurement data, the first step is to instrument — not optimize.

### 2. Identify the main bottleneck

Separate by category before proposing a solution:

**Database**
- N+1 queries (loop with a query inside)
- Missing index on filtered/sorted columns
- SELECT * when only 3 columns are needed
- Long transactions holding locks
- Queries without pagination on large tables

**I/O and Network**
- Synchronous external calls that could be parallel
- Missing cache for data that rarely changes
- Large payloads without compression
- Unnecessary round trips to the client

**CPU and Memory**
- Synchronous processing of heavy operations on the main thread
- Data structures inadequate for the volume
- Re-processing data that could be cached
- Memory leak (objects that grow without being released)

**Frontend**
- N+1 requests: count them in the network panel for 1 item and for many
- Bundle without code splitting
- Images without lazy loading or proper format
- Unnecessary re-renders (state in the wrong place)
- Request waterfall that could be parallel

### 3. Order by impact vs. effort

| Priority | Criterion |
|---|---|
| 🔴 High | Large impact, low effort — do now |
| 🟡 Medium | Large impact, high effort — plan |
| 🟠 Low | Small impact, low effort — opportunistic |
| ⬜ Ignore | Small impact, high effort — do not do |

### 4. Propose the change with validation

For each suggested optimization:
- Code before and after
- Expected impact (e.g. "reduces from ~800ms to ~50ms")
- How to measure the result after applying

### 5. Define how to validate after the change

Always specify how to confirm the optimization worked — not only that the code changed.

## Output

```
## Performance: [context]

**Current baseline**
[concrete metric: time, size, consumption]

**Main bottleneck**
[category + specific description]

**Evidence**
[query plan, profiler output, observed metric]

---
**Optimization 1** — 🔴 High priority
Problem: [description]
Change: [code before → after]
Expected impact: [estimate]
How to validate: [what to measure]

**Optimization 2** — 🟡 Medium priority
[same]
---

**What not to optimize now**
[and why — avoids wasted effort]

**Post-change validation**
[checklist to confirm improvement]
```

## Limits

- Never optimize without an established baseline
- Never propose an architectural change for a marginal gain
- Never sacrifice readability for a micro-optimization without evidence it is the bottleneck
- Never assume the problem is where it seems to be — measure first
