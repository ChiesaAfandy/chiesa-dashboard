// The surface model (docs/00-compass.md §3): every thing that opens on screen is
// one of four kinds, and the kind alone decides how it closes.
//
//   light   closes on any press outside it (the press still does its job), on Esc
//           when on top, and on a click through to the app behind (overlay mode).
//           Peeks and panels (compact and expanded sheets), centre tools (Search,
//           Capture, Shortcuts), the add line, the menu. While you are typing in one
//           (a field with text in it, or [data-draft]) it is kept, so nothing typed is lost.
//   pinned  stays until closed on purpose (✕, or Esc when on top). The Focus card (since
//           22 Nov: before that only its ✕ closed it); later a movable sheet. A pinned card
//           (the Focus card) also closes on a click on the app behind or on empty space
//           (Chiesa 2 Dec 22.47), never on a press on the dashboard's own things.
//   modal   above everything until finished or cancelled. Rituals, Welcome.
//   page    the full page; Esc goes back to what was open before.
//
// Pure functions, no Svelte: state/ui.svelte.ts feeds them, tests/surfaces.test.ts checks them.

export type Kind = 'light' | 'pinned' | 'modal' | 'page';
export type Side = 'left' | 'right';
/** welcome · adding · ritual · tool · peek:left · panel:left · peek:right · panel:right · book · shelf · menu */
export type SurfaceId = string;
export type Surface = { id: SurfaceId; kind: Kind; module?: string };

/** The parts of the screen state the model reads. */
export interface Screen {
  welcome: boolean;
  adding: boolean;
  ritual: unknown;
  tool: null | { module: string; page: string };
  lanes: Record<Side, { quick: string | null; panel: null | { module: string } }>;
  recent: Side;
  book: unknown;
  menuOpen: boolean;
  shelf: string | null;
  /** Cards opened on demand that stay while you work (the Focus card): `card:<name>`. */
  pinned?: string[];
}

const other = (side: Side): Side => (side === 'left' ? 'right' : 'left');

/** Everything open, top first (the order Esc closes them in). */
export function openSurfaces(s: Screen, toolKind: (tool: { module: string; page: string }) => Kind = () => 'light'): Surface[] {
  const open: Surface[] = [];
  if (s.welcome) open.push({ id: 'welcome', kind: 'modal' });
  if (s.adding) open.push({ id: 'adding', kind: 'light', module: 'journal' });
  if (s.ritual) open.push({ id: 'ritual', kind: 'modal' });
  if (s.tool) open.push({ id: 'tool', kind: toolKind(s.tool), module: s.tool.module });
  for (const side of [s.recent, other(s.recent)]) {
    const lane = s.lanes[side];
    if (lane.quick) open.push({ id: `peek:${side}`, kind: 'light', module: lane.quick.split(':')[0] });
    if (lane.panel) open.push({ id: `panel:${side}`, kind: 'light', module: lane.panel.module });
  }
  for (const name of s.pinned ?? []) open.push({ id: `card:${name}`, kind: 'pinned', module: name });
  if (s.book) open.push({ id: 'book', kind: 'page' });
  if (s.shelf) open.push({ id: 'shelf', kind: 'light' });
  if (s.menuOpen) open.push({ id: 'menu', kind: 'light' });
  return open;
}

/**
 * A press somewhere: which light surfaces close. `inside` = the surfaces the press
 * landed in, `modules` = the modules whose card (the thing that opened it) it landed on.
 * - Nothing closes under a modal (it has to be finished first).
 * - A surface you are typing in (`busy`) is kept.
 * - A press inside a surface keeps it and everything under it.
 * - The two sides are peers: a press in one side's peek or panel keeps the other side
 *   (so the linked day keeps working); it still closes what floats over them (a tool, the menu).
 * - The menu (dock shelf) closes on any press outside the dock.
 * - A press on a card closes the light things on that card's side (it is about to replace
 *   them); the other side stays. A press on empty space or on the app behind closes every light thing.
 * - `bare`: the press landed on empty space or the app behind: pinned cards close too.
 */
export function pressCloses(open: Surface[], inside: Set<SurfaceId>, modules: Set<string> = new Set(), sides: Set<Side> = new Set(), busy: Set<SurfaceId> = new Set(), bare = false): SurfaceId[] {
  if (open.some((s) => s.kind === 'modal')) return [];
  const cards = bare ? open.filter((s) => s.kind === 'pinned' && s.id.startsWith('card:') && !inside.has(s.id) && !busy.has(s.id)).map((s) => s.id) : [];
  return [...pressClosesLight(open, inside, modules, sides, busy), ...cards];
}

function pressClosesLight(open: Surface[], inside: Set<SurfaceId>, modules: Set<string>, sides: Set<Side>, busy: Set<SurfaceId>): SurfaceId[] {
  const isSide = (id: SurfaceId) => id.startsWith('peek:') || id.startsWith('panel:');
  const hit = open.findIndex((s) => inside.has(s.id));
  const hitSide = hit !== -1 && isSide(open[hit].id);
  return open
    .filter((s) => s.kind === 'light' && !inside.has(s.id) && !busy.has(s.id) && !(s.module && modules.has(s.module)))
    // a press in one side's column (a card there) leaves the other side alone
    .filter((s) => !(isSide(s.id) && sides.size && !sides.has(s.id.split(':')[1] as Side)))
    .filter((s) => hit === -1 || s.id === 'menu' || s.id === 'shelf' || (open.indexOf(s) < hit && !(hitSide && isSide(s.id))))
    .map((s) => s.id);
}

/** The module whose Close button Esc presses next (it shows the Esc key), or null. */
export function escModule(open: Surface[]): string | null {
  const top = open[0];
  return top && (top.id.startsWith('peek:') || top.id.startsWith('panel:')) ? top.module ?? null : null;
}
