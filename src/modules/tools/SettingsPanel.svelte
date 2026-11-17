<script lang="ts">
  // Settings (Figma "Settings · Panel", "· rituals, tags, notifications",
  // "· tags"): one tall glass sheet over a dimmed Home.
  //   Look · Overlay · Journal (tags, times, key) · Notifications · Shortcuts ·
  //   Files and safety (journal folder, backups, error log) · Modules
  // Shared choices go to settings.json in the vault; overlay, always on top,
  // reduce motion and the backup folder belong to this PC only.
  import { onMount } from 'svelte';
  import type { PageProps } from '../../core/modules';
  import Icon from '../../ui/Icon.svelte';
  import TagManager from './TagManager.svelte';

  let { ctx }: PageProps = $props();

  const prefs = $derived(ctx.prefs);
  const shared = $derived(prefs.shared);
  const device = $derived(prefs.device);
  let tags = $state(false);
  let restart = $state(false);

  // Start with Windows lives in Windows itself (a Run entry), so it is read from there.
  let autostart = $state(false);
  onMount(() => void ctx.prefs.getAutostart().then((on) => (autostart = on)));
  async function toggleAutostart() {
    await ctx.prefs.setAutostart(!autostart);
    autostart = await ctx.prefs.getAutostart();
  }

  const BEFORE = [0, 5, 10, 15, 30, 60];
  const backupDate = $derived(prefs.backup.last?.replace(/\.zip$/, ''));

  /** "9:5" or "09.05" → "09:05"; anything else is ignored (the field shows the old time again). */
  const setTime = (key: 'dayStartsAt' | 'closeFrom' | 'lateAfter', field: HTMLInputElement) => {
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
    restart = true;
  };
  const MODULES = [
    { id: 'calendar', name: 'Calendar', note: 'Month · Week · Agenda, and the clock opens it' },
  ];
</script>

<div class="dim" aria-hidden="true"></div>
<section class="settings" data-hit aria-label="Settings">
  <header>
    <Icon name="gear" size={18} />
    <h2>Settings</h2>
    <span class="grow"></span>
    <button class="close" onclick={ctx.close}>✕ Close <kbd>Esc</kbd></button>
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
      <span class="name">Always on top</span>
      <button class="switch" class:on={device.alwaysOnTop} role="switch" aria-checked={device.alwaysOnTop} aria-label="Always on top"
        onclick={() => prefs.setDevice({ alwaysOnTop: !device.alwaysOnTop })}></button>
    </div>

    <p class="group">This PC</p>
    <div class="row">
      <span class="name">Start with Windows<small>The dashboard opens by itself on the side monitor when you log in</small></span>
      <button class="switch" class:on={autostart} role="switch" aria-checked={autostart} aria-label="Start with Windows" onclick={() => void toggleAutostart()}></button>
    </div>

    <p class="group">Journal</p>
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
      <span class="name">Close-the-day reminder<small>From here Home offers Close the day</small></span>
      <input class="time" value={shared.clock.closeFrom} maxlength="5" placeholder="hh:mm" onchange={(e) => setTime('closeFrom', e.currentTarget)} aria-label="Close-the-day time" />
    </div>
    <div class="row">
      <span class="name">Day is late at<small>An open day turns red after this</small></span>
      <input class="time" value={shared.clock.lateAfter} maxlength="5" placeholder="hh:mm" onchange={(e) => setTime('lateAfter', e.currentTarget)} aria-label="Day is late at" />
    </div>
    <div class="row">
      <span class="name">Key (signifiers)</span>
      <span class="value plain">◇ task · ○ event · – note · = mood · › moved · ◷ focus</span>
    </div>

    <p class="group">Notifications</p>
    <div class="row">
      <span class="name">Event reminders<small>For lines with a time; a line's own "remind" wins</small></span>
      <select class="value" value={shared.reminders.before} onchange={(e) => void prefs.update((s) => void (s.reminders.before = Number(e.currentTarget.value)))} aria-label="Event reminders">
        {#each BEFORE as m}<option value={m}>{m ? `${m} min before` : 'Off'}</option>{/each}
      </select>
    </div>
    <div class="row">
      <span class="name">Close-the-day reminder</span>
      <button class="value" onclick={() => void prefs.update((s) => void (s.reminders.closeDay = !s.reminders.closeDay))}>
        {shared.reminders.closeDay ? `On · ${shared.clock.closeFrom}` : 'Off'}
      </button>
    </div>

    <p class="group">Shortcuts</p>
    <div class="row"><span class="name">Capture from anywhere</span><span class="value plain">Ctrl + Alt + .</span></div>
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
    {#if restart}
      <p class="restart label-s">Switching a module takes effect after a restart. <button class="link" onclick={() => location.reload()}>Restart now</button></p>
    {/if}
  </div>
</section>

{#if tags}<TagManager {ctx} onclose={() => (tags = false)} />{/if}

<style>
  .dim { position: absolute; inset: 0; background: rgb(62 64 102 / 0.18); backdrop-filter: blur(3px); animation: fade var(--motion-base) ease-out; }
  .settings {
    position: absolute;
    left: 72px;
    top: 24px;
    width: 878px;
    height: 1030px;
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
  .group { margin: 18px 4px 4px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 46px; padding: 4px 4px; }
  .name { display: grid; gap: 2px; font: 500 15px var(--font-text); color: var(--ink-primary); }
  small { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .value { min-height: 28px; border: none; background: none; padding: 0; cursor: pointer; font: 600 13px var(--font-text); color: var(--accent-sky-deep); text-align: right; }
  .value:hover:not(:disabled) { text-decoration: underline; }
  .value.plain { cursor: default; }
  .value.bad { color: var(--signal-red); }
  select.value { appearance: none; text-decoration: none; }
  .time { width: 64px; padding: 2px 6px; border: 1px solid transparent; border-radius: 6px; background: none; font: 600 13px var(--font-text); color: var(--accent-sky-deep); text-align: right; }
  .time:hover, .time:focus { border-color: var(--line-default); background: var(--bg-surface); }
  .pills { display: flex; align-items: center; gap: 8px; }
  .pill { height: 28px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); }
  .pill.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
  .pill:disabled { cursor: default; color: var(--ink-placeholder); }
  .switch { position: relative; flex: none; width: 48px; height: 28px; padding: 0; border: none; border-radius: 14px; background: var(--line-strong); cursor: pointer; transition: background var(--motion-fast); }
  .switch::after { content: ''; position: absolute; left: 3px; top: 3px; width: 22px; height: 22px; border-radius: 50%; background: white; transition: transform var(--motion-fast); }
  .switch.on { background: var(--accent-sky); }
  .switch.on::after { transform: translateX(20px); }
  .switch:disabled { opacity: 0.45; cursor: default; }
  .restart { margin: 8px 4px; color: var(--ink-secondary); }
  .link { border: none; background: none; padding: 0; cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  @keyframes fade { from { opacity: 0; } }
</style>
