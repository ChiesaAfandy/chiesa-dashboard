<script lang="ts">
  // Reports (report 19 Nov): every report the Report box wrote, to see, tick, correct, archive or
  // copy out. Open ones live in REPORTS.md, finished ones in done/ (by month); archiving moves one to
  // done/archived.md, never deletes it. Every change has Undo on the toast.
  import { onMount } from 'svelte';
  import type { PageProps } from '../../core/modules';
  import { openShot, openReportList, reportFiles, reportPlace, writeReportFile, type ReportFile } from '../../platform/reports';
  import { showToast, showUndoable } from '../../state/ui.svelte';
  import Icon from '../../ui/Icon.svelte';
  import Tabs from '../../ui/Tabs.svelte';
  import ToolPanel from '../../ui/ToolPanel.svelte';
  import { addReport, exportReports, parseReports, setDone, setText, takeReport, type Report } from './reportList';

  let { ctx }: PageProps = $props();

  let files = $state<ReportFile[]>([]);
  let list = $state('');
  const load = async () => {
    files = await reportFiles();
  };
  onMount(() => {
    void load();
    void reportPlace().then((p) => (list = p?.list ?? ''));
  });

  const reports = $derived(files.flatMap((f) => parseReports(f.text, f.name)).sort((a, b) => b.when.localeCompare(a.when)));
  const open = $derived(reports.filter((r) => !r.done));
  const done = $derived(reports.filter((r) => r.done));
  let show = $state<'open' | 'done' | 'all'>('open');
  const shown = $derived(show === 'open' ? open : show === 'done' ? done : reports);

  let editing = $state<string | null>(null);
  let draft = $state('');
  let details = $state<string | null>(null);
  const key = (r: Report) => `${r.file}${r.head}#${r.nth}`;
  const text = (name: string) => files.find((f) => f.name === name)?.text ?? '';

  /** Writes the changed files, then offers Undo (which writes the old ones back). */
  async function change(next: Record<string, string>, toast: string) {
    const before = Object.fromEntries(Object.keys(next).map((name) => [name, text(name)]));
    try {
      for (const [name, value] of Object.entries(next)) await writeReportFile(name, value);
    } catch (error) {
      showToast(`Couldn't save the reports: ${error}`);
    }
    await load();
    // On the undo stack, so the toast's Undo (and Ctrl+Z) takes back this report change (review of PR #12).
    showUndoable(toast, async () => {
      for (const [name, value] of Object.entries(before)) await writeReportFile(name, value);
      await load();
    });
  }

  const toggle = (r: Report) => change({ [r.file]: setDone(text(r.file), r.head, !r.done, r.nth) }, r.done ? 'Reopened' : 'Marked done');
  function save(r: Report) {
    editing = null;
    if (draft.trim() && draft.trim() !== r.text) void change({ [r.file]: setText(text(r.file), r.head, draft, r.nth) }, 'Report changed');
  }
  function archive(r: Report) {
    const [rest, block] = takeReport(text(r.file), r.head, r.nth);
    const into = 'done/archived.md';
    const target = r.file === into ? rest : text(into);
    void change(r.file === into ? { [into]: rest } : { [r.file]: rest, [into]: addReport(target, block, 'Archived reports') }, 'Archived');
  }
  async function copyAll() {
    await navigator.clipboard.writeText(exportReports(shown));
    showToast(`Copied ${shown.length} ${shown.length === 1 ? 'report' : 'reports'} as Markdown`);
  }
</script>

