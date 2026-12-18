// Changes and the log (foundation B2.4): the command registry every button and key runs through, with Undo,
// and the action log every change lands in. G7 turns this log into the one event log (B2.9).
import { readActions, type LogNote } from '../core/activity';
import { entryCommands } from '../core/commands/entry';
import { moveCommands } from '../core/commands/move';
import { createRegistry, type Command, type Registry, type Result } from '../core/commands/registry';
import { tagCommands } from '../core/commands/tags';
import { findEntry } from '../core/format/doc';
import { readPlace } from '../core/places';
import { journalDate } from '../core/rules/time';
import { deviceName } from '../platform/vault';
import { changed, files } from './journal.svelte';
import { settings } from './settings.svelte';
import { noteResult, report, showToast } from './ui.svelte';
import { vault } from './vault.svelte';

let registry: Registry | undefined;

/** Makes the registry on the journal's files, with the core's own commands (lines in any page, moving, tags).
 *  Modules add theirs in setup. */
export function startCommands(): Registry {
  registry = createRegistry(
    { files: files(), now: () => new Date(), today: () => vault.today || journalDate(new Date(), settings.clock), changed },
    (command, params, result) => {
      noteResult(result);
      if (result.undo || result.log) void writeHistory(command, params, result).catch(report);
    },
  );
  [...entryCommands, ...moveCommands, ...tagCommands].forEach((command) => registry!.add(command));
  return registry;
}

/** Runs a command by name. This is what every button and key calls. */
export async function run(name: string, params?: unknown): Promise<void> {
  if (!registry) return;
  try {
    await registry.run(name, params);
  } catch (error) {
    console.error(error);
    showToast(error instanceof Error ? error.message : String(error));
  }
}

/** Something that happened that isn't a command, into the action log (ctx.log). */
export function logAction(action: string, note: LogNote): void {
  void appendHistory(action, undefined, note).catch(report);
}

/** A month of the action log, read back as sentences (ctx.actions). */
export const readLog = (month: string) =>
  readActions(files(), month, Object.fromEntries((registry?.list() ?? []).map((c) => [c.name, c.title])));

/**
 * The action log: one line per change, one file per device and month
 * (.dashboard/history/2026-11.pc-voqk.jsonl). Every command that changed
 * something lands here; modules add their own actions with ctx.log.
 */
async function writeHistory(command: Command, params: unknown, result: Result): Promise<void> {
  const find = async (place: string, id: string) => findEntry(await readPlace(files(), place), id)?.entry;
  const note = result.log ?? (await command.log?.(params, { result, today: vault.today, find })) ?? { kind: 'other', item: command.title, matters: false };
  await appendHistory(command.name, params, note);
}

async function appendHistory(command: string, params: unknown, log: LogNote): Promise<void> {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const line = JSON.stringify({ at: now.toISOString(), by: 'user', command, params, log });
  await files().append(`.dashboard/history/${month}.${deviceName()}.jsonl`, line + '\n');
}
