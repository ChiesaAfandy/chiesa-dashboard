# R12 · Calendar: every decision at once (9 Dec 2026)

_Matches app 1.6.0 (5 Dec 2026). Follows R11 (the plan). Chiesa asked (9 Dec, 01.46): research everything, put every decision on one sheet with picks instead of one by one, and build it while he sleeps. Answer with "go" (all picks) or changes like "D9 B, D14 C"._

## The research in short (9 Dec)
- **Links, not sign-ins.** Outlook "Publish a calendar" gives an ICS link; Google gives a "Secret address in iCal format". Both are read-only by nature, but an office admin can hide both. Sign-in (Microsoft Graph, Google API) works with read-only rights but a work tenant may need admin approval.
- **Outside calendars are slow at the source.** Outlook/Microsoft 365 refreshes what it publishes every few hours; Google can take 12–24 h to pick up feeds. A reader polling every 15–30 min is already faster than the source: "Refresh now" matters more than a short interval.
- **Outlook's files are messy.** Time zones are named the Windows way ("SE Asia Standard Time") and sometimes not defined in the file; ical.js reads embedded zones, and a small Windows→IANA table covers the rest. Recurring events need RRULE, EXDATE and RECURRENCE-ID handled together (ical.js's expansion does this).
- **Separating work and personal** (Fantastical calendar sets, Morgen, Outlook overlay): overlay one view without merging the data; each calendar has its own colour and can be switched off; sets that switch by time of day (work hours).
- **Overlaps.** Calendars put clashing events side by side in columns (Google), up to about 3, then "+n". Menu-bar "next meeting" apps (MeetingBar, Notion Calendar) show one title with a countdown and list the clash when opened; none cycle. Clashes are shown as a group, not a warning.
- **"What I did"** apps (done lists) work because there's no failure state: what you did, never what you missed.
- **Today in the app:** in Week → Show hours, two things at the same time are drawn on top of each other (one hides the other). The pill shows the first event by time; a second one at the same time is silently hidden.

## A. Direction
| # | Decision | Options | Pick |
|---|---|---|---|
| D1 | Iterate or rebuild | **A** iterate: add sources to the pages that exist · B rebuild the hour views only · C rebuild the module | **A** |
| D2 | What the Calendar is for | **A** three questions only: what's fixed (outside), what I planned (journal), what I did (activity) · B also a planner you schedule into · C a dashboard of everything | **A** (read-only, as you said) |

## B. Outside calendars
| # | Decision | Options | Pick |
|---|---|---|---|
| D3 | How they connect | **A** iCal links, any number · B Microsoft sign-in now · C Google sign-in now | **A**; sign-in stays in Later, only if the office blocks the link |
| D4 | What's offered when you add one | **A** paste any link, plus one-click "Indonesian public holidays" · B paste only · C presets for Outlook/Google with steps | **A** |
| D5 | How often it fetches | A every 15 min · **B** every 30 min, on opening the Calendar and on waking, plus Refresh now · C hourly | **B** (the sources update every few hours anyway) |
| D6 | Where the secret link is kept | **A** Windows Credential Manager · B the app's settings file · C the journal folder | **A** (never in your Markdown, never synced) |
| D7 | What's kept from each event | **A** title, time, place, all-day, busy/free · B also the description and people · C title and time only | **A** (less to leak, enough to read) |
| D8 | When fetching fails | **A** keep showing the last copy; Settings says "Couldn't reach Work · last copy 14.20 · Retry"; no pop-up · B a toast · C hide that calendar | **A** |
| D9 | Name and colour | **A** you name it (Work, Holidays) and pick one of 6 calm colours; a 1–2 letter mark · B the name from the file · C all outside events one grey | **A** |

