<script lang="ts">
  import Select from '../../kit/Select.svelte';
  import { settingsJump } from './settingsJump.svelte';
  import { invoke, isTauri } from '@tauri-apps/api/core';
  import { toggleMonitor } from '../../state/placement.svelte';
  import { ui } from '../../state/ui.svelte';
  import { toggleCompact } from '../../state/view.svelte';
  import { toggleHidden } from '../../state/fade.svelte';
  // Settings (Figma "Settings · Panel", "· rituals, tags, notifications",
  // "· tags"): one tall glass sheet over a dimmed Home.
  //   Look · Overlay · Days and tags · each module's own part · Notifications · Shortcuts ·
  //   Files and safety (journal folder, backups, error log) · Modules · Start over (delete all data)
  // Shared choices go to settings.json in the vault; overlay, always on top,
  // reduce motion and the backup folder belong to this PC only.
  import { onMount } from 'svelte';
  import { appVersion } from '../../platform/reports';
  import type { PageProps } from '../../core/modules';
  import Icon from '../../ui/Icon.svelte';
  import { applyTheme } from '../../ui/theme.svelte';
  import { showTime } from '../../core/dates/showtime.svelte';
  import { shortDate } from '../../core/dates/time';
  import { DARK_FROM, LIGHT_FROM, THEME_CHOICES, type ThemeChoice } from '../../core/rules/theme';
  import TagManager from './TagManager.svelte';
  import { chooseReportFolder, openCaptureBox, openReportBox, reportPlace, type ReportPlace } from '../../platform/reports';
  import { pageCtx } from '../shell/context.svelte';
  import { loaded } from '../../state/modules.svelte';
  import { MODULES as BUILT_IN } from '../../modules';
  import { ROLES, type OneRole } from '../../core/roles';

  let { ctx }: PageProps = $props();

  const prefs = $derived(ctx.prefs);
  let version = $state('');
  onMount(() => void appVersion().then((v) => (version = v)).catch(() => {}));
  const pad = (h: number) => showTime(`${String(h).padStart(2, '0')}.00`);
  const THEME_HINT: Record<ThemeChoice, string> = $derived({
    daynight: `Light from ${pad(LIGHT_FROM)}, dark from ${pad(DARK_FROM)}`,
    system: 'Light or dark, as Windows is set',
    light: 'Always light',
    dark: 'Always dark: navy, with the journal as warm paper',
  });
  const shared = $derived(prefs.shared);
  const device = $derived(prefs.device);
  let tags = $state(false);
  // Start over → Delete all data (Chiesa 22 Nov): the row opens a box; typing "delete"
  // unlocks the button. A zip is saved to the backups folder first (state/safety.svelte.ts).
  let deleting = $state<null | 'ask' | 'busy'>(null);
  let typed = $state('');
  let deleteError = $state('');
  /** The box opens at the bottom of the list: bring it into view and put the cursor in the word field. */
  function reveal(node: HTMLElement) {
    requestAnimationFrame(() => {
      node.scrollIntoView({ block: 'end', behavior: 'smooth' });
      node.querySelector('input')?.focus({ preventScroll: true });
    });
  }
  async function deleteAll() {
    deleting = 'busy';
    deleteError = '';
    try {
      await prefs.deleteAll();
    } catch (error) {
      deleting = 'ask';
      deleteError = `Nothing was deleted: ${error}`;
    }
  }
  // Modules are loaded at start, so switching one needs a restart: the
  // Restart row under the switches turns blue while they differ from what is
  // running now. It can restart any time (nothing written is lost).

  // Little reminders: one per line, rolled out by the chip beside the clock.
  const EVERY = [0, 15, 30, 60, 120];
  let editingNudges = $state(false);
  const saveNudges = (text: string) => void prefs.update((s) => void (s.reminders.nudges = text.split('\n').map((l) => l.trim()).filter(Boolean)));
  // Intentions (report 26 Nov): one per line, edited like the reminder lines; Home shows one a day, taking turns.
  let editingIntentions = $state(false);
  const saveIntentions = (text: string) => void prefs.update((s) => void (s.intentions = text.split('\n').map((l) => l.trim()).filter(Boolean)));

  // Start with Windows lives in Windows itself (a Run entry), so it is read from there.
  let autostart = $state(false);
  onMount(() => void ctx.prefs.getAutostart().then((on) => (autostart = on)));
  // Global keys another program already owns (foundation B4.5; Rust registers them at start).
  let taken = $state<Record<string, boolean>>({});
  onMount(() => {
    if (isTauri()) void invoke<[string, boolean][]>('shortcut_status').then((list) => (taken = Object.fromEntries(list.map(([name, ok]) => [name, !ok]))));
  });

  // The reports folder (the count, the version and the log folder are on the Help sheet).
  let place = $state<ReportPlace | null>(null);
  const refreshPlace = () => void reportPlace().then((p) => (place = p));
  onMount(() => {
    refreshPlace();
  });
  async function toggleAutostart() {
    await ctx.prefs.setAutostart(!autostart);
    autostart = await ctx.prefs.getAutostart();
  }

  const BEFORE = [0, 5, 10, 15, 30, 60];
  // "last 14 Dec": short enough to sit beside three buttons (it wrapped over three lines, 14 Dec)
  const backupDate = $derived(((d) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? shortDate(d).replace(/^\w+ /, '') : d))(prefs.backup.last?.replace(/\.zip$/, '')));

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
  // Every built-in module, on or off (its own name and note); a module refused for a newer roles contract never waits for a restart.
  const MODULES = BUILT_IN.map((d) => ({ id: d.id, name: d.name, note: d.note ?? '' }));
  const restart = $derived(MODULES.some((m) => !loaded.refused.includes(m.id) && (shared.modules[m.id] !== false) !== loaded.modules.some((l) => l.def.id === m.id)));
  // "Used for…" (B3.2): only for a one-at-a-time role that two or more modules fill. Changing it never touches data.
  const usedFor = $derived(
    (Object.keys(ROLES) as OneRole[])
      .filter((role) => ROLES[role].kind === 'one')
      .map((role) => ({ role, name: ROLES[role].name, fillers: pageCtx.fillers(role), current: pageCtx.role(role)?.module }))
      .filter((r) => r.fillers.length > 1),
  );
  const useFor = (role: string, module: string) => void prefs.update((s) => void (s.roles = { ...s.roles, [role]: module }));
  const homeWidgets = $derived(loaded.modules.flatMap((m) => m.widgets.map((w) => ({ ...w, module: m.def.name }))));
  const sections = $derived(loaded.modules.flatMap((m) => m.settingsSections.map((Section) => ({ name: m.def.name, icon: m.def.icon, Section }))));

  // A rail of sections down the left (report 19 Nov: Settings was one long grey list). A click
  // scrolls to the card; scrolling lights the one you're in.
  const CORE: Array<[string, string, string]> = [
    ['Look', 'sun', 'Look'], ['Overlay on Chill with You', 'stack', 'Overlay'], ['This PC', 'monitor-arrow-up', 'This PC'],
    ['Home layout', 'columns', 'Home layout'], ['Days and tags', 'calendar-blank', 'Days and tags'], ['Notifications', 'bell', 'Notifications'],
  ];
  const LATER: Array<[string, string, string]> = [
    ['Shortcuts', 'keyboard', 'Shortcuts'], ['Files and safety', 'folder-open', 'Files and safety'], ['Modules', 'list-bullets', 'Modules'], ['Start over', 'warning', 'Start over'],
  ];
  const rail = $derived([
    ...CORE.map(([name, icon, short]) => ({ name, icon, short })),
    ...sections.map(({ name, icon }) => ({ name, icon, short: name })),
    ...LATER.map(([name, icon, short]) => ({ name, icon, short })),
  ]);
  let bodyEl = $state<HTMLElement>();
  let current = $state('Look');
  function jump(name: string) {
    const card = bodyEl?.querySelector<HTMLElement>(`[data-group="${CSS.escape(name)}"]`);
    if (!card || !bodyEl) return;
    bodyEl.scrollTo({ top: card.offsetTop - bodyEl.offsetTop - 4, behavior: device.reduceMotion ? 'auto' : 'smooth' });
    current = name;
  }
  // Asked to open at a section (the command list): go there once the cards are drawn.
  $effect(() => {
    if (!settingsJump.to || !bodyEl) return;
    const to = settingsJump.to;
    settingsJump.to = '';
    requestAnimationFrame(() => jump(to));
  });
  function spy() {
    if (!bodyEl) return;
    const top = bodyEl.getBoundingClientRect().top + 40;
    const cards = [...bodyEl.querySelectorAll<HTMLElement>('[data-group]')];
    const atEnd = bodyEl.scrollTop + bodyEl.clientHeight >= bodyEl.scrollHeight - 4;
    const hit = atEnd ? cards.at(-1) : cards.filter((c) => c.getBoundingClientRect().top <= top).at(-1) ?? cards[0];
    if (hit) current = hit.dataset.group!;
  }
