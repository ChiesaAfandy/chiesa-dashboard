<script lang="ts">
  // The clock diamond. The ring is a 24-hour day: top = midnight, right = 06,
  // bottom = noon, left = 18. The part of the day already gone is coloured
  // like the sky at that hour.
  import { pageCtx } from '../../boot.svelte';
  import { log, top3 } from '../../core/format/day';
  import { minutesOf } from '../../core/rules/time';
  import { clock } from '../../state/clock.svelte';
  import { journal } from '../../state/journal.svelte';
  import { settings } from '../../state/settings.svelte';

  const SEGMENTS = 48; // one per half hour
  const CORNERS = [
    [120, 12],
    [228, 120],
    [120, 228],
    [12, 120],
  ];

  /** Sky colours through the day: hour → colour. In between, they blend. */
  const SKY: Array<[number, [number, number, number]]> = [
    [0, [62, 64, 102]],
    [5, [62, 64, 102]],
    [6.5, [239, 143, 160]],
    [8, [51, 185, 238]],
    [16, [51, 185, 238]],
    [18, [244, 160, 85]],
    [19.5, [138, 123, 239]],
    [21, [62, 64, 102]],
    [24, [62, 64, 102]],
  ];

  function skyAt(hour: number): string {
    const next = SKY.findIndex(([h]) => h > hour);
    const [h1, c1] = SKY[next - 1];
    const [h2, c2] = SKY[next];
    const t = (hour - h1) / (h2 - h1);
    return `rgb(${c1.map((v, i) => Math.round(v + (c2[i] - v) * t)).join(' ')})`;
  }

  /** The small line for half hour `i`, along the diamond's edge. */
  function segment(i: number) {
    const side = Math.floor(i / 12);
    const [x1, y1] = CORNERS[side];
    const [x2, y2] = CORNERS[(side + 1) % 4];
    const from = (i % 12) / 12 + 0.012;
    const to = ((i % 12) + 1) / 12 - 0.012;
    return {
      x1: x1 + (x2 - x1) * from,
      y1: y1 + (y2 - y1) * from,
      x2: x1 + (x2 - x1) * to,
      y2: y1 + (y2 - y1) * to,
    };
  }

  /** A point on the ring at a time of day (minutes since midnight). */
  function pointAt(minutes: number) {
    const f = (minutes / 1440) * 4;
    const side = Math.floor(f) % 4;
    const t = f - Math.floor(f);
    const [x1, y1] = CORNERS[side];
    const [x2, y2] = CORNERS[(side + 1) % 4];
    return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
  }

  // Today's events on the ring (from the day file), the next one in sky,
  // and the evening ritual in purple.
  const marks = $derived.by(() => {
    const doc = journal.days[journal.today];
    const nowMinutes = clock.now.getHours() * 60 + clock.now.getMinutes();
    const events = doc ? [...top3(doc), ...log(doc)].map((e) => e.entry).filter((e) => e.mark === 'event' && e.time) : [];
    const next = events.map((e) => minutesOf(e.time!)).filter((m) => m >= nowMinutes).sort((a, b) => a - b)[0];
    return [
      ...events.map((e) => {
        const m = minutesOf(e.time!);
        return { ...pointAt(m), kind: m === next ? 'next' : m < nowMinutes ? 'past' : 'event', title: `${e.time} ${e.text}` };
      }),
      { ...pointAt(minutesOf(settings.clock.closeFrom)), kind: 'ritual', title: `${settings.clock.closeFrom} Close the day` },
    ];
  });

  const now = $derived(clock.now);
  const passed = $derived((now.getHours() * 60 + now.getMinutes()) / 30);
  const time = $derived(`${now.getHours() % 12 || 12}.${String(now.getMinutes()).padStart(2, '0')}`);
  const half = $derived(now.getHours() < 12 ? 'AM' : 'PM');
  const date = $derived(`${now.getDate()} / ${now.getMonth() + 1}`);
</script>

<!-- A click opens the Calendar (Figma "Calendar · Panel (click the clock)"). -->
<button class="clock" data-hit="diamond" onclick={() => pageCtx.open('calendar', 'month')} title="Calendar">
  <svg viewBox="0 0 240 240" aria-hidden="true">
    <polygon class="face" points="120,4 236,120 120,236 4,120" />
    {#each { length: SEGMENTS } as _, i}
      <line {...segment(i)} stroke={i < passed ? skyAt(i / 2) : 'var(--line-soft)'} />
    {/each}
    {#each marks as mark}
      <rect class="mark {mark.kind}" x={mark.x - 5} y={mark.y - 5} width="10" height="10" rx="2" transform="rotate(45 {mark.x} {mark.y})"><title>{mark.title}</title></rect>
    {/each}
  </svg>
  <div class="reading">
    <span class="time">{time}<small>{half}</small></span>
    <span class="date label-m">{date}</span>
  </div>
</button>

<style>
  .clock { position: relative; width: 240px; height: 240px; padding: 0; border: none; background: none; cursor: pointer; color: inherit; }
  .mark { fill: var(--ink-primary); stroke: var(--bg-surface); stroke-width: 1.5; }
  .mark.next { fill: var(--accent-sky); }
  .mark.past { fill: var(--line-strong); }
  .mark.ritual { fill: var(--ritual-purple); }
  svg { position: absolute; inset: 0; filter: drop-shadow(0 8px 12px rgb(62 64 102 / 0.14)); }
  .face { fill: var(--bg-surface); stroke: var(--line-soft); stroke-linejoin: round; stroke-width: 6; }
  line { stroke-width: 4; stroke-linecap: round; }
  .reading { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 2px; }
  .time { font: 200 54px/1 var(--font-title); letter-spacing: 1px; }
  small { margin-left: 5px; font: 500 14px/1 var(--font-title); }
  .date { color: var(--ink-secondary); }
</style>
