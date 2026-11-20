<script lang="ts">
  // The one icon family: Phosphor (MIT), decided 14 Nov, finished 20 Nov (compass §11 rule 9).
  //   regular  in content and quiet controls
  //   bold     on keys (the dock, the shelves, the system strip)
  //   fill     for "selected"
  // No text characters as icons (tests/design.test.ts). A new icon: add it to
  // tools/icons.cjs and run `node tools/icons.cjs`.
  import { ICONS } from './icons';

  // Older names in the app, kept so modules don't have to change.
  const ALIAS: Record<string, string> = {
    home: 'house', search: 'magnifying-glass', calendar: 'calendar-blank', book: 'book-open', repeat: 'arrows-clockwise',
    list: 'list-bullets', timeline: 'list-dashes', close: 'x', layers: 'stack', pencil: 'pencil-simple', gear: 'gear-six',
    tools: 'wrench', focus: 'timer', expand: 'arrows-out-simple', linked: 'arrows-left-right', evening: 'moon-stars',
  };
  let { name, size = 20, weight = 'regular' }: { name: string; size?: number; weight?: 'regular' | 'bold' | 'fill' } = $props();
  const svg = $derived((ICONS[ALIAS[name] ?? name] ?? ICONS.circle)[weight]);
</script>

<svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">{@html svg}</svg>
