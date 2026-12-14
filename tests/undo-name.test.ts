import { describe, expect, it } from 'vitest';
import { undoneName } from '../src/state/ui.svelte';

describe('the undo toast names the change, not its message', () => {
  it('keeps "verb · item" whole, glyph off', () => {
    expect(undoneName('✓ Done · Room cleanup')).toBe('Done · Room cleanup');
    expect(undoneName('✓ Added · Call Dr. Rina')).toBe('Added · Call Dr. Rina');
    expect(undoneName('✓ Added · Pay 2.50 for parking')).toBe('Added · Pay 2.50 for parking');
  });

  it('keeps an item that starts with a number (review of PR #9)', () => {
    expect(undoneName('✓ Added · 2 eggs')).toBe('Added · 2 eggs');
    expect(undoneName('✓ Target · 12 weddings booked')).toBe('Target · 12 weddings booked');
  });
});
