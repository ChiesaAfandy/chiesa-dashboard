<script lang="ts">
  // The tag manager (Figma "Settings · tags"). Click a name to rename it, a
  // dot to change its colour. Renaming and colours only change settings.json:
  // the journal keeps "#fx" in its lines. Deleting a tag moves its lines to
  // Me (the default, which can't be deleted); Undo is in the toast.
  import type { Tag } from '../../core/model';
  import type { PageContext } from '../../core/modules';

  let { ctx, onclose }: { ctx: PageContext; onclose: () => void } = $props();

  const COLOURS = ['#2F80C9', '#C9772E', '#2E9E6B', '#B8456E', '#6A6C8C', '#8A7BEF', '#0B8DC2', '#D4A017', '#C2410C', '#0F766E'];
  const tags = $derived(ctx.prefs.shared.tags);
  let colouring = $state<string | null>(null);
  let adding = $state(false);
  let short = $state('');
  let name = $state('');

  const change = (key: string, patch: Partial<Tag>) =>
    void ctx.prefs.update((s) => {
      const tag = s.tags.find((t) => t.key === key);
      if (tag) Object.assign(tag, patch);
    });

  async function remove(tag: Tag) {
    await ctx.run('tag.remove', { key: tag.key });
    await ctx.prefs.update((s) => void (s.tags = s.tags.filter((t) => t.key !== tag.key)));
  }

  function add() {
    const key = short.trim().toLowerCase().replace(/[^\p{L}\p{N}_-]/gu, '');
    if (!key || tags.some((t) => t.key === key)) return;
    const colour = COLOURS.find((c) => !tags.some((t) => t.color === c)) ?? COLOURS[0];
    void ctx.prefs.update((s) => void s.tags.splice(s.tags.length - 1, 0, { key, short: short.trim(), name: name.trim() || short.trim(), color: colour }));
    short = name = '';
    adding = false;
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (colouring) colouring = null;
      else onclose();
    }
  }
</script>

<!-- Capture phase: Esc closes this part first, not the whole panel. -->
<svelte:window onkeydowncapture={onkeydown} />

<section class="tags" data-hit aria-label="Tags">
  <h3>Tags</h3>
  <p class="hint label-s">Click a name to rename it, a dot to change its colour.</p>
  {#each tags as tag (tag.key)}
    <div class="tag" style:--c={tag.color}>
      <button class="dot" aria-label="Colour of {tag.name}" onclick={() => (colouring = colouring === tag.key ? null : tag.key)}></button>
      <input class="short" value={tag.short} maxlength="4" aria-label="Short name" onchange={(e) => change(tag.key, { short: e.currentTarget.value.trim() || tag.short })} />
      <input class="name" value={tag.name} aria-label="Name" onchange={(e) => change(tag.key, { name: e.currentTarget.value.trim() || tag.name })} />
      {#if tag.key === 'me'}
        <span class="default label-s">default</span>
      {:else}
        <button class="delete label-s" onclick={() => void remove(tag)}>delete</button>
      {/if}
      {#if colouring === tag.key}
        <div class="palette">
          {#each COLOURS as colour}
            <button style:--c={colour} class:on={colour === tag.color} aria-label="Colour {colour}" onclick={() => { change(tag.key, { color: colour }); colouring = null; }}></button>
          {/each}
        </div>
      {/if}
    </div>
  {/each}
  {#if adding}
    <div class="tag new">
      <span class="dot" style:--c="var(--line-strong)"></span>
      <input class="short" bind:value={short} maxlength="4" placeholder="Abc" aria-label="Short name" />
      <input class="name" bind:value={name} placeholder="what it is for" aria-label="Name" onkeydown={(e) => e.key === 'Enter' && add()} />
      <button class="add label-s" onclick={add}>add</button>
    </div>
  {/if}
  <div class="foot">
    <button class="new-tag" onclick={() => (adding = true)}>+ New tag</button>
    <span class="label-s">Removing a tag moves its items to Me.</span>
  </div>
</section>

<style>
  .tags { position: absolute; left: 1000px; top: 380px; width: 520px; padding: 22px 24px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); animation: rise var(--motion-base) ease-out; }
  h3 { margin: 0 0 6px; font: 500 22px var(--font-title); color: var(--ink-primary); }
  .hint { margin: 0 0 14px; color: var(--ink-secondary); }
  .tag { position: relative; display: flex; align-items: center; gap: 12px; height: 38px; margin-bottom: 8px; padding: 0 12px; border-radius: 8px; background: var(--surface-card); }
  .tag:focus-within { background: var(--accent-sky-soft); }
  /* 14 px dot, 28 px to click. */
  .dot { flex: none; width: 28px; height: 28px; margin: 0 -7px; padding: 0; border: none; border-radius: 50%; background: radial-gradient(circle, var(--c) 6.5px, transparent 7.5px); cursor: pointer; }
  input { border: none; background: none; outline: none; font: 500 14px var(--font-text); color: var(--ink-primary); }
  .short { width: 42px; font-weight: 700; color: var(--c); }
  .name { flex: 1; min-width: 0; }
  .delete, .add { border: none; background: none; cursor: pointer; color: var(--signal-red); font-weight: 700; }
  .add { color: var(--accent-sky-deep); }
  .default { color: var(--ink-secondary); }
  .palette { position: absolute; left: 0; top: 40px; z-index: 2; display: flex; gap: 8px; padding: 10px 12px; border-radius: 10px; background: var(--surface-card); box-shadow: var(--shadow-pop); }
  .palette button { width: 28px; height: 28px; padding: 0; border: 2px solid var(--surface-card); border-radius: 50%; background: var(--c); cursor: pointer; box-shadow: 0 0 0 1px var(--line-default); }
  .palette button.on { box-shadow: 0 0 0 2px var(--ink-primary); }
  .foot { display: flex; align-items: center; gap: 12px; margin-top: 6px; color: var(--ink-secondary); }
  .new-tag { height: 34px; padding: 0 14px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); }
</style>
