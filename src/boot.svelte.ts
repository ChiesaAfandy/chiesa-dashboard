// Starting the app (foundation B1, G6): finds the journal folder, starts the services in order and shows the
// first screen. Nothing else lives here; each job has its own file (spec 2026-12-19-boot-split):
// state/modules, state/journal, state/commands (services); features/shell/navigate, settingsActions,
// listeners and context (the shell).
import { isTauri } from '@tauri-apps/api/core';
import { loadModules } from './core/modules';
import { addDays, journalDate } from './core/dates/time';
import { pageCtx } from './features/shell/context.svelte';
import { listenToWindows } from './features/shell/listeners';
import { restartToUpdate } from './features/shell/settingsActions';
import { coreTools } from './features/tools/tools';
import { MODULES } from './modules';
import { usePreviewBackups } from './platform/backups';
import { setAlwaysOnTop } from './platform/native';
import { appVersion } from './platform/reports';
import { sampleFiles } from './platform/sample';
import type { Storage } from './platform/storage';
import { memoryStorage } from './platform/storage.memory';
import { tauriStorage } from './platform/storage.tauri';
import { pickPlace, places, type Places } from './platform/vault';
import { startClock } from './state/clock.svelte';
import { startCommands } from './state/commands.svelte';
import { startFocus } from './state/focus.svelte';
import { files, openToday, runBackground, useStorage } from './state/journal.svelte';
import { board, loaded, useContext } from './state/modules.svelte';
import { startPlacement } from './state/placement.svelte';
import { startReminders } from './state/reminders.svelte';
import { safety } from './state/safety.svelte';
import { device, loadSettings, settings } from './state/settings.svelte';
import { report, showToast, ui } from './state/ui.svelte';
import { startUpdateChecks } from './state/updates.svelte';
import { startUsage } from './state/usage.svelte';
import { vault, watchDays } from './state/vault.svelte';

/** The saved journal folder when it can't be found at start-up (moved or renamed); "" otherwise. */
export const vaultCheck: { missing: string } = $state({ missing: '' });

export async function boot(): Promise<void> {
  try {
    await bootSteps();
  } catch (error) {
    report(error);
    ui.stage = 'failed';
  }
}

async function bootSteps(): Promise<void> {
  void startPlacement(); // the Monitor key (Ctrl+Alt+M)
  if (isTauri()) {
    const found = await places();
    const folder = found.vault;
    listenToWindows(pageCtx); // the tray, Hidden, the Compact key, clicks behind, the Capture and Report windows
    if (!folder) {
      ui.stage = 'vault';
      return;
    }
    // Moved or renamed while the app was closed: ask where it is now. Starting anyway would quietly
    // make a new, empty journal at the old path (write_text creates missing folders).
    if (!found.vaultExists) {
      vaultCheck.missing = folder;
      ui.stage = 'vault';
      return;
    }
    use(found);
    await start(tauriStorage());
  } else {
    // Plain browser: pretend files, with a sample day.
    const memory = memoryStorage(sampleFiles(journalDate(new Date())));
    // The browser preview only: lets the visual checks read what the app wrote.
    if (import.meta.env.DEV) (window as unknown as { __files: Map<string, string> }).__files = memory.files;
    // …and set up the red "Not saved" chip (scenes not-saved, not-saved-changed).
    if (import.meta.env.DEV) (window as unknown as { __safety: typeof safety }).__safety = safety;
    const today = journalDate(new Date());
    usePreviewBackups(memory, today, addDays(today, -1)); // Settings → Restore… has something to show
    await start(memory);
  }
}

function use(found: Places): void {
  safety.vault = found.vault ?? '';
  safety.backupFolder = found.backups ?? '';
}

