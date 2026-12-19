// Changes and the log (foundation B2.4, B4.6): the command registry every button and key runs through, with Undo,
// and every action into the one event log (B2.9, G7): what ran, how and where, which line by its ID, never its words.
import { readActions, type LogNote } from '../core/activity';
import { entryCommands } from '../core/commands/entry';
import { moveCommands } from '../core/commands/move';
import { createRegistry, type Command, type Registry, type Result } from '../core/commands/registry';
import { tagCommands } from '../core/commands/tags';
import { findEntry } from '../core/format/doc';
import { readPlace } from '../core/places';
import { journalDate } from '../core/dates/time';
import { ranEvent, whereNow, type AppEvent, type How, type Where } from '../core/rules';
import { howNow, record } from './events.svelte';
import { screen } from './usage.svelte';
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
    (command, params, result, meta) => {
      const asked = (meta as Asked | undefined) ?? asking();
      if (result.undo) {
        // Undo is logged too, as the same action with result `undone` (wrapped before the undo stack and toast keep it).
        const undo = result.undo;
        result.undo = async () => { await undo(); record({ event: 'ran', action: command.name, result: 'undone', how: howNow(), where: whereNow(screen()) }); };
      }
      noteResult(result);
      void logRun(command, params, result, asked).catch(report);
    },
  );
  [...entryCommands, ...moveCommands, ...tagCommands].forEach((command) => registry!.add(command));
  return registry;
}

/** Runs a command by name. This is what every button and key calls. */
export async function run(name: string, params?: unknown): Promise<void> {
  if (!registry) return;
  const asked = asking();
  try {
    await registry.run(name, params, asked);
  } catch (error) {
    console.error(error);
    record({ event: 'error', action: name, result: 'error', ...asked });
    showToast(error instanceof Error ? error.message : String(error));
  }
}

type Asked = { how: How; where: Where };
/** How and where an action is asked for, read when it starts (the screen may change while it runs). */
const asking = (): Asked => ({ how: howNow(), where: whereNow(screen()) });

/** An action that isn't a command (an action list entry, ctx.log) ran: into the event log. */
export function logRan(action: string, module?: string, note?: LogNote): void {
  record(ranEvent(action, undefined, note, { ...asking(), ...(module ? { module } : {}) }));
}

/** Something that happened that isn't a command, into the action log (ctx.log). */
export function logAction(action: string, note: LogNote): void {
  logRan(action, undefined, note);
}

/** A month of the action log, read back as sentences (ctx.actions). */
export const readLog = (month: string) =>
  readActions(files(), month, Object.fromEntries((registry?.list() ?? []).map((c) => [c.name, c.title])));

/** A command ran: its own log note (Command.log) gives the kind and the line; the event keeps only what's safe. */
async function logRun(command: Command, params: unknown, result: Result, asked: Asked): Promise<void> {
  const find = async (place: string, id: string) => findEntry(await readPlace(files(), place), id)?.entry;
  // A command that changed nothing (no Undo, no log note) still writes its `ran`, without a kind: Activity and the
  // report's changes skip it, as the action log did.
  const note = result.log ?? (await command.log?.(params, { result, today: vault.today, find })) ?? (result.undo ? { kind: 'other' as const, matters: false } : undefined);
  const event: AppEvent = ranEvent(command.name, params, note, asked);
  record(event);
}
