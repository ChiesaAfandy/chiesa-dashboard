// Moving between pages (foundation B6, C2): open and close, the full page, peeks, the levels and the morph
// between them, linked days, Compact's sheet → full page. These are the PageContext's screen verbs
// (`screen`, put into it by context.svelte.ts) plus what the shell calls directly.
import { tick } from 'svelte';
import type { PageContext } from '../../core/modules';
import { queryOf } from '../../core/search';
import { board, findPage, loaded } from '../../state/modules.svelte';
import { device } from '../../state/settings.svelte';
import { bothOpen, clearLanes, closeModule, setLaneOf, ui } from '../../state/ui.svelte';
import { vault } from '../../state/vault.svelte';
import { settingsJump } from '../tools/settingsJump.svelte';

/** The module that keeps its sheet and smaller levels in Compact: whoever fills "the timer" (today Focus,
 *  until the Focus rebuild redoes its levels, G10). Asked each time, so it follows Settings' "Used for…". */
const keepsSheetInCompact = (module: string) => module === board.role('timer')?.module;

/** Which side of Home a module's widget sits on (its own, or moved in Settings). */
function sideOf(module: string): 'left' | 'right' {
  const widget = loaded.modules.find((m) => m.def.id === module)?.widgets[0];
  return widget ? (device.widgetSides[widget.id] ?? widget.side) : 'left';
}

/**
 * The side of Home a panel covers (docs/foundation.md): a panel always sits
 * on one side and covers that column: its module's widget side (the Calendar
 * right), or the left. Centre tools (Search, Capture) cover nothing.
 */
export function panelSide(panel: { module: string; page: string } | null): 'left' | 'right' | null {
  if (!panel) return null;
  const found = findPage(panel.module, panel.page);
  if (!found) return null;
  if (found.page.place === 'centre') return null;
  if (found.page.frame !== 'own') return 'left';
  return found.module.widgets.length ? sideOf(found.module.def.id) : 'left';
}
// Home's lanes (state/ui.svelte.ts): a peek goes to its module's side, a panel to the side it covers.
setLaneOf((what) => ('quick' in what ? sideOf(what.quick.split(':')[0]) : (panelSide(what.panel) ?? 'left')));

/**
 * Where the open page is (peek, panel or full page), as module + panel page id.
 * With two lanes open, `of` says which module's (the level control asking).
 */
function openPage(of?: string): { module: string; page: string; date?: string } | undefined {
  if (ui.book) {
    const module = loaded.modules.find((m) => m.def.id === ui.book!.module) ?? loaded.modules.find((m) => m.pages.some((p) => p.full && p.id === ui.book!.page));
    return module && { module: module.def.id, page: ui.book.page, date: ui.book.date };
  }
  const lanes = [ui.lanes[ui.recent], ui.lanes[ui.recent === 'left' ? 'right' : 'left']];
  const lane = (of && lanes.find((l) => l.panel?.module === of || l.quick?.split(':')[0] === of)) || lanes[0];
  if (lane.panel) return { module: lane.panel.module, page: lane.panel.page, date: lane.panel.date };
  if (lane.quick) {
    const [module, id] = lane.quick.split(':');
    const peek = loaded.modules.find((m) => m.def.id === module)?.peeks.find((p) => p.id === id);
    return peek && { module, page: peek.panel };
  }
  return undefined;
}

/** The same page at another level: its peek page, its panel, or its full page (or the one it points to). */
function levelTarget(level: 1 | 2 | 3, of?: string): { level: 1 | 2 | 3; module: string; page: string; date?: string } | undefined {
  const at = openPage(of);
  if (!at) return undefined;
  const module = loaded.modules.find((m) => m.def.id === at.module);
  const page = module?.pages.find((p) => p.id === at.page);
  if (!module || !page) return undefined;
  if (level === 1) {
    const peek = module.peeks.find((p) => p.panel === page.id);
    return peek && { level, module: module.def.id, page: peek.id };
  }
  if (level === 2) return page.panel ? { level, module: module.def.id, page: page.id, date: at.date } : undefined;
  const full = page.full ? page : module.pages.find((p) => p.id === page.fullPage && p.full);
  return full && { level, module: module.def.id, page: full.id, date: at.date };
}

