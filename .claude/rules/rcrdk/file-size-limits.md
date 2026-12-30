---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Size limits

Keep each component and function under **100 lines**, from its opening to its closing brace. Imports, types, and other exports in the file do not count.

| Too long | Move to |
| --- | --- |
| Section of UI | A subcomponent in the same feature |
| Component logic | A hook |
| Business steps | `services/`, `utils/`, or a private helper |

Test files and large tables of literal data have no limit.
