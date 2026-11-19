# One month of sample journal data for November 2026 (today = 17 Nov).
import random, os, datetime as dt
random.seed(11)
OUT = 'sample'
def rid(): return ''.join(random.choice('abcdefghijklmnopqrstuvwxyz0123456789') for _ in range(6))
INT = "Be actionable with my tasks, so that I don't waste my life."
TODAY = dt.date(2026, 11, 17)
files = {}

R = {  # routines
 'water': ('Water the plants', 'r-water-k2p8'),
 'jp': ('Japanese practice', 'r-japanese-m4x1'),
 'gym': ('Workout', 'r-workout-q7d3'),
 'read': ('Read 20 minutes', 'r-read-h5n2'),
 'books': ('Check the business books', 'r-books-t9c6'),
}
files['Journal/Routines.md'] = f"""# Routines

## Routines
- {R['water'][0]} rhythm:daily #me ^{R['water'][1]}
- {R['jp'][0]} rhythm:4w #me ^{R['jp'][1]}
- {R['gym'][0]} rhythm:mon,wed,fri #me ^{R['gym'][1]}
- {R['books'][0]} rhythm:1w #fnb ^{R['books'][1]}
- {R['read'][0]} rhythm:whenever #me ^{R['read'][1]}

## Paused
- Morning pages rhythm:daily #me ^r-morning-b3v5

## Archived
"""

# Hand-written days. Each: mood, closed time, top3 lines, log lines, mind text.
D = {}
def day(n, mood=None, closed=None, top=(), log=(), mind=None, ticks=None):
    D[n] = dict(mood=mood, closed=closed, top=list(top), log=list(log), mind=mind, ticks=ticks)

# carried task that moves a few times: reimbursement
reimb = rid()
plan_dec = rid(); desk = rid(); photos = rid()
venue = rid()
day(2, 'good', '21.40',
    top=[f'- [x] Kick-off call Glow Up Boutique #fx @10.45 ^{rid()}', f'  - Client wants a soft pink, playful look @11.02 ^{rid()}', f'  - = Excited about this one @11.05 ^{rid()}', f'- [x] Weekly WO team briefing #wo @13.30 ^{rid()}', f'- [x] Restock packaging for the shop #fnb @16.05 ^{rid()}'],
    log=[f'- (x) 10.00 Glow Up Boutique kick-off #fx ^{rid()}', f'- [x] Send the Dewi & Arif rundown draft #wo @15.20 ^{rid()}', f'- = Good start to the month @21.30 ^{rid()}'],
    mind='New month. Want to keep the evenings free for Japanese.')
day(3, 'okay', '22.05',
    top=[f'- [x] Moodboard for Glow Up #fx @14.10 ^{rid()}', f'- [x] Call the catering vendor #wo @11.00 ^{rid()}'],
    log=[f'- [x] Pay the electricity bill #me @09.12 ^{rid()}', f'- [>] Request reimbursement #me → [[2026-11-05]] ^{reimb}', f'- Tomodachi wants a new menu board #tm @17.30 ^{rid()}'])
day(4, 'good', '21.15',
    top=[f'- [x] Glow Up wireframes #fx @16.40 ^{rid()}', f'- [x] Venue visit with Rina #wo @12.00 ^{rid()}'],
    log=[f'- (x) 11.00 Venue visit — Gedung Serbaguna #wo ^{rid()}', f'- Venue holds 300, parking is tight #wo @12.20 ^{rid()}', f'- [x] Grocery run #me @18.30 ^{rid()}'])
day(5, 'low', '23.10',
    top=[f'- [x] Fix the shop checkout bug #fnb @20.15 ^{rid()}'],
    log=[f'- [>] Request reimbursement #me moved:1 → [[2026-11-10]] ^{reimb}', f'- [-] Gym — skipped, headache #me ^{rid()}', f'- = Long day, headache all afternoon @22.50 ^{rid()}'],
    mind='Too many small things today. Tomorrow: only the Top 3.')
day(6, 'good', '21.30',
    top=[f'- [x] Glow Up homepage design #fx @15.00 ^{rid()}', f'- [x] Confirm the photographer for 21 Nov #wo @10.30 ^{rid()}', f'- [x] Japanese homework #me @20.40 ^{rid()}'],
    log=[f'- (x) 19.00 Japanese class #me ^{rid()}', f'- [x] Send invoice to SingHealth #fx @11.45 ^{rid()}'])
