# Personal Dashboard: Project Home

This folder is the single source of truth for the project.
Any session (Claude or me) should read this file first, then the current step's file.

## Current status
- **Phase:** Planning. No code yet.
- **Current step:** Hi-fi design in Figma. Home, the Book (full-screen journal) and Book widgets are drawn; **Peek versions are next**. **Start with `09-flow-and-mechanics.md`.**
- **Last updated:** 2026-11-15

## How we work
- Slowly, one step at a time. Do not move on until the current step feels right.
- Design before building. Keep the scope small.
- Every decision gets written to `decisions.md`. Unresolved things go in `open-questions.md`.
- The ChatGPT-era brief and the Alpha prototype are inputs, not foundations.

## Roadmap (revised 2026-11-11)
Done: 1 Reset Canvas · 2 One Real Day · 3 Smallest Version (re-scoped) · 4 Structure + overlay test · 4b Journal System spec (draft)

1. **Visual direction** ✅ baseline set (final polish later, by me): same Today screen in 3 styles (A Game HUD · B Tactile notebook · C Adventurer's journal). Pick one or mix.
2. **Visual language:** colors, type, materials, icons, motion language (how things animate).
3. **Screen spec:** every screen: purpose, contents, actions, states (empty / normal / busy).
4. **User flows:** capture, evening close, month start, welcome back, cross-out/edit history.
5. **Wireframe v3 → hi-fi prototype** in the chosen style, clickable, at 1920x1080, movable pieces.
6. **Tech + data model:** desktop app that can overlay, Obsidian-friendly files, sync via home server, phone later.
7. **Build in 5 slices:** (1) Daily Log + evening close + history (2) Monthly + migration (3) Routines
   (4) Future/Someday/Intention/Index/Key (5) movable pieces + overlay + hotkey. Use each slice before the next.

## Files
| File | Purpose |
|---|---|
| `00-MASTER-PLAN.md` | **The plan. Start here.** |
| `01-reset-canvas.md` | The foundation: what this app is and is not |
| `02-one-real-day.md` | Daily loop, diagnosis, calendar as spine |
| `03-smallest-version.md` | What v1 includes and what waits |
| `references/my-journal/ANALYSIS.md` | What my paper journal shows |
| `04b-journal-system.md` | The rules of my journal: collections, key, rituals, history |
| `04-structure.md` | Screens, navigation, Home vs behind-a-tap |
| `parking-lot.md` | Good-to-have ideas, not in v1 |
| `experiments/` | Throwaway tests (not the real app) |
| `05-wireframes.md` | Layout rules + wireframe feedback |
| `wireframes/` | Clickable wireframes (open in browser) |
| `06-visual-direction.md` | Visual direction options + feedback |
| `visual/` | Visual mockups (open in browser) |
| `prototype/` | Working HTML prototype (v2) + how to use it |
| `07-screen-spec.md` | Screen spec, user flows, rules (the contract for code) |
| `09-flow-and-mechanics.md` | **Current flow + mechanics (design v2): Home, Peek, the Book, compass, widgets, layout rule. Wins over 07 where they differ.** |
| `design-summary.md` | One-page summary of the current design |
| `tools/figma-bridge/` | Patched Figma bridge used to work on the design |
| `08-preparation.md` | What I have at hand: tools, server, skills, workflow |
| `prep/` | PC inventory script + results |
| `decisions.md` | Log of decisions made, with reasons |
| `open-questions.md` | Things still to decide |
| `original-brief-chatgpt.md` | Earlier brief from ChatGPT planning (reference only) |
| `references/` | Visual references: games, ChatGPT mockups, my sketches |
