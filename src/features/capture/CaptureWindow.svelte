<script lang="ts">
  // The small Capture window (Ctrl+Alt+. from any app; src-tauri/src/capture.rs).
  // It only draws the box: the dashboard window writes the line (and shows
  // Undo), so files are written in one place. Enter or Esc hides the window,
  // and Windows gives the keyboard back to the app you were in.
  import { emitTo, listen } from '@tauri-apps/api/event';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { onMount } from 'svelte';
  import type { CaptureRoute } from '../../core/capture';
  import type { Tag } from '../../core/model';
  import { journalDate, shortDate } from '../../core/rules/time';
  import { settings } from '../../state/settings.svelte';
  import CaptureBox from '../../journal/CaptureBox.svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';

  let today = $state(journalDate(new Date()));
  let opened = $state(0); // a new number each time it opens: a fresh box

  const hide = () => void getCurrentWindow().hide();

  onMount(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    const ask = () => void emitTo('main', 'capture-hello');
    const stops = [
      // The dashboard answers with today (its day starts at 04:00) and the tags.
      listen<{ today: string; tags: Tag[] }>('capture-context', ({ payload }) => {
        today = payload.today;
        settings.tags = payload.tags;
      }),
      listen('capture-open', () => {
        opened++;
        ask();
      }),
      // Clicking anywhere else closes it, like a menu.
      getCurrentWindow().onFocusChanged(({ payload: focused }) => {
        if (!focused) hide();
      }),
    ];
    ask();
    return () => stops.forEach((stop) => void stop.then((off) => off()));
  });

  function save(route: CaptureRoute) {
    void emitTo('main', 'capture', { name: route.name, params: route.params });
    hide();
  }
</script>

{#key opened}
  <ToolPanel icon="plus" title="Capture" note="logs to today · {shortDate(today)}" place="left: 0; top: 0; right: 0" onclose={hide}>
    <CaptureBox {today} onsave={save} onclose={hide} />
  </ToolPanel>
{/key}
