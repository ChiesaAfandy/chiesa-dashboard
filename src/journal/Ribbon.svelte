<script lang="ts">
  // The dark page ribbon ("◇ Today") with its sky shadow copy (Figma: 150 × 40,
  // offset 4,6). `tone="ritual"` makes it purple, for Close the day in the Book.
  let { label, tone = 'ink' }: { label: string; tone?: 'ink' | 'ritual' } = $props();
</script>

<span class="ribbon {tone}"><span class="mark"></span>{label}</span>

<style>
  .ribbon {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 150px;
    height: 40px;
    padding: 0 18px 0 22px;
    color: var(--ink-on-fill);
    font: 500 21px/1 var(--font-title);
    isolation: isolate;
    flex: none;
  }
  .ribbon::before { content: ''; position: absolute; inset: 0; z-index: -1; background: var(--ink-primary); border-radius: 8px; box-shadow: 4px 6px 0 var(--accent-sky); transform: skewX(-6deg); }
  .ritual { font-size: 18px; min-width: 180px; }
  .ritual::before { background: var(--ritual-purple); box-shadow: none; border-radius: 4px; transform: none; }
  .mark { width: 12px; height: 12px; transform: rotate(45deg); border: 1.5px solid currentColor; border-radius: 2px; }
</style>
