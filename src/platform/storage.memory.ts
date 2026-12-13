// A pretend file system kept in memory. Used by the tests, and when the UI
// runs in a plain browser (npm run dev) where there are no real files.

import { ChangedOnDisk, safePath, type Storage, type Version } from './storage';

// It keeps versions like the real one (safe saves): `edit` stands in for another app.
export function memoryStorage(
  files: Record<string, string> = {},
): Storage & { files: Map<string, string>; edit(path: string, text: string): void } {
  const store = new Map(Object.entries(files));
  const changed = new Map<string, number>();
  const seen = new Map<string, Version>();
  let tick = 1;
  const touch = (path: string) => changed.set(path, tick++);
  for (const path of store.keys()) touch(path);

  return {
    files: store,
    /** Another app (Obsidian) changes a file. */
    edit(path, text) {
      store.set(safePath(path), text);
      touch(safePath(path));
    },
    async read(path) {
      const clean = safePath(path);
      seen.set(clean, changed.get(clean) ?? null);
      return store.get(clean) ?? null;
    },
    async write(path, text, base) {
      const clean = safePath(path);
      const expected = base !== undefined ? base : (seen.get(clean) ?? null);
      if ((store.has(clean) ? changed.get(clean)! : null) !== expected) throw new ChangedOnDisk(clean);
      store.set(clean, text);
      touch(clean);
      seen.set(clean, changed.get(clean)!);
    },
    async append(path, text) {
      const clean = safePath(path);
      const before = store.has(clean) ? changed.get(clean)! : null;
      store.set(clean, (store.get(clean) ?? '') + text);
      touch(clean);
      if (seen.has(clean) && seen.get(clean) === before) seen.set(clean, changed.get(clean)!);
      else seen.delete(clean);
    },
    seen: (path) => seen.get(safePath(path)),
    async modified(path) {
      return changed.get(safePath(path)) ?? null;
    },
    async list(folder) {
      const prefix = safePath(folder).replace(/\/?$/, '/');
      return [...store.keys()]
        .filter((path) => path.startsWith(prefix) && !path.slice(prefix.length).includes('/'))
        .map((path) => path.slice(prefix.length));
    },
  };
}
