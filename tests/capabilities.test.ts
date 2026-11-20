// Compass §11 rule 1: every window function the UI calls is granted in that window's
// capability (src-tauri/capabilities/<window>.json). The "window.minimize not allowed"
// crash of 20 Nov came from a missing line; this makes it impossible to ship again.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const granted = (window: string): string[] =>
  JSON.parse(readFileSync(`src-tauri/capabilities/${window}.json`, 'utf8')).permissions;
/** Which window a source file runs in. */
const windowOf = (file: string) => (file.endsWith('CaptureWindow.svelte') ? 'capture' : file.endsWith('ReportWindow.svelte') ? 'report' : 'main');
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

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
});
