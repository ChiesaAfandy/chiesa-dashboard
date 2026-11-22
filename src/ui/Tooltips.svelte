<script lang="ts">
  // The one tooltip (compass §11 rule 12; NN/g tooltip guidelines): short, after 500 ms on
  // hover, at once on keyboard focus, styled like the app. Every `title` on the dashboard
  // becomes this tooltip: the native one is slow, looks like Windows and never shows on
  // focus. The title moves to `data-tip` (and to aria-label when it was the only name).
  // "Search (Ctrl+K)" and "Hide · Ctrl+Alt+H" show the key as a key.
  import { stageZoom } from './stage';
  import { ui } from '../state/ui.svelte';
  let tip = $state<{ text: string; key: string; x: number; y: number; below: boolean } | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function adopt(el: Element): string | null {
    const title = el.getAttribute('title');
    if (title) {
      el.setAttribute('data-tip', title);
      el.removeAttribute('title');
      if (!el.getAttribute('aria-label') && !el.textContent?.trim()) el.setAttribute('aria-label', title);
    }
    return el.getAttribute('data-tip');
  }
  function show(el: Element, now: boolean) {
    clearTimeout(timer);
    const text = adopt(el);
    if (!text) return;
    timer = setTimeout(() => {
      const r = el.getBoundingClientRect();
      const zoom = stageZoom();
      const m = text.match(/^(.*?)\s*(?:\(([^)]*(?:Ctrl|Alt|Esc|Shift|Tab|Enter)[^)]*)\)|·\s*((?:Ctrl|Alt|Shift)\+\S+))$/);
      const below = r.top / zoom < 80;
      tip = { text: m ? m[1] : text, key: m ? (m[2] ?? m[3] ?? '') : '', x: (r.left + r.width / 2) / zoom, y: (below ? r.bottom + 8 : r.top - 8) / zoom, below };
    }, now ? 0 : 500);
  }
  function hide() {
    clearTimeout(timer);
    tip = null;
  }  // A click on the app behind never reaches this page, so stepping back or hiding clears the tip
  // (it stayed over the stepped-back dashboard, 22 Nov).
  $effect(() => {
    if (ui.faded || ui.hidden) hide();
  });

  const target = (event: Event) => (event.target as Element | null)?.closest?.('[title], [data-tip]') ?? null;
</script>

<svelte:window
  onpointerover={(e) => { const el = target(e); if (el) show(el, false); else hide(); }}
  onpointerdown={hide}
  onfocusin={(e) => { const el = target(e); if (el && (e.target as HTMLElement).matches(':focus-visible')) show(el, true); }}
  onfocusout={hide}
  onkeydown={hide}
/>

{#if tip}
  <div class="tip" class:below={tip.below} style:left="{tip.x}px" style:top="{tip.y}px" role="tooltip" data-neutral>
    {tip.text}{#if tip.key}<kbd>{tip.key}</kbd>{/if}
  </div>
{/if}

<style>
  .tip {
    position: fixed;
    z-index: 100;
    transform: translate(-50%, -100%);
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: 320px;
    padding: 6px 10px;
    color: var(--ink-on-fill);
    background: var(--fill-strong);
    border-radius: 8px;
    box-shadow: var(--shadow-pop);
    font: 600 12px/1.3 var(--font-text);
    pointer-events: none;
    animation: in 120ms ease-out;
  }
  .tip.below { transform: translate(-50%, 0); }
  kbd { padding: 2px 6px; border-radius: 5px; background: color-mix(in srgb, var(--text-on-action) 16%, transparent); font: 700 12px/1 var(--font-text); }
  @keyframes in { from { opacity: 0; } }
</style>
