# R11 · Calendar as the reference point (plan, 9 Dec 2026)

_Matches app 1.6.0 (5 Dec 2026). Checkpoint before this work: tags `v1.6.0` and `checkpoint-2026-12-09`, snapshot `tools/snapshots/2026-12-09-checkpoint-1.6.0.tgz`._

## 1. What Chiesa asked (9 Dec, shortened)
Connect everything to the Calendar, a "reference point brain" that can't add, delete or edit anything: it only reads and shows what's important. Bring in the office Outlook or Google calendar without cluttering or mixing it with the personal journal. Also see what he did in the dashboard. The existing Calendar is good enough: extend it, iterate rather than rebuild (as with the Journal). No fixed purpose yet, because daily use is the Journal.

## 2. What's built (1.6.0)
- A read-only module: Month, Week (cards or hours), Agenda, Activity; sheet and full page; the This week card, clock → Month, pill (rank 80) → Agenda.
- Its sources: only what modules put on the date spine (`ctx.between`: Journal events, planned and repeating tasks, the rituals) plus closed days. Activity is the action log, exported to `Calendar/Activity/<month>.md`.
- Missing: anything from outside the app.

## 3. The rule (proposed)
**The Calendar reads three kinds of source and writes to none:** your journal (edited only in the Journal), outside calendars (never copied into the journal), your activity (the log). Each source has its own colour and mark, each can be switched off, and an outside event becomes a journal line only if you write one yourself.

## 4. Iterate, not rebuild
The four pages and the three levels already fit a reference view. What's missing is sources, and they enter through the existing date spine as a second provider beside the Journal. A rebuild would redo working screens without adding anything. Revisit only if Figma shows the pages can't carry a second kind of item cleanly.

## 5. Getting outside calendars (research 9 Dec)
| Way | Read-only | Setup | Catch |
|---|---|---|---|
| **iCal link**: Outlook web "Publish a calendar" (ICS link); Google "Secret address in iCal format" | by nature | paste a link | an office admin can hide both options; Outlook's published link can lag; the link is a secret |
| Microsoft Graph sign-in (`Calendars.Read`) | if only Read is asked | app registration, sign-in, token refresh | a work tenant may require admin approval |
| Google Calendar API sign-in (readonly scope) | yes | OAuth client and verification | heaviest; Workspace admins can limit it too |

**Pick: iCal links, any number** (work Outlook, personal Google, Indonesian public holidays, Boenda Ida's event calendar if it lives in Google). One reader covers them all. Sign-in only if the office blocks the link.
How: fetched on the Rust side (no browser CORS, the strict CSP stays) every 15 min and when the Calendar opens; cached so it works offline; recurring events and time zones parsed by a library (ical.js); the link kept in device prefs (a secret, not in the Markdown data); the cache in app data, not the journal folder.

## 6. How it shows (Figma decides; my picks)
- **Calendar pages:** outside events in a muted colour with their source's mark, kept apart from journal lines (Week: their own band in each column; Month: below the journal lines as "+n Work"); one chip per source to hide it.
- **Home:** the pill can name the next outside event ("14.00 Standup · in 20 min · Work"); the clock ring shows them as faded outlines.
- **Quiet:** a work calendar hides on weekends and outside work hours (a setting); all-day holidays are a band on the date.
- **Never in:** the Journal's Day and Timeline, Close the day's counts, the journal files.

## 7. Activity ("what I did")
Built as the Activity page. A later extension: how much you did each day, shown on the Month, and a week summary.

## 8. Steps
1. A4: one "open a day" offer (S), the small cleanup first.
2. C1, the feed reader (M): Settings → Calendars (add a link, name, colour, on/off, Refresh now), fetch, cache, parse, tests with sample ICS files. No new screen besides Settings.
3. C2, showing them (M): Figma first (Home and one Calendar page, up to three options), then the pages, the pill, the clock.
4. C3, quiet rules (S): work hours, weekends, chips per source.
Each one: a spec, a minor version, flows, Chiesa's Windows test.

Open items moved to `07` on 9 Dec.
