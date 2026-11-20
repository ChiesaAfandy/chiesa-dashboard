<script lang="ts">
  import Icon from './Icon.svelte';
  // The frame every ritual uses (Figma "Close the day · 1–4", "Month start",
  // "Catch up"): a glass panel under the Today card, so the header and Today
  // stay visible. Header: the ritual's diamond, title and meta, the steps as
  // a line of diamonds ("2 of 4 · On your mind") and Close. Purple; red when late.
  import type { Snippet } from 'svelte';

  let {
    icon = 'moon-stars',
    title,
    meta = '',
    step = 0,
    steps = [],
    late = false,
    onclose,
    children,
    footer,
  }: {
    /** The glyph in the title diamond: ☾ Close the day, ✦ Month start, ! catch up. */
    icon?: string;
    title: string;
    meta?: string;
    /** 1-based current step; 0 = no step line. */
    step?: number;
    /** Step names: "Done today", "On your mind"… */
    steps?: string[];
    late?: boolean;
    onclose: () => void;
    children: Snippet;
    footer: Snippet;
  } = $props();
</script>

<section class="ritual" class:late data-hit aria-label={title}>
  <header>
    <span class="icon" aria-hidden="true"><span><Icon name={icon} size={14} weight="bold" /></span></span>
    <h2>{title}</h2>
    {#if meta}<span class="meta">{meta}</span>{/if}
    <span class="grow"></span>
    {#if steps.length > 1}
      <div class="steps" aria-label="Step {step} of {steps.length}: {steps[step - 1]}">
        <div class="line">
          {#each steps as _, i}
            {#if i > 0}<i class="bar" class:done={i < step}></i>{/if}
            <i class="dot" class:done={i < step - 1} class:now={i === step - 1}></i>
          {/each}
        </div>
        <span>{step} of {steps.length} · {steps[step - 1]}</span>
      </div>
    {/if}
    <button class="btn small close" onclick={onclose}><Icon name="x" size={13} weight="bold" />Close <kbd>Esc</kbd></button>
  </header>
  <div class="body">{@render children()}</div>
  <footer>{@render footer()}</footer>
</section>

<style>
  .ritual {
    --tone: var(--ritual-purple);
    --deep: var(--ritual-deep);
    --soft: var(--ritual-soft);
    position: absolute;
    left: var(--zone-edge);
    top: 480px;
    width: 760px;
    max-height: calc(var(--zone-left-bottom) - 480px);
    display: flex;
    flex-direction: column;
    background: var(--surface-glass);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    overflow: hidden;
    animation: rise var(--motion-base) ease-out;
  }
  .late { --tone: var(--signal-red); --deep: var(--signal-red); --soft: var(--signal-red-soft); border: 1.5px solid var(--signal-red); }
  header { display: flex; align-items: center; gap: 10px; margin: 0 20px; padding: 18px 4px 14px; border-bottom: 1px solid var(--line-soft); }
  .late header { margin: 0; padding: 18px 24px 14px; background: var(--soft); }
  .icon { position: relative; width: 30px; height: 30px; display: grid; place-items: center; flex: none; }
  .icon::before { content: ''; position: absolute; inset: 4.4px; transform: rotate(45deg); background: var(--tone); border-radius: 4px; }
  .icon span { position: relative; display: grid; color: var(--ink-on-fill); }
  h2 { margin: 0; font: 400 21px/1.2 var(--font-title); color: var(--ink-primary); }
  .meta { font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .late .meta { color: var(--signal-red); }
  .grow { flex: 1; }
  .steps { display: grid; justify-items: center; gap: 4px; }
  .line { display: flex; align-items: center; }
  .dot { width: 8px; height: 8px; transform: rotate(45deg); border: 1px solid var(--line-default); background: var(--bg-surface); border-radius: 1.5px; }
  .dot.done { background: var(--tone); border-color: var(--tone); }
  .dot.now { width: 11px; height: 11px; background: var(--tone); border-color: var(--tone); }
  .bar { width: 22px; height: 1px; background: var(--line-default); }
  .bar.done { background: var(--tone); }
  .steps span { font: 600 12px var(--font-text); color: var(--deep); }
  .close { margin-left: 16px; }
  kbd { padding: 2px 5px; border-radius: 5px; background: var(--accent-sky-soft); font: 700 12px/1 var(--font-text); color: var(--accent-sky-deep); }
  .body { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 24px 12px; display: grid; gap: 10px; align-content: start; scrollbar-width: thin; }
  footer { display: flex; align-items: center; gap: 18px; margin: 0 20px; padding: 10px 4px 14px; border-top: 1px solid var(--line-soft); }
  /* Footer parts the rituals use. */
  footer :global(.quiet) { padding: 0; border: none; background: none; cursor: pointer; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  footer :global(.link) { padding: 0; border: none; background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--deep); }
  footer :global(.link[aria-disabled='true']) { cursor: default; opacity: 0.7; }
  footer :global(.spacer) { flex: 1; }
  /* Close the day and the other rituals: Keycap buttons in the ritual's colour (audit R4c 9). */
  footer { --button-main-bg: var(--tone); --button-main-edge: var(--deep); --action: var(--tone); --action-soft: color-mix(in srgb, var(--tone) 14%, var(--surface-card)); --action-strong: var(--deep); }
  footer :global(.next) { display: inline-flex; align-items: center; gap: 10px; padding: 0; border: none; background: none; cursor: pointer; font: 700 14px var(--font-text); color: var(--deep); }
  footer :global(.next i) { position: relative; width: 32px; height: 32px; display: grid; place-items: center; font-style: normal; color: var(--ink-on-fill); }
  footer :global(.next i::before) { content: ''; position: absolute; inset: 5px; transform: rotate(45deg); background: var(--tone); border-radius: 4px; box-shadow: 0 4px 10px color-mix(in srgb, var(--ritual-purple) 35%, transparent); }
  footer :global(.next i b) { position: relative; font-size: 14px; }
  /* Body parts the rituals use. */
  .body :global(h3) { margin: 0; font: 700 14px var(--font-text); color: var(--ink-primary); }
  .body :global(h3 small) { margin-left: 6px; font-weight: 500; font-size: 12px; color: var(--ink-secondary); }
  .body :global(.choices) { display: flex; gap: 14px; flex: none; }
  .body :global(.choices button) { padding: 0 0 2px; border: none; border-bottom: 2px solid transparent; background: none; cursor: pointer; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .body :global(.choices button.on) { color: var(--deep); font-weight: 700; border-bottom-color: var(--tone); }
  .body :global(.note) { margin: 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .body :global(.hand) { margin: 0; font: 400 18px/1.3 var(--font-hand); color: var(--ink-primary); }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
