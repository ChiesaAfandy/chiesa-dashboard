// Tags live in settings.json (name, short, colour), and in the files only as
// "#key". So renaming or recolouring a tag never touches the journal; only
// removing one does: every "#key" line becomes "#me" (Personal), in every
// day file and journal page. Undo puts them all back.

import { parseDoc, serializeDoc } from '../format/doc';
import type { Storage } from '../../platform/storage';
import type { Command } from './registry';
import { tracked } from './track';

/** Every Markdown file of the journal: days, month pages, Future, Someday, Routines, Archive. */
async function journalFiles(files: Storage, today: string): Promise<string[]> {
  const paths: string[] = [];
  for (let year = 2000; year <= Number(today.slice(0, 4)) + 1; year++) {
    for (const name of await files.list(`Days/${year}`)) if (name.endsWith('.md')) paths.push(`Days/${year}/${name}`);
  }
  for (const folder of ['Journal/Months', 'Journal/Archive']) {
    for (const name of await files.list(folder)) if (name.endsWith('.md')) paths.push(`${folder}/${name}`);
  }
  return [...paths, 'Journal/Future.md', 'Journal/Someday.md', 'Journal/Routines.md'];
}

const remove: Command<{ key: string; into?: string }> = {
  name: 'tag.remove',
  title: 'Move a tag’s lines to another tag',
  async run(ctx, { key, into = 'me' }) {
    if (key === into) return {};
    let moved = 0;
    const undo = await tracked(ctx, async (files) => {
      for (const path of await journalFiles(files, ctx.today())) {
        const text = await files.read(path);
        if (text === null || !text.includes(`#${key}`)) continue;
        const doc = parseDoc(text);
        for (const line of doc.lines) {
          if (line.entry?.tag === key) {
            line.entry.tag = into;
            line.dirty = true;
            moved++;
          }
        }
        const after = serializeDoc(doc);
        if (after !== text) await files.write(path, after);
      }
    });
    return { undo, log: { kind: 'settings', item: `Moved the #${key} lines to #${into}`, matters: false }, toast: moved ? `✓ ${moved} ${moved === 1 ? 'line' : 'lines'} moved to ${into === 'me' ? 'Me' : into}` : undefined };
  },
};

export const tagCommands: Command[] = [remove];
