// Compass §11 rule 1: every window function the UI calls is granted in that window's
// capability (src-tauri/capabilities/<window>.json), and only that. The "window.minimize
// not allowed" crash of 20 Nov came from a missing line; this makes it impossible to ship again.
// Since 13 Dec (audit H3) the app's own commands are granted the same way: build.rs names
// every command, so a window can call one only when its capability has `allow-<command>`.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const granted = (window: string): string[] =>
  JSON.parse(readFileSync(`src-tauri/capabilities/${window}.json`, 'utf8')).permissions;
/** Which window a source file runs in. */
const windowOf = (file: string) => (file.endsWith('CaptureWindow.svelte') ? 'capture' : file.endsWith('ReportWindow.svelte') ? 'report' : 'main');
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Each window's page (src/main.ts mounts one of these; theme runs in all three). */
const ENTRIES: Record<string, string[]> = {
  main: ['src/App.svelte', 'src/ui/theme.svelte.ts'],
  report: ['src/features/capture/ReportWindow.svelte', 'src/ui/theme.svelte.ts'],
  capture: ['src/features/capture/CaptureWindow.svelte', 'src/ui/theme.svelte.ts'],
};

/** Every source file a window's page can reach through relative imports. */
function reachable(entries: string[]): string[] {
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const m of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s+'(\.{1,2}\/[^']+)'/g)) {
      const base = normalize(join(dirname(file), m[1]));
      const found = [base, `${base}.ts`, `${base}.js`, join(base, 'index.ts')].find((p) => existsSync(p) && statSync(p).isFile());
      if (found && /\.(ts|svelte|js)$/.test(found)) visit(found);
    }
  };
  entries.forEach(visit);
  return [...seen];
}

/** App commands a file calls: invoke('x') directly or through native.ts's call('x'). */
const commandsIn = (file: string) =>
  [...readFileSync(file, 'utf8').matchAll(/\b(?:invoke|call)(?:<[^>]*>)?\(\s*'([a-z_]+)'/g)].map((m) => m[1]);

/** The command list in build.rs and the one in lib.rs. */
const manifest = () => [...readFileSync('src-tauri/build.rs', 'utf8').matchAll(/^\s+"([a-z_]+)",$/gm)].map((m) => m[1]).sort();
const handlers = () => {
  const lib = readFileSync('src-tauri/src/lib.rs', 'utf8');
  const list = lib.slice(lib.indexOf('generate_handler!['), lib.indexOf('])', lib.indexOf('generate_handler![')));
  return [...list.matchAll(/(?:\w+::)?(\w+),?\s*$/gm)].map((m) => m[1]).filter((c) => c !== 'generate_handler').sort();
};

describe('capabilities', () => {
  it('every window call has its permission', () => {
    const missing: string[] = [];
    for (const f of files('src').filter((f) => /\.(ts|svelte)$/.test(f))) {
      const s = readFileSync(f, 'utf8');
      const need = new Set<string>();
      // onXxx(...) are event listeners (core:event, part of core:default); the rest are window calls.
      for (const m of s.matchAll(/getCurrent(?:Webview)?Window\(\)\.(\w+)\(/g)) if (!/^on[A-Z]/.test(m[1])) need.add(`core:window:allow-${kebab(m[1])}`);
      if (/from '@tauri-apps\/plugin-dialog'/.test(s) && /\bopen\(|pick\(/.test(s)) need.add('dialog:allow-open');
      const have = granted(windowOf(f));
      for (const p of need) if (!have.includes(p)) missing.push(`${f} → ${p} (window "${windowOf(f)}")`);
    }
    expect(missing).toEqual([]);
  });

  it('no window shares a wildcard capability', () => {
    for (const f of readdirSync('src-tauri/capabilities')) expect(JSON.parse(readFileSync(`src-tauri/capabilities/${f}`, 'utf8')).windows).not.toContain('*');
  });

  it('build.rs names every command lib.rs has, so none is open to every window', () => {
    expect(handlers().length).toBeGreaterThan(30);
    expect(manifest()).toEqual(handlers());
  });

  it('each window is granted exactly the app commands its page calls', () => {
    const known = new Set(manifest());
    for (const [window, entries] of Object.entries(ENTRIES)) {
      const calls = new Set(reachable(entries).flatMap(commandsIn));
      for (const c of calls) expect(known.has(c), `${c} is called but isn't a command`).toBe(true);
      const want = [...calls].map((c) => `allow-${c.replace(/_/g, '-')}`).sort();
      const have = granted(window).filter((p) => p.startsWith('allow-')).sort();
      expect(have, `window "${window}"`).toEqual(want);
    }
  });

  it('a window may use the folder picker only where its page does', () => {
    for (const [window, entries] of Object.entries(ENTRIES)) {
      const picks = reachable(entries).some((f) => /from '@tauri-apps\/plugin-dialog'/.test(readFileSync(f, 'utf8')));
      expect(granted(window).includes('dialog:allow-open'), `window "${window}"`).toBe(picks);
    }
  });
});
