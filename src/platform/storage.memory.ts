// A pretend file system kept in memory. Used by the tests, and when the UI
// runs in a plain browser (npm run dev) where there are no real files.

import { safePath, type Storage } from './storage';

export function memoryStorage(files: Record<string, string> = {}): Storage & { files: Map<string, string> } {
  const store = new Map(Object.entries(files));
  const changed = new Map<string, number>();
  let tick = 1;
  const touch = (path: string) => changed.set(path, tick++);
  for (const path of store.keys()) touch(path);

  return {
    files: store,
    async read(path) {
      return store.get(safePath(path)) ?? null;
    },
    async write(path, text) {
      store.set(safePath(path), text);
      touch(safePath(path));
    },
    async append(path, text) {
      const clean = safePath(path);
      store.set(clean, (store.get(clean) ?? '') + text);
      touch(clean);
    },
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
