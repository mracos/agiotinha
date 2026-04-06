<script lang="ts">
  import { TERMS, type TermEntry } from "../utils/didactic";

  interface Props {
    key: string;
    label?: string;
  }

  let { key, label }: Props = $props();
  let open = $state(false);
  let btnEl: HTMLButtonElement | undefined = $state();
  let tooltipStyle = $state("");

  let entry: TermEntry | undefined = $derived(TERMS[key]);
  let displayLabel = $derived(label || entry?.term || key);

  function toggle(e: MouseEvent | KeyboardEvent) {
    e.stopPropagation();
    open = !open;
    if (open && btnEl) {
      const rect = btnEl.getBoundingClientRect();
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - 260));
      tooltipStyle = `position:fixed;top:${rect.bottom + 4}px;left:${left}px`;
    }
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle(e);
    }
  }

  function handleWindowClick() {
    if (open) open = false;
  }
</script>

<svelte:window onclick={handleWindowClick} />

{#if entry}
  <span class="term-wrapper">
    <button type="button" class="term" class:active={open} onclick={toggle} onkeydown={onKeydown} bind:this={btnEl}>{displayLabel}</button>
    {#if open}
      <span class="term-tooltip" role="tooltip" style={tooltipStyle} onclick={(e) => e.stopPropagation()}>
        <p>{entry.definition}</p>
        {#if entry.explanation}
          <details>
            <summary>ver mais</summary>
            <p>{entry.explanation}</p>
          </details>
        {/if}
      </span>
    {/if}
  </span>
{:else}
  {displayLabel}
{/if}
