# Privacy & Security Policy — Project Brain

Last updated: 2026-12-26

Project Brain is an open-source skill (protocol instructions plus zero-dependency local Python 3.8+ scripts) for coding agents.

- **No hosted service or telemetry.** Project Brain has no remote server, analytics, crash reporting, or telemetry of its own. The static documentation website on GitHub Pages sets no tracking cookies and collects no personal data.
- **Local repository & machine state.** Scripts read files inside the active repository and Git metadata, write `.project-brain/` and instruction pointers (`AGENTS.md`, plus existing `CLAUDE.md` / `GEMINI.md`), and store machine-local metadata under `~/.project-brain/` (agent registry `agents.json`, project-scoped session receipts, and opt-in SQLite WAL run ledgers `runs.sqlite3`).
- **No credential storage.** Project Brain never reads, copies, or stores secret credential values. Secret-dependent tasks store only a symbolic reference (`security --ref <alias>`), never delegate to external workers, and run only through an explicitly bound host adapter/scanner. Known token/key patterns are redacted before log hashing, and staged Git scans reject private paths and leaked credentials. Local task logs may still contain project data — inspect them before sharing or committing.
- **Commands, containment, and optional CLI Agent Pool.** `brain.py check` executes configured `Verify` commands directly (without a shell) inside an OS-contained `ProcessTree` that terminates descendant processes; it is process lifetime containment, not a filesystem or network sandbox. External CLI discovery, authentication, quotas, and execution live exclusively in the optional separate [CLI Agent Pool](https://github.com/XPersPective/cli-agent-pool) companion (opt-in `mixed` / `cap-*` modes); when enabled, selected CLI tools operate under their own providers' privacy policies and permissions. No silent paid API fallback is ever authorized.
- **Your coding agent.** The host agent that loads this skill (Claude Code, Codex, Antigravity, OpenCode, Gemini, or another) is governed by its own provider's privacy policy.
- **Children.** Project Brain is a software developer tool and is not directed at children.

Questions or security reports: open an issue at https://github.com/XPersPective/project-brain/issues.
