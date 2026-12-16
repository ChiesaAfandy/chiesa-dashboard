# R14 · The foundation interview (16 Dec 2026)

_Matches app 1.14.0 (14 Dec 2026). Step 2 of "Rewrite the foundation" (`07`, Now), held in one chat on 16 Dec at Chiesa's wish ("so no information is lost"). It builds on `R13-modularity-map.md` and feeds step 3, the foundation doc. Decisions are in the `06` decision log; this file keeps the reasons, the research and the answers to the follow-up questions._

## 1. What Chiesa wants (his words, 16 Dec)
- **Modules like apps:** "I can install, uninstall, add and remove things without it breaking the whole app": swap Focus for a timeline tracker, the Journal for a gamified journal, the Calendar for one that can add and edit events.
- **The levels have purposes:** the card is "a quick action that I can interact with without too much effort but get the job done"; the small sheet "help me understood the module … while didn't need to show me everything"; the half page is "like a windowed item on Windows … still show everything but in a compact way"; the full page is "the whole details and sub menu".
- **Tools stay simple** (quick settings, Search by Home, Focus and Capture in Tools; later a quick to-do and quick notes), but "what if I want to break the rule … how can I do it better without breaking the rule itself (uniformity)".
- **Don't just agree:** "as a professional software engineer … do some professional consideration about the scale, structure and how things should work."
- **Keep everything built** (usage informs, never cuts; R13 §0). Also ahead: design organisation (Figma redraws, a phone layout, new modules such as Finance, Notes, a knowledge hub, a quick to-do list) with "a good procedure that is efficient and also didn't take too much AI usage".

