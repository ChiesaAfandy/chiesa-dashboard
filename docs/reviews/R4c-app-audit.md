# 11 · App audit: making it work like a professional app (20 Nov 2026)

_Requested after R4b: "a more thorough analysis, interaction and visual look; pick what's off and what is bad UX; how to implement it better, with deep research on how to configure and set it up so everything works correctly as one professional app; write the important parts into the rules." Past decisions may be changed when research shows a better way (Chiesa, 20 Nov); where this audit does that, it says so._

**How it was checked**
- **Every screen:** 24 screens clicked through in the browser build (Home, menu, every sheet page, panels, full pages, Search, Capture, Settings, Shortcuts, right-click, the evening, Close the day).
- **Keyboard:** a keyboard-only pass (Tab order, focus rings).
- **Accessibility:** an automated scan (axe-core, WCAG 2.1 AA) of Home, a sheet, Settings and Search.
- **Contrast:** contrast measured for every colour pair used for text.
- **Native shell:** the Tauri config, capabilities, Rust setup, tray and window code read line by line.
- **Prototypes:** the visual options built as real screens (CSS on the running app) for the Figma board.
- **Your reports:** the error card, the full page's Home button, the add-line marks, and Hide.

**Where:**
- Figma page "4 · Decide", section "R4c+ · App audit" (three visual questions with real screens).
- Figma page "4 · Decide", section "R4c · Review" (the 13 earlier points with marked screenshots).
- The rules are in `00-compass.md` §11.

**Decided 20 Nov:** Q1 keep white on sky (the Blue Archive look; no colour change) · Q2 stepped back B, hidden A · Q3 Phosphor. **Built 20 Nov in one swoop** (see `app/docs/BUILD-LOG.md`, "R4c"). Not yet: the shared Row part and Top 3 by keyboard (I7), one capture input (R5), permanent hint lines (R6).

---

## Visual questions (Figma, with real screens)

**Q1 · Text on the sky colour** (research overrides the R2 colours)
- **The problem:** white text on sky #33B9EE is 2.3:1 (Home key, main buttons, the selected day). Sky-deep on sky-soft is 3.4:1 (Open ›, counts). The placeholder grey is 2.7:1. The scan found 32 failing places.
- **The standard:** WCAG 2.1 AA asks 4.5:1 for text (3:1 for large or bold text from about 19 px).
- **A · Deep key:** white on a deeper sky #0D76A0 (5.1:1). The key looks darker and heavier.
- **B · Ink on sky (pick):** keep the bright sky and put dark ink #1F2440 text on it (6.7:1).
  - This is how Material and Fluent handle light brand colours: an "on-colour" that is dark.
  - The look stays the same; only the text on sky changes.
  - Plus: action text (Open ›, counts) becomes #0D76A0 (4.6:1 on sky-soft). The placeholder grey merges into the secondary grey (two greys, both above 4.5:1).
  - Focus violet keeps white text on a slightly deeper violet.

**Q2 · Hide and stepping back** (your decision, plus research)
Three visibility states. Each has one look and one rule:

| State | What starts it | What you see (overlay mode) | How it ends |
|---|---|---|---|
| **Shown** | default | everything | — |
| **Stepped back** (temporary) | a click on the game behind | **B (pick):** cards and sheets shrink a little (97%) and dim to about 30%; the clock and pill shrink into their corner. Today's version (everything disappears) is option A. Clicks go to the game. | by itself after **5 s** (setting: 3 · 5 · 10 · 30 · never step back), or when you rest the mouse on the clock/pill, or click them |
| **Hidden** (toggle) | the strip's **Hide** key, the tray, or **Ctrl+Alt+H** | **A (pick):** only one small key stays, an eye with a slash at 70%, where Hide was. B kept the clock and pill too. It turns red if something is late. | press the key again, the tray, or Ctrl+Alt+H. A click behind changes nothing. |

- **Research:**
  - Game overlays keep a pinned, low-opacity layer that clicks pass through: Xbox Game Bar's pinned widgets with click-through, Discord's pin/unpin overlay keybind.
  - Calm technology: work in the periphery, ask for the smallest amount of attention.
- **In window mode:**
  - **Hide** minimises the window; the taskbar, the tray or Ctrl+Alt+H bring it back.
  - It works once the missing permission is added (S1).

**Q3 · Icons** (keeps the 14 Nov decision, Phosphor, and finishes it)
- **Today:**
  - 23 hand-drawn icons that only imitate Phosphor; "gear" looks like a sun, "book" is a box.
  - 12 text characters used as icons, drawn by whatever font Windows falls back to: ◷ ⤢ ✕ ⇄ ☾ ✎ ✦ ⌕ ▾ ↻ ⌂. "⌕" is actually a telephone-recorder symbol.
- **Research:**
  - Fluent: Regular icons for actions, Filled for selected states, one style and colour per set.
  - NN/g: label icons, or give them a tooltip.
