<script lang="ts">
  // Settings (Figma "Settings · Panel", "· rituals, tags, notifications",
  // "· tags"): one tall glass sheet over a dimmed Home.
  //   Look · Overlay · Days and tags · each module's own part · Notifications · Shortcuts ·
  //   Files and safety (journal folder, backups, error log) · Modules
  // Shared choices go to settings.json in the vault; overlay, always on top,
  // reduce motion and the backup folder belong to this PC only.
  import { onMount } from 'svelte';
  import type { PageProps } from '../../core/modules';
  import Icon from '../../ui/Icon.svelte';
  import TagManager from './TagManager.svelte';
  import { appVersion, chooseReportFolder, openCaptureBox, openReportBox, openReports, reportPlace, type ReportPlace } from '../../platform/reports';
  import { loaded } from '../../boot.svelte';

  let { ctx }: PageProps = $props();

  const prefs = $derived(ctx.prefs);
  const shared = $derived(prefs.shared);
  const device = $derived(prefs.device);
  let tags = $state(false);
  // Modules are loaded at start, so switching one needs a restart: the
  // Restart row under the switches turns blue while they differ from what is
  // running now. It can restart any time (nothing written is lost).

  // Little reminders: one per line, rolled out by the chip beside the clock.
  const EVERY = [0, 15, 30, 60, 120];
  let editingNudges = $state(false);
  const saveNudges = (text: string) => void prefs.update((s) => void (s.reminders.nudges = text.split('\n').map((l) => l.trim()).filter(Boolean)));

  // Start with Windows lives in Windows itself (a Run entry), so it is read from there.
  let autostart = $state(false);
  onMount(() => void ctx.prefs.getAutostart().then((on) => (autostart = on)));

  // The reports folder and count, and the version (bottom of the panel).
  let place = $state<ReportPlace | null>(null);
  let version = $state('');
  const refreshPlace = () => void reportPlace().then((p) => (place = p));
  onMount(() => {
    refreshPlace();
    void appVersion().then((v) => (version = v));
  });
  async function toggleAutostart() {
    await ctx.prefs.setAutostart(!autostart);
    autostart = await ctx.prefs.getAutostart();
  }

  const BEFORE = [0, 5, 10, 15, 30, 60];
  const backupDate = $derived(prefs.backup.last?.replace(/\.zip$/, ''));

  /** "9:5" or "09.05" → "09:05"; anything else is ignored (the field shows the old time again). */
  const setTime = (key: 'dayStartsAt', field: HTMLInputElement) => {
    const m = /^(\d{1,2})[:.](\d{1,2})$/.exec(field.value.trim());
    if (m && Number(m[1]) < 24 && Number(m[2]) < 60) {
      const time = `${m[1].padStart(2, '0')}:${m[2].padStart(2, '0')}`;
      field.value = time;
      void prefs.update((s) => void (s.clock[key] = time));
    } else {
      field.value = shared.clock[key];
    }
  };
  const toggleModule = (id: string) => {
    void prefs.update((s) => void (s.modules[id] = s.modules[id] === false));
  };
  const MODULES = [
    { id: 'journal', name: 'Journal', note: 'Day, Month, Future, Someday, Routines, Close the day, and the Today card' },
    { id: 'calendar', name: 'Calendar', note: 'Month · Week · Agenda, and the clock opens it' },
    { id: 'focus', name: 'Focus', note: 'Pomodoro, Timer and Stopwatch, in Tools' },
  ];
  const restart = $derived(MODULES.some((m) => (shared.modules[m.id] !== false) !== loaded.modules.some((l) => l.def.id === m.id)));
  const homeWidgets = $derived(loaded.modules.flatMap((m) => m.widgets.map((w) => ({ ...w, module: m.def.name }))));
  const sections = $derived(loaded.modules.flatMap((m) => m.settingsSections));
</script>

