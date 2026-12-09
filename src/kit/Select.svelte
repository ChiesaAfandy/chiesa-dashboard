<script lang="ts" generics="T extends string | number">
  // A choice from a short list (report 9 Dec 09.50: the browser's own dropdown looked messy and
  // unlike the app). Closed it reads like the other Settings values (sky words + a caret); open it
  // is the app's own list, the same card as the popovers: the chosen one ticked, arrows move,
  // Enter or a click picks, Esc or a press outside closes (and only that: Settings stays open).
  import { stageZoom } from '../ui/stage';
  import Icon from '../ui/Icon.svelte';

  let { value, options, onchange, label }: { value: T; options: { value: T; label: string }[]; onchange: (value: T) => void; label: string } = $props();

  let open = $state(false);
  let active = $state(0);
  let button: HTMLButtonElement;
  const current = $derived(options.find((o) => o.value === value)?.label ?? String(value));
  const id = `select-${Math.random().toString(36).slice(2, 8)}`;

  function show() {
    active = Math.max(0, options.findIndex((o) => o.value === value));
    open = true;
  }
  function pick(i: number) {
    open = false;
    if (options[i] && options[i].value !== value) onchange(options[i].value);
    button?.focus({ preventScroll: true });
  }

  // The list lives at the top of the stage, not inside the panel: a panel's transform would make
  // "fixed" mean "fixed to the panel" and put the list in the wrong place (seen 9 Dec).
  function place(node: HTMLElement) {
    (document.querySelector('main') ?? document.body).appendChild(node);
    const onDown = (event: PointerEvent) => {
      if (!node.contains(event.target as Node) && !button.contains(event.target as Node)) open = false;
    };
    // Anything scrolling or resizing under it would leave it floating in the wrong place: close.
    const onMove = (event: Event) => {
      if (!node.contains(event.target as Node)) open = false;
    };
    const timer = setTimeout(() => document.addEventListener('pointerdown', onDown, true));
    window.addEventListener('scroll', onMove, true);
    window.addEventListener('resize', onMove);
    const z = stageZoom();
    const anchor = button.getBoundingClientRect();
    node.style.position = 'fixed';
    node.style.minWidth = `${Math.max(140, anchor.width / z)}px`;
    node.style.right = `${(window.innerWidth - anchor.right) / z}px`;
    const below = anchor.bottom / z + 4;
    node.style.top = `${below + node.offsetHeight > window.innerHeight / z - 16 ? Math.max(16, anchor.top / z - node.offsetHeight - 4) : below}px`;
    (node.querySelector('[aria-selected="true"]') as HTMLElement | null)?.focus({ preventScroll: true });
    return {
      destroy: () => {
        clearTimeout(timer);
        document.removeEventListener('pointerdown', onDown, true);
        window.removeEventListener('scroll', onMove, true);
        window.removeEventListener('resize', onMove);
        node.remove();
      },
    };
  }

  function onbuttonkey(event: KeyboardEvent) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      show();
    }
  }
  function onlistkey(event: KeyboardEvent) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.stopPropagation();
      if (event.key === 'Escape') event.preventDefault();
      open = false;
      button.focus({ preventScroll: true });
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      active = (active + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length;
      ((event.currentTarget as HTMLElement).children[active] as HTMLElement)?.focus({ preventScroll: true });
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      active = event.key === 'Home' ? 0 : options.length - 1;
      ((event.currentTarget as HTMLElement).children[active] as HTMLElement)?.focus({ preventScroll: true });
    }
  }
</script>

<button bind:this={button} class="value select" class:open aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} aria-label="{label}: {current}"
  onclick={() => (open ? (open = false) : show())} onkeydown={onbuttonkey}>
  {current}<Icon name="caret-down" size={12} weight="bold" />
</button>
{#if open}
  <div class="list" role="listbox" {id} aria-label={label} tabindex="-1" data-hit data-neutral use:place onkeydown={onlistkey}>
    {#each options as o, i (o.value)}
      <button class="option" role="option" aria-selected={o.value === value} tabindex={i === active ? 0 : -1} onclick={() => pick(i)}>
        <span class="tick">{#if o.value === value}<Icon name="check" size={12} weight="bold" />{/if}</span>{o.label}
      </button>
    {/each}
  </div>
{/if}

<style>
  .select { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 2px; border: none; background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--accent-sky-deep); }
  .select:hover, .select.open { text-decoration: underline; }
  .select:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: 6px; }
  .list { z-index: 30; display: grid; padding: 4px; background: var(--bg-surface); border: 1px solid var(--line-soft); border-radius: 12px; box-shadow: var(--shadow-pop); animation: rise var(--motion-fast) ease-out; }
  .list:focus { outline: none; }
  .option { display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 12px 0 6px; border: none; border-radius: 8px; background: none; cursor: pointer; text-align: left; white-space: nowrap; font: 500 13px var(--font-text); color: var(--ink-primary); transition: background var(--motion-fast); }
  .option:hover, .option:focus-visible { outline: none; background: var(--bg-canvas); }
  .option[aria-selected='true'] { font-weight: 700; color: var(--accent-sky-deep); }
  .option:active { transform: scale(var(--press-scale)); transition-duration: var(--press-in); }
  .tick { display: inline-grid; place-items: center; width: 14px; color: var(--accent-sky-deep); }
  @keyframes rise { from { opacity: 0; transform: translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { .list { animation: none; } }
</style>
