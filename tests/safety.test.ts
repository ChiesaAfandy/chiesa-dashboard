import { describe, expect, it } from 'vitest';
import { guarded, retryUnsaved, safety } from '../src/state/safety.svelte';
import { defaultBackupFolder } from '../src/state/settings.svelte';
import { memoryStorage } from '../src/platform/storage.memory';

describe('safety', () => {
  it('puts backups next to the journal folder', () => {
    expect(defaultBackupFolder('D:\\Dashboard data')).toBe('D:\\Dashboard backups');
    expect(defaultBackupFolder('/home/me/Journal/')).toBe('/home/me/Dashboard backups');
  });

  it('keeps a failed write, and writes it when the disk is back', async () => {
    const real = memoryStorage({});
    let broken = true;
    const flaky = { ...real, write: async (path: string, text: string) => (broken ? Promise.reject(new Error('disk full')) : real.write(path, text)) };
    const storage = guarded(flaky);
    await expect(storage.write('Days/2026/2026-11-17.md', 'one')).rejects.toThrow('disk full');
    await expect(storage.write('Days/2026/2026-11-17.md', 'two')).rejects.toThrow();
    expect(safety.unsaved).toHaveLength(1);
    expect(safety.unsaved[0]).toMatchObject({ text: 'two', reason: 'Error: disk full' });
    expect(await retryUnsaved(flaky)).toBe(false);
    broken = false;
    expect(await retryUnsaved(flaky)).toBe(true);
    expect(real.files.get('Days/2026/2026-11-17.md')).toBe('two');
    expect(safety.unsaved).toHaveLength(0);
  });
});