<div class="dim" aria-hidden="true"></div>
<section class="settings" data-hit aria-label="Settings">
  <header>
    <Icon name="gear" size={18} />
    <h2>Settings</h2>
    <span class="grow"></span>
    <button class="close" onclick={() => ctx.close()}>✕ Close <kbd>Esc</kbd></button>
  </header>

  <div class="body">
    <p class="group">Look</p>
    <div class="row">
      <span class="name">Theme</span>
      <span class="pills">
        <button class="pill on">Light</button>
        <button class="pill" disabled title="Dark mode comes after v1">Dark</button>
        <button class="pill" disabled title="Comes with dark mode, after v1">Auto</button>
      </span>
    </div>
    <div class="row">
      <span class="name">Wallpaper<small>Your own picture behind everything (after v1)</small></span>
      <button class="switch" role="switch" aria-checked="false" aria-label="Wallpaper" disabled></button>
    </div>
    <div class="row">
      <span class="name">Reduce motion<small>Nothing slides, pops or fades</small></span>
      <button class="switch" class:on={device.reduceMotion} role="switch" aria-checked={device.reduceMotion} aria-label="Reduce motion"
        onclick={() => prefs.setDevice({ reduceMotion: !device.reduceMotion })}></button>
    </div>

    <p class="group">Overlay on Chill with You</p>
    <div class="row">
      <span class="name">Overlay mode<small>Floats on top of other apps; empty areas let clicks through, and it never takes the keyboard from the game</small></span>
      <button class="switch" class:on={device.overlay} role="switch" aria-checked={device.overlay} aria-label="Overlay mode"
        onclick={() => prefs.setDevice({ overlay: !device.overlay })}></button>
    </div>
    <div class="row">
      <span class="name">Hide while you use the app behind<small>A click behind the dashboard hides it; it comes back by itself</small></span>
      <select class="value" value={device.fadeBehind} onchange={(e) => prefs.setDevice({ fadeBehind: Number(e.currentTarget.value) })} aria-label="Hide while you use the app behind">
        <option value={0}>Never</option><option value={3}>for 3 s</option><option value={5}>for 5 s</option><option value={10}>for 10 s</option>
      </select>
    </div>
    <div class="row">
      <span class="name">Always on top</span>
      <button class="switch" class:on={device.alwaysOnTop} role="switch" aria-checked={device.alwaysOnTop} aria-label="Always on top"
        onclick={() => prefs.setDevice({ alwaysOnTop: !device.alwaysOnTop })}></button>
    </div>

    <p class="group">This PC</p>
    <div class="row">
      <span class="name">Start with Windows<small>The dashboard opens by itself on the side monitor when you log in</small></span>
      <button class="switch" class:on={autostart} role="switch" aria-checked={autostart} aria-label="Start with Windows" onclick={() => void toggleAutostart()}></button>
    </div>

    <p class="group">Home layout</p>
    {#each homeWidgets as w (w.id)}
      <div class="row">
        <span class="name">{w.name}<small>{w.module} · where its card sits on Home; its peek opens under it</small></span>
        <span class="pills">
          {#each ['left', 'right'] as const as side}
            <button class="pill" class:on={(device.widgetSides[w.id] ?? w.side) === side} onclick={() => prefs.setDevice({ widgetSides: { ...device.widgetSides, [w.id]: side } })}>{side === 'left' ? 'Left column' : 'Right side'}</button>
          {/each}
        </span>
      </div>
    {/each}

    <p class="group">Days and tags</p>
    <div class="row">
      <span class="name">Tags</span>
      <button class="value" onclick={() => (tags = !tags)}>
        {shared.tags.map((t) => t.short).join(' · ')}&nbsp;&nbsp;Rename · colour · add ›
      </button>
    </div>
    <div class="row">
      <span class="name">A new day starts at</span>
      <input class="time" value={shared.clock.dayStartsAt} maxlength="5" placeholder="hh:mm" onchange={(e) => setTime('dayStartsAt', e.currentTarget)} aria-label="A new day starts at" />
    </div>
    <div class="row">
      <span class="name">Clock<small>How the clock on Home tells the time</small></span>
      <span class="pills">
        {#each [[false, '12 hour · 6.45 PM'], [true, '24 hour · 18.45']] as const as [h24, name]}
          <button class="pill" class:on={!!shared.clock.hour24 === h24} onclick={() => void prefs.update((s) => void (s.clock.hour24 = h24))}>{name}</button>
        {/each}
      </span>
    </div>

    <p class="group">Notifications</p>
    <div class="row">
      <span class="name">Event reminders<small>For lines with a time; a line's own "remind" wins</small></span>
      <select class="value" value={shared.reminders.before} onchange={(e) => void prefs.update((s) => void (s.reminders.before = Number(e.currentTarget.value)))} aria-label="Event reminders">
        {#each BEFORE as m}<option value={m}>{m ? `${m} min before` : 'Off'}</option>{/each}
      </select>
    </div>

    <div class="row">
      <span class="name">Little reminders<small>Roll out in the chip beside the clock when nothing is waiting, and once in a while</small></span>
      <select class="value" value={shared.reminders.nudgeEvery} onchange={(e) => void prefs.update((s) => void (s.reminders.nudgeEvery = Number(e.currentTarget.value)))} aria-label="How often little reminders roll out">
        {#each EVERY as m}<option value={m}>{m ? `also every ${m < 60 ? `${m} min` : `${m / 60} h`}` : 'only when nothing is waiting'}</option>{/each}
      </select>
    </div>
    <div class="row">
      <span class="name">Reminder lines<small>{shared.reminders.nudges.length ? shared.reminders.nudges.slice(0, 3).join(' · ') + (shared.reminders.nudges.length > 3 ? ' …' : '') : 'none: the chip just says what is next'}</small></span>
      <button class="value" onclick={() => (editingNudges = !editingNudges)}>{editingNudges ? 'Done' : `${shared.reminders.nudges.length} lines · edit ›`}</button>
    </div>
    {#if editingNudges}
      <textarea class="nudges" rows="6" aria-label="Reminder lines, one per line" placeholder="Drink some water"
        value={shared.reminders.nudges.join('\n')} onchange={(e) => saveNudges(e.currentTarget.value)}></textarea>
    {/if}

    <!-- Each switched-on module's own part (the Journal: close time, late time, its pop-up, the key). -->
    {#each sections as Section}<Section {ctx} />{/each}

    <p class="group">Shortcuts</p>
    <div class="row"><span class="name">Capture from anywhere</span><button class="value" title="Open it now" onclick={() => void openCaptureBox()}>Ctrl + Alt + . ›</button></div>
    <div class="row"><span class="name">Report a bug or idea<small>also: right-click → Report this…</small></span><button class="value" title="Open it now" onclick={() => void openReportBox()}>Ctrl + Alt + / ›</button></div>
    <div class="row"><span class="name">Search</span><span class="value plain">Ctrl + K</span></div>
    <div class="row"><span class="name">Back / close</span><span class="value plain">Esc</span></div>
    <div class="row"><span class="name">On a line</span><span class="value plain">Space done · E edit · T Top 3 · M move · # tag</span></div>
    <div class="row"><span class="name">Full page</span><span class="value plain">← → ↑ ↓ the other pages</span></div>

    <p class="group">Files and safety</p>
    <div class="row">
      <span class="name">Journal folder<small>Markdown, Obsidian-friendly</small></span>
      <button class="value" disabled={!prefs.vault} onclick={() => prefs.openFolder('vault')}>{prefs.vault || 'in the browser: sample data'} ›</button>
    </div>
    <div class="row">
      <span class="name">Daily backup<small>{prefs.backup.folder || 'next to the journal folder'} · keeps 14 days</small></span>
      <span class="pills">
        <span class="value plain" class:bad={prefs.backup.error}>{prefs.backup.error ? 'failed' : backupDate ? `last ${backupDate}` : 'none yet'}</span>
        <button class="pill" disabled={!prefs.vault || prefs.backup.busy} onclick={() => void prefs.backupNow()}>{prefs.backup.busy ? 'Backing up…' : 'Back up now'}</button>
        <button class="pill" disabled={!prefs.vault} onclick={() => prefs.openFolder('backups')}>Open</button>
      </span>
    </div>
    <div class="row">
      <span class="name">Reports<small>{place?.folder ?? 'in the browser: not saved'}</small></span>
      <span class="pills">
        <button class="pill" disabled={!place} onclick={() => place && void openReports(place.list)}>{place?.open ?? 0} open · View</button>
        <button class="pill" disabled={!place} onclick={() => place && void openReports(place.folder)}>Open folder</button>
        <button class="pill" disabled={!place} onclick={() => void chooseReportFolder().then(refreshPlace)}>Change…</button>
      </span>
    </div>
    <div class="row">
      <span class="name">Error log<small>What went wrong, for Claude</small></span>
      <button class="value" onclick={() => prefs.openFolder('logs')}>Open folder ›</button>
    </div>
    <div class="row">
      <span class="name">Home server sync</span>
      <span class="value plain">after v1</span>
    </div>

    <p class="group">Modules</p>
    {#each MODULES as m}
      <div class="row">
        <span class="name">{m.name}<small>{m.note}</small></span>
        <button class="switch" class:on={shared.modules[m.id] !== false} role="switch" aria-checked={shared.modules[m.id] !== false} aria-label={m.name}
          onclick={() => toggleModule(m.id)}></button>
      </div>
    {/each}
    <div class="row restart" class:due={restart} role={restart ? 'status' : undefined}>
      <span class="name">{restart ? 'Restart to apply' : 'Restart the dashboard'}<small>{restart ? 'Module changes take effect after a restart.' : 'Reloads everything.'} Nothing you wrote is lost.</small></span>
      <button class="pill" class:on={restart} onclick={() => location.reload()}>Restart now</button>
    </div>
    <p class="version label-s">Chiesa Dashboard {version}{#if place} · <button class="value" onclick={() => place && void openReports(place.list)}>{place.open} open reports ›</button>{/if}</p>
  </div>
</section>


{#if tags}<TagManager {ctx} onclose={() => (tags = false)} />{/if}

<style>
  .dim { position: absolute; inset: 0; background: rgb(62 64 102 / 0.18); backdrop-filter: blur(3px); animation: fade var(--motion-base) ease-out; }
  .settings {
    position: absolute;
    left: var(--zone-edge);
    top: var(--zone-top);
    width: var(--zone-panel-max-width);
    height: var(--zone-panel-height);
    display: flex;
    flex-direction: column;
    padding: 14px 26px 10px;
    background: rgb(255 255 255 / 0.97);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
  }
  header { flex: none; display: flex; align-items: center; gap: 10px; height: 46px; padding-bottom: 8px; border-bottom: 1px solid var(--journal-divider); color: var(--ink-secondary); }
  h2 { margin: 0; font: 500 21px/1 var(--font-title); color: var(--ink-primary); }
  .grow { flex: 1; }
  .close { height: 30px; padding: 0 6px 0 12px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); }
  kbd { margin-left: 6px; padding: 1px 6px; border-radius: 6px; background: var(--accent-sky-soft); font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .body { flex: 1; min-height: 0; overflow: auto; padding-right: 4px; }
  .body :global(.group) { margin: 18px 4px 4px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .body :global(.row) { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 46px; padding: 4px 4px; }
  .body :global(.name) { display: grid; gap: 2px; font: 500 15px var(--font-text); color: var(--ink-primary); }
  .body :global(small) { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .body :global(.value) { min-height: 28px; border: none; background: none; padding: 0; cursor: pointer; font: 600 13px var(--font-text); color: var(--accent-sky-deep); text-align: right; }
  .body :global(.value:hover:not(:disabled)) { text-decoration: underline; }
  .body :global(.value.plain) { cursor: default; }
  .body :global(.value.bad) { color: var(--signal-red); }
  .version { margin: var(--space-5) 0 var(--space-2); text-align: center; color: var(--ink-placeholder); }
  .version .value { font-size: 12px; }
  .body :global(select.value) { appearance: none; text-decoration: none; }
  .body :global(.time) { width: 64px; padding: 2px 6px; border: 1px solid transparent; border-radius: 6px; background: none; font: 600 13px var(--font-text); color: var(--accent-sky-deep); text-align: right; }
  .body :global(.time:hover), .body :global(.time:focus) { border-color: var(--line-default); background: var(--bg-surface); }
  .pills { display: flex; align-items: center; gap: 8px; }
  .pill { height: 28px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); }
  .pill.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
  .pill:disabled { cursor: default; color: var(--ink-placeholder); }
  .switch { position: relative; flex: none; width: 48px; height: 28px; padding: 0; border: none; border-radius: 14px; background: var(--line-strong); cursor: pointer; transition: background var(--motion-fast); }
  .switch::after { content: ''; position: absolute; left: 3px; top: 3px; width: 22px; height: 22px; border-radius: 50%; background: white; transition: transform var(--motion-fast); }
  .switch.on { background: var(--accent-sky); }
  .switch.on::after { transform: translateX(20px); }
  .switch:disabled { opacity: 0.45; cursor: default; }
  .nudges { width: calc(100% - 8px); margin: 0 4px 8px; padding: 10px 12px; border: 1px solid var(--line-default); border-radius: 10px; background: var(--bg-surface); resize: vertical; font: 500 14px/1.6 var(--font-text); color: var(--ink-primary); }
  .restart.due { margin: 4px -12px 0; padding-left: 12px; padding-right: 12px; border-radius: 10px; background: var(--accent-sky-soft); }
</style>
