# Contributing

We accept skills that make a coding agent **review something real**. If it doesn't read an artifact
(spec, migration, log, lockfile, diff) and produce a fixed-format report, it probably belongs elsewhere.

## Add a skill

1. `mkdir skills/<skill-slug>` and write `SKILL.md` with this frontmatter:

```markdown
---
name: skill-slug
description: One sentence — what it reads, what it outputs, when to invoke it.
license: MIT
---
```

2. Follow the structure every skill here uses:

```
# <Title>

<one paragraph: the failure mode this prevents>

## When to use
## Inputs            ← and what to do when an input is missing
## Procedure         ← numbered, with tables where a decision is mechanical
## Output format     ← fixed headings, so two runs are diffable
## Guardrails        ← what the skill must NOT do
```

3. Add the entry to `data/skills.json`, then:

```bash
npm run build   # regenerates README tables
npm run check   # what CI runs
```

## Rejection criteria

- Advice-shaped prompts ("you are a senior engineer, review this") — no procedure, no output contract
- Skills that modify the repo as their default action
- Skills that claim safety without evidence (e.g. "this migration is safe" with no table size)
- Anything under a license we can't redistribute as MIT

## Review process

One maintainer review. We check: does the skill name its inputs, does it have guardrails,
does the output format hold when run twice on the same input. Merge takes ~2 days.
