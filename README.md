<div align="center">

# Engineering Skills for Coding Agents

**Hand-written skills that review your code like a senior engineer — with guardrails, not vibes.**

<!-- BEGIN:STATS -->
**3** skills · **1** categories · **3** agents covered · last updated 2026-12-12
<!-- END:STATS -->

[Why](#why-these-exist) · [Install](#install) · [Skills](#skills) · [Design rules](#design-rules-for-every-skill-here) · [License](#license)

</div>

---

## Why these exist

Search "agent skills" and you get 800 creative skills — landing pages, video ads, slide decks —
and almost nothing for the work that actually blocks a release: **the diff you're afraid to merge.**

These skills target that gap. Each one:

- reads real artifacts (specs, migration files, CI logs) instead of guessing
- refuses to say "safe" when the input doesn't prove it — it says `RISKY` and names what's missing
- produces a fixed output format, so it's diffable and reviewable in a PR
- is MIT, plain markdown, no dependencies, no telemetry

## Install

```bash
git clone https://github.com/heavenlxj/agent-skills-engineering.git
cd agent-skills-engineering
./install.sh claude-code      # → ~/.claude/skills/
./install.sh codex            # → ~/.codex/skills/
./install.sh all               # both
```

Or copy a single skill:

```bash
cp -r skills/sql-migration-review ~/.claude/skills/
```

Then just ask your agent: *"review this migration with the sql-migration-review skill"*.

## Skills

<!-- BEGIN:CATEGORIES -->
| Category | Skills | Jump |
|---|---:|---|
| Engineering | 3 | [browse](#engineering) |
<!-- END:CATEGORIES -->

<!-- BEGIN:SKILLS -->
### Engineering (3)

| Skill | Works with | Output | License |
|---|---|---|---|
| [API Contract Diff](https://github.com/heavenlxj/agent-skills-engineering/tree/main/skills/api-contract-diff) | Claude Code, Codex, Cursor | diff-report | MIT |
| [Flaky Test Triage](https://github.com/heavenlxj/agent-skills-engineering/tree/main/skills/flaky-test-triage) | Claude Code, Codex, Cursor | triage-report | MIT |
| [SQL Migration Review](https://github.com/heavenlxj/agent-skills-engineering/tree/main/skills/sql-migration-review) | Claude Code, Codex, Cursor | review-report | MIT |
<!-- END:SKILLS -->

### What each one actually catches

**API Contract Diff** — a removed path, a narrowed nullable, an enum value someone deleted.
Tells you `BREAKING / RISKY / SAFE` and the version bump, before clients find out.

**SQL Migration Review** — `CREATE INDEX` without `CONCURRENTLY` on a 12M-row table,
`NOT NULL` without default, DDL mixed with long DML in one transaction.
Returns `DO NOT RUN AS-IS` with the rewritten statements.

**Flaky Test Triage** — separates genuinely broken tests from flaky ones from CI infra failures,
using cross-run evidence. Refuses to call something flaky from a single log.

## Design rules for every skill here

1. **Inputs are stated and missing inputs are named.** No skill silently assumes table size or spec version.
2. **Output format is fixed.** Same headings every run → you can diff two runs and see what changed.
3. **Guardrails section is mandatory.** Every skill says what it must *not* do (e.g. "never claim SAFE when nullability is unknown").
4. **Read-only by default.** These skills review; they don't rewrite your repo unasked.
5. **One file, no dependencies.** A skill is markdown an agent reads. If it needs a script, the script goes next to it with a comment explaining why.

## Contributing

Open a PR with a new folder under `skills/` containing `SKILL.md` (frontmatter: `name`, `description`, `license`),
add the entry to `data/skills.json`, run `npm run build`. CI validates that your entry is well-formed and the
README tables are in sync — see [CONTRIBUTING.md](CONTRIBUTING.md).

## More skills

Creative and output-focused skills (video, image, slides, web) will be indexed in
**[awesome-agent-skills](https://github.com/heavenlxj/awesome-agent-skills)**,
with a browsable marketplace (previews, demos, one-click install) at **skillora.studio** — *launching soon*.

## License

MIT. Use them, fork them, ship them inside your company. Attribution appreciated, not required.
