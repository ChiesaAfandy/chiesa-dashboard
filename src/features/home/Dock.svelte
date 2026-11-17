<script lang="ts">
  // The dock. Home unfolds it into the menu: one diamond per module that is
  // switched on. Clicking a module shows its pages on a shelf above it.
  import { loaded } from '../../boot.svelte';
  import { counts } from '../../core/format/day';
  import { journal } from '../../state/journal.svelte';
  import { currentEvening, isLate } from '../../state/evening.svelte';
  import { ui } from '../../state/ui.svelte';
  import { pageCtx } from '../../boot.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  const doc = $derived(journal.days[journal.today]);
  const open = $derived(doc ? counts(doc).open : 0);
  // Modules sit left and right of Home, in turn, like the staggered menu in the
  // design, unless a module asks for a side (Tools: right, next to Search).
  const sideOf = (i: number) => loaded.modules[i].def.side ?? (i % 2 === 0 ? 'left' : 'right');
  const left = $derived(loaded.modules.filter((_, i) => sideOf(i) === 'left'));
  const right = $derived(loaded.modules.filter((_, i) => sideOf(i) === 'right'));

  // The reminder diamond left of Home: today's count by day, the evening ritual at night.
  const evening = $derived(currentEvening());
  const late = $derived(isLate(evening));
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
    if (evening.kind === 'quiet') ui.ritual = { id: 'catchUp', dates: evening.dates };
    else if (evening.kind === 'month') ui.ritual = { id: 'monthStart', date: `${evening.month}-01` };
    else if (evening.kind === 'day' || evening.kind === 'closed') return void (ui.quick = 1);
    else ui.ritual = { id: 'closeDay', date: evening.date };
    ui.panel = null;
    ui.menuOpen = false;
  }

  function toggleMenu() {
    ui.menuOpen = !ui.menuOpen;
    ui.shelf = null;
  }

  function openModule(id: string) {
    ui.shelf = ui.shelf === id ? null : id;
  }

  const openPage = (module: string, page: string) => pageCtx.open(module, page);
</script>

{#snippet moduleDiamond(module: (typeof loaded.modules)[number], lift: number)}
  <div class="slot" style:--lift="{lift}px">
    {#if ui.shelf === module.def.id}
      <div class="shelf" data-hit>
        {#each module.pages as page}
          <Diamond size={62} label={page.name} onclick={() => openPage(module.def.id, page.id)}>
            <Icon name={page.icon} size={16} />
          </Diamond>
        {/each}
      </div>
    {/if}
    <Diamond size={76} tone={ui.shelf === module.def.id ? 'sky' : 'glass'} label={module.def.name}
      onclick={() => openModule(module.def.id)}>
      <Icon name={module.def.icon} size={18} />
    </Diamond>
  </div>
{/snippet}

<nav class="dock" aria-label="Dock">
  <div class="slot" style:--lift="-6px">
    <Diamond size={72} tone={reminder.tone} label={reminder.label} title={reminder.title} onclick={remind}>
      <Icon name={reminder.icon} size={18} />
    </Diamond>
  </div>

  {#if ui.menuOpen}
    {#each left as module}{@render moduleDiamond(module, 6)}{/each}
  {/if}

  <Diamond size={120} tone={ui.menuOpen ? 'ink' : late ? 'red' : 'sky'} label={ui.menuOpen ? 'Close' : 'Home'} onclick={toggleMenu}>
    <Icon name={ui.menuOpen ? 'close' : 'home'} size={24} />
  </Diamond>

  {#if ui.menuOpen}
    {#each right as module}{@render moduleDiamond(module, 6)}{/each}
  {/if}

  <div class="slot" style:--lift="-6px">
    <Diamond size={76} label="Search" title="Search (Ctrl+K)" onclick={() => pageCtx.open('tools', 'search')}>
      <Icon name="search" size={18} />
    </Diamond>
  </div>
</nav>
<p class="hint label-s">Home opens the menu · + adds a line · Esc closes</p>

<style>
  .dock {
    position: absolute;
    left: 50%;
    bottom: 64px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 2px;
  }
  .slot { position: relative; transform: translateY(var(--lift)); animation: pop var(--motion-base) ease-out; }
  .shelf {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 14px);
    transform: translateX(-50%);
    display: flex;
    gap: 14px;
    padding: 12px 20px;
    background: rgb(255 255 255 / 0.92);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: pop var(--motion-base) ease-out;
  }
  .hint {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 24px;
    margin: 0;
    text-align: center;
    color: var(--ink-secondary);
    pointer-events: none;
  }
  @keyframes pop { from { opacity: 0; scale: 0.9; } }
</style>
