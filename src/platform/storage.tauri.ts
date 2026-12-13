// Real files, through the small Rust commands in src-tauri/src/files.rs. Paths stay
// relative: Rust adds the journal folder and refuses anything outside it.

import { invoke } from '@tauri-apps/api/core';
import { safePath, type Storage } from './storage';

export function tauriStorage(): Storage {
  const full = (path: string) => safePath(path);
  return {
    read: (path) => invoke<string | null>('read_text', { path: full(path) }),
    write: (path, text) => invoke('write_text', { path: full(path), text }),
    append: (path, text) => invoke('append_text', { path: full(path), text }),
    modified: (path) => invoke<number | null>('modified', { path: full(path) }),
    list: (folder) => invoke<string[]>('list_dir', { path: full(folder) }),
  };
}
