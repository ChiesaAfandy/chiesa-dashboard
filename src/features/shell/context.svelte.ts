// What modules get (foundation B3, B4, C4; 04 §4): the PageContext, put together from the services
// (state/) and the shell's pieces (navigate, settingsActions). The one object every page, ritual and module has.
import { getMeta } from '../../core/format/doc';
import { between, loggedDays } from '../../core/dates';
import type { PageContext } from '../../core/modules';
import { monthPlace } from '../../core/places';
import { withOutside } from '../../core/roles';
import { notify } from '../../platform/native';
import { clock } from '../../state/clock.svelte';
import { logAction, readLog, run } from '../../state/commands.svelte';
import { focusApi } from '../../state/focus.svelte';
import { files } from '../../state/journal.svelte';
import { board, findPage } from '../../state/modules.svelte';
import { snoozedFor } from '../../state/reminders.svelte';
import { intentionFor, settings } from '../../state/settings.svelte';
import { setOverlayMode, ui } from '../../state/ui.svelte';
import { loadDay, loadPage, vault } from '../../state/vault.svelte';
// Clock imports pageCtx back; that is safe because this file is always evaluated first (App → boot → context) and
// Clock reads pageCtx only when it draws. Import this file before Clock anywhere new (G6 review).
import Clock from '../home/Clock.svelte';
import { screen } from './navigate.svelte';
import { prefs } from './settingsActions';

/** What pages and rituals get (see PageContext in core/modules.ts). */
export const pageCtx: PageContext = {
  get today() {
    return vault.today;
  },
  get now() {
    return clock.now;
  },
  get tags() {
    return settings.tags;
  },
  get clock() {
    return settings.clock;
  },
  day: (date) => vault.days[date],
  async ensureDay(date) {
    if (!vault.days[date]) await loadDay(files(), date);
  },
  run,
  has: (module, page) => !!findPage(module, page),
  ...screen,
  /** The month's focus (Month page, Start the month) shows two days in three; the other intentions take the third. */
  intentionFor(date) {
    const month = vault.pages[monthPlace(date.slice(0, 7))];
    const focus = month ? getMeta(month, 'focus') : '';
    const day = Math.floor(new Date(`${date}T12:00:00`).getTime() / 86_400_000);
    return focus && (day % 3 !== 0 || settings.intentions.length <= 1) ? focus : intentionFor(date);
  },
  get version() {
    return vault.version;
  },
  page: (place) => vault.pages[place],
  async ensurePage(place) {
    if (!vault.pages[place]) await loadPage(files(), place);
  },
  between: (from, to, options = {}) => between([board.roles('things-on-date')], from, to).then((all) => withOutside(all, options.outside)),
  loggedDays: (from, to) => loggedDays(files(), from, to),
  MainClock: Clock,
  toggleOverlay() {
    setOverlayMode(!ui.overlay);
  },
  focus: focusApi,
  get view() {
    return ui;
  },
  addLine(open) {
    ui.adding = open;
  },
  alert(on) {
    if (ui.alert !== on) ui.alert = on;
  },
  role: (role) => board.role(role),
  roles: (role) => board.roles(role),
  fillers: (role) => board.fillers(role),
  routeCapture: (text, options = {}) => board.roles('capture-into')(text, { ...options, today: vault.today }),
  snoozedUntil: (title) => snoozedFor(title),
  notify(title, body) {
    void notify(title, body);
  },
  log: logAction,
  actions: readLog,
  prefs,
};
