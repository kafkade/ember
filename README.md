# 🔥 Ember

## _Find what still glows._

AI-powered email triage for Microsoft 365 — from your terminal.

```
$ ember inbox --top 5 --unread

  #   From                    Subject                                  Received
  ──── ─────────────────────── ──────────────────────────────────────── ──────────────
  1    Sarah Chen <s.chen@>    Re: Production incident — db-west-2      2 min ago
  2    GitHub <noreply@>       [acme/api] PR #847 merged                14 min ago
  3    David Park <d.park@>    Q3 budget review — need your sign-off    1 hr ago
  4    Jira <jira@acme.com>    [PLAT-1129] moved to In Review           1 hr ago
  5    AWS <no-reply@aws>      CloudWatch alarm: CPU > 90% us-east-1    3 hr ago

$ ember classify --top 5

  #   Subject                                  Category          Priority
  ──── ──────────────────────────────────────── ───────────────── ──────────
  1    Re: Production incident — db-west-2      🔴 Urgent         P0
  2    Q3 budget review — need your sign-off    🟡 Action Required P1
  3    CloudWatch alarm: CPU > 90% us-east-1    🟡 Action Required P1
  4    [acme/api] PR #847 merged                🔵 FYI             P2
  5    [PLAT-1129] moved to In Review           ⚪ Automated        P3

  Tokens used: 1,847 · Estimated cost: $0.003 · Provider: openai
```

## What is Ember?

Ember connects to your Microsoft 365 mailbox via the Microsoft Graph API and lets you triage email from the terminal. Add an AI provider (OpenAI, Anthropic, or a local Ollama instance) and Ember classifies your inbox into actionable categories — Urgent, Action Required, FYI, Automated — with priority scores.

**Your data never touches Ember servers.** Email flows from Microsoft Graph to your terminal. AI classification goes directly from your machine to your LLM provider. Ember is the glue, not the middleman.

## Features

- **CLI email client** — `inbox`, `read`, `flag` — scan, triage, and act on email without leaving the terminal
- **AI classification** — categorize emails with priority scores (P0–P3) and customizable taxonomies
- **Bring Your Own Key** — OpenAI, Anthropic, or Ollama. Your keys, your data, your choice
- **Works without AI** — the CLI email client is fully functional without an API key
- **Token tracking** — see exactly what each classification run costs

## Quick Start

```bash
# Install
npm i -g @ember-mail/cli

# Authenticate with Microsoft 365
ember auth login

# (Optional) Configure your AI provider
ember config set-key --provider openai

# Classify your inbox
ember classify --top 20
```

## Development

Ember is a TypeScript monorepo managed by [Turborepo](https://turbo.build/) and [pnpm](https://pnpm.io/).

```bash
# Prerequisites: Node.js >= 18, pnpm

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Lint
pnpm lint

# Test
pnpm test

# Build a single package
pnpm build --filter @ember-mail/core
```

### Packages

| Package                               | Description                                                              |
| ------------------------------------- | ------------------------------------------------------------------------ |
| [`@ember-mail/core`](packages/core)   | Shared library — auth, Graph API client, AI provider abstraction, config |
| [`@ember-mail/cli`](packages/cli)     | CLI application (oclif)                                                  |
| [`@ember-mail/addin`](packages/addin) | Outlook add-in (planned for V1.0)                                        |

## Free vs Pro

|                       | **Free**                | **Pro** ($8/mo)           |
| --------------------- | ----------------------- | ------------------------- |
| CLI email client      | ✅ Full access          | ✅ Full access            |
| AI classification     | Single provider, 10/day | Unlimited, multi-provider |
| Rules engine          | 3 rules                 | Unlimited                 |
| Scheduling / auto-run | —                       | ✅                        |
| Outlook add-in        | —                       | ✅ (V1.0)                 |
| Priority support      | —                       | ✅                        |

## License

The CLI and core library are [MIT licensed](LICENSE). The Outlook add-in (`packages/addin`) is proprietary — see its [LICENSE](packages/addin/LICENSE).
