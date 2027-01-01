---
name: fix-exposed-secrets
description: "Remediate an exposed API key, secret or credential correctly: decide whether it is actually a secret, rotate in the right order, remove it from code and git history, and work out what an attacker holding it could have reached. Covers Stripe, OpenAI, Anthropic, AWS, GitHub and Slack keys, Supabase service_role versus anon keys, and secrets inlined into client bundles by NEXT_PUBLIC_, VITE_ or REACT_APP_ prefixes. Use when the user mentions 'exposed api key,' 'leaked API key,' 'I committed a secret,' 'key in my frontend,' 'rotate my key,' 'remove secret from git history,' 'hardcoded credentials,' 'did I leak my key,' or has just found a secret in their code."
license: MIT
metadata:
  version: 1.0.0
  author: Muster Security
  homepage: https://www.mustersecurity.com
---

# Fix an exposed secret

Finding the key is the easy half. Getting the order of the fix wrong is how people end up
with a rotated key and a breach that is still live, or a broken production app.

To find them first, run searches 1 and 2 in **production-readiness-security**.

## 1. Decide whether it is actually a secret

Treating every key as equally dangerous is why people ignore security warnings. Get this
right before alarming anyone.

**Public by design, so not a finding on its own:** Supabase `anon` and publishable keys,
Stripe publishable keys (`pk_...`), Firebase web config, reCAPTCHA site keys. These
identify the project and are meant to ship to the browser. They are only as safe as the
rules behind them. An `anon` key with Row Level Security disabled hands over the whole
database, but the fix is the policy, not the key.

**Never public:** anything named `service_role`, `secret`, `private`, `CLIENT_SECRET` or
`WEBHOOK_SECRET`, all live provider keys (`sk_live_`, `sk-ant-`, `AKIA`, `ghp_`) and any
PEM private key.

**The Supabase trap.** The `anon` and `service_role` keys are both long JWTs and look
almost identical. Decode the payload and read the `role` claim. That is the only reliable
way to tell them apart, and it is the difference between "working as intended" and "the
entire database is readable."

## 2. Rotate before you delete

Deleting the line does not help. The key is already in git history, and automated
scrapers find keys in public repositories quickly. **Assume any committed key is
compromised.**

Order matters:

1. **Issue the new key first.** Never revoke before the replacement exists, or you take
   production down.
2. **Deploy the new key** to the hosting environment's secrets.
3. **Verify the app works** on the new key.
4. **Then revoke the old one.** Revoking is the step that ends the exposure. Everything
   before it is preparation.

Do not print the key's value in your reply, in a commit message or in a log. Refer to it
by name and by its first few characters.

## 3. Remove it from the code

Move the value to a server-only environment variable. If it was behind `NEXT_PUBLIC_`,
`VITE_`, `REACT_APP_` or `PUBLIC_`, dropping the prefix is mandatory. Those prefixes tell
the bundler to inline the value into JavaScript every visitor downloads, so the variable
name itself was the bug.

Purging git history (`git filter-repo`, BFG) is worth doing for a public repository, but
it is not a substitute for rotation. Forks, clones, caches and mirrors keep the old
objects. Rotate first and rewrite history second, never the other way round. Rewriting
history changes commits other people have, so ask before doing it.

## 4. Work out the blast radius

Ask what someone holding this key for the past week could have done.

- **Stripe secret key**: read customers, create charges and refunds
- **Supabase `service_role`**: read and write every table, bypassing all policies
- **AWS access key**: whatever the IAM policy allows; check CloudTrail
- **GitHub token**: read or write the repositories in scope; check the audit log
- **LLM provider key**: spend the balance; check usage for unfamiliar activity

Check the provider's logs for the exposure window. A key that was never used is an
incident you closed. A key that was used is one you are still in.

## Related skills

- **production-readiness-security**: the full check before deploy
- **add-security-to-precommit**: stop the next one before it reaches git
