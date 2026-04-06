# Copilot Instructions — Ember

## Project Overview

Ember is an AI-powered email triage tool for Microsoft 365 / Outlook. The MVP is a CLI client; an Outlook add-in is planned for V1.0. Users bring their own LLM API key (BYOK) — no email data touches Ember servers. Tagline: *Find what still glows.*

## Architecture

**Monorepo** managed by **Turborepo** + **pnpm workspaces**, with three packages:

- `packages/core` (`@ember-mail/core`) — Shared library: auth (MSAL), Microsoft Graph client, AI provider abstraction, config management, rules engine, TypeScript types. Both the CLI and future add-in depend on this.
- `packages/cli` (`@ember-mail/cli`) — oclif-based CLI. Commands are in `src/commands/` following oclif conventions (file path = command name). Depends on `@ember-mail/core`.
- `packages/addin` (`@ember-mail/addin`) — Outlook add-in (deferred to V1.0, placeholder only).

**Data flow:** CLI → `@ember-mail/core` → Microsoft Graph API (for email) and user's LLM provider (for AI). All auth uses MSAL Node with device code flow. Secrets are stored in the OS keychain via `keytar`, never in plaintext config files.

**Local storage:** SQLite via `better-sqlite3` for classification cache, rule history, and token usage tracking. User config lives at `~/.ember/config.json`.

## Tech Stack

- **Language:** TypeScript in strict mode
- **Runtime:** Node.js
- **Monorepo:** Turborepo + pnpm
- **CLI framework:** oclif
- **Microsoft auth:** MSAL Node (device code flow)
- **Graph API:** `@microsoft/microsoft-graph-client`
- **AI providers:** OpenAI, Anthropic, Ollama (via `AIProvider` interface with `classify()`, `summarize()`, `evaluate_rule()` methods)
- **Secrets:** `keytar` (OS keychain)
- **Local DB:** `better-sqlite3` (SQLite)

## Build, Test, and Lint

```bash
pnpm build              # Build all packages (via turbo, topological order)
pnpm lint               # Lint all packages
pnpm test               # Run all tests (vitest)

# Single package
pnpm build --filter @ember-mail/core
pnpm test --filter @ember-mail/cli

# Run a single test file
cd packages/core && pnpm vitest run src/auth/auth.test.ts
```

## Key Conventions

- **Package scoping:** All packages use the `@ember-mail/` npm scope.
- **Module system:** ESM (`"type": "module"`) throughout all packages.
- **Shared TypeScript config:** Each package's `tsconfig.json` extends `tsconfig.base.json` at the repo root (strict mode, ES2022 target, Node16 module resolution).
- **AI graceful degradation:** All email commands must work without an API key. AI commands show a helpful setup prompt when no key is configured — never throw. Keep AI and non-AI code paths cleanly separated.
- **Privacy-first:** Email content is only sent to the user's chosen LLM provider, never to any Ember-controlled server. For classification, send only subject + sender + first ~500 tokens, not full bodies.
- **BYOK model:** Users configure their LLM key via `ember config set-key --provider <name>`. Support multiple providers simultaneously; active provider is set in config.
- **Token tracking:** Track and expose LLM token usage per session (`ember stats`).

## Git Policy

- **Never modify git history.** Do not run any command that creates, modifies,
  or deletes commits, refs, or tags. This includes but is not limited to:
  `git commit`, `git push`, `git rebase`, `git merge`, `git cherry-pick`,
  `git revert`, `git reset`, `git tag`, `git am`, `git stash drop`.
- **Read-only git is fine.** Commands that only inspect state are permitted:
  `git status`, `git diff`, `git log`, `git show`, `git branch --list`,
  `git stash list`, `git rev-parse`, etc.
- **Staging is fine.** `git add` and `git stash push` are permitted for
  preparing diffs or preserving work, since they don't alter commit history.
- Always present proposed changes and let the user decide when to commit.
- This applies to **all** agents, sub-agents, and automated workflows —
  no exceptions, including CI-related or "cleanup" commits.

## CLI Command Structure

```
ember auth login|logout|status
ember config set|set-key|show
ember inbox [--top N] [--unread] [--folder NAME] [--format json|table]
ember read <id>
ember flag <id> [--importance high|normal|low] [--category NAME] [--read|--unread]
ember classify [--top N] [--dry-run] [--apply]
ember stats
```

## Planning Docs

- `docs/PRODUCT_CONCEPT.md` — Full product vision, personas, features, competitive analysis, monetization strategy
- `docs/IMPLEMENTATION_PLAN.md` — 5-phase MVP plan with 21 tasks and dependency graph
