// How the app reaches files. Paths are always relative to the vault folder
// and use forward slashes: "Days/2026/2026-11-17.md".
// Two versions exist: real files (storage.tauri.ts) and a pretend one kept
// in memory for tests and for running the UI in a plain browser.

export interface Storage {
  /** The file's text, or null when there is no such file. */
  read(path: string): Promise<string | null>;
  /** Writes the whole file (safely: temp file first, then swapped in). Creates folders as needed. */
  write(path: string, text: string): Promise<void>;
  /** Adds text at the end of a file, creating it if needed. */
  append(path: string, text: string): Promise<void>;
  /** When the file last changed (milliseconds), or null when it does not exist. */
  modified(path: string): Promise<number | null>;
  /** File names inside a folder; empty when the folder does not exist. */
  list(folder: string): Promise<string[]>;
}

/** Stops a path from climbing out of its folder ("../"). */
export function safePath(path: string): string {
  const clean = path.replace(/\\/g, '/').replace(/^\/+/, '');
  if (clean.split('/').includes('..')) throw new Error(`Path leaves its folder: ${path}`);
  return clean;
}