/** Opens a module page straight on its full page (Compact on the main monitor: the menu goes to
 *  full pages, Chiesa 2 Dec). False when the page has none (it then opens as usual). */
export function openFullPage(moduleId: string, pageId: string): boolean {
  const module = loaded.modules.find((m) => m.pages.some((p) => p.id === pageId) && (m.def.id === moduleId || m.def.menu === moduleId));
  const page = module?.pages.find((p) => p.id === pageId);
  if (!module || !page) return false;
  const full = page.full ? page : module.pages.find((p) => p.id === page.fullPage && p.full);
  if (!full) return false;
  openFull(full.id, undefined, undefined, module.def.id);
  return true;
}

/** Compact (Chiesa 2 Dec 22.49): a sheet that opens (from the pill, Search, a card) shows as
 *  its full page instead, and closing that comes back to Compact (no sheet to step back to).
 *  False when the sheet's page has no full page. */
export function sheetToFull(): boolean {
  for (const side of [ui.recent, ui.recent === 'left' ? 'right' : 'left'] as const) {
    const lane = ui.lanes[side];
    const module = lane.panel?.module ?? lane.quick?.split(':')[0];
    if (!module || keepsSheetInCompact(module)) continue; // the timer keeps its sheet and panel in Compact
    const target = levelTarget(3, module);
    if (!target) return false;
    openFull(target.page, target.date, undefined, target.module);
    if (ui.book) ui.book = { ...ui.book, back: undefined };
    return true;
  }
  return false;
}

/**
 * Moving between levels (peek ⇄ panel ⇄ full page): the open frame grows or
 * shrinks into the next one (a view transition; frames of one module share the
 * name `level-<module>`). Off with Reduce motion, or where the browser has none.
 */
let morphRunning: { skipTransition(): void } | null = null;
/** A press while a level is still growing or shrinking lands on the page itself (the browser lays the
 *  animation's picture over everything), not on what you see. It finishes the animation at once and
 *  says so, so the press is not taken as a press on empty space (3 Dec: quick clicks closed the
 *  Focus card). */
export function pressDuringMorph(): boolean {
  if (!morphRunning) return false;
  morphRunning.skipTransition();
  morphRunning = null;
  return true;
}

export function morph(change: () => void): void {
  type Transition = { ready: Promise<void>; finished: Promise<void>; skipTransition(): void };
  const doc = document as Document & { startViewTransition?: (update: () => Promise<void>) => Transition };
  if (device.reduceMotion || !doc.startViewTransition) return change();
  const t = doc.startViewTransition(async () => {
    change();
    await tick();
  });
  // A skipped animation (another one running, two frames briefly sharing a name) is not an
  // error: the change itself has happened, only the morph is left out.
  t.ready.catch(() => {});
  morphRunning = t;
  t.finished.catch(() => {}).finally(() => { if (morphRunning === t) morphRunning = null; });
}

const open: PageContext['open'] = (module, page, date) => {
  const found = findPage(module, page);
  if (!found) return; // its module is switched off
  if (found.page.place === 'centre') {
    ui.tool = { module: found.module.def.id, page }; // over the middle, the lanes stay
    ui.menuOpen = false;
    ui.shelf = null;
    return;
  }
  ui.tool = null;
  ui.book = null;
  // Always the page's own module (Focus, not the "tools" shelf it joins), so the level control finds it.
  ui.panel = { module: found.module.def.id, page, date: date && date !== vault.today ? date : undefined };
  ui.ritual = null; // (the panel took its lane; the other lane stays open)
  ui.menuOpen = false;
  ui.shelf = null;
};

