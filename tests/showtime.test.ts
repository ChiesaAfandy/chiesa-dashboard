import { describe, expect, it } from 'vitest';
import { showTime, timeFormat } from '../src/core/rules/showtime.svelte';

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
