// How the app reaches files. Paths are always relative to the vault folder
// and use forward slashes: "Days/2026/2026-11-17.md".
// Two versions exist: real files (storage.tauri.ts) and a pretend one kept
// in memory for tests and for running the UI in a plain browser.

/** A file's version as this app last read or wrote it: a number, or null when there was no file. */
export type Version = number | null;

export interface Storage {
  /** The file's text, or null when there is no such file. Remembers the file's version. */
  read(path: string): Promise<string | null>;
  /**
   * Writes the whole file (safely: temp file first, flushed, then swapped in). Creates folders as needed.
   * Safe saves (audit M1): refused with `ChangedOnDisk` when the file is no longer the version this app
   * last read or wrote (`base` overrides that, for a retry of an older write). Never written over.
   */
  write(path: string, text: string, base?: Version): Promise<void>;
  /** The version this app last read or wrote; undefined when it never has. */
  seen?(path: string): Version | undefined;
  /** Adds text at the end of a file, creating it if needed. */
  append(path: string, text: string): Promise<void>;
  /** When the file last changed (milliseconds), or null when it does not exist. */
  modified(path: string): Promise<number | null>;
  /** File names inside a folder; empty when the folder does not exist. */
  list(folder: string): Promise<string[]>;
}

/** A write was refused: the file changed on disk (Obsidian, a sync) since this app read it. */
export class ChangedOnDisk extends Error {
  constructor(readonly path: string) {
    super(`${path.split('/').pop()} was changed in another app since, so it wasn't written over.`);
    this.name = 'ChangedOnDisk';
  }
}

export const isChangedOnDisk = (error: unknown): error is ChangedOnDisk => error instanceof ChangedOnDisk;

/** Stops a path from climbing out of its folder ("../"). */
export function safePath(path: string): string {
  const clean = path.replace(/\\/g, '/').replace(/^\/+/, '');
  if (clean.split('/').includes('..')) throw new Error(`Path leaves its folder: ${path}`);
  return clean;
}
