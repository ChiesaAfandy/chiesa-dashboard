<script lang="ts">
  // The small line that opens under a row to write a note (–) or a feeling (=)
  // about it, like on paper. Tab switches – / =, Enter saves, Esc closes.
  let { onsave, onclose }: { onsave: (mark: 'note' | 'mood', text: string) => void; onclose: () => void } = $props();

  let mark = $state<'note' | 'mood'>('note');
  let text = $state('');
  let input: HTMLInputElement;
  $effect(() => input.focus());

  function onkeydown(event: KeyboardEvent) {
    event.stopPropagation();
    if (event.key === 'Enter' && text.trim()) {
      onsave(mark, text);
      text = '';
    } else if (event.key === 'Escape') onclose();
    else if (event.key === 'Tab') mark = mark === 'note' ? 'mood' : 'note';
    else return;
    event.preventDefault();
  }
</script>

<div class="under" class:mood={mark === 'mood'}>
  <span class="marks">
    <button class:on={mark === 'note'} title="A note (–)" tabindex="-1" onclick={() => (mark = 'note')}>–</button>
    <button class:on={mark === 'mood'} title="A feeling (=)" tabindex="-1" onclick={() => (mark = 'mood')}>=</button>
  </span>
  <input bind:this={input} bind:value={text} {onkeydown} onblur={() => !text.trim() && onclose()}
    placeholder={mark === 'note' ? 'a note about it…' : 'how it felt…'} aria-label="Write under this line" />
  <span class="keys label-s">Tab – / = · Enter</span>
</div>

<style>
  .under { display: flex; align-items: center; gap: 6px; min-height: 30px; margin: 0 0 2px 36px; padding: 0 8px 0 2px; border: 1px dashed var(--line-default); border-radius: 8px; background: var(--bg-surface); }
  .marks { display: flex; }
  button { width: 24px; height: 24px; padding: 0; border: none; border-radius: 6px; background: none; cursor: pointer; font: 500 17px/1 var(--font-title); color: var(--ink-placeholder); }
  button.on { color: var(--ink-primary); background: var(--accent-sky-soft); }
  .mood button.on { color: var(--journal-mood); }
  input { flex: 1; min-width: 0; border: none; background: none; outline: none; font: 500 16px var(--font-text); color: var(--ink-primary); }
  .mood input { color: var(--journal-mood); }
  .keys { color: var(--ink-placeholder); font-size: 11px; }
</style>
