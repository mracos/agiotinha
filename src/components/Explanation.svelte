<script lang="ts">
  import { EXPLANATIONS } from "../utils/didactic";

  let { key }: { key: string } = $props();
  let open = $state(false);

  let explanation = $derived(EXPLANATIONS[key]);
</script>

{#if explanation}
  <div class="explicacao">
    <button
      class="explicacao-toggle"
      class:active={open}
      onclick={() => open = !open}
    >
      [?] {explanation.title}
    </button>
    {#if open}
      <div class="explicacao-content">
        <p>{explanation.text}</p>
      </div>
    {/if}
  </div>
{/if}
