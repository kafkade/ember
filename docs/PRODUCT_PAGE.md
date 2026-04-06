# 🔥 Ember

### *Find what still glows.*

**AI-powered email triage for Microsoft 365 — from your terminal.**

```
$ ember inbox --top 5 --unread

  #   From                    Subject                                  Received
  ──── ─────────────────────── ──────────────────────────────────────── ──────────────
  1    Sarah Chen <s.chen@>    Re: Production incident — db-west-2      2 min ago
  2    GitHub <noreply@>       [acme/api] PR #847 merged                14 min ago
  3    David Park <d.park@>    Q3 budget review — need your sign-off    1 hr ago
  4    Jira <jira@acme.com>    [PLAT-1129] moved to In Review           1 hr ago
  5    AWS <no-reply@aws>      CloudWatch alarm: CPU > 90% us-east-1    3 hr ago

  5 unread messages

$ ember classify --top 5

  #   Subject                                  Category          Priority
  ──── ──────────────────────────────────────── ───────────────── ──────────
  1    Re: Production incident — db-west-2      🔴 Urgent         P0
  2    Q3 budget review — need your sign-off    🟡 Action Required P1
  3    CloudWatch alarm: CPU > 90% us-east-1    🟡 Action Required P1
  4    [acme/api] PR #847 merged                🔵 FYI             P2
  5    [PLAT-1129] moved to In Review           ⚪ Automated        P3

  Tokens used: 1,847 · Estimated cost: $0.003 · Provider: openai

$ ember flag 1 --importance high --category "Action Required"

  ✔ Flagged: "Re: Production incident — db-west-2" → importance: high, category: Action Required

$ ember stats

  Provider:       openai (gpt-4o-mini)
  Emails classified today:  23
  Total tokens:   12,480
  Estimated cost: $0.019
```

---

## The Problem

- **Context-switching kills flow.** You're deep in code, and now you need to open Outlook — a heavyweight GUI — just to check if anything's on fire. By the time you're back in the terminal, you've lost 20 minutes.

- **Manual triage doesn't scale.** Scanning subject lines, flagging important messages, dragging to folders — it's repetitive cognitive labor that grows linearly with email volume. At 100+ emails/day, it's a part-time job.

- **Outlook's rules are stuck in 1998.** String matching and static conditions can't distinguish "CEO asking for a deliverable" from "all-hands lunch reminder." Semantic understanding doesn't exist in native rules.

- **Copy-pasting to ChatGPT is not a workflow.** You're already using AI to triage email — by manually copying messages into a chat window. It works, but it's slow, manual, and means pasting sensitive email content into yet another service.

---

## How Ember Works

Ember connects directly to your Microsoft 365 mailbox via the **Microsoft Graph API**. Emails flow from Outlook to your terminal — no Ember servers in the path.

When you classify, your email metadata goes straight from your machine to **your LLM provider** (OpenAI, Anthropic, or a local Ollama instance). Ember never sees your email content, your API keys, or your classification results.

```
Your Mailbox → Microsoft Graph API → Your Terminal
                                         ↓
                              Your LLM Provider (BYOK)
```

**Your data. Your keys. Your machine.** Ember is the glue, not the middleman.

---

## Features

- **CLI email client** — `inbox`, `read`, `flag`, and more. Scan, triage, and act on email without leaving the terminal.

- **AI classification** — Automatically categorize emails into Urgent, Action Required, FYI, and Automated/Noise with priority scores (P0–P3). Customizable taxonomies.

- **Bring Your Own Key** — OpenAI, Anthropic, or Ollama. Pick your provider, use your API key, keep your data under your control.

- **Graceful no-AI mode** — No API key? No problem. The CLI email client works standalone. Add AI whenever you're ready.

- **Token tracking & cost estimates** — See exactly how many tokens each classification run uses and what it costs. No surprise bills.

---

## Free vs Pro

|  | **Free** | **Pro** ($8/mo) |
|---|---|---|
| CLI email client | ✅ Full access | ✅ Full access |
| AI classification | Single provider, 10 emails/day | Unlimited, multi-provider |
| Rules engine | 3 rules | Unlimited rules |
| Email ops (inbox, read, flag) | ✅ Full | ✅ Full |
| Scheduling / auto-run | — | ✅ |
| Outlook add-in (coming V1.0) | — | ✅ |
| Priority support | — | ✅ |

The Free tier is a fully functional CLI email client with AI classification. No credit card required.

---

## Quick Start

### 1. Install

```bash
npm i -g @ember-mail/cli
```

### 2. Authenticate with Microsoft 365

```bash
ember auth login
```

Follow the device code flow to connect your mailbox.

### 3. Set your AI provider

```bash
ember config set-key --provider openai
```

Or use Anthropic, or point to a local Ollama instance. Keys are stored securely in your OS keychain. This step is optional — the CLI works without it.

### 4. Classify your inbox

```bash
ember classify --top 20
```

That's it. Your unread emails are categorized, prioritized, and ready to act on.

---

## Open Source

Ember's CLI and core library are **MIT-licensed** and open source.

The codebase is a TypeScript monorepo — `@ember-mail/core` for the shared library and `@ember-mail/cli` for the command-line interface. Contributions, bug reports, and feature requests are welcome.

→ [**GitHub: kafkade/ember**](https://github.com/kafkade/ember)

---

## Built For

### Developers

You live in the terminal. Checking email shouldn't mean alt-tabbing to Outlook, waiting for it to sync, scanning 50 subject lines, and trying to remember what you were working on. Ember lets you run `ember inbox --top 10 --unread` between builds and get back to code in 30 seconds. AI classification surfaces production alerts and PR reviews so they don't get buried under JIRA noise.

### Engineering Managers

You get 150 emails a day. Maybe 10 of them actually need your attention. Ember's AI classification distinguishes "exec asking for a deliverable by Friday" from "all-hands reminder" — something Outlook's native rules can't do. Triage your inbox in minutes instead of spending 45 minutes dragging messages into folders.

### DevOps Engineers

Your inbox is a firehose of CloudWatch alarms, deploy notifications, and CI/CD alerts mixed in with meeting invites and HR announcements. Ember classifies the signal from the noise automatically. Pipe `ember inbox` into your existing scripts, check email from your SSH session, and keep your monitoring workflow in the terminal where it belongs.