- **Pick:** the real Phosphor set (MIT, bundled, no internet), used three ways:
  - Regular in content;
  - Bold on keycaps (R3 asked for bolder dock icons);
  - Fill for "selected".
  - No text characters as icons; a test fails if one appears. The › ‹ in words like "Open ›" stay; they are text.

---

## Findings

Impact: **H** high · **M** medium · **L** low. "R4c n" points back to `reviews/R4c-review.md`.

### S · The app shell (Windows, Tauri)
| # | Finding | Research | Fix | Impact |
|---|---|---|---|---|
| S1 | **Hide crashes in window mode:** `window.minimize not allowed`. The UI calls window functions the capability file doesn't grant, and nothing checks this | Tauri 2 capabilities: every API a window calls must be granted to that window; grant only what each window needs | Add `core:window:allow-minimize` (and every call the UI makes); split capabilities per window (main · capture · report). A **test** reads every window call in `src/` and fails if its permission is missing | H |
| S2 | **It still behaves like a web page:** F5/Ctrl+R reloads (all open state lost), Ctrl+P prints, Ctrl+F opens a find bar, the browser's own menu and autofill appear in text fields | WebView2 keeps browser accelerator keys on unless told otherwise; `tauri-plugin-prevent-default` turns them off (and keeps DevTools in debug) | Add the plugin: off in release, on in debug | H |
| S3 | **Security off:** `csp: null`, prototype not frozen | Tauri security guide; Snyk "5 Tauri misconfigurations" | CSP: self only (fonts are bundled), `connect-src ipc: http://ipc.localhost`, images and media `self data: blob: asset:`; `freezePrototype: true` | M |
| S4 | **Alt+F4 kills the dashboard but not the app:** the main window closes; the tray stays, and "Show / Hide" then does nothing | Tray apps hide on close and quit only on purpose (Tauri CloseRequested + prevent_close) | Closing the main window hides it (window mode: minimise); Quit only from the tray or Settings | H |
| S5 | **Tray:** a left click does nothing; one "Show / Hide" item without state; no Settings | Windows notification-area guidelines: left click does the main thing; the default item is first and bold; check marks show state; Exit last | Left click toggles **Hidden**. Menu: **Show dashboard** (bold) · ✓ Overlay mode · ✓ Hidden · Capture · Settings… · — · Quit. Tooltip "Chiesa Dashboard: Hidden" when hidden | M |
| S6 | **Only fits a 1920 × 1080 monitor at 100 %:** the page is a fixed 1920 × 1080 box; at 125 % scaling (or on your 2K monitor if the side one is off) the right and bottom are cut off; nothing re-fits after sleep or unplugging a monitor | Windows scales apps per monitor (effective pixels); Tauri can set the webview's zoom | Scale the whole stage to the monitor (zoom = the smaller of width ÷ 1920 and height ÷ 1080, in real pixels); re-place and re-fit on monitor or scale changes | H |
| S7 | **No log file in the installed app:** logs only in debug; the error card says "Ctrl+Shift+I shows the console", which doesn't exist in the installed app | Tauri log plugin: a rotating file in the app's log folder | File log in release (1 MB, keep one old); the error card gets "Copy details" and "Open log folder" | M |
| S8 | A global key taken by another program is only logged | — | Settings → Shortcuts shows "taken by another program" | L |
| S9 | The installer isn't signed (SmartScreen warning) | — | Fine for a personal app; no action | L |
| ✓ | **Good already:** atomic file writes (temp + rename), backups, one instance, start with Windows, bundled fonts | | | |

### V · Visibility (Hide, stepping back)
| # | Finding | Fix | Impact |
|---|---|---|---|
| V1 | Hide is a one-shot "step back" in overlay and a broken minimise in window mode; there is no way to keep the dashboard away for a while | The three states (Q2); the Hide key is a toggle with a pressed state (eye ↔ eye-slash, `aria-pressed`) | H |
| V2 | Stepping back lasts 30 s and makes everything vanish | 5 s, shrink and dim (Q2 B) | M |
| V3 | No way to show or hide from another app | Ctrl+Alt+H (free in Windows); tray left click | M |

