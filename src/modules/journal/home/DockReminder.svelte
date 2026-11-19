<script lang="ts">
  // The Journal's diamond left of Home in the dock: today's count by day,
  // the evening ritual at night (Close the day, purple; red when late),
  // quiet days and Month start. Late also turns the Home diamond red
  // (the core's `alert`).
  import { counts } from '../../../core/format/day';
  import type { SlotProps } from '../../../core/modules';
  import Diamond from '../../../ui/Diamond.svelte';
  import Icon from '../../../ui/Icon.svelte';
  import { currentEvening, isLate } from '../evening.svelte';

  let { ctx }: SlotProps = $props();

  const doc = $derived(ctx.day(ctx.today));
  const open = $derived(doc ? counts(doc).open : 0);
  const evening = $derived(currentEvening(ctx));
  $effect(() => {
    ctx.view.alert = isLate(evening);
  });

  const reminder = $derived.by(() => {
    switch (evening.kind) {
      case 'close': return { tone: 'lilac', icon: 'moon', label: 'close', title: 'Close the day' } as const;
      case 'late': return { tone: 'red', icon: 'moon', label: 'late', title: "It's late: close the day" } as const;
      case 'yesterday': return { tone: 'red', icon: 'moon', label: 'late', title: 'Yesterday is still open' } as const;
      case 'quiet': return { tone: 'lilac', icon: 'sparkle', label: `${evening.dates!.length} days`, title: 'Quiet days' } as const;
      case 'month': return { tone: 'lilac', icon: 'sparkle', label: 'month', title: 'Month start' } as const;
      case 'closed': return { tone: 'lilac', icon: 'check', label: 'closed', title: 'Day closed' } as const;
      default: return { tone: 'soft', icon: 'sun', label: `${open} left`, title: `Today: ${open} open` } as const;
    }
  });

  function remind() {
    const view = ctx.view;
    if (evening.kind === 'quiet') view.ritual = { id: 'catchUp', dates: evening.dates };
    else if (evening.kind === 'month') view.ritual = { id: 'monthStart', date: `${evening.month}-01` };
    else if (evening.kind === 'day' || evening.kind === 'closed') return void (view.quick = 'journal:day');
    else view.ritual = { id: 'closeDay', date: evening.date };
    view.panel = null;
    view.menuOpen = false;
  }
</script>

<Diamond size={72} tone={reminder.tone} label={reminder.label} title={reminder.title} onclick={remind}>
  <Icon name={reminder.icon} size={18} />
</Diamond>
