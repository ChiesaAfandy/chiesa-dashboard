import { describe, expect, it } from 'vitest';
import { hoverRows } from '../src/ui/hoverList';

const work = { name: 'Work', colour: '#1F8A96' };

describe('the hover list: what is behind a count (foundation D16, spec 2026-12-17)', () => {
  it('the clock\'s clash: timed rows in time order, an outside event with its calendar', () => {
    const tags: Record<string, string> = { wo: 'var(--tag-wo)' };
    const list = hoverRows('1.30 PM', [
      { time: '14.30', title: 'Design review with FXMedia', outside: work, tag: 'wo' },
      { time: '13.30', title: 'Fitting with Rina', tag: 'wo' },
      { time: '14.00', title: 'Call with the florist', tag: 'wo' },
    ], { outside: true, show: (t) => `${Number(t.slice(0, 2)) % 12}${t.slice(2)} PM`, colour: (i) => tags[i.tag ?? ''] });
    expect(list.head).toBe('1.30 PM · 3 planned');
    expect(list.rows.map((r) => [r.when, r.title, r.colour ?? r.outside?.name])).toEqual([
      ['1.30 PM', 'Fitting with Rina', 'var(--tag-wo)'],
      ['2.00 PM', 'Call with the florist', 'var(--tag-wo)'],
      ['2.30 PM', 'Design review with FXMedia', 'Work'],
    ]);
    expect(list.more).toBe(0);
  });

  it('outside events are rows on the clock only: This week leaves them out of the rows and the count', () => {
    const items = [{ time: '14.30', title: 'Team sync', outside: work }, { title: 'Buy vitamins', tag: 'me' }];
    expect(hoverRows('Thu 18 Dec', items).head).toBe('Thu 18 Dec · 1 planned');
    expect(hoverRows('Thu 18 Dec', items).rows).toEqual([{ when: 'to do', title: 'Buy vitamins' }]);
    expect(hoverRows('2.30 PM', items, { outside: true }).rows).toHaveLength(2);
  });

  it('This week from one item: a single to-do is "1 planned" with a row without a time ("to do")', () => {
    const list = hoverRows('Thu 18 Dec', [{ title: 'Buy vitamins' }]);
    expect(list).toEqual({ head: 'Thu 18 Dec · 1 planned', rows: [{ when: 'to do', title: 'Buy vitamins' }], more: 0 });
  });

  it('timed first in the day\'s order (after midnight last), then the to-dos in their own order', () => {
    const list = hoverRows('Fri 20 Nov', [
      { title: 'Prepare MoE interactive meeting' },
      { time: '23.30', title: 'Kelas bahasa Jepang' },
      { time: '00.30', title: 'Late call' },
      { title: 'Second to-do' },
      { time: '11.00', title: 'Send the venue the guest count' },
    ], { dayStart: 4 * 60 });
    expect(list.rows.map((r) => r.title)).toEqual(['Send the venue the guest count', 'Kelas bahasa Jepang', 'Late call', 'Prepare MoE interactive meeting', 'Second to-do']);
  });

  it('5 rows, then "+N more"', () => {
    const items = Array.from({ length: 11 }, (_, n) => ({ time: `${String(8 + n).padStart(2, '0')}.00`, title: `Thing ${n + 1}` }));
    const list = hoverRows('Fri 20 Nov', items);
    expect(list.head).toBe('Fri 20 Nov · 11 planned');
    expect(list.rows.map((r) => r.title)).toEqual(['Thing 1', 'Thing 2', 'Thing 3', 'Thing 4', 'Thing 5']);
    expect(list.more).toBe(6);
    expect(hoverRows('x', items.slice(0, 5)).more).toBe(0);
    expect(hoverRows('x', items.slice(0, 6)).more).toBe(1);
  });
});
