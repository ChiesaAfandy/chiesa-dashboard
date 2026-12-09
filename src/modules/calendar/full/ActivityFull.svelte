<script lang="ts">
  // Calendar · Full page · Activity (Figma 121): the log you can read and
  // keep. Left: the month at a glance, totals, Export as Markdown (to
  // Calendar/Activity/<month>.md) and Copy a day as text. Right: the month's
  // log, newest day first: What matters / Everything, filters by kind, search.
  import { actionDay, activityMarkdown, actionTime, sentence, whereName, type Action } from '../../../core/activity';
  import type { PageProps } from '../../../core/modules';
  import { lastOfMonth, LOG_GROUPS } from '../items';
  import { writeActivity } from '../files';
  import ActivityLog from '../ActivityLog.svelte';
  import MonthGlance from '../MonthGlance.svelte';
  import FullHead from './FullHead.svelte';

  let { ctx, date: shown }: PageProps = $props();
  const monthName = $derived(new Date(`${(shown ?? ctx.today).slice(0, 7)}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' }));
  function goMonth(by: number) {
    const d = new Date(`${(shown ?? ctx.today).slice(0, 7)}-01T12:00:00`);
    d.setMonth(d.getMonth() + by);
    ctx.openFull('activity', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`, undefined, 'calendar');
  }

  const date = $derived(shown ?? ctx.today);
  const month = $derived(date.slice(0, 7));
  let picked = $state<string | undefined>();
  const day = $derived(picked ?? (date === `${month}-01` && month === ctx.today.slice(0, 7) ? ctx.today : date <= ctx.today ? date : ctx.today));

  let actions = $state<Action[]>([]);
  let closed = $state<string[]>([]);
  $effect(() => {
    void ctx.version;
    void ctx.actions(month).then((found) => (actions = found));
    void (ctx.ask('closedDays')?.(`${month}-01`, lastOfMonth(month)) ?? Promise.resolve([])).then((found) => (closed = found));
  });

  let everything = $state(false);
  let query = $state('');
  let show = $state<string[]>(Object.keys(LOG_GROUPS));
  const toggle = (g: string) => (show = show.includes(g) ? show.filter((x) => x !== g) : [...show, g]);
  const CHIP: Record<string, string> = { Done: 'var(--done)', Added: 'var(--accent-sky)', Moved: 'var(--special-gold)', Focus: 'var(--ritual-purple)', Rituals: 'var(--ritual-deep)', Mood: 'var(--journal-mood)' };

  const dayOf = (a: Action) => actionDay(a, ctx.clock.dayStartsAt);
  const inMonth = $derived(actions.filter((a) => dayOf(a).startsWith(month)));
  const counts = $derived(inMonth.filter((a) => a.matters).reduce<Record<string, number>>((c, a) => ((c[dayOf(a)] = (c[dayOf(a)] ?? 0) + 1), c), {}));
  // Newest day first; the picked day leads.
  const dates = $derived.by(() => {
    const all = [...new Set(inMonth.map(dayOf))].sort((a, b) => b.localeCompare(a));
    return [day, ...all.filter((d) => d !== day)];
  });
  const total = (kinds: string[]) => inMonth.filter((a) => kinds.includes(a.kind)).length;
  const focusMinutes = $derived(inMonth.filter((a) => a.kind === 'focus').reduce((n, a) => n + (Number(/^(\d+)/.exec(a.detail ?? '')?.[1]) || 0), 0));
  const daysSoFar = $derived(month === ctx.today.slice(0, 7) ? Number(ctx.today.slice(8)) : Number(lastOfMonth(month).slice(8)));
  const hours = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}` : `${m} min`).trim();

  let note = $state('');
  async function exportMonth() {
    try {
      const path = await writeActivity(month, activityMarkdown(month, actions, ctx.today, ctx.clock.dayStartsAt));
      note = `Saved to ${path}`;
    } catch (error) {
      note = `Could not save: ${error instanceof Error ? error.message : error}`;
    }
  }
  async function copyDay() {
    const lines = actions.filter((a) => dayOf(a) === day && a.matters).map((a) => {
      const text = sentence(a).map(([s]) => s).join('');
      const where = whereName(a.where, ctx.today);
      return `- ${actionTime(a)} ${text}${where ? ` · ${where}` : ''}`;
    });
    await navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    note = `Copied ${lines.length} ${lines.length === 1 ? 'line' : 'lines'} from ${day.slice(8)}/${day.slice(5, 7)}`;
  }
  const openDay = (_: Action, d: string) => ctx.openDay(d);
</script>

<FullHead {ctx} title={monthName} faint={month.slice(0, 4)} sub="Your log: everything you did in the app, kept day by day" active="activity" date={month === ctx.today.slice(0, 7) ? ctx.today : `${month}-01`}
  nav={{ back: () => goMonth(-1), today: () => ctx.openFull('activity', ctx.today, undefined, 'calendar'), next: () => goMonth(1), atToday: month === ctx.today.slice(0, 7) }} />

<aside class="side" data-hit>
  <h2>{new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' })} at a glance</h2>
  <MonthGlance {month} today={ctx.today} {counts} {closed} picked={day} size={36} onpick={(d) => (picked = d)} />
  <p class="label">So far this month</p>
  <dl>
    <div><dt><i style:background="var(--done)"></i>Things done</dt><dd>{total(['done', 'routine'])}</dd></div>
    <div><dt><i style:background="var(--accent-sky)"></i>Lines added</dt><dd>{total(['added'])}</dd></div>
    <div><dt><i style:background="var(--special-gold)"></i>Moved on</dt><dd>{total(['moved'])}</dd></div>
    <div><dt><i style:background="var(--ritual-purple)"></i>Focus</dt><dd>{total(['focus'])} sessions · {hours(focusMinutes)}</dd></div>
    <div><dt><i style:background="var(--ritual-deep)"></i>Days closed</dt><dd>{closed.length} of {daysSoFar}</dd></div>
    <div><dt><i style:background="var(--ink-secondary)"></i>All actions</dt><dd>{inMonth.length}</dd></div>
  </dl>
  <button class="primary" onclick={exportMonth}>Export {new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' })} as Markdown</button>
  <button class="secondary" onclick={copyDay}>Copy {day === ctx.today ? 'today' : `${Number(day.slice(8))}/${Number(day.slice(5, 7))}`} as text</button>
  {#if note}<p class="note">{note}</p>{/if}
</aside>

<section class="main" data-hit>
  <div class="tools">
    <div class="switch">
      <button class:on={!everything} onclick={() => (everything = false)}>What matters</button>
      <button class:on={everything} onclick={() => (everything = true)}>Everything</button>
    </div>
    {#each Object.keys(LOG_GROUPS) as g}
      <button class="chip" class:off={!show.includes(g)} onclick={() => toggle(g)}><i style:background={CHIP[g]}></i>{g}</button>
    {/each}
    <input bind:value={query} placeholder="Filter the log…" aria-label="Filter the log" />
  </div>
  <div class="scroll">
    <ActivityLog actions={inMonth} {dates} today={ctx.today} dayStartsAt={ctx.clock.dayStartsAt} {closed} {everything} {show} {query} onopen={openDay} />
  </div>
</section>

<style>
  .side { position: absolute; left: 72px; top: 212px; width: 400px; height: 800px; box-sizing: border-box; display: flex; flex-direction: column; padding: 22px 24px; background: var(--surface-glass); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); }
  h2 { margin: 0 0 14px; font: 500 19px var(--font-title); }
  .label { margin: 18px 0 6px; padding-top: 14px; border-top: 1px solid var(--line-soft); font: 800 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  dl { margin: 0; display: grid; gap: 10px; }
  dl div { display: flex; justify-content: space-between; align-items: center; }
  dt { display: flex; align-items: center; gap: 10px; font: 500 14px var(--font-text); }
  dt i { width: 8px; height: 8px; border-radius: 50%; }
  dd { margin: 0; font: 800 14px var(--font-text); }
  .primary { margin-top: auto; height: 44px; border: none; border-radius: 12px; background: var(--accent-sky); cursor: pointer; font: 800 14px var(--font-text); color: var(--ink-on-fill); }
  .secondary { margin-top: 8px; height: 38px; border: 1px solid var(--line-default); border-radius: 12px; background: var(--bg-surface); cursor: pointer; font: 700 var(--type-label) var(--font-text); color: var(--ink-primary); }
  .note { margin: 8px 0 0; font: 600 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }

  .main { position: absolute; left: 496px; top: 212px; width: 1352px; height: 722px; /* above the system strip */ box-sizing: border-box; display: flex; flex-direction: column; background: var(--surface-glass); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); overflow: hidden; }
  .tools { flex: none; display: flex; align-items: center; gap: 6px; padding: 18px 24px; }
  .switch { display: flex; padding: 3px; margin-right: 12px; border-radius: 17px; background: var(--accent-sky-soft); }
  .switch button { height: 28px; padding: 0 16px; border: none; border-radius: 14px; background: none; cursor: pointer; font: 700 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }
  .switch button.on { background: var(--fill-strong); color: var(--ink-on-fill); }
  .chip { display: inline-flex; align-items: center; gap: 7px; height: 30px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 700 var(--type-label) var(--font-text); color: var(--ink-primary); }
  .chip i { width: 8px; height: 8px; border-radius: 50%; }
  .chip.off { background: var(--surface-muted); color: var(--ink-placeholder); border-color: var(--line-soft); }
  .chip.off i { opacity: 0.35; }
  input { margin-left: auto; width: 240px; height: 34px; padding: 0 14px; border: 1px solid var(--line-default); border-radius: 17px; font: 500 var(--type-label) var(--font-text); color: var(--ink-primary); background: var(--bg-surface); }
  .scroll { flex: 1; min-height: 0; overflow: auto; }
</style>
