// The main clock's face (Figma 134), without any screen: where a time of day
// sits on the diamond, and the colour of the sky at that time.
//
//   The ring is a 24-hour day: top 00 · right 06 · bottom 12 · left 18.
//   The part of the day already gone is coloured like the sky at that hour.

/** The four corners of the ring in a 240 × 240 face, starting at the top. */
export const CORNERS: Array<[number, number]> = [
  [120, 12],
  [228, 120],
  [120, 228],
  [12, 120],
];

/** A point on the ring for a time of day (minutes since midnight). */
export function pointAt(minutes: number, corners = CORNERS): { x: number; y: number } {
  const f = ((((minutes % 1440) + 1440) % 1440) / 1440) * 4;
  const side = Math.floor(f) % 4;
  const t = f - Math.floor(f);
  const [x1, y1] = corners[side];
  const [x2, y2] = corners[(side + 1) % 4];
  return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
}

/** The ring between two times as straight pieces, split at the corners. */
export function pieces(from: number, to: number, step = 15, corners = CORNERS): Array<{ x1: number; y1: number; x2: number; y2: number; at: number }> {
  const out = [];
  for (let m = from; m < to; ) {
    // Steps that divide 360 keep every piece on one side of the diamond.
    const end = Math.min(to, (Math.floor(m / step) + 1) * step);
    const a = pointAt(m, corners);
    const b = pointAt(end >= 1440 ? 1439.999 : end, corners);
    out.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, at: (m + end) / 2 });
    m = end;
  }
  return out;
}

/** The sky through the day, one colour every 24 minutes (Figma's ring), midnight to midnight. */
const SKY = [
  '#42448d', '#4d498f', '#594e91', '#645393', '#705895', '#7b5c97', '#86619a', '#92669c', '#9d6b9e', '#a970a0',
  '#b475a2', '#c079a4', '#cb7ea6', '#d783a8', '#e288aa', '#ea8dad', '#d891b3', '#c695ba', '#b49ac0', '#a39ec6',
  '#91a2cc', '#7fa6d3', '#6eabd9', '#5cafdf', '#4ab3e6', '#38b8ec', '#33b9ee', '#33b9ee', '#33b9ee', '#33b9ee',
  '#33b9ee', '#33b9ee', '#33b9ee', '#33b9ee', '#33b9ee', '#33b9ee', '#33b9ee', '#33b9ee', '#3db7e6', '#55b3d2',
  '#6daebe', '#84aaab', '#9ca697', '#b4a183', '#cc9d6f', '#e4995b', '#ed9452', '#e18e56', '#d48662', '#c47d72',
  '#a87580', '#8a6a8e', '#6c5a92', '#584f90', '#4a478e', '#45468d', '#43458d', '#42448d', '#42448d', '#42448d',
];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** The sky's colour at a time of day, blended between the steps. */
export function skyAt(minutes: number): string {
  const f = Math.max(0, Math.min(1439, minutes)) / 24;
  const i = Math.min(SKY.length - 1, Math.floor(f));
  const a = hex(SKY[i]);
  const b = hex(SKY[Math.min(SKY.length - 1, i + 1)]);
  const t = f - i;
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(' ')})`;
}

/** How high the sun is: 1 at noon, 0 at 06 and 18, below 0 at night. */
export const sunHeight = (minutes: number) => Math.sin((Math.PI * (minutes - 360)) / 720);

/** "6.45" + "PM", or "18.45" + "" (24 h). */
export function clockReading(date: Date, hour24 = false): { time: string; half: string } {
  const h = date.getHours();
  const m = String(date.getMinutes()).padStart(2, '0');
  return hour24 ? { time: `${String(h).padStart(2, '0')}.${m}`, half: '' } : { time: `${h % 12 || 12}.${m}`, half: h < 12 ? 'AM' : 'PM' };
}
