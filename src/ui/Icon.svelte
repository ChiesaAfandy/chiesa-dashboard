<script lang="ts">
  // A small set of line icons in the Phosphor Light style. Add a path here when a new one is needed.
  const PATHS: Record<string, string> = {
    home: 'M4 11.5 12 4l8 7.5V20h-5v-5H9v5H4z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12 4 4',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    calendar: 'M5 5h14v15H5zM5 9h14M9 3v4m6-4v4',
    book: 'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zm0 13a3 3 0 0 1 3-3h10',
    compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5z',
    cloud: 'M7 18a4 4 0 0 1-.6-7.95A6 6 0 0 1 18 11.2a3.4 3.4 0 0 1-.4 6.8z',
    repeat: 'M4 12a7 7 0 0 1 12-5l2 2m2 3a7 7 0 0 1-12 5l-2-2M18 5v4h-4M6 19v-4h4',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5h4',
    columns: 'M4 5h16v14H4zM9.3 5v14M14.7 5v14',
    list: 'M8 7h12M8 12h12M8 17h12M4 7h.5M4 12h.5M4 17h.5',
    close: 'M6 6l12 12M18 6 6 18',
    moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
    check: 'M5 12.5 10 17l9-10',
    timeline: 'M8 4v16M8 7h.01M8 12h.01M8 17h.01M11 7h9M11 12h7M11 17h8',
    sparkle: 'M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z',
    plus: 'M12 5v14M5 12h14',
    keyboard: 'M3 7h18v10H3zM6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M8 14h8',
    layers: 'M12 4l9 5-9 5-9-5 9-5zM3 14l9 5 9-5',
    pencil: 'M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3',
    eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v2.5m0 13V21M3 12h2.5m13 0H21M5.6 5.6l1.8 1.8m9.2 9.2 1.8 1.8M5.6 18.4l1.8-1.8m9.2-9.2 1.8-1.8',
    tools: 'M14.5 5.5a4 4 0 0 0-5 5L4 16v4h4l5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z',
  };
  // weight: 1.4 = light (default), 2 = bold (the dock, R3 decision "bolder icons")
  let { name, size = 20, weight = 1.4 }: { name: string; size?: number; weight?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={weight} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d={PATHS[name] ?? PATHS.home} />
</svg>
