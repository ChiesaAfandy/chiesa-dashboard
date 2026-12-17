# 0003 · The core owns the data; modules are views
- 16 Dec 2026 · Accepted · Chiesa

## Context
Chiesa wants modules to work like apps: swap the Journal for a gamified one, the Calendar for one that edits events, without breaking anything.

## Options
Everything to the Journal · everything stays core · the line shared, pages to the Journal · **the core owns the data and its commands; modules are views and behaviours** (picked, after research: plugin architecture; Obsidian keeps plain Markdown as the contract).

## Decision
Lines, the day files, Month, Future, Someday, Routines, Archive and the commands that change them (with Undo) are core contracts. A module's own data stays in its own folder. Modules ship inside the app; no outside plugins.

## Consequences
Foundation B2.1, B2.3, C1.5. A replacement module reads the same files.

## Supersedes
`05` §4 "a module = everything you use, including its engine", for the data

## Sources
R14 §2; Mark Richards' microkernel pattern
