// Design checks (docs/00-compass.md §6 and §8): the words rule and the tokens rule.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const svelte = (dirs: string[]) => dirs.flatMap(files).filter((f) => f.endsWith('.svelte'));

/** What a person can read: the markup without script, style, comments and {code}, plus the strings inside {code}. */
function visibleText(source: string): string {
  const markup = source.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const strings: string[] = [];
  let text = markup;
  // innermost {code} first, until none is left (template strings nest braces)
  for (let before = ''; before !== text; ) {
    before = text;
    text = text.replace(/\{[^{}]*\}/g, (code) => {
      for (const m of code.matchAll(/'([^']*)'|"([^"]*)"/g)) strings.push(m[1] ?? m[2] ?? '');
      return ' ';
    });
  }
  // component tags (<Peek …>, <page.panel …>) are code, not words
  const words = text.replace(/<\/?([A-Z][\w.]*|[a-z]+\.[\w.]+)/g, '<').replace(/\s(class|data-[a-z-]+|id|name|for)="[^"]*"/g, '');
  return [words, ...strings.filter((s) => !/^[a-z]+(:[a-z]+)?$/.test(s))].join('\n');
}

describe('words', () => {
  it('no old level names on screen (decided 20 Nov: Open › · Expand ⤢ · Full page › · ‹ Smaller)', () => {
    const bad = svelte(['src/features', 'src/modules', 'src/ui'])
      .flatMap((f) => (visibleText(readFileSync(f, 'utf8')).match(/\b[Pp]eeks?\b|\b[Pp]anels?\b|Open full page|Open calendar/g) ?? []).map((w) => `${f}: ${w}`));
    expect(bad).toEqual([]);
  });
});

describe('tokens', () => {
  // Dark-mode step 1 (20 Nov): every colour in a component is a token from ui/tokens.css,
  // so a theme can re-point it. The old allowance (style-baseline.json) is down to zero.
  it('no raw colours in any component or shared stylesheet', () => {
    const raw = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|(?<![-\w])(white|black)(?![-\w])/g;
    const styles = [
      ...svelte(['src']).map((f) => [f, readFileSync(f, 'utf8').match(/<style[\s\S]*?<\/style>/)?.[0] ?? ''] as const),
      ...['src/ui/controls.css'].map((f) => [f, readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')] as const),
    ];
    const found = styles.flatMap(([f, css]) => (css.replace(/\/\*[\s\S]*?\*\//g, '').match(raw) ?? []).map((m) => `${f}: ${m}`));
    expect(found).toEqual([]);
  });
});

describe('parts (R4b)', () => {
  const sources = () => svelte(['src/features', 'src/modules']).map((f) => [f, readFileSync(f, 'utf8')] as const);
  it('a title tag is a label, never a second button (audit E1)', () => {
    expect(sources().filter(([, s]) => /<button[^>]*class="tag"/.test(s)).map(([f]) => f)).toEqual([]);
  });
  it('tabs are the shared Tabs part (no hand-made tablists)', () => {
    const own = sources().filter(([f, s]) => /role="tablist"/.test(s)).map(([f]) => f);
    expect(own).toEqual([]);
  });
});

describe('look (foundation D3, D7, D8)', () => {
  const sources = () => svelte(['src/features', 'src/modules', 'src/ui', 'src/kit']).map((f) => [f, readFileSync(f, 'utf8')] as const);
  it('no text characters used as icons (Phosphor via Icon, journal marks via Mark)', () => {
    const ICON_CHARS = /[◷⤢✕⇄☾✎✦⌕▾↻⌂①▶▣]/;
    const bad = sources()
      .map(([f, s]) => [f, s.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '')] as const)
      .filter(([, m]) => ICON_CHARS.test(m))
      .map(([f, m]) => `${f}: ${m.match(ICON_CHARS)?.[0]}`);
    expect(bad).toEqual([]);
  });
  it('journal marks are drawn (ui/Mark), not typed in front of text', () => {
    // "– Phaser…", "= Tired…" in the Timeline (22 Nov): a mark character as a prefix in markup.
    const typed = /\}[=–›◇◆○•] |(?<=[\w"'}\/])>[=–◇◆○•] /;
    const bad = sources()
      .map(([f, s]) => [f, s.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '')] as const)
      .filter(([, m]) => typed.test(m)).map(([f, m]) => `${f}: ${m.match(typed)?.[0]}`);
    expect(bad).toEqual([]);
  });
  it('no text smaller than 12 px', () => {
    const small = [...sources(), ...['src/ui/tokens.css', 'src/ui/controls.css'].map((f) => [f, readFileSync(f, 'utf8')] as const)]
      .flatMap(([f, s]) => [...s.matchAll(/(?:font-size:\s*|font:\s*(?:italic\s+)?\d{3}\s+)(\d+(?:\.\d+)?)px/g)].filter((m) => Number(m[1]) < 12).map((m) => `${f}: ${m[0]}`));
    expect(small).toEqual([]);
  });
  it('the Journal: clickable things are 32 px tall and icons 12 · 16 · 20 (30 Nov, foundation D7, D8)', () => {
    const journal = svelte(['src/modules/journal', 'src/kit']).map((f) => [f, readFileSync(f, 'utf8')] as const);
    // A one-line rule with cursor: pointer and a height under 32 px. A smaller look keeps a 32 px area with ::after.
    const KEEP = ['.time button', '.c.ahead'];
    const low = journal.flatMap(([f, s]) => s.split('\n')
      .filter((l) => /cursor: pointer/.test(l) && !l.includes('::') && !KEEP.some((k) => l.trim().startsWith(k)))
      .filter((l) => [...l.matchAll(/(?<![-\w])height: (\d+)px/g)].some((m) => Number(m[1]) < 32))
      .map((l) => `${f}: ${l.trim().slice(0, 60)}`));
    expect(low).toEqual([]);
    const sizes = journal.flatMap(([f, s]) => [...s.matchAll(/<Icon\b[^>]*?size=\{(\d+)\}/g)].filter((m) => ![12, 16, 20, 24, 28].includes(Number(m[1]))).map((m) => `${f}: ${m[1]}`));
    expect(sizes).toEqual([]);
  });
});

describe('words (R6)', () => {
  // No permanent instruction text (foundation D12): how-to lines live on the Help sheet.
  // Allowed: an empty state saying what to do first, and an error saying how to fix it.
  it('no instruction lines on the screens', () => {
    const how = /Enter saves|Esc (closes|cancels)|Tab (changes|switches)|click (a|another|again)|↑ ↓ pick|Read-only ·|arrow keys too/i;
    const found = svelte(['src'])
      .filter((f) => !/ShortcutsPanel|Problem/.test(f))
      .flatMap((f) => {
        const markup = readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
        return markup.split('\n').filter((line) => how.test(line.replace(/title=(\{[^}]*\}|"[^"]*")/g, ''))) // tooltips may explain.map((line) => `${f}: ${line.trim().slice(0, 80)}`);
      });
    expect(found).toEqual([]);
  });
});

