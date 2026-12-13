// Undo for any command. `tracked` hands the command a view of the vault that
// remembers what every file looked like before it was first changed. Undo
// puts those files back, but only if nothing else changed them since (an edit
// in Obsidian, another command); otherwise it refuses and says so.

import type { Storage } from '../../platform/storage';
import { newPlaceText, placeOfPath } from '../places';
import type { Ctx } from './registry';

export async function tracked(
  ctx: Ctx,
  body: (files: Storage) => Promise<void>,
): Promise<(() => Promise<void>) | undefined> {
  const before = new Map<string, string | null>();
  const remember = async (path: string) => {
    if (!before.has(path)) before.set(path, await ctx.files.read(path));
  };

  const files: Storage = {
    read: (path) => ctx.files.read(path),
    seen: (path) => ctx.files.seen?.(path),
    modified: (path) => ctx.files.modified(path),
    list: (folder) => ctx.files.list(folder),
    async write(path, text, base) {
      // Safe saves: the version the command's own read saw, taken before `remember` reads the
      // file again (that read would otherwise make an Obsidian edit in between look seen).
      // Never read: expect no file.
      const against = base !== undefined ? base : ctx.files.seen ? (ctx.files.seen(path) ?? null) : undefined;
      await remember(path);
      await ctx.files.write(path, text, against);
    },
    async append(path, text) {
      await remember(path);
      await ctx.files.append(path, text);
    },
  };

  await body(files);

  const after = new Map<string, string | null>();
  for (const path of before.keys()) after.set(path, await ctx.files.read(path));
  const touched = [...before.keys()].filter((path) => before.get(path) !== after.get(path));
  if (touched.length === 0) return undefined;
  await ctx.changed(touched);

  return async () => {
    for (const path of touched) {
      if ((await ctx.files.read(path)) !== after.get(path)) {
        throw new Error('It was changed again since, so nothing was undone.');
      }
    }
    for (const path of touched) {
      // A file the command created goes back to an empty page of its kind.
      const place = placeOfPath(path);
      await ctx.files.write(path, before.get(path) ?? (place ? newPlaceText(place) : ''));
    }
    await ctx.changed(touched);
  };
}
