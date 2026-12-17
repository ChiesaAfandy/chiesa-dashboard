// The Focus timer's rules, without any screen or clock: what state it is in,
// how much time is shown, and what the next state is. Times are milliseconds
// since 1970 (Date.now()), so a timer survives sleep and restarts: it only
// remembers when it ends, never "how many ticks are left".
//
//   idle ──start──▶ running ──(time is up)──▶ done ──break──▶ break ──▶ idle (next session)
//                    │  ▲                       │
//                  pause resume               again / dismiss
//                    ▼  │
//                   paused        Stopwatch: running ──stop──▶ stopped (written to the log)

export type FocusMode = 'pomodoro' | 'timer' | 'stopwatch';
export type FocusPhase = 'idle' | 'running' | 'paused' | 'done' | 'break' | 'stopped';

/** The line Focus works on (a task in a day file). */
export interface FocusTask {
  date: string;
  id?: string;
  text: string;
  tag?: string;
  /** The module it came from ("today's tasks" role): the session's line goes back there. */
  module?: string;
}

export interface FocusState {
  mode: FocusMode;
  phase: FocusPhase;
  /** Planned length in minutes (Pomodoro, Timer), +5 included. */
  minutes: number;
  task?: FocusTask;
  /** When this session first started (the log's "from"). */
  since: number;
  /** Running or break: when it ends. Stopwatch running: when it would have started without pauses. */
  mark: number;
  /** Paused: milliseconds left (countdown) or gone (stopwatch). */
  held: number;
  /** Pomodoro: which session (1–4). */
  session: number;
  /** After done or stopped: what was written, and the line's id (Edit time). */
  /** The line written in the log; `note` is "what got done", added after. */
  logged?: { minutes: number; date: string; id: string; text?: string; note?: string; module?: string; under?: boolean };
}

export const SESSIONS = 4;
export const SHORT_BREAK = 5;
export const LONG_BREAK = 15;
const MINUTE = 60_000;

export const idleFocus = (): FocusState => ({ mode: 'pomodoro', phase: 'idle', minutes: 25, since: 0, mark: 0, held: 0, session: 1 });

/** The break after session `n`: 15 minutes after every 4th, else 5. */
export const breakMinutes = (session: number) => (session % SESSIONS === 0 ? LONG_BREAK : SHORT_BREAK);

const counting = (s: FocusState) => s.mode !== 'stopwatch';

/** Time on the display: left for a countdown or a break, gone for a stopwatch. */
export function shownMs(s: FocusState, now: number): number {
  if (s.phase === 'paused') return s.held;
  if (s.phase === 'break') return Math.max(0, s.mark - now);
  if (s.phase !== 'running') return counting(s) ? s.minutes * MINUTE : 0;
  return counting(s) ? Math.max(0, s.mark - now) : now - s.mark;
}

/** "18:42" for minutes and seconds, "1:05:10" past an hour. */
export function clockText(ms: number): string {
  const total = Math.round(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** True when a countdown or a break has reached zero. */
export const isOver = (s: FocusState, now: number) => (s.phase === 'running' && counting(s) && now >= s.mark) || (s.phase === 'break' && now >= s.mark);

/** Is the timer showing in the clock (anything but idle)? */
export const isActive = (s: FocusState) => s.phase === 'running' || s.phase === 'paused' || s.phase === 'break';

export function start(s: FocusState, mode: FocusMode, minutes: number, task: FocusTask | undefined, now: number): FocusState {
  const session = mode === 'pomodoro' && s.mode === 'pomodoro' && s.task?.id === task?.id ? s.session : 1;
  return { mode, phase: 'running', minutes, task, since: now, mark: mode === 'stopwatch' ? now : now + minutes * MINUTE, held: 0, session };
}

export const pause = (s: FocusState, now: number): FocusState => (s.phase === 'running' ? { ...s, phase: 'paused', held: shownMs(s, now) } : s);

export function resume(s: FocusState, now: number): FocusState {
  if (s.phase !== 'paused') return s;
  return { ...s, phase: 'running', mark: counting(s) ? now + s.held : now - s.held, held: 0 };
}

export function addMinutes(s: FocusState, minutes: number): FocusState {
  if (!counting(s)) return s;
  if (s.phase === 'running') return { ...s, minutes: s.minutes + minutes, mark: s.mark + minutes * MINUTE };
  if (s.phase === 'paused') return { ...s, minutes: s.minutes + minutes, held: s.held + minutes * MINUTE };
  return s;
}

/** Minutes really worked when it stops or ends (pauses not counted), whole minutes. */
export function workedMinutes(s: FocusState, now: number): number {
  if (!counting(s)) return Math.round(shownMs(s, now) / MINUTE);
  return Math.round((s.minutes * MINUTE - shownMs(s, now)) / MINUTE);
}

/** The countdown reached zero: done (the caller writes the log line). */
export const finish = (s: FocusState): FocusState => ({ ...s, phase: 'done' });

/** Stop now: a stopwatch shows its card; a countdown goes back to idle. */
export const stop = (s: FocusState): FocusState => ({ ...s, phase: s.mode === 'stopwatch' ? 'stopped' : 'idle', held: 0 });

export const startBreak = (s: FocusState, now: number): FocusState => ({ ...s, phase: 'break', mark: now + breakMinutes(s.session) * MINUTE });

/** After a break, or "One more": ready for the next session on the same task. */
export const nextSession = (s: FocusState): FocusState => ({ ...s, phase: 'idle', session: (s.session % SESSIONS) + 1, logged: undefined });

/** The log line: "25 min focus 18.20–18.45". */
export function logText(minutes: number, from: number, to: number): string {
  const hm = (ms: number) => {
    const d = new Date(ms);
    return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
  };
  return `${minutes} min focus ${hm(from)}–${hm(to)}`;
}
