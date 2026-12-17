# 0015 · After the foundation: guards, roles, actions, then Finance proves the recipe
- 17 Dec 2026 · Accepted · Chiesa

## Context
Step 4 put Part G (G1–G10) into `07` in order. Asked what could be done better, Claude pointed out that the app hadn't changed in six pull requests; that roles (G2) could wait for a second module; that a real module is the best test of the recipe; and that only 3 days of usage had been read. The history (`.dashboard/history`, every change since 27 Nov) showed more: the October–November pages were typed in on 27–28 Nov; daily use peaked in the week of 30 Nov and faded after 10 Dec; the everyday loop is adding and ticking lines, Close the day with a mood, routines and the month's focus and targets; the usage log since 14 Dec mixes Claude's testing with Chiesa's clicks.

## Options
- Keep G1–G10 in order, Finance later.
- **G1, G2, G3, then Finance through the recipe, then G4–G10** (picked; G2 kept at Chiesa's call: "it costs less now than later").
- G1, G3, Finance, and roles only when a second module of a kind exists (Claude's first suggestion).

## Decision
The order is G1 guards → G2 roles → G3 actions → module state reset → **Finance** (interview and spec, Figma from today's Components page, then the build, sample data only) → G4 and the rest; nothing is cut. G1's checks cover the everyday loop first. The usage report prints changes per week over the whole history (Chiesa's own use); G7's log marks test and Claude sessions apart. New rules come with a check where possible instead of more prose. The independent review stays on every pull request, docs included (every review this week found real errors).

## Consequences
`07` reordered; `tools/pc/usage-report.cjs` gains "Changes per week"; foundation Part G notes the order; G4's frame and G10's audit wait for a week or two of ordinary use read from the history.

## Supersedes
Part G's order G1 → G10 with Finance in Later (step 4, the same day).

## Sources
This chat, 17 Dec, 14.18–14.24; the history counts in that chat (counts only, no text read out).
