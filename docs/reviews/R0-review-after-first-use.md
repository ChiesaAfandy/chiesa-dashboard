# 08 · Review: how professionals build this, where we drifted, and the restructure plan (19 Nov 2026)

_Why this exists: after the first real use, many small requests were built one at a time, each exactly as asked, without asking "what does this mean for the other screens?". This page compares the project with established practice, names the root causes, and proposes the rules and the order to fix them. Nothing here has been built yet; §6 lists the decisions Chiesa makes first._

## 1. The short version
- **The foundations are right.** Plain Markdown files, line IDs, commands with Undo, an action log, modules that only talk through the core, tests: this is what local-first and plugin-based apps do (see §3.7). Keep it.
- **The interaction layer is what went wrong.** The four levels (card → peek → panel → full page), two sides, centre tools, rituals, the menu and the overlay each got their own rules, added one request at a time. There's no single model that says how *any* surface opens, closes, stacks and behaves in overlay mode. That's why "click outside closes the peek" didn't say anything about panels, the menu or tools, and why it felt unresponsive.
- **The design system stopped at colours and fonts.** There's no shared Button, Link or Surface component with states (normal, hover, pressed, focus, disabled), so things don't look clickable consistently, and every screen invents its own (12 local button styles, 6 close-button styles).
- **Too much explaining text.** 17 instruction sentences sit permanently on screens. Professionals treat that as a sign the screen isn't clear, and keep help in one place.
- **The process gap (the most important one):** a request was treated as an instruction for one screen, not as a change to a rule. From now on every request is first written as a rule ("all light surfaces close on a click outside"), checked against the model in §4, and then built everywhere the rule applies. If the rule is unclear, Claude asks first.

## 2. Your three notes from the report list
1. **"Look more like a button" (and the other things you criticised):** this is §3.6. One Button component with clear states, used everywhere, fixes it for all screens at once instead of one by one.
2. **Hints elsewhere:** 17 places still have instruction lines (examples: the Today card's add line "Tab changes the mark · #wo sets the tag…", Row edit "Enter saves · Esc cancels…", the Calendar full pages "Read-only · click a day…", Routines "Filled = done…", Timeline "Lines with a time show here…", Tag manager "Click a name to rename it…"). The rule in §4.4 removes them; what's truly needed moves to the Shortcuts/Help sheet or becomes a better label.
3. **Click outside feels unresponsive:** three causes. (a) It only applies to peeks, so clicking outside a panel, a tool or the menu does nothing, and the screen feels inconsistent. (b) It only fires on truly empty background; a click on another card doesn't count as "outside". (c) The click is spent on closing, so you have to click again to do what you meant. Browsers' own rule for this ("light dismiss", §3.1) avoids all three. It's part of the model in §4.1.

## 3. What established practice says, and how we compare

### 3.1 Surfaces and how they close
**Practice:** the web's Popover standard (Open UI) defines two kinds of temporary surface.
- **Light surfaces** ("auto" popovers): any press outside closes them, Esc closes the top one, and opening one closes the other light ones except its parents. They form one stack.
- **Pinned surfaces** ("manual"): they stay until closed on purpose, and light surfaces don't affect them.
- **Modal dialogs** block everything else until answered.

**Us:** peeks, panels, centre tools, the menu, the quick menu and rituals each have hand-written rules, spread over `state/ui.svelte.ts`, `boot.svelte.ts`, `App.svelte`, `Dock.svelte` and others. Only peeks have click-outside, only on empty space.

**Fix:** give every surface one of these three kinds (§4.1). The behaviour comes from the kind, not from per-screen code.

### 3.2 How many levels
**Practice:** Nielsen Norman Group: "designs that go beyond 2 disclosure levels typically have low usability", because people get lost between levels. Game hubs use a similar limit: menu depth at most 3.

**Us:** card → peek → panel → full page is 4 levels, for every module, plus the level control (◆◇◇) to move between them. Peek and panel show the same pages at two sizes, so they're mostly one level split in two.

**Fix (decision D1):** 3 levels. Card → **side sheet** (one surface that is compact or tall, the same pages; it replaces both peek and panel) → full page. The level control becomes a simple "expand / full page".

### 3.3 The Home screen
**Practice (game hubs, which are your references):** show the immediate actions first; 3–5 categories; no more than about 6 calls to action at once; persistent things in fixed places with consistent icons; no stacked overlays; inactive things fade.

**Us:** Home shows the date card, Today (3 tasks, add, bookmark, Peek, title tag, Close-the-day drawer), This week (7 days, Peek, title), the clock, the Focus diamond, the pill, three dock diamonds and the menu. That's well over 6 calls to action, and several do similar things (title tag vs Peek ›, the clock vs This week, Search on the dock and in Tools).

**Fix (decision D3):** a Figma pass with an explicit budget: one primary thing (Today), up to five secondary entry points, everything else one level down.

### 3.4 One entry point for everything
**Practice:** a command palette (VS Code, Linear, Raycast, Superhuman): one key from anywhere, every action in it, fuzzy search, the shortcut shown next to each command so people learn keys while using it.

**Us:** four entry points do overlapping jobs: Search (Ctrl+K), Capture (Ctrl+Alt+. and the menu), the right-click quick menu, and the Shortcuts sheet (?).

**Fix (decision D2):** merge them into one palette on Ctrl+K: type to search, or pick a command (each showing its key), or start a line with + to capture. Right-click opens the same list at the mouse. Ctrl+Alt+. stays as the global capture key.

### 3.5 Overlay mode
**Practice:** Xbox Game Bar is the closest professional example. Pinned widgets can be click-through; the user controls transparency; and a widget changes its own UI when it's pinned and click-through (for example, it hides inputs that can't be used).

