// What's behind a count on Home (foundation D16, spec 2026-12-17-hover-list): the rows of the
// hover list, the tooltip's long form. Up to 5 rows, timed ones first in the day's order, then
// the to-dos; more than 5: the first 5 and "+N more". Pure (a shared part reads no service), so
// the caller passes how a time reads and an item's colour; tested on its own.

export const HOVER_ROWS = 5;

/** What a row needs from a thing on a day (a DateItem fits). */
export interface HoverItem {
  time?: string;
  title: string;
  tag?: string;
  ritual?: boolean;
  outside?: { name: string; colour: string };
}

/** One row as shown: "1.30 PM" or "to do", the name, the tag's colour, or the outside calendar. */
export interface HoverRow {
  time?: string;
  when: string;
  title: string;
  colour?: string;
  outside?: { name: string; colour: string };
}

export interface HoverRows {
  /** "1.30 PM · 3 planned", "Fri 20 Nov · 11 planned". */
  head: string;
  rows: HoverRow[];
  /** How many didn't fit: the "+N more" row (0 = none). */
  more: number;
}

export interface HoverOptions<T> {
  /** Outside calendars' events are rows (the clock draws them); otherwise they stay out, as This week's count leaves them out. */
  outside?: boolean;
  /** Minutes from midnight the journal's day starts at, so things after midnight come last. */
  dayStart?: number;
  /** How a time reads ("14.00" → "2.00 PM"); default as written. */
  show?: (time: string) => string;
  /** The colour of an item's mark (its tag's); none = no mark. */
  colour?: (item: T) => string | undefined;
}

const minutes = (t: string) => {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(t.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
};

/** The list for a count. `label` is what comes before the count ("1.30 PM", "Fri 20 Nov"). */
export function hoverRows<T extends HoverItem>(label: string, items: T[], { outside = false, dayStart = 0, show = (t) => t, colour = () => undefined }: HoverOptions<T> = {}): HoverRows {
  const kept = items.filter((i) => outside || !i.outside);
  const inDay = (t?: string) => (t ? (minutes(t) - dayStart + 1440) % 1440 : Infinity);
  const ordered = kept
    .map((item, n) => ({ item, n }))
    .sort((a, b) => {
      const x = inDay(a.item.time), y = inDay(b.item.time);
      return x === y ? a.n - b.n : x === Infinity ? 1 : y === Infinity ? -1 : x - y;
    })
    .map(({ item }) => item);
  const rows = ordered.slice(0, HOVER_ROWS).map((i): HoverRow => {
    const c = i.outside ? undefined : colour(i);
    return {
      ...(i.time ? { time: i.time } : {}),
      when: i.time ? show(i.time) : 'to do',
      title: i.title,
      ...(c ? { colour: c } : {}),
      ...(i.outside ? { outside: { name: i.outside.name, colour: i.outside.colour } } : {}),
    };
  });
  return { head: `${label} · ${kept.length} planned`, rows, more: Math.max(0, kept.length - HOVER_ROWS) };
}
