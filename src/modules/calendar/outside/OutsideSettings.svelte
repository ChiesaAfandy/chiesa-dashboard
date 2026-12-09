<script lang="ts">
  // The Calendar's part of Settings (R12 D3–D9, D13): outside calendars, read-only.
  // Each one: its colour and mark, its name, how fresh its copy is (or why the last
  // fetch failed: the copy stays), Show on Home, Refresh, Remove. Add: a name, the
  // iCal link (kept in Windows Credential Manager, never shown again), a colour;
  // or one click for Indonesian public holidays. Work hours decide "Show on Home:
  // work hours".
  import type { SlotProps } from '../../../core/modules';
  import Select from '../../../kit/Select.svelte';
  import { arrowGroup } from '../../../ui/arrowGroup';
  import { showTime } from '../../../core/rules/showtime.svelte';
  import { HOLIDAYS_LINK, PALETTE, add, change, markOf, outside, refresh, remove, setRemind, setWork, type HomeRule } from './feeds.svelte';

  let { ctx }: SlotProps = $props();

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const RULES: Array<[HomeRule, string]> = [['always', 'Always'], ['work', 'Work hours'], ['never', 'Never']];

  let adding = $state(false);
  let name = $state('');
  let link = $state('');
  let colour = $state<string>(PALETTE[0].hex);
  let error = $state('');
  let saving = $state(false);
  let removing = $state<string | null>(null);

  // Anything that fails says so here, in plain words (review 9 Dec: nothing should fail silently).
  const fail = (e: unknown) => void (error = e instanceof Error ? e.message : String(e));
  const hasHolidays = $derived(outside.feeds.some((f) => f.preset === 'holidays'));
  const freeColour = $derived(PALETTE.find((p) => !outside.feeds.some((f) => f.colour === p.hex))?.hex ?? PALETTE[0].hex);

  function status(id: string): { text: string; bad: boolean } {
    const copy = outside.copies[id];
    if (outside.busy[id]) return { text: 'Fetching…', bad: false };
    const at = copy?.at ? new Date(copy.at) : null;
    const when = at ? `${at.toDateString() === ctx.now.toDateString() ? '' : `${at.getDate()}/${at.getMonth() + 1} `}${showTime(`${String(at.getHours()).padStart(2, '0')}.${String(at.getMinutes()).padStart(2, '0')}`)}` : '';
    if (copy?.error) return { text: when ? `${copy.error} · showing the copy from ${when}` : copy.error, bad: true };
    return { text: when ? `Updated ${when}` : 'Not fetched yet', bad: false };
  }

  function open() {
    adding = true;
    name = '';
    link = '';
    error = '';
    colour = freeColour;
  }
  async function save() {
    if (!name.trim()) return void (error = 'Give it a name (Work, Family…)');
    if (!link.trim()) return void (error = 'Paste the iCal link (it ends in .ics)');
    saving = true;
    error = '';
    try {
      await add(name, link, colour);
      adding = false;
      link = '';
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      saving = false;
    }
  }
  const addHolidays = () => void add('Holidays', HOLIDAYS_LINK, PALETTE[2].hex, { preset: 'holidays' }).catch(fail);
  const setTime = (key: 'from' | 'to', field: HTMLInputElement) => {
    const m = /^(\d{1,2})[.:](\d{2})$/.exec(field.value.trim());
    if (m && Number(m[1]) < 24 && Number(m[2]) < 60) void setWork({ [key]: `${m[1].padStart(2, '0')}.${m[2]}` }).catch(fail);
    else field.value = outside.work[key];
  };
  const toggleDay = (n: number) => void setWork({ days: outside.work.days.includes(n) ? outside.work.days.filter((d) => d !== n) : [...outside.work.days, n].sort() }).catch(fail);
</script>

