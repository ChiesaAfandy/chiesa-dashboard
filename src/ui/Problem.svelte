<script lang="ts">
  // Something went wrong: the message on screen instead of a blank window.
  // `fatal` fills the window (the app could not start); otherwise it is a card
  // in the corner and the app keeps running.
  let { text, fatal = false, onclose }: { text: string; fatal?: boolean; onclose?: () => void } = $props();

  let copied = $state(false);
  async function copy() {
    await navigator.clipboard.writeText(text);
    copied = true;
  }
</script>

<div class="problem" class:fatal data-hit role="alert">
  <p class="title">{fatal ? 'The dashboard could not open' : 'Something went wrong'}</p>
  <p class="hint">Send this text to Claude. Ctrl+Shift+I shows the full console.</p>
  <pre>{text}</pre>
  <div class="actions">
    <button onclick={copy}>{copied ? 'Copied' : 'Copy text'}</button>
    <button onclick={() => location.reload()}>Reload</button>
    {#if onclose}<button onclick={onclose}>Hide</button>{/if}
  </div>
</div>

<style>
  .problem {
    position: absolute;
    right: 24px;
    top: 24px;
    width: 560px;
    max-height: 420px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 18px 20px;
    color: var(--ink-primary);
    background: rgba(255, 255, 255, 0.96);
    border: 1px solid #f2b8b5;
    border-radius: 16px;
    box-shadow: var(--shadow-pop);
    z-index: 1000;
  }
  .problem.fatal {
    left: 50%;
    top: 50%;
    right: auto;
    transform: translate(-50%, -50%);
    width: 820px;
    max-height: 640px;
  }
  .title { margin: 0; font-size: 18px; font-weight: 600; color: #b3261e; }
  .hint { margin: 0; font-size: 13px; color: var(--ink-secondary); }
  pre {
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 10px 12px;
    overflow: auto;
    font: 12px/1.5 ui-monospace, Consolas, monospace;
    white-space: pre-wrap;
    word-break: break-word;
    background: #faf6f6;
    border-radius: 8px;
    user-select: text;
  }
  .actions { display: flex; gap: 8px; }
  button {
    padding: 5px 14px;
    font-size: 13px;
    color: var(--ink-primary);
    background: white;
    border: 1px solid var(--line-soft, #d9e1ea);
    border-radius: 12px;
    cursor: pointer;
  }
</style>
