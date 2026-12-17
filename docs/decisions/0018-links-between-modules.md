# 0018 · Links between modules: mentions, relations and a rebuildable index
- 17 Dec 2026 · Accepted, partly superseded by 0019 · Chiesa

## Context
Chiesa asked how modules would share data, with a Project module that sends tasks into the journal and dates to the Calendar, quick to-do and quick notes tied to a project, and a later Knowledge module also tied to projects. Research (`reviews/R16-links-between-modules.md`) found the foundation already right on files as the truth, one copy per line with an ID, slots and roles, own folders and commands, and four gaps: no rule for links between items, an index that would go stale when Obsidian edits a file, renames breaking links, and no way for a module to react to a change without calling another module. Finance needs this too: a Boenda Ida per-event budget relates a wedding event, its payments and its journal to-dos.

## Options
- Leave links until the first module that needs them (Projects or Notes), designing them then.
- **Write the rules now, reserve the roles in G2, and build the links service as its own step (G11) after G6 and before Finance** (picked).
- Move the master copy into a database with Markdown as export (Logseq DB's way): rejected, the files being the truth is why the app exists (01, B2.2).

## Decision
- **B2.11 · Links:** two kinds. A **mention** is `[[name]]` anywhere in text. A **relation** is a named field: on a journal line `project:[[website]]` (written like `remind:15m`), in a module's file in the top block (`project: "[[website]]"`). Both are plain Obsidian links. A line is pointed at by its ID (`[[2026-12-17#^h7k2pq]]`, the form "On the month" already writes). The core keeps a links index that answers "what points to this?"; the files are the truth and the index is a copy rebuilt from them, never stored as the master. Renaming a linked file updates every link to it, as one command with Undo.
- **B2.12 · Change announcements:** when a command changes data, the core announces what changed (which file, which line IDs); a module that cares listens and updates itself. No module calls another module.
- **Roles reserved in G2:** "what links here" (many at once), "capture into" (many at once: where a quick capture can go), "pick an item to link" (many at once: items a module offers to the link picker).
- **G11 · Links** after G6: the links index, the file watcher (M2, moved up from Later; it keeps the index right when Obsidian or a sync changes a file), renames and change announcements. Finance, and later Projects, Notes and Knowledge, build on it.

## Consequences
Foundation: B2.11, B2.12, the three roles in B3.1, a G11 row in Part G and index lines. `07`: G2 names the reserved roles; a G11 row after G6; M2 leaves the audit row in Later; Finance's rows say they build on G11. No file format changes for what exists: the new fields are added only by modules that use them, and lines without them read as before. G1 is unchanged.

## Supersedes
M2's place in Later (the 14 Dec audit row): it moves into G11. The links rules themselves are new.

## Sources
`reviews/R16-links-between-modules.md`; this chat, 17 Dec, 16.27–16.36.
