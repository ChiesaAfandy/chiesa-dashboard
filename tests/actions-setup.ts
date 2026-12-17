// Every module set up the way the app does (with a stand-in page context), for the action tests.
import { createRegistry } from '../src/core/commands/registry';
import type { ActionSource } from '../src/core/commandList';
import { loadModules, type PageContext } from '../src/core/modules';
import { memoryStorage } from '../src/platform/storage.memory';
import { MODULES } from '../src/modules';

/** A page context that records what's run and answers the rest with nothing. */
export function standIn(today = '2026-11-20') {
  const ran: Array<[string, unknown]> = [];
  const known: Record<string, unknown> = {
    today,
    now: new Date(`${today}T14:20:00`),
    clock: { dayStartsAt: '04:00', closeFrom: '21:00' },
    tags: [],
    view: { lanes: { left: { quick: null, panel: null }, right: { quick: null, panel: null } }, book: null },
    run: async (name: string, params?: unknown) => void ran.push([name, params]),
    routeCapture: (text: string) => ({ body: text, where: "Today's log", name: 'entry.add', params: { text } }),
    role: () => undefined,
    roles: () => () => [],
    openSettings: (section: string) => void ran.push(['openSettings', section]),
    ritual: (id: string, o?: unknown) => void ran.push([`ritual:${id}`, o]),
    close: () => {},
  };
  const ctx = new Proxy(known, { get: (t, k: string) => (k in t ? t[k] : () => undefined) }) as unknown as PageContext;
  return { ctx, ran };
}

/** The core's actions are set up from features/tools (it needs the shell's state), so the tests take them in separately. */
export function everyModule(enabled: Record<string, boolean> = {}, ctx = standIn().ctx) {
  const storage = memoryStorage();
  const registry = createRegistry({ files: storage, now: () => new Date(), today: () => '2026-11-20', changed: () => {} });
  const loaded = loadModules(MODULES, enabled, { storage, registry, ctx });
  const sources: ActionSource[] = loaded.map((m) => ({ id: m.def.id, name: m.def.name, actions: m.actions }));
  return { loaded, sources };
}