/** First launch: called by the "Choose folder" button. */
let choosing = false;
export async function chooseVault(): Promise<void> {
  if (choosing) return; // a double click opens one picker and starts once
  choosing = true;
  const found = await pickPlace('vault').finally(() => (choosing = false));
  if (!found?.vault) return;
  use(found);
  try {
    await start(tauriStorage());
  } catch (error) {
    report(error);
    ui.stage = 'failed';
  }
}

async function start(chosen: Storage): Promise<void> {
  useStorage(chosen);
  ui.starting = 'reading settings.json';
  ui.welcome = await loadSettings(files());
  // Browser only, for trying things: ?off=journal starts with that module switched off.
  if (!isTauri()) for (const id of new URLSearchParams(location.search).getAll('off')) settings.modules[id] = false;

  const registry = startCommands(); // the core's own commands; modules add theirs in setup
  ui.starting = 'loading modules';
  useContext(pageCtx); // the modules' background jobs get it (state/modules)
  const modules = loadModules(MODULES, settings.modules, {
    storage: files(), registry, ctx: pageCtx,
    // Written for a newer roles contract (B3.4): not loaded, noted in the action log.
    refused: (def) => {
      loaded.refused.push(def.id);
      pageCtx.log('module.refused', { kind: 'other', item: def.name, detail: `contract ${def.contract}`, matters: false });
    },
  });
  // The core's Tools entry (Capture, Search, Settings) sits among them, after the first two.
  loaded.modules = [...modules.slice(0, 2), coreTools(pageCtx), ...modules.slice(2)];

  ui.starting = "opening today's page";
  await openToday();
  startClock();
  startReminders();
  void setAlwaysOnTop(device.alwaysOnTop);
  startFocus({
    // Asked each time: the Journal may be off (then only the action log keeps it).
    // A session with a task: its line goes under the task, in the module the task came from ("today's tasks");
    // without one, at the end of the day ("the day page"). Neither there: only the action log keeps it.
    get note() {
      const tasks = board.fillers('todays-tasks');
      const day = board.role('day-page');
      if (!tasks.length && !day) return undefined;
      return {
        async under(item: { date: string; id?: string; module?: string }, text: string, id: string) {
          const owner = item.id ? tasks.find((t) => t.module === item.module) ?? (item.module ? undefined : tasks[0]) : undefined;
          if (owner && item.id) {
            await owner.impl.noteUnder({ date: item.date, id: item.id }, text, id);
            return { module: owner.module, under: true };
          }
          if (!day) return undefined;
          await day.addLine(item.date, text, id);
          return { module: day.module, under: false };
        },
        async edit(item: { date: string; id: string; module?: string; under?: boolean }, text: string) {
          if (item.under) {
            const owner = tasks.find((t) => t.module === item.module) ?? (item.module ? undefined : tasks[0]);
            if (owner) return void (await owner.impl.editNote(item, text));
          } else if (day && (!item.module || day.module === item.module)) return void (await day.editLine(item.date, item.id, text));
          return 'missing' as const;
        },
      };
    },
    log: (action, note) => pageCtx.log(action, note),
    today: () => vault.today,
    // Time is up: show Focus (its done card), unless the Book or a ritual is on screen.
    onFinished: () => {
      if (!ui.book && !ui.ritual) board.role('timer')?.show();
    },
  });
  watchDays(files(), () => void runBackground());
  setInterval(() => void runBackground(), 15_000);
  ui.stage = 'ready';
  // The view log (what was on screen; spec 2026-12-13): the plain storage, so a failed write never shows.
  startUsage(chosen, await appVersion().catch(() => 'unknown'));
  // Auto-update: a newer version waits downloaded; Restart makes a backup first (spec 2026-12-14).
  startUpdateChecks((version) => showToast(`Version ${version} is ready`, undefined, { label: 'Restart', run: () => void restartToUpdate() }));
}

// The app wires itself together at start (boot sets the lane rule in ui, modules
// register once). Swapping one of these in place while running would leave the
// halves pointing at different copies, so a change here reloads the page instead.
import.meta.hot?.accept(() => location.reload());
