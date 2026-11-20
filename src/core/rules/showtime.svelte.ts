// One time format everywhere (audit R4c 7): Settings → Time format (12 or 24 hour) decides
// how every time on screen reads, not only the clock. The journal files keep "14.05"
// (that is the notation); this only changes what you see.
export const timeFormat = $state({ hour24: false });

/** "14.05" → "2.05 PM" (12-hour) or "14.05" (24-hour). Anything else comes back as it is. */
export function showTime(time: string | undefined | null): string {
  if (!time) return '';
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(time.trim());
  if (!m) return time;
  if (timeFormat.hour24) return `${m[1].padStart(2, '0')}.${m[2]}`;
  const h = Number(m[1]);
  return `${h % 12 || 12}.${m[2]} ${h < 12 || h === 24 ? 'AM' : 'PM'}`;
}
