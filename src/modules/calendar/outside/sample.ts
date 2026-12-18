import { weekdayIndex } from '../../../core/dates';
// Made-up outside calendars for the plain browser (npm run dev, flows, visual
// checks), around today: a work calendar with a daily standup and a meeting
// that clashes with the sample day's fitting, and a holidays calendar.

const pad = (n: number) => String(n).padStart(2, '0');
const stamp = (d: Date, h: number, m: number) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
const dayStamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const shift = (days: number) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
};

export function sampleCalendars() {
  return {
    calendars: [
      { id: 'work-sample', name: 'Work', colour: '#1F8A96', home: 'work', hidden: false },
      { id: 'holidays-sample', name: 'Holidays', colour: '#C2577D', home: 'always', hidden: false, preset: 'holidays' },
    ],
    work: { days: [1, 2, 3, 4, 5], from: '08.00', to: '17.00' },
  };
}

function workIcs(): string {
  const monday = shift(-(weekdayIndex(new Date())) - 7);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sample//work//EN',
    'BEGIN:VEVENT', 'UID:standup', 'SUMMARY:Team standup', 'LOCATION:Meet',
    `DTSTART:${stamp(monday, 9, 0)}`, `DTEND:${stamp(monday, 9, 30)}`, 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:review', 'SUMMARY:Design review with FXMedia',
    `DTSTART:${stamp(shift(0), 14, 30)}`, `DTEND:${stamp(shift(0), 15, 30)}`, 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:client', 'SUMMARY:Client call · Tomodachi',
    `DTSTART:${stamp(shift(3), 10, 0)}`, `DTEND:${stamp(shift(3), 11, 0)}`, 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:focus', 'SUMMARY:Focus block', 'TRANSP:TRANSPARENT',
    `DTSTART:${stamp(shift(4), 13, 0)}`, `DTEND:${stamp(shift(4), 15, 0)}`, 'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function holidaysIcs(): string {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sample//holidays//EN',
    'BEGIN:VEVENT', 'UID:holiday', 'SUMMARY:Public holiday (sample)',
    `DTSTART;VALUE=DATE:${dayStamp(shift(5))}`, `DTEND;VALUE=DATE:${dayStamp(shift(6))}`, 'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function sampleCopy(id: string) {
  const at = Date.now() - 12 * 60_000;
  if (id === 'work-sample') return { text: workIcs(), at };
  if (id === 'holidays-sample') return { text: holidaysIcs(), at };
  return { text: null, at: null };
}
