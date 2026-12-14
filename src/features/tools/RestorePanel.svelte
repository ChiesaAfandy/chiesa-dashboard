<script lang="ts">
  // Restore from a backup (spec docs/specs/2026-12-14-restore.md): pick a backup, see which days
  // differ from now, restore one day or everything. Rust saves a copy of now first and changes
  // nothing if a step fails; the toast has Undo. Laid out like Reports (Chiesa 14 Dec).
  import { onMount } from 'svelte';
  import type { PageProps } from '../../core/modules';
  import { backupShort, backupTitle, everythingNote, KIND_WORD, rows, sortBackups, type Backup, type Difference, type Row } from '../../core/rules/restore';
  import { shortDate } from '../../core/rules/time';
  import { compareBackup, listBackups } from '../../platform/backups';
  import Icon from '../../ui/Icon.svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';

  let { ctx }: PageProps = $props();

  let backups = $state<Backup[]>([]);
  let picked = $state<Backup | null>(null);
  let diffs = $state<Difference[] | null>(null);
  let asking = $state<{ row: Row | null } | null>(null);
  let busy = $state(false);
  let error = $state('');
  const shown = $derived(diffs ? rows(diffs) : []);

  let asked = 0; // only the newest pick's answer is shown (a slower earlier one is dropped)
  async function pick(b: Backup) {
    const mine = ++asked;
    picked = b;
    diffs = null;
    asking = null;
    error = '';
    try {
      const found = await compareBackup(b.name);
      if (mine === asked) diffs = found;
    } catch (e) {
      if (mine === asked) error = `Couldn't read this backup: ${String(e).replace(/^Error: /, '')}`;
    }
  }
  // Today's daily backup is usually the same as now, so the first pick is the newest other one (yesterday).
  const firstPick = () => backups.find((b) => !(b.kind === 'daily' && b.date === ctx.today)) ?? backups[0];

  onMount(() => {
    void (async () => {
      backups = sortBackups(await listBackups());
      const first = firstPick();
      if (first) await pick(first);
    })();
    // A restore or its Undo (the toast, Ctrl+Z) changed the journal: compare again
    // (the same backup if it's still there, else the first pick).
    const again = () => void (async () => {
      backups = sortBackups(await listBackups());
      const same = backups.find((b) => b.name === picked?.name) ?? firstPick();
      if (same) await pick(same);
    })();
    addEventListener('journal-restored', again);
    return () => removeEventListener('journal-restored', again);
  });

  async function restore() {
    if (!picked || !asking) return;
    const row = asking.row;
    busy = true;
    const why = await ctx.prefs.restoreBackup(picked.name, row?.date ?? null, row?.date ? shortDate(row.date) : backupShort(picked));
    busy = false;
    asking = null;
    // Rust says itself whether it put everything back; an error before any change gets the sentence here.
    if (why) error = /Nothing was changed|couldn't be put back/.test(why) ? `Couldn't restore: ${why.replace(/\.?$/, '.')}` : `Couldn't restore: ${why.replace(/\.$/, '')}. Nothing was changed.`;
  }
</script>

<ToolPanel icon="arrow-counter-clockwise" title="Restore from a backup" place="left: var(--zone-centre-left); top: var(--zone-top); width: var(--zone-centre-width)" onclose={() => ctx.close()}>
  <div class="split">
    <div class="list" role="listbox" aria-label="Backups">
      {#each backups as b (b.name)}
        <button class="backup" class:on={picked?.name === b.name} role="option" aria-selected={picked?.name === b.name} onclick={() => void pick(b)}>
          <span class="title">{backupTitle(b)}</span>
          <span class="kind label-s">{KIND_WORD[b.kind]}</span>
        </button>
      {:else}
        <p class="empty">No backups yet.</p>
      {/each}
    </div>

    <div class="compare">
      {#if picked}
        <h3 class="label-m">Compared with now</h3>
        {#if error}<p class="error" role="alert">{error}</p>{/if}
        {#if diffs && !shown.length}
          <p class="empty">Same as now.</p>
        {:else}
          <div class="rows">
            {#each shown as row (row.path)}
              <div class="row">
                <span class="name">{row.label}<small>{row.detail}</small></span>
                {#if row.restorable}
                  <button class="btn small" disabled={busy} onclick={() => ((asking = { row }), (error = ''))}>Restore this day</button>
                {/if}
              </div>
            {/each}
          </div>
        {/if}

        {#if asking}
          <div class="confirm" role="group" aria-label="Confirm the restore">
            <p class="ask">{asking.row?.date ? `Restore ${shortDate(asking.row.date)} from the backup of ${backupShort(picked)}?` : `Restore everything to ${backupTitle(picked)}?`}
              <small>{asking.row ? 'A copy of now is saved first.' : everythingNote(diffs ?? [])}</small></p>
            <button class="btn small main" disabled={busy} onclick={() => void restore()}>Restore</button>
            <button class="btn small quiet" disabled={busy} onclick={() => (asking = null)}>Cancel</button>
          </div>
        {:else if shown.length}
          <div class="foot">
            <button class="btn main" disabled={busy} onclick={() => ((asking = { row: null }), (error = ''))}><Icon name="arrow-counter-clockwise" size={16} />Restore everything to {backupShort(picked)}</button>
          </div>
        {/if}
      {/if}
    </div>
  </div>
</ToolPanel>

<style>
  .split { display: grid; grid-template-columns: minmax(200px, 34%) 1fr; gap: var(--space-3); }
  .list, .rows { display: grid; grid-auto-rows: max-content; gap: var(--space-2); align-content: start; max-height: calc(var(--zone-panel-height) - 190px); overflow-y: auto; padding: 2px; }
  .backup { display: grid; gap: 2px; text-align: left; min-height: 32px; padding: 10px 12px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); color: var(--ink-primary); cursor: pointer; }
  .backup:hover { border-color: var(--accent-sky); }
  .backup.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .title { font: 600 15px/1.3 var(--font-text); }
  .kind, small { color: var(--ink-secondary); }
  .compare { display: grid; gap: var(--space-2); align-content: start; }
  h3 { margin: 0; color: var(--ink-secondary); }
  .row { display: flex; align-items: center; gap: var(--space-2); padding: 10px 14px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); }
  .name { flex: 1; display: grid; gap: 2px; font: 600 15px/1.3 var(--font-text); color: var(--ink-primary); }
  small { font: 500 13px/1.3 var(--font-text); }
  .confirm { display: flex; align-items: center; gap: var(--space-2); padding: 12px 14px; border: 1px solid var(--accent-sky); border-radius: var(--radius-row); background: var(--bg-surface); }
  .ask { flex: 1; margin: 0; display: grid; gap: 2px; font: 600 15px/1.35 var(--font-text); color: var(--ink-primary); }
  .foot { display: flex; justify-content: flex-end; }
  .error { margin: 0; font: 500 14px/1.4 var(--font-text); color: var(--ink-primary); padding: 8px 12px; border-radius: var(--radius-button); background: var(--accent-sky-soft); }
  .empty { margin: var(--space-3) 4px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
</style>
