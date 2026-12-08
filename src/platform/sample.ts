// Made-up days, used only when the UI runs in a plain browser (npm run dev)
// so there is something to look at without real files.

export function sampleDay(date: string): string {
  return `---
date: ${date}
intention: Be actionable with my tasks, so that I don't waste my life.
mood:
closed:
---
## Top 3
- [ ] Prepare MoE interactive meeting #fx ^a1b2c3
- [ ] WO closing and planning #wo ^d4e5f6
- [ ] Room cleanup #me ^g7h8i9

## Log
- (o) 23.30 Kelas bahasa Jepang #me remind:15m ^e19abc
- [ ] 11.00 Send the venue the guest count #wo ^t6late
- [ ] 13.30–15.00 Fitting with Rina #wo ^t7rina
- (o) 14.00 Call with the florist #wo ^c1ash1
- [ ] Finish Glow Up Boutique phase 2 #fx ^t4glow
  - ◷ 25 min focus 18.20–18.45
- [ ] Request reimbursement #me moved:3 ^t5c0ra
- Phaser fits the dress-up game #fx @14.05 ^n4kq0z
- [x] Pay the venue deposit #wo @16.10 ^p81mzq
- [ ] Buy vitamins #me ^v1tam1
- = Tired after the meeting, but okay @17.40 ^d0m3w1
`;
}

export function sampleYesterday(date: string): string {
  return `---
date: ${date}
intention: Be actionable with my tasks, so that I don't waste my life.
mood: good
closed: ${date}T21.10
---
## Top 3
- [x] Send the venue contract #wo @11.20 ^y1a2b3

## Log
- [>] Request reimbursement #me moved:2 → [[${date}]] ^t5c0ra
`;
}

/** A small journal around `today`: days, the month plan, Future, Someday, Routines. */
export function sampleFiles(today: string): Record<string, string> {
  const shift = (days: number) => {
    const d = new Date(`${today}T12:00:00`);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const path = (date: string) => `Days/${date.slice(0, 4)}/${date}.md`;
  const month = today.slice(0, 7);
  const next = (n: number) => {
    const d = new Date(`${month}-01T12:00:00`);
    d.setMonth(d.getMonth() + n);
    return d.toISOString().slice(0, 7);
  };
  // In the first days of a month, show Month start: last month has a plan, this one has not started.
  const fresh = Number(today.slice(8)) <= 3;
  const planMonth = fresh ? next(-1) : month;
  const files: Record<string, string> = {
    [path(today)]: sampleDay(today),
    [path(shift(-1))]: sampleYesterday(shift(-1)),
    [path(shift(4))]: `---\ndate: ${shift(4)}\n---\n## Top 3\n\n## Log\n- (o) 15.00 Rina's fitting #wo ^f1t7ng\n- [ ] Order the flowers #wo ^fl0w3r\n`,
    [path(shift(9))]: `---\ndate: ${shift(9)}\n---\n## Top 3\n\n## Log\n- (o) 10.00 Client call #fx ^c4ll01\n`,
    [`Journal/Months/${planMonth}.md`]: `---\nmonth: ${planMonth}\nintention: Finish what I start.\nstarted: ${planMonth}-01T08.02\n---\n## Top 3\n- [ ] Ship Glow Up phase 2 #fx ^m1shp2\n- [ ] Book the December venues #wo ^m2venu\n\n## Also this month\n- [ ] Renew the domain #fx ^m3domn\n- [x] Dentist check-up #me @10.00 ^m4dent\n`,
    'Journal/Future.md': `# Future\n\n## ${next(fresh ? 0 : 1)}\n- [ ] Year review + new intention #me ^y3r0vw\n- [ ] Christmas gifts #me ^g1ft55\n\n## ${next(2)}\n- [ ] Tax report #fnb ^t4xrep\n`,
    'Journal/Someday.md': `# Someday\n\n## Ideas\n- [ ] Bake a proper sourdough loaf #me ^s0urdo\n- [ ] Learn pixel art #me ^p1xel5\n- [<] Japanese N4 course #me → [[${month}]] ^jp4n4c\n`,
    'Journal/Routines.md': `# Routines\n\n## Routines\n- Water the plants rhythm:daily #me ^r-water\n- Japanese practice rhythm:4w #me ^r-japanese\n- Evening walk rhythm:mon,wed,fri #me ^r-walk\n- Stretch rhythm:whenever #me ^r-stretch\n\n## Paused\n- Journaling in the morning rhythm:daily #me ^r-morning\n\n## Archived\n`,
  };
  // Some routine ticks over the last days.
  for (let back = 1; back <= 13; back++) {
    const date = shift(-back);
    const ticks = [back % 4 !== 0 && '- [x] Water the plants ^r-water', back % 2 === 0 && '- [x] Japanese practice ^r-japanese'].filter(Boolean);
    const existing = files[path(date)] ?? `---\ndate: ${date}\nclosed: ${date}T22.00\n---\n## Top 3\n\n## Log\n- Quiet day at home #me ^q${String(back).padStart(5, '0')}\n`;
    files[path(date)] = `${existing.trimEnd()}\n\n## Routines\n${ticks.join('\n')}\n`;
  }
  files[`.dashboard/history/${month}.browser.jsonl`] = sampleHistory(today, shift);
  return files;
}

/** A few days of the action log, so the Calendar's Activity has something to show. */
function sampleHistory(today: string, shift: (days: number) => string): string {
  const day = (offset: number, rows: Array<[string, string, string, string?, string?, string?]>) =>
    rows.map(([time, kind, item, detail, tag, where]) => {
      const date = shift(offset);
      if (!date.startsWith(today.slice(0, 7))) return '';
      const at = new Date(`${date}T${time.replace('.', ':')}:00`).toISOString();
      const small = ['edited', 'tagged', 'undone'].includes(kind);
      return JSON.stringify({ at, by: 'user', command: 'sample', log: { kind, item, detail, tag, where: where ?? date, matters: !small } });
    });
  const lines = [
    ...day(-3, [['09.05', 'done', 'Invoice FX', undefined, 'fx'], ['14.00', 'added', 'Call Rina about the playlist', undefined, 'wo', 'someday'], ['21.30', 'closed', '', 'okay · 1 to tomorrow']]),
    ...day(-2, [['10.10', 'focus', 'Glow Up review', '50 min', 'fx'], ['16.20', 'done', 'Gym', undefined, 'me'], ['17.00', 'edited', 'Gym'], ['22.05', 'closed', '', 'good']]),
    ...day(-1, [['09.30', 'added', 'Pay the venue deposit', undefined, 'wo'], ['11.00', 'done', 'Client call notes', undefined, 'fx'], ['13.10', 'moved', 'Request reimbursement', 'Fri', 'fx'], ['20.15', 'routine', 'Water the plants'], ['21.40', 'closed', '', 'okay · 2 to tomorrow']]),
    ...day(0, [['09.12', 'done', 'Room cleanup', undefined, 'me'], ['09.40', 'added', 'Buy vitamins', undefined, 'me'], ['10.20', 'focus', 'WO closing and planning', '25 min', 'wo'], ['10.50', 'focus', 'WO closing and planning', '25 min', 'wo'], ['11.02', 'tagged', 'Buy vitamins', '#me', 'me'], ['11.30', 'top', 'WO closing and planning', undefined, 'wo'], ['13.40', 'mood', 'tired after the meeting, but okay', 'okay']]),
  ];
  return lines.filter(Boolean).join('\n') + '\n';
}
