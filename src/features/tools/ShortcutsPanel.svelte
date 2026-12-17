<script lang="ts">
  // Help (R6, 21 Nov): opens with ?, from the quick menu, the palette or Settings.
  // The keys come from the one action list (core/commandList.ts), so they can't go
  // out of date; the ones that do something can be clicked to try them. The core's two
  // groups first, then one group per module with all its actions (G3), then the reference keys. "Good to know"
  // holds the explanations that used to sit on the screens as hint lines (foundation D12:
  // no permanent instruction text). Reports and the app's version live here too.
  import { onMount } from 'svelte';
  import type { PageProps } from '../../core/modules';
  import { REFERENCE_KEYS, type CommandGroup } from '../../core/commandList';
  import { commands, helpGroups } from '../shell/commands.svelte';
  import { appVersion, openReportBox, reportPlace, type ReportPlace } from '../../platform/reports';
  import Icon from '../../ui/Icon.svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';

  let { ctx }: PageProps = $props();

  const GROUPS: CommandGroup[] = ['From any app', 'On the dashboard'];
  const keyed = $derived(commands().filter((c) => c.keys && !c.module && c.id !== 'help'));
  const modules = $derived(helpGroups());

  const GOOD_TO_KNOW: string[] = [
    'Ctrl+K finds lines, pages and commands. Text nobody has written yet can be logged to today or kept in Someday.',
    'The Timeline shows the lines with a time: events, and notes, moods and done tasks at the time you wrote them.',
    'The Calendar only reads. Add in the Journal or with Capture. A day click shows the day; a second click opens it in the Journal.',
    'Outside calendars (Settings → Calendar) only read Outlook, Google or any iCal link: never changed, never written into the journal. They are outlined in their own colour with their letter; journal things stay filled.',
    'Show on Home: Work hours keeps a work calendar off Home outside your work hours (Settings → Calendar → Work hours). The Calendar pages always show everything; a chip in their head hides one calendar there.',
    'Right-click an outside event → Write in today\'s log makes it your own normal journal line, with Undo.',
    'Your iCal link: Outlook on the web → Settings → Calendar → Shared calendars → Publish a calendar → ICS. Google → Settings → your calendar → Integrate calendar → Secret address in iCal format. Only the https link works.',
    'Routines: a filled diamond is a done day; today is the highlighted column.',
    'Settings → Restore… puts back one day or the whole journal from a backup. A copy of now is saved first, and Undo brings it back.',
    'A Focus session is written under its task in the Journal. The timer keeps running in the clock when the card is closed.',
    'Nothing is ever deleted. Archive (in edit) keeps a line out of the way, and every change has Undo.',
    'The Report box: Tab switches between a problem and an idea, Ctrl+V pastes pictures and videos, Enter saves.',
  ];

  let place = $state<ReportPlace | null>(null);
  let version = $state('');
  onMount(() => {
    void reportPlace().then((p) => (place = p));
    void appVersion().then((v) => (version = v));
  });
</script>

<ToolPanel icon="question" title="Help" note="? opens this" place="left: var(--zone-centre-left); top: var(--zone-top); width: var(--zone-centre-width)" onclose={() => ctx.close()}>
  <div class="sheet">
    <div class="col">
      {#each GROUPS as group}
        <section>
          <p class="group label-s">{group}</p>
          {#each keyed.filter((c) => c.group === group) as command (command.id)}
            <button class="row" onclick={() => { ctx.close(); command.run(); }} title="Try it">
              <kbd>{command.keys}</kbd><span>{command.name}</span><Icon name="caret-right" size={12} />
            </button>
          {/each}
        </section>
      {/each}
      {#each modules as group (group.id)}
        <section>
          <p class="group label-s">{group.name}</p>
          {#each group.rows as row (row.id)}
            {#if row.tryIt}
              <button class="row" onclick={() => { ctx.close(); row.tryIt?.(); }} title="Try it">
                {#if row.keys}<kbd>{row.keys}</kbd>{:else}<span></span>{/if}<span>{row.name}</span><Icon name="caret-right" size={12} />
              </button>
            {:else}
              <div class="row">{#if row.keys}<kbd>{row.keys}</kbd>{:else}<span></span>{/if}<span>{row.name}</span></div>
            {/if}
          {/each}
          {#each group.kinds as kind (kind.name)}
            <p class="group label-s sub">{kind.name}</p>
            {#each kind.rows as row (row.id)}
              <div class="row">{#if row.keys}<kbd>{row.keys}</kbd>{:else}<span></span>{/if}<span>{row.name}</span></div>
            {/each}
          {/each}
        </section>
      {/each}
      {#each REFERENCE_KEYS as group}
        <section>
          <p class="group label-s">{group.name}</p>
          {#each group.keys as [keys, does]}
            <div class="row"><kbd>{keys}</kbd><span>{does}</span></div>
          {/each}
        </section>
      {/each}
    </div>
    <div class="col">
      <section>
        <p class="group label-s">Good to know</p>
        <ul class="know">
          {#each GOOD_TO_KNOW as line}<li>{line}</li>{/each}
        </ul>
      </section>
      <section>
        <p class="group label-s">Reports and this app</p>
        <div class="actions">
          <button class="btn small" onclick={() => { ctx.close(); void openReportBox(); }}><Icon name="pencil" size={13} />Report a bug or idea</button>
          <button class="btn small" onclick={() => ctx.open('tools', 'reports')}><Icon name="list-checks" size={13} />{place?.open ?? 0} open reports</button>
          <button class="btn small" onclick={() => ctx.prefs.openFolder('logs')}><Icon name="folder-open" size={13} />Log folder</button>
        </div>
        <p class="version label-s">Chiesa Dashboard {version}</p>
      </section>
    </div>
  </div>
</ToolPanel>

<style>
  .sheet { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-6); max-height: calc(var(--zone-panel-height) - 120px); overflow-y: auto; }
  .col { display: grid; align-content: start; gap: var(--space-5); }
  section { display: grid; align-content: start; gap: 2px; }
  .group { margin: 0 0 var(--space-1); color: var(--ink-secondary); }
  .group.sub { margin-top: var(--space-2); }
  .row { display: grid; grid-template-columns: 128px 1fr auto; align-items: baseline; gap: var(--space-3); padding: 5px 6px; border: none; border-radius: var(--radius-button); background: none; text-align: left; font: 400 13px/1.3 var(--font-text); color: var(--ink-primary); }
  button.row { cursor: pointer; }
  button.row :global(svg) { color: var(--ink-placeholder); align-self: center; }
  button.row:hover { background: var(--bg-canvas); }
  kbd { justify-self: start; padding: 1px 7px; border: 1px solid var(--line-default); border-bottom-width: 2px; border-radius: 6px; background: var(--bg-surface); font: 600 12px var(--font-text); color: var(--accent-sky-deep); white-space: nowrap; }
  .know { display: grid; gap: var(--space-2); margin: 0; padding: 0 0 0 18px; font: 400 13px/1.45 var(--font-text); color: var(--ink-primary); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  .version { margin: var(--space-3) 0 0; color: var(--ink-placeholder); }
</style>
