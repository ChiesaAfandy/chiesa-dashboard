import { describe, expect, it } from 'vitest';
import { parseDraft } from '../src/core/format/draft';

const T = '2026-11-20'; // a Friday
describe('a time after the day word (flow review 20 Nov)', () => {
  it('"tmr 15.00" is a task tomorrow at 15.00 (a time keeps the kind, 28 Nov)', () => {
    const d = parseDraft('task', 'Call the venue tmr 15.00', T);
    expect([d.entry.mark, d.entry.time, d.entry.text, d.date]).toEqual(['task', '15.00', 'Call the venue', '2026-11-21']);
  });
  it('"at 9.30" sets the time', () => {
    const d = parseDraft('task', 'Dentist at 9.30', T);
    expect([d.entry.mark, d.entry.time, d.entry.text]).toEqual(['task', '09.30', 'Dentist']);
  });
  it('a price stays text', () => {
    const d = parseDraft('task', 'Pay 2.50 for parking', T);
    expect([d.entry.mark, d.entry.time, d.entry.text]).toEqual(['task', undefined, 'Pay 2.50 for parking']);
  });
  it('a time in front still works', () => {
    expect(parseDraft('task', '19.00 Kelas bahasa Jepang', T).entry.time).toBe('19.00');
  });
});

describe('a time range in front (report 28 Nov 00.41)', () => {
  const r = (typed: string) => { const e = parseDraft('task', typed, T).entry; return [e.mark, e.time, e.endTime, e.text]; };
  it('"7-9", "07.00–09.00", "7.30 - 9", "7-9pm", and a picked time with a typed end', () => {
    expect(r('7-9 Japanese class')).toEqual(['task', '07.00', '09.00', 'Japanese class']);
    expect(r('07.00–09.00 Japanese class')).toEqual(['task', '07.00', '09.00', 'Japanese class']);
    expect(r('7.30 - 9 Kelas')).toEqual(['task', '07.30', '09.00', 'Kelas']);
    expect(r('7-9pm Wedding #wo')).toEqual(['task', '19.00', '21.00', 'Wedding']);
    expect(r('07.00 - 09.00 Japanese class')).toEqual(['task', '07.00', '09.00', 'Japanese class']);
    expect(parseDraft('event', '7-9 Kelas', T).entry.mark).toBe('event');
  });
  it('an end before the start stays text', () => {
    expect(r('9-7 Something')[0]).toBe('task');
  });
});
