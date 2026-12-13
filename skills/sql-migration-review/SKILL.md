---
name: sql-migration-review
description: Review a SQL migration for lock risk, data loss and rollback safety before it runs in production. Use when a PR adds a file under migrations/, or before a deploy that includes schema changes.
license: MIT
---

# SQL Migration Review

Review one migration file and return a **risk report with a go / no-go verdict**.
The failure mode this prevents: a migration that takes a lock on a big table and takes the site down at 3am.

## When to use

- A PR adds or edits something in `migrations/`, `alembic/versions/`, `db/migrate/`
- Before running a migration on a production database
- After a failed migration, to work out what state the schema is in

## Inputs

- The migration file (SQL, or a migration that generates SQL)
- **Table size matters more than the SQL.** Ask for row counts of touched tables:
  `SELECT relname, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC LIMIT 20;`
  If the user can't provide it, state the assumption (e.g. "assuming < 100k rows") in the report.

## Procedure

1. **Classify each statement** by lock and rewrite behaviour:

| Statement | Locks | Rewrites table? | Risk on >1M rows |
|---|---|---|---|
| `ALTER TABLE ... ADD COLUMN ... NOT NULL DEFAULT x` | ACCESS EXCLUSIVE | PG 11+ no (fast default) | low, but still brief lock |
| `ALTER TABLE ... ALTER COLUMN TYPE ...` | ACCESS EXCLUSIVE | YES | **high — blocks writes** |
| `CREATE INDEX` (no CONCURRENTLY) | SHARE, blocks writes | — | **high** |
| `CREATE INDEX CONCURRENTLY` | none (2 passes) | — | low, but cannot run in a transaction |
| `ADD CONSTRAINT FOREIGN KEY` | ACCESS EXCLUSIVE on both | — | **high**; use `NOT VALID` then `VALIDATE` |
| `UPDATE` on whole table | row locks + bloat | YES | **high**; batch it |
| `DROP COLUMN` | ACCESS EXCLUSIVE | no (PG) but irreversible | medium |
| `TRUNCATE` / `DELETE` without WHERE | ACCESS EXCLUSIVE | — | **data loss** |

2. **Check transaction safety.** `CREATE INDEX CONCURRENTLY` and `ALTER TYPE ... ADD VALUE` cannot run inside a transaction. If the runner wraps migrations in a transaction (Django, Alembic default, Rails), flag it.
3. **Check rollback.** Is there a `down`/`downgrade`? If the migration drops or rewrites data, a rollback is impossible without a backup — say so.
4. **Check for the classic killers:** missing `IF NOT EXISTS` (breaks re-runs), DDL mixed with long-running DML in one file, and `SET lock_timeout` absent.
5. **Output the report.**

## Output format

```markdown
# Migration Review — <filename>

## Verdict: <SAFE | RUN WITH CAUTION | DO NOT RUN AS-IS>

## Statement-by-statement
| # | Statement | Lock | Rewrite | Risk | Note |
|---|---|---|---|---|---|

## Blockers (must fix)
1. `CREATE INDEX idx_orders_user ON orders(user_id)` on a 12M-row table without CONCURRENTLY
   → rewrite as: `CREATE INDEX CONCURRENTLY idx_orders_user ON orders(user_id);` run outside the migration transaction

## Rollback
<possible / impossible without backup> — <why>

## Recommended execution
1. `SET lock_timeout = '3s';`
2. run step 1 in its own transaction
3. ...
```

## Guardrails

- **Never approve a migration adding a NOT NULL column without a default** on a populated table — it fails outright in older PG and requires a backfill.
- Do not run the migration. Read-only review.
- If table size is unknown, cap the verdict at `RUN WITH CAUTION` and say what data you need.
- If the migration touches a table you cannot see (no schema given), ask for `\d <table>` instead of guessing column types.

---

*More engineering skills: [agent-skills-engineering](https://github.com/heavenlxj/agent-skills-engineering) · browsable index: [awesome-agent-skills](https://github.com/heavenlxj/awesome-agent-skills)*
