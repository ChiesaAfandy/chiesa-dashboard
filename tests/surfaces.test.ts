import { describe, expect, it } from 'vitest';
import { escModule, openSurfaces, pressCloses, type Screen } from '../src/core/rules/surfaces';

const empty = (): Screen => ({
  welcome: false, adding: false, ritual: null, tool: null, book: null, menuOpen: false, shelf: null, recent: 'left',
  lanes: { left: { quick: null, panel: null }, right: { quick: null, panel: null } },
});

describe('surfaces', () => {
  it('lists open things top first, the recent side before the other', () => {
    const s = empty();
    s.lanes.left.quick = 'journal:timeline';
    s.lanes.right.panel = { module: 'calendar' };
    s.recent = 'right';
    s.tool = { module: 'tools', page: 'search' };
    expect(openSurfaces(s).map((x) => x.id)).toEqual(['tool', 'panel:right', 'peek:left']);
  });

  it('a press on empty space closes every light thing (peeks and panels too)', () => {
    const s = empty();
    s.lanes.left.quick = 'journal:timeline';
    s.lanes.right.panel = { module: 'calendar' };
    s.menuOpen = true;
    expect(pressCloses(openSurfaces(s), new Set())).toEqual(['peek:left', 'panel:right', 'menu']);
  });

  it('a surface you are typing in stays', () => {
    const s = empty();
    s.lanes.left.panel = { module: 'journal' };
    s.tool = { module: 'tools', page: 'search' };
    expect(pressCloses(openSurfaces(s), new Set(), new Set(), new Set(), new Set(['panel:left']))).toEqual(['tool']);
  });

  it('a press on another card closes the peek (it counts as outside)', () => {
    const s = empty();
    s.lanes.right.quick = 'calendar:week';
    expect(pressCloses(openSurfaces(s), new Set(), new Set(['journal']))).toEqual(['peek:right']);
  });

  it("a press on the peek's own card keeps it (the card opened it)", () => {
    const s = empty();
    s.lanes.right.quick = 'calendar:week';
    expect(pressCloses(openSurfaces(s), new Set(), new Set(['calendar']))).toEqual([]);
  });

  it('a press inside a light thing keeps it and what is under it', () => {
    const s = empty();
    s.lanes.left.quick = 'journal:day';
    s.tool = { module: 'tools', page: 'search' };
    expect(pressCloses(openSurfaces(s), new Set(['peek:left']))).toEqual(['tool']);
    expect(pressCloses(openSurfaces(s), new Set(['tool']))).toEqual([]);
  });

  it('the two sides are peers: a press in one keeps the other (the linked day)', () => {
    const s = empty();
    s.lanes.left.quick = 'journal:timeline';
    s.lanes.right.quick = 'calendar:week';
    s.recent = 'left';
    s.menuOpen = true;
    expect(pressCloses(openSurfaces(s), new Set(['peek:right']))).toEqual(['menu']);
    s.tool = { module: 'tools', page: 'search' };
    expect(pressCloses(openSurfaces(s), new Set(['peek:right']))).toEqual(['tool', 'menu']);
  });

  it('a press on a card on the other side leaves this side open (both peeks can be open)', () => {
    const s = empty();
    s.lanes.left.quick = 'journal:timeline';
    expect(pressCloses(openSurfaces(s), new Set(), new Set(['calendar']), new Set(['right']))).toEqual([]);
    expect(pressCloses(openSurfaces(s), new Set(), new Set(['focus']), new Set(['left']))).toEqual(['peek:left']);
  });

  it('nothing closes while a modal is open', () => {
    const s = empty();
    s.lanes.left.quick = 'journal:day';
    s.ritual = { id: 'closeDay' };
    expect(pressCloses(openSurfaces(s), new Set())).toEqual([]);
  });

  it('pinned centre tools (Settings-like) stay', () => {
    const s = empty();
    s.tool = { module: 'tools', page: 'x' };
    expect(pressCloses(openSurfaces(s, () => 'pinned'), new Set())).toEqual([]);
  });

  it('Esc shows on the top side only', () => {
    const s = empty();
    s.lanes.left.quick = 'journal:day';
    s.lanes.right.panel = { module: 'calendar' };
    s.recent = 'right';
    expect(escModule(openSurfaces(s))).toBe('calendar');
    s.tool = { module: 'tools', page: 'search' };
    expect(escModule(openSurfaces(s))).toBe(null);
  });
  it('a pinned card closes on a click on empty space or the app behind, not on the dashboard\'s own things', () => {
    const s = { ...empty(), pinned: ['focus'] };
    expect(pressCloses(openSurfaces(s), new Set())).toEqual([]);
    expect(pressCloses(openSurfaces(s), new Set(), new Set(), new Set(), new Set(), true)).toEqual(['card:focus']);
    expect(pressCloses(openSurfaces(s), new Set(['card:focus']), new Set(), new Set(), new Set(), true)).toEqual([]);
    expect(pressCloses(openSurfaces(s), new Set(), new Set(), new Set(), new Set(['card:focus']), true)).toEqual([]);
    const tool = { ...empty(), tool: { module: 'tools', page: 'settings' } };
    expect(pressCloses(openSurfaces(tool, () => 'pinned'), new Set(), new Set(), new Set(), new Set(), true)).toEqual([]); // pinned tools stay
  });

  it('a pinned card (the Focus card) closes on Esc when on top, never on a press outside', () => {
    const s = { ...empty(), pinned: ['focus'], lanes: { left: { quick: 'focus:today', panel: null }, right: { quick: null, panel: null } } };
    const open = openSurfaces(s);
    expect(open.map((x) => x.id)).toEqual(['peek:left', 'card:focus']); // its sheet first, then the card
    expect(pressCloses(open, new Set())).toEqual(['peek:left']);
  });
});

