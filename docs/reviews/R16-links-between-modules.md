# R16 · How modules share and link data (17 Dec 2026)

_Chiesa asked how data would be shared between modules, with an example: a Project module for long-running projects that sends pieces into the journal and the Calendar; small tools (a quick to-do list, quick notes) connected to a project; later a Knowledge module (learning notes and references) also connected to projects. He asked for research into professional practice and whether the steps so far point the right way. Decision 0018 came out of it._

## 1. What established tools do
- **The files are the truth; an index sits beside them.** Obsidian reads the Markdown files and keeps an in-memory map of which file links to which (`metadataCache.resolvedLinks`); backlinks and the graph are drawn from it. Logseq's file version does the same: an internal database while the app runs, the files as the master copy.
- **Logseq's lesson.** Logseq moved its master copy into a database (Logseq DB), with Markdown only as an export, because files as the only truth caused sync and stability problems. Many users stayed on the file version because the files were the reason they used it. For us: keep the files as the truth, and treat the index as a copy that can always be rebuilt from them.
- **A mention and a relation are different things.** Tana separates loose references ("Referenced in…") from fields ("Project: Website"); its users say fields are what make it powerful. Notion's relations are the same idea, one-way or two-way. Obsidian supports both: links in the text and links in a note's properties, both in its link index; Obsidian Bases queries properties.
- **One copy shown in many places.** Tana's references edit one node everywhere it appears, because every node has one owner and a permanent ID. Our journal lines already work this way (one line, one day file, `^id`).
- **Modules plug in through declared slots, with a version.** VS Code: contribution points declared in the manifest, and `engines.vscode` for the oldest app version an extension needs.
- **Each module owns its data; others use its front door.** The modular-monolith literature: a module's data is private; other modules use its public API or its events; systems where every module reads others' data become unmaintainable.
- **Renames.** Obsidian can update links across the vault when a file is renamed.

## 2. Where our plan already matches
- Files are the truth and Obsidian-readable; reading and writing back gives the identical file (B2.2).
- One copy, a permanent ID per line; a moved line keeps it (B2.2, 04 §5).
- Slots, roles and a contract version (C4, B3, B3.4; roles in G2).
- Each module has its own folder; G1's guards enforce the boundaries (B2.3, B1).
- Every change goes through a command with Undo (B2.4).

Verdict: the foundation and G1–G4 point the right way.

## 3. The gaps
1. **No rule yet for links between items:** how a project, a note or a reference points at something, and how "what points here" is answered.
2. **The index must notice outside edits:** a "what points here" list goes stale when Obsidian edits a file, so the file watcher (M2, in Later) has to come with links.
3. **Renames:** renaming a project file would break its links unless the app updates them, as one command with Undo.
4. **Reacting without calling each other:** ticking a project task on the day should update the project's progress; the core announces a change and modules that care listen.

Finance makes this matter before Projects: a Boenda Ida per-event budget is a relation (a wedding event, its payments, its to-dos in the journal, all pointing at one event).

## 4. What was decided (decision 0018)
- Foundation rules: B2.11 links (mentions and relations, the index as a rebuildable copy, renames), B2.12 change announcements, and three reserved roles in B3.1.
- G2 reserves the roles "what links here", "capture into" and "pick an item to link".
- A new step **G11 · Links** after G6: the links index, the file watcher (moved from Later), renames and change announcements, before Finance.

Open items moved to `07` on 17 Dec 2026.

## Sources
- Obsidian: MetadataCache API (docs.obsidian.md/Reference/TypeScript+API/MetadataCache), Internal links (obsidian.md/help/Linking+notes+and+files/Internal+links), Bases (obsidian.md/help/bases).
- Logseq: "Database version: too drastic choice?" and the unofficial DB FAQ (discuss.logseq.com, logseq.io).
- Tana: Supertags, Nodes and references, Organizing your workspace (tana.inc, outliner.tana.inc).
- Notion: Relations & rollups (notion.com/help/relations-and-rollups).
- VS Code: Extension anatomy, Contribution points (code.visualstudio.com/api).
- Modular monolith: Milan Jovanović, "Internal vs. Public APIs in Modular Monoliths" and "Defining Module Boundaries With Bounded Contexts" (milanjovanovic.tech); binaryigor.com, "Modular Monolith and Microservices: Data ownership".
- Ink & Switch, "Local-first software" (inkandswitch.com/local-first).
