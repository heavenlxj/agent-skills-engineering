---
name: flaky-test-triage
description: Cluster failures from a CI test log and identify which are flaky, which are real, and which are environmental. Use when a test suite fails intermittently, or when CI is red on a branch that passes locally.
license: MIT
---

# Flaky Test Triage

Take a CI log (or several runs of the same suite) and produce a **triage table** that separates
three things people constantly confuse: genuinely broken tests, genuinely flaky tests, and
environment/infra failures.

## When to use

- CI is red but the same commit passes locally
- A test fails, passes on retry, and nobody knows why
- Before blaming a PR for a failure that smells environmental

## Inputs

- At least one CI log; **two or more runs of the same suite is far better** (that's what makes flakiness provable)
- The test command and the CI image/runner, if available

If only one log exists, say up front: "single-run input — flakiness cannot be proven, only suspected."

## Procedure

1. **Extract failures.** Collect every failed test with its message and the first stack frame inside the repo (not in `node_modules`/`site-packages`).
2. **Cluster by signature.** Normalize away noise so the same bug groups together:
   - strip UUIDs, timestamps, ports, temp paths, memory addresses
   - strip timing numbers (`took 1.2s`)
   - keep the assertion text and the exception type
3. **Classify each cluster:**

| Signal | Classification |
|---|---|
| Same test fails in run A, passes in run B, no code change | **FLAKY** |
| Deterministic assertion mismatch (expected 3, got 2) | **REAL** |
| `ECONNREFUSED`, `Timeout waiting for localhost:5432`, DNS errors | **ENV** |
| Timeout on a test that does real I/O or sleeps | **FLAKY (timing)** — unless the service is genuinely down |
| `OOM`, `Killed`, `exit code 137` | **ENV (resource)** |
| Order-dependent: passes alone, fails in suite | **FLAKY (shared state)** — say which test ran before it |

4. **For FLAKY clusters, name the mechanism.** Pick one and justify: shared mutable state, wall-clock/timezone, unawaited async, port collision, network dependency, random data without a seed, retry-without-reset.
5. **Output the triage table**, real failures first.

## Output format

```markdown
# Flaky Test Triage — <suite> @ <commit>

Input: <N runs> · Failures: <count> · Clusters: <count>

## REAL failures (fix the code)
| Test | Signature | First bad frame | Why it's real |
|---|---|---|---|

## FLAKY (fix the test)
| Test | Mechanism | Evidence | Suggested fix |
|---|---|---|---|
| `orders.spec › applies discount` | shared state: previous test leaves `cart.items` populated | passes alone, fails after `adds item` | reset cart in `beforeEach` |

## ENV (fix the pipeline)
| Test | Signal | Likely cause |
|---|---|---|
| `db.spec › connects` | ECONNREFUSED 127.0.0.1:5432 | service not started before suite |

## Recommended order of work
1. ... (real first — they hide behind the flaky noise)
```

## Guardrails

- **Never label a failure FLAKY without cross-run evidence.** With one run, the strongest label allowed is `SUSPECTED FLAKY`.
- Do not suggest `retry` as a fix for a REAL failure — that turns a bug into a slower bug.
- Do not paste entire logs. Clusters + one representative excerpt per cluster.
- If the log is truncated before the failure message, say so and ask for the full job log rather than inferring.

---

*More engineering skills: [agent-skills-engineering](https://github.com/heavenlxj/agent-skills-engineering) · browsable index: [awesome-agent-skills](https://github.com/heavenlxj/awesome-agent-skills)*
