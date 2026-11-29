<script lang="ts">
  // The top of a left page in the Book: the ribbon with ‹ · › chips beside it, the heading
  // and its meta. ‹ › always show (report 26 Nov: on today and this month there was no way
  // back to fill in older days); "Today" / "This month" only when you're away.
  import Ribbon from './Ribbon.svelte';

  let { tag, title, meta = '', tone = 'ink', nav }: {
    tag: string;
    title: string;
    meta?: string;
    tone?: 'ink' | 'ritual';
    nav?: { back: () => void; home: () => void; next: () => void; backLabel: string; homeLabel: string; nextLabel: string; atHome: boolean };
  } = $props();
</script>

<div class="head">
  <div class="row">
    <Ribbon label={tag} {tone} />
    {#if nav}
      <nav aria-label="Before and after">
        <button onclick={nav.back}>‹ {nav.backLabel}</button>
        {#if !nav.atHome}<button onclick={nav.home}>{nav.homeLabel}</button>{/if}
        <button onclick={nav.next}>{nav.nextLabel} ›</button>
      </nav>
    {/if}
  </div>
  <h1>{title}</h1>
  {#if meta}<p>{meta}</p>{/if}
</div>

<style>
  .head { flex: none; display: grid; gap: 2px; margin-bottom: 14px; }
  .row { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
  nav { display: flex; gap: 4px; }
  nav button { height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  nav button:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  h1 { margin: 0; font: 400 30px/1.2 var(--font-title); }
  p { margin: 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
