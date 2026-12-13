---
name: "dashboard"
description: "How to work on Chiesa's personal dashboard (chiesa-dashboard): starting a chat, sizing S/M/L, specs, checks, deliver/land to the PC, docs and 07, checkpoints, Pocket Journal import."
---

# Working on Chiesa's dashboard

The rules are in the compass (`docs/00-compass.md`); this skill is the steps. The state and the one list of everything planned are in `docs/07-status-and-next.md`. Git is the record of what's built. When this skill and the compass disagree, the compass wins and this skill gets fixed.

**Places:** PC project folder `D:\Project\Personal Dashboard` (= `$HOME/mnt/Personal Dashboard` in the PC shell; the truth). Claude's copies: `~/app` (the app, a git repo) and `~/pd` (README, docs, tools, REPORTS.md). The Claude project holds a copy of the docs under `personal-dashboard/`. The journal data `D:\Dashboard\Journal` is Chiesa's: never edit what he wrote.

## 1. Start of a chat
1. **Workspace:** if `~/app` or `~/pd` is missing, seed (§8). Otherwise check `~/pd` still matches the PC: `node app/tools/pc/doc-check.cjs` on the PC, and compare `git -C app log --oneline -1` on both sides.
2. **Read** the compass and `07` (from `~/pd/docs`, or the project copy), and `D:\Dashboard\Reports\REPORTS.md` on the PC for open reports. Read other docs only by the section a task needs (`grep -n "^## "` first).
3. **Pick the item:** what Chiesa asked, else `07`'s **Now**. Before asking about or planning anything, check it against `app/CHANGELOG.md` and the code: say what's built first, then what's left. **A report:** before any code, say in one line what happened as you read it (what he did, what he expected) and ask when it could mean two things.
4. **Size it** (compass §2): S, M or L. Say the size in the first reply.
5. **Baseline:** before the first code change, `npm run check` in `~/app` (and `npm run flows -- interactions` for anything you click). A failure here is not yours: report it first.

## 2. S, M and L
- **S (fix or polish in an existing pattern):** find the rule behind it, fix it everywhere the rule applies, add or adjust a test, `npm run check`, `npm run flows`, look at every touched screen (a Playwright script in the scratchpad, never with its cwd inside `~/app`). Patch version.
- **M (new behaviour or feature):** interview Chiesa first with multiple-choice questions (each with a pick) until a one-page spec exists, started from `docs/specs/_template.md`: `docs/specs/<yyyy-mm-dd>-<name>.md` (the problem in his words, the rule, **every word on screen, approved with the design before the build**, every screen it touches, what's out of scope, how it's checked, the decisions with dates). Figma first if anything new is visible (`03` §11: Today first, at most three options, numbered changes, a pick). Then a **fresh chat** builds from the spec and checks the result against it. Minor version.
- **L (new module or rethink):** M, plus research and a review in `docs/reviews/`, a checkpoint before (§6), the new-module checklist (`05` §8), and at the end a fresh reviewer (a subagent that never saw the work) checking the diff against the spec, "report gaps that affect correctness, skip style". Minor or major.

## 3. Writing it up (before delivering)
- `app/CHANGELOG.md`: a `## <version> · <date> (<short name>)` heading, what Chiesa would notice, plain words.
- `app/docs/BUILD-LOG.md`: newest first, `## <date> · <version> (<request in his words, time>)`: what was built (files), how it was checked (the commands and their result lines), what to test on Windows.
- The docs the compass §12 table names for this kind of change, each by section. Then move every doc's "Matches app" line to the new version (after checking it): `sed -i 's/Matches app [0-9.]* ([^)]*)/Matches app <v> (<d Mon yyyy>)/' ~/pd/README.md ~/pd/docs/0*.md`.
- `07`: the item leaves Now (built → a line in `06`, a decision → the decision log), the next one becomes Now, new ideas get a row with a status.
- A fixed report: tick it on the PC (`- [x] … _(done <date>, <version>: what changed)_`) and move it to `D:\Dashboard\Reports\done\<yyyy-mm>.md`.

