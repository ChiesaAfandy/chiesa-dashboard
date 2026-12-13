# Project history (before 13 Dec 2026)

Until 13 Dec 2026 only `app/` was in git; the docs, plans, reviews and tools lived beside it and were saved only as snapshot tarballs.
This branch rebuilds that history so the tarballs could be deleted:

- One commit per snapshot (17 Nov to 9 Dec), dated to the snapshot, holding the project-level text (docs, tools, notes) at that moment.
- `from-packages/`: text found only in old delivery packages and loose files (in-between versions of docs, build logs, delivery manifests).
- `MANIFEST.csv`: every file of every tarball and package, with its SHA-256 and where it is now: kept in the project, in git on `main`, on this branch, or copied to `archive/history-binaries/` (images, outside git).

The code's own history is on `main` (it has been in git since 17 Nov).
