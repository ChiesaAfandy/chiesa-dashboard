// Line IDs: six characters after a caret, e.g. ^k3f9x2 (Obsidian's "block id").

const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function newId(): string {
  const random = crypto.getRandomValues(new Uint8Array(6));
  return [...random].map((n) => LETTERS[n % LETTERS.length]).join('');
}
