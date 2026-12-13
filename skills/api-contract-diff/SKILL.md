---
name: api-contract-diff
description: Compare two OpenAPI/Swagger specs and produce a breaking-change report before you ship. Use when releasing an API version, reviewing a PR that touches schemas, or when clients start failing after a deploy.
license: MIT
---

# API Contract Diff

Produce a **breaking-change report** between a baseline API spec and a candidate spec.
The goal is to catch client-breaking changes *before* deploy, not after.

## When to use

- Shipping a new API version or changing an endpoint
- A PR touches `openapi.yaml` / `swagger.json` / generated types
- Clients broke after a deploy and you need to prove what changed

## Inputs

Ask the user for two files (paths or URLs):

1. **baseline** — the spec currently in production
2. **candidate** — the spec about to ship

If only one is given, use `git show <last-release-tag>:openapi.yaml` for the baseline.

## Procedure

1. **Load and normalize both specs.** If YAML fails to parse, stop and report the parse error with line number — do not guess.
2. **Resolve refs shallowly.** Inline `$ref`s for schemas referenced by changed paths. Do not expand the whole document (specs with deep refs blow up context).
3. **Diff by these dimensions, in this order:**

| Dimension | Breaking? | Check |
|---|---|---|
| Path removed | YES | a path present in baseline, absent in candidate |
| Method removed | YES | same path, method gone |
| New required request field | YES | unrequestable by existing clients |
| Field removed from response | YES | clients reading it break |
| Type changed | YES | `string` → `integer`, `int32` → `int64` (note as risky if widening) |
| Enum value removed | YES | clients may branch on it |
| Nullability narrowed | YES | `nullable: true` → `false` |
| Required → optional | no | safe |
| New optional field | no | safe |
| New endpoint | no | safe |

4. **Classify each difference** as `BREAKING`, `RISKY`, `SAFE`. Be conservative: if you cannot determine nullability, mark `RISKY` and say why.
5. **Output the report** in the format below.

## Output format

```markdown
# API Contract Diff — <baseline ref> → <candidate ref>

## Verdict: <SAFE TO SHIP | SHIP WITH MIGRATION | BREAKING>

## Breaking changes (N)
### `DELETE /v1/users/{id}` — path removed
- **Impact**: any client calling this endpoint gets 404
- **Evidence**: baseline line 142, absent in candidate
- **Migration**: deprecate for one minor version, return 410 with `Link: </v2/users>`

## Risky changes (N)
...

## Safe changes (N)
... (one line each, no detail)

## Suggested version bump
MAJOR — because breaking changes > 0
```

## Guardrails

- **Never say "safe" when a field's nullability is unknown** — say `RISKY` and name the field.
- Do not reformat the specs or write files. This skill only reads and reports.
- If the specs are in different versions of the OpenAPI standard (3.0 vs 3.1), note it at the top of the report; some diffs are artifacts of the standard change.
- If either spec is > 2MB, diff only the paths the user names, and say so explicitly.

---

*More engineering skills: [agent-skills-engineering](https://github.com/heavenlxj/agent-skills-engineering) · browsable index: [awesome-agent-skills](https://github.com/heavenlxj/awesome-agent-skills)*
