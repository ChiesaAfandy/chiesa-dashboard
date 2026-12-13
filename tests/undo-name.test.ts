import { describe, expect, it } from 'vitest';
import { undoneName } from '../src/state/ui.svelte';

describe('the undo toast names the change, not its message', () => {
  it('keeps "verb · item", drops whole sentences', () => {
    expect(undoneName('✓ Done · Room cleanup')).toBe('Done · Room cleanup');
    expect(undoneName("✓ Day closed · tomorrow's top 3 is ready. Good night.")).toBe('Day closed');
    expect(undoneName('✓ Added · Pay 2.50 for parking')).toBe('Added · Pay 2.50 for parking');
  });

  it('drops counts, which are out of date once undone (08, 14 Dec)', () => {
    expect(undoneName('Report saved · 2 open')).toBe('Report saved');
  });
});
