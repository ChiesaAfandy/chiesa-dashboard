# 10 · R4c review: what could be better (20 Nov 2026)

_After R4b I clicked through 24 screens of the app (Home, menu, every sheet page, panels, full pages, Search, Capture, Settings, Shortcuts, right-click, the evening and Close the day) and checked each weak spot against research. Figma: page "4 · Decide", section "R4c · Review · what could be better", with a marked screenshot per point. Judged on: readable at a glance · one way each · calm until something needs you · the same part everywhere._

**Status: waiting for Chiesa's decision.**

| # | Suggestion | Impact | What I saw | Research | My pick | Touches |
|---|---|---|---|---|---|---|
| 1 | One type scale, nothing under 12 px | High | 18+ sizes; ~27 places at 9–11 px | Windows 11 type ramp: Caption 12 is the smallest; 12 Regular / 14 Semibold is the legibility floor | Steps 12 · 14 · 16 · 18 · 22 · 28 · 46; a test blocks other sizes | every screen |
| 2 | Small sheets: one header row | High | three rows of controls (~90 of 330 px) | NN/g content-to-chrome ratio; Apple HIG popovers | tabs left, Expand ⤢ and ✕ right; ◆◇◇ only where Smaller exists; ← → hint to Shortcuts | all small sheets |
| 3 | Small sheets fit their content | High | Someday, Future, Agenda half empty | Apple HIG: "only big enough to display its contents", animate size changes | height = content, up to 330 or the room; 160 ms | all small sheets |
| 4 | One evening signal, not four | High | strip under Today, dock key, pill, clock moon at once | Calm technology: smallest amount of attention, use the periphery | keep the dock key (red when late) + the pill; drop the strip | Home in the evening |
| 5 | One capture input | High | Capture tool and the add line look and work differently | one quick-add syntax everywhere (Todoist, Things); NN/g heuristic 4 | the add line (kit/CaptureBox) everywhere; hints to Help | Capture, Today, full page, Search (with R5) |
| 6 | One list row | High | six row styles | design systems ship one list item with slots and densities | `ui/Row`: mark · time · text · meta · tag; 3 densities | Journal, Calendar, Focus, Search |
| 7 | One time format everywhere | Medium | clock 12 h, lists 24 h | NN/g heuristic 4, consistency | the 12/24 h setting formats every time; "Time format" | every list with times |
| 8 | Red only means late | Medium | mood "Drained" is red | colour roles reserve red for attention (Material, Fluent) | moods deep purple → sky, no red | Close the day, Journal |
| 9 | Close the day: clear steps and buttons | Medium | text links + a diamond "Next", tiny dots | Windows wizard guidelines: Next moves on, the last button names the action | Keycap "Next ›", last "Close the day"; "Step 1 of 4 · Done today" | rituals |
| 10 | Finish moving parts onto the kit | Medium | Today +, Focus diamond, Focus buttons, ‹ Today ›, switches | compass §6 | Diamond keycap, .btn, a Switch part | Home, Focus, Calendar, Settings |
| 11 | Full pages keep the system strip | Medium | a separate footer "Settings · Ctrl+K · Hide" | fixed places (E6), one way each (E1) | strip on full pages, footer goes | full pages |
| 12 | Settings: only what works, no blur | Low | disabled Dark/Auto/Wallpaper; whole screen blurs | avoid unexplained disabled controls; non-modal doesn't mask | hide placeholders; no blur | Settings |
| 13 | This week card: less noise | Low | "free" under six days, 10 px day names | calm / data-ink | empty days blank; 12 px names | This week, Week sheet |

**My order:** fix batch 1 (quick rules) 4 · 7 · 8 · 12 · 13 · 2 · 3 → fix batch 2 (parts) 1 · 6 · 10 · 9 · 11 → 5 with R5. Remaining permanent hint lines (Capture, add line, Focus panel, Calendar page footer, Timeline footer, Week sheet) stay with R6.

**Figma tidied the same day** (compass §6b): pages renamed and ordered 0 Cover · 1 Foundations · 2 Components · 3 Screens · decided · 4 Decide · 5 Flows · 6 References · 9 Archive; every picked board moved to page 3 with a status chip; replaced drafts to the Archive with the reason; a Cover frame says where things are. Nothing deleted.

## Sources
- [Typography in Windows 11 (Microsoft Learn)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography)
- [Content-to-chrome ratio (NN/g)](https://www.nngroup.com/articles/content-chrome-ratio/)
- [Popovers (Apple HIG)](https://developer.apple.com/design/human-interface-guidelines/popovers)
- [Calm Technology principles](https://calmtech.com/)
- [Wizards (Windows UX guidelines)](https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/win-wizards)
- [Popover pattern (eBay)](https://opensource.ebay.com/evo-web/accessibility/patterns/popover)
- [Cards (Inclusive Components)](https://inclusive-components.design/cards/)
