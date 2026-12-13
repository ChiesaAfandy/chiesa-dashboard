<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  // The Report window (Ctrl+Alt+/ from any app; src-tauri/src/report.rs).
  // Rust has already taken a screenshot of the monitor under the mouse (a red
  // ring marks the mouse); this box adds what's wrong or what could be better.
  // More pictures and videos: Ctrl+V a picture, drop files on the box, "Add files…",
  // or the screen recording you just made (Win+Shift+R), which the box offers.
  // Enter saves to REPORTS.md (+ shots/) in the reports folder; Esc throws it away.
  // The dashboard adds what was on screen, so a report can be fixed without asking.
  import { invoke, isTauri } from '@tauri-apps/api/core';
  import { emitTo, listen } from '@tauri-apps/api/event';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { getCurrentWebview } from '@tauri-apps/api/webview';
  import { open as pick } from '@tauri-apps/plugin-dialog';
  import { onMount } from 'svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';

  type Shot = { path: string; thumb: string; place: string };
  type Kind = 'Bug' | 'Idea';

  /** A picture or video going with the report: a file (path) or a pasted picture (data). */
  type Item = { kind: 'picture' | 'video'; name: string; path?: string; data?: string; ext?: string; thumb?: string; clip?: string };
  type Recording = { path: string; name: string; mb: number; minutes: number };
  const VIDEO = /\.(mp4|mkv|webm|mov|avi|wmv)$/i;
  const MEDIA = /\.(png|jpe?g|gif|webp|bmp|mp4|mkv|webm|mov|avi|wmv)$/i; // what a report keeps (src-tauri/src/places.rs SHOT_TYPES)

  let shot = $state<Shot | null>(null);
  let items = $state<Item[]>([]);
  let recording = $state<Recording | null>(null); // offered, not yet added
  let reading = $state(0); // pasted files still being read (Save waits)
  let target = $state<string | null>(null); // what was right-clicked in the dashboard
  let kind = $state<Kind>('Bug');
  let text = $state('');
  let context = $state({ screen: '' });
  let saving = $state(false);
  let problem = $state('');
  let box = $state<HTMLTextAreaElement>();

  const nameOf = (path: string) => path.split(/[\\/]/).pop() ?? path;
  function addPaths(paths: string[]) {
    const other = paths.filter((p) => !MEDIA.test(p));
    if (other.length) problem = `Only pictures and videos can be added: ${other.map(nameOf).join(', ')}`;
    for (const path of paths.filter((p) => MEDIA.test(p))) if (!items.some((i) => i.path === path)) items.push({ kind: VIDEO.test(path) ? 'video' : 'picture', name: nameOf(path), path });
  }
  function remove(item: Item) {
    if (item.path === shot?.path) void invoke('report_discard', { shot: shot?.path ?? null });
    items = items.filter((i) => i !== item);
  }
  async function addFiles() {
    const chosen = await pick({ multiple: true, title: 'Add pictures or videos', filters: [{ name: 'Pictures and videos', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'mp4', 'mkv', 'webm', 'mov', 'avi', 'wmv'] }] });
    if (chosen) addPaths(Array.isArray(chosen) ? chosen : [chosen]);
    box?.focus();
  }
  function addRecording() {
    if (recording) addPaths([recording.path]);
    recording = null;
    box?.focus();
  }
  const hide = () => void getCurrentWindow().hide();

  function cancel() {
    if (items.some((i) => i.path === shot?.path)) void invoke('report_discard', { shot: shot?.path ?? null });
    shot = null;
    items = [];
    hide();
  }

  onMount(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    const stops = [
      listen<{ shot: Shot | null; target: string | null }>('report-open', ({ payload }) => {
        shot = payload.shot;
        target = payload.target;
        items = shot ? [{ kind: 'picture', name: 'Screenshot', path: shot.path, thumb: shot.thumb }] : [];
        recording = null;
        void invoke<Recording | null>('report_recent_recording').then((found) => (recording = found));
        text = '';
        kind = 'Bug';
        problem = '';
        void emitTo('main', 'report-hello');
        setTimeout(() => box?.focus(), 30);
      }),
      // The dashboard answers with what is on screen and where the journal is.
      listen<{ screen: string }>('report-context', ({ payload }) => (context = payload)),
    ];
    // Files dropped on the box.
    if (isTauri())
      stops.push(getCurrentWebview().onDragDropEvent(({ payload }) => {
        if (payload.type === 'drop') addPaths(payload.paths);
      }));
    return () => stops.forEach((stop) => void stop.then((off) => off()));
  });

  // Ctrl+V: a picture (Win+Shift+S), or files copied in a folder or with Snipping
  // Tool's Copy button (pictures and videos, several at once) are added to the report.
  const BIGGEST = 100 * 1024 * 1024; // bigger ones: drop or Add files… (copied, not sent through the window)
  function onpaste(event: ClipboardEvent) {
    const files = [...(event.clipboardData?.items ?? [])].filter((i) => i.kind === 'file').map((i) => i.getAsFile()).filter((f): f is File => !!f);
    const usable = files.filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/') || VIDEO.test(f.name));
    if (!usable.length) return;
    event.preventDefault();
    for (const file of usable) {
      if (file.size > BIGGEST) {
        problem = `${file.name} is over 100 MB: drop it on the box or use Add files… instead.`;
        continue;
      }
      const video = !file.type.startsWith('image/');
      const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : video ? 'mp4' : 'png';
      reading++;
      const reader = new FileReader();
      reader.onload = () => {
        const data = String(reader.result);
        items.push(video
          ? { kind: 'video', name: file.name || 'Pasted video', data, ext, clip: URL.createObjectURL(file) }
          : { kind: 'picture', name: file.name && file.name !== 'image.png' ? file.name : 'Pasted picture', data, ext, thumb: data });
      };
      reader.onloadend = () => reading--;
      reader.readAsDataURL(file);
    }
  }

  const two = (n: number) => String(n).padStart(2, '0');

  async function save() {
    const words = text.trim();
    if (!words || saving || reading) return;
    saving = true;
    const now = new Date();
    const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
    const time = `${two(now.getHours())}.${two(now.getMinutes())}`;
    const [first, ...rest] = words.split('\n');
    const entry = [
      `## ${day} ${time} · ${kind}`,
      `- [ ] ${first}`,
      ...rest.map((line) => `  ${line}`),
      `{files}`,
      ...(target ? [`_Right-clicked: ${target}_`] : []),
      `_On screen: ${context.screen || 'unknown (the dashboard did not answer)'}${shot && items.some((i) => i.path === shot?.path) ? ` · ${shot.place}` : ''}_`,
    ].join('\n');
    try {
      const saved = await invoke<{ folder: string; open: number }>('report_save', {
        report: { entry, fileName: `${day}_${time.replace('.', '')}-${two(now.getSeconds())}`, files: items.map(({ path, data, ext }) => ({ path: path ?? null, data: data ?? null, ext: ext ?? null })) },
      });
      void emitTo('main', 'report-saved', saved);
      shot = null;
      items = [];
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
    </div>
    <textarea bind:this={box} bind:value={text} {onpaste} rows="3"
      placeholder={kind === 'Bug' ? 'What went wrong? (Shift+Enter for a new line)' : 'What could be better?'}></textarea>
    <div class="items">
      {#each items as item (item)}
        <div class="item" title={item.path ?? item.name}>
          {#if item.thumb}<img src={item.thumb} alt={item.name} />{:else if item.clip}<video src="{item.clip}#t=0.1" muted preload="metadata"></video><span class="play"><Icon name="play" size={14} weight="fill" /></span>{:else}<span class="file"><Icon name={item.kind === 'video' ? 'video-camera' : 'copy'} size={16} /></span>{/if}
          <span class="name label-s">{item.name}</span>
          <button class="x" aria-label="Remove {item.name}" onclick={() => remove(item)}>×</button>
        </div>
      {/each}
      <button class="add" onclick={() => void addFiles()}><span>+</span><span class="label-s">Add files…</span></button>
    </div>
    {#if recording}
      <button class="offer label-s" onclick={addRecording}><Icon name="video-camera" size={13} weight="bold" /> Add your screen recording from {recording.minutes ? `${recording.minutes} min ago` : 'just now'} ({recording.name}, {recording.mb} MB)</button>
    {/if}
    <p class="none label-s">Ctrl+V pastes pictures or copied videos · drop files here · Win+Shift+R records the screen (stop it, then open this box)</p>
    {#if target}<p class="target label-s">About: {target}</p>{/if}
    {#if problem}<p class="problem label-s">{problem}</p>{/if}
    <div class="row">
      <button class="save" disabled={!text.trim() || saving || reading > 0} onclick={() => void save()}>{reading ? 'Adding…' : 'Save report'}</button>
    </div>
  </div>
</ToolPanel>

<style>
  .report { display: grid; gap: var(--space-3); }
  .kinds { display: flex; align-items: center; gap: var(--space-2); }
  .kinds button { height: 30px; padding: 0 var(--space-4); border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface); cursor: pointer; font: inherit; color: var(--ink-primary); }
  .kinds button.on { background: var(--accent-sky); border-color: var(--accent-sky); color: var(--ink-on-fill); }
  textarea { width: 100%; box-sizing: border-box; padding: var(--space-3); border: 1.5px solid var(--accent-sky); border-radius: var(--radius-row); resize: none; font: 400 16px/1.35 var(--font-text); color: var(--ink-primary); }
  textarea:focus { outline: none; box-shadow: var(--focus-ring); }
  .items { display: flex; gap: var(--space-2); overflow-x: auto; padding-bottom: 2px; }
  .item, .add { position: relative; flex: none; width: 150px; height: 112px; display: grid; grid-template-rows: 1fr auto; border: 1px solid var(--line-soft); border-radius: var(--radius-row); background: var(--bg-canvas); overflow: hidden; }
  .item img, .item video { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
  .file { display: grid; place-items: center; font-size: 30px; color: var(--accent-sky); }
  .name { padding: 2px 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink-secondary); background: var(--bg-surface); }
  .play { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%); width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: var(--surface-glass-soft); color: var(--accent-sky); }
  .x { position: absolute; top: 4px; right: 4px; width: 22px; height: 22px; border: none; border-radius: 50%; background: var(--bg-surface); color: var(--ink-primary); cursor: pointer; line-height: 1; }
  .x:hover { color: var(--signal-red); }
  .add { place-items: center; grid-template-rows: auto auto; align-content: center; cursor: pointer; border-style: dashed; color: var(--accent-sky); font: inherit; font-size: 22px; }
  .offer { justify-self: start; padding: 6px var(--space-3); border: 1px solid var(--accent-sky); border-radius: var(--radius-button); background: var(--bg-surface); color: var(--accent-sky); cursor: pointer; }
  .none, .target { color: var(--ink-secondary); }
  .target { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .problem { color: var(--signal-red); }
  .row { display: flex; align-items: center; justify-content: flex-end; }
  .save { height: 34px; padding: 0 var(--space-5); border: none; border-radius: var(--radius-button); background: var(--accent-sky); color: var(--ink-on-fill); cursor: pointer; font: 600 13px var(--font-text); }
  .save:disabled { opacity: 0.5; cursor: default; }
</style>
