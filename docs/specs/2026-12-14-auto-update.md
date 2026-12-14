# Auto-update (spec for 1.14.0)

_14 Dec 2026 · M · audit stage 3 ("the app updates itself") · built 14 Dec in the same chat._

## The problem (Chiesa's words)
14 Dec, the road: "auto-update: after you merge, the app updates itself, no more downloading installers". 08.00: "skip the install so we can jump to auto update right away".

## The rule
A newer version is found and downloaded in the background, then waits. Nothing changes until Chiesa presses **Restart**; just before the installer runs, today's backup is made again from the journal as it is now.

## Decisions (Chiesa, 14 Dec 08.0x)
- **Where updates come from:** a public updates-only repo, `ChiesaAfandy/chiesa-dashboard-updates`: each release holds the installer and `latest.json`, no code. The code repo stays private (the app can't read a private repo's releases without carrying a token).
- **Ask first:** a toast "Version 1.14.1 is ready · Restart"; Settings shows it until then.
- **A backup right before** the installer runs.
- **When it checks:** a minute after start, every 6 hours, and Settings → **Check now**.

## How it works
- **Signing:** releases are signed with Chiesa's key (`tauri signer generate`, kept by him); the app carries the public key (`tauri.conf.json` → `plugins.updater.pubkey`) and refuses an installer that isn't signed with it.
- **Release workflow:** builds with the key (secrets `TAURI_SIGNING_PRIVATE_KEY`, `…_PASSWORD`), publishes the private release as before, then the same installer + `latest.json` to the public repo (secret `UPDATES_TOKEN`, Contents read/write on that repo only). It refuses while the public key is still the placeholder or a secret is missing. Pull requests build without update files (`tauri.ci.conf.json`).
- **App:** Rust `updates.rs`: `update_check` (check + download, keeps it), `update_install` (runs the installer, NSIS passive: a small progress window; Windows closes the app and the installer starts it again). The page: `state/updates.svelte.ts` (status, the schedule), Restart = `backupToday(fresh)` + `flushUsage()` + `update_install`. The page never sees a URL or a file.
- **Data:** the installer only replaces `D:\Dashboard\App`; the journal, backups and reports are untouched (and backed up first).

## After the independent review (14 Dec)
- Restart installs only after a fresh backup: it waits for a daily backup still running, and refuses (nothing installs) if the backup fails or a change is still "Not saved" after one more try.
- A downloaded update keeps its Restart button while a later check runs or fails.
- A failed install says "Couldn't update: <reason>" and keeps the download, so Restart can be tried again.
- The release checks the updates repo and its token before publishing anything, so a missing secret never leaves a release without its update. The updates repo must have a first commit (a README).

## Words on screen
- Toast: **Version 1.14.1 is ready** · **Restart**
- Settings → This PC → **Updates** · small **Version 1.14.0 · checks at start and every 6 hours; a backup is made before it installs** · one of **Up to date** · **Checking…** · **1.14.1 is ready** + **Restart to update** · **Updating…** · **Couldn't check: <reason>** · **Couldn't update: <reason>** (with Restart to update again) · button **Check now**.

## Out of scope
Release notes shown in the app; choosing a channel (beta); updating without asking; macOS/Linux.

## How it's checked
- `npm run check`, flows (no change in the browser: the row shows "Check now" disabled), `cargo test`, clippy; the capabilities test (two new commands).
- Release: the workflow's `latest.json` step tested locally with a dummy signature.
- **Windows, once** (`08` → Auto-update): install 1.14.0 by hand; release any later version (1.14.1); within 6 hours, or at once with **Check now**: "1.14.1 is ready", **Restart to update** → a small installer window, the app comes back as 1.14.1, today's backup has a new time, the journal is as it was.
