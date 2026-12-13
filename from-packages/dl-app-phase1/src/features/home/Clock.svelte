<script lang="ts">
  // The clock diamond. The ring is a 24-hour day: top = midnight, right = 06,
  // bottom = noon, left = 18. The part of the day already gone is coloured
  // like the sky at that hour.
  import { clock } from '../../state/clock.svelte';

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

  const now = $derived(clock.now);
  const passed = $derived((now.getHours() * 60 + now.getMinutes()) / 30);
  const time = $derived(`${now.getHours() % 12 || 12}.${String(now.getMinutes()).padStart(2, '0')}`);
  const half = $derived(now.getHours() < 12 ? 'AM' : 'PM');
  const date = $derived(`${now.getDate()} / ${now.getMonth() + 1}`);
</script>

<div class="clock" data-hit="diamond">
  <svg viewBox="0 0 240 240" aria-hidden="true">
    <polygon class="face" points="120,4 236,120 120,236 4,120" />
    {#each { length: SEGMENTS } as _, i}
      <line {...segment(i)} stroke={i < passed ? skyAt(i / 2) : 'var(--line-soft)'} />
    {/each}
  </svg>
  <div class="reading">
    <span class="time">{time}<small>{half}</small></span>
    <span class="date label-m">{date}</span>
  </div>
</div>

<style>
  .clock { position: relative; width: 240px; height: 240px; }
  svg { position: absolute; inset: 0; filter: drop-shadow(0 8px 12px rgb(62 64 102 / 0.14)); }
  .face { fill: var(--bg-surface); stroke: var(--line-soft); stroke-linejoin: round; stroke-width: 6; }
  line { stroke-width: 4; stroke-linecap: round; }
  .reading { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 2px; }
  .time { font: 200 54px/1 var(--font-title); letter-spacing: 1px; }
  small { margin-left: 5px; font: 500 14px/1 var(--font-title); }
  .date { color: var(--ink-secondary); }
</style>
