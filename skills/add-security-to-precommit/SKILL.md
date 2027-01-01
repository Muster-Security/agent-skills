---
name: add-security-to-precommit
description: "Set up an automatic secret check that runs before every commit, so keys and credentials never reach git history in the first place. Covers the pre-commit framework, husky and CI, plus how to tune the check so the team does not learn to bypass it. Use when the user mentions 'pre-commit hook,' 'git hook,' 'husky,' 'lint-staged,' 'block secrets before commit,' 'stop committing secrets,' 'pre-commit security,' 'CI security check,' 'GitHub Actions security,' or wants checks to run automatically and not by hand."
license: MIT
metadata:
  version: 1.0.0
  author: Muster Security
  homepage: https://www.mustersecurity.com
---

# Check for secrets automatically

A key caught before the commit is a non-event. The same key caught after is a rotation, a
history rewrite and an awkward message to whoever runs security. The whole value of a
hook is moving the catch earlier.

Use an open-source secret scanner that is fast enough to run on every commit. The
examples use [gitleaks](https://github.com/gitleaks/gitleaks). TruffleHog and
detect-secrets work the same way. Read the scanner's own README for the current
commands, because they change between versions.

## Option 1: the pre-commit framework

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.24.2 # replace with the latest release tag
    hooks:
      - id: gitleaks
```

```bash
pre-commit install
```

## Option 2: husky

Install the scanner, then have the hook scan only what is staged:

```bash
npx husky init
echo "gitleaks git --pre-commit --staged --redact" > .husky/pre-commit
```

That is the command gitleaks uses in its own hook definition, from version 8.19 on.
Older versions call it `gitleaks protect --staged`. `--redact` keeps the secret itself out
of the terminal and the logs.

## Option 3: CI

Run the same scanner on every pull request, so a commit made with the hook skipped is
still caught before it merges. If the repository is on GitHub, also turn on secret
scanning and push protection in the repository's security settings where your plan
includes them.

## Keeping the hook alive

The instinct is to block on everything. Do not. **A hook that stops a commit for a false
alarm gets bypassed with `--no-verify` within a week, and then it protects nothing.**

- **At commit, block only on real secrets.** A leaked live key should stop someone
  mid-thought. A test fixture that looks like a key should not.
- **Record false positives once.** gitleaks reads a `.gitleaksignore` file and honors a
  `gitleaks:allow` comment on the line. Use them, with a note saying why, so nobody has
  to argue with the hook twice.
- **In CI, be stricter.** A failure there costs a re-run, not an interruption, and
  someone can decide whether it matters.

The failure message matters as much as the rule. When the hook blocks, the person needs
to know what to do. See **fix-exposed-secrets** for the rotation order, because "remove
the line and commit again" is the wrong answer and leaves the key live.

## What this does not cover

A pre-commit hook reads files. It cannot sign in, replay a request as a second user or
find broken access control. See **production-readiness-security** for the wider check
before deploy.

## Related skills

- **fix-exposed-secrets**: what to do when the hook fires
- **production-readiness-security**: the wider check before deploy