day(7, 'great', '22.00',
    top=[f'- [x] Wedding — Sinta & Bayu #wo @21.00 ^{rid()}'],
    log=[f'- (x) 08.00–21.00 Sinta & Bayu wedding #wo @21.00 ^{rid()}', f'  - Everything ran on time. Catering was the star @21.10 ^{rid()}', f'- = Tired but proud @21.50 ^{rid()}'],
    mind='Best event this year. Note for next time: two more chairs at the family table.')
# 8, 9 — quiet weekend (no files)
day(10, 'okay', '22.20',
    top=[f'- [x] Glow Up product page #fx @17.30 ^{rid()}', f'- [>] Plan December wedding schedule #wo → [[2026-11-13]] ^{plan_dec}'],
    log=[f'- [x] Request reimbursement #me moved:2 @09.40 ^{reimb}', f'  - = Finally. Moved it three times @09.41 ^{rid()}', f'- [x] Reply to Tomodachi about the menu board #tm @13.05 ^{rid()}', f'- [>] Clean the work desk #me → [[2026-11-16]] ^{desk}'])
day(11, 'good', '21.50',
    top=[f'- [x] Glow Up cart + checkout #fx @18.10 ^{rid()}', f'- [x] Venue deposit #wo @10.15 ^{venue}'],
    log=[f'- (x) 14.00 SingHealth check-in call #fx ^{rid()}', f'- They want the report by the 20th #fx @14.40 ^{rid()}', f'- [x] Buy vitamins #me @19.00 ^{rid()}'])
day(12, 'okay', '22.30',
    top=[f'- [x] Menu board draft for Tomodachi #tm @16.00 ^{rid()}', f'- [>] Shop: new product photos #fnb → [[2026-11-16]] ^{photos}'],
    log=[f'- [x] Japanese homework #me @21.00 ^{rid()}', f'- Photos need better light — try the window at 9am #fnb @15.10 ^{rid()}'])
day(13, 'drained', '23.40',
    top=[f'- [x] Glow Up client review #fx @16.30 ^{rid()}', f'  - They asked for a lookbook page, new scope @16.10 ^{rid()}', f'  - = Annoyed, but I said I will quote it @16.40 ^{rid()}'],
    log=[f'- (x) 15.00 Glow Up review call #fx ^{rid()}', f'- [>] Plan December wedding schedule #wo moved:1 → [[2026-11-16]] ^{plan_dec}', f'- = Drained. Scope creep again @23.20 ^{rid()}'],
    mind='Need to say no to new scope without a new quote.')
day(14, 'good', '20.45',
    top=[f'- [x] Rest day #me @20.00 ^{rid()}'],
    log=[f'- (x) 10.00 Family lunch #me ^{rid()}', f'- [x] Laundry #me @16.00 ^{rid()}'])
# 15 quiet
day(16, 'okay', '22.15',
    top=[f'- [x] Plan December wedding schedule #wo moved:2 @14.20 ^{plan_dec}', f'- [x] Quote for the Glow Up lookbook #fx @17.05 ^{rid()}', f'- [x] Shop: new product photos #fnb moved:1 @09.30 ^{photos}'],
    log=[f'- [x] Weekly WO team briefing #wo @13.30 ^{rid()}', f'- [>] Clean the work desk #me moved:1 → [[2026-11-17]] ^{desk}', f'- Lookbook quoted at +3 days #fx @17.10 ^{rid()}'],
    mind='Good week ahead if I protect the mornings.')

# Routine ticks: realistic, a few misses.
for n, d in D.items():
    date = dt.date(2026, 11, n)
    t = []
    if n not in (5, 13): t.append('water')
    if n in (2, 4, 6, 10, 12, 16): t.append('jp')
    if date.weekday() in (0, 2, 4) and n not in (5, 7): t.append('gym')
    if n in (3, 10): t.append('books')
    if n in (4, 14, 16): t.append('read')
    d['ticks'] = t

def write_day(date, mood='', closed='', top=(), log=(), mind=None, ticks=(), intention=INT):
    s = f"---\ndate: {date}\nintention: {intention}\nmood: {mood or ''}\nclosed: {closed or ''}\n---\n## Top 3\n" + ''.join(l+'\n' for l in top) + "\n## Log\n" + ''.join(l+'\n' for l in log)
    if ticks:
        s += "\n## Routines\n" + ''.join(f"- [x] {R[k][0]} ^{R[k][1]}\n" for k in ticks)
    if mind:
        s += f"\n## On my mind\n{mind}\n"
    files[f'Days/2026/{date}.md'] = s

