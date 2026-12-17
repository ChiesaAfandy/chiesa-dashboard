import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createRegistry } from '../src/core/commands/registry';
import { defineModule, loadModules } from '../src/core/modules';
import { createRoleBoard } from '../src/core/roles';
import { memoryStorage } from '../src/platform/storage.memory';

const root = join(import.meta.dirname, '../src/modules');
function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    // Forward slashes on every OS: the checks below match '/src/…' (13 Dec: this test failed on Windows, found by CI).
    return statSync(path).isDirectory() ? filesIn(path) : [path.replaceAll('\\', '/')];
  });
}

describe('modules stay detachable', () => {
  it('a module imports only core, ui, the shared kit and itself', () => {
    const problems: string[] = [];
    for (const moduleId of readdirSync(root).filter((n) => statSync(join(root, n)).isDirectory())) {
      for (const file of filesIn(join(root, moduleId))) {
        const imports = [...readFileSync(file, 'utf8').matchAll(/from\s+'(\.[^']+)'/g)].map((m) => m[1]);
        for (const path of imports) {
          const target = join(file, '..', path).replaceAll('\\', '/');
          const inSrc = target.split('/src/')[1] ?? '';
          const allowed =
            inSrc.startsWith(`modules/${moduleId}/`) ||
            inSrc.startsWith('core/') ||
            inSrc.startsWith('ui/') ||
            inSrc.startsWith('kit/');
          if (!allowed) problems.push(`${file} imports ${path}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('nothing outside modules/ imports a module (only the module list in modules/index.ts)', () => {
    const src = join(import.meta.dirname, '../src');
    const problems: string[] = [];
    for (const file of filesIn(src).filter((f) => !f.includes('/src/modules/') && /\.(ts|svelte)$/.test(f))) {
      const imports = [...readFileSync(file, 'utf8').matchAll(/from\s+'(\.[^']+)'/g)].map((m) => m[1]);
      for (const path of imports) {
        const target = join(file, '..', path).replaceAll('\\', '/');
        const inSrc = target.split('/src/')[1] ?? '';
        if (inSrc.startsWith('modules/') && inSrc !== 'modules') problems.push(`${file.split('/src/')[1]} imports ${path}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('a module can only reach its own folder, and off means not loaded', async () => {
    const storage = memoryStorage();
    const registry = createRegistry({ files: storage, now: () => new Date(), today: () => '2026-11-17', changed: () => {} });
    let escaped = false;
    const finance = defineModule({
      id: 'finance', name: 'Finance', icon: 'wallet', folder: 'Finance', contract: 1,
      setup(api) {
        api.pages.add({ id: 'month', name: 'This month', icon: 'calendar' });
        void api.files.write('2026-11.md', 'hello');
        try {
          void api.files.read('../Days/secret.md');
        } catch {
          escaped = true; // leaving the folder is refused
        }
      },
    });
    const loaded = loadModules([finance], {}, { storage, registry });
    await Promise.resolve();
    expect(loaded[0].pages).toHaveLength(1);
    expect(storage.files.get('Finance/2026-11.md')).toBe('hello');
    expect(escaped).toBe(true);
    expect(loadModules([finance], { finance: false }, { storage, registry })).toEqual([]);
  });

  it('switched off, everything it filled is gone and the askers still work (B3.3, C1.4)', async () => {
    const storage = memoryStorage();
    const registry = createRegistry({ files: storage, now: () => new Date(), today: () => '2026-11-17', changed: () => {} });
    const giver = defineModule({ id: 'giver', name: 'Giver', icon: 'x', folder: 'Giver', contract: 1, setup(api) {
      api.roles.fill('timer', { show: () => {}, toggle: () => {}, open: false });
      api.roles.fill('days-closed', async () => ['2026-11-16']);
    } });
    for (const on of [true, false]) {
      const loaded = loadModules([giver], { giver: on }, { storage, registry });
      const board = createRoleBoard(() => loaded.map((m) => ({ id: m.def.id, name: m.def.name, colour: '', fills: m.fills })), () => undefined);
      expect(!!board.role('timer')).toBe(on);
      expect(await board.roles('days-closed')('2026-11-01', '2026-11-30')).toEqual(on ? ['2026-11-16'] : []);
    }
  });
});
