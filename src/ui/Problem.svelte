<script lang="ts">
  // Something went wrong (compass §11 rule 7): plain words first (what happened, what to
  // do), the technical text folded under Details, and the log folder one click away.
  // `fatal` fills the window (the app could not start); otherwise it is a card in the
  // corner and the app keeps running.
  import { openFolder } from '../platform/native';
  let { text, fatal = false, onclose }: { text: string; fatal?: boolean; onclose?: () => void } = $props();

  let copied = $state(false);
  async function copy() {
    await navigator.clipboard.writeText(text);
    copied = true;
  }
  const first = $derived(text.split('\n')[0].slice(0, 160));
</script>

<div class="problem" class:fatal data-hit role="alert">
  <p class="title">{fatal ? 'The dashboard could not open' : 'That didn’t work'}</p>
  <p class="hint">{fatal ? 'Reload to try again. If it keeps happening, copy the details and send them to Claude.' : 'Nothing was lost. You can carry on; if it happens again, copy the details and send them to Claude.'}</p>
  <details>
    <summary>Details</summary>
    <pre>{text}</pre>
  </details>
  <p class="first label-s">{first}</p>
  <div class="actions">
    <button class="btn small" onclick={copy}>{copied ? 'Copied' : 'Copy details'}</button>
    <button class="btn small" onclick={() => void openFolder('logs')}>Open log folder</button>
    <button class="btn small" onclick={() => location.reload()}>Reload</button>
    {#if onclose}<button class="btn small quiet" onclick={onclose}>Dismiss</button>{/if}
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
    background: var(--surface-card); /* opaque: nothing behind may show through an error */
    border: 1px solid var(--problem-line);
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
  .title { margin: 0; font-size: 18px; font-weight: 600; color: var(--problem-text); }
  .hint { margin: 0; font-size: 13px; color: var(--ink-secondary); }
  details summary { cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .first { margin: 0; color: var(--ink-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  pre {
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 10px 12px;
    overflow: auto;
    font: 12px/1.5 ui-monospace, Consolas, monospace;
    white-space: pre-wrap;
    word-break: break-word;
    background: var(--problem-wash);
    border-radius: 8px;
    user-select: text;
  }
  .actions { display: flex; gap: 8px; }
</style>
