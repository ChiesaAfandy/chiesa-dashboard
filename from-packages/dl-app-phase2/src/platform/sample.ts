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
