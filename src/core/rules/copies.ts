// The same event from the journal and an outside calendar shows once (1.8.0, item 7). After
// "Write in today's log" the journal has its own line ("09.00–09.30 Team standup") and the
// calendar still has the meeting; the journal's line is the one you can tick, so the outside
// copy steps back on that day: same day, same start, same title (case, accents and spaces aside).

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
const keyOf = (i: { date: string; time?: string; title: string }) => `${i.date}|${i.time ?? ''}|${plain(i.title)}`;

export function withoutCopies<T extends { date: string; time?: string; title: string; outside?: unknown }>(items: T[]): T[] {
  const mine = new Set(items.filter((i) => !i.outside).map(keyOf));
  return mine.size ? items.filter((i) => !i.outside || !mine.has(keyOf(i))) : items;
}

/** For two suggestions (the pill): the same thing at the same time? */
export const sameThing = (a: { time?: string; text: string }, b: { time?: string; text: string }) => (a.time ?? '') === (b.time ?? '') && plain(a.text) === plain(b.text);
