<script lang="ts">
  // The Full page (level 3, Figma "… · Full page"): the journal as a book.
  //   top left   Home · Esc, the level diamonds, the greeting and intention
  //   left       the book spread (1110 × 800): ribbon tabs over the right page,
  //              the bookmark, the page's own left and right page
  //   right      the capture bar, the compass (clock + the other pages as
  //              diamonds, arrow keys too) and the page's widget
  //   bottom right  the system strip (Hide · Overlay · Settings), the same as on Home (App.svelte)
  // The page content comes from the Journal module (`full` and `widget`).
  // A page with `fullFrame: 'own'` (the Calendar) keeps only the top bar,
  // the capture bar and the system strip, and draws the rest itself.
  import { pageCtx } from '../shell/context.svelte';
  import { loaded } from '../../state/modules.svelte';
  import { intention } from '../../core/format/day';
  import { greeting } from '../../core/dates/time';
  import { clock } from '../../state/clock.svelte';
  import { vault } from '../../state/vault.svelte';
  import { intentionFor, settings } from '../../state/settings.svelte';
  import { ui } from '../../state/ui.svelte';
  import CaptureBar from './CaptureBar.svelte';
  import LevelBar from '../../ui/LevelBar.svelte';
  import Compass from './Compass.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  // The Book belongs to one module at a time: the one whose full page is open
  // (`ui.book.module`, or the first module that has this page). Its ribbons
  // are that module's full pages.
  const module = $derived(
    loaded.modules.find((m) => m.def.id === ui.book?.module) ??
      loaded.modules.find((m) => m.pages.some((p) => p.full && p.id === ui.book?.page)),
  );
  const pages = $derived((module?.pages ?? []).filter((p) => p.full));
  const page = $derived(pages.find((p) => p.id === ui.book?.page) ?? pages[0]);
  const ritual = $derived(ui.book?.ritual ? module?.rituals.find((r) => r.id === ui.book!.ritual && r.full) : undefined);
  const doc = $derived(vault.days[vault.today]);
  // The big outlined letters behind the left page, if the page has them ("17" on Day).
  const own = $derived(page?.fullFrame === 'own' && !!page.full);
  const watermark = $derived(page?.watermark?.(ui.book?.date, vault.today) ?? '');

  let capture = $state<{ focus: () => void }>();

  // Opened from Search: scroll to the line and light it up for a moment.
  $effect(() => {
    const id = ui.book?.highlight;
    if (!id) return;
    const wait = setTimeout(() => {
      const row = document.querySelector<HTMLElement>(`.spread [data-id="${CSS.escape(id)}"]`);
      row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      row?.classList.add('found');
      setTimeout(() => row?.classList.remove('found'), 2600);
      if (ui.book) ui.book = { ...ui.book, highlight: undefined };
    }, 250);
    return () => clearTimeout(wait);
  });

  function go(id: string) {
    ui.book = { page: id, module: module?.def.id };
  }

  function onkeydown(event: KeyboardEvent) {
    if (!ui.book) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      capture?.focus();
    }
  }
</script>

<svelte:window {onkeydown} />

