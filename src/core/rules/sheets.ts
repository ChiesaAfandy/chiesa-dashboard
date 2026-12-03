// Is a module's sheet open (its small sheet or its panel, on either side), optionally on one page?
// Used by everything that toggles a sheet: the Home cards, the clock, the pill (3 Dec).
export type Lanes = Record<'left' | 'right', { quick: string | null; panel: null | { module: string; page?: string } }>;

export function sheetOpen(lanes: Lanes, module: string, page?: string): boolean {
  return Object.values(lanes).some((l) => {
    const [m, p] = (l.quick ?? '').split(':');
    if (m === module && (!page || p === page)) return true;
    return !!l.panel && l.panel.module === module && (!page || l.panel.page === page);
  });
}
