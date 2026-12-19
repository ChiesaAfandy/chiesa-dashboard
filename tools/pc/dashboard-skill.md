---
name: "dashboard"
description: "How to work on Chiesa's personal dashboard (chiesa-dashboard): starting a chat, sizing S/M/L, specs, checks, branches and pull requests, docs and 07, releases, checkpoints, Pocket Journal import."
---

# Working on Chiesa's dashboard

The rules are in the compass (`docs/00-compass.md`); how a change ships is in `CLAUDE.md` at the repo root; this skill is the steps of a chat. The state and the one list are in `docs/07-status-and-next.md`. Git is the record of what's built. When this skill and the compass disagree, the compass wins and this skill gets fixed (its copy is `tools/pc/dashboard-skill.md`).

**Places:** the repo github.com/ChiesaAfandy/chiesa-dashboard (on the PC `D:\Project\Personal Dashboard\app`, = `$HOME/mnt/Personal Dashboard/app` in the PC shell). Chiesa's data is `D:\Dashboard\` (App, Journal, Backups, Reports): never edit what he wrote. The Claude project keeps a copy of only the compass and `07` under `personal-dashboard/`.

## 1. Start of a chat
1. **Workspace:** a clone of the repo (attach it if the session doesn't have it), `git fetch origin && git switch -c <fix|feature|docs|tools>/<name> origin/main`, `npm ci`.
2. **Read** `CLAUDE.md`, the compass and `07`, and `D:\Dashboard\Reports\REPORTS.md` for open reports. Other docs only by the section a task needs (`grep -n "^## "` first); the app's rules are `docs/foundation.md`, and the ones for the folder you touch load from `.claude/rules/`.
3. **Pick the item:** what Chiesa asked, else `07`'s **Now**. Before asking about or planning anything, check it against `CHANGELOG.md` and the code: say what's built first, then what's left. **The gates (compass §10.6):** a new version waits until the last one's `08` section is ticked on Windows; an L item waits for a usage report (`tools/pc/usage-report.cjs`) that Chiesa reads (it shapes the work, never cuts a built feature). **A report:** before any code, say in one line what happened as you read it (what he did, what he expected) and ask when it could mean two things.
4. **Size it** (compass §2): S, M or L. Say the size in the first reply.
5. **Baseline:** `npm run check` before the first change (and `npm run flows -- interactions` for anything you click). A failure here is not yours: report it first.

## 2. S, M and L
- **S (fix or polish in an existing pattern):** find the rule behind it, fix it everywhere the rule applies, add or adjust a test, `npm run check`, `npm run flows`, look at every touched screen (a Playwright script in the scratchpad, never with its cwd inside the repo). Patch version.
- **M (new behaviour or feature):** interview Chiesa first with multiple-choice questions (each with a pick) until a one-page spec exists, from `docs/specs/_template.md`: `docs/specs/<yyyy-mm-dd>-<name>.md` (the problem in his words, the rule, **every word on screen, approved with the design before the build**, every screen it touches, what's out of scope, how it's checked, the decisions with dates). Figma first if anything new is visible (`03` §11: Today first, at most three options, numbered changes, a pick). Then a **fresh chat** builds from the spec and checks the result against it. Minor version.
- **L (new module or rethink):** M, plus research and a review in `docs/reviews/`, a checkpoint before (§6), the new-module recipe (foundation C5), and at the end a fresh reviewer (a subagent that never saw the work) checking the diff against the spec, "report gaps that affect correctness, skip style". Minor or major.

## 3. Writing it up (in the same pull request)
- `CHANGELOG.md`: a `## <version> · <date> (<short name>)` heading, what Chiesa would notice, plain words.
- `docs/BUILD-LOG.md`: newest first, `## <date> · <version> (<request in his words, time>)`: what was built (files), how it was checked (the commands and their result lines), what to test on Windows.
- The docs the compass §12 table names for this kind of change, each by section (no "Matches app" lines since 17 Dec).
- `npm run version -- <patch|minor|major>` (only when the built app changes; it refuses until the two entries above exist).
- A decision: a new file in `docs/decisions/` (next number, the headings of `docs/decisions/README.md`) plus a row in `06`'s log; a rule it changes is updated in `docs/foundation.md`.
- `07`: the item leaves Now (built → a line in `06`, a decision → its file and row), the next becomes Now, new ideas get a row with a status.
- A fixed report: tick it in `REPORTS.md` on the PC (`- [x] … _(done <date>, <version>: what changed)_`) and move it to `done\<yyyy-mm>.md` beside it.

## 4. Pull request and release
1. Commit, `git push -u origin <branch>` (never `main`: the pre-push hook refuses), open the pull request (`gh api repos/ChiesaAfandy/chiesa-dashboard/pulls -f title=… -f head=<branch> -f base=main -f body=…`). The body uses the five headings of `.github/pull_request_template.md` (What changed · Version · Checked · Test on Windows · Independent review), with "Independent review: pending" until step 3: GitHub fills the template only in its web form, not through the API.
2. Watch CI (`gh api repos/ChiesaAfandy/chiesa-dashboard/commits/<sha>/check-runs`): both jobs green. A red job is fixed on the branch, never worked around. The Windows job's installer is an artifact Chiesa can try before merging.
3. **The independent review (every pull request):** start a fresh subagent that never saw the work; give it only the diff (`git diff origin/main...`), `CLAUDE.md`, the `.claude/rules/` files for the folders it touches (or `docs/foundation.md`) and the spec if any; ask for "gaps that affect correctness, skip style". Fix each finding on the branch or answer it, and fill the pull request's "Independent review" section with the findings and how each was handled (`gh api -X PATCH repos/ChiesaAfandy/chiesa-dashboard/pulls/<n> -F body=@<file>`).
4. **The Claude project copy:** `00-compass.md` and `07` only, and only when they changed: copy into the working directory, then `project_write` with `local_path`. Never copy the other docs: a refused write pastes the whole old doc into the chat.
5. Tell Chiesa in a few lines: the pull request link, what changed, the version, what to test (the `08` items written out, below), and what the review found. **He merges.** For a new version he then runs GitHub → Actions → Release → Run workflow and installs from Releases.

## 5. End of a chat
`07` is updated in the pull request, and so is `docs/next-chat.md`: the brief for the next chat, plus a draft for the one after (the next chat updates the draft). The reply ends with the first brief, ready to copy. One chat per item: **a merged pull request ends the chat**, even when the next step is a small follow-up (10 Dec: one chat ran out of room across four versions).

**Asking for `08` ticks (Chiesa 19 Dec):** never only the numbers. Each item is written out in the reply (what to do, what should happen), with where the list lives: `docs/08-release-check.md` (on GitHub: the link to the file on `main`, or the branch before the merge; on the PC: `D:\Project\Personal Dashboard\app\docs\08-release-check.md`), and how to answer ("67–70 ok", or which one failed and what he saw; Claude ticks them, he never edits the file).

**The usage line (19 Dec, Chiesa):** at the end of every chat, run the usage breakdown (the explain-usage skill) and add one line to that version's `BUILD-LOG` entry: `Usage: <steps> steps; top costs: …`. A chat without a version adds it to the pull request body instead.

**The brief's shape** (18 Dec, from Anthropic's prompting and Claude Code guides: say what the repo can't show, give a check to run, start fresh from a written spec). Plain labelled parts, in this order, about 30–50 lines:
1. **One line:** the item, its size, what this chat delivers (a spec, a build, a fix) and what it doesn't. Closed decisions are named as closed, so they aren't reopened.
2. **STATE:** only what changed since the last commit, or what git can't show (a merge, an `08` tick, a choice made in chat, open reports). Marked "don't re-check".
3. **READ FIRST:** files by section, only these. The skill, `CLAUDE.md`, the compass and `07` load anyway, so they aren't repeated.
4. **WHERE IT STARTS:** the files and what's in them today, "confirm in the code", plus the traps already found (a review's findings, a gate). The rule when the code and the brief disagree: the code is what's true, and a change in behaviour is asked about first.
5. **THE WORK:** the steps in commit order, with the app working after each.
6. **DONE WHEN:** the checks and the evidence to show (commands with their result lines, screenshots, the spec's check list).
7. **KEEP IT SMALL:** what's out of scope, each with its reason, so the edges hold (a reason travels further than a bare "don't").
8. **WRITE-UP AND SHIP**, then **END:** the next brief.

No capitals for emphasis and no "be thorough": a plain line with its reason is followed better. No copied rules: point to the section.

## 6. Checkpoint (before a new module, a big change, or when Chiesa asks)
The latest release tag is the checkpoint (git keeps everything; no snapshot files). Write a review in `docs/reviews/R<n>-….md` (built since the last, learned, a plan with picks; its open items go to `07`'s list, never kept in the review). Offer the Windows release check (`08`).

## 7. Pocket Journal import ("import my pocket journal")
The phone page https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu keeps lines in its database collection `lines`. Read them (ArtifactData list), show Chiesa what will be added to which day, and after his yes append them to `D:\Dashboard\Journal\Days\<yyyy>\<date>.md` under `## Log` in the dashboard's line format (`- [ ] …`, `- (o) 19.00 …`, `- …`, `- = …`), never changing a line that's already there. Then delete only the imported rows. If the journal folder isn't connected, ask for it.

## 8. Habits that keep it cheap and right
- **Every step re-reads the whole chat, so the number of steps is the cost.** Merge reads, edits and checks into one call where they don't depend on each other; scripts over step-by-step tool calls; one `device_bash` call does several PC steps.
- `npm run flows`, `npm run visual` and `npm run audit:layout` start the dev server on 5199 themselves; `npm run dev:bg` leaves one running. `npm run visual -- --only <scenes> --audit` lists A–D (cut, sticking out, on top) and E (text under 13 px, anywhere): look before Chiesa does.
- Read by section, find by grep, never re-read a file you just wrote. Screenshots only of touched screens (one theme unless colour changed); a report's pictures only when the words don't say enough.
- The PC shell can't delete without permission: move to `_to_delete/` instead (ask for delete permission only when Chiesa asks for a deletion).
- Evidence over claims: quote the result lines (`✓ npm run check (247 tests)`, `All flows pass.`, the CI check names and results).
- Ask once with picks when the format or the reading is unclear; don't ask about anything that's in git or `07`.
