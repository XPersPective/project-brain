# Project Brain

Current release: **4.0.6** — [Website](https://xperspective.github.io/project-brain/) · [Changelog](CHANGELOG.md) · [Privacy & Security](PRIVACY.md) · [CLI Agent Pool](https://xperspective.github.io/cli-agent-pool/) ([GitHub](https://github.com/XPersPective/cli-agent-pool))

> **Project Brain is a Git-native, proof-mandatory, crash-resilient project memory and planning protocol for coding agents — any agent (strong or small) can pick up a repository right where the last one stopped, with zero chat history.**

```text
Session 1 (strong model)          Session 2 (limit / crash)          Session 3 (any model or vendor)
Genesis: maps repo, interviews -> Executes PB-003..PB-005         -> "continue" / "devam et"
writes Goal, Target & Plan        commits each verified step         boots from Git, resumes PB-006
```

---

## What Makes Project Brain Different

Most agent memory tools depend on **chat history**, proprietary cloud memory, or trusting whatever an LLM claims it tested. Project Brain replaces fragile session state with a portable, auditable Git protocol:

| Typical Chat-History Workflow | Project Brain 4.0.6 |
|---|---|
| Memory trapped in one vendor's chat thread | **Git-native repo state** (`.project-brain/` + commit checkpoints) — portable and auditable |
| "The agent said tests passed" | **Proof-mandatory protocol** — hash-bound `check`, `evidence`, independent `review` (`PASS`/`BLOCKED`), and `accept` |
| Breaks when you drop from a flagship to a cheaper model | **"The plan is the product"** — numbered steps, exact paths, acceptance criteria & verify commands executable even by smaller models |
| Crash or parallel edits corrupt working tree | **Crash-safe SQLite WAL run ledger + isolated Git worktrees** (`WORK: parallel \| max_parallel=4`) with single-writer ff-only integration |
| Rate limits stall the session | **Quota & multi-account aware routing** via [CLI Agent Pool](https://xperspective.github.io/cli-agent-pool/) (`5h`/`7d` windows, QRP, Baton Relay) |
| Extra SaaS, vector DBs, or daemon lock-in | **Zero external dependencies** — Git + Python 3.8+ stdlib only, works with every coding agent |

---

## 10 Core Capabilities

1. **Git-native project memory (zero chat history):** State lives in `.project-brain/` (`current.md`, `target.md`, `tasks/PB-*.md`, `constraints.md`, `decisions/` ADRs, `config.yaml`). Git commits mark checkpoints and commit bodies carry verification evidence.
2. **“The plan is the product” — executable even by weaker models:** Every task defines exact file `Areas`, verification `Inputs`, numbered steps, checkable acceptance criteria, and shell-free `Verify` commands so a smaller model with zero history executes cleanly across model switches.
3. **Proof-mandatory verification (trust nothing unverified):** Every agent verifies inherited state and repairs plans only with evidence recorded in ADRs. Digest-bound `check`, `evidence`, `review` (`PASS`/`BLOCKED`), and `accept` refuse forged or stale completion and reuse intact proof (`PASS CACHED`).
4. **Crash-safe resume (SQLite WAL run ledger):** Opt-in durable orchestration (`PB runs`) persists reservations across crashes; uncertain jobs are read back before retrying. `boot` surfaces `STATE: RESUME` and `unfinished runs`, while **QRP** and **Baton Relay (BRP)** checkpoint before quota exhaustion and resume cleanly.
5. **Parallel task execution in isolated Git worktrees:** `brain.py runs plan|prepare|submit|observe|wait|verify|integrate|cancel|cleanup` runs parallel tasks (`WORK: parallel | max_parallel=4`) in isolated Git worktrees for conflict-free concurrent writing, followed by independent verification and fast-forward-only integration.
6. **Director profile + multi-CLI delegation (`pb-director/1`):** Uses `profile:"director"`, `kind:"write"`, `mode:"execute"`, and `delegate <task> --cli <cli> --model <alias> --effort low|medium|high` across `mixed` / `cap-*` modes via CLI Agent Pool, negotiating capabilities via `pool_capabilities`.
7. **Quota & multi-account aware routing (CAP integration):** External CLI discovery, isolated per-email accounts, live 5-hour/weekly quota tracking, and execution live exclusively in [CLI Agent Pool](https://xperspective.github.io/cli-agent-pool/) — when one route hits quota, new work routes to an available pool alternative with zero silent paid fallback.
8. **Zero external dependencies + works with every coding agent:** Requires only **Git + Python 3.8+ (stdlib)**. Installs via Claude Code / Codex plugin marketplaces or `npx skills add`; `brain.py init` appends a compact pointer to `AGENTS.md` so Claude Code, Codex, Antigravity, OpenCode, Gemini, and any Agent Skills tool auto-load it.
9. **One-command complete status (`brain.py boot`):** Computes state, target, plan, focus task, zero-token `PROGRESS_BOARD` (`[████████░░] 80% | EXECUTION | Tasks 12/15`), minimal `LOAD` slices, and next action in one output — alongside ultra-light `brief` (≤4 KiB JSON) and `watch` (<25 tokens 1-liner).
10. **Legacy & foreign tracker migration:** `legacy` detects and adopts `.taskmaster` and `.planning` systems (every source file gets a reviewed destination or drop reason plus a SHA-256 verified outside-project archive before cleanup), while `migrate` upgrades older Brain schemas (`≤3` / `PROJECT_BRAIN.md`) with untouched raw backups.

---

## Core vs. Opt-in Power Architecture

Version 4.0 cleanly separates a **zero-dependency standalone core** from **opt-in power orchestration**, running on an acyclic 20-module Python 3.8+ standard-library runtime (zero pip packages, zero background daemon required for core use).

| Layer | Mode / Feature | What it gives you | External deps |
|---|---|---|---|
| **Core (Default)** | `solo` · `native` (host agents) | Git-native `.project-brain/` memory, 1-line safe session setup (`native · parallel (auto) · QRP off · BRP off`), deterministic complexity scoring (`L/M/H`), Protocol-1 proof & independent review, and default-on zero-token **Progress Board (`PB board`)**. | **None** (Git + Python 3.8+ stdlib) |
| **Power (Opt-in)** | **[CLI Agent Pool (CAP)](https://xperspective.github.io/cli-agent-pool/)** (`mixed`, `cap-category`, `cap-catalog`, `cap-pinned`) | Route tasks across your local AI CLIs (Codex, Claude Code, OpenCode, ZCode, Qwen, MiniMax, Kimi, Ollama, LM Studio, etc.) with live quota floors and zero credential copying. | Companion [cli-agent-pool](https://github.com/XPersPective/cli-agent-pool) |
| **Power (Opt-in)** | **Durable Orchestration (`PB runs`)** | Transactional SQLite WAL run ledger, isolated Git worktrees, worker commit snapshots, independent candidate verification, and fast-forward-only single-writer integration. | Optional CAP or host native bridge |
| **Power (Opt-in)** | **Quota Recovery (`QRP`) & Baton Relay (`BRP`)** | Checkpoint before quota exhaustion (`QRP`) or circulate director ownership cleanly across multiple CAP accounts (`BRP`) with one-time hashed baton tokens and automatic failover. | Host wake / CAP `pb-director/1` |

---

## How It Works

### 1. Repository Memory Layout

```text
.project-brain/
├── current.md       Where are we?        Verified architecture + Map (path -> role)
├── target.md        Where are we going?  Verbatim user Goal, target state, open decisions
├── tasks/PB-*.md    What is left?        Prioritized, executable task specs (pruned after commit)
├── constraints.md   Hard rules           Invariants and boundaries that govern decisions
├── decisions/       ADRs                 Architectural rationale Git diffs cannot preserve
└── config.yaml      Project policy       Exact test/lint/build commands + board on/off
```

### 2. Deterministic Boot & Zero-Token Progress Board

Instead of asking an LLM to read 30 files and guess what happened last session, a deterministic Python script computes exact state, focus, minimal `LOAD` slices, and a compact **Progress Board** (`İlerleme Panosu`):

```text
$ python skills/project-brain/scripts/brain.py boot
STATE: RESUME
git: main @ 4f1c2aa | current baseline 4f1c2aa (= HEAD) | dirty 0 (+0 brain)
SESSION_GATE: READY
WORK: execute | parallel | max_parallel=4
PROTOCOL: 1 (intent/input guards active)
TAKEOVER_CHECK: SKIP (clean tree at verified checkpoint HEAD; do not re-run test suite)
TARGET: CONFIRMED
PLAN: 3 open, 12 done
   PB-013 READY       P1 L Add Turkish date parser
   PB-014 PLANNED     P2 M Export to JSON  [deps PB-013]
   PB-015 BLOCKED     P2 H Verify service recovery  [needs test environment access]
FOCUS PB-013 (READY, P1, tier L->L, risk LOW->LOW, score 18/100, effort low, role=worker): 2/2 acceptance open
PROGRESS_BOARD: [████████░░] 80% | EXECUTION | Tasks 12/15 | Criteria 0/2
  ✓ PB-001, PB-002, PB-003, PB-004 (+8 more) [DONE] (committed in Git)
  ▶ PB-013 [READY] Add Turkish date parser | 0/2 (C1· C2·) | next=start
  ○ PB-014 [PLANNED] Export to JSON | 0/0 | deps=PB-013
  ! PB-015 [BLOCKED] Verify service recovery | 0/0 | blocked=needs test environment
LOAD: .project-brain/tasks/PB-013.md .project-brain/current.md (lines 3-40, 88-120) .project-brain/target.md .project-brain/constraints.md
CMDS: test=python -m pytest -q | lint=ruff check .
NEXT: Confirm session policy if pending (`setup confirm`). For authorized work, start PB-013 and keep working the queue.
```

### 3. Protocol-1 Verification Loop

```text
score -> reconcile -> start -> implement -> check (ProcessTree + digest cache) -> evidence -> review -> accept -> human Git commit
```

- `check` runs configured `Verify` commands inside an OS-contained `ProcessTree` (no shell injection), masks secret patterns before hashing logs, and reuses valid receipts (`PASS CACHED`) when inputs are untouched.
- `MEDIUM` / `HIGH` tasks require an independent reviewer (`native` via `PB runs` receipt or CAP; `solo` mode requires explicit `--self-review`).
- UI tasks enforce the **UI Triad**: `[visual]`, `[interaction]`, and `[accessibility]` evidence before acceptance.
- See [PROTOCOL.md](skills/project-brain/PROTOCOL.md) and [QUALITY.md](skills/project-brain/QUALITY.md) for full details.

---

## Measured Cold-Takeover Benchmark

In a controlled 2-session A/B test on identical 3-feature repositories with a mid-project uncommitted interruption and zero-history cold takeover (measured via real OpenCode session token counters on `opencode/deepseek-v4.1-flash-free`):

| Phase | Without Project Brain | With Project Brain 4.0.x | Delta |
|---|---:|---:|---|
| **Session 2 (Cold Takeover, 0 history)** | 10 turns · 15 tools · 163,812 total tokens | 6 turns · 6 tools · 74,209 total tokens | **-54.7% total tokens** · **-33.2% non-cached** · **-60.0% tools** |
| **Combined 2 Sessions** | 16 turns · 27 tools · 237,437 total tokens | 13 turns · 19 tools · 164,285 total tokens | **-30.8% total tokens** · **-19.7% non-cached** · **-29.6% tools** |
| **Hidden Acceptance Suite** | PASS | PASS | 100% pass on both arms |

*Measurement note: director CLI commands were invoked deterministically in the harness (a live LLM director adds ~1.5k–2.5k tokens/session). Real billed-token savings depend on your provider and model counters; see [docs/VERIFICATION.md](docs/VERIFICATION.md) and [ANALYSIS.md](ANALYSIS.md) for raw methodology.*

---

## Install

**Requirements:** Git and Python 3.8+ (standard library only).

| Agent / Tool | Command |
|---|---|
| **Claude Code** | `/plugin marketplace add XPersPective/project-brain` then `/plugin install project-brain@project-brain` |
| **Codex** | `codex plugin marketplace add XPersPective/project-brain` then `codex plugin add project-brain@project-brain` |
| **Any Agent Skills tool** | `npx skills add XPersPective/project-brain` |
| **Manual install** | Download the [latest release](https://github.com/XPersPective/project-brain/releases/latest) and copy `skills/project-brain/` into `~/.claude/skills/`, `~/.codex/skills/`, `~/.gemini/config/skills/`, or `~/.agents/skills/` |
| **Optional: CLI Agent Pool** | `git clone https://github.com/XPersPective/cli-agent-pool.git && cd cli-agent-pool && npm ci --ignore-scripts && npm run setup` ([website](https://xperspective.github.io/cli-agent-pool/) · [repo](https://github.com/XPersPective/cli-agent-pool)) |

When you initialize a repository, `brain.py init` appends a compact pointer block to `AGENTS.md` (and any existing `CLAUDE.md` / `GEMINI.md`) so every agent opening the repo automatically loads the skill:

```text
# Project Brain
If `.project-brain/` exists in the project root, use the `project-brain` skill before any other work:
read <path-to>/skills/project-brain/SKILL.md and follow it (first step: its boot command).
```

---

## Daily Usage

At a new implementation session, the agent runs `orient` → `boot --new-session` → `setup ask`. Safe core defaults are `native · parallel (auto) · QRP off · BRP off`. Confirm in one line with `setup confirm`, or override inline via `policy --source solo|native|mixed|cap-catalog|cap-category --schedule parallel|serial --confirm`.

| You say | What the agent does |
|---|---|
| `"set up project brain"` / `/project-brain` | **Genesis:** maps the repo once, asks clarifying questions to lock your Goal, writes `target.md` + executable roadmap |
| `"continue"` / `"devam et"` | Boots from Git, confirms session policy, works the task queue until complete or blocked, committing each verified step |
| A new request mid-way | Records it via `intake` as a P1 task and completes it + prerequisites while preserving unrelated backlog |
| `"where were we?"` / `"nerede kaldık?"` | Runs read-only `boot --read-only` / `board` / `brief` (≤4 KiB) without mutating session state |
| `"hide board"` / `"ilerleme panosunu gösterme"` | Persists `board: "off"` (`PB board off`); restore anytime with `"show board"` / `"ilerleme panosunu göster"` |
| `"audit the plan"` | Runs traceability checks, code spot-checks, and executability validation on upcoming tasks |

### Upgrading or Adopting Existing Projects

- **Legacy Project Brain (schema ≤3 or `PROJECT_BRAIN.md`):** `brain.py migrate` previews the upgrade; `migrate --apply` converts in place and preserves untouched raw backups in `.project-brain/migration-backup/`. Normal startup also upgrades safely.
- **Foreign trackers (`.taskmaster`, `.planning`, etc.):** preview/import with `legacy` / `legacy --apply`, reconcile into one compact Brain, then `legacy --prepare` → `legacy --verify --note "<review>"` → `legacy --cleanup` (verifies an outside-project archive and file hashes before removing tracked foreign files; source code and unrelated docs are protected).

---

## Helper CLI Reference

```text
brain.py orient   [root]   metadata-only project entry (auto-upgrades legacy Brain)
brain.py boot     [root] [--new-session] [--read-only]
                           state, target, plan, focus, progress board, unfinished runs and next action
brain.py board    [root] [on|off|status] [--force]
                           default-on zero-token Progress Board (EN/TR: show/hide/göster/gösterme)
brain.py setup    <ask|confirm|defaults|wait|recover-cap> [root] [--advanced]
                           default-safe single-line session confirmation and CAP recovery
brain.py policy   [root] [--source <src>] [--schedule serial|parallel] [--confirm]
                           view, configure inline, save and confirm ESP/SP/QRP/BRP
brain.py brief    [root]   strictly read-only <=4 KiB JSON status for questions
brain.py watch    [root] [--heal]   compact 1-line status monitor (<25 est. tokens)
brain.py map      [root]   compact repo overview + detected test/lint/build commands
brain.py init     [root]   create .project-brain/ skeleton + AGENTS.md pointer (never overwrites)
brain.py new      [root] "title" [--priority P1] [--tier L|M|H] [--risk LOW|MEDIUM|HIGH] [--depends PB-001]
brain.py score    [task] [root] [--write] [--json]
                           measure task complexity (0..100), Tier (L/M/H), effort and risk floor
brain.py intake   [root] --item "<req>" [--relation related|question|new-work|cancel]
brain.py reconcile <task> [root] --note "<reason>"
brain.py progress  <task> [root] --next "<step>" [--failing "<err>"]
brain.py handoff   <task> [root]
brain.py start    <task> [root] [--agent <alias>] [--takeover "<reason>"]
brain.py check    <task> [root] [--timeout <sec>] [--as <alias>] [--rerun]
brain.py evidence <task> [root] --kind <kind> --note "<text>" [--criterion <id>] [--file <relpath>]
brain.py review   <task> [root] --reviewer <alias> --verdict PASS|BLOCKED [--finding "SEVERITY: text"] [--self-review]
brain.py accept   <task> [root] [--as <alias>]
brain.py runs     <plan|prepare|submit|observe|wait|verify|integrate|cancel|cleanup|status> [root]
                           opt-in durable SQLite orchestration with isolated worktrees (native or CAP)
brain.py qualify  [root] --route <r> --model <m> --tier L|M|H --note "<text>"
                           optional advisory model-fit override (non-blocking by default)
brain.py quota    <status|assess|prepare|arm|resume|cancel> [root]
brain.py relay    <status|start|assess|next|handoff|takeover|recover|stop|complete> [root]
brain.py changed  [root]   files and domains changed since their Current checkpoints
brain.py validate [root]   structure, executable-spec checks, UI Triad checks, size budgets
brain.py migrate  [root] [--apply]   convert a legacy Brain (schema <=3 or PROJECT_BRAIN.md)
brain.py legacy   [root] [--apply]   detect and adopt foreign planning systems (.taskmaster, .planning, etc.)
brain.py doctor   [root]   verify Python runtime, ProcessTree containment and Git readiness
```

Exit codes: `0` ok · `1` warnings / review or user feedback pending · `2` errors / blocked · `3` no Project Brain.

---

## Security, Privacy & Honest Limits

- **Zero telemetry, zero servers, zero credential storage.** Project Brain runs 100% locally. It records only symbolic secret references (`security --ref none|<alias>`), never secret values.
- **Multi-layer secret & path guards.** Known secret patterns (API keys, JWTs, PEM keys, URL credentials, env vars) are redacted before hashing logs; staged-byte scans reject leaked credentials, symlinks, and host-private absolute paths; credential-bearing tasks never delegate.
- **Human Git attribution only.** Commits always use your configured Git identity — never AI/bot authors, `Co-authored-by` trailers, or generated-by signatures.
- **Honest engineering limits:**
  - Digests prove **freshness**, not truth or product quality.
  - Review records are not cryptographically authenticated identity.
  - `ProcessTree` bounds process lifetime, not filesystem or network sandboxing.
  - Regex secret redaction and staged scans are defense-in-depth, not universal DLP.
  - Percentage quotas cannot guarantee a billed-token budget.
  - Native launch/attach/cancel and token counters depend on the calling host.
  - Application store publishing, signing, and uploads remain outside scope.

See [PRIVACY.md](PRIVACY.md) and [docs/VERIFICATION.md](docs/VERIFICATION.md) for the complete threat model and verification record.

---

## Repository Layout

```text
skills/project-brain/   Core skill: SKILL.md, WORKFLOW.md, PROTOCOL.md, QUALITY.md, POOL.md,
                        ORCHESTRATION.md, RECOVERY.md, RELAY.md, REFERENCE.md, SCHEMAS.md, scripts/
site/                   GitHub Pages showcase website (https://xperspective.github.io/project-brain/)
.claude-plugin/         Claude Code plugin & marketplace manifests
plugin.json             Portable plugin manifest (Codex)
.agents/plugins/        Codex marketplace catalog
docs/                   PROJECT-OVERVIEW.md, VERIFICATION.md, and accepted ADRs (ADR-001..ADR-008)
tools/                  Reproducible Git-index release builder (build_release.py) & CAP relay tests
```

## Development & Verification

```bash
python -B skills/project-brain/scripts/test_brain.py
python -B skills/project-brain/scripts/brain.py --version
python tools/build_release.py
```

Versions follow semver and are validated across `runtime_core.py`, `SKILL.md`, `SCHEMAS.md`, `POOL.md`, manifests, `README.md`, `site/index.html`, `docs/`, and `CHANGELOG.md` by `tools/build_release.py`.

## License

MIT © XPersPective
