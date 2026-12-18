import { describe, expect, it } from 'vitest';
import { showTime, timeFormat } from '../src/core/dates/showtime.svelte';

describe('one time format everywhere', () => {
  it('12-hour', () => {
    timeFormat.hour24 = false;
    expect([showTime('14.05'), showTime('09.30'), showTime('00.15'), showTime('12.00'), showTime('23.30')]).toEqual(['2.05 PM', '9.30 AM', '12.15 AM', '12.00 PM', '11.30 PM']);
  });
  it('24-hour keeps the journal notation', () => {
    timeFormat.hour24 = true;
    expect(showTime('14.05')).toBe('14.05');
  });
  it('leaves non-times alone', () => expect(showTime('soon')).toBe('soon'));
});

import { showSpan } from '../src/core/dates/showtime.svelte';
describe('showSpan (the crowded block, 9 Dec)', () => {
  it('12-hour: one AM/PM when both match, both when they differ; 24-hour as written', () => {
    timeFormat.hour24 = false;
    expect(showSpan(13 * 60 + 30, 15 * 60 + 30)).toBe('1.30–3.30 PM');
    expect(showSpan(11 * 60 + 30, 13 * 60)).toBe('11.30 AM–1.00 PM');
    timeFormat.hour24 = true;
    expect(showSpan(13 * 60 + 30, 15 * 60 + 30)).toBe('13.30–15.30');
    timeFormat.hour24 = false;
  });
});
