<script lang="ts">
  // The Journal's diamond left of Home in the dock: today's count by day,
  // the evening ritual at night (Close the day, purple; red when late),
  // quiet days, Month start and Close the week. Late also raises the core's `alert`; the dock
  // shows it on this key only (Home stays sky while this key is there).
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
    ctx.alert(isLate(evening));
  });

  const reminder = $derived.by(() => {
    switch (evening.kind) {
      case 'close': return { tone: 'lilac', icon: 'moon', label: 'Close day', title: 'Close the day' } as const;
      case 'late': return { tone: 'red', icon: 'moon', label: 'Late', title: "It's late: close the day" } as const;
      case 'yesterday': return { tone: 'red', icon: 'moon', label: 'Late', title: 'Yesterday is still open' } as const;
      case 'quiet': return { tone: 'lilac', icon: 'sparkle', label: `${evening.dates!.length} days`, title: 'Quiet days' } as const;
      case 'month': return { tone: 'lilac', icon: 'sparkle', label: 'Month', title: 'Month start' } as const;
      case 'week': return { tone: 'lilac', icon: 'calendar-check', label: 'Week', title: 'Close the week' } as const;
      case 'closed': return { tone: 'lilac', icon: 'check', label: 'Closed', title: 'Day closed' } as const;
      default: return { tone: 'soft', icon: 'sun', label: `${open} open`, title: `Today: ${open} open` } as const;
    }
  });

  function remind() {
    if (evening.kind === 'quiet') ctx.ritual('catchUp', { dates: evening.dates });
    else if (evening.kind === 'week') ctx.openFull('month', ctx.today, 'weekClose');
    else if (evening.kind === 'month') ctx.ritual('monthStart', { date: `${evening.month}-01` });
    else if (evening.kind === 'day' || evening.kind === 'closed') ctx.peek('journal', 'day');
    else ctx.ritual('closeDay', { date: evening.date });
  }
</script>

<Diamond size={60} keycap below tone={reminder.tone} label={reminder.label} title={reminder.title} onclick={remind}>
  <Icon name={reminder.icon} size={18} weight="bold" />
</Diamond>
