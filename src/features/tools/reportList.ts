// Reading and changing REPORTS.md (and done/*.md) for the report manager. Pure text in, text out,
// so it is easy to test; a report is the block from its "## " line to the next one.
//
//   ## 2026-11-26 19.05 · Bug
//   - [ ] what is wrong _(a note Claude adds)_
//   ![picture 1](shots/….png)          [▶ video 2](shots/….mp4)
//   _Right-clicked: …_
//   _On screen: …_

export type Shot = { name: string; label: string; video: boolean };
export type Report = {
  file: string;
  /** The "## …" line: unique enough to find the report again. */
  head: string;
  when: string;
  kind: string;
  done: boolean;
  text: string;
  /** The note in _(…)_ at the end of the line (progress, how it was fixed). */
  note: string;
  shots: Shot[];
  /** Right-clicked / On screen lines, without the underscores. */
  context: string[];
};

const blocks = (text: string): { head: string; lines: string[] }[] => {
  const out: { head: string; lines: string[] }[] = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) out.push({ head: line, lines: [] });
    else out.at(-1)?.lines.push(line);
  }
  return out;
};

export function parseReports(text: string, file: string): Report[] {
  return blocks(text).flatMap(({ head, lines }) => {
    const item = lines.find((l) => /^- \[[ xX]\] /.test(l));
    if (!item) return [];
    const [, when = '', kind = ''] = /^## (.+?) · (.+)$/.exec(head) ?? [];
    const body = item.slice(6);
    const noteAt = body.lastIndexOf(' _(');
    const hasNote = noteAt >= 0 && body.endsWith(')_');
    const shots = lines.flatMap((l) => [...l.matchAll(/(!?)\[([^\]]*)\]\(shots\/([^)]+)\)/g)].map((m) => ({ name: m[3], label: m[2].replace(/^▶ /, ''), video: !m[1] })));
    const context = lines.filter((l) => /^_.*_$/.test(l.trim()) && !l.startsWith('- ')).map((l) => l.trim().slice(1, -1));
    return [{
      file, head, when, kind,
      done: /^- \[[xX]\]/.test(item),
      text: hasNote ? body.slice(0, noteAt) : body,
      note: hasNote ? body.slice(noteAt + 3, -2) : '',
      shots, context,
    }];
  });
}

/** Changes the report's "- [ ]" line. */
function changeItem(text: string, head: string, change: (line: string) => string): string {
  const lines = text.split('\n');
  const at = lines.indexOf(head);
  if (at < 0) throw new Error("That report isn't in the list any more.");
  for (let i = at + 1; i < lines.length && !lines[i].startsWith('## '); i++) {
    if (/^- \[[ xX]\] /.test(lines[i])) {
      lines[i] = change(lines[i]);
      return lines.join('\n');
    }
  }
  return text;
}

export const setDone = (text: string, head: string, done: boolean) => changeItem(text, head, (l) => `- [${done ? 'x' : ' '}]${l.slice(5)}`);

export function setText(text: string, head: string, next: string): string {
  return changeItem(text, head, (l) => {
    const body = l.slice(6);
    const noteAt = body.lastIndexOf(' _(');
    const note = noteAt >= 0 && body.endsWith(')_') ? body.slice(noteAt) : '';
    return `${l.slice(0, 6)}${next.replace(/\s*\n\s*/g, ' ').trim()}${note}`;
  });
}

/** Takes a report's whole block out of a file: [the file without it, the block]. */
export function takeReport(text: string, head: string): [string, string] {
  const lines = text.split('\n');
  const at = lines.indexOf(head);
  if (at < 0) throw new Error("That report isn't in the list any more.");
  let end = at + 1;
  while (end < lines.length && !lines[end].startsWith('## ')) end++;
  const block = lines.slice(at, end).join('\n').trimEnd();
  const rest = [...lines.slice(0, at), ...lines.slice(end)].join('\n').replace(/\n{3,}/g, '\n\n');
  return [rest, block];
}

/** Adds a block at the end of a file (a new file starts with a title). */
export const addReport = (text: string, block: string, title: string) => `${(text || `# ${title}\n`).trimEnd()}\n\n${block}\n`;

/** The reports as one Markdown list, for pasting anywhere (Export). */
export const exportReports = (reports: Report[]) =>
  reports.map((r) => `- [${r.done ? 'x' : ' '}] **${r.kind}** · ${r.when} · ${r.text}${r.note ? ` _(${r.note})_` : ''}`).join('\n') + '\n';
