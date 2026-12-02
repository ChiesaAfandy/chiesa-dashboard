import type { ThemeChoice } from './rules/theme';
// The words the whole app uses for journal content.
// One Entry = one list line in a Markdown file (see 12-architecture.md §3.2).

import type { DayClock } from './rules/time';

export type Mark = 'task' | 'event' | 'note' | 'mood' | 'focus';

/** Only tasks really use this; everything else stays 'open'. */
export type State = 'open' | 'done' | 'moved' | 'scheduled' | 'cancelled';

export interface Entry {
  mark: Mark;
  state: State;
  text: string;
  /** How far the line is indented (focus lines sit under their task; notes and moods can sit under a line). */
  indent: number;
  /** Tasks: one of the Top 3, written `- [ ] * text` (the bullet-journal priority sign). The line keeps its place. */
  top?: boolean;
  /** Its place among the priorities (1 = the day's success), `*2` in the file (1.2.0). */
  rank?: number;
  /** The `^abc123` at the end of the line. Missing on hand-written lines until the app saves the file. */
  id?: string;
  /** Tag key without the #, e.g. "wo". */
  tag?: string;
  /** Events: "19.00". */
  time?: string;
  endTime?: string;
  /** `@17.40`: when it was written or finished. */
  loggedAt?: string;
  /** Minutes before an event to remind. */
  remind?: number;
  /** How many times this task has been moved so far. */
  moved?: number;
  /** Where it went: a date ("2026-11-18"), a month ("2026-12") or "Someday". */
  link?: string;
  /** Routines only: "daily", "4w" (4 times a week), "mon,wed,fri" or "whenever". */
  rhythm?: string;
  /** Archived lines only: the day it came from, and when it was archived. */
  from?: string;
  archivedAt?: string;
}

export type Mood = 'drained' | 'low' | 'okay' | 'good' | 'great';
export const MOODS: Mood[] = ['drained', 'low', 'okay', 'good', 'great'];

export interface Tag {
  key: string;
  short: string;
  name: string;
  color: string;
}

export const DEFAULT_TAGS: Tag[] = [
  { key: 'fx', short: 'FX', name: 'FXMedia', color: '#2F80C9' },
  { key: 'wo', short: 'Wo', name: 'Wedding organizer', color: '#C9772E' },
  { key: 'tm', short: 'Tm', name: 'Tomodachi', color: '#2E9E6B' },
  { key: 'fnb', short: 'Fnb', name: 'Food business', color: '#B8456E' },
  { key: 'me', short: 'Me', name: 'Personal', color: '#6A6C8C' },
];

/** Reminders: minutes before a timed event (0 = off), and the close-the-day pop-up. */
export interface ReminderSettings {
  before: number;
  closeDay: boolean;
  /** Little reminders ("Drink some water") the chip beside the clock rolls out. */
  nudges: string[];
  /** How often one rolls out over the chip, in minutes (0 = only when the chip has nothing else). */
  nudgeEvery: number;
}

/** What is in .dashboard/settings.json (shared by every device). */
export interface Settings {
  name: string;
  /** Module id → switched on? A module that is not listed is on. */
  modules: Record<string, boolean>;
  tags: Tag[];
  clock: DayClock;
  /** One of these is shown each day, in turn. */
  intentions: string[];
  reminders: ReminderSettings;
  focus: FocusSettings;
}

export interface FocusSettings {
  /** Sessions a day: the Focus card's diamonds fill up to it. */
  goal: number;
  /** A little reminder (Settings → Notifications) on each break. */
  breakNudges: boolean;
}

/** Choices that belong to this PC only (kept in the app, not in the vault). */
export interface DevicePrefs {
  overlay: boolean;
  alwaysOnTop: boolean;
  reduceMotion: boolean;
  /** Where the daily backup zips go. Empty = next to the vault ("Dashboard backups"). */
  backupFolder: string;
  /** Home layout: widget id → side, when moved from where its module puts it. */
  widgetSides: Record<string, 'left' | 'right'>;
  /** Where reports go (Ctrl+Alt+/). Empty = the project's feedback folder, or next to the vault. */
  reportsFolder: string;
  /** Overlay mode: two clicks on the app behind step into Compact for this many seconds after
   *  the last one (0 = off, -1 = until you come back). */
  fadeBehind: number;
  /** Full or Compact, as last chosen (the Compact and Full keys, Home); 'quiet' = Compact before 1.5.1 (core/rules/view.ts). */
  view?: 'full' | 'compact' | 'quiet';
  /** A dashboard at rest goes Compact on the main monitor, and back on the side one (unset = on). */
  compactOnMain?: boolean;
  /** Settings → Theme (core/rules/theme.ts). */
  theme: ThemeChoice;
}