### I · Interaction
| # | Finding | Research | Fix | Impact |
|---|---|---|---|---|
| I1 | **"Hide" means three things:** the strip's Hide, the full page's "— Hide" (closes the page), the error card's Hide | One word for one action (compass §6 words) | Hide = the visibility toggle only; the full page uses Home; the error card uses "Dismiss" | M |
| I2 | **The full page's "⌂ Home" looks like a plain Windows button**, and the page has its own footer (Settings · Ctrl+K search · — Hide) | Fixed places for persistent things (E6); one way each (E1) | Top left: a small Home **keycap diamond** (same as the dock) + ‹ Smaller; the **system strip** stays bottom-right; the footer goes (R4c 11) | M |
| I3 | **The add-line marks are four tiny unlabeled characters** (◇ ○ – =) | NN/g: recognition over recall; label icons | A labeled switch: **Task · Event · Note · Mood** with Phosphor icons; Tab still cycles | M |
| I4 | **Tooltips are the browser's** (`title`): slow, system-styled, never on keyboard focus | NN/g tooltip guidelines: short, on focus too, consistent | A `Tooltip` part: name + key ("Search · Ctrl+K"), after 500 ms, on hover and focus | M |
| I5 | **Welcome doesn't take focus** (Tab reaches it last) | A modal dialog moves focus into itself (WAI-ARIA dialog) | Focus "Got it" on open; Tab stays inside | M |
| I6 | **The week card has 7 Tab stops** | One Tab stop per composite widget; arrows inside (Inclusive Components cards; WAI-ARIA grid) | One stop; ← → move between days | L |
| I7 | Top 3 on Home can't be ticked from the keyboard | — | Rows become focusable (the Row part, R4c 6) | L |
| I8 | Cards are clickable but don't react to hover | — | A small lift and shadow on hover (cards only) | L |
| I9 | **Raw error text** ("window.minimize not allowed. Permissions…") | Windows error message guidelines: what happened, what to do, details hidden | A plain title ("Couldn't minimise the window") + what to do; technical text folded under Details | M |
| I10 | From R4c: one sheet header row (2), sheets fit their content (3), one evening signal (4), one capture input (5), time format (7), Close the day buttons (9), Settings placeholders and blur (12), week card noise (13) | see `10` | see `10` | H/M/L |

### X · Visual
| # | Finding | Fix | Impact |
|---|---|---|---|
| X1 | Icons: hand-drawn imitations plus text characters (Q3) | Phosphor, three weights by role; a test bans text-character icons | H |
| X2 | Contrast: 32 failing places (Q1) | B · Ink on sky; action text #0D76A0; two greys; a **test** checks the colour pairs in the tokens | H |
| X3 | Type: 18+ sizes, 27 below 12 px (R4c 1) | The 7-step ramp; a test blocks other sizes | H |
| X4 | Red mood "Drained" (R4c 8) | Purple → sky | M |
| X5 | Hand-made controls left (R4c 10), six row styles (R4c 6) | Diamond keycap, .btn, Switch, Row | M |

### A · Accessibility (automated scan)
- **Contrast:** 32 nodes (→ X2).
- **Week card roles:** the week row's buttons sit in a role that doesn't allow them (→ I6, fixed with the grid pattern).
- **Fine:** names on icon buttons, reduce motion, focus rings on the parts.

---

## The plan: one swoop, in this order
Each step leaves the app working and passes all checks.

1. **Shell:** S1 (+ capability test), S2, S3, S4, S5, S6, S7, S8.
2. **Visibility:** V1–V3 (Shown / Stepped back / Hidden, Ctrl+Alt+H, tray).
3. **Foundations:**
   - X1 Phosphor icons;
   - X2 colour roles + contrast test;
   - X3 type ramp + test;
   - X4 moods.
4. **Parts:**
   - Row, Tooltip, Switch, Diamond keycap everywhere (X5);
   - labeled mark switch (I3);
   - Close the day buttons;
   - friendly error card (I9).
5. **Screens:**
   - sheet header and fit (R4c 2, 3);
   - one evening signal (4);
   - time format (7);
   - Settings (12);
   - week card (13, I6);
   - full page Home key + strip (I1, I2);
   - Welcome focus (I5);
   - card hover (I8);
   - Top 3 keyboard (I7).
6. **With R5:** one capture input (R4c 5).
7. **Docs and checks:**
   - compass §11 rules are already written;
   - BUILD-LOG, history;
   - all checks + the new tests;
   - delivery and commit;
   - you test on Windows.

## Sources
- [Tauri: capabilities and permissions](https://v2.tauri.app/security/capabilities/)
- [Tauri: CSP](https://v2.tauri.app/security/csp/)
- [Snyk: Tauri misconfigurations](https://snyk.io/articles/5-common-security-misconfigurations)
- [tauri-plugin-prevent-default](https://docs.rs/crate/tauri-plugin-prevent-default/4.0.4/source/README.md)
- [Windows: notification area](https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/winenv-notification)
- [Typography in Windows 11](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography)
- [Fluent 2 iconography](https://fluent2.microsoft.design/iconography)
- [Xbox Game Bar click-through](https://learn.microsoft.com/en-us/gaming/game-bar/guide/click-through)
- [Discord: pin/unpin overlay keybind](https://support.discord.com/hc/en-us/community/posts/360040333412-Keybind-to-pin-unpin-overlay)
- [Calm Technology](https://calmtech.com/)
- [NN/g tooltip guidelines](https://nngroup.com/articles/tooltip-guidelines)
- [NN/g content-to-chrome](https://www.nngroup.com/articles/content-chrome-ratio/)
- [Inclusive Components: cards](https://inclusive-components.design/cards/)
- [eBay popover pattern](https://opensource.ebay.com/evo-web/accessibility/patterns/popover)
- [Display-scale recipe for Tauri](https://takazudo-zudo-tauri.pages.dev/pj/zudo-tauri/docs/recipes/display-scale-system)
- WCAG 2.1 AA (contrast 1.4.3, non-text 1.4.11)
