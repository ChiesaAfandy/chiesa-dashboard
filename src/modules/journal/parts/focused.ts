// Focus time on a task: the "◷ 25 min focus 18.20–18.45" lines Focus writes
// under it, added up. Shown on the task's row as "◷ 1 h 15 so far".

import type { Doc } from '../../../core/format/doc';

/** Minutes of focus written under the task with this id on its page. */
export function focusedUnder(doc: Doc | undefined, id: string | undefined): number {
  if (!doc || !id) return 0;
  const at = doc.lines.findIndex((l) => l.entry?.id === id);
  if (at < 0) return 0;
  const indent = doc.lines[at].entry!.indent;
  let minutes = 0;
  for (let i = at + 1; i < doc.lines.length; i++) {
    const entry = doc.lines[i].entry;
    if (!entry) continue;
    if (entry.indent <= indent) break;
    if (entry.mark === 'focus') minutes += Number(/^(\d+) min/.exec(entry.text)?.[1] ?? 0);
  }
  return minutes;
}

/** "◷ 1 h 15 so far", "◷ 25 min so far", or "" for none. */
export function focusedLabel(minutes: number): string {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `◷ ${h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`} so far`;
}
