<script lang="ts">
  // The Report window (Ctrl+Alt+/ from any app; src-tauri/src/report.rs).
  // Rust has already taken a screenshot of the monitor under the mouse (a red
  // ring marks the mouse); this box adds what's wrong or what could be better.
  // Your own screenshot (Win+Shift+S, then Ctrl+V here) replaces it.
  // Enter saves to REPORTS.md (+ shots/) in the reports folder; Esc throws it away.
  // The dashboard adds what was on screen, so a report can be fixed without asking.
  import { invoke } from '@tauri-apps/api/core';
  import { emitTo, listen } from '@tauri-apps/api/event';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { onMount } from 'svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';

  type Shot = { path: string; thumb: string; place: string };
  type Kind = 'Bug' | 'Idea';

  let shot = $state<Shot | null>(null);
  let target = $state<string | null>(null); // what was right-clicked in the dashboard
  let pasted = $state<string | null>(null); // a data: URL
  let kind = $state<Kind>('Bug');
  let text = $state('');
  let context = $state({ screen: '', vault: '' });
  let saving = $state(false);
  let problem = $state('');
  let box = $state<HTMLTextAreaElement>();

  const picture = $derived(pasted ?? shot?.thumb ?? null);
  const hide = () => void getCurrentWindow().hide();

  function cancel() {
    void invoke('report_discard', { shot: shot?.path ?? null });
    shot = null;
    hide();
  }

  onMount(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    const stops = [
      listen<{ shot: Shot | null; target: string | null }>('report-open', ({ payload }) => {
        shot = payload.shot;
        target = payload.target;
        pasted = null;
        text = '';
        kind = 'Bug';
        problem = '';
        void emitTo('main', 'report-hello');
        setTimeout(() => box?.focus(), 30);
      }),
      // The dashboard answers with what is on screen and where the journal is.
      listen<{ screen: string; vault: string }>('report-context', ({ payload }) => (context = payload)),
    ];
    return () => stops.forEach((stop) => void stop.then((off) => off()));
  });

  // Ctrl+V with a picture on the clipboard: it replaces the screenshot.
  function onpaste(event: ClipboardEvent) {
    const file = [...(event.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'))?.getAsFile();
    if (!file) return;
    event.preventDefault();
    const reader = new FileReader();
    reader.onload = () => (pasted = String(reader.result));
    reader.readAsDataURL(file);
  }

  const two = (n: number) => String(n).padStart(2, '0');

  async function save() {
    const words = text.trim();
    if (!words || saving) return;
    saving = true;
    const now = new Date();
    const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
    const time = `${two(now.getHours())}.${two(now.getMinutes())}`;
    const [first, ...rest] = words.split('\n');
    const entry = [
      `## ${day} ${time} · ${kind}`,
      `- [ ] ${first}`,
      ...rest.map((line) => `  ${line}`),
      `![screenshot]({shot})`,
      ...(target ? [`_Right-clicked: ${target}_`] : []),
      `_On screen: ${context.screen || 'unknown (the dashboard did not answer)'}${shot && !pasted ? ` · ${shot.place}` : ''}${pasted ? ' · your own screenshot' : ''}_`,
    ].join('\n');
    try {
      const saved = await invoke<{ folder: string; open: number }>('report_save', {
        report: { entry, fileName: `${day}_${time.replace('.', '')}-${two(now.getSeconds())}`, shot: shot?.path ?? null, pasted, vault: context.vault || null },
      });
      void emitTo('main', 'report-saved', saved);
      shot = null;
      hide();
    } catch (error) {
      problem = `Not saved: ${String(error)}`;
    } finally {
      saving = false;
    }
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') cancel();
    else if (event.key === 'Tab') {
      event.preventDefault();
      kind = kind === 'Bug' ? 'Idea' : 'Bug';
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void save();
    }
  }
</script>

<svelte:window {onkeydown} />

<ToolPanel icon="pencil" title="Report" note="a bug or an idea · fixed later in one go" place="left: 0; top: 0; right: 0" onclose={cancel}>
  <div class="report">
    <div class="kinds" role="radiogroup" aria-label="Kind">
      {#each ['Bug', 'Idea'] as k}
        <button class:on={kind === k} role="radio" aria-checked={kind === k} onclick={() => (kind = k as Kind)}>{k === 'Bug' ? 'Something is wrong' : 'An idea'}</button>
      {/each}
      <span class="hint label-s">Tab switches</span>
    </div>
    <textarea bind:this={box} bind:value={text} {onpaste} rows="3"
      placeholder={kind === 'Bug' ? 'What went wrong? (Shift+Enter for a new line)' : 'What could be better?'}></textarea>
    {#if picture}
      <figure>
        <img src={picture} alt="The screenshot that goes with this report" />
        <figcaption class="label-s">{pasted ? 'Your screenshot' : 'Screenshot of this monitor · the red ring is where your mouse was'} · Ctrl+V pastes your own</figcaption>
      </figure>
    {:else}
      <p class="none label-s">No screenshot. Press Win+Shift+S, then Ctrl+V here to add one.</p>
    {/if}
    {#if target}<p class="target label-s">About: {target}</p>{/if}
    {#if problem}<p class="problem label-s">{problem}</p>{/if}
    <div class="row">
      <span class="label-s keys">Enter saves · Esc throws it away</span>
      <button class="save" disabled={!text.trim() || saving} onclick={() => void save()}>Save report</button>
    </div>
  </div>
</ToolPanel>

<style>
  .report { display: grid; gap: var(--space-3); }
  .kinds { display: flex; align-items: center; gap: var(--space-2); }
  .kinds button { height: 30px; padding: 0 var(--space-4); border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface); cursor: pointer; font: inherit; color: var(--ink-primary); }
  .kinds button.on { background: var(--accent-sky); border-color: var(--accent-sky); color: var(--ink-on-fill); }
  .hint { margin-left: auto; color: var(--ink-placeholder); }
  textarea { width: 100%; box-sizing: border-box; padding: var(--space-3); border: 1.5px solid var(--accent-sky); border-radius: var(--radius-row); resize: none; font: 400 16px/1.35 var(--font-text); color: var(--ink-primary); }
  textarea:focus { outline: none; box-shadow: var(--focus-ring); }
  figure { margin: 0; display: grid; gap: var(--space-1); }
  img { width: 100%; max-height: 210px; object-fit: contain; border: 1px solid var(--line-soft); border-radius: var(--radius-row); background: var(--bg-canvas); }
  figcaption, .keys, .none, .target { color: var(--ink-secondary); }
  .target { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .problem { color: var(--signal-red); }
  .row { display: flex; align-items: center; justify-content: space-between; }
  .save { height: 34px; padding: 0 var(--space-5); border: none; border-radius: var(--radius-button); background: var(--accent-sky); color: var(--ink-on-fill); cursor: pointer; font: 600 13px var(--font-text); }
  .save:disabled { opacity: 0.5; cursor: default; }
</style>
