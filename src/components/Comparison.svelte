<script lang="ts">
  import type { System, SimulationResult } from "../calculators/types";
  import { formatCurrency } from "../utils/format";

  interface Props {
    results: SimulationResult[];
    selected: System;
    onselect: (system: System) => void;
  }

  let { results, selected, onselect }: Props = $props();

  let lowestInterest = $derived(Math.min(...results.map((r) => r.totalInterest)));
</script>

<div class="comp-grid">
  {#each results as r}
    <button
      type="button"
      class="comp-card"
      class:comp-selected={r.system === selected}
      onclick={() => onselect(r.system)}
    >
      <div class="comp-title">
        <h3>{r.name}</h3>
        {#if r.totalInterest === lowestInterest}
          <span class="comp-badge">MENOR CUSTO</span>
        {/if}
      </div>
      <div class="comp-row"><span>1ª parcela</span><span>{formatCurrency(r.firstPayment)}</span></div>
      <div class="comp-row"><span>Última</span><span>{formatCurrency(r.lastPayment)}</span></div>
      <div class="comp-row"><span>Total</span><span>{formatCurrency(r.totalPaid)}</span></div>
      <div class="comp-row comp-row-juros"><span>Juros</span><span>{formatCurrency(r.totalInterest)}</span></div>
    </button>
  {/each}
</div>
