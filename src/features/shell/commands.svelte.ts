// Joins the one list of actions (core/commandList.ts) from the app as it is now: the core's own
// actions (its Tools entry, features/tools/tools.ts), every loaded module's actions (`api.actions.add`),
// and every page of every module. It never writes a module's action (foundation B4.3).
// Read it inside a $derived (it follows overlay mode, what's open and which modules are on).

import {
  isItemAction, itemActionsFor, ITEM_KINDS, shownActions, showsNow, withLines,
  type ActionSource, type ActionWorld, type AppAction, type Command, type ItemEntry, type ItemKind,
} from '../../core/commandList';
import type { Pointed } from '../../ui/contextItems';
import { pageCtx } from './context.svelte';
import { loaded } from '../../state/modules.svelte';
import { logRan } from '../../state/commands.svelte';

export type { ItemEntry };
export { withLines };

/** The core's Tools entry first, then the modules in their order. */
function sources(): ActionSource[] {
  return [...loaded.modules]
    .sort((a, b) => Number(b.def.id === 'tools') - Number(a.def.id === 'tools'))
    .map((m) => ({ id: m.def.id, name: m.def.name, actions: m.actions }));
}

/** Is any of this module's levels open (a sheet, a panel or its full page)? Read from the core's view state. */
export function moduleOpen(module: string): boolean {
  const view = pageCtx.view;
  return Object.values(view.lanes).some((l) => l.quick?.split(':')[0] === module || l.panel?.module === module) || view.book?.module === module;
}

const world: ActionWorld = { filled: (role) => !!pageCtx.role(role), isOpen: moduleOpen };

export function commands(): Command[] {
  const ctx = pageCtx;
  const list: Command[] = shownActions(sources(), world).map(({ source, action: a }) => ({
    id: a.id, name: a.name, icon: a.icon, keys: a.keys, group: a.group, menu: a.menu, first: a.first, words: a.words, on: a.on,
    module: source.id === 'tools' ? undefined : { id: source.id, name: source.name },
    // Every action is logged when it runs (B4.6, G7), with how and where it was asked for.
    run: (full) => { logRan(a.id, source.id === 'tools' ? undefined : source.id); return a.run(full); },
  }));

  // Every page of every module: Enter opens its small sheet (or panel), Shift+Enter its full page.
  for (const module of loaded.modules) {
    if (module.def.id === 'tools') continue;
    for (const page of module.pages) {
      if (page.offShelf) continue;
      const sheet = module.peeks.some((p) => p.id === page.id);
      const full = page.full ? page.id : page.fullPage;
      list.push({
        id: `page:${module.def.id}:${page.id}`, name: `${module.def.name} · ${page.name}`, icon: page.icon, group: 'Pages',
        run: (wantFull) => {
          if (wantFull && full) ctx.openFull(full, undefined, undefined, module.def.id);
          else if (sheet) ctx.peek(module.def.id, page.id);
          else ctx.open(module.def.id, page.id);
        },
      });
    }
  }
  return list;
}

/** What can be done to the pointed (or selected) item now: its kind's actions whose `when` holds, in `menu` order. */
export const itemEntries = (what: Pointed | null): ItemEntry[] => itemActionsFor(sources(), what, world);

/** One row of Help: its key (if any), its name, and how to try it (none when it can't be tried now). */
export interface HelpRow {
  id: string;
  keys?: string;
  name: string;
  tryIt?: () => void;
}
/** One module's group in Help: its own actions, then its actions on each item kind under the kind's name. */
export interface HelpGroup {
  id: string;
  name: string;
  rows: HelpRow[];
  kinds: Array<{ name: string; rows: HelpRow[] }>;
}

/**
 * Help's module groups (spec 2026-12-18-actions, rule 7): one per loaded module, in module order, with all its
 * actions, key or not. `anywhere` ones can be tried; `open` ones only while their module is open; actions on
 * an item are listed under the kind's name with their plain `label`, and can't be clicked (they need an item).
 */
export function helpGroups(): HelpGroup[] {
  return sources().filter((s) => s.id !== 'tools' && s.actions.length).map((source) => {
    const rows = source.actions.filter((a): a is AppAction => !isItemAction(a)).map((a): HelpRow => ({
      id: a.id, keys: a.keys, name: a.name, tryIt: showsNow(source, a, world) ? () => a.run() : undefined,
    }));
    const kinds = (Object.keys(ITEM_KINDS) as ItemKind[]).map((kind) => ({
      name: ITEM_KINDS[kind].name,
      rows: source.actions.filter(isItemAction).filter((a) => a.where.on === kind).sort((a, b) => (a.menu ?? 0) - (b.menu ?? 0))
        .map((a): HelpRow => ({ id: a.id, keys: a.keys, name: a.label ?? (typeof a.name === 'string' ? a.name : a.id) })),
    })).filter((k) => k.rows.length);
    return { id: source.id, name: source.name, rows, kinds };
  });
}

/** Search's first rows, before you type: the actions with a `first` place, in order. */
export const firstRows = (list: Command[]): Command[] => list.filter((c) => c.first !== undefined).sort((a, b) => a.first! - b.first!);

/** The quick menu: commands with a `menu` place, in order; a jump of 5 or more draws a line. */
export const menuItems = (list: Command[]): Array<Command | 'line'> => withLines(list.filter((c) => c.menu !== undefined).sort((a, b) => a.menu! - b.menu!));
