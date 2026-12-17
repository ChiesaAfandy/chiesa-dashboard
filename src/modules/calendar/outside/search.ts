// Search finds outside calendars' events too (1.8.0, item 8): from two months back to six ahead,
// listed under "Outside · <calendar>", marked as an event with the day, time and calendar on the
// right. They're read-only, so opening one shows that day in the Calendar (not the Journal).

import type { PageContext } from '../../../core/modules';
import { matches, type SearchHit, type SearchSource } from '../../../core/search';
import { showTime } from '../../../core/rules/showtime.svelte';
import { addDays, shortDate } from '../../../core/rules/time';
import { outside, outsideItems } from './feeds.svelte';

export function outsideSearch(ctx: PageContext): SearchSource {
  return async (query) => {
    if (!outside.feeds.length) return [];
    const items = await outsideItems(addDays(query.today, -60), addDays(query.today, 183));
    const seen = new Set<string>();
    const hits: SearchHit[] = [];
    for (const item of items) {
      if (!matches(query, `${item.title} ${item.place ?? ''} ${item.outside!.name}`)) continue;
      const key = `${item.outside!.id}|${item.date}|${item.title}`;
      if (seen.has(key)) continue; // a multi-day piece once per day is enough once
      seen.add(key);
      hits.push({
        group: `Outside · ${item.outside!.name}`,
        order: 8,
        when: item.date,
        place: item.date,
        entry: { mark: 'event', state: 'open', text: item.title, indent: 0 },
        note: `${shortDate(item.date).replace(/ \w+$/, '')}${item.time ? ` · ${showTime(item.time)}` : ''}`,
        open: () => ctx.open('calendar', 'month', item.date),
        outside: true,
      });
    }
    // Coming ones first, nearest first; then the past, newest first.
    const today = query.today;
    hits.sort((a, b) => (a.when! >= today) !== (b.when! >= today) ? (a.when! >= today ? -1 : 1) : a.when! >= today ? a.when!.localeCompare(b.when!) : b.when!.localeCompare(a.when!));
    return hits.slice(0, 20).map((hit, rank) => ({ ...hit, rank }));
  };
}
