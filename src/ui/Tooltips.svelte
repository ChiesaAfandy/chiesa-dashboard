<script lang="ts">
  // The one tooltip (foundation D9; NN/g tooltip guidelines): short, after 500 ms on
  // hover, at once on keyboard focus, styled like the app. Every `title` on the dashboard
  // becomes this tooltip: the native one is slow, looks like Windows and never shows on
  // focus. The title moves to `data-tip` (and to aria-label when it was the only name).
  // "Search (Ctrl+K)" and "Hide · Ctrl+Alt+H" show the key as a key.
  import { stageZoom } from './stage';
  import { ui } from '../state/ui.svelte';
  import type { HoverRows } from './hoverList';
  import HoverList from './HoverList.svelte';
  import { tipListOf } from './tipList';
  // The hover list (D16) is this tooltip's long form: same show, hide and delay, more rows.
  let list = $state<{ rows: HoverRows; left: number; top: number; place: 'right' | 'left' | 'above' | 'below' } | null>(null);
  let current: Element | null = null;
  let pressed: Element | null = null;
  let pending = false;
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
  const LIST_W = 320;
  function showList(el: Element, now: boolean) {
    const o = tipListOf(el)!;
    pending = true;
    timer = setTimeout(() => {
      pending = false;
      const rows = o.list();
      if (!rows) return;
      const zoom = stageZoom();
      const r = (o.anchor?.() ?? el).getBoundingClientRect();
      const box = { l: r.left / zoom, r: r.right / zoom, t: r.top / zoom, b: r.bottom / zoom };
      const w = window.innerWidth / zoom;
      tip = null;
      if (o.beside) {
        // Beside the clock, inside the screen: right when there's room, else left (08: the side monitor).
        const right = box.r + 12 + LIST_W <= w - 8;
        list = { rows, left: right ? box.r + 12 : box.l - 12, top: (box.t + box.b) / 2, place: right ? 'right' : 'left' };
      } else {
        const below = box.t < 240;
        const left = Math.min(Math.max((box.l + box.r) / 2, LIST_W / 2 + 8), w - LIST_W / 2 - 8);
        list = { rows, left, top: below ? box.b + 8 : box.t - 8, place: below ? 'below' : 'above' };
      }
    }, now || o.now ? 0 : 500);
  }
  function show(el: Element, now: boolean) {
    // Still on the same thing (moving over its parts), or on another part of the same target (a clash group's
    // lines): leave what's shown, or the delay already running, as it is.
    const busy = pending || !!tip || !!list;
    if (el === current && busy && !(now && pending)) return; // keyboard focus doesn't wait out a mouse delay
    const key = tipListOf(el)?.key;
    if (key && current && busy && tipListOf(current)?.key === key) { current = el; return; }
    if (el !== current) list = null;
    current = el;
    clearTimeout(timer);
    if (tipListOf(el)) return showList(el, now);
    const text = adopt(el);
    if (!text) return;
    pending = true;
    timer = setTimeout(() => {
      pending = false;
      const r = el.getBoundingClientRect();
      const zoom = stageZoom();
      const m = text.match(/^(.*?)\s*(?:\(([^)]*(?:Ctrl|Alt|Esc|Shift|Tab|Enter)[^)]*)\)|·\s*((?:Ctrl|Alt|Shift)\+\S+))$/);
      const below = r.top / zoom < 80;
      tip = { text: m ? m[1] : text, key: m ? (m[2] ?? m[3] ?? '') : '', x: (r.left + r.width / 2) / zoom, y: (below ? r.bottom + 8 : r.top - 8) / zoom, below };
    }, now ? 0 : 500);
  }
  function hide() {
    clearTimeout(timer);
    pending = false;
    tip = null;
    list = null;
    current = null;
  }  // A click on the app behind never reaches this page, so hiding clears the tip
  // (it stayed over the dashboard, 22 Nov).
  $effect(() => {
    if (ui.hidden) hide();
  });

  const target = (event: Event) => (event.target as Element | null)?.closest?.('[data-tip-list], [title], [data-tip]') ?? null;
</script>

<!-- A press hides the tip and keeps it hidden on that thing until the pointer really moves off it (a sheet opening
     under a still pointer fires pointerover on other things and back). Keys hide in the capture phase, before a key
     moves focus (This week's ← →), so the next thing's tip can show. -->
<svelte:window
  onpointerover={(e) => { const el = target(e); if (el && el === pressed) return; if (el) show(el, false); else hide(); }}
  onpointermove={(e) => { if (pressed && !pressed.contains(e.target as Node)) pressed = null; }}
  onpointerdown={(e) => { hide(); pressed = target(e); }}
  onfocusin={(e) => { const el = target(e); if (el && (e.target as HTMLElement).matches(':focus-visible')) show(el, true); }}
  onfocusout={hide}
  onkeydowncapture={hide}
  onpointerout={(e) => { if (!e.relatedTarget) hide(); }}
  onblur={hide}
/>

{#if tip}
  <div class="tip" class:below={tip.below} style:left="{tip.x}px" style:top="{tip.y}px" role="tooltip" data-neutral>
    {tip.text}{#if tip.key}<kbd>{tip.key}</kbd>{/if}
  </div>
{/if}
{#if list}
  <div class="hover-list {list.place}" style:left="{list.left}px" style:top="{list.top}px" role="tooltip" data-neutral>
    <HoverList list={list.rows} />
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
  .hover-list { position: fixed; z-index: 100; pointer-events: none; animation: in 120ms ease-out; }
  .hover-list.above { transform: translate(-50%, -100%); }
  .hover-list.below { transform: translate(-50%, 0); }
  .hover-list.right { transform: translate(0, -50%); }
  .hover-list.left { transform: translate(-100%, -50%); }
  kbd { padding: 2px 6px; border-radius: 5px; background: color-mix(in srgb, var(--text-on-action) 16%, transparent); font: 700 12px/1 var(--font-text); }
  @keyframes in { from { opacity: 0; } }
</style>
