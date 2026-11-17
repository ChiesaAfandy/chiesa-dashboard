<script lang="ts">
  // Capture on Home (Figma "Capture · Panel"): one line, straight to Today
  // unless /f /s /r says otherwise. After Enter it closes; the toast offers
  // Undo. The same box opens over any app with Ctrl+Alt+. (a small window).
  import type { PageProps } from '../../core/modules';
  import { shortDate } from '../../core/rules/time';
  import CaptureBox from '../../journal/CaptureBox.svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';

  let { ctx }: PageProps = $props();
</script>

<ToolPanel icon="plus" title="Capture" note="logs to today · {shortDate(ctx.today)}" place="left: 580px; top: 715px; width: 760px" onclose={ctx.close}>
  <CaptureBox today={ctx.today} onclose={ctx.close}
    onsave={(route) => { ctx.close(); void ctx.run(route.name, route.params); }} />
</ToolPanel>