## 2. Round 1: modules, frames, levels, tools (decided, `06` 16 Dec)
- **The core owns the data; modules are views and behaviours.** Plugin (microkernel) architecture is the proven shape, but swapping modules only works when the data outlives them: Obsidian's plain Markdown is the contract that lets plugins come and go. So lines, the day files, Month, Future, Someday, Routines and the commands with Undo are core contracts. Modules ship inside the app and are switched on and off in Settings; no outside plugins (Obsidian can't sandbox community plugins, and a one-person app doesn't need a store).
- **Modules fill roles, not names**; the contract has a version.
- This widens the November aim (`06`, "Modules, step 1": modularity is for future modules to talk correctly, not mainly for switching modules off): now it's both, talking correctly and being swappable.
- **The core draws every frame** (top bar: tabs, level control, Close; body from the module; the module's skin).
- **Four levels by purpose, behaving as zoom:** card = glance and act, small sheet = understand, half page = work, full page = everything; the same pages in the same order at every level. NN/g finds more than two disclosure levels lose people unless each level is the same thing at another size. A phone changes the sizes, not the purposes.
- **One-level tools with a way up:** fit a kind; a tool that keeps growing graduates to a module; otherwise change the rule on purpose (a decision, the foundation, a test).

## 3. Follow-up answers (16 Dec, for the foundation's module half)
- **Roles come in two kinds.** *One at a time* (the calendar view the clock opens, a timer, the day page): one default, a "Used for…" choice in Settings only when two modules fill it, and changing it never touches data. *Many at once* (things on a date, today's tasks, what's next, search results): every module adds, each item carries its module's name and colour, one sorting rule per role, a source can be hidden. Example: a gamified journal and the old Journal read the same day files, so trying the new one costs nothing.
- **Actions (Ctrl+K, right-click, Help):** each module declares its actions (name, optional key, where it applies: anywhere · while its sheet is open · on the thing under the mouse, an optional role it needs), as VS Code declares commands and menus with "when" conditions. What goes in: things you'd do from anywhere → Ctrl+K; things done to one item → right-click on it; the rest stays inside the module. Each module's spec gets an "Actions" section with those three headings. Fixes R13 G6.
- **The usage log records every event, never contents:** when, what (opened · ran · closed · error), which action or tab, where (card · sheet · half page · full page · tool, and the tab), how (click · key · right-click · Ctrl+K · pill), the result. Never a line's text, a title, a note or an amount. Logged automatically because every action goes through the declared list. ~2 MB a year now; six months in full, then monthly summaries. Fixes R13 G11.
- **The Focus audit** waits until after the foundation (Chiesa).

## 4. The core (16 Dec, for the foundation's core half)
Two layers: **the shell** (Home, clock, dock and menu, pill, tools, frames, Full · Compact · Hidden) and **the services** (data and files, commands and Undo, dates, settings, the roles list, the action list, the logs, backups). The core follows the same rules as a module; it just can't be switched off. Services can't be swapped (they're the contract); shell pieces keep their places but show what roles give them.

Research: VS Code's layers depend only downward and CI checks it; Backstage's app does little itself and wires plugins' extensions, built-in ones included; ports and adapters keep the core free of any one implementation (our `storage.tauri` / `storage.memory` already work this way); Shopify's Packwerk gives each package a public entry point and blocks new boundary breaks; strangler fig and branch by abstraction change a running system in small reversible steps. So **the rules are rewritten at once, the code is changed in steps.**

From the code (`main` at c601601; core ≈ 11,000 lines; the core already imports nothing from the screens):
| Do | What |
|---|---|
| **Fix** | Clock, pill, reminder card, Home, Settings ask for roles, not module names (G5) · split `boot.svelte.ts` (704 lines, 41 imports: start-up, verbs, the page context, Compact, restore, the day turning; audit M3) · `PanelHost`'s fixed 680 px, Journal paper and fallback text go into the shared frame |
| **Merge** | 10 heads → one top bar and one frame per level · the time files (`core/dates.ts`, `core/format/dates.ts`, `core/rules/time.ts`, `state/clock.svelte.ts`) → one dates service (overlap to check) · history, usage and error logs → one event shape |
| **Detach** | the Focus engine (`state/focus`, `rules/focus`, `settings.focus`, `ctx.focus`) → the Focus module, as the timer role · module skins in `tokens.css` and module notes in Settings → declared by each module · Journal-named helpers in the page context → plain data queries or roles |
| **Repurpose** | the one action list, built today in the shell (`features/shell/commands.svelte.ts`, types in `core/commandList.ts`) → a list each module declares into (G6) · `core/connections.ts` (offers) → the roles list · `coreTools()` → the tool kind and the model for built-in pieces · the view log → the event log |
| **Guard** | a layers test (parts ← services ← shell ← modules) · a "no module names outside `modules/`" test that starts from today's list and can only shrink · one public entry per service · the data round-trip tests stay the safety net |

Order: the guards → offers become roles, then clock, pill, Home and Settings move one by one → the action list declared by modules → one frame, then Calendar, Focus and tools move onto it → the Focus engine detached → `boot` split → dates and logs merged. One small pull request each, the app working after each.

## 5. The docs (research, 16 Dec)
Diátaxis: one job per doc (tutorial, how-to, reference, explanation); blurring them causes most doc problems. arc42 for the architecture rules, tailored down. ADRs (Nygard; MADR adds the options considered) for decisions: one file each, never edited, only superseded. Fitness functions: a rule that can be checked is a test. Chromium: "duplication is evil", update docs with the code, delete dead docs; Google: design docs become archives once built. Anthropic: `CLAUDE.md` under 200 lines, multi-step procedures in skills, path-scoped rules for one part of the code, contradictions make Claude pick arbitrarily.

Proposed set: `01` the why · **the foundation** (rules with IDs and tests, two halves: the core, a module) · `docs/decisions/` (MADR files, `06` keeps the index) · `02`, `03`, `04` reference, slimmer over time · the skill and `08` for how-to · `07` status · specs, reviews and design-index as archives. Rules move from compass §4–7, all of `05`, `03` §6 and §12 (the rule part) and `04` §3–4 (the contract); the compass keeps how we work. "Matches" lines go; the stale claude.ai copies go.

## 6. Rounds 2 and 3
_Chiesa's answers are added here as they come._

**Round 2 (16 Dec, 21.48):**
- **Docs: all four practices** (decisions as files, every rule with a test, steps in the skill, rules loaded per code area). His aim: "a more streamlined and efficient progress and usage that future-proofs our app … later I might add a really bloated module; the core system won't need to be changed a lot", and docs "as reliable as possible so future us could read this and tackle everything in the perfect order". So: the contracts (roles, actions, levels, data) must be big enough that a large module fits without core changes, versioned when they grow; the foundation doc lists its work in order.
- **Home: arranged in Settings,** "as dynamic and fluid as possible … customise to my heart's content", but "we still have a good rule of thumb", and nothing added to Home's own controls. So: defaults from rules (each card's column and order by purpose), Settings to change them, the rules keeping any arrangement working.
- **Order: the guards first.** And the meaning of uniform: "not 'look the same' but more like use the same — even if it looks different I still understand how things work; dynamic, fluid but also firm." So the foundation's rules are about **behaviour** (where controls are, how each level opens, closes and zooms, what a press does); a module's look may differ through its skin.
- **Look: the code is the truth, Figma mirrors it,** with Figma as the quick, cheap place to look and decide ("when you try to do the code first, it takes too much usage and didn't look nice, then we change again and the same loop happens … I want a good synergy"). **New: the design/Figma bridge needs its own documented rules** (part of the foundation).

**Round 3 (16 Dec, 21.56):** all four picks.
- **Figma first, code once:** Claude draws up to three options in Figma from the kit; Chiesa picks and approves the words; the code is built once from the pick. Small fixes in an existing pattern skip Figma and come back as screenshots.
- **The module design kit first:** one Figma page with the frame at each of the four levels, the top bar, the shared parts and a blank module template, copied from the code's tokens and parts. A new module designs only its body and skin.
- **The phone: rules now, design later.** The foundation says what each level becomes on a phone (card → widget, small sheet → bottom sheet, half and full page → a screen); no phone screens yet.
- **The Figma file: Kit · Decided · Open · Archive,** every frame named the same way, and a Figma section in the foundation (the design/Figma bridge).
- **Never delete a Figma page; repurpose it** (Chiesa, 16 Dec 21.59: the Figma bridge used before could work with several pages at once). The four sections are made by renaming and reusing the pages that exist, extra pages get a job (one per module, the phone, …), and nothing is removed. Step 3 lists today's pages and proposes a job for each, for Chiesa's pick.

Step 2 done 16 Dec; the decisions are in `06`; step 3 (the foundation doc) is next, in the same chat at Chiesa's wish.
