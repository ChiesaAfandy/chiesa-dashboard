// Joins the one list of actions (core/commandList.ts) from the app as it is now: the core's own
// actions (its Tools entry, features/tools/tools.ts), every loaded module's actions (`api.actions.add`),
// and every page of every module. It never writes a module's action (foundation B4.3).
// Read it inside a $derived (it follows overlay mode, what's open and which modules are on).

import { isItemAction, ITEM_KINDS, type AnyItemAction, type AppAction, type Command, type ItemKind } from '../../core/commandList';
import type { Pointed } from '../../ui/contextItems';
import type { LoadedModule } from '../../core/modules';
import { loaded, pageCtx } from '../../boot.svelte';

/** The core's Tools entry first, then the modules in their order. */
const inOrder = (): LoadedModule[] => [...loaded.modules].sort((a, b) => Number(b.def.id === 'tools') - Number(a.def.id === 'tools'));

/** Is any of this module's levels open (a sheet, a panel or its full page)? */
export function moduleOpen(module: string): boolean {
  const view = pageCtx.view;
  return Object.values(view.lanes).some((l) => l.quick?.split(':')[0] === module || l.panel?.module === module) || view.book?.module === module;
}

/** Shown now: its role is filled, its `when` holds, and an `open` action's module is open. */
function shows(module: LoadedModule, action: AppAction, open = moduleOpen(module.def.id)): boolean {
  if (action.needs && !pageCtx.role(action.needs)) return false;
  if (action.when && !action.when()) return false;
  return action.where === 'anywhere' || open;
}

const asCommand = (module: LoadedModule, a: AppAction): Command => ({
  id: a.id, name: a.name, icon: a.icon, keys: a.keys, group: a.group, menu: a.menu, first: a.first, words: a.words, on: a.on,
  module: module.def.id === 'tools' ? undefined : { id: module.def.id, name: module.def.name },
  run: (full) => a.run(full),
});

export function commands(): Command[] {
  const ctx = pageCtx;
  const list: Command[] = [];
  for (const module of inOrder()) {
    const open = moduleOpen(module.def.id);
    for (const a of module.actions) if (!isItemAction(a) && shows(module, a, open)) list.push(asCommand(module, a));
  }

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

/** One of an item's actions, read for that item now. */
export interface ItemEntry {
  id: string;
  icon: string;
  label: string;
  keys?: string;
  menu?: number;
  run: () => void;
}

/** Every loaded module's actions on this kind, in module order. */
export function actionsOn(kind: ItemKind): Array<{ module: LoadedModule; action: AnyItemAction }> {
  return inOrder().flatMap((module) => module.actions.filter(isItemAction).filter((a) => a.where.on === kind).map((action) => ({ module, action })));
}

/** What can be done to the pointed (or selected) item now: its kind's actions whose `when` holds, in `menu` order. */
export function itemEntries(what: Pointed | null): ItemEntry[] {
  if (!what || !(what.kind in ITEM_KINDS)) return [];
  const item = what.item as never;
  return actionsOn(what.kind as ItemKind)
    .filter(({ action }) => (!action.needs || !!pageCtx.role(action.needs)) && (!action.when || (action.when as (i: unknown) => boolean)(item)))
    .map(({ action }) => {
      const read = (v: string | ((i: never) => string)) => (typeof v === 'function' ? v(item) : v);
      return { id: action.id, icon: read(action.icon), label: read(action.name), keys: action.keys, menu: action.menu, run: () => (action.run as (i: unknown) => void)(item) };
    })
    .sort((a, b) => (a.menu ?? 0) - (b.menu ?? 0));
}

/** An item's entries with a line where the `menu` place jumps by 5 or more (as the quick menu). */
export const withLines = (entries: ItemEntry[]): Array<ItemEntry | 'line'> =>
  entries.flatMap((e, i) => (i > 0 && (e.menu ?? 0) - (entries[i - 1].menu ?? 0) >= 5 ? ['line' as const, e] : [e]));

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
  return loaded.modules.filter((m) => m.def.id !== 'tools' && m.actions.length).map((module) => {
    const open = moduleOpen(module.def.id);
    const rows = module.actions.filter((a): a is AppAction => !isItemAction(a)).map((a): HelpRow => ({
      id: a.id, keys: a.keys, name: a.name, tryIt: shows(module, a, open) ? () => a.run() : undefined,
    }));
    const kinds = (Object.keys(ITEM_KINDS) as ItemKind[]).map((kind) => ({
      name: ITEM_KINDS[kind].name,
      rows: module.actions.filter(isItemAction).filter((a) => a.where.on === kind).sort((a, b) => (a.menu ?? 0) - (b.menu ?? 0))
        .map((a): HelpRow => ({ id: a.id, keys: a.keys, name: a.label ?? (typeof a.name === 'string' ? a.name : a.id) })),
    })).filter((k) => k.rows.length);
    return { id: module.def.id, name: module.def.name, rows, kinds };
  });
}

/** Search's first rows, before you type: the actions with a `first` place, in order. */
export const firstRows = (list: Command[]): Command[] => list.filter((c) => c.first !== undefined).sort((a, b) => a.first! - b.first!);

/** The quick menu: commands with a `menu` place, in order; a jump of 5 or more draws a line. */
export function menuItems(list: Command[]): Array<Command | 'line'> {
  const items = list.filter((c) => c.menu !== undefined).sort((a, b) => a.menu! - b.menu!);
  return items.flatMap((c, i) => (i > 0 && c.menu! - items[i - 1].menu! >= 5 ? ['line' as const, c] : [c]));
}
