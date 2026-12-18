// The one door for every action. A click, a key, the Undo toast and (later)
// the AI assistant all call run('entry.done', {...}). Nothing changes a file
// any other way.

import type { Storage } from '../../platform/storage';
import type { LogNote } from '../activity';
import type { Entry } from '../model';

/** What a command may use. */
export interface Ctx {
  /** The whole vault. Commands go through `tracked` so they can be undone. */
  files: Storage;
  now(): Date;
  /** The journal date of today (the day starts at 04:00, not at midnight). */
  today(): string;
  /** Tells the app which files a command changed, so the screen updates at once. */
  changed(paths: string[]): Promise<void> | void;
}

export interface Result {
  /** How to take the action back. Missing = nothing to undo. */
  undo?: () => Promise<void>;
  /** Shown as a toast, with an Undo button when `undo` exists. */
  toast?: string;
  /** What "Undone: …" says, when the toast is a message rather than "verb · item"
   *  ("Day closed" for "✓ Day closed · tomorrow is ready. Good night."). */
  undoName?: string;
  /** What the action log says about it (core/activity.ts), when the command knows best. */
  log?: LogNote;
}

/** What `Command.log` may look at, after the command ran. */
export interface LogLook {
  result: Result;
  today: string;
  /** The line as it is now. */
  find(place: string, id: string): Promise<Entry | undefined>;
}

export interface Command<P = any> {
  /** "entry.done": thing.verb */
  name: string;
  /** "Mark done": for the shortcuts list, and later for the assistant. */
  title: string;
  run(ctx: Ctx, params: P): Promise<Result>;
  /** Describes a run for the action log. Missing (and no `result.log`): the log shows the title. */
  log?(params: P, look: LogLook): Promise<LogNote | undefined> | LogNote | undefined;
}

export interface Registry {
  add(command: Command): void;
  /** `meta`: how and where it was asked for, handed to `afterRun` for the event log (G7). */
  run(name: string, params?: unknown, meta?: unknown): Promise<Result>;
  list(): Command[];
}

/** `afterRun` is where the app hooks in Undo, the toast and the history file. */
export function createRegistry(
  ctx: Ctx,
  afterRun?: (command: Command, params: unknown, result: Result, meta?: unknown) => void,
): Registry {
  const commands = new Map<string, Command>();
  return {
    add(command) {
      if (commands.has(command.name)) throw new Error(`Command exists already: ${command.name}`);
      commands.set(command.name, command);
    },
    async run(name, params, meta) {
      const command = commands.get(name);
      if (!command) throw new Error(`Unknown command: ${name}`);
      const result = await command.run(ctx, params);
      afterRun?.(command, params, result, meta);
      return result;
    },
    list: () => [...commands.values()],
  };
}
