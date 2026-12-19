// The Focus timer on screen: the rules (core/rules/focus.ts) plus a 1-second
// tick while something runs, saving to localStorage so a restart or a sleep
// picks it up again. When time is up it writes the log line, chimes, and
// tells the app (which opens the done card).

import type { FocusApi } from '../core/modules';
import * as rules from '../core/rules/focus';
import { chime } from '../ui/chime';

const KEY = 'focus';

function load(): rules.FocusState {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? { ...rules.idleFocus(), ...JSON.parse(saved) } : rules.idleFocus();
  } catch {
    return rules.idleFocus();
  }
}

const focus = $state<{ state: rules.FocusState; now: number }>({ state: load(), now: Date.now() });

/**
 * What the app hands in: where the "◷ 25 min focus" line goes (through the roles: under the task in the module
 * it came from, else at the end of the day; neither there, only the action log), and what to do when time is up.
 */
interface Hooks {
  note:
    | {
        /** Writes the line; says where it went (`under`: under a task), or undefined when nowhere. */
        under(item: { date: string; id?: string; module?: string }, text: string, id: string): Promise<{ module: string; under: boolean } | undefined>;
        /** Changes it; 'missing' when the module that has it is off now. */
        edit(item: { date: string; id: string; module?: string; under?: boolean }, text: string): Promise<void | 'missing'>;
      }
    | undefined;
  log(action: string, note: import('../core/activity').LogNote): void;
  today(): string;
  /** Time is up (done card or end of break): show Focus. */
  onFinished(): void;
}
let hooks: Hooks | undefined;
let timer: ReturnType<typeof setInterval> | undefined;

function set(next: rules.FocusState) {
  focus.state = next;
  focus.now = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Not saved: the timer still runs, it just won't survive a restart.
  }
  ticking();
}

/** Ticks once a second only while there is something to count. */
function ticking() {
  const needed = rules.isActive(focus.state);
  if (needed && !timer) timer = setInterval(tick, 1000);
  if (!needed && timer) {
    clearInterval(timer);
    timer = undefined;
  }
}

function tick() {
  focus.now = Date.now();
  if (!rules.isOver(focus.state, focus.now)) return;
  if (focus.state.phase === 'break') {
    set(rules.nextSession(focus.state));
    chime('soft');
    hooks?.onFinished();
  } else {
    void finishSession(focus.state.mark);
  }
}

/** Writes "◷ 25 min focus 18.20–18.45" under the task (or in today's log). */
async function writeLog(s: rules.FocusState, minutes: number, end: number): Promise<rules.FocusState['logged']> {
  if (!hooks || minutes < 1) return undefined;
  const date = s.task?.date ?? hooks.today();
  const id = `f${Math.random().toString(36).slice(2, 7)}`;
  const text = rules.logText(minutes, s.since, end);
  const note = hooks.note;
  const went = note ? await note.under({ date, id: s.task?.id, module: s.task?.module }, text, id) : undefined;
  if (!went) hooks.log('focus', { kind: 'focus', item: s.task?.text, detail: `${minutes} min`, where: date, tag: s.task?.tag, ...(s.task?.id ? { ref: { place: date, id: s.task.id } } : {}), matters: true });
  return { minutes, date, id, text, module: went?.module, under: went?.under };
}

async function finishSession(end: number) {
  const s = focus.state;
  set(rules.finish(s));
  const logged = await writeLog(s, s.minutes, end);
  set({ ...focus.state, logged });
  chime('done');
  hooks?.onFinished();
}

/** Called once by boot, after the commands exist. Catches up on anything that ended while the app was closed. */
export function startFocus(given: Hooks): void {
  hooks = given;
  if (rules.isOver(focus.state, Date.now())) tick();
  ticking();
}

/** The API pages see (PageContext.focus). */
export const focusApi: FocusApi = {
  get state() {
    return focus.state;
  },
  get shown() {
    return rules.shownMs(focus.state, focus.now);
  },
  pick(task) {
    if (focus.state.phase === 'idle') set({ ...focus.state, task });
  },
  start({ mode, minutes, task }) {
    set(rules.start(focus.state, mode, minutes, task, Date.now()));
  },
  pause() {
    set(rules.pause(focus.state, Date.now()));
  },
  resume() {
    set(rules.resume(focus.state, Date.now()));
  },
  stop() {
    const s = focus.state;
    const now = Date.now();
    const worked = rules.workedMinutes(s, now);
    set(rules.stop(s));
    void writeLog(s, worked, now).then((logged) => {
      if (focus.state.phase === 'stopped') set({ ...focus.state, logged });
    });
  },
  addMinutes(minutes) {
    set(rules.addMinutes(focus.state, minutes));
  },
  startBreak() {
    set(rules.startBreak(focus.state, Date.now()));
  },
  again() {
    const next = rules.nextSession(focus.state);
    set(rules.start(next, next.mode, next.minutes, next.task, Date.now()));
  },
  dismiss() {
    const s = focus.state;
    set({ ...rules.idleFocus(), mode: s.mode, minutes: s.mode === 'stopwatch' ? 25 : s.minutes, task: s.task });
  },
  editLogged(minutes) {
    const logged = focus.state.logged;
    if (!logged || !hooks || minutes < 1) return;
    const s = focus.state;
    const text = rules.logText(minutes, s.since, s.since + minutes * 60_000);
    writeLine(logged, text, logged.note);
    set({ ...s, logged: { ...logged, minutes, text } });
  },
  noteLogged(note) {
    const logged = focus.state.logged;
    if (!logged || !hooks) return;
    const clean = note.trim() || undefined;
    writeLine(logged, logged.text ?? `${logged.minutes} min focus`, clean);
    set({ ...focus.state, logged: { ...logged, note: clean } });
  },
};

/** Rewrites the session's line: "25 min focus 18.20–18.45 · outline done". */
function writeLine(logged: NonNullable<rules.FocusState['logged']>, text: string, note?: string) {
  const line = note ? `${text} · ${note}` : text;
  const toLog = () => hooks?.log('focus.edit', { kind: 'edited', item: line, where: logged.date, ref: { place: logged.date, id: logged.id }, matters: false });
  if (hooks?.note) void hooks.note.edit({ date: logged.date, id: logged.id, module: logged.module, under: logged.under }, line).then((r) => r === 'missing' && toLog());
  else toLog();
}