for n, d in D.items():
    date = f'2026-11-{n:02d}'
    write_day(date, d['mood'], f'{date}T{d["closed"]}' if d['closed'] else '', d['top'], d['log'], d['mind'], d['ticks'])

# Today: your real Top 3, open.
write_day('2026-11-17', '', '',
    top=[f'- [ ] Complete Glow Up Boutique Project #fx ^eixmck', f'- [ ] SingHealth meeting #fx ^ixzfeh', f'- [ ] Japanese homework #me ^byxfpy'],
    log=[f'- (o) 13.00 SingHealth meeting #fx remind:15m ^{rid()}', f'- (o) 19.00 Japanese class #me remind:30m ^{rid()}',
         f'- [ ] Clean the work desk #me moved:2 ^{desk}', f'- [ ] Reply to Rina about the seating plan #wo ^{rid()}',
         f'- [x] Morning grocery run #me @07.30 ^{rid()}', f'  - = Nice to start early @07.45 ^{rid()}'],
    ticks=['water'])

# Days ahead: events and planned tasks.
ahead = {
 18: [f'- (o) 10.00 Tomodachi menu board handover #tm ^{rid()}', f'- [ ] Send SingHealth report draft #fx ^{rid()}'],
 19: [f'- (o) 16.00 Fitting — Dewi & Arif #wo ^{rid()}'],
 20: [f'- (o) 09.00–12.00 SingHealth report due #fx remind:1440m ^{rid()}'],
 21: [f'- (o) 07.00–22.00 Wedding — Dewi & Arif #wo ^{rid()}'],
 23: [f'- (o) 13.30 Weekly WO team briefing #wo ^{rid()}', f'- [ ] Glow Up lookbook page #fx ^{rid()}'],
 25: [f'- (o) 11.00 Supplier meeting for the shop #fnb ^{rid()}'],
 27: [f'- (o) 19.00 Japanese mock test #me remind:60m ^{rid()}'],
 28: [f'- (o) 18.00 Dinner with friends #me ^{rid()}'],
 30: [f'- (o) 15.00 Glow Up launch #fx ^{rid()}', f'- [ ] Month review #me ^{rid()}'],
}
for n, log in ahead.items():
    date = f'2026-11-{n:02d}'
    files[f'Days/2026/{date}.md'] = f"---\ndate: {date}\nintention: \nmood:\nclosed:\n---\n## Top 3\n\n## Log\n" + ''.join(l+'\n' for l in log)

files['Journal/Months/2026-11.md'] = f"""---
month: 2026-11
intention: Finish what I start before taking on more.
started: 2026-11-01T09.12
---
## Top 3
- [ ] Launch Glow Up Boutique #fx ^{rid()}
- [ ] Run the Dewi & Arif wedding smoothly #wo ^{rid()}
- [x] Pass the Japanese chapter 8 quiz #me @20.30 ^{rid()}

## Also this month
- [x] Renew the shop domain #fnb @10.05 ^{rid()}
- [ ] Tomodachi menu board #tm ^{rid()}
- [ ] Dentist check-up #me ^{rid()}
- [ ] Update the WO price list for 2027 #wo ^{rid()}
"""
files['Journal/Months/2026-10.md'] = f"""---
month: 2026-10
intention: Get the systems in place.
started: 2026-10-01T08.40
---
## Top 3
- [x] Sign the Glow Up contract #fx @14.00 ^{rid()}
- [x] Two weddings without stress #wo @22.00 ^{rid()}

## Also this month
- [x] Set up the shop's new packaging #fnb @11.00 ^{rid()}
"""
files['Journal/Future.md'] = f"""# Future

## 2026-12
- [ ] Year review and next year's intention #me ^{rid()}
- [ ] Christmas gifts for the team #wo ^{rid()}
- [ ] Glow Up maintenance contract #fx ^{rid()}

## 2027-01
- [ ] Tax report for the shop #fnb ^{rid()}
- [ ] Japanese N4 registration #me ^{rid()}

## 2027-02
- [ ] Wedding expo booth #wo ^{rid()}
"""
files['Journal/Someday.md'] = f"""# Someday

## Ideas
- [ ] Bake a proper sourdough loaf #me ^{rid()}
- [ ] Learn pixel art #me ^{rid()}
- [ ] Wedding planning template to sell #wo ^{rid()}
- [ ] Portfolio site refresh #fx ^{rid()}
- [ ] Tomodachi loyalty card #tm ^{rid()}
"""
for path, text in files.items():
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w').write(text)
print(len(files), 'files')
