// The Calendar's own folder in the vault (Calendar/), set when the module
// starts. It only writes exports there: Calendar/Activity/2026-11.md.
import type { ModuleApi } from '../../core/modules';
type Storage = ModuleApi['files'];

let files: Storage | undefined;
export const setCalendarFiles = (storage: Storage) => void (files = storage);

/** Writes the month's activity as Markdown; returns the vault path. */
export async function writeActivity(month: string, markdown: string): Promise<string> {
  if (!files) throw new Error('The Calendar is not started');
  await files.write(`Activity/${month}.md`, markdown);
  return `Calendar/Activity/${month}.md`;
}
