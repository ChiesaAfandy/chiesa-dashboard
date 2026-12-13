// Real files, through the small Rust commands in src-tauri/src/files.rs. Paths stay
// relative: Rust adds the journal folder and refuses anything outside it.
// Safe saves: every read and write remembers the file's version; a write sends it
// back, and Rust refuses (instead of writing over) a file that changed since.

import { invoke } from '@tauri-apps/api/core';
import { ChangedOnDisk, safePath, type Storage, type Version } from './storage';

export function tauriStorage(): Storage {
  const full = (path: string) => safePath(path);
  /** path → the version last read or written here. */
  const seen = new Map<string, Version>();
  return {
    async read(path) {
      const clean = full(path);
      const found = await invoke<{ text: string; version: number } | null>('read_text', { path: clean });
      seen.set(clean, found?.version ?? null);
      return found?.text ?? null;
    },
    async write(path, text, base) {
      const clean = full(path);
      // Never read here: expect no file, so an existing one is never written over unseen.
      const expected = base !== undefined ? base : (seen.get(clean) ?? null);
      try {
        seen.set(clean, await invoke<number>('write_text', { path: clean, text, expected }));
      } catch (error) {
        if (String(error).startsWith('changed-on-disk')) throw new ChangedOnDisk(clean);
        throw error;
      }
    },
    async append(path, text) {
      const clean = full(path);
      const done = await invoke<{ before: number | null; after: number }>('append_text', { path: clean, text });
      // Still the version we knew: it's ours now. Otherwise forget it, so the next write reads first.
      if (seen.has(clean) && seen.get(clean) === done.before) seen.set(clean, done.after);
      else seen.delete(clean);
    },
    seen: (path) => seen.get(full(path)),
    modified: (path) => invoke<number | null>('modified', { path: full(path) }),
    list: (folder) => invoke<string[]>('list_dir', { path: full(folder) }),
  };
}
