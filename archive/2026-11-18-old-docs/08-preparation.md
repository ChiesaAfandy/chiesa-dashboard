# Step 8 (prep): Know what we have at hand
Status: **IN PROGRESS** 2026-11-12. Goal: before building, list my tools, my server, my skills, and how we'll work.

## Decisions so far (tech discussion)
- **Framework: Tauri** (my choice). Must pass **experiment 02** (Tauri overlay test) before we commit.
- **Data: option C** (Markdown day files are the truth + small markers + hidden edit history).
- **Phone later: Android.**
- **UI library:** Svelte or React (deciding).
- **Sync/backup:** Syncthing PC <-> home server + daily git snapshot on the server (recommended).
- **Obsidian:** mostly read; light edits there are allowed and must not break the app (recommended).

## 1. My PC (run `prep/check-my-pc.ps1`, it writes `prep/inventory.txt`)
- [ ] Windows version, RAM, GPU, monitors
- [ ] Node + npm (I think I have them)
- [ ] Git (I think I have it)
- [ ] Rust (rustup, cargo) (needed for Tauri)
- [ ] Microsoft C++ Build Tools (needed for Tauri)
- [ ] WebView2 (usually already in Windows 11)
- [ ] Editor: VS Code or other
- [ ] Obsidian, Syncthing

## 2. My home server
- [ ] Ubuntu version, free disk, always on?
- [ ] Reachable from the PC on LAN (hostname / IP), SSH works?
- [ ] Syncthing installed? (for sync)
- [ ] Git installed? (for daily snapshots)

## 3. Accounts
- [ ] GitHub account (private repo for the app code + backup of the code, not the journal)

## 4. Me as a developer
- What I already know: (HTML/CSS/JS? frameworks? Git basics?)
- What I want to learn by doing this project:
- How much time per week I can realistically give:

## 5. How we work together (proposal)
- Claude writes each slice; I run it, read it, use it, and change small things myself.
- Every slice: plan → code → I test on my PC → feedback → commit. Small, working steps.
- I learn by reading/modifying real code instead of starting from zero.
- Code lives in `app/` (git). Journal data lives in a separate folder (never inside the code repo).

## 6. Experiment 02: Tauri overlay test
Same checklist as experiment 01 (on top of fullscreen Chill with You, click-through on empty areas,
typing, 60 FPS, blur, hotkey). Built on my PC once Rust + Build Tools are installed.