{#if ui.book && page}
  <div class="book-screen" class:ritual={!!ritual} style:view-transition-name="level-{module?.def.id ?? 'journal'}">
    <div class="topbar" data-hit>
      <!-- The same Home key as the dock (audit I2), not a plain button. -->
      <Diamond size={64} keycap tone="sky" label="Home" title={ui.book.back ? 'Home' : 'Home · Esc'} onclick={() => (ui.book = null)}><Icon name="house" size={18} weight="bold" /></Diamond>
      <LevelBar ctx={pageCtx} level={3} module={module?.def.id} />
      <div class="hello">
        <p class="greet">{greeting(clock.now)[0].toUpperCase() + greeting(clock.now).slice(1)}, {settings.name}</p>
        <p class="intent">{(doc && intention(doc)) || intentionFor(vault.today)}</p>
      </div>
    </div>

    {#if own}
      <!-- A module with its own full page (the Calendar's board): the capture bar top right, the rest is the page's. -->
      <div class="own-capture" data-hit><CaptureBar bind:this={capture} page="day" /></div>
      {#key `${page.id}:${ui.book.date ?? ''}`}<page.full ctx={pageCtx} date={ui.book.date} />{/key}
    {:else}
      <div class="spread-wrap" data-hit>
        <nav class="ribbons" aria-label="Pages">
          {#each pages as p}
            <button class:on={p.id === page.id} onclick={() => go(p.id)}>{p.name}</button>
          {/each}
        </nav>
        <div class="sheet" aria-hidden="true"></div>
        <div class="spread">
          {#if watermark}<span class="watermark" aria-hidden="true">{watermark}</span>{/if}
          <span class="bookmark" aria-hidden="true"></span>
          {#if ritual}
            <ritual.full ctx={pageCtx} date={ui.book.date} />
          {:else if page.full}
            {#key `${page.id}:${ui.book.date ?? ''}`}<page.full ctx={pageCtx} date={ui.book.date} />{/key}
          {/if}
        </div>
      </div>

      <div class="side" data-hit>
        {#if !ritual}<CaptureBar bind:this={capture} page={page.id} date={ui.book.date} />{/if}
        <Compass pages={pages} current={page.id} onpick={go} plain={!!ritual} />
        {#if ritual?.side}
          <ritual.side ctx={pageCtx} date={ui.book.date} />
        {:else if ritual}
          <p class="saves">Everything here saves to {(ui.book.date ?? vault.today) === vault.today ? 'today' : ui.book.date}.<br />You can come back to any part.</p>
        {:else if page.widget}
          <div class="widget"><page.widget ctx={pageCtx} date={ui.book.date} /></div>
        {/if}
      </div>
    {/if}

  </div>
{/if}

<style>
  .own-capture { position: absolute; left: calc(1288px + 2 * var(--stage-shift, 0px)); top: 24px; width: 560px; }
  .book-screen { position: absolute; inset: 0; animation: open var(--motion-slow) ease-out; }
  .topbar { position: absolute; left: 72px; top: 24px; display: flex; align-items: center; gap: 16px; }
  .hello p { margin: 0; }
  .greet { font: 500 21px/1.2 var(--font-title); }
  .intent { font: 500 13px var(--font-text); color: var(--ink-secondary); }

  /* The spread: 1110 × 800 at x72 y120. Left page 548, right page 562. */
  .spread-wrap { position: absolute; left: 72px; top: 120px; width: 1110px; height: 800px; }
  .sheet { position: absolute; left: -10px; right: -6px; top: 14px; bottom: -42px; background: var(--surface-under); border: 1px solid var(--journal-border); border-radius: 14px; transform: rotate(-0.6deg); box-shadow: var(--shadow-card); }
  .spread {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: 548px 562px;
    background-color: var(--journal-paper);
    background-image: radial-gradient(circle, color-mix(in srgb, var(--shadow-tint) 13%, transparent) 1px, transparent 1.3px);
    background-size: 18px 18px;
    border: 1px solid var(--journal-border);
    border-radius: 14px 30px 14px 14px;
    box-shadow: var(--shadow-panel);
    overflow: hidden;
  }
  /* The spine: a soft shade down the middle. */
  .spread::after { content: ''; position: absolute; left: 520px; top: 0; bottom: 0; width: 56px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--shadow-tint) 7%, transparent) 45%, color-mix(in srgb, var(--shadow-tint) 10%, transparent) 50%, color-mix(in srgb, var(--shadow-tint) 4%, transparent) 56%, transparent); pointer-events: none; }
  .watermark { position: absolute; left: 330px; top: 20px; font: 200 260px/1 var(--font-title); color: transparent; -webkit-text-stroke: 1.2px color-mix(in srgb, var(--accent-sky) 18%, transparent); pointer-events: none; }
  .bookmark { position: absolute; left: 470px; top: -8px; width: 22px; height: 64px; background: var(--accent-sky); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%); z-index: 2; }
  .ritual .bookmark { background: var(--ritual-purple); }
  /* Six ribbons: Timeline's right edge meets the spine, so the last one ends before the book's corner (report 28 Nov 23.39). */
  .ribbons { position: absolute; left: 446px; top: -44px; display: flex; gap: 6px; z-index: 1; }
  .ribbons button { width: 102px; height: 36px; margin-top: 8px; border: 1px solid var(--line-default); border-bottom: none; border-radius: 10px 10px 0 0; background: var(--bg-surface); cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .ribbons button:hover { background: var(--accent-sky-soft); }
  .ribbons button.on { height: 44px; margin-top: 0; color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); font-weight: 700; }
  .ritual .ribbons button.on { background: var(--ritual-purple); border-color: var(--ritual-purple); }
  /* Each page of the spread (the `full` component's two children). */
  .spread :global(.left), .spread :global(.right) { position: relative; min-height: 0; display: flex; flex-direction: column; z-index: 1; }
  .spread :global(.left) { padding: 40px 36px 28px 40px; }
  /* A picker open on one page (When, Move to) sits over the other page, not under it. */
  .spread :global(.left:has([role='dialog'])), .spread :global(.right:has([role='dialog'])) { z-index: 3; }
  .spread :global(.right) { padding: 52px 40px 28px 34px; }

  .side { position: absolute; left: calc(1288px + 2 * var(--stage-shift, 0px)); top: 24px; width: 560px; height: 910px; } /* ends above the system strip */
  .widget { position: absolute; left: 0; top: 676px; bottom: 0; width: 560px; overflow: hidden; }
  .saves { position: absolute; left: 60px; top: 690px; font: 500 20px/1.5 var(--font-text); color: var(--ink-secondary); }

  @keyframes open { from { opacity: 0; transform: translateY(10px) scale(0.99); } }
</style>
