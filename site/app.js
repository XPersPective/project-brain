(() => {
  "use strict";

  const INSTALL_CMDS = {
    claude: "/plugin marketplace add XPersPective/project-brain && /plugin install project-brain@project-brain",
    codex: "codex plugin marketplace add XPersPective/project-brain && codex plugin add project-brain@project-brain",
    npx: "npx skills add XPersPective/project-brain",
    cli: "python skills/project-brain/scripts/brain.py boot"
  };

  const FILE_SAMPLES = {
    current: {
      path: ".project-brain/current.md",
      badge: { en: "Updated at verified checkpoints", tr: "Doğrulanmış checkpoint'lerde güncellenir" },
      code: `# Current Architecture (baseline: 4f1c2aa)

## Summary
Invoice CLI & REST service (Python 3.11 + SQLite WAL).

## Map (path -> role)
- src/parser/dates.py    -> ISO + locale date parser
- src/export/json_out.py -> deterministic invoice serializer
- tests/test_dates.py    -> parser unit & regression suite

## Verified Commands
- test: python -m pytest -q
- lint: ruff check .`
    },
    target: {
      path: ".project-brain/target.md",
      badge: { en: "Goal locked by user confirmation", tr: "Kullanıcı onayıyla kilitlenen hedef" },
      code: `Status: CONFIRMED

## Goal (verbatim from user)
"Build a fast offline invoice tool that parses Turkish and ISO
dates, exports clean JSON reports, and never loses draft data."

## Target State
- Deterministic Turkish/ISO parser with zero third-party deps
- Atomic JSON export with schema validation
- Full automated regression suite`
    },
    task: {
      path: ".project-brain/tasks/PB-013.md",
      badge: { en: "Executable spec for any model size", tr: "Her modelin uygulayabileceği görev spec'i" },
      code: `ID: PB-013
Status: READY | Priority: P1 | Tier: L | Risk: LOW
Areas: src/parser/dates.py, tests/test_dates.py
Inputs: src/parser/locales.py
Secrets: none

## Steps
1. Add DD.MM.YYYY and Turkish month-name parsing in dates.py.
2. Cover leap years and invalid strings in test_dates.py.

## Acceptance
- [ ] C1: Parses 26.12.2026 and "26 Aralık 2026" to 2026-12-26
- [ ] C2: Rejects invalid dates with ValueError

## Verify
- python -m pytest tests/test_dates.py -q`
    },
    constraints: {
      path: ".project-brain/constraints.md",
      badge: { en: "Rules every session enforces", tr: "Her oturumda korunan sert kurallar" },
      code: `# Constraints

- Python 3.8+ standard library only (no runtime pip deps).
- Never store API keys, tokens, or private user paths in Git.
- Commits use the user's human Git identity only.
- Breaking schema changes require an ADR in decisions/.`
    },
    adr: {
      path: ".project-brain/decisions/ADR-008.md",
      badge: { en: "Rationale Git diffs cannot keep", tr: "Git diff'in saklayamadığı mimari karar" },
      code: `# ADR-008: Acyclic Core & CAP Separation

## Decision
Keep Core Project Brain standalone (solo / host native, zero
external deps) and isolate external CLI discovery, auth, and
quotas exclusively in the companion cli-agent-pool repo.

## Consequences
- 20 runtime modules have 0 circular or lazy internal imports.
- Fresh repos start in 1 line with zero external setup.`
    },
    config: {
      path: ".project-brain/config.yaml",
      badge: { en: "Project commands & board preference", tr: "Proje komutları ve pano ayarı" },
      code: `schema_version: 4
skill_version: "4.0.6"
board: "on"
git:
  commit: ask
  push: ask
commands:
  test: "python -m pytest -q"
  lint: "ruff check ."`
    }
  };

  const PROTO_STEPS = {
    score: {
      en: {
        title: "1. Deterministic complexity scoring",
        desc: "Scores task surface, file count, and risk floor (0..100) into Tier L, M, or H so cheap models handle simple work and flagship models focus on high-risk architecture."
      },
      tr: {
        title: "1. Deterministik karmaşıklık puanlama",
        desc: "Görev kapsamını, dosya sayısını ve risk tabanını (0..100) puanlayarak L, M veya H seviyesine ayırır; basit işleri hızlı modeller, kritik mimariyi güçlü modeller üstlenir."
      },
      code: `$ brain.py score PB-013 --write
PB-013: score=18/100 | tier=L | effort=low | risk=LOW
recommended_role: worker (L)`
    },
    reconcile: {
      en: {
        title: "2. Intent & input reconciliation",
        desc: "Binds the task to confirmed Target intent, Constraints, ADRs, Areas, and verification Inputs. If the user's Goal changes later, stale tasks must be reconciled before continuing."
      },
      tr: {
        title: "2. Hedef ve girdi uzlaştırma",
        desc: "Görevi onaylı Hedef, Kısıtlar, ADR'ler, dosya alanları ve doğrulama girdilerine bağlar. Hedef değişirse eski görevler güncellenmeden ilerlenmez."
      },
      code: `$ brain.py reconcile PB-013 --note "Aligned with confirmed Goal"
RECONCILED PB-013 | intent_hash=9a4e1c2f | areas=2 | inputs=1`
    },
    start: {
      en: {
        title: "3. Explicit task ownership",
        desc: "Transitions the task to IN_PROGRESS and binds a concrete implementer identity so independent reviewers can later verify that the author did not review their own code."
      },
      tr: {
        title: "3. Açık görev sahipliği",
        desc: "Görevi IN_PROGRESS durumuna alır ve somut uygulayıcı kimliğini kaydeder; böylece bağımsız inceleyici aynı modelin kendi kodunu onaylamasını engeller."
      },
      code: `$ brain.py start PB-013 --agent claude-sonnet
STARTED PB-013 | owner=claude-sonnet | status=IN_PROGRESS`
    },
    check: {
      en: {
        title: "4. Shell-free ProcessTree verification & proof cache",
        desc: "Runs Verify commands without a shell inside an OS-contained ProcessTree, masks secrets before hashing logs, and reuses PASS CACHED receipts when sources and inputs are untouched."
      },
      tr: {
        title: "4. Kabuksuz ProcessTree doğrulama ve kanıt önbelleği",
        desc: "Verify komutlarını kabuk enjeksiyonu olmadan ProcessTree içinde çalıştırır, gizli kalıpları maskeler ve dosyalar değişmediyse PASS CACHED ile gereksiz tekrarı önler."
      },
      code: `$ brain.py check PB-013
CHECK PB-013: PASS (0.8s) | digest=7c3b91a0 | secrets_redacted=0
# On next cold session with unchanged files:
CHECK PB-013: PASS CACHED (0.0s, reused intact receipt)`
    },
    evidence: {
      en: {
        title: "5. Structured evidence & UI Triad",
        desc: "Records criterion-level evidence tied to real files. Frontend/UI tasks enforce the UI Triad — [visual], [interaction], and [accessibility] proof — before review."
      },
      tr: {
        title: "5. Yapılandırılmış kanıt ve UI Üçlüsü",
        desc: "Gerçek dosyalara bağlı kabul kriteri kanıtlarını kaydeder. Arayüz görevlerinde [visual], [interaction] ve [accessibility] kanıtları zorunlu tutulur."
      },
      code: `$ brain.py evidence PB-013 --criterion C1 --kind test --note "All TR month formats verified"
EVIDENCE PB-013: C1 recorded (digest=7c3b91a0)`
    },
    review: {
      en: {
        title: "6. Independent review gate",
        desc: "MEDIUM and HIGH risk tasks require an independent reviewer via host native receipt (PB runs) or CLI Agent Pool. Solo mode requires explicit --self-review."
      },
      tr: {
        title: "6. Bağımsız inceleme kapısı",
        desc: "MEDIUM ve HIGH riskli görevlerde ayrı bir model/ajan tarafından bağımsız inceleme zorunludur (native PB runs makbuzu veya CLI Agent Pool). Solo modda açık --self-review gerekir."
      },
      code: `$ brain.py review PB-013 --reviewer codex-reviewer --verdict PASS
REVIEW PB-013: PASS valid on current digest (7c3b91a0)
NEXT: run accept and commit`
    },
    accept: {
      en: {
        title: "7. Digest-bound acceptance & human commit",
        desc: "Verifies all acceptance criteria, fresh check digest, and clean review before marking DONE. Post-acceptance tampering immediately flags STATE: DIRTY."
      },
      tr: {
        title: "7. Özet-bağlı kabul ve insan kimliğiyle commit",
        desc: "Tüm kabul kriterlerini, güncel test özetini ve temiz incelemeyi doğrulayıp DONE işaretler. Sonradan yapılan izinsiz değişiklik anında STATE: DIRTY verir."
      },
      code: `$ brain.py accept PB-013
ACCEPTED PB-013: DONE | digest=7c3b91a0 | contract=4e81d0f2
PROGRESS_BOARD: [█████████░] 87% | EXECUTION | Tasks 13/15`
    }
  };

  const I18N = {
    en: {
      skip: "Skip to content",
      copy: "Copy",
      copied: "Copied",
      "nav.studio": "Live Preview",
      "nav.caps": "10 Capabilities",
      "nav.arch": "Architecture",
      "nav.modes": "Core vs Power",
      "nav.pool": "CLI Agent Pool",
      "nav.install": "Install",
      "hero.title": "One Git memory. Every coding agent. <span class=\"accent\">Verified handoffs.</span>",
      "hero.lead": "<strong>Project Brain is a Git-native, proof-mandatory, crash-resilient project memory and planning protocol for coding agents</strong> — any agent (strong or small) picks up your project right where the last one stopped, with zero chat history. Plans, verified architecture, isolated parallel worktree runs, and digest-bound evidence live in Git.",
      "caps.title": "10 capabilities built for real multi-agent engineering",
      "caps.sub": "Every piece is engineered to eliminate chat-history fragility: repo-native memory, smaller-model executability, mandatory proof, isolated parallel worktrees, and quota-aware multi-CLI delegation.",
      "caps.g1Title": "Git-native memory & proof-mandatory protocol",
      "caps.g1Pill": "Zero chat history",
      "caps.c1Title": "Git-native project memory",
      "caps.c1Desc": "Architecture, goals, tasks, constraints, ADRs, and verify config live inside the repository. Git commits mark checkpoints and bodies carry evidence — any agent resumes cold without chat history.",
      "caps.c2Title": "“The plan is the product” — smaller models execute",
      "caps.c2Desc": "Tasks specify exact file paths, numbered steps, checkable acceptance criteria, and verify commands so even a weaker model with zero history executes accurately when you switch models.",
      "caps.c3Title": "Trust nothing unverified",
      "caps.c3Desc": "Every agent verifies inherited state and repairs plans only with ADR-recorded evidence. Hash-bound evidence, PASS/BLOCKED review verdicts, and accept gates reject unverified claims.",
      "caps.c9Title": "One-command status & ultra-light views",
      "caps.c9Desc": "brain.py boot prints state, target, focus, zero-token PROGRESS_BOARD, and next step in one call — paired with ≤4 KiB JSON brief and <25-token 1-line watch.",
      "caps.g2Title": "Parallel isolated worktrees & crash-safe orchestration",
      "caps.g2Pill": "SQLite WAL + Git Worktrees",
      "caps.c5Title": "Parallel tasks in isolated Git worktrees",
      "caps.c5Desc": "brain.py runs plan|prepare|submit|observe|wait|verify|integrate|cancel|cleanup executes concurrent tasks inside isolated Git worktrees for conflict-free writing and single-writer ff-only merges.",
      "caps.c4Title": "Crash-safe resume & quota continuation",
      "caps.c4Desc": "Transactional SQLite WAL run ledger survives crashes and reads back uncertain jobs before retrying. boot reports STATE: RESUME and unfinished runs, while QRP and Baton Relay checkpoint and resume across quota resets.",
      "caps.c6Title": "Director profile + multi-CLI delegation",
      "caps.c6Desc": "Runs profile:\"director\", kind:\"write\", mode:\"execute\" with delegate <task> --cli --model --effort low|medium|high across mixed / cap-* modes via CLI Agent Pool capability negotiation.",
      "caps.g3Title": "Quota-aware pooling, zero deps & safe adoption",
      "caps.g3Pill": "Any agent · Any repo",
      "caps.c7Title": "Quota & multi-account aware routing (CAP)",
      "caps.c7Desc": "External CLI discovery, isolated per-email accounts, and live 5h/weekly quota tracking stay in CLI Agent Pool — when a route nears its limit, new work shifts to an available pool alternative automatically.",
      "caps.c8Title": "Zero dependencies, every coding agent",
      "caps.c8Desc": "Works with Claude Code, Codex, Antigravity, OpenCode, and any Agent Skills tool via plugin marketplace or npx skills add. brain.py init appends an auto-load pointer to AGENTS.md.",
      "caps.c10Title": "Legacy & foreign tracker migration",
      "caps.c10Desc": "Detects and adopts .taskmaster and .planning systems (requiring a reviewed destination or drop reason plus verified outside-project archive), and upgrades older Brain schemas with untouched raw backups.",
      "diff.title": "How Project Brain stands apart from chat-history memory",
      "diff.sub": "Six structural differences that keep multi-session software delivery predictable.",
      "diff.thDim": "Dimension",
      "diff.thOld": "Chat-history / ad-hoc agents",
      "diff.thPb": "Project Brain 4.0.6",
      "diff.r1Dim": "Memory location",
      "diff.r1Old": "Locked inside one chat thread or vendor cloud",
      "diff.r1Pb": "Git repo state — portable, diffable, auditable across every vendor",
      "diff.r2Dim": "Verification",
      "diff.r2Old": "Trusts “tests look good” from chat text",
      "diff.r2Pb": "Mandatory hash-bound evidence + PASS/BLOCKED review verdict",
      "diff.r3Dim": "Model switching",
      "diff.r3Old": "Needs a flagship model with full session context",
      "diff.r3Pb": "Executable specs written so even weaker models finish reliably",
      "diff.r4Dim": "Parallel & crash safety",
      "diff.r4Old": "Single checkout conflicts; crashes lose in-flight state",
      "diff.r4Pb": "Crash-safe SQLite WAL ledger + isolated parallel Git worktrees",
      "diff.r5Dim": "Quota & accounts",
      "diff.r5Old": "Hard stops on 5h/weekly rate limits",
      "diff.r5Pb": "CAP quota/account-aware routing + QRP & Baton Relay circulation",
      "diff.r6Dim": "Dependencies",
      "diff.r6Old": "Vector databases, plugins, API keys, or cloud lock-in",
      "diff.r6Pb": "Zero dependencies — Git + Python 3.8+ stdlib, works with any agent",
      "hero.ctaInstall": "Install the skill",
      "hero.ctaArch": "See how it works",
      "hero.ctaRelease": "Latest release",
      "hero.f1": "Python 3.8+ stdlib only",
      "hero.f2": "Zero server, zero telemetry",
      "hero.f3": "20 acyclic modules · MIT",
      "hero.f4": "Human Git identity only",
      "hero.stat1Label": "Cold-takeover context",
      "hero.stat2Label": "Runtime dependencies",
      "hero.stat3Label": "SKILL.md footprint",
      "hero.statNote": "Cold-takeover delta from 2-session OpenCode A/B benchmark (see benchmark below).",
      "studio.title": "Inspect what happens inside a repository",
      "studio.sub": "Switch views below to see the exact deterministic CLI output, .project-brain/ files, Protocol-1 proof loop, and optional multi-CLI scaling.",
      "studio.tabBoot": "Boot & Board",
      "studio.tabFiles": ".project-brain/ Files",
      "studio.tabProto": "Protocol-1 Proof",
      "studio.tabRelay": "CAP & Baton Relay",
      "studio.badge": "Interactive preview",
      "studio.boardOn": "PB board: ON",
      "studio.boardOff": "PB board: OFF",
      "studio.bootWhyTitle": "Why this beats chat history",
      "studio.bootPoint1": "<strong>Exact minimal slice:</strong> <code>LOAD:</code> points the agent only to the active task and exact line ranges in <code>current.md</code>.",
      "studio.bootPoint2": "<strong>Zero wasted re-runs:</strong> <code>TAKEOVER_CHECK: SKIP</code> proves prior commits are intact so the agent does not burn tokens re-testing.",
      "studio.bootPoint3": "<strong>Zero-token Progress Board:</strong> deterministic status block works in every chat &amp; CLI agent; hide anytime with <code>PB board off</code>.",
      "studio.bootPoint4": "<strong>1-line safe defaults:</strong> core starts in <code>native · parallel (auto) · QRP off · BRP off</code> without setup friction.",
      "files.roleCurrent": "Verified architecture",
      "files.roleTarget": "User goal & scope",
      "files.roleTask": "Executable task spec",
      "files.roleConstraints": "Hard invariants",
      "files.roleAdr": "Design rationale",
      "files.roleConfig": "Verify cmds & policy",
      "relay.lane1": "Director (Lead Agent)",
      "relay.lane1Sub": "Owns target, task queue, digests, acceptance & human Git commits",
      "relay.lane2": "Execution Layer (Core or Opt-In CAP)",
      "relay.coreDesc": "Zero external dependencies · host subagents",
      "relay.capDesc": "Codex, Claude, OpenCode, Qwen, Kimi, Ollama · live quotas",
      "relay.title": "Scale only when you need it",
      "relay.p1": "<strong>Isolated worktrees:</strong> <code>PB runs</code> gives workers separate Git worktrees and fast-forward-only single-writer merges after independent verification.",
      "relay.p2": "<strong>Quota Recovery (QRP):</strong> checkpoints before a director's quota floor and prepares a verified same-chat wake intent.",
      "relay.p3": "<strong>Baton Relay (BRP):</strong> passes one-time hashed baton tokens across multiple CAP accounts with automatic failover — never two concurrent directors.",
      "relay.link": "Explore CLI Agent Pool website →",
      "story.title": "What happens across real multi-session projects",
      "story.sub": "No matter which model started the project or why the last chat stopped, the repository carries the complete baton.",
      "story.s1Phase": "Session 1 · Strong model",
      "story.s1Title": "Genesis & locked plan",
      "story.s1Desc": "Maps the codebase once, asks the concrete questions that shape your Goal, records constraints and ADRs, and writes an executable task roadmap in .project-brain/.",
      "story.s2Phase": "Session 2 · Limit hit or crash",
      "story.s2Title": "Verified execution",
      "story.s2Desc": "Scores each task, runs shell-free checks in ProcessTree, requires independent review on medium/high risk, and commits verified checkpoints with your human Git identity.",
      "story.s3Phase": "Session 3 · Any model or vendor",
      "story.s3Title": "Zero-history cold takeover",
      "story.s3Desc": "Open a brand-new chat and say “continue” or “devam et”. The next agent runs boot, skips intact checks via PASS CACHED, and finishes the queue.",
      "arch.title": "Acyclic 4-layer architecture, zero dependencies",
      "arch.sub": "All 20 runtime modules under skills/project-brain/scripts/ are strictly acyclic, Python 3.8+ AST-verified, and use only the standard library — zero pip installs, zero background daemons required for core use.",
      "arch.l4Name": "Entry & Migration Layer",
      "arch.l4Desc": "Unified CLI entry point, legacy schema ≤3 / PROJECT_BRAIN.md migration with raw backups, and foreign tracker adoption (.taskmaster, .planning).",
      "arch.l3Name": "Orchestration & Recovery Layer",
      "arch.l3Desc": "Opt-in SQLite WAL run ledger, isolated Git worktrees, stdlib JSON-stdin CAP RPC client, single-line setup, QRP wake intents, and BRP director circulation.",
      "arch.l2Name": "Policy, Protocol & Verification Layer",
      "arch.l2Desc": "Protocol-1 source/input/intent digests, ProcessTree verify runner, UI Triad & independent review gates, minimal LOAD packets, and bounded ≤4 KiB brief.",
      "arch.l1Name": "Zero-Import Foundation Layer",
      "arch.l1Desc": "Crash-safe atomic writes (fsync + Windows retry), reentrant OS locks, deterministic complexity scoring (0..100), secret redaction, staged-byte leak scans, and ProcessTree containment.",
      "arch.whyTitle": "What it makes effortless",
      "arch.b1Title": "No re-explaining your codebase",
      "arch.b1Desc": "current.md maps every key path and role; boot loads only the active task and exact line ranges needed right now.",
      "arch.b2Title": "Smaller models execute reliably",
      "arch.b2Desc": "Because tasks list exact file areas, numbered steps, acceptance criteria, and verify commands, a fast L-tier model can finish work planned by a flagship model.",
      "arch.b3Title": "Proof is cached, never forged",
      "arch.b3Desc": "Unchanged source + inputs reuse existing PASS CACHED receipts; editing a file immediately invalidates stale proof and blocks closure until re-verified.",
      "arch.b4Title": "Instant status in any chat or CLI",
      "arch.b4Desc": "The default-on PROGRESS_BOARD (İlerleme Panosu) shows percentage, phase, criteria ticks, and active workers with zero extra model tokens.",
      "arch.b5Title": "Clean migration from existing trackers",
      "arch.b5Desc": "Preview and adopt existing PROJECT_BRAIN.md, .taskmaster, or .planning files with SHA-256 verified outside-project archives before cleanup.",
      "modes.title": "Start lightweight. Unlock power features only when needed.",
      "modes.sub": "Version 4.0 draws a hard boundary between standalone Core Brain and strictly opt-in orchestration.",
      "modes.coreTitle": "Standalone Core",
      "modes.corePill": "Default · Zero external deps",
      "modes.coreLead": "Works out of the box with only Git and Python 3.8+ in any coding agent.",
      "modes.c1": "<strong>Solo &amp; Native modes:</strong> run directly in your main agent or delegate to host subagents.",
      "modes.c2": "<strong>1-line safe setup:</strong> defaults to <code>native · parallel (auto) · QRP off · BRP off</code>; confirm with <code>setup confirm</code>.",
      "modes.c3": "<strong>Protocol-1 verification:</strong> digest-bound <code>check</code>, <code>evidence</code>, independent <code>review</code>, and <code>accept</code>.",
      "modes.c4": "<strong>Zero-token Progress Board:</strong> automatic <code>PB board</code> output plus 1-line <code>PB watch</code> and ≤4 KiB <code>PB brief</code>.",
      "modes.powerTitle": "Opt-In Power Layer",
      "modes.powerPill": "Enabled per session",
      "modes.powerLead": "For multi-CLI pools, isolated parallel worktrees, and long unattended runs.",
      "modes.p1": "<strong>CLI Agent Pool (CAP):</strong> route across Codex, Claude, OpenCode, ZCode, Qwen, MiniMax, Kimi, Ollama via <code>mixed</code> or <code>cap-*</code>.",
      "modes.p2": "<strong>Durable SQLite Runs:</strong> transactional <code>runs.sqlite3</code> WAL ledger, isolated Git worktrees, and ff-only integration.",
      "modes.p3": "<strong>Quota Recovery (QRP):</strong> automatic director checkpointing and verified host wake intent before quota limits.",
      "modes.p4": "<strong>Baton Relay (BRP):</strong> circulate director baton across multiple CAP accounts with hashed tokens and failover watchdog.",
      "bench.title": "Measured 2-session cold-takeover A/B benchmark",
      "bench.sub": "Identical 3-feature repositories with an uncommitted mid-project interruption and zero-history cold takeover, measured from real OpenCode session counters (opencode/deepseek-v4.1-flash-free).",
      "bench.passBadge": "100% hidden acceptance pass",
      "bench.thPhase": "Session phase",
      "bench.thControl": "Without Project Brain",
      "bench.thPb": "With Project Brain 4.0.x",
      "bench.thDelta": "Measured delta",
      "bench.r1": "Session 2 · Cold Takeover (0 history)",
      "bench.r2": "Combined 2 Sessions",
      "bench.r3": "Skill entry footprint (3.12 → 4.0)",
      "bench.note": "Honest note: director CLI commands ran deterministically in the A/B harness (a live LLM director adds ~1.5k–2.5k tokens/session). Real billed-token savings vary by provider and model.",
      "pool.title": "Built to pair with CLI Agent Pool",
      "pool.lead": "Project Brain stays 100% self-contained in <code>solo</code> and <code>native</code> modes. When you want to pool multiple local AI CLIs — <strong>Codex, Claude Code, Antigravity, OpenCode, ZCode, Qwen, MiniMax, Kimi, Ollama, and LM Studio</strong> — pair it with our separate open-source companion <strong>CLI Agent Pool</strong>.",
      "pool.f1": "<strong>Clear separation of concerns:</strong> Project Brain owns Git memory, task plans, and proof; CLI Agent Pool owns local CLI adapters, live 5h/7d quotas, fail-closed pool walls, and zero-token-copy execution on <code>127.0.0.1</code>.",
      "pool.f2": "<strong>Auto-connects on opt-in:</strong> configure your model pools once in CLI Agent Pool's local dashboard, then pick <code>mixed</code>, <code>cap-category</code>, <code>cap-catalog</code>, or <code>cap-pinned</code> in Project Brain.",
      "pool.f3": "<strong>Zero silent paid fallback:</strong> locked billing tiers and quota floors protect your subscriptions.",
      "pool.ctaSite": "Visit CLI Agent Pool Site",
      "pool.ctaGitHub": "CLI Agent Pool on GitHub",
      "pool.ctaRelease": "Latest Pool release",
      "pool.installTitle": "Quick companion setup",
      "pool.installReq": "Requires Node.js 24.7+ & Python 3.11+",
      "pool.installNote": "Automatically discovers installed AI CLIs, installs desktop shortcuts, and auto-starts on demand when Project Brain or MCP sends a job.",
      "install.title": "Install in under a minute",
      "install.sub": "Only Git and Python 3.8+ required. Existing Project Brain 1.x–3.x repositories upgrade automatically with untouched raw backups.",
      "install.skillsTitle": "Any Agent Skills tool",
      "install.skillsNote": "Also compatible with Antigravity, OpenCode, Cursor, Gemini CLI, and Skills Manager.",
      "install.manualTitle": "Manual install",
      "install.manualDesc": "Download the <a href=\"https://github.com/XPersPective/project-brain/releases/latest\" target=\"_blank\" rel=\"noopener noreferrer\">latest release ZIP</a> and copy <code>skills/project-brain/</code> into <code>~/.claude/skills/</code>, <code>~/.codex/skills/</code>, <code>~/.gemini/config/skills/</code>, or <code>~/.agents/skills/</code>.",
      "install.pointerNote": "<code>brain.py init</code> appends a short pointer to your project's <code>AGENTS.md</code> (and existing <code>CLAUDE.md</code> / <code>GEMINI.md</code>) so every agent loads it automatically.",
      "use.title": "How you talk to your agent day-to-day",
      "use.thSay": "You say",
      "use.thDo": "What the agent does",
      "use.r1": "Maps the repo once, interviews you to lock the Goal, and writes target + executable task roadmap.",
      "use.r2": "Boots from Git, confirms session defaults in 1 line, executes verified tasks in order, and commits each checkpoint.",
      "use.r3Say": "A new request mid-way",
      "use.r3": "Captures it via intake as a P1 task and completes it plus prerequisites while keeping unrelated backlog untouched.",
      "use.r4": "Runs read-only boot / board / brief (≤4 KiB) to report exact progress without altering session state.",
      "use.r5": "Saves board: off in config.yaml via PB board off; restore anytime with “show board” / “ilerleme panosunu göster”.",
      "sec.title": "Security & privacy by design",
      "sec.s1": "<strong>100% local, zero telemetry:</strong> no hosted server, no account, no analytics cookies, and no background data collection.",
      "sec.s2": "<strong>Zero secrets in Git:</strong> Brain stores only a symbolic reference (<code>security --ref none|&lt;alias&gt;</code>), masks known API keys/JWTs/PEMs before hashing logs, and blocks staged credentials, symlinks, and private paths.",
      "sec.s3": "<strong>No credential delegation:</strong> secret-bearing tasks never delegate to external workers and run only through an explicitly bound host adapter.",
      "sec.s4": "<strong>Human Git identity only:</strong> commits always use your existing Git identity — never AI authors, <code>Co-authored-by</code> lines, or bot signatures.",
      "sec.link": "Read PRIVACY.md →",
      "limits.title": "Honest engineering limits",
      "limits.l1": "Digests prove freshness against recorded files and inputs, not software truth or product taste.",
      "limits.l2": "Review and approval records are structured protocol logs, not cryptographically authenticated identity.",
      "limits.l3": "ProcessTree bounds child process lifetimes on check execution; it is not an OS filesystem or network sandbox.",
      "limits.l4": "Secret regex masking and staged-byte scans are defense-in-depth, not universal DLP.",
      "limits.l5": "Percentage quotas cannot guarantee billed-token budgets; native host hooks and counters depend on your host agent.",
      "limits.l6": "App-store publishing, code signing, and store uploads remain strictly outside scope.",
      "limits.link": "Read full VERIFICATION.md →",
      "foot.releases": "Releases",
      "foot.privacy": "Privacy"
    },
    tr: {
      skip: "İçeriğe geç",
      copy: "Kopyala",
      copied: "Kopyalandı",
      "nav.studio": "Canlı Önizleme",
      "nav.caps": "10 Özellik",
      "nav.arch": "Mimari",
      "nav.modes": "Çekirdek & Güç",
      "nav.pool": "CLI Agent Pool",
      "nav.install": "Kurulum",
      "hero.title": "Tek Git hafızası. Her kodlama ajanı. <span class=\"accent\">Doğrulanmış devir teslim.</span>",
      "hero.lead": "<strong>Project Brain, kodlama ajanları için Git-native, kanıt zorunlu, crash'e dayanıklı proje hafızası ve planlama protokolüdür</strong> — güçlü ya da zayıf herhangi bir ajan projeyi sohbet geçmişi olmadan kaldığı yerden devralabilir. Planlar, doğrulanmış mimari, izole paralel worktree koşuları ve özet-bağlı kanıtlar doğrudan Git'te yaşar.",
      "caps.title": "Gerçek çok-ajanlı mühendislik için 10 benzersiz yetenek",
      "caps.sub": "Her parça sohbet geçmişine bağlı kırılganlığı ortadan kaldırmak için tasarlandı: depo-yerli hafıza, zayıf modelle yürütülebilir planlar, kanıt zorunluluğu, izole paralel worktree'ler ve kota farkındalıklı çoklu-CLI yönlendirmesi.",
      "caps.g1Title": "Git-native proje hafızası ve kanıt zorunlu protokol",
      "caps.g1Pill": "Sohbet geçmişi gerektirmez",
      "caps.c1Title": "Git-native proje hafızası",
      "caps.c1Desc": "Mimari, hedef, görevler, kısıtlar, ADR'ler ve test ayarları doğrudan repoda (.project-brain/) yaşar. Git commit'leri checkpoint'leri işaretler, body'ler kanıtı taşır — yeni ajan sıfır sohbet geçmişiyle devralır.",
      "caps.c2Title": "“Plan üründür” — zayıf model bile yürütebilir",
      "caps.c2Desc": "Görevler kesin dosya yolları, numaralı adımlar, kontrol edilebilir kabul kriterleri ve doğrulama komutlarıyla yazılır; model değişse veya zayıf modele geçilse bile plan sorunsuz çalışır.",
      "caps.c3Title": "Doğrulanmamış hiçbir şeye güvenmeme",
      "caps.c3Desc": "Her ajan devraldığı durumu doğrular, planı yalnızca kanıtla onarır ve ADR'ye kaydeder. Hash'li evidence, PASS/BLOCKED review kararları ve accept kapıları ajanın sözüne körü körüne güvenmez.",
      "caps.c9Title": "Tek komutla durum özeti ve hafif modlar",
      "caps.c9Desc": "brain.py boot tek çıktıda durum, hedef, odak görev, sıfır-token PROGRESS_BOARD ve sonraki adımı verir — ≤4 KiB JSON brief ve <25 token tek satırlık watch ile birlikte.",
      "caps.g2Title": "İzole worktree ile paralel yürütme ve crash'e dayanıklılık",
      "caps.g2Pill": "SQLite WAL + Git Worktree",
      "caps.c5Title": "İzole Git worktree'lerde paralel görev yürütme",
      "caps.c5Desc": "brain.py runs plan|prepare|submit|observe|wait|verify|integrate|cancel|cleanup komutu WORK: parallel | max_parallel=4 ile izole Git worktree'lerde çakışmasız paralel yazma ve tek yazarlı ff-only birleştirme sağlar.",
      "caps.c4Title": "Crash sonrası kesintisiz devam ve kota kurtarma",
      "caps.c4Desc": "İşlemsel SQLite WAL run ledger çökmelerden sağ çıkar, belirsiz işleri yeniden denemeden önce okur. boot çıktısında STATE: RESUME ve unfinished runs görünür; QRP ve Baton Relay kota yenilenince kaldığı yerden sürdürür.",
      "caps.c6Title": "Director profili + dış CLI'lara delege",
      "caps.c6Desc": "profile:\"director\", kind:\"write\", mode:\"execute\" ve delegate <task> --cli --model --effort low|medium|high ile mixed / cap-* modlarında CLI Agent Pool üzerinden pb-director/1 destekli çoklu CLI yürütmesi.",
      "caps.g3Title": "Kota/hesap farkındalıklı havuz, sıfır bağımlılık ve güvenli göç",
      "caps.g3Pill": "Her ajan · Her depo",
      "caps.c7Title": "Kota ve çoklu hesap farkındalıklı yönlendirme (CAP)",
      "caps.c7Desc": "Dış CLI keşfi, e-posta bazlı izole hesaplar ve canlı 5 saatlik/haftalık kota takibi CLI Agent Pool'da yaşar — kota dolduğunda yeni iş aynı havuzdaki uygun alternatife otomatik yönlendirilir.",
      "caps.c8Title": "Sıfır harici bağımlılık, her kodlama ajanıyla çalışma",
      "caps.c8Desc": "Yalnızca Git + Python 3.8+ (stdlib). Claude Code, Codex, Antigravity, OpenCode veya herhangi bir Agent Skills aracına plugin ya da npx skills add ile kurulur; brain.py init AGENTS.md'ye otomatik yükleme bloğu ekler.",
      "caps.c10Title": "Legacy ve harici planlama sistemlerinden güvenli göç",
      "caps.c10Desc": "legacy komutu .taskmaster ve .planning sistemlerini tespit edip içe aktarır (her eski dosya için hedef veya bırakma gerekçesi + proje dışı doğrulanmış arşiv); migrate eski Brain şemalarını ham yedekle dönüştürür.",
      "diff.title": "Project Brain sohbet-geçmişi tabanlı çözümlerden nasıl ayrışır?",
      "diff.sub": "Çok oturumlu yazılım geliştirmeyi öngörülebilir kılan 6 yapısal fark.",
      "diff.thDim": "Boyut",
      "diff.thOld": "Sohbet geçmişi / klasik ajanlar",
      "diff.thPb": "Project Brain 4.0.6",
      "diff.r1Dim": "Hafıza yeri",
      "diff.r1Old": "Tek bir sohbet penceresine veya buluta hapsolur",
      "diff.r1Pb": "Git repo durumu — taşınabilir, diff alınabilir, denetlenebilir",
      "diff.r2Dim": "Doğrulama",
      "diff.r2Old": "Ajanın “testler geçti” beyanına güvenir",
      "diff.r2Pb": "Zorunlu hash'li evidence + bağımsız PASS/BLOCKED review kararı",
      "diff.r3Dim": "Model değişimi",
      "diff.r3Old": "Tam bağlamlı güçlü model oturumu gerektirir",
      "diff.r3Pb": "Zayıf modelin bile yürütebileceği çalıştırılabilir görev spec'leri",
      "diff.r4Dim": "Paralel & crash güvenliği",
      "diff.r4Old": "Tek klasörde çakışır; çökmede yarım iş kaybolur",
      "diff.r4Pb": "Crash-safe SQLite WAL ledger + izole paralel Git worktree'ler",
      "diff.r5Dim": "Kota & çoklu hesap",
      "diff.r5Old": "5 saatlik/haftalık limitte oturum tıkanır",
      "diff.r5Pb": "CAP kota/hesap farkındalıklı yönlendirme + QRP ve Baton Relay",
      "diff.r6Dim": "Bağımlılıklar",
      "diff.r6Old": "Vektör DB, harici servis veya sağlayıcı kilidi",
      "diff.r6Pb": "Sıfır bağımlılık — Git + Python 3.8+ stdlib, her ajanla çalışır",
      "hero.ctaInstall": "Skill'i kur",
      "hero.ctaArch": "Nasıl çalışır?",
      "hero.ctaRelease": "Son sürüm",
      "hero.f1": "Sadece Python 3.8+ stdlib",
      "hero.f2": "Sunucu yok, telemetri yok",
      "hero.f3": "20 döngüsüz modül · MIT",
      "hero.f4": "Yalnızca insan Git kimliği",
      "hero.stat1Label": "Soğuk devir bağlamı",
      "hero.stat2Label": "Harici bağımlılık",
      "hero.stat3Label": "SKILL.md boyutu",
      "hero.statNote": "2 oturumlu OpenCode A/B ölçümünden soğuk devir farkı (detaylar aşağıda).",
      "studio.title": "Bir deponun içinde neler olduğunu canlı inceleyin",
      "studio.sub": "Deterministik CLI çıktısını, .project-brain/ dosyalarını, Protokol-1 kanıt döngüsünü ve isteğe bağlı çoklu-CLI ölçeklemesini görmek için sekmeleri değiştirin.",
      "studio.tabBoot": "Boot & Pano",
      "studio.tabFiles": ".project-brain/ Dosyaları",
      "studio.tabProto": "Protokol-1 Kanıt",
      "studio.tabRelay": "CAP & Baton Relay",
      "studio.badge": "Etkileşimli önizleme",
      "studio.boardOn": "PB board: AÇIK",
      "studio.boardOff": "PB board: KAPALI",
      "studio.bootWhyTitle": "Neden sohbet geçmişinden üstündür?",
      "studio.bootPoint1": "<strong>Tam gereken dilim:</strong> <code>LOAD:</code> ajanı yalnızca aktif göreve ve <code>current.md</code> içindeki tam satır aralıklarına yönlendirir.",
      "studio.bootPoint2": "<strong>Boşa test tekrarı yok:</strong> <code>TAKEOVER_CHECK: SKIP</code> önceki checkpoint'in sağlam olduğunu kanıtlar; ajan boşuna token harcamaz.",
      "studio.bootPoint3": "<strong>Sıfır-token İlerleme Panosu:</strong> deterministik durum bloğu her sohbet ve CLI ajanında çalışır; <code>PB board off</code> ile istediğiniz an gizlenir.",
      "studio.bootPoint4": "<strong>Tek satırlık güvenli varsayılan:</strong> çekirdek sürüm kurulum yükü olmadan <code>native · parallel (auto) · QRP off · BRP off</code> ile başlar.",
      "files.roleCurrent": "Doğrulanmış mimari",
      "files.roleTarget": "Kullanıcı hedefi & kapsam",
      "files.roleTask": "Çalıştırılabilir görev",
      "files.roleConstraints": "Sert kurallar",
      "files.roleAdr": "Mimari gerekçe",
      "files.roleConfig": "Test komutları & ayarlar",
      "relay.lane1": "Yönetici (Lider Ajan)",
      "relay.lane1Sub": "Hedef, görev kuyruğu, özetler, kabul ve insan Git commit'lerinden sorumlu",
      "relay.lane2": "Yürütme Katmanı (Çekirdek veya İsteğe Bağlı CAP)",
      "relay.coreDesc": "Sıfır harici bağımlılık · yerel alt ajanlar",
      "relay.capDesc": "Codex, Claude, OpenCode, Qwen, Kimi, Ollama · canlı kotalar",
      "relay.title": "Yalnızca ihtiyaç duyduğunuzda ölçekleyin",
      "relay.p1": "<strong>İzole worktree'ler:</strong> <code>PB runs</code> çalışanlara ayrı Git worktree'leri verir ve bağımsız doğrulamadan sonra tek yazarlı ff-only birleştirme yapar.",
      "relay.p2": "<strong>Kota Kurtarma (QRP):</strong> yönetici kotası eşiğe gelmeden checkpoint alır ve doğrulanmış aynı-sohbet uyandırma niyeti hazırlar.",
      "relay.p3": "<strong>Baton Relay (BRP):</strong> tek kullanımlık hash'li baton jetonlarıyla yöneticiyi birden fazla CAP hesabı arasında devreder; asla iki eşzamanlı yönetici oluşmaz.",
      "relay.link": "CLI Agent Pool sitesini incele →",
      "story.title": "Gerçek çok oturumlu projelerde süreç nasıl akar?",
      "story.sub": "Projeyi hangi model başlatmış ya da son sohbet neden kapanmış olursa olsun, bayrağı depo taşır.",
      "story.s1Phase": "Oturum 1 · Güçlü model",
      "story.s1Title": "Kuruluş ve kilitli plan",
      "story.s1Desc": "Kod tabanını bir kez haritalar, hedefinizi netleştiren soruları sorar, kısıtları ve ADR'leri kaydeder, .project-brain/ içine çalıştırılabilir görev yol haritası yazar.",
      "story.s2Phase": "Oturum 2 · Kota dolumu veya çökme",
      "story.s2Title": "Doğrulanmış yürütme",
      "story.s2Desc": "Her görevi puanlar, ProcessTree içinde kabuksuz doğrulama çalıştırır, orta/yüksek riskte bağımsız inceleme ister ve kendi insan Git kimliğinizle commit atar.",
      "story.s3Phase": "Oturum 3 · Herhangi bir model veya araç",
      "story.s3Title": "Sıfır geçmişle soğuk devralma",
      "story.s3Desc": "Yeni sohbet açıp “devam et” veya “continue” deyin. Gelen ajan boot çalıştırır, sağlam kanıtları PASS CACHED ile atlar ve kuyruğu tamamlar.",
      "arch.title": "Döngüsüz 4 katmanlı mimari, sıfır bağımlılık",
      "arch.sub": "skills/project-brain/scripts/ altındaki 20 modülün tamamı kesinlikle döngüsüzdür, Python 3.8+ AST doğrulamalıdır ve yalnızca standart kütüphaneyi kullanır.",
      "arch.l4Name": "Giriş ve Göç Katmanı",
      "arch.l4Desc": "Tekleşik CLI giriş noktası, ham yedekli eski şema ≤3 / PROJECT_BRAIN.md göçü ve harici takipçi devralma (.taskmaster, .planning).",
      "arch.l3Name": "Orkestrasyon ve Kurtarma Katmanı",
      "arch.l3Desc": "İsteğe bağlı SQLite WAL görev defteri, izole Git worktree'ler, stdlib JSON-stdin CAP RPC istemcisi, tek satırlık kurulum, QRP ve BRP.",
      "arch.l2Name": "Politika, Protokol ve Doğrulama Katmanı",
      "arch.l2Desc": "Protokol-1 kaynak/girdi/niyet özetleri, ProcessTree doğrulama yürütücüsü, UI Üçlüsü & bağımsız inceleme kapıları, minimal LOAD paketleri ve ≤4 KiB brief.",
      "arch.l1Name": "Sıfır-İçe-Aktarım Temel Katmanı",
      "arch.l1Desc": "Çökmeye dayanıklı atomik yazım (fsync + Windows yeniden deneme), yeniden girilebilir OS kilitleri, deterministik karmaşıklık puanlama (0..100), gizli veri maskeleme ve ProcessTree sınırlaması.",
      "arch.whyTitle": "Neleri dramatik biçimde kolaylaştırır?",
      "arch.b1Title": "Projeyi her oturumda baştan anlatmak biter",
      "arch.b1Desc": "current.md her kritik dosya yolunu ve rolünü haritalar; boot yalnızca aktif görevi ve o an gereken satır aralıklarını yükler.",
      "arch.b2Title": "Küçük modeller bile güvenle iş bitirir",
      "arch.b2Desc": "Görevler tam dosya alanlarını, numaralı adımları, kabul kriterlerini ve doğrulama komutlarını içerdiği için güçlü modelin planını hızlı bir L-seviye model bitirebilir.",
      "arch.b3Title": "Kanıt önbelleklenir, asla uydurulmaz",
      "arch.b3Desc": "Değişmeyen kaynak ve girdiler PASS CACHED makbuzlarını yeniden kullanır; tek bir satır değişirse eski kanıt anında geçersiz olur.",
      "arch.b4Title": "Her sohbette anlık durum görünürlüğü",
      "arch.b4Desc": "Varsayılan açık PROGRESS_BOARD (İlerleme Panosu), yüzdeyi, fazı, kriter onaylarını ve aktif çalışanları sıfır ekstra model token'ıyla gösterir.",
      "arch.b5Title": "Mevcut planlayıcılardan güvenli geçiş",
      "arch.b5Desc": "Eski PROJECT_BRAIN.md, .taskmaster veya .planning dosyalarını temizlemeden önce proje dışı SHA-256 doğrulamalı arşivle güvenle devralır.",
      "modes.title": "Hafif başlayın. Güç özelliklerini yalnız gerektiğinde açın.",
      "modes.sub": "Sürüm 4.0, bağımsız Çekirdek ürün ile isteğe bağlı orkestrasyon arasında net bir sınır çizer.",
      "modes.coreTitle": "Bağımsız Çekirdek (Core)",
      "modes.corePill": "Varsayılan · Sıfır harici araç",
      "modes.coreLead": "Yalnızca Git ve Python 3.8+ ile tüm kodlama ajanlarında kutudan çıktığı gibi çalışır.",
      "modes.c1": "<strong>Solo ve Native modlar:</strong> doğrudan ana ajanınızda çalışın veya host alt ajanlarına görev verin.",
      "modes.c2": "<strong>Tek satırlık güvenli kurulum:</strong> <code>native · parallel (auto) · QRP off · BRP off</code> varsayılanıyla gelir; <code>setup confirm</code> ile onaylanır.",
      "modes.c3": "<strong>Protokol-1 doğrulama:</strong> özet-bağlı <code>check</code>, <code>evidence</code>, bağımsız <code>review</code> ve <code>accept</code>.",
      "modes.c4": "<strong>Sıfır-token İlerleme Panosu:</strong> otomatik <code>PB board</code> çıktısı, tek satırlık <code>PB watch</code> ve ≤4 KiB <code>PB brief</code>.",
      "modes.powerTitle": "İsteğe Bağlı Güç Katmanı",
      "modes.powerPill": "Oturum bazlı açılır",
      "modes.powerLead": "Çoklu-CLI havuzları, izole paralel worktree'ler ve uzun otonom koşular için.",
      "modes.p1": "<strong>CLI Agent Pool (CAP):</strong> <code>mixed</code> veya <code>cap-*</code> ile Codex, Claude, OpenCode, ZCode, Qwen, MiniMax, Kimi, Ollama arasında görev yönlendirin.",
      "modes.p2": "<strong>Dayanıklı SQLite Koşuları:</strong> işlemsel <code>runs.sqlite3</code> WAL defteri, izole Git worktree'leri ve ff-only birleştirme.",
      "modes.p3": "<strong>Kota Kurtarma (QRP):</strong> kota eşiği dolmadan otomatik checkpoint alır ve doğrulanmış uyandırma niyeti hazırlar.",
      "modes.p4": "<strong>Baton Relay (BRP):</strong> hash'li jetonlar ve otomatik yedekleme ile yöneticiyi birden çok CAP hesabı arasında döndürür.",
      "bench.title": "Ölçülmüş 2 oturumlu soğuk devralma A/B testi",
      "bench.sub": "Orta aşamada commit edilmeden kesilen 3 özellikli özdeş depolarda sıfır geçmişle soğuk devralma ölçümü (gerçek OpenCode oturum sayaçları: opencode/deepseek-v4.1-flash-free).",
      "bench.passBadge": "%100 gizli kabul testi başarısı",
      "bench.thPhase": "Oturum aşaması",
      "bench.thControl": "Project Brain olmadan",
      "bench.thPb": "Project Brain 4.0.x ile",
      "bench.thDelta": "Ölçülen fark",
      "bench.r1": "Oturum 2 · Soğuk Devralma (0 geçmiş)",
      "bench.r2": "Toplam 2 Oturum",
      "bench.r3": "Skill doküman boyutu (3.12 → 4.0)",
      "bench.note": "Dürüst not: test düzeneğinde yönetici CLI komutları deterministik çalıştırıldı (canlı LLM yönetici oturum başına ~1.5k–2.5k token ekler). Gerçek fatura tasarrufu sağlayıcıya göre değişir.",
      "pool.title": "CLI Agent Pool ile kusursuz eşleşir",
      "pool.lead": "Project Brain <code>solo</code> ve <code>native</code> modlarda %100 bağımsız çalışır. Birden çok yerel AI CLI aboneliğini — <strong>Codex, Claude Code, Antigravity, OpenCode, ZCode, Qwen, MiniMax, Kimi, Ollama ve LM Studio</strong> — tek havuzda toplamak istediğinizde ayrı açık kaynak eşlikçimiz <strong>CLI Agent Pool</strong> ile birleştirin.",
      "pool.f1": "<strong>Net sorumluluk ayrımı:</strong> Project Brain Git hafızası, plan ve kanıtı yönetir; CLI Agent Pool yerel CLI adaptörlerini, canlı 5s/7g kotalarını, fail-closed havuz duvarlarını ve <code>127.0.0.1</code> üzerinde sıfır-token-kopyalamalı yürütmeyi yönetir.",
      "pool.f2": "<strong>Seçtiğiniz an otomatik bağlanır:</strong> model havuzlarınızı CLI Agent Pool yerel panelinde bir kez ayarlayın; Project Brain'de <code>mixed</code>, <code>cap-category</code>, <code>cap-catalog</code> veya <code>cap-pinned</code> seçin.",
      "pool.f3": "<strong>Sessiz ücretli API geçişi yok:</strong> kilitli faturalama katmanları ve kota tabanları aboneliklerinizi korur.",
      "pool.ctaSite": "CLI Agent Pool Sitesine Git",
      "pool.ctaGitHub": "GitHub'da CLI Agent Pool",
      "pool.ctaRelease": "Son Pool sürümü",
      "pool.installTitle": "Hızlı eşlikçi kurulumu",
      "pool.installReq": "Node.js 24.7+ ve Python 3.11+ gerekir",
      "pool.installNote": "Kurulu AI CLI'ları otomatik keşfeder, masaüstü kısayolunu ekler ve Project Brain veya MCP görev gönderdiğinde arka planda otomatik başlar.",
      "install.title": "Bir dakikanın altında kurun",
      "install.sub": "Yalnızca Git ve Python 3.8+ gerekir. Mevcut Project Brain 1.x–3.x depoları ham yedeklerle otomatik yükseltilir.",
      "install.skillsTitle": "Herhangi bir Agent Skills aracı",
      "install.skillsNote": "Antigravity, OpenCode, Cursor, Gemini CLI ve Skills Manager ile de uyumludur.",
      "install.manualTitle": "Manuel kurulum",
      "install.manualDesc": "<a href=\"https://github.com/XPersPective/project-brain/releases/latest\" target=\"_blank\" rel=\"noopener noreferrer\">Son sürüm ZIP dosyasını</a> indirip <code>skills/project-brain/</code> klasörünü <code>~/.claude/skills/</code>, <code>~/.codex/skills/</code>, <code>~/.gemini/config/skills/</code> veya <code>~/.agents/skills/</code> altına kopyalayın.",
      "install.pointerNote": "<code>brain.py init</code> projenizin <code>AGENTS.md</code> (ve varsa <code>CLAUDE.md</code> / <code>GEMINI.md</code>) dosyasına kısa bir yönlendirici ekler; depoyu açan her ajan otomatik yükler.",
      "use.title": "Günlük kullanımda ajanınızla nasıl konuşursunuz?",
      "use.thSay": "Sizin söylediğiniz",
      "use.thDo": "Ajanın yaptığı",
      "use.r1": "Depoyu bir kez haritalar, hedefinizi netleştirir ve hedef + çalıştırılabilir görev yol haritasını yazar.",
      "use.r2": "Git'ten boot eder, oturum ayarını tek satırda onaylar, görevleri doğrulayarak sırayla bitirir ve commit atar.",
      "use.r3Say": "Orta aşamada yeni bir istek",
      "use.r3": "İsteği intake ile P1 görev olarak kaydeder; alakasız backlog'u bozmadan bu isteği ve önkoşullarını tamamlar.",
      "use.r4": "Oturum durumunu değiştirmeden salt-okunur boot / board / brief (≤4 KiB) ile anlık ilerlemeyi raporlar.",
      "use.r5": "PB board off ile config.yaml'a board: off yazar; istediğinizde “ilerleme panosunu göster” ile geri açılır.",
      "sec.title": "Tasarımdan gelen güvenlik ve gizlilik",
      "sec.s1": "<strong>%100 yerel, sıfır telemetri:</strong> uzak sunucu yok, hesap yok, takip çerezi veya arka plan veri toplama yok.",
      "sec.s2": "<strong>Git'te sıfır sır:</strong> Brain yalnızca sembolik referans (<code>security --ref none|&lt;alias&gt;</code>) tutar; logları hash'lemeden önce API anahtarı/JWT/PEM maskeler ve stage edilen gizli veri, symlink ve özel yolları reddeder.",
      "sec.s3": "<strong>Gizli görevler delege edilmez:</strong> kimlik bilgisi gerektiren görevler dış çalışanlara gönderilmez, yalnızca açıkça bağlanmış host adaptöründe çalışır.",
      "sec.s4": "<strong>Yalnızca insan Git kimliği:</strong> commit'ler her zaman sizin mevcut Git kimliğinizle atılır; asla AI yazar, <code>Co-authored-by</code> veya bot imzası eklenmez.",
      "sec.link": "PRIVACY.md dosyasını oku →",
      "limits.title": "Dürüst mühendislik sınırları",
      "limits.l1": "Özetler (digest) kayıtlı dosyalara göre güncelliği kanıtlar; yazılım doğruluğunu veya tasarım kalitesini tek başına garanti etmez.",
      "limits.l2": "İnceleme ve onay kayıtları yapısal protokol günlükleridir; kriptografik kimlik doğrulama değildir.",
      "limits.l3": "ProcessTree doğrulama alt süreçlerinin ömrünü sınırlar; işletim sistemi dosya/ağ sandbox'ı değildir.",
      "limits.l4": "Regex maskeleme ve staged-byte taramaları derinlemesine savunmadır; evrensel DLP yerine geçmez.",
      "limits.l5": "Yüzdesel kotalar faturalanan token bütçesini garanti etmez; yerel host kancaları ve sayaçlar kullandığınız ajana bağlıdır.",
      "limits.l6": "Uygulama mağazası yayınlama, imzalama ve yükleme süreçleri kesinlikle kapsam dışıdır.",
      "limits.link": "Tüm VERIFICATION.md kaydını oku →",
      "foot.releases": "Sürümler",
      "foot.privacy": "Gizlilik"
    }
  };

  let currentLang = "en";
  let currentFile = "current";
  let currentProto = "score";
  let boardVisible = true;

  function applyLang(lang) {
    currentLang = lang === "tr" ? "tr" : "en";
    document.documentElement.lang = currentLang;
    const dict = I18N[currentLang];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (dict[key]) el.innerHTML = dict[key];
    });

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.textContent = currentLang === "en" ? "TR" : "EN";
      langBtn.setAttribute("aria-label", currentLang === "en" ? "Türkçeye geç" : "Switch to English");
    }

    updateBoardToggleLabel();
    renderFile(currentFile);
    renderProto(currentProto);

    try { localStorage.setItem("pb-lang", currentLang); } catch (_) {}
  }

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", resolved);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", resolved === "light" ? "#f4f7fb" : "#0a0f1a");
    try { localStorage.setItem("pb-theme", resolved); } catch (_) {}
  }

  function updateBoardToggleLabel() {
    const btn = document.getElementById("boardPreviewToggle");
    const block = document.getElementById("previewBoardBlock");
    if (!btn || !block) return;
    btn.setAttribute("aria-pressed", String(boardVisible));
    btn.textContent = I18N[currentLang][boardVisible ? "studio.boardOn" : "studio.boardOff"];
    block.hidden = !boardVisible;
  }

  function renderFile(key) {
    const sample = FILE_SAMPLES[key];
    if (!sample) return;
    currentFile = key;
    const pathEl = document.getElementById("fileViewerPath");
    const badgeEl = document.getElementById("fileViewerBadge");
    const codeEl = document.getElementById("fileViewerCode");
    if (pathEl) pathEl.textContent = sample.path;
    if (badgeEl) badgeEl.textContent = sample.badge[currentLang] || sample.badge.en;
    if (codeEl) codeEl.textContent = sample.code;
  }

  function renderProto(stepKey) {
    const step = PROTO_STEPS[stepKey];
    if (!step) return;
    currentProto = stepKey;
    const copy = step[currentLang] || step.en;
    const titleEl = document.getElementById("protoTitle");
    const descEl = document.getElementById("protoDesc");
    const snipEl = document.getElementById("protoSnippet");
    if (titleEl) titleEl.textContent = copy.title;
    if (descEl) descEl.textContent = copy.desc;
    if (snipEl) snipEl.textContent = step.code;
  }

  function initTabs(containerId, selector, onSelect) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const tabs = Array.from(wrap.querySelectorAll(selector));
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        onSelect(tab);
      });
      tab.addEventListener("keydown", (ev) => {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft" && ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
        ev.preventDefault();
        const dir = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : -1;
        const next = tabs[(idx + dir + tabs.length) % tabs.length];
        next.focus();
        next.click();
      });
    });
  }

  function initCopyButtons() {
    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-copy-target");
        const target = targetId ? document.getElementById(targetId) : btn.previousElementSibling;
        if (!target) return;
        const text = target.textContent.trim();
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = I18N[currentLang].copied;
        } catch (_) {
          btn.textContent = "Ctrl+C";
        }
        window.setTimeout(() => {
          btn.textContent = I18N[currentLang].copy;
        }, 1600);
      });
    });
  }

  function init() {
    let savedTheme = null;
    let savedLang = null;
    try {
      savedTheme = localStorage.getItem("pb-theme");
      savedLang = localStorage.getItem("pb-lang");
    } catch (_) {}

    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    applyTheme(savedTheme || (prefersLight ? "light" : "dark"));
    applyLang(savedLang || "en");

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme");
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        applyLang(currentLang === "en" ? "tr" : "en");
      });
    }

    initTabs("heroAgentTabs", ".qi-tab", (tab) => {
      const agent = tab.getAttribute("data-agent");
      const cmdEl = document.getElementById("heroInstallCmd");
      if (cmdEl && INSTALL_CMDS[agent]) cmdEl.textContent = INSTALL_CMDS[agent];
    });

    initTabs("studioTabs", ".studio-tab", (tab) => {
      const view = tab.getAttribute("data-view");
      document.querySelectorAll(".studio-panel").forEach((panel) => {
        const match = panel.id === "panel-" + view;
        panel.classList.toggle("active", match);
        panel.hidden = !match;
      });
    });

    initTabs("fileTreeTabs", ".tree-item", (tab) => {
      renderFile(tab.getAttribute("data-file"));
    });

    const protoBtns = Array.from(document.querySelectorAll(".proto-node"));
    protoBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        protoBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderProto(btn.getAttribute("data-step"));
      });
    });

    const boardBtn = document.getElementById("boardPreviewToggle");
    if (boardBtn) {
      boardBtn.addEventListener("click", () => {
        boardVisible = !boardVisible;
        updateBoardToggleLabel();
      });
    }

    initCopyButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
