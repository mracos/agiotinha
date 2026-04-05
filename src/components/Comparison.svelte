<script lang="ts">
  import type { SimulationResult } from "../calculators/types";
  import { formatCurrency } from "../utils/format";

  let { results }: { results: SimulationResult[] } = $props();

  let lowestInterest = $derived(Math.min(...results.map((r) => r.totalInterest)));
  let highestInterest = $derived(Math.max(...results.map((r) => r.totalInterest)));
  let savings = $derived(highestInterest - lowestInterest);
</script>

<div class="comp-economia">
  A diferença entre o sistema mais caro e o mais barato é de
  <strong>{formatCurrency(savings)}</strong> em juros.
</div>
<div class="comp-grid">
  {#each results as r}
    <div class="comp-card" class:comp-melhor={r.totalInterest === lowestInterest}>
      {#if r.totalInterest === lowestInterest}
        <span class="comp-badge">MENOR CUSTO</span>
      {/if}
      <h3>{r.name}</h3>
      <div class="comp-row">
        <span>Primeira parcela</span>
        <span>{formatCurrency(r.firstPayment)}</span>
      </div>
      <div class="comp-row">
        <span>Última parcela</span>
        <span>{formatCurrency(r.lastPayment)}</span>
      </div>
      <div class="comp-row">
        <span>Total pago</span>
        <span>{formatCurrency(r.totalPaid)}</span>
      </div>
      <div class="comp-row comp-juros">
        <span>Total de juros</span>
        <span>{formatCurrency(r.totalInterest)}</span>
      </div>
    </div>
  {/each}
</div>