</script>

<section class="settings" data-hit aria-label="Settings">
  <header>
    <Icon name="gear" size={18} />
    <h2>Settings</h2>
    <span class="grow"></span>
    <button class="btn small close" onclick={() => ctx.close()}><Icon name="x" size={13} weight="bold" />Close <kbd>Esc</kbd></button>
  </header>

  <div class="layout">
  <nav class="rail" aria-label="Settings sections">
    {#each rail as item (item.name)}
      <button class:on={current === item.name} onclick={() => jump(item.name)}><Icon name={item.icon} size={16} />{item.short}</button>
    {/each}
  </nav>
  <div class="body" bind:this={bodyEl} onscroll={spy}>
    <div class="card" data-group="Look">
      <p class="group">Look</p>
    <div class="row">
      <span class="name">Theme<small>{THEME_HINT[device.theme]}</small></span>
      <span class="pills">
        {#each THEME_CHOICES as option (option.id)}
          <button class="btn small" class:on={device.theme === option.id} aria-pressed={device.theme === option.id}
            onclick={() => { prefs.setDevice({ theme: option.id }); applyTheme(); }}>{option.label}</button>
        {/each}
      </span>
    </div>
    <div class="row">
      <span class="name">Reduce motion<small>Nothing slides, pops or fades</small></span>
      <button class="switch" class:on={device.reduceMotion} role="switch" aria-checked={device.reduceMotion} aria-label="Reduce motion"
        onclick={() => prefs.setDevice({ reduceMotion: !device.reduceMotion })}></button>
    </div>

    </div>
    <div class="card" data-group="Overlay on Chill with You">
      <p class="group">Overlay on Chill with You</p>
    <div class="row">
      <span class="name">Overlay mode<small>Floats on top of other apps; empty areas let clicks through, and it never takes the keyboard from the game</small></span>
      <button class="switch" class:on={device.overlay} role="switch" aria-checked={device.overlay} aria-label="Overlay mode"
        onclick={() => prefs.setDevice({ overlay: !device.overlay })}></button>
    </div>
    <div class="row">
      <span class="name">Two clicks behind: Compact<small>Overlay mode: two clicks on the app behind show only the small clock, then everything comes back</small></span>
      <Select label="Two clicks behind: Compact" value={device.fadeBehind} onchange={(v) => prefs.setDevice({ fadeBehind: v })}
        options={[{ value: 0, label: 'Off' }, { value: 3, label: 'back after 3 s' }, { value: 5, label: 'back after 5 s' }, { value: 10, label: 'back after 10 s' }, { value: 30, label: 'back after 30 s' }, { value: -1, label: 'until I go back to Full' }]} />
    </div>
    {#if ui.monitors > 1}
      <div class="row">
        <span class="name">Compact on the main monitor<small>At rest it shows only the small clock there, and goes back to how it was on the side monitor</small></span>
        <button class="switch" class:on={device.compactOnMain !== false} role="switch" aria-checked={device.compactOnMain !== false} aria-label="Compact on the main monitor"
          onclick={() => prefs.setDevice({ compactOnMain: device.compactOnMain === false })}></button>
      </div>
    {/if}
    <div class="row">
      <span class="name">Always on top</span>
      <button class="switch" class:on={device.alwaysOnTop} role="switch" aria-checked={device.alwaysOnTop} aria-label="Always on top"
        onclick={() => prefs.setDevice({ alwaysOnTop: !device.alwaysOnTop })}></button>
    </div>

    </div>
    <div class="card" data-group="This PC">
      <p class="group">This PC</p>
    <div class="row">
      <span class="name">Start with Windows<small>The dashboard opens by itself on the side monitor when you log in</small></span>
      <button class="switch" class:on={autostart} role="switch" aria-checked={autostart} aria-label="Start with Windows" onclick={() => void toggleAutostart()}></button>
    </div>
    <div class="row">
      <span class="name">Updates<small>Version {version || '…'} · checks at start and every 6 hours; a backup is made before it installs</small></span>
      {#if prefs.updates.status === 'ready' || prefs.updates.status === 'notInstalled'}
        <span class="value plain" class:bad={prefs.updates.status === 'notInstalled'}>{prefs.updates.status === 'notInstalled' ? `Couldn't update: ${prefs.updates.error}` : `${prefs.updates.version} is ready`}</span>
        <button class="btn small main" onclick={() => void prefs.restartToUpdate()}>Restart to update</button>
      {:else}
        <span class="value plain" class:bad={prefs.updates.status === 'failed'}>{prefs.updates.status === 'checking' ? 'Checking…' : prefs.updates.status === 'installing' ? 'Updating…' : prefs.updates.status === 'current' ? 'Up to date' : prefs.updates.status === 'failed' ? `Couldn't check: ${prefs.updates.error}` : ''}</span>
        <button class="btn small" disabled={!isTauri() || prefs.updates.status === 'checking' || prefs.updates.status === 'installing'} onclick={() => void prefs.checkForUpdates()}>Check now</button>
      {/if}
    </div>

    </div>
    <div class="card" data-group="Home layout">
      <p class="group">Home layout</p>
    {#each homeWidgets as w (w.id)}
      <div class="row">
        <span class="name">{w.name}<small>{w.module} · where its card sits on Home; it opens beside its card</small></span>
        <span class="pills">
          {#each ['left', 'right'] as const as side}
            <button class="btn small" class:on={(device.widgetSides[w.id] ?? w.side) === side} onclick={() => prefs.setDevice({ widgetSides: { ...device.widgetSides, [w.id]: side } })}>{side === 'left' ? 'Left column' : 'Right side'}</button>
          {/each}
        </span>
      </div>
    {/each}

    </div>
    <div class="card" data-group="Days and tags">
      <p class="group">Days and tags</p>
    <div class="row">
      <span class="name">Tags</span>
      <button class="btn small quiet value" onclick={() => (tags = !tags)}>
        {shared.tags.map((t) => t.short).join(' · ')}&nbsp;&nbsp;Rename · colour · add ›
      </button>
    </div>
    <div class="row">
      <span class="name">A new day starts at</span>
      <input class="time" value={shared.clock.dayStartsAt} maxlength="5" placeholder="hh:mm" onchange={(e) => setTime('dayStartsAt', e.currentTarget)} aria-label="A new day starts at" />
    </div>
    <div class="row">
      <span class="name">Time format<small>Every time on the dashboard, the clock too</small></span>
      <span class="pills">
        {#each [[false, '12 hour · 6.45 PM'], [true, '24 hour · 18.45']] as const as [h24, name]}
          <button class="btn small" class:on={!!shared.clock.hour24 === h24} onclick={() => void prefs.update((s) => void (s.clock.hour24 = h24))}>{name}</button>
        {/each}
      </span>
    </div>

    <div class="row">
      <span class="name">Intentions<small>{shared.intentions.length ? `${shared.intentions.length > 1 ? 'One a day, taking turns · ' : ''}${shared.intentions[0]}${shared.intentions.length > 1 ? ' …' : ''}` : 'none: Home shows no intention'}</small></span>
      <button class="btn small quiet value" onclick={() => (editingIntentions = !editingIntentions)}>{editingIntentions ? 'Done' : `${shared.intentions.length} lines · edit ›`}</button>
    </div>
    {#if editingIntentions}
      <textarea class="nudges" rows="5" aria-label="Intentions, one per line" placeholder="Be actionable with my tasks"
        value={shared.intentions.join('\n')} onchange={(e) => saveIntentions(e.currentTarget.value)}></textarea>
    {/if}

    </div>
    <div class="card" data-group="Notifications">
      <p class="group">Notifications</p>
    <div class="row">
      <span class="name">Event reminders<small>For lines with a time; a line's own "remind" wins</small></span>
      <Select label="Event reminders" value={shared.reminders.before} onchange={(v) => void prefs.update((s) => void (s.reminders.before = v))}
        options={BEFORE.map((m) => ({ value: m, label: m ? `${m} min before` : 'Off' }))} />
    </div>

    <div class="row">
      <span class="name">Little reminders<small>Only at natural breaks: Focus breaks, right after you finish something, and when nothing is waiting</small></span>
      <Select label="How often little reminders roll out" value={shared.reminders.nudgeEvery} onchange={(v) => void prefs.update((s) => void (s.reminders.nudgeEvery = v))}
        options={EVERY.map((m) => ({ value: m, label: m ? `after you finish something, at most every ${m < 60 ? `${m} min` : `${m / 60} h`}` : 'only when nothing is waiting' }))} />
    </div>
    <div class="row">
      <span class="name">Reminder lines<small>{shared.reminders.nudges.length ? shared.reminders.nudges.slice(0, 3).join(' · ') + (shared.reminders.nudges.length > 3 ? ' …' : '') : 'none: the chip just says what is next'}</small></span>
      <button class="btn small quiet value" onclick={() => (editingNudges = !editingNudges)}>{editingNudges ? 'Done' : `${shared.reminders.nudges.length} lines · edit ›`}</button>
    </div>
    {#if editingNudges}
      <textarea class="nudges" rows="6" aria-label="Reminder lines, one per line" placeholder="Drink some water"
        value={shared.reminders.nudges.join('\n')} onchange={(e) => saveNudges(e.currentTarget.value)}></textarea>
    {/if}

    <!-- Each switched-on module's own part (the Journal: close time, late time, its pop-up, the key). -->
    </div>
    {#each sections as { name, Section } (name)}<div class="card" data-group={name}><Section {ctx} /></div>{/each}

    <div class="card" data-group="Shortcuts">
      <p class="group">Shortcuts</p>
    <div class="row"><span class="name">Capture from anywhere{#if taken.capture}<small class="taken">Another program already uses this key</small>{/if}</span><button class="btn small quiet value" title="Open it now" onclick={() => void openCaptureBox()}>Ctrl + Alt + . ›</button></div>
    <div class="row"><span class="name">Report a bug or idea<small>{taken.report ? 'Another program already uses this key' : 'also: right-click → Report this…'}</small></span><button class="btn small quiet value" title="Open it now" onclick={() => void openReportBox()}>Ctrl + Alt + / ›</button></div>
    <div class="row"><span class="name">Hide or show the dashboard{#if taken.hide}<small class="taken">Another program already uses this key</small>{:else}<small>also: the tray icon</small>{/if}</span><button class="btn small quiet value" onclick={() => void toggleHidden()}>Ctrl + Alt + H ›</button></div>
    <div class="row"><span class="name">Compact and Full{#if taken.compact}<small class="taken">Another program already uses this key</small>{:else}<small>also: the small clock and the Compact and Full keys</small>{/if}</span><button class="btn small quiet value" onclick={() => toggleCompact()}>Ctrl + Alt + C ›</button></div>
    {#if ui.monitors > 1}<div class="row"><span class="name">Main monitor and back{#if taken.monitor}<small class="taken">Another program already uses this key</small>{:else}<small>also: the Monitor key and the tray</small>{/if}</span><button class="btn small quiet value" onclick={() => void toggleMonitor()}>Ctrl + Alt + M ›</button></div>{/if}
    <div class="row"><span class="name">Help and every shortcut</span><button class="btn small quiet value" onclick={() => ctx.open('tools', 'keys')}>? ›</button></div>

    </div>
    <div class="card" data-group="Files and safety">
      <p class="group">Files and safety</p>
    <div class="row">
      <span class="name">Journal folder<small>Markdown, Obsidian-friendly</small></span>
      <span class="pills">
        <button class="btn small quiet value" disabled={!prefs.vault} onclick={() => prefs.openFolder('vault')}>{prefs.vault || 'in the browser: sample data'} ›</button>
        <button class="btn small" disabled={!prefs.vault} onclick={() => void prefs.changeVault()}>Change…</button>
      </span>
    </div>
    <div class="row">
      <span class="name">Daily backup<small>{prefs.backup.folder || 'next to the journal folder'} · keeps 7 days, 4 weeks, 12 months</small></span>
      <span class="pills">
        <span class="value plain" class:bad={prefs.backup.error}>{prefs.backup.error ? 'failed' : backupDate ? `last ${backupDate}` : 'none yet'}</span>
        <button class="btn small" disabled={!prefs.vault || prefs.backup.busy} onclick={() => void prefs.backupNow()}>{prefs.backup.busy ? 'Backing up…' : 'Back up now'}</button>
        <button class="btn small" disabled={!prefs.vault} onclick={() => ctx.open('tools', 'restore')}>Restore…</button>
        <button class="btn small" disabled={!prefs.vault} onclick={() => prefs.openFolder('backups')}>Open</button>
      </span>
    </div>
    <div class="row">
      <span class="name">Reports<small>{place?.folder ?? 'in the browser: not saved'}</small></span>
      <span class="pills">
        <button class="btn small" onclick={() => ctx.open('tools', 'reports')}>See reports</button>
        <button class="btn small" disabled={!place} onclick={() => prefs.openFolder('reports')}>Open folder</button>
        <button class="btn small" disabled={!place} onclick={() => void chooseReportFolder().then(refreshPlace)}>Change…</button>
      </span>
    </div>

    </div>
    <div class="card" data-group="Modules">
      <p class="group">Modules</p>
    {#each MODULES as m}
      <div class="row">
        <span class="name">{m.name}<small>{m.note}</small></span>
        <button class="switch" class:on={shared.modules[m.id] !== false} role="switch" aria-checked={shared.modules[m.id] !== false} aria-label={m.name}
          onclick={() => toggleModule(m.id)}></button>
      </div>
    {/each}
    {#each usedFor as u (u.role)}
      <div class="row">
        <span class="name">{u.name} · Used for</span>
        <Select label="{u.name} · Used for" value={u.current ?? ''} onchange={(v) => useFor(u.role, v)}
          options={u.fillers.map((f) => ({ value: f.module, label: f.name }))} />
      </div>
    {/each}
    <div class="row restart" class:due={restart} role={restart ? 'status' : undefined}>
      <span class="name">{restart ? 'Restart to apply' : 'Restart the dashboard'}<small>{restart ? 'Module changes take effect after a restart.' : 'Reloads everything.'} Nothing you wrote is lost.</small></span>
      <button class="btn small" class:on={restart} onclick={() => location.reload()}>Restart now</button>
    </div>

    </div>
    <div class="card" data-group="Start over">
      <p class="group">Start over</p>
    <div class="row">
      <span class="name">Delete all data<small>Every day, Month, Future, Someday and Routines, and this PC's settings</small></span>
      <button class="btn small" class:on={deleting} disabled={!!deleting} onclick={() => ((deleting = 'ask'), (typed = ''), (deleteError = ''))}>Delete all data…</button>
    </div>
    {#if deleting}
      <div class="danger" role="group" aria-label="Delete all data" use:reveal>
        <p class="what"><Icon name="warning" size={16} weight="bold" />This empties your journal and resets the dashboard, like a fresh install.</p>
        <p class="detail">A zip of everything goes to {prefs.backup.folder || 'the backups folder'} first, so a mistake can be undone by hand. Other files in the journal folder stay.</p>
        {#if deleteError}<p class="detail bad">{deleteError}</p>{/if}
        <div class="confirm">
          <label class="detail" for="delete-word">Type <b>delete</b> to confirm</label>
          <input id="delete-word" class="word" bind:value={typed} autocomplete="off" spellcheck="false" disabled={deleting === 'busy'}
            onkeydown={(e) => { if (e.key === 'Enter' && typed.trim().toLowerCase() === 'delete') void deleteAll(); }} />
          <button class="btn small quiet" disabled={deleting === 'busy'} onclick={() => (deleting = null)}>Cancel</button>
          <button class="btn small go" disabled={typed.trim().toLowerCase() !== 'delete' || deleting === 'busy'} onclick={() => void deleteAll()}>{deleting === 'busy' ? 'Saving the zip…' : 'Delete all data'}</button>
        </div>
      </div>
    {/if}
    </div>
  </div>
  </div>
</section>


{#if tags}<TagManager {ctx} onclose={() => (tags = false)} />{/if}

<style>
  .taken { color: var(--attention); }
  /* Delete all data: the one place with an alert edge; red stays for "late" (audit X4). */
  .danger { margin: 4px 0 8px; padding: 12px 14px; border: 1.5px solid var(--attention); border-radius: var(--radius-row); background: var(--surface-card); }
  .danger p { margin: 0 0 6px; }
  .what { display: flex; align-items: center; gap: 8px; font: 600 14px var(--font-text); color: var(--ink-primary); }
  .what :global(svg) { color: var(--attention); flex: none; }
  .detail { font: 500 13px/1.4 var(--font-text); color: var(--ink-secondary); }
  .detail.bad { color: var(--attention); }
  .confirm { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
  .confirm label { flex: none; }
  .word { flex: 1; min-width: 0; height: 28px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface); font: 600 13px var(--font-text); color: var(--ink-primary); user-select: text; }
  .word:focus-visible { border-color: var(--attention); }
  .btn.go:not(:disabled) { border-color: var(--attention); color: var(--attention); }
  .settings {
    position: absolute;
    left: var(--zone-edge);
    top: var(--zone-top);
    width: var(--zone-panel-max-width);
    height: var(--zone-panel-height);
    display: flex;
    flex-direction: column;
    padding: 14px 26px 10px;
    background: var(--surface-glass);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
  }
  header { flex: none; display: flex; align-items: center; gap: 10px; height: 46px; padding-bottom: 8px; border-bottom: 1px solid var(--journal-divider); color: var(--ink-secondary); }
  h2 { margin: 0; font: 500 21px/1 var(--font-title); color: var(--ink-primary); }
  .grow { flex: 1; }
  .close { margin-left: auto; }
  kbd { margin-left: 6px; padding: 1px 6px; border-radius: 6px; background: var(--accent-sky-soft); font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .layout { flex: 1; min-height: 0; display: grid; grid-template-columns: 172px 1fr; gap: 18px; padding-top: 12px; }
  .rail { display: grid; align-content: start; gap: 2px; overflow-y: auto; }
  .rail button { display: flex; align-items: center; gap: 10px; height: 34px; padding: 0 10px; border: none; border-radius: var(--radius-button); background: none; cursor: pointer; text-align: left; font: 600 13px var(--font-text); color: var(--ink-secondary); }
  .rail button :global(svg) { flex: none; color: var(--ink-placeholder); }
  .rail button:hover { background: var(--bg-canvas); color: var(--ink-primary); }
  .rail button.on { background: var(--accent-sky-soft); color: var(--accent-sky-deep); box-shadow: inset 3px 0 0 var(--accent-sky); }
  .rail button.on :global(svg) { color: var(--accent-sky-deep); }
  .body { min-height: 0; overflow: auto; padding: 0 6px 40% 0; display: grid; align-content: start; gap: 12px; }
  /* Each section is a card of its own. */
  .card { padding: 6px 16px 8px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); }
  .body :global(.group) { margin: 8px 4px 2px; font: 700 13px var(--font-text); color: var(--accent-sky-deep); }
  .body :global(.row) { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 46px; padding: 4px 4px; }
  .body :global(.name) { display: grid; gap: 2px; font: 500 15px var(--font-text); color: var(--ink-primary); }
  .body :global(small) { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .body :global(.value:not(.btn)) { min-height: 28px; border: none; background: none; padding: 0; cursor: pointer; font: 600 13px var(--font-text); color: var(--accent-sky-deep); text-align: right; }
  .body :global(.value:not(.btn):hover:not(:disabled)) { text-decoration: underline; }
  .body :global(.value.plain) { cursor: default; }
  .body :global(.value.bad) { color: var(--signal-red); }
  .body :global(.time) { width: 64px; padding: 2px 6px; border: 1px solid transparent; border-radius: 6px; background: none; font: 600 13px var(--font-text); color: var(--accent-sky-deep); text-align: right; }
  .body :global(.time:hover), .body :global(.time:focus) { border-color: var(--line-default); background: var(--bg-surface); }
  .pills { display: flex; align-items: center; gap: 8px; }
  .nudges { width: calc(100% - 8px); margin: 0 4px 8px; padding: 10px 12px; border: 1px solid var(--line-default); border-radius: 10px; background: var(--bg-surface); resize: vertical; font: 500 14px/1.6 var(--font-text); color: var(--ink-primary); }
  .restart.due { margin: 4px -12px 0; padding-left: 12px; padding-right: 12px; border-radius: 10px; background: var(--accent-sky-soft); }
</style>
