<script lang="ts">
  // Focus's full page (Figma 133): the details on the left (today's strip and
  // sessions, this week, time per task, the month, streak, best focus time);
  // the main clock on the right, big, with the controls under it.
  import type { PageProps } from '../../core/modules';
  import { longDate } from '../../core/rules/time';
  import Tag from '../../ui/Tag.svelte';
  import DayStrip from './DayStrip.svelte';
  import FocusControls from './FocusControls.svelte';
  import { loadSessions, weekOf } from './load';
  import { bestHours, byTask, duration, streak, total, type Session } from './stats';
  import WeekBars from './WeekBars.svelte';

  let { ctx }: PageProps = $props();

  let sessions = $state<Session[]>([]);
  $effect(() => {
    void ctx.version;
    void ctx.focus.state.logged;
    void loadSessions(ctx, 2).then((all) => (sessions = all));
  });
  const today = $derived(sessions.filter((s) => s.day === ctx.today));
  const week = $derived(weekOf(ctx.today));
  const inWeek = $derived(sessions.filter((s) => week.includes(s.day)));
  const month = $derived(ctx.today.slice(0, 7));
  const inMonth = $derived(sessions.filter((s) => s.day.startsWith(month)));
  const tasks = $derived(byTask(inWeek).slice(0, 4));
  const topTask = $derived(Math.max(1, ...tasks.map((t) => t.minutes)));
  const days = $derived(new Set(sessions.map((s) => s.day)));
  const best = $derived(bestHours(inMonth));
  // The month as diamonds: deeper sky = more focus that day.
  const monthDays = $derived.by(() => {
    const first = new Date(`${month}-01T12:00:00`);
    const lead = (first.getDay() + 6) % 7;
    const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
  });
  const shade = (d: string) => {
    const m = total(inMonth.filter((s) => s.day === d));
    return m === 0 ? 0 : m < 30 ? 1 : m < 90 ? 2 : 3;
  };
  // The modules this page shares the controls with: close goes back to Home.
  const close = () => ctx.close();
</script>

<section class="details" data-hit data-skin="focus">
  <span class="tag"><span class="clock">◷</span>Focus</span>
  <h1>{longDate(ctx.today).replace(/ \d{4}$/, '')}</h1>
  <p class="sub">{duration(total(today))} focused · {today.length} {today.length === 1 ? 'session' : 'sessions'} today</p>

  <p class="label">Today</p>
  <DayStrip {ctx} sessions={today} rows={5} />

  <div class="grid">
    <div>
      <p class="label">This week <b>{duration(total(inWeek))}</b></p>
      <WeekBars days={week} today={ctx.today} sessions={inWeek} height={100} />
    </div>
    <div>
      <p class="label">By task this week</p>
      {#each tasks as t (t.task)}
        <p class="task"><span class="name">{t.task}</span>{#if t.tag}<Tag tag={t.tag} faint />{/if}<i style:--w="{(t.minutes / topTask) * 100}%"></i><b>{duration(t.minutes)} · {t.count}×</b></p>
      {:else}
        <p class="none">No sessions this week yet.</p>
      {/each}
    </div>
    <div>
      <p class="label">{new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' })} <b>{duration(total(inMonth))}</b></p>
      <div class="month">
        {#each ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as n}<span class="wd">{n}</span>{/each}
        {#each monthDays as d}
          {#if d}<span class="dia s{shade(d)}" class:today={d === ctx.today} class:later={d > ctx.today}><em>{Number(d.slice(8))}</em></span>{:else}<span></span>{/if}
        {/each}
      </div>
    </div>
  </div>

  <div class="facts">
    <div><p class="label">Streak</p><p class="big">{streak(days, ctx.today)} {streak(days, ctx.today) === 1 ? 'day' : 'days'} in a row</p></div>
    <div><p class="label">Best focus time</p><p class="big">{best || 'after a few more sessions'}</p></div>
    <div><p class="label">This month</p><p class="big">{inMonth.length} sessions</p></div>
  </div>
  <p class="hint">From your action log · every session is also written under its task in the Journal</p>
</section>

<div class="clock-big"><ctx.MainClock size={360} /></div>
<section class="controls" data-hit><FocusControls {ctx} onclose={close} /></section>

<style>
  .details { position: absolute; left: 72px; top: 104px; width: 1110px; height: 900px; box-sizing: border-box; padding: 34px 36px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: 14px; box-shadow: var(--shadow-panel); overflow: hidden; }
  .tag { display: inline-flex; align-items: center; gap: 8px; padding: 5px 18px 5px 14px; color: var(--ink-on-fill); background: var(--ink-primary); border-radius: 6px 12px 6px 12px; box-shadow: 4px 6px 0 var(--action); font: 500 20px/1.35 var(--font-title); }
  .clock { font: 700 15px var(--font-text); }
  h1 { margin: 18px 0 2px; font: 400 30px var(--font-title); }
  .sub { margin: 0 0 18px; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .label { display: flex; justify-content: space-between; margin: 0 0 10px; font: 800 12px var(--font-text); color: var(--ink-secondary); }
  .label b { color: var(--ritual-deep); }
  .grid { display: grid; grid-template-columns: 1fr 1.1fr 0.8fr; gap: 32px; margin-top: 22px; padding-top: 20px; border-top: 1px solid var(--line-soft); }
  .task { display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto 8px; column-gap: 8px; row-gap: 4px; margin: 0 0 12px; font: 600 14px var(--font-text); }
  .task .name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .task i { grid-column: 1; height: 8px; border-radius: 4px; background: linear-gradient(90deg, var(--ritual-purple) var(--w), var(--line-soft) var(--w)); }
  .task b { grid-column: 2; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .none { margin: 0; font: 500 13px var(--font-text); color: var(--ink-placeholder); }
  .month { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; justify-items: center; }
  .wd { font: 800 10px var(--font-text); color: var(--ink-placeholder); }
  .dia { position: relative; display: grid; place-items: center; width: 26px; height: 26px; }
  .dia::before { content: ''; position: absolute; width: 17px; height: 17px; transform: rotate(45deg); border-radius: 3px; border: 1px solid #bfe3f3; background: var(--bg-surface); }
  .dia.s1::before { background: #e4f7fd; } .dia.s2::before { background: #9fdcf5; } .dia.s3::before { background: var(--action); }
  .dia.today::before { border: 2px solid var(--action-strong); }
  .dia.later { opacity: 0.4; }
  .dia em { position: relative; font: 700 9px var(--font-text); font-style: normal; color: var(--ink-secondary); }
  .dia.s3 em { color: var(--ink-on-fill); }
  .facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--line-soft); }
  .big { margin: 0; font: 400 22px var(--font-title); }
  .hint { position: absolute; left: 36px; bottom: 22px; margin: 0; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
  .clock-big { position: absolute; left: 1388px; top: 110px; }
  .controls { position: absolute; left: 1288px; top: 500px; width: 560px; box-sizing: border-box; padding: 18px 22px; background: rgb(255 255 255 / 0.96); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); }
</style>
