<script lang="ts">
  // The tabs of a sheet, panel or page (R4b): one component everywhere, the R2
  // segmented switch (a sunken track, the selected tab a lifted white key).
  // WAI-ARIA tabs: one Tab stop (the selected tab), ← → Home End move and select.
  let {
    items,
    value,
    onselect,
    size = 'small',
    label,
    disabled = false,
  }: {
    items: readonly { id: string; name: string }[];
    value: string;
    onselect: (id: string) => void;
    size?: 'small' | 'large';
    label: string;
    /** All tabs locked (a running Focus session keeps its mode). */
    disabled?: boolean;
  } = $props();

  function onkeydown(event: KeyboardEvent) {
    const at = items.findIndex((i) => i.id === value);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: items.length - 1 }[event.key];
    if (to === undefined || disabled) return;
    event.preventDefault();
    event.stopPropagation(); // the sheet's own ← → page flip must not run twice
    const next = items[(to + items.length) % items.length];
    onselect(next.id);
    const list = event.currentTarget as HTMLElement;
    queueMicrotask(() => list.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="segmented {size}" role="tablist" aria-label={label} {onkeydown}>
  {#each items as item (item.id)}
    <button class="btn small" role="tab" aria-selected={item.id === value} tabindex={item.id === value ? 0 : -1} {disabled} onclick={() => onselect(item.id)}>{item.name}</button>
  {/each}
</div>

<style>
  .segmented > :global(.btn[aria-selected='true']:disabled) { opacity: 1; }
  .large > :global(.btn) { height: 36px; padding: 0 22px; font-size: 15px; }
</style>
