// The modules that are on (foundation B1.4, B3): the loaded list, finding a page, the roles board, and the
// modules' background jobs. A service: it never imports the shell, so the PageContext the jobs need is handed
// over at start (`useContext`), not imported (B1.1).
import { createRoleBoard } from '../core/roles';
import type { LoadedModule, PageContext } from '../core/modules';
import { report } from './ui.svelte';
import { settings } from './settings.svelte';

/** The modules that are switched on, with their pages and rituals. Filled at start. */
export const loaded: { modules: LoadedModule[]; refused: string[] } = $state({ modules: [], refused: [] });

/** Where modules help each other: the roles (foundation B3, core/roles.ts). Asked each time, so it follows
 *  the modules that are on and the "Used for…" choices in Settings. */
export const board = createRoleBoard(
  () => loaded.modules.map((m) => ({ id: m.def.id, name: m.def.name, colour: m.def.colour ?? 'var(--accent-sky)', fills: m.fills })),
  () => settings.roles,
);

/**
 * Finds a page: in the module itself, or in a module that joins its shelf
 * (Focus joins "tools"). Undefined when it is not there (its module is off).
 */
export function findPage(moduleId: string, pageId: string) {
  for (const module of loaded.modules) {
    if (module.def.id !== moduleId && module.def.menu !== moduleId) continue;
    const page = module.pages.find((p) => p.id === pageId);
    if (page) return { module, page };
  }
  return undefined;
}

let ctx: PageContext | undefined;
/** What the background jobs are given: the PageContext, set once at start by the shell. */
export function useContext(context: PageContext): void {
  ctx = context;
}

/**
 * The modules' background jobs (Journal: today's file, the evening state, the close-the-day pop-up).
 * One that fails is reported and the rest still run.
 */
export async function runJobs(): Promise<void> {
  if (!ctx) return;
  for (const job of loaded.modules.flatMap((m) => m.background)) {
    try {
      await job(ctx);
    } catch (error) {
      report(error); // an extra: say so, keep the app running
    }
  }
}

/** The PageContext as handed over at start (the journal service asks it for today's dated items). */
export function context(): PageContext | undefined {
  return ctx;
}
