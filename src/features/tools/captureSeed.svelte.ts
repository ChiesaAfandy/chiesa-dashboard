// Type to capture (R5): letters typed on Home with nothing else taking the keyboard
// open Capture with those letters already in it. App.svelte fills this; the
// Capture panel takes it once.
export const captureSeed = $state({ text: '' });

/** The seed, once: the next Capture starts empty again. */
export function takeSeed(): string {
  const text = captureSeed.text;
  captureSeed.text = '';
  return text;
}