<p class="group">Outside calendars</p>
{#each outside.feeds as feed (feed.id)}
  {@const s = status(feed.id)}
  <div class="feed">
    <div class="row line1">
      <span class="name"><span class="title"><i class="mark" style:--c={feed.colour}>{markOf(feed)}</i>{feed.name}</span></span>
      {#if removing === feed.id}
        <span class="keys">
          <small class="ask">Remove {feed.name}? Its events leave the Calendar; the journal stays as it is.</small>
          <button class="btn small" onclick={() => (removing = null)}>Keep</button>
          <button class="btn small main" onclick={() => void remove(feed.id).then(() => (removing = null)).catch((e) => { removing = null; fail(e); })}>Remove</button>
        </span>
      {:else}
        <span class="keys">
          <button class="btn small quiet" disabled={outside.busy[feed.id]} onclick={() => void refresh(feed.id)}>Refresh</button>
          <button class="btn small" onclick={() => (removing = feed.id)}>Remove</button>
        </span>
      {/if}
    </div>
    <div class="line2">
      <small class="state" class:bad={s.bad}>{s.text}</small>
      <span class="home"><span>Show on Home</span>
        <Select label="Show {feed.name} on Home" value={feed.home} onchange={(v) => void change(feed.id, { home: v }).catch(fail)}
          options={RULES.map(([rule, word]) => ({ value: rule, label: word }))} />
      </span>
      <span class="colours" use:arrowGroup role="radiogroup" aria-label="Colour of {feed.name}">
        {#each PALETTE as p (p.hex)}
          <button class="swatch" class:on={feed.colour === p.hex} style:--c={p.hex} role="radio" aria-checked={feed.colour === p.hex} title={p.name} aria-label={p.name} onclick={() => void change(feed.id, { colour: p.hex }).catch(fail)}></button>
        {/each}
      </span>
    </div>
  </div>
{:else}
  <div class="row"><span class="name">No outside calendars yet<small>Outlook, Google or any iCal link · read-only, never mixed into the journal</small></span></div>
{/each}

{#if adding}
  <div class="add">
    <label><span>Name</span><input class="field" bind:value={name} placeholder="Work" maxlength="30" /></label>
    <label class="wide"><span>iCal link</span><input class="field" type="password" bind:value={link} placeholder="https://… .ics" autocomplete="off" spellcheck="false" /></label>
    <span class="colours" use:arrowGroup role="radiogroup" aria-label="Colour">
      {#each PALETTE as p (p.hex)}
        <button class="swatch" class:on={colour === p.hex} style:--c={p.hex} role="radio" aria-checked={colour === p.hex} title={p.name} aria-label={p.name} onclick={() => (colour = p.hex)}></button>
      {/each}
    </span>
    <span class="go">
      <button class="btn small" onclick={() => (adding = false)}>Cancel</button>
      <button class="btn small main" disabled={saving} onclick={save}>{saving ? 'Adding…' : 'Add'}</button>
    </span>
    {#if error}<p class="error">{error}</p>{/if}
  </div>
{:else}
  <div class="row">
    <span class="name">Add a calendar<small>Outlook, Google or any iCal link · read-only</small></span>
    <span class="keys">
      {#if !hasHolidays}<button class="btn small quiet" onclick={addHolidays}>+ Indonesian public holidays</button>{/if}
      <button class="btn small" onclick={open}>+ Add a calendar</button>
    </span>
  </div>
  {#if error}<p class="error">{error}</p>{/if}
{/if}

<div class="row">
  <span class="name">Remind me<small>A notification before an outside event, while its calendar shows on Home</small></span>
  <Select label="Remind me before outside events" value={outside.remind} onchange={(v) => void setRemind(v).catch(fail)}
    options={[{ value: 0, label: 'Off' }, { value: 5, label: '5 min before' }, { value: 10, label: '10 min before' }, { value: 15, label: '15 min before' }]} />
</div>

<div class="row work">
  <span class="name">Work hours<small>When work calendars show on Home</small></span>
  <span class="keys">
    <span class="days" use:arrowGroup role="group" aria-label="Work days">
      {#each DAYS as d, i (d)}<button class="day" class:on={outside.work.days.includes(i + 1)} aria-pressed={outside.work.days.includes(i + 1)} onclick={() => toggleDay(i + 1)}>{d.slice(0, 2)}</button>{/each}
    </span>
    <input class="time" value={outside.work.from} maxlength="5" aria-label="Work starts" onchange={(e) => setTime('from', e.currentTarget)} />
    <span class="dash">–</span>
    <input class="time" value={outside.work.to} maxlength="5" aria-label="Work ends" onchange={(e) => setTime('to', e.currentTarget)} />
  </span>
</div>

<style>
  .feed { padding: 2px 0 8px; border-bottom: 1px solid var(--line-soft); }
  .line1 { min-height: 40px; }
  .line2 { display: flex; align-items: center; gap: 14px; padding: 0 4px 0 34px; }
  .state { flex: 1; min-width: 0; }
  .ask { max-width: 260px; }
  .title { display: inline-flex; align-items: center; gap: 8px; }
  .mark { display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 4px; border: 1.5px solid var(--c); border-radius: var(--radius-chip); font: 800 12px var(--font-text); font-style: normal; color: color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .bad { color: var(--ink-primary); }
  .bad::before { content: '!'; display: inline-grid; place-items: center; width: 14px; height: 14px; margin-right: 5px; border-radius: 50%; background: var(--surface-sunken); font: 800 12px/1 var(--font-text); }
  .keys { flex: none; display: inline-flex; align-items: center; gap: 8px; justify-content: flex-end; }
  .home { display: inline-flex; align-items: center; gap: 6px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .colours { display: inline-flex; gap: 2px; }
  /* A 32 px target around a 14 px diamond. */
  .swatch { position: relative; width: 24px; height: 32px; border: none; background: none; cursor: pointer; }
  .swatch::before { content: ''; position: absolute; left: 5px; top: 9px; width: 13px; height: 13px; transform: rotate(45deg); border-radius: 2px; border: 2px solid var(--c); background: transparent; transition: background var(--motion-fast); }
  .swatch.on::before, .swatch:hover::before { background: var(--c); }
  .swatch:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: 6px; }
  .confirm { display: inline-flex; align-items: center; gap: 8px; }
  .add { display: grid; grid-template-columns: 160px 1fr; gap: 10px 12px; align-items: end; margin: 4px 4px 10px; padding: 12px; border: 1px solid var(--line-default); border-radius: 10px; background: var(--bg-canvas); }
  .add label { display: grid; gap: 4px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .field { height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); font: 500 14px var(--font-text); color: var(--ink-primary); }
  .field:focus { outline: none; border-color: var(--action); box-shadow: var(--focus-ring); }
  .go { display: inline-flex; gap: 8px; justify-content: flex-end; }
  .error { grid-column: 1 / -1; margin: 0 4px; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .error::before { content: '!'; display: inline-grid; place-items: center; width: 16px; height: 16px; margin-right: 6px; border-radius: 50%; background: var(--surface-sunken); font: 800 12px/1 var(--font-text); }
  .days { display: inline-flex; gap: 0; }
  .work .name { flex: 1; min-width: 0; }
  .day { min-width: 30px; padding: 0; height: 32px; border: 1px solid transparent; border-radius: 8px; background: none; cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-placeholder); }
  .day.on { border-color: var(--action); background: var(--action-soft); color: var(--action-strong); }
  .day:hover:not(.on) { background: var(--bg-canvas); }
  .dash { color: var(--ink-secondary); }
</style>
