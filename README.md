<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.png">
    <img src="assets/banner-light.png" alt="Muster agent skills: security reviews your coding agent can run before you ship" width="100%">
  </picture>
</p>

<p align="center">
  Security skills for coding agents.<br>
  Twelve reviews that read your code, and three that put Muster to work on it.
</p>

<p align="center">
  <a href="#install">Install</a>&nbsp;&nbsp;&nbsp;
  <a href="#the-skills">The skills</a>&nbsp;&nbsp;&nbsp;
  <a href="#what-to-expect">What to expect</a>&nbsp;&nbsp;&nbsp;
  <a href="https://www.mustersecurity.com/?utm_source=agent-skills&utm_medium=readme">Muster</a>&nbsp;&nbsp;&nbsp;
  <a href="https://github.com/Muster-Security/scan-action">Scan action</a>
</p>

## Install

With the [skills CLI](https://github.com/vercel-labs/skills), which installs into Claude Code, Cursor, Codex and other agents:

```bash
npx skills add Muster-Security/agent-skills
```

One skill only:

```bash
npx skills add Muster-Security/agent-skills --skill authorization-review
```

Or copy a folder from [`skills/`](skills) into the place your agent reads skills from. For Claude Code that is `~/.claude/skills/` for every project, or `.claude/skills/` inside one project.

Then ask in plain words. "Is this safe to deploy?" or "Check my Supabase policies" is enough. The agent picks the skill that fits.

## The skills

### Before you ship

| Skill | What it does |
| --- | --- |
| [production-readiness-security](skills/production-readiness-security/SKILL.md) | The check before deploy: committed secrets, secrets inlined into the browser, missing Row Level Security, open CORS, unsafe HTML, then the risks a code review cannot see. |
| [authorization-review](skills/authorization-review/SKILL.md) | Goes through every route, action and function that takes an id and checks that the caller may touch that record. Writes the fix and a two-user test. |

### Your database rules

| Skill | What it does |
| --- | --- |
| [supabase-rls-audit](skills/supabase-rls-audit/SKILL.md) | Tables with Row Level Security off, policies that match every row, uncovered writes, public storage buckets, edge functions that skip the caller check. |
| [firebase-rules-audit](skills/firebase-rules-audit/SKILL.md) | Open or test-mode rules, rules that let any signed-in user read everything, unvalidated writes, roles a user can grant themselves. |

### Your stack

| Skill | What it does |
| --- | --- |
| [stripe-integration-security](skills/stripe-integration-security/SKILL.md) | Unverified webhooks, amounts taken from the browser, access granted on the success page, duplicate events, another customer's billing portal. |
| [llm-app-security](skills/llm-app-security/SKILL.md) | Provider keys in the browser, open proxies, prompt injection, tools with too much access, model output rendered as HTML, retrieval across tenants. |

### Your builder

| Skill | What it does |
| --- | --- |
| [lovable-security-check](skills/lovable-security-check/SKILL.md) | What to check on a Lovable app after its built-in scan is clean. |
| [bolt-security-check](skills/bolt-security-check/SKILL.md) | Key mix-ups, policies that match every row, and regressions that arrive with later prompts. |
| [replit-security-check](skills/replit-security-check/SKILL.md) | Project visibility, secrets in files, deployment secrets, and routes that do not check ownership. |
| [v0-security-check](skills/v0-security-check/SKILL.md) | `NEXT_PUBLIC_` secrets, Server Actions as public endpoints, middleware gaps, Vercel environment scopes. |

### Secrets

| Skill | What it does |
| --- | --- |
| [fix-exposed-secrets](skills/fix-exposed-secrets/SKILL.md) | Decides whether a key is really a secret, then rotates, removes and checks the damage in the right order. |
| [add-security-to-precommit](skills/add-security-to-precommit/SKILL.md) | Sets up a secret scanner before every commit, tuned so nobody learns to bypass it. |

### With Muster

These three use the [Muster MCP server](https://www.mustersecurity.com/docs/mcp?utm_source=agent-skills&utm_medium=readme). The first one walks you through connecting it.

| Skill | What it does |
| --- | --- |
| [muster-first-scan](skills/muster-first-scan/SKILL.md) | Connects Muster, scans your GitHub repository, waits for the result and reports what is exploitable. |
| [muster-fix-finding](skills/muster-fix-finding/SKILL.md) | Explains one finding, fixes the cause wherever it appears, adds a test and closes the finding. |
| [muster-security-review](skills/muster-security-review/SKILL.md) | Your score, open findings by severity, and what to fix first. |

## What to expect

- **No account and no network for the twelve reviews.** They work from the files in your repository. Nothing is uploaded.
- **Plain findings.** File and line, what it means, and the fix, most serious first.
- **Honest limits.** A code review cannot show whether your running app lets one user reach another user's data. Each skill says so, and tells you how to test it yourself with two accounts.

## When you want proof

[Muster](https://www.mustersecurity.com/?utm_source=agent-skills&utm_medium=readme) picks up where a code review stops. Its AI agents attack your app the way a real attacker would and show which findings are exploitable, each with the request that proves it and the fix.

A GitHub repository can be scanned right away. A live site is tested only after you verify that you control the domain. To start from your agent, install `muster-first-scan` and say "scan this repo with Muster".

## Contributing

Found a mistake, or a check that is missing? Open an issue or a pull request. Each skill is one `SKILL.md` file in its own folder. Run `node scripts/validate.mjs` before you send it.

## Security

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