**Us:** we test the shape under the mouse 30 times a second, so some things are clickable and others aren't. Since today, a click behind fades the dashboard for a few seconds. It works, but nothing shows which parts are clickable.

**Fix:** keep it, and add the Game Bar ideas: a transparency setting for overlay mode, and a clear visual difference between "you can click this" and "this is just showing" while in overlay mode (part of §4.2).

### 3.6 Design system: components, not just colours
**Practice:** every serious design system (Material, Fluent, Apple's HIG) defines components with **states**: normal, hover, pressed, focused, disabled, selected. A button always looks like a button; a link always looks like a link.

**Us:** tokens exist (colours, fonts, spacing), but components don't. There are 12 local button styles, 6 close-button styles and the title tag is copied in 5 files. Some actions are plain blue text ("Peek ›", "Show ›"), so they don't read as clickable. In code there are about 318 raw font settings and 206 raw radii.

**Fix:** a small component set first: Button (3 kinds), IconButton, Link, Toggle, Select, Tag, Surface frame. Each is drawn once in Figma with all states and built once in `ui/`. Screens are then moved over module by module, and a check stops new raw styles.

### 3.7 Architecture
**Practice:** VS Code's extension model:
- **Declared, not drawn:** extensions describe what they add (commands, views, settings) in a manifest. The core draws the UI; extensions never touch the screen directly.
- **Isolated and stable:** one extension can't break the others, and the core API stays stable.
- **Lazy:** an extension loads only when needed.

Local-first apps (Obsidian, Logseq) keep plain files as the truth, which we already do.

**Us:** close to this. Modules register through slots and talk through offers. Gaps: modules still write screen state directly in about 19 places (A1), the Focus engine lives in the core (A2), and pill ranks are scattered (A5).

**Fix:** finish A1 and A5 as part of the surface work below. Move to a small per-module manifest (pages, cards, commands with their keys, settings) so the palette, the menu and the Shortcuts sheet are generated from it and can't drift.

### 3.8 Screen state
**Practice:** when a screen's behaviour depends on many flags, make the states explicit. Booleans scattered across handlers are an *implicit* state machine and grow bugs (statecharts.dev). Handlers should report events; one place decides what happens.

**Us:** the screen is about 15 separate fields (two lanes with quick and panel, tool, book and its back, ritual, adding, welcome, menuOpen, shelf, linked day, lastPeek, faded, overlay, toast). Around 45 lines in 8 files assign them. That's why the Esc order, "sides fighting" and click-outside needed patches.

**Fix:** one **surface stack** (§4.1) owned by the core. Every open, close, Esc and click-outside goes through it. It gets unit tests like the file format has.

## 4. The proposed rules (interaction model v2)

### 4.1 Surface kinds
| Kind | Which ones | Opens | Closes | Stacks |
|---|---|---|---|---|
| **Light** | side sheet (compact), quick menu / palette, popovers (move picker, date picker), the shelf | a click or key | any press outside it (including on another card, and the press still does its job); Esc (top one only); its ✕ | opening a light surface closes other light ones except its parents |
| **Pinned** | side sheet (tall, after "expand"), Settings | "expand", or a link | its ✕, Esc when it's on top; never by clicking outside | one per side; light surfaces float above |
| **Modal** | rituals (Close the day, Month start), Welcome, confirmations | the app or you | finishing, or Cancel / Esc | above everything; the rest of the screen is dimmed and inert |
| **Page** | full page | "full page" | Esc or back, which restores what was open before | replaces Home |

Overlay mode follows the same kinds. A press on the app behind counts as "outside", so light surfaces close and pinned ones stay; then the dashboard fades (today's behaviour).

### 4.2 Looks match behaviour
- **Light surfaces:** small shadow, no dimming.
- **Pinned surfaces:** a frame and a title bar.
- **Modals:** dim the rest of the screen.
- **In overlay mode:** clickable things keep full opacity and "just showing" things are lighter (Game Bar idea).

### 4.3 Components with states
Every clickable thing is one of: Button, IconButton, Link, Toggle, Select, Tag or a list row. All of them have hover, pressed, focus and disabled states, and nothing else is clickable.

### 4.4 Words
- **No permanent instruction text.** Labels say what a thing is; a button says what it does.
- **Help lives in one place:** the Shortcuts/Help sheet.
- **Allowed:** an empty state may say what to do first; an error says what went wrong and how to fix it.

### 4.5 The process rule (for Claude)
1. Restate each request as a rule over the model ("which surface kinds does this touch?").
2. List every surface it affects.
3. If that list is surprising, or the request contradicts the model, ask before building.
4. Then build it for all of them, add a test, and update this page.
5. A design change goes to Figma first, as before.

## 5. The restructure plan
| Step | What | Size | Needs |
|---|---|---|---|
| R0 | Decisions D1–D4 (§6) | — | Chiesa |
| R1 | **Surface stack:** the four kinds, light dismiss everywhere, Esc from the stack, verbs only (finishes A1), tests. Keep today's looks. | ~1 session | D1 |
| R2 | **Component set in Figma** (all states), then built in `ui/`; the style check added | 1 Figma round + 1 session | — |
| R3 | **Home and dock redesign in Figma** with the budget from §3.3: dock/menu (Batch B), date card, the system strip, side sheet | 1–2 Figma rounds | D1, D3 |
| R4 | **Build R3**, moving each screen onto the components | 1–2 sessions | R2, R3 |
| R5 | **Palette** (merges Search, quick menu, Shortcuts; generated from module manifests; finishes A5) | ~1 session | D2 |
| R6 | **Words pass:** remove the 17 instruction lines; Help sheet; Settings split into Settings and Help | small | R5 |
| — | Kept as is | file format, commands and Undo, action log, modules and offers, Report, backups | — |

Between steps: use the app for a day and report, as tonight. Each step ends with a checkpoint, and with a commit you push.

## 6. Decisions for Chiesa
- **D1 · Levels.**
  - **A (my pick):** card → side sheet (compact/tall) → full page.
  - B: keep peek and panel as separate levels, with the new rules.
- **D2 · One palette.**
  - **A (my pick):** merge Search, quick menu and Shortcuts into one Ctrl+K palette (right-click shows it too).
  - B: keep them separate.
- **D3 · Home budget.**
  - **A (my pick):** Today is the one primary card; at most 5 other entry points visible; the date card shrinks into a header.
  - B: decide screen by screen in Figma.
- **D4 · Order.**
  - **A (my pick):** R1 first (behaviour, no visual change), then Figma for R2 + R3 together.
  - B: Figma first.

## Sources
- Open UI, [Popover API explainer](https://open-ui.org/components/popup.research.explainer) (light dismiss, auto vs manual, the stack); Hidde de Vries, [Dialogs and popovers: how are they different?](https://hidde.blog/dialog-modal-popover-differences/)
- Nielsen Norman Group, [Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/); [Info tips: when they're bad](https://www.nngroup.com/articles/info-tips-bad/)
- Game Wisdom, [Cognitive load in live-service hubs](https://game-wisdom.com/general/cognitive-load-live-service-hubs-actually-keeps-players-playing)
- Superhuman, [How to build a remarkable command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)
- Microsoft, [Xbox Game Bar: click-through](https://learn.microsoft.com/en-us/gaming/game-bar/guide/click-through)
- VS Code, [Extensibility principles and patterns](https://vscode-docs1.readthedocs.io/en/latest/extensionAPI/patterns-and-principles/); [Contribution points](https://code.visualstudio.com/docs/extensionAPI/extension-points)
- statecharts.dev, [How to use statecharts](https://statecharts.dev/how-to-use-statecharts.html)
