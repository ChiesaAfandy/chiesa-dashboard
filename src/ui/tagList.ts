// The tags (life areas) in Settings order, for pickers in shared parts (the open line).
import type { Tag } from '../core/model';
import { settings } from '../state/settings.svelte';

export const tagList = (): Tag[] => settings.tags;