## 4. Deliver and land
1. In `~/app`: `node tools/deliver.cjs <patch|minor|major|none> -m "<version>: <what changed>"` (`none` = nothing in the built app changed: docs, dev scripts, flows). It bumps the five version files, refuses without the CHANGELOG/BUILD-LOG entries or with stray files, runs check and flows, commits, packs every app file and doc changed since the last delivery, and prints the package path. `--dry` shows what it would do.
2. Send the package: `device_commit_files` to `D:\Project\Personal Dashboard\_to_delete\deliveries\<name>.tgz`.
3. On the PC: `cd "$HOME/mnt/Personal Dashboard" && node app/tools/pc/land.cjs _to_delete/deliveries/<name>.tgz`. It refuses if a delivered file has Chiesa's uncommitted edits, compares the checksum, commits only the delivered paths as chiesaafandy, moves git's stale locks aside, and runs the doc check. Only a "✓ … landed · … docs match" line counts as delivered. **If the PC can't be reached** (no `device_bash` or commit), send the package with `SendUserFile` and ask Chiesa to save it into `_to_delete\deliveries\`: `Push and build.cmd` lands it (it lands every package not yet in `landed.txt`).
4. **The Claude project copy:** only `00-compass.md` and `07-status-and-next.md` (what `deliver` lists), and only when they changed. Copy them into the working directory first (`cp ~/pd/docs/<doc> /home/claude/pdsync/`), then `project_write` with that `local_path`. Never copy the other docs: a refused write pastes the whole old doc into the chat.
5. Tell Chiesa in a few lines: what changed, the version, what to test on Windows, then: double-click `Push and build.cmd` (lands anything waiting, pushes, `npm install` only if needed, builds, opens the installer folder).

## 5. End of a chat
`07` is updated and delivered; the reply ends with the sentence to start the next chat ("Next from 07: …"). Don't carry on with a new item in a long chat: one chat per item. **A landed delivery ends the chat**, even when the next step is a small follow-up (10 Dec: one chat ran out of room across four versions).

## 6. Checkpoint (before a new module, a big change, or when Chiesa asks)
On the PC, in `app/`: `git tag -a v<version> -m "…"` and `git tag -a checkpoint-<yyyy-mm-dd> -m "…"` (author chiesaafandy; move `.git/*.lock` aside after). Move the old snapshot from `archive/old-tools/snapshots/` to `archive/snapshots/`, then from the project folder: `tar czf tools/snapshots/<date>-checkpoint-<version>.tgz --exclude=./app/node_modules --exclude=./app/dist --exclude=./app/src-tauri/target --exclude=./_to_delete --exclude=./references --exclude=./tools/snapshots --exclude=./archive/snapshots --exclude='*.zip' .` Then a review in `docs/reviews/R<n>-….md` (built since the last, learned, a plan with picks; its open items go to `07`'s list, never kept in the review). Offer the Windows release check (`08`).

## 7. Pocket Journal import ("import my pocket journal")
The phone page https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu keeps lines in its database collection `lines`. Read them (ArtifactData list), show Chiesa what will be added to which day, and after his yes append them to the day files in `D:\Dashboard\Journal\Days\<yyyy>\<date>.md` under `## Log` in the dashboard's line format (`- [ ] …`, `- (o) 19.00 …`, `- …`, `- = …`), never changing a line that's already there. Then delete only the imported rows. If the journal folder isn't connected, ask for it.

## 8. Seeding a fresh workspace
On the PC: `node app/tools/pc/seed.cjs --app` (writes `_to_delete/seed/project.tgz` and `app.tgz`). Stage both, then `mkdir -p ~/pd ~/app && tar xzf <project.tgz> -C ~/pd && tar xzf <app.tgz> -C ~/app && cd ~/app && npm ci`. Mark the last delivery: `git -C ~/app update-ref refs/delivered HEAD`, and in `~/pd` write `.delivered.json` with the md5 of README, docs, reviews and tools/*.cjs and *.md (deliver compares against it).

## 9. Habits that keep it cheap and right
- **Every step re-reads the whole chat, so the number of steps is the cost.** Start of a chat: one `device_bash` (REPORTS.md, git log, doc check, seed) and one cloud `Bash` (unpack, npm ci, baseline check). Merge reads, edits and checks into one call where they don't depend on each other.
- `npm run flows`, `npm run visual` and `npm run audit:layout` start the dev server on 5199 themselves; `npm run dev:bg` leaves one running. `npm run visual -- --only <scenes> --audit` lists A–D (cut, sticking out, on top) and E (text under 13 px, anywhere): look before Chiesa does.
- Read by section, find by grep, never re-read a file you just wrote. Screenshots only of touched screens (one theme unless colour changed); a report's pictures only when the words don't say enough.
- Scripts over step-by-step tool calls; one `device_bash` call does several PC steps.
- The PC shell can't delete: move to `_to_delete/` instead (ask for delete permission only when Chiesa asks for a deletion).
- Evidence over claims: quote the result lines (`✓ npm run check (212 tests)`, `All flows pass.`, `✓ … landed`).
- Ask once with picks when the format or the reading is unclear; don't ask about anything that's in git or `07`.