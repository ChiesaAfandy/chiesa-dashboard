<script lang="ts">
  // The dashed card a page shows when it has nothing yet: one instruction.
  let { text }: { text: string } = $props();
</script>

<p class="empty body-s">{text}</p>

<style>
  .empty { margin: 0; padding: 20px; text-align: center; color: var(--ink-secondary); border: 1px dashed var(--line-default); border-radius: 12px; }
</style>