function openFull(page: string, date?: string, ritual?: string, module?: string): void {
  ui.tool = null;
  const back = ui.book?.back ?? clearLanes(); // Esc on the full page brings these back
  ui.book = { page, date: date && date !== vault.today ? date : undefined, ritual, module, back };
  ui.ritual = null;
  ui.menuOpen = false;
  ui.shelf = null;
}

const linked: PageContext['linked'] = {
  get day() {
    return ui.linked && bothOpen() ? ui.day : null;
  },
  get on() {
    return ui.linked;
  },
  get applies() {
    return bothOpen();
  },
  pick(date) {
    if (!ui.linked || !bothOpen()) return false;
    ui.day = date === vault.today ? null : date;
    // A panel open on either side follows too (the Journal's Day panel, the Calendar's month).
    for (const side of ['left', 'right'] as const) {
      const panel = ui.lanes[side].panel;
      if (panel) ui.lanes[side].panel = { ...panel, date: ui.day ?? undefined };
    }
    return true;
  },
  toggle() {
    ui.linked = !ui.linked;
    ui.day = null;
  },
};

const level: PageContext['level'] = {
  get current() {
    return ui.book ? 3 : ui.panel ? 2 : ui.quick ? 1 : 0;
  },
  // Compact opens pages full only (sheets would turn straight back into the full page), so no ‹ Smaller there.
  can: (to, of) => { const t = levelTarget(to, of); return !!t && !(ui.view === 'compact' && to < 3 && !keepsSheetInCompact(t.module)); }, // the timer keeps its smaller levels
  go(to, of) {
    const target = levelTarget(to, of);
    if (!target) return;
    morph(() => {
      if (target.level === 1) {
        ui.book = null;
        ui.quick = `${target.module}:${target.page}`; // takes its panel's lane
      } else if (target.level === 2) open(target.module, target.page, target.date);
      else openFull(target.page, target.date, undefined, target.module);
    });
  },
};

/** The PageContext's screen verbs (see PageContext in core/modules.ts). */
export const screen = {
  open,
  openFull,
  level,
  linked,
  sideOf,
  openSettings(section: string) {
    settingsJump.to = section;
    open('tools', 'settings');
  },
  close(module?: string) {
    if (ui.book?.ritual) ui.book = { ...ui.book, ritual: undefined }; // back to the Book's own page
    if (module) closeModule(module);
    else if (ui.tool) ui.tool = null;
    else ui.panel = null;
    ui.ritual = null;
  },
  openDay(date: string) {
    if (linked.pick(date)) return;
    const day = board.role('day-page');
    if (day) day.open(date);
    else board.role('calendar-view')?.open(date);
  },
  ritual(id: string, options: Record<string, unknown> = {}) {
    ui.ritual = { id, ...options };
    clearLanes();
    ui.tool = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  peek(module: string, page?: string, date?: string, highlight?: string) {
    const m = loaded.modules.find((x) => x.def.id === module);
    const first = m?.peeks[0];
    if (!first) return;
    const last = ui.lastPeek[module];
    const key = page ? `${module}:${page}` : last && m.peeks.some((p) => `${module}:${p.id}` === last) ? last : `${module}:${first.id}`;
    ui.sheetDay = { ...ui.sheetDay, [module]: date && date !== vault.today ? date : undefined };
    ui.sheetHighlight = highlight ?? null;
    morph(() => (ui.quick = key));
  },
  search(text: string, options: { archived?: boolean } = {}) {
    return board.roles('search-results').find(queryOf(text, vault.today, options.archived));
  },
  openHit(hit: Parameters<PageContext['openHit']>[0], full = false) {
    if (hit.open) {
      ui.tool = null;
      hit.open();
      return;
    }
    // Its own module opens it (the Journal: its small sheet with the line marked, or the full page).
    const before = ui.book;
    ui.tool = null;
    if (!board.roles('search-results').open(hit, full)) return;
    // A full page it opened marks the line too.
    if (ui.book && ui.book !== before && hit.entry.id && !hit.archived) ui.book = { ...ui.book, highlight: hit.entry.id };
  },
} satisfies Partial<PageContext>;
