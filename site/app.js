(() => {
  "use strict";

  const INSTALL_CMDS = {
    claude: "/plugin marketplace add XPersPective/project-brain && /plugin install project-brain@project-brain",
    codex: "codex plugin marketplace add XPersPective/project-brain && codex plugin add project-brain@project-brain",
    npx: "npx skills add XPersPective/project-brain",
    cli: "python skills/project-brain/scripts/brain.py boot"
  };

  const MARQUEE_ITEMS = [
    "Claude Code", "Codex", "Antigravity", "OpenCode", "Gemini CLI",
    "Cursor", "ZCode", "Qwen Code", "Kimi", "Ollama", "LM Studio",
    "CLI Agent Pool", "Git Worktrees", "Python 3.8+ stdlib"
  ];

  const TOPO_SCENARIOS = {
    parallel: {
      pillClass: "",
      pill: { en: "WORK: PARALLEL · max_parallel=4", tr: "WORK: PARALLEL · max_parallel=4" },
      summary: {
        en: "Isolated Git worktrees execute PB-013 & PB-014 simultaneously with zero checkout collisions, then merge via single-writer ff-only.",
        tr: "İzole Git worktree'ler PB-013 ve PB-014'ü çakışmasız paralel yürütür, ardından tek yazarlı ff-only ile main'e birleştirir."
      },
      activeEdges: ["git-state", "director", "cap-pool", "wt-1", "wt-2", "wt-3", "commit"],
      warnEdges: [],
      amberEdges: ["commit"],
      activeNodes: ["git-state", "director", "cap-pool", "wt-1", "wt-2", "wt-3"],
      amberNodes: ["commit"],
      blockedNodes: [],
      gates: { ledger: "lit", digest: "lit", review: "lit" },
      code: `$ brain.py runs plan --parallel 4
RUN-2041 PB-013 -> worktree/pb-013 (claude-L)    [RUNNING]
RUN-2042 PB-014 -> worktree/pb-014 (codex-M)     [RUNNING]
$ brain.py runs verify RUN-2041 && brain.py runs integrate RUN-2041
INTEGRATED PB-013 (ff-only) | PB-Agent: claude-L | PB-Reviewer: codex-M`
    },
    takeover: {
      pillClass: "amber",
      pill: { en: "STATE: RESUME · PASS CACHED (-54.7% TOKENS)", tr: "STATE: RESUME · PASS CACHED (-%54.7 TOKEN)" },
      summary: {
        en: "Previous session ended mid-sprint. A brand-new model runs boot with zero chat history, skips intact checks, and resumes exact next work.",
        tr: "Önceki oturum yarıda kesildi. Sıfır sohbet geçmişli yeni model boot çalıştırır, sağlam kanıtları PASS CACHED ile atlar ve devam eder."
      },
      activeEdges: ["git-state", "director", "wt-1"],
      warnEdges: [],
      amberEdges: ["commit"],
      activeNodes: ["git-state", "director", "wt-1"],
      amberNodes: ["commit"],
      blockedNodes: [],
      gates: { ledger: "amber", digest: "lit", review: "lit" },
      code: `$ brain.py boot --new-session
STATE: RESUME | TAKEOVER_CHECK: SKIP (intact digest=7c3b91a0)
PB-002 review: PASS valid on current digest (DO NOT re-review; run accept)
PROGRESS_BOARD: [████████░░] 80% | EXECUTION | Tasks 12/15
LOAD: .project-brain/tasks/PB-013.md .project-brain/current.md (lines 3-40)`
    },
    proof: {
      pillClass: "warn",
      pill: { en: "BLOCKED · DIGEST MISMATCH (TRUST NOTHING UNVERIFIED)", tr: "ENGEL · ÖZET UYUŞMAZLIĞI (KANITSIZ GEÇİŞ YOK)" },
      summary: {
        en: "A source file changed after testing. Protocol-1 immediately invalidates stale proof and refuses accept until fresh check + review pass.",
        tr: "Test sonrası bir kaynak dosya değişti. Protokol-1 eski kanıtı anında geçersiz kılar; taze check + review olmadan accept engellenir."
      },
      activeEdges: ["git-state", "director"],
      warnEdges: ["wt-3", "commit"],
      amberEdges: [],
      activeNodes: ["git-state", "director"],
      amberNodes: [],
      blockedNodes: ["wt-3", "commit"],
      gates: { ledger: "", digest: "warn", review: "warn" },
      code: `$ brain.py accept PB-013
BLOCKED: STALE_EVIDENCE (src/parser/dates.py modified after digest 7c3b91a0)
STATE: DIRTY | TAKEOVER_CHECK: REQUIRED
ACTION: Run \`brain.py check PB-013\` and independent \`review\` before accept.`
    },
    relay: {
      pillClass: "amber",
      pill: { en: "BRP HANDOFF · ONE-TIME HASHED BATON TOKEN", tr: "BRP DEVİR · TEK KULLANIMLIK HASH'Lİ BATON" },
      summary: {
        en: "Director account nears its 5h quota floor. Baton Relay checkpoints, cancels predecessor, and hands ownership to the next healthy CAP account.",
        tr: "Yönetici hesabı 5s kota eşiğine yaklaştı. Baton Relay checkpoint alır, eski görevi kapatır ve sahipliği sağlıklı sıradaki CAP hesabına devreder."
      },
      activeEdges: ["git-state", "cap-pool", "wt-2"],
      warnEdges: [],
      amberEdges: ["director", "commit"],
      activeNodes: ["git-state", "cap-pool", "wt-2"],
      amberNodes: ["director", "commit"],
      blockedNodes: [],
      gates: { ledger: "amber", digest: "lit", review: "lit" },
      code: `$ brain.py relay handoff --reason "quota_floor_10pct"
BATON_HANDOFF gen=2 | from=codex-acc1 (8%) -> to=claude-acc2 (81%)
cap_preflight: ALL_GREEN (pb-director/1) | secretEnv baton token issued
TAKEOVER confirmed | predecessor cancelled | single-director invariant intact`
    }
  };

  const PROOF_STATES = {
    intact: {
      en: `<span class="t-ok">CHECK PB-013: PASS CACHED (0.0s)</span>
<span class="t-dim">digest=7c3b91a0 matches Areas + Inputs + Intent</span>
<span class="t-accent">REVIEW: PASS (codex-reviewer != claude-owner)</span>
<span class="t-ok">ACCEPT: ALLOWED → ready for human Git commit</span>`,
      tr: `<span class="t-ok">CHECK PB-013: PASS CACHED (0.0s)</span>
<span class="t-dim">digest=7c3b91a0 Areas + Inputs + Hedef ile eşleşti</span>
<span class="t-accent">REVIEW: PASS (codex-reviewer != claude-owner)</span>
<span class="t-ok">ACCEPT: ONAYLANDI → insan Git commit'ine hazır</span>`
    },
    tampered: {
      en: `<span class="t-warn">STATE: DIRTY · STALE_EVIDENCE</span>
<span class="t-dim">src/parser/dates.py edited after digest 7c3b91a0</span>
<span class="t-warn">ACCEPT: BLOCKED (forged or stale DONE rejected)</span>
<span class="t-amber">NEXT: re-run \`PB check\` + independent \`PB review\`</span>`,
      tr: `<span class="t-warn">STATE: DIRTY · ESKİMİŞ KANIT</span>
<span class="t-dim">src/parser/dates.py 7c3b91a0 özetinden sonra değişti</span>
<span class="t-warn">ACCEPT: ENGELLENDİ (kanıtlanmamış DONE reddedilir)</span>
<span class="t-amber">SONRAKİ: \`PB check\` + bağımsız \`PB review\` çalıştırın</span>`
    }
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
        desc: "Scores task surface, file count, and risk floor (0..100) into Tier L, M, or H so fast models handle simple work and flagship models focus on high-risk architecture."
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
      "nav.flow": "Live Flow",
      "nav.studio": "Studio",
      "nav.caps": "10 Capabilities",
      "nav.modes": "Core vs Power",
      "nav.pool": "CLI Agent Pool",
      "nav.install": "Install",
      "hero.title": "Chat history fades. <span class=\"accent\">Git memory executes.</span>",
      "hero.lead": "<strong>Project Brain is the Git-native, proof-mandatory, crash-resilient memory and planning protocol for coding agents.</strong> Your Goal, verified architecture, executable task specs, parallel isolated Git worktrees, and hash-bound test proof live inside the repository — so any coding agent, strong or small, resumes cold with zero chat history.",
      "hero.ctaInstall": "Quick Install",
      "hero.ctaFlow": "Simulate live flow",
      "hero.ctaRelease": "v4.0.6 Release",
      "hero.f1": "Git + Python 3.8+ stdlib only",
      "hero.f2": "Isolated parallel worktrees",
      "hero.f3": "Hash-bound proof & review",
      "hero.f4": "Zero telemetry · Human Git commits",
      "hero.stat1Label": "Cold-takeover context",
      "hero.stat2Label": "Runtime deps",
      "hero.stat3Label": "SKILL.md size",
      "hero.statNote": "Cold-takeover delta measured in 2-session OpenCode A/B benchmark (details below).",
      "marquee.label": "Works seamlessly across every coding agent, model tier, and optional local CLI pool",
      "topo.title": "Watch how Project Brain orchestrates work live",
      "topo.sub": "Switch between four real-world scenarios — parallel isolated worktrees, zero-history cold takeover, proof-mandatory blocking, and Baton Relay quota handoff — to see the exact deterministic flow.",
      "topo.mParallel": "Parallel Worktrees (×4)",
      "topo.mTakeover": "Cold Takeover (PASS CACHED)",
      "topo.mProof": "Unverified Edit Blocked",
      "topo.mRelay": "Quota → Baton Relay (BRP)",
      "caps.title": "10 capabilities engineered to beat chat-history fragility",
      "caps.sub": "From Git-native memory and weaker-model executability to isolated parallel worktrees, crash-safe SQLite WAL ledgers, and quota-aware CLI pooling.",
      "bento.c1Title": "1. Repo state in Git — not trapped in chat history",
      "bento.c1Pill": "Zero chat history",
      "bento.c1Desc": "Goals, verified architecture, tasks, constraints, and ADRs live in .project-brain/. Git commit trailers mark checkpoints and bodies carry proof.",
      "bento.before": "Chat-history agents",
      "bento.after": "Project Brain 4.0.6",
      "bento.b1": "Memory dies when the thread fills up or crashes",
      "bento.b2": "Trusts “tests look good” without checking source diffs",
      "bento.b3": "Breaks when you drop to a smaller or cheaper model",
      "bento.b4": "Parallel edits collide in one checkout",
      "bento.a1": "Portable, diffable Git truth (.project-brain/ + commits)",
      "bento.a2": "Mandatory hash-bound check, evidence, review & accept",
      "bento.a3": "Executable specs written so even weaker models finish",
      "bento.a4": "Crash-safe SQLite WAL ledger + isolated Git worktrees",
      "bento.c2Title": "3. Proof-mandatory gate (trust nothing unverified)",
      "bento.c2Desc": "Test how digest binding handles intact proof vs. unverified edits in real time:",
      "bento.pIntact": "Intact files (PASS CACHED)",
      "bento.pTampered": "Unverified edit (DIRTY)",
      "bento.c3Title": "5. Parallel isolated Git worktrees",
      "bento.c3Desc": "PB runs executes concurrent workers in isolated worktrees for conflict-free writing and single-writer ff-only integration.",
      "bento.c4Title": "4. Crash-safe SQLite WAL ledger",
      "bento.c4Desc": "Reservations survive crashes and read back uncertain jobs before retrying. QRP & Baton Relay resume cleanly across quota windows.",
      "bento.w1": "Atomic reserve",
      "bento.w2": "Checkpoint",
      "bento.w3": "Readback & go",
      "bento.c5Title": "9. One-command boot & Progress Board",
      "bento.c5Desc": "brain.py boot emits state, focus, PROGRESS_BOARD, and next action in one shot — plus brief (≤4 KiB) and watch.",
      "bento.lm1": "Full state + PROGRESS_BOARD",
      "bento.lm2": "Read-only ≤4 KiB JSON",
      "bento.lm3": "1-line <25 est. tokens",
      "bento.c6Title": "6 & 7. Director profile (pb-director/1) + CAP quota routing",
      "bento.c6Desc": "Runs profile:\"director\", delegate --cli --model --effort across mixed / cap-*. CLI Agent Pool tracks isolated per-email accounts and 5h/weekly quotas — automatically routing around low-quota accounts.",
      "bento.qSkip": "7% · skipped (<10% floor)",
      "bento.qRoute": "78% · routed (M/H tasks)",
      "bento.qFree": "free · routed (L tasks)",
      "bento.c7Title": "2, 8 & 10. Smaller-model plans, zero deps & safe migration",
      "bento.c7Desc": "Executable specs let weaker models finish work planned by flagship models. Requires zero pip packages; brain.py init auto-wires AGENTS.md, while legacy / migrate safely adopt .taskmaster, .planning, and older Brain repos with SHA-256 archives.",
      "bento.pm1T": "Executable specs",
      "bento.pm1D": "Exact paths · steps · verify cmds",
      "bento.pm2T": "Zero dependencies",
      "bento.pm2D": "Stdlib Python · every agent",
      "bento.pm3T": "Safe migration",
      "bento.pm3D": ".taskmaster · .planning · backups",
      "studio.title": "Inspect the exact files and CLI output",
      "studio.sub": "Explore live deterministic brain.py boot output, the .project-brain/ directory, every step of Protocol-1, and the 4-layer acyclic architecture.",
      "studio.tabBoot": "Boot & Board",
      "studio.tabFiles": ".project-brain/ Files",
      "studio.tabProto": "Protocol-1 Proof",
      "studio.tabArch": "4-Layer Runtime",
      "studio.badge": "Interactive preview",
      "studio.boardOn": "PB board: ON",
      "studio.boardOff": "PB board: OFF",
      "studio.bootWhyTitle": "Why this beats chat history",
      "studio.bootPoint1": "<strong>Exact minimal slice:</strong> <code>LOAD:</code> points the agent only to the active task and exact line ranges in <code>current.md</code>.",
      "studio.bootPoint2": "<strong>Zero wasted re-runs:</strong> <code>TAKEOVER_CHECK: SKIP</code> proves prior commits are intact so the agent never burns tokens re-testing.",
      "studio.bootPoint3": "<strong>Zero-token Progress Board:</strong> deterministic status works across every chat &amp; CLI agent; toggle with <code>PB board off</code>.",
      "studio.bootPoint4": "<strong>1-line safe defaults:</strong> core starts in <code>native · parallel (auto) · QRP off · BRP off</code> without setup ceremony.",
      "files.roleCurrent": "Verified architecture",
      "files.roleTarget": "User goal & scope",
      "files.roleTask": "Executable task spec",
      "files.roleConstraints": "Hard invariants",
      "files.roleAdr": "Design rationale",
      "files.roleConfig": "Verify cmds & policy",
      "arch.l4Name": "Entry & Migration Layer",
      "arch.l4Desc": "Unified CLI entry point, legacy schema ≤3 / PROJECT_BRAIN.md migration with raw backups, and foreign tracker adoption (.taskmaster, .planning).",
      "arch.l3Name": "Orchestration & Recovery Layer",
      "arch.l3Desc": "Opt-in SQLite WAL run ledger, isolated Git worktrees, stdlib JSON-stdin CAP RPC client, single-line setup, QRP wake intents, and BRP director circulation.",
      "arch.l2Name": "Policy, Protocol & Verification Layer",
      "arch.l2Desc": "Protocol-1 source/input/intent digests, ProcessTree verify runner, UI Triad & independent review gates, minimal LOAD packets, and bounded ≤4 KiB brief.",
      "arch.l1Name": "Zero-Import Foundation Layer",
      "arch.l1Desc": "Crash-safe atomic writes (fsync + Windows retry), reentrant OS locks, deterministic complexity scoring (0..100), secret redaction, staged-byte leak scans, and ProcessTree containment.",
      "modes.title": "Start lightweight. Unlock power orchestration only when needed.",
      "modes.sub": "Version 4.0 draws a hard boundary between standalone Core Brain (zero external deps) and strictly opt-in multi-CLI orchestration.",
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
      "bench.bar1": "Cold Takeover Total Context Tokens",
      "bench.bar2": "Cold Takeover Tool Calls",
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
      "nav.flow": "Canlı Akış",
      "nav.studio": "Stüdyo",
      "nav.caps": "10 Özellik",
      "nav.modes": "Çekirdek & Güç",
      "nav.pool": "CLI Agent Pool",
      "nav.install": "Kurulum",
      "hero.title": "Sohbet geçmişi uçar. <span class=\"accent\">Git hafızası yürütür.</span>",
      "hero.lead": "<strong>Project Brain, kodlama ajanları için Git-native, kanıt zorunlu, crash'e dayanıklı proje hafızası ve planlama protokolüdür.</strong> Hedefiniz, doğrulanmış mimari, çalıştırılabilir görev spec'leri, izole paralel Git worktree koşuları ve hash'li test kanıtları doğrudan repoda yaşar — güçlü ya da zayıf herhangi bir ajan sıfır sohbet geçmişiyle kaldığı yerden devralır.",
      "hero.ctaInstall": "Hızlı Kurulum",
      "hero.ctaFlow": "Canlı akışı dene",
      "hero.ctaRelease": "v4.0.6 Sürümü",
      "hero.f1": "Sadece Git + Python 3.8+ stdlib",
      "hero.f2": "İzole paralel worktree'ler",
      "hero.f3": "Hash'li kanıt & bağımsız inceleme",
      "hero.f4": "Sıfır telemetri · İnsan Git commit",
      "hero.stat1Label": "Soğuk devir bağlamı",
      "hero.stat2Label": "Harici bağımlılık",
      "hero.stat3Label": "SKILL.md boyutu",
      "hero.statNote": "2 oturumlu OpenCode A/B testinde ölçülen soğuk devir farkı (detaylar aşağıda).",
      "marquee.label": "Kullandığınız her kodlama ajanı, model seviyesi ve yerel CLI havuzuyla kutudan çıktığı gibi çalışır",
      "topo.title": "Project Brain'in işi canlı nasıl yönettiğini izleyin",
      "topo.sub": "İzole paralel worktree'ler, sıfır geçmişli soğuk devralma, kanıt zorunlu engelleme ve Baton Relay kota devri senaryoları arasında geçiş yaparak deterministik akışı görün.",
      "topo.mParallel": "Paralel Worktree (×4)",
      "topo.mTakeover": "Soğuk Devir (PASS CACHED)",
      "topo.mProof": "Kanıtsız Değişiklik Engeli",
      "topo.mRelay": "Kota → Baton Relay (BRP)",
      "caps.title": "Sohbet geçmişi kırılganlığını bitiren 10 benzersiz özellik",
      "caps.sub": "Git-native hafıza ve zayıf modelle yürütülebilir planlardan izole paralel worktree'lere, crash'e dayanıklı SQLite WAL defterine ve kota farkındalıklı CLI havuzuna.",
      "bento.c1Title": "1. Sohbet geçmişi değil, Git'te yaşayan repo durumu",
      "bento.c1Pill": "Sohbet geçmişi gerektirmez",
      "bento.c1Desc": "Hedefler, doğrulanmış mimari, görevler, kısıtlar ve ADR'ler .project-brain/ içinde yaşar. Git commit'leri checkpoint'leri işaretler, body'ler kanıtı taşır.",
      "bento.before": "Sohbet tabanlı ajanlar",
      "bento.after": "Project Brain 4.0.6",
      "bento.b1": "Sohbet dolduğunda veya çöktüğünde hafıza kaybolur",
      "bento.b2": "Kaynak diff'i kontrol etmeden “testler geçti” sözüne güvenir",
      "bento.b3": "Daha küçük veya ucuz modele geçildiğinde bozulur",
      "bento.b4": "Paralel düzenlemeler tek çalışma alanında çakışır",
      "bento.a1": "Taşınabilir, diff alınabilir Git gerçeği (.project-brain/)",
      "bento.a2": "Zorunlu hash'li check, evidence, review ve accept kapısı",
      "bento.a3": "Zayıf modelin bile yürütebileceği çalıştırılabilir görevler",
      "bento.a4": "Crash-safe SQLite WAL defteri + izole Git worktree'ler",
      "bento.c2Title": "3. Kanıt zorunlu kapı (doğrulanmayana güvenme)",
      "bento.c2Desc": "Özet bağlamanın sağlam kanıt ile sonradan değiştirilmiş dosyayı nasıl ayırdığını canlı test edin:",
      "bento.pIntact": "Sağlam dosyalar (PASS CACHED)",
      "bento.pTampered": "Doğrulanmamış düzenleme (DIRTY)",
      "bento.c3Title": "5. İzole Git worktree'lerle paralel çalışma",
      "bento.c3Desc": "PB runs eşzamanlı çalışanlara ayrı worktree'ler açarak çakışmasız paralel yazma ve tek yazarlı ff-only birleştirme sağlar.",
      "bento.c4Title": "4. Crash sonrası kesintisiz devam (SQLite WAL)",
      "bento.c4Desc": "Rezervasyonlar çökmeden sağ çıkar, belirsiz işler yeniden denenmeden okunur. QRP ve Baton Relay kota yenilenince devam eder.",
      "bento.w1": "Atomik kayıt",
      "bento.w2": "Checkpoint",
      "bento.w3": "Oku ve sürdür",
      "bento.c5Title": "9. Tek komutla durum özeti ve İlerleme Panosu",
      "bento.c5Desc": "brain.py boot durum, odak, sıfır-token PROGRESS_BOARD ve sonraki adımı tek çıktıda verir — brief (≤4 KiB) ve watch ile birlikte.",
      "bento.lm1": "Tam durum + PROGRESS_BOARD",
      "bento.lm2": "Salt-okunur ≤4 KiB JSON",
      "bento.lm3": "Tek satır <25 tahmini token",
      "bento.c6Title": "6 & 7. Director profili (pb-director/1) + CAP kota yönlendirme",
      "bento.c6Desc": "mixed / cap-* modlarında profile:\"director\" ve delegate --cli --model --effort kullanır. CLI Agent Pool izole çoklu hesapları ve 5s/haftalık kotaları izleyip dolu hesapları otomatik atlar.",
      "bento.qSkip": "%7 · atlandı (<%10 tabanı)",
      "bento.qRoute": "%78 · yönlendirildi (M/H işler)",
      "bento.qFree": "ücretsiz · yönlendirildi (L işler)",
      "bento.c7Title": "2, 8 & 10. Zayıf model planları, sıfır bağımlılık ve güvenli göç",
      "bento.c7Desc": "Çalıştırılabilir spec'ler sayesinde güçlü modelin planını zayıf model tamamlar. Harici paket yoktur; brain.py init AGENTS.md'ye otomatik bağlanır, legacy / migrate ise .taskmaster, .planning ve eski Brain depolarını SHA-256 arşivle devralır.",
      "bento.pm1T": "Çalıştırılabilir spec",
      "bento.pm1D": "Kesin yol · adım · verify komutu",
      "bento.pm2T": "Sıfır bağımlılık",
      "bento.pm2D": "Stdlib Python · her ajan",
      "bento.pm3T": "Güvenli göç",
      "bento.pm3D": ".taskmaster · .planning · yedek",
      "studio.title": "Gerçek dosyaları ve CLI çıktısını inceleyin",
      "studio.sub": "Deterministik brain.py boot çıktısını, .project-brain/ dosya yapısını, Protokol-1 adımlarını ve 4 katmanlı döngüsüz mimariyi canlı gezin.",
      "studio.tabBoot": "Boot & Pano",
      "studio.tabFiles": ".project-brain/ Dosyaları",
      "studio.tabProto": "Protokol-1 Kanıt",
      "studio.tabArch": "4 Katmanlı Mimari",
      "studio.badge": "Etkileşimli önizleme",
      "studio.boardOn": "PB board: AÇIK",
      "studio.boardOff": "PB board: KAPALI",
      "studio.bootWhyTitle": "Neden sohbet geçmişinden üstündür?",
      "studio.bootPoint1": "<strong>Tam gereken dilim:</strong> <code>LOAD:</code> ajanı yalnızca aktif göreve ve <code>current.md</code> içindeki tam satır aralıklarına yönlendirir.",
      "studio.bootPoint2": "<strong>Boşa test tekrarı yok:</strong> <code>TAKEOVER_CHECK: SKIP</code> önceki commit'lerin sağlam olduğunu kanıtlar; boşa token yanmaz.",
      "studio.bootPoint3": "<strong>Sıfır-token İlerleme Panosu:</strong> deterministik durum bloğu her sohbette çalışır; <code>PB board off</code> ile gizlenir.",
      "studio.bootPoint4": "<strong>Tek satırlık güvenli varsayılan:</strong> çekirdek sürüm kurulum yükü olmadan <code>native · parallel (auto) · QRP off · BRP off</code> ile başlar.",
      "files.roleCurrent": "Doğrulanmış mimari",
      "files.roleTarget": "Kullanıcı hedefi & kapsam",
      "files.roleTask": "Çalıştırılabilir görev",
      "files.roleConstraints": "Sert kurallar",
      "files.roleAdr": "Mimari gerekçe",
      "files.roleConfig": "Test komutları & ayarlar",
      "arch.l4Name": "Giriş ve Göç Katmanı",
      "arch.l4Desc": "Tekleşik CLI giriş noktası, ham yedekli eski şema ≤3 / PROJECT_BRAIN.md göçü ve harici takipçi devralma (.taskmaster, .planning).",
      "arch.l3Name": "Orkestrasyon ve Kurtarma Katmanı",
      "arch.l3Desc": "İsteğe bağlı SQLite WAL görev defteri, izole Git worktree'ler, stdlib JSON-stdin CAP RPC istemcisi, tek satırlık kurulum, QRP ve BRP.",
      "arch.l2Name": "Politika, Protokol ve Doğrulama Katmanı",
      "arch.l2Desc": "Protokol-1 kaynak/girdi/niyet özetleri, ProcessTree doğrulama yürütücüsü, UI Üçlüsü & bağımsız inceleme kapıları, minimal LOAD paketleri ve ≤4 KiB brief.",
      "arch.l1Name": "Sıfır-İçe-Aktarım Temel Katmanı",
      "arch.l1Desc": "Çökmeye dayanıklı atomik yazım (fsync + Windows yeniden deneme), yeniden girilebilir OS kilitleri, deterministik karmaşıklık puanlama (0..100), gizli veri maskeleme ve ProcessTree sınırlaması.",
      "modes.title": "Hafif başlayın. Güç orkestrasyonunu yalnız gerektiğinde açın.",
      "modes.sub": "Sürüm 4.0, bağımsız Çekirdek ürün ile isteğe bağlı çoklu-CLI orkestrasyonu arasında net bir sınır çizer.",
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
      "bench.bar1": "Soğuk Devralma Toplam Bağlam Token'ı",
      "bench.bar2": "Soğuk Devralma Araç Çağrısı",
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
  let currentTopo = "parallel";
  let currentProof = "intact";
  let boardVisible = true;

  function renderMarquee() {
    const strip = document.getElementById("ecosystemStrip");
    if (!strip) return;
    strip.innerHTML = MARQUEE_ITEMS.map((name) =>
      `<span class="eco-chip"><span class="eco-dot" aria-hidden="true"></span>${name}</span>`
    ).join("");
  }

  function renderTopo(key) {
    const sc = TOPO_SCENARIOS[key];
    if (!sc) return;
    currentTopo = key;
    const canvas = document.getElementById("topoCanvas");
    if (canvas) canvas.setAttribute("data-scenario", key);

    document.querySelectorAll(".topo-path").forEach((path) => {
      const edge = path.getAttribute("data-edge");
      path.classList.remove("active", "warn", "amber");
      if (sc.warnEdges.includes(edge)) path.classList.add("warn");
      else if (sc.amberEdges.includes(edge)) path.classList.add("amber");
      else if (sc.activeEdges.includes(edge)) path.classList.add("active");
    });

    document.querySelectorAll(".topo-sheen").forEach((sheen) => {
      const edge = sheen.getAttribute("data-sheen");
      sheen.classList.remove("active", "amber");
      if (sc.amberEdges.includes(edge)) sheen.classList.add("amber");
      else if (sc.activeEdges.includes(edge)) sheen.classList.add("active");
    });

    document.querySelectorAll(".topo-node").forEach((node) => {
      const id = node.getAttribute("data-node");
      node.classList.remove("active", "amber", "blocked", "dim");
      if (sc.blockedNodes.includes(id)) node.classList.add("blocked");
      else if (sc.amberNodes.includes(id)) node.classList.add("amber");
      else if (sc.activeNodes.includes(id)) node.classList.add("active");
      else node.classList.add("dim");
    });

    const gateMap = { gateLedger: sc.gates.ledger, gateDigest: sc.gates.digest, gateReview: sc.gates.review };
    Object.entries(gateMap).forEach(([id, cls]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove("lit", "warn", "amber");
      if (cls) el.classList.add(cls);
    });

    const pill = document.getElementById("topoStatusPill");
    const summary = document.getElementById("topoOutputSummary");
    const code = document.getElementById("topoOutputCode");
    if (pill) {
      pill.className = "topo-status-pill" + (sc.pillClass ? " " + sc.pillClass : "");
      pill.textContent = sc.pill[currentLang] || sc.pill.en;
    }
    if (summary) summary.textContent = sc.summary[currentLang] || sc.summary.en;
    if (code) code.textContent = sc.code;
  }

  function renderProof(stateKey) {
    const entry = PROOF_STATES[stateKey];
    if (!entry) return;
    currentProof = stateKey;
    const screen = document.getElementById("proofScreen");
    if (screen) screen.innerHTML = `<pre style="margin:0;white-space:pre-wrap"><code>${entry[currentLang] || entry.en}</code></pre>`;
  }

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
    renderTopo(currentTopo);
    renderProof(currentProof);

    try { localStorage.setItem("pb-lang", currentLang); } catch (_) {}
  }

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", resolved);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", resolved === "light" ? "#f4f7fb" : "#080d17");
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
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(ev.key)) return;
        ev.preventDefault();
        const dir = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : -1;
        const next = tabs[(idx + dir + tabs.length) % tabs.length];
        next.focus();
        next.click();
      });
    });
  }

  function initScrollProgress() {
    const bar = document.getElementById("scrollProgress");
    if (!bar) return;
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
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
        window.setTimeout(() => { btn.textContent = I18N[currentLang].copy; }, 1600);
      });
    });
  }

  function init() {
    renderMarquee();
    initScrollProgress();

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
      langBtn.addEventListener("click", () => applyLang(currentLang === "en" ? "tr" : "en"));
    }

    initTabs("heroAgentTabs", ".qi-tab", (tab) => {
      const agent = tab.getAttribute("data-agent");
      const cmdEl = document.getElementById("heroInstallCmd");
      if (cmdEl && INSTALL_CMDS[agent]) cmdEl.textContent = INSTALL_CMDS[agent];
    });

    initTabs("topoModeBtns", ".topo-btn", (tab) => renderTopo(tab.getAttribute("data-topo")));

    initTabs("studioTabs", ".studio-tab", (tab) => {
      const view = tab.getAttribute("data-view");
      document.querySelectorAll(".studio-panel").forEach((panel) => {
        const match = panel.id === "panel-" + view;
        panel.classList.toggle("active", match);
        panel.hidden = !match;
      });
    });

    initTabs("fileTreeTabs", ".tree-item", (tab) => renderFile(tab.getAttribute("data-file")));

    const proofWrap = document.getElementById("proofTesterBtns");
    if (proofWrap) {
      const pBtns = Array.from(proofWrap.querySelectorAll(".proof-btn"));
      pBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          pBtns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          renderProof(btn.getAttribute("data-proof"));
        });
      });
    }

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
