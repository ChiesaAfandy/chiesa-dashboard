# 0021 · Every chat ends with a written brief for the next one
- 18 Dec 2026 · Accepted · Chiesa

## Context
Each chat ended with one sentence to start the next ("Next from 07: …"). The new chat then spent its first steps working out what the last one already knew: what was merged, which gates were clear, which traps a review had found. Chiesa's own start messages (the G3 spec chat's, 18 Dec) did better because they said what the repo can't show. He asked (18 Dec, 04.40) for the start message to be more detailed, efficient and helpful, checked against prompting best practice.

## Options
- **A written brief in `docs/next-chat.md`, in a fixed shape (the skill §5), plus a draft for the chat after** (picked: Chiesa's request).
- Keep the one-line sentence.
- A longer brief only in the reply (not in the repo, so a phone or a later chat can't find it).

## Decision
Every chat replaces `docs/next-chat.md`: the next chat's brief and a draft of the one after. The reply ends with the first brief, ready to copy. The shape (STATE, READ FIRST, WHERE IT STARTS, THE WORK, DONE WHEN, KEEP IT SMALL, WRITE-UP AND SHIP, END) follows Anthropic's guidance: say what Claude can't see in the repo, give it a check to run, start a build fresh from a written spec, give the reason behind each limit, and avoid capitals for emphasis.

## Consequences
The compass §1 and §12 name the file. The skill §5 holds the shape, and its copy `tools/pc/dashboard-skill.md` changes with it (Chiesa saves the skill from the card). A brief points to sections and never copies rules, so it stays short and can't drift from them.

## Supersedes
The one-line "Next from 07: …" ending (skill §5).

## Sources
This chat, 18 Dec; Anthropic, "Prompting best practices" (platform.claude.com), "Best practices for Claude Code" (code.claude.com), "Effective harnesses for long-running agents" (anthropic.com/engineering).