## C. Not cluttered, not mixed
| # | Decision | Options | Pick |
|---|---|---|---|
| D10 | How an outside event looks | **A** outlined (hollow) in its colour with its mark; journal events stay filled · B its own band above the day · C faded grey | **A** |
| D11 | Where they appear | **A** Calendar pages (Month, Week, Agenda), This week card, clock ring (faint outline), pill; **never** the Journal's Day, Timeline, Close the day or files · B Calendar pages only · C everywhere incl. the Timeline | **A** |
| D12 | Pill | **A** like journal events (within the hour first), with the calendar's name: "14.00 Standup · in 20 min · Work" · B only within the hour · C never | **A** |
| D13 | Quiet rules | **A** per calendar: "Show on Home" (always / work hours only / never) with work hours Mon–Fri 08.00–17.00 by default; Calendar pages always show everything; cancelled events hidden, "free" events faded · B no rules · C a global Work mode switch | **A** |
| D14 | Hiding one quickly | **A** a chip per calendar on Calendar pages (click hides it there, remembered) · B only in Settings · C a "Work / Personal / All" set switch | **A** |
| D15 | Into the journal | **A** never automatic; right-click an outside event → "Write in today's log" makes your own normal line (a copy you own) · B no bridge at all · C auto-copy | **A** |

## D. Overlaps (your question)
| # | Decision | Options | Pick |
|---|---|---|---|
| D16 | Pill with two at once | **A** no cycling: the first one and "+1" ("14.00 Standup +1 · in 20 min"); a click opens the list with both · B cycle every 5 s · C two lines | **A** (cycling is motion without a reason and makes you wait) |
| D17 | Hour grid (Week → Show hours) | **A** side by side in columns, up to 3, then "+n" · B cascade (offset) · C stack lists | **A** (also fixes today's hidden-block bug) |
| D18 | Lists (Week cards, Agenda, Month) | **A** a thin bracket joins items that clash; no red, no warning · B a "clash" word · C nothing | **A** |
| D19 | Clock ring | **A** a clashing block moves to a second, inner band · B blocks cover each other (today) · C merge into one block | **A** |

## E. What I did
| # | Decision | Options | Pick |
|---|---|---|---|
| D20 | Activity on the Month | **A** a quiet amount under each past day ("12 done" in small text; nothing on empty days, no zeros) · B a heat colour · C not now | **A** |
| D21 | What counts as activity | **A** the action log as today (things you did); no screen time, no app-usage tracking · B add time per module · C add Focus minutes per day | **A** (+ Focus minutes already show in the log) |
| D22 | Week summary | **A** Close the week shows "This week: 48 done · 6 h focus · 9 meetings" (meetings from outside calendars) · B not now | **A** |

## F. Cleanup and process
| # | Decision | Options | Pick |
|---|---|---|---|
| D23 | A4 ("open a day" coded in many places → one shared way) | **A** do it first, since outside events add more places that open a day · B later | **A** |
| D24 | Figma | **A** I draw the new looks (outside event, overlaps, Settings → Calendars, pill +1) on page 4 first, then build to them; you check both in the morning · B build without Figma · C wait for you | **A** |
| D25 | Versions | **A** 1.6.1 = A4 + overlap fixes (patch); 1.7.0 = outside calendars + quiet rules + Activity on the Month (minor); each landed on the PC with checks · B one 1.7.0 for all · C deliver packages, land only after you look | **A** (tag `v1.6.0` is the way back) |

## Built (9 Dec)
All picks were taken (Chiesa 01.55: "Im oke picking you whole recomendation"). 1.6.1 (D16–D19, D23) and 1.7.0 (D3–D15, D20–D22) were built the same night; D10's Month look changed on seeing it (a letter beside the date, not "+n Work"); D24's Figma boards were made from screenshots of the built app (Today vs Built), so what's in Figma is exactly what runs: page 3 · Screens · decided, section "R12 · Calendar as the reference point" (page 4 wouldn't load over the bridge that night). Open items moved to `07` on 9 Dec.

## What "done" means for this round
All checks and flows green, sample calendars (an Outlook file with Windows time zones and a recurring meeting with an exception, a Google file, a holidays file) in the tests, screenshots of every touched screen, a fresh reviewer against this sheet, then the Windows test list in BUILD-LOG for Chiesa (paste a real link, see it appear, pull the network cable, see the last copy).
