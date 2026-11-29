<script lang="ts">
  // Routines · Panel (1.2.9): today first (the same chips as the Day page: reminders and habits, one
  // tap to tick, a missed habit's other day), then the reminders and habits with Edit and Pause.
  // Adding one and the month grid are on the full page.
  import type { PageProps } from '../../core/modules';
  import PageHead from './parts/PageHead.svelte';
  import RoutineLine from './parts/RoutineLine.svelte';
  import TodayStrip from './parts/TodayStrip.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { reminders, routines } from './lists';

  let { ctx }: PageProps = $props();
  $effect(() => void ctx.ensurePage('routines'));
  const doc = $derived(ctx.page('routines'));
  const remind = $derived(reminders(doc).filter((r) => r.id));
  const habits = $derived(routines(doc).filter((r) => r.id));
  let editing = $state<string | null>(null);
</script>

<div class="page">
  <PageHead {ctx} onfull={() => ctx.openFull('routines')} tag="Routines" title="Routines" meta="{remind.length} {remind.length === 1 ? 'reminder' : 'reminders'} · {habits.length} {habits.length === 1 ? 'habit' : 'habits'}" />
  <TodayStrip {ctx} date={ctx.today} empty="Nothing to tick today." />
  <ScrollArea>
    <div data-rows role="list">
      <h3 class="group">Daily reminders</h3>
      {#each remind as r (r.id)}<RoutineLine routine={r} {ctx} editing={editing === r.id} onedit={(on) => (editing = on ? r.id! : null)} />
      {:else}<p class="nothing">None yet.</p>{/each}
      <h3 class="group">Habits</h3>
      {#each habits as h (h.id)}<RoutineLine routine={h} {ctx} editing={editing === h.id} onedit={(on) => (editing = on ? h.id! : null)} />
      {:else}<p class="nothing">None yet.</p>{/each}
    </div>
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  [data-rows] { display: grid; gap: 2px; padding: 2px 3px 4px; }
  .group { margin: 10px 0 2px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .group:first-child { margin-top: 0; }
  .nothing { margin: 4px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
</style>