<ToolPanel icon="list-checks" title="Reports" note="{open.length} open · {done.length} done" place="left: var(--zone-centre-left); top: var(--zone-top); width: var(--zone-centre-width)" onclose={() => ctx.close()}>
  <div class="bar">
    <Tabs label="Which reports" items={[{ id: 'open', name: `Open · ${open.length}` }, { id: 'done', name: `Done · ${done.length}` }, { id: 'all', name: 'All' }]} value={show} onselect={(id) => (show = id as typeof show)} />
    <span class="grow"></span>
    <button class="btn small" disabled={!shown.length} onclick={() => void copyAll()} title="The reports on this tab, as a Markdown list"><Icon name="export" size={13} />Copy as Markdown</button>
    <button class="btn small" disabled={!list} onclick={() => void openReportList()}><Icon name="folder-open" size={13} />REPORTS.md</button>
  </div>

  <div class="list">
    {#each shown as r (key(r))}
      <article class="card" class:done={r.done}>
        <header>
          <span class="kind label-s" class:bug={r.kind === 'Bug'}><Icon name={r.kind === 'Bug' ? 'bug' : 'lightbulb'} size={13} />{r.kind}</span>
          <span class="when label-s">{r.when}{r.file !== 'REPORTS.md' ? ` · ${r.file.replace('done/', '').replace('.md', '')}` : ''}</span>
          <span class="grow"></span>
          <button class="btn small" class:on={r.done} onclick={() => void toggle(r)}><Icon name={r.done ? 'arrow-counter-clockwise' : 'check'} size={13} weight="bold" />{r.done ? 'Reopen' : 'Done'}</button>
          <button class="btn small quiet" title="Change the words" onclick={() => { editing = key(r); draft = r.text; }}><Icon name="pencil-simple" size={13} /></button>
          <button class="btn small quiet" title="Archive (kept in done/archived.md)" onclick={() => archive(r)}><Icon name="archive" size={13} /></button>
        </header>
        {#if editing === key(r)}
          <!-- svelte-ignore a11y_autofocus -->
          <textarea class="edit" rows="3" bind:value={draft} autofocus aria-label="The report"
            onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(r); } if (e.key === 'Escape') { e.stopPropagation(); editing = null; } }}></textarea>
          <div class="editbar"><button class="btn small main" onclick={() => save(r)}>Save</button><button class="btn small quiet" onclick={() => (editing = null)}>Cancel</button></div>
        {:else}
          <p class="text">{r.text}</p>
          {#if r.note}<p class="note">{r.note}</p>{/if}
        {/if}
        {#if r.shots.length || r.context.length}
          <footer>
            {#each r.shots as shot (shot.name)}
              <button class="chip label-s" onclick={() => void openShot(shot.name)} title="Open {shot.name}"><Icon name={shot.video ? 'film-strip' : 'image'} size={13} />{shot.label}</button>
            {/each}
            {#if r.context.length}<button class="chip label-s quiet" aria-expanded={details === key(r)} onclick={() => (details = details === key(r) ? null : key(r))}>{details === key(r) ? 'Less' : 'Where it was'}</button>{/if}
          </footer>
          {#if details === key(r)}{#each r.context as line}<p class="context label-s">{line}</p>{/each}{/if}
        {/if}
      </article>
    {:else}
      <p class="empty">{show === 'open' ? 'No open reports.' : show === 'done' ? 'Nothing finished yet.' : 'No reports yet.'}</p>
    {/each}
  </div>
</ToolPanel>

<style>
  .bar { display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-3); }
  .grow { flex: 1; }
  .list { display: grid; gap: var(--space-2); max-height: calc(var(--zone-panel-height) - 170px); overflow-y: auto; padding: 2px; }
  .card { display: grid; gap: 6px; padding: 12px 14px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); }
  .card.done .text { color: var(--ink-secondary); }
  header, footer { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .kind { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; background: var(--accent-sky-soft); color: var(--accent-sky-deep); font-weight: 700; }
  .kind.bug { background: var(--bg-canvas); color: var(--ink-primary); }
  .when { color: var(--ink-secondary); }
  .text { margin: 0; font: 500 15px/1.45 var(--font-text); color: var(--ink-primary); white-space: pre-wrap; }
  .note { margin: 0; font: 500 13px/1.4 var(--font-text); color: var(--accent-sky-deep); }
  .chip { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 9px; border: 1px solid var(--line-default); border-radius: 12px; background: none; cursor: pointer; color: var(--ink-primary); }
  .chip:hover { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .chip.quiet { border-style: dashed; color: var(--ink-secondary); }
  .context { margin: 0; color: var(--ink-secondary); overflow-wrap: anywhere; }
  .edit { width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--accent-sky); border-radius: var(--radius-button); background: var(--bg-surface); font: 500 15px/1.45 var(--font-text); color: var(--ink-primary); resize: vertical; }
  .editbar { display: flex; gap: 6px; }
  .empty { margin: var(--space-4) 4px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
</style>
