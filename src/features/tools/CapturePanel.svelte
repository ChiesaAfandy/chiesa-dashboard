<script lang="ts">
  // Capture on Home (Figma "Capture · Panel"): one line, where the modules
  // say (the Journal: Today unless /f /s /r says otherwise). After Enter it closes; the toast offers
  // Undo. The same box opens over any app with Ctrl+Alt+. (a small window).
  import type { PageProps } from '../../core/modules';
  import { shortDate } from '../../core/dates/time';
  import CaptureBox from '../../kit/CaptureBox.svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';
  import { takeSeed } from './captureSeed.svelte';

  let { ctx }: PageProps = $props();
  const initial = takeSeed();
</script>

<ToolPanel icon="plus" title="Capture" note="logs to today · {shortDate(ctx.today)}" place="left: var(--zone-centre-left); bottom: calc(100% - var(--zone-centre-bottom)); width: var(--zone-centre-width)" onclose={() => ctx.close()}>
  <CaptureBox {initial} today={ctx.today} onclose={() => ctx.close()}
    where={(text, mark) => ctx.routeCapture(text, { mark })?.where ?? ''}
    onsave={(text, mark) => {
      const route = ctx.routeCapture(text, { mark });
      ctx.close();
      if (route?.body) void ctx.run(route.name, route.params);
    }} />
</ToolPanel>
