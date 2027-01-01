# Security

## Reporting a problem with these skills

If a skill gives advice that is wrong in a way that could leave someone exposed, or could lead an agent to do something unsafe, please report it privately. Do not open a public issue.

- Use **Report a vulnerability** under this repository's Security tab, or
- email [support@mustersecurity.com](mailto:support@mustersecurity.com) with "agent-skills security" in the subject.

Tell us which skill, what it says, and what goes wrong.

## What the skills do

Each skill is a text file of instructions for a coding agent. The skills contain no code that runs by itself. The twelve review skills tell the agent to read files in your repository and to run ordinary search commands there. They do not tell it to send your code or your secrets anywhere.

The three skills whose names start with `muster-` use the Muster MCP server, which you connect and sign in to yourself. They send Muster the name of a GitHub repository only after you confirm it, and Muster then reads that repository through GitHub. They never ask for a token, a password or an API key in the chat.

An agent follows a skill with the permissions you have given that agent. Review what it proposes before it changes files, rewrites git history or rotates a key.
